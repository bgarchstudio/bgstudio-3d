/* BG Studio 3D — litofan sipariş ortağı: telefon numarası, Google servisi, sipariş durumu.
   Site, Litofan Stüdyo, telefon uygulaması (/admin/) ve onun service worker'ı aynı kodu kullanır. */

// ---------- telefon numarası ----------
// Nasıl yazılırsa yazılsın WhatsApp'ın istediği hâle döner: 05302466903, 5302466903, +90 (0530) 246 69 03, 0090…,
// wa.me bağlantısı -> 905302466903. Yabancı numara + ya da 00 ile yazılır. Eksik ya da fazla haneliyse '' döner.
export function numara(yazi) {
  let s = String(yazi || '').normalize('NFKC').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).trim();   // Arapça rakam -> 0-9
  const bag = /(?:wa\.me\/|whatsapp\.com\/send\/?\?(?:[^#]*&)?phone=)(?:\+|%2B)?([\d\s-]+)/i.exec(s);
  if (bag) s = '+' + bag[1];
  else if (/\p{L}/u.test(s)) {            // "Tel: 0530…", "Ayşe 0530…": yalnızca eksiksiz cep numarası kalıyorsa kabul
    const n = /[/@]/.test(s) ? '' : numara(s.replace(/\p{L}+[.:]?/gu, ' '));
    return /^905\d{9}$/.test(n) ? n : '';
  }
  let r = s.replace(/\D/g, '');
  const ulke = s.startsWith('+') || r.startsWith('00');
  r = r.replace(/^00/, '');
  const tr = (x) => { const y = x.replace(/^0+/, ''); return /^[2-5]\d{9}$/.test(y) || /^850\d{7}$/.test(y) ? '90' + y : ''; };
  if (r.startsWith('90') && r.length >= 12) return tr(r.slice(2));
  if (/^5\d{9}$/.test(r)) return '90' + r; // cep numarası, ülke kodu unutulmuş (+530... yazılsa da)
  if (ulke && !/^0/.test(r)) return r.length >= 8 && r.length <= 15 ? r : '';
  return tr(r) || (/^[1-9]\d{10,14}$/.test(r) ? r : '');
}
/* ekranda okunacak hâli: 0530 246 69 03, yabancıysa +44... Tanınmayan yazı olduğu gibi kalır */
export function numaraYaz(yazi) {
  const n = numara(yazi);
  if (!n) return String(yazi || '').trim();
  return n.startsWith('90') && n.length === 12 ? '0' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8, 10) + ' ' + n.slice(10) : '+' + n;
}
export const waLinki = (tel, metin) => (numara(tel) ? 'https://wa.me/' + numara(tel) + (metin ? '?text=' + encodeURIComponent(metin) : '') : '');
export const NUMARA_HATA = 'Bu numara eksik ya da fazla haneli. 0532 123 45 67 gibi yaz; yabancı numaranın başına + koy.';

// ---------- üst fotoğrafın yönü ----------
/* Tasarım JPG'sinde üst kare seçilen yöne çevrilmiş hâldedir; hangi yön olduğu dosyanın açıklama alanında yazar.
   0 Ön, 1 Sağ, 2 Arka, 3 Sol. Açıklama yoksa (eski sipariş, WhatsApp'ın yeniden sıkıştırdığı görsel) 0 döner. */
export function yonOku(u8) {
  for (let i = 2; i + 4 < u8.length && u8[i] === 0xff && u8[i + 1] !== 0xda; i += 2 + (u8[i + 2] << 8 | u8[i + 3])) {
    const m = u8[i + 1] === 0xfe && /^litofan-ust-yon=([0-3])$/.exec(String.fromCharCode(...u8.subarray(i + 4, i + 2 + (u8[i + 2] << 8 | u8[i + 3]))));
    if (m) return Number(m[1]);
  }
  return 0;
}

// ---------- kısa bağlantı kaydı (modeller/litofan-kup-lamba/baglanti-servisi) ----------
const KAYIT_URL = 'https://script.google.com/macros/s/AKfycbwfV3VQY5eWTzFwWs3Ts6Wkt0yK1d2RGCzlKxUYnk5PpZVr0wZZrxdbAIout_adyiGn/exec';
const kayitUrl = () => (location.hostname === 'localhost' && new URLSearchParams(location.search).get('kayit')) || KAYIT_URL;
export const servisVar = () => Boolean(kayitUrl());
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const randomCode = n => Array.from(crypto.getRandomValues(new Uint8Array(n * 4)).filter(b => b < 248), b => ABC[b % 31]).slice(0, n).join('');
export const isShareId = s => /^[2-9A-HJKMNP-Z]{10}$/.test(s);
async function call(url, init) {
  if (!servisVar()) throw new Error('Google servisi henüz kurulmadı');
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(40000) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d;
}
// text/plain: tarayıcı ön istek (preflight) göndermesin, Apps Script onu yanıtlamaz
export const servis = (govde, keepalive = false) => call(kayitUrl(), { method: 'POST', keepalive, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(govde) });
export const saveShare = (k, veri, anahtar) => servis({ k, veri, anahtar });
export const loadShare = async k => (await call(`${kayitUrl()}?k=${k}`)).veri;

// ---------- siparişler ----------
/* Sipariş servisi adı ve telefonu tek yazı olarak döndürür: "Ayşe Örnek · 905…" */
export function splitCustomer(ad) {
  const m = /^(.+) · (\d{8,15})$/.exec(ad);
  return m ? { ad: m[1], tel: m[2] } : { ad, tel: '' };
}
export const DURUM = { yeni: 'Yeni', acildi: 'Açıldı', zip: 'Dosya alındı', bitti: 'Tamamlandı' };
export const orderKey = (kod, ad) => `${kod} ${ad}`;
/* Servisin listesi: ad ve telefon ayrılır; yeniden gönderimde numara değişmişse servis ikisini de verir, en yenisi kalır. */
export function cleanOrders(list) {
  const var_ = new Set();
  return list.map(s => ({ ...s, ...splitCustomer(s.ad) })).filter(s => { const k = orderKey(s.kod, s.ad); return !var_.has(k) && var_.add(k); });
}
/* Stüdyo ve telefonun gösterdiği tek liste: siparişler ile teklif formu ve STL Stüdyo'dan gelen dosyalar (tur: 'dosya'), en yenisi üstte. */
export const gelenler = d => [...cleanOrders(d.siparisler), ...(d.talepler || []).map(t => ({ ...t, tel: '', tur: 'dosya' }))].sort((a, b) => b.zaman - a.zaman);
/* Durum kaydı { durum, zaman, onceki, t }: zaman görülen gönderimin, t işaretin zamanıdır.
   Müşteri sonradan yeniden gönderirse kayıt eskir ve sipariş tekrar "yeni" olur. */
export const statusIn = (kayitlar, s) => { const g = kayitlar[orderKey(s.kod, s.ad)]; return g && g.zaman >= s.zaman ? g.durum : 'yeni'; };
export const finishRecord = (kayitlar, s, bitti) => {
  const g = kayitlar[orderKey(s.kod, s.ad)];
  return bitti ? { durum: 'bitti', zaman: s.zaman, onceki: statusIn(kayitlar, s) } : { durum: g?.onceki || 'acildi', zaman: Math.max(s.zaman, g?.zaman || 0) };
};
/* Bu cihazdaki kayıtla servisteki kayıt birleşir, son işaret geçerlidir. Dönen: servise yazılacak anahtarlar. */
export function mergeStatus(kayitlar, uzak, list) {
  const gonder = [];
  for (const s of list) {
    const k = orderKey(s.kod, s.ad), a = kayitlar[k], b = uzak[k];
    if (b && (!a || (a.t || 0) < b.t)) kayitlar[k] = b; else if (a && (a.t || 0) > (b?.t || 0)) gonder.push(k);
  }
  return gonder;
}
