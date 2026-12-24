/* BG Studio 3D — isme özel ürünler: kalemlik, makyaj organizeri, takı standı, bebek harfi.
   Tasarım sayfası, bilgisayardaki BG Studio 3D stüdyosu ve telefon uygulaması aynı kodu kullanır. DOM ve three.js istemez.
   Sipariş, lambayla aynı yoldan gider: önizleme görseli JPG olarak yüklenir, tasarımın kendisi JPG'nin açıklama alanında yazar.
   Dosya adı "litofan · Ayşe Yılmaz (kalemlik) · 905… · LT-XXXX.jpg" olur; Google servisi değişmeden listeler. */
export const AYNI = 'ayni';
export const URUNLER = {
  kalemlik: { ad: 'İsimli kalemlik', ek: 'kalemlik', enCok: 8, renk: ['sakura-pink', AYNI], yazi: 'Harfler', ornek: 'ELIF' },
  organizer: { ad: 'İsimli makyaj organizeri', ek: 'makyaj organizeri', enCok: 8, renk: ['sakura-pink', AYNI], yazi: 'Harfler', ornek: 'ELIF' },
  taki: { ad: 'İsimli takı standı', ek: 'takı standı', enCok: 12, renk: ['lavender', 'beyaz'], yazi: 'İsim yazısı', ornek: 'Damla' },
  bebek: { ad: 'Doğum bilgili bebek harfi', ek: 'bebek harfi', enCok: 12, renk: ['pastel-cloud-blue', 'beyaz'], yazi: 'Kabartma', ornek: 'Defne' },
};
export const kutulu = m => m === 'kalemlik' || m === 'organizer';
/* Sabit ölçüler (mm): harf sayısı -> [en, bölme]; isimlik-sahne.js içindeki OLCU ile aynı olmalı. */
export const KALEMLIK_BOY = { 3: [120, 3], 4: [150, 3], 5: [185, 4], 6: [215, 4], 7: [240, 5], 8: [240, 5] };
export const BURCLAR = { koc: 'Koç', boga: 'Boğa', ikizler: 'İkizler', yengec: 'Yengeç', aslan: 'Aslan', basak: 'Başak', terazi: 'Terazi', akrep: 'Akrep', yay: 'Yay', oglak: 'Oğlak', kova: 'Kova', balik: 'Balık' };
export const FIGUR = { kedi: 'uyuyan kedi', ayi: 'uyuyan ayıcık', tavsan: 'uyuyan tavşan' };

/* ---------- isim ---------- */
export const duz = s => s.toLocaleUpperCase('tr').normalize('NFD').replace(/\p{M}/gu, '');              // AYŞEGÜL -> AYSEGUL
export const gecerli = s => /[\p{L}\d]/u.test(s);
export function temizle(yazi, model) {
  const K = kutulu(model), enCok = URUNLER[model].enCok, atilan = [];
  let s = yazi.normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[–—]/g, '-').replace(/\s+/g, ' ').replace(/^ /, '');
  if (K) s = duz(s);
  const izin = K ? /[A-Z0-9 &\-.'+!]/ : /[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]/;
  s = [...s].filter(c => izin.test(c) || (/\p{M}|\u200d|\ufe0f/u.test(c) || atilan.push(c), false)).join('').replace(/ {2,}/g, ' ');
  if (!K) s = s.split(' ').map(k => k && k[0].toLocaleUpperCase('tr') + k.slice(1).toLocaleLowerCase('tr')).join(' ');
  return { s: s.slice(0, enCok), atilan, uzun: s.trimEnd().length > enCok };
}

/* ---------- tasarım <-> yazı: m=kalemlik&ad=DEFNE&g=…&y=… ---------- */
const ALAN = { h: 'secHarf', t: 'tarih', s: 'saat', b: 'boy', k: 'kilo', z: 'burc' };
export function yaziyaCevir(d) {
  const p = new URLSearchParams({ m: d.model, ad: d.ad.trim(), g: d.govde, y: d.harf });
  for (const [k, ad] of Object.entries(ALAN)) if (d[ad]) p.set(k, d[ad]);
  if (d.model === 'bebek') p.set('f', FIGUR[d.figur] ? d.figur : 'yok');
  return p.toString();
}
/* Yazı müşteriden gelir: her alan denetlenir, tanınmayan değer boş kalır. Ürün ya da isim yoksa null döner. */
const UYAR = {
  secHarf: /^[A-Z]$/, tarih: /^(19|20|21)\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, saat: /^([01]\d|2[0-3]):[0-5]\d$/, boy: /^\d{2}([.,]\d)?$/, kilo: /^\d{3,4}$/, burc: /^[a-z]{3,8}$/,
};
export function yazidanOku(yazi) {
  const p = new URLSearchParams(yazi), model = p.get('m'), kimlik = k => (/^[a-z0-9-]{2,40}$/.test(p.get(k) || '') ? p.get(k) : '');
  if (!Object.hasOwn(URUNLER, model)) return null;
  const ad = temizle((p.get('ad') || '').slice(0, 60), model).s.trim(); if (!gecerli(ad)) return null;
  const d = { model, ad, govde: kimlik('g') || URUNLER[model].renk[0], harf: kimlik('y') || URUNLER[model].renk[1], secHarf: '', tarih: '', saat: '', boy: '', kilo: '', figur: 'yok', burc: '' };
  if (!kutulu(model)) d.secHarf = UYAR.secHarf.test(p.get('h') || '') ? p.get('h') : '';
  if (model === 'bebek') {
    for (const k of ['t', 's', 'b', 'k', 'z']) { const v = p.get(k) || ''; if (UYAR[ALAN[k]].test(v)) d[ALAN[k]] = v; }
    if (d.burc !== 'yok' && !Object.hasOwn(BURCLAR, d.burc)) d.burc = '';
    if (Object.hasOwn(FIGUR, p.get('f'))) d.figur = p.get('f');
  }
  return d;
}
export const buyukHarfi = d => d.secHarf || duz(d.ad.trim()[0]);
/* 3B modele giden veri. burcBul (harf-model.js) verilirse boş burç tarihten hesaplanır; tarih yoksa burç basılmaz. */
export function modelVerisi(d, burcBul) {
  if (kutulu(d.model)) return d.ad.trim();
  const v = { ad: d.ad.trim(), harf: buyukHarfi(d) }; if (d.model === 'taki') return v;
  return { ...v, tarih: d.tarih, saat: d.saat, boy: d.boy.replace('.', ','), kilo: d.kilo, burc: d.burc === 'yok' ? '' : d.burc || (d.tarih && burcBul?.(d.tarih, d.saat)) || '', figur: d.figur };
}
/* Okunur satırlar: WhatsApp mesajı, stüdyo ve telefon aynı listeyi gösterir. renkAd: kimlik -> ad */
export function satirlar(d, renkAd = x => x) {
  const s = [['İsim', d.ad.trim()]]; if (!kutulu(d.model)) s.push(['Büyük harf', buyukHarfi(d)]);
  if (d.model === 'bebek') {
    if (d.tarih) s.push(['Doğum tarihi', d.tarih.split('-').reverse().join('.')]); if (d.saat) s.push(['Saat', d.saat]);
    if (d.boy) s.push(['Boy', `${d.boy} cm`]); if (d.kilo) s.push(['Kilo', `${d.kilo} g`]);
    s.push(['Burç', BURCLAR[d.burc] || (!d.burc && d.tarih ? 'tarihe göre' : 'basılmasın')], ['Figür', FIGUR[d.figur] || 'yok']);
  }
  s.push(['Gövde', renkAd(d.govde)], [URUNLER[d.model].yazi, d.harf === AYNI ? 'gövdeyle aynı' : renkAd(d.harf)]); return s;
}

/* ---------- sipariş dosyası ---------- */
const IM = 'bg-tasarim=';
/* Tasarımı JPG'nin açıklama alanına yazar; görsel değişmez. ek: renk adları gibi yalnızca gösterilecek bilgiler */
export async function tasarimYaz(jpg, d, ek = {}) {
  const u8 = new Uint8Array(await jpg.arrayBuffer()), yer = u8[3] === 0xe0 ? 4 + (u8[4] << 8 | u8[5]) : 2, not = new TextEncoder().encode(`${IM}${yaziyaCevir(d)}&${new URLSearchParams(ek)}`), n = not.length + 2;
  return new Blob([u8.subarray(0, yer), new Uint8Array([0xff, 0xfe, n >> 8, n & 255]), not, u8.subarray(yer)], { type: 'image/jpeg' });
}
/* { d, renk: { govde: { name, hex }, harf } } ya da null (litofan siparişi, tanınmayan dosya) */
export function tasarimOku(u8) {
  for (let i = 2; i + 4 < u8.length && u8[i] === 0xff && u8[i + 1] !== 0xda;) {
    const n = u8[i + 2] << 8 | u8[i + 3]; if (n < 2) return null;
    if (u8[i + 1] === 0xfe) {
      const t = new TextDecoder().decode(u8.subarray(i + 4, i + 2 + n));
      if (t.startsWith(IM)) {
        const p = new URLSearchParams(t.slice(IM.length)), d = yazidanOku(t.slice(IM.length)); if (!d) return null;
        const al = (a, h, id) => ({ name: (p.get(a) || id).slice(0, 40), hex: /^#[0-9a-f]{6}$/i.test(p.get(h) || '') ? p.get(h) : '#cccccc' });
        const govde = al('gn', 'gh', d.govde); return { d, renk: { govde, harf: d.harf === AYNI ? govde : al('yn', 'yh', d.harf) } };
      }
    }
    i += 2 + n;
  }
  return null;
}
/* "Ayşe Yılmaz (kalemlik)" <-> { kisi, model }; eki olmayan sipariş litofan lambadır (model '') */
export const urunEkle = (kisi, model) => `${kisi} (${URUNLER[model].ek})`;
export function urunAyir(ad) {
  for (const [model, u] of Object.entries(URUNLER)) if (ad.endsWith(` (${u.ek})`)) return { kisi: ad.slice(0, -u.ek.length - 3), model };
  return { kisi: ad, model: '' };
}
