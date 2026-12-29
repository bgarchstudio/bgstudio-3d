/* BG Studio 3D ziyaret sayacı (Cloudflare Worker + D1).
   POST /api/sayac {tur, ad}         siteden gelen tek sayım; yalnız günlük toplam artar. IP, tarayıcı bilgisi ve ziyaretçi kimliği saklanmaz.
   GET  /api/sayac?bas=…&son=…       günlük toplamlar; yalnız paneldeki anahtarla (SAYAC_ANAHTAR) okunur. */
const TUR = new Set(['ziyaret', 'sayfa', 'tasarla', 'siparis', 'whatsapp', 'telefon', 'shopier', 'instagram']);
const KAYNAK = new Set(['google', 'arama', 'instagram', 'facebook', 'whatsapp', 'yapay-zeka', 'shopier', 'bgstudio', 'dogrudan', 'diger']);
const YOL = /^\/(?:[a-z0-9-]{1,80}\/){0,4}(?:404\.html)?$/, GUN = /^20\d\d-\d\d-\d\d$/;
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp\/|curl|python|wget|monitor/i;
const cevap = (govde, durum = 200) => new Response(govde === null ? null : JSON.stringify(govde), { status: durum, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
export const bugun = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10); // Türkiye saati, yaz saati uygulaması yok

const ayni = async (a, b) => { // anahtar karşılaştırması süreden belli olmasın
  const [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
  const u = new Uint8Array(x), v = new Uint8Array(y); let f = 0; for (let i = 0; i < u.length; i++) f |= u[i] ^ v[i]; return f === 0;
};

// Yalnız sitenin gerçek sayfaları kendi adıyla sayılır (site haritası, saatte bir okunur); başka her yol tek satırda toplanır ki dışarıdan uydurma adla kayıt şişirilemesin.
let sayfalar = new Set(), okundu = 0;
const sayfaAdi = async (yol, site) => {
  if (Date.now() - okundu > 3600e3) {
    okundu = Date.now();
    try {
      const r = await fetch(site + '/sitemap.xml', { cf: { cacheTtl: 3600 } }), l = r.ok ? [...(await r.text()).matchAll(/<loc>https?:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map(m => m[1]) : [];
      if (l.length) sayfalar = new Set([...l, '/404.html']);
    } catch { okundu -= 3540e3; } // bir dakika sonra yeniden denenir
  }
  return sayfalar.has(yol) ? yol : '/diger/';
};

export default {
  async fetch(istek, env) {
    const url = new URL(istek.url);
    if (url.pathname !== '/api/sayac') return cevap({ hata: 'yok' }, 404);

    if (istek.method === 'GET') {
      const anahtar = (istek.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!env.SAYAC_ANAHTAR || !anahtar || !await ayni(anahtar, env.SAYAC_ANAHTAR)) return cevap({ hata: 'yetki' }, 401);
      const son = url.searchParams.get('son') || bugun(), bas = url.searchParams.get('bas') || bugun(Date.now() - 27 * 864e5);
      if (!GUN.test(bas) || !GUN.test(son)) return cevap({ hata: 'tarih' }, 400);
      const { results } = await env.DB.prepare('SELECT gun, tur, ad, adet FROM sayac WHERE gun BETWEEN ? AND ? ORDER BY gun LIMIT 60000').bind(bas, son).all();
      return cevap({ bas, son, satir: results });
    }

    if (istek.method !== 'POST') return cevap({ hata: 'yontem' }, 405);
    if (istek.headers.get('origin') !== env.SITE) return cevap({ hata: 'yer' }, 403);
    if (BOT.test(istek.headers.get('user-agent') || 'bot')) return cevap(null, 204);
    if (!env.HIZ) return cevap({ hata: 'sinir' }, 503);
    if (!(await env.HIZ.limit({ key: istek.headers.get('cf-connecting-ip') || '-' })).success) return cevap(null, 204); // adres yalnız bu anlık sınır için kullanılır
    if (Number(istek.headers.get('content-length') || 0) > 300) return cevap({ hata: 'boy' }, 413);
    let v; try { v = JSON.parse((await istek.text()).slice(0, 300)); } catch { return cevap({ hata: 'veri' }, 400); }
    const { tur, ad } = v || {};
    if (!TUR.has(tur) || typeof ad !== 'string' || !(tur === 'ziyaret' ? KAYNAK.has(ad) : YOL.test(ad))) return cevap({ hata: 'veri' }, 400);
    await env.DB.prepare('INSERT INTO sayac (gun, tur, ad, adet) VALUES (?, ?, ?, 1) ON CONFLICT (gun, tur, ad) DO UPDATE SET adet = adet + 1').bind(bugun(), tur, tur === 'ziyaret' ? ad : await sayfaAdi(ad, env.SITE)).run();
    return cevap(null, 204);
  }
};
