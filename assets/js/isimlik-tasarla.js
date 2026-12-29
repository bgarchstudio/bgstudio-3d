/* BG Studio 3D — isme özel ürünlerin tasarım sayfası: isim, bilgiler, renk, ad soyad ve telefon, sipariş.
   Hangi ürün olduğu [data-isimlik] değerinden gelir: kalemlik | organizer | taki | bebek.
   three.js ve sahne, alan ekrana yaklaşınca yüklenir; 3B açılmasa da form çalışır.
   "Gönder" denince önizleme görseli, içinde tasarım bilgisiyle, litofan lambanın yolundan yüklenir ve WhatsApp mesajı açılır. */
import { AYNI, URUNLER, kutulu, KALEMLIK_BOY, BURCLAR, duz, gecerli, temizle, yaziyaCevir, yazidanOku, buyukHarfi, satirlar, tasarimYaz, urunEkle } from './isimlik-ortak.js';
import { numara, numaraYaz, NUMARA_HATA, randomCode, servis } from './litofan-ortak.js';
const kok = document.querySelector('[data-isimlik]'), URUN = kok.dataset.isimlik, KUTULU = kutulu(URUN), BEBEK = URUN === 'bebek';
const $ = s => kok.querySelector(`[data-isk="${s}"]`);
const WA = 'https://wa.me/905302466903?text=';
const U = { ...URUNLER[URUN], ...{
  kalemlik: { aci: [-0.5, 0.42], yazarken: [-0.32, 0.3], not: 'Türkçe harfler düz basılır: AYŞE → AYSE' },
  organizer: { aci: [-0.5, 0.55], yazarken: [-0.32, 0.42], not: 'Türkçe harfler düz basılır: AYŞE → AYSE' },
  taki: { aci: [-0.42, 0.2], yazarken: [-0.16, 0.12], not: 'İsimde Türkçe harf olur, büyük harf düzdür: Ş → S.' },
  bebek: { aci: [-0.42, 0.14], yazarken: [-0.14, 0.06], not: 'İsimde Türkçe harf olur, büyük harf düzdür: Ş → S.' },
}[URUN] };
const RENK = JSON.parse(kok.querySelector('[data-isk-renkler]').textContent), renkBul = id => RENK.find(r => r.id === id);
const ORNEK_BILGI = { tarih: '2026-12-12', saat: '16:55', boy: '52', kilo: '3370' }, BILGI_AD = { tarih: 'doğum tarihi', saat: 'saat', boy: 'boy', kilo: 'kilo' };
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const varsa = (id, yedek) => id === AYNI || renkBul(id) ? id : yedek;
const d = { model: URUN, ad: '', govde: varsa(U.renk[0], RENK[0].id), harf: varsa(U.renk[1], RENK.at(-1).id), secHarf: '', tarih: '', saat: '', boy: '', kilo: '', figur: 'kedi', burc: '' };
let sekmede = 'govde', sahne = null, plan = null, burcBul = null, bosuz = false;                 // bosuz: müşteri boş alanların basılmamasını onayladı

/* ---------- isim ---------- */
const goster = () => (gecerli(d.ad) ? d.ad.trim() : U.ornek), buyuk = () => buyukHarfi({ ...d, ad: goster() });
const uyar = (yazi, kotu = false) => { const n = $('not'); n.textContent = yazi; n.classList.toggle('is-bad', kotu); $('ad').setAttribute('aria-invalid', String(kotu)); };

/* ---------- modele giden veri ---------- */
const alan = k => d[k] || (bosuz ? '' : ORNEK_BILGI[k]);
const burc = () => d.burc === 'yok' ? '' : d.burc || (burcBul ? burcBul(alan('tarih'), alan('saat')) : '');
function veri() {
  if (KUTULU) return goster();
  if (!BEBEK) return { ad: goster(), harf: buyuk() };
  return { ad: goster(), harf: buyuk(), tarih: alan('tarih'), saat: alan('saat'), boy: alan('boy').replace('.', ','), kilo: alan('kilo'), burc: burc(), figur: d.figur };
}
const cm = mm => (mm / 10).toLocaleString('tr-TR', { maximumFractionDigits: 1 }), tam = mm => Math.round(mm / 10);
function olcu() {
  if (d.model === 'kalemlik') { const [w, b] = KALEMLIK_BOY[Math.min(8, Math.max(3, goster().replace(/ /g, '').length))]; return `${cm(w)} × 7,8 × 7,9 cm, ${b} bölme`; }
  if (d.model === 'organizer') return '20 × 11,2 × 10 cm, 7 bölme';
  const b = plan?.bilgi;
  if (BEBEK) return `30 cm yüksek, 3 cm kalın${b ? `, ${tam(b.en)} cm geniş` : ''}`;
  return `25 cm yüksek${b ? `, ${tam(b.en)} cm geniş, ${b.delik} küpe deliği, ${b.kolye} kolye yeri` : ''}`;
}
/* fiyat sayfadan gelir: [[en çok kaç harf, TL], ...]; tek fiyatlı üründe bir satır. Boşluk harf sayılmaz. */
const FIYAT = JSON.parse(kok.dataset.fiyat || '[]'), tl = n => n.toLocaleString('tr-TR') + ' TL';
const fiyatSira = ad => { const n = ad.replace(/ /g, '').length; return n ? FIYAT.findIndex(x => n <= x[0]) : -1; };
function fiyatYaz() {
  if (!FIYAT.length) return; const i = fiyatSira(d.ad.trim()); $('fiyat').textContent = i >= 0 ? tl(FIYAT[i][1]) : tl(FIYAT[0][1]) + (FIYAT.length > 1 ? '’den' : '');
  $('fiyatEk').textContent = (i < 0 && FIYAT.length > 1 ? 'başlayan fiyatlarla, ' : '') + 'kargo hariç';
  if ($('dilim')) [...$('dilim').children].forEach((x, j) => { x.classList.toggle('is-on', j === i); j === i ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); });
}
function yazilar() {
  fiyatYaz();
  const g = renkBul(d.govde), h = d.harf === AYNI ? null : renkBul(d.harf), bos = BEBEK ? Object.keys(BILGI_AD).filter(k => !d[k]) : [];
  $('govde-ad').textContent = g.name; $('govde-nokta').style.background = g.hex;
  $('harf-ad').textContent = h ? h.name : 'Gövdeyle aynı'; $('harf-nokta').style.background = (h || g).hex;
  $('renk-ad').textContent = $(sekmede + '-ad').textContent;
  $('sayac').textContent = `${d.ad.length}/${U.enCok}`;
  $('ornek').hidden = gecerli(d.ad) && (!bos.length || bosuz); $('ornek').textContent = gecerli(d.ad) ? 'Boş alanlar örnek' : BEBEK ? 'Örnek bilgilerle gösteriliyor' : 'Örnek isimle gösteriliyor';
  $('olcu').textContent = 'Yaklaşık ' + olcu();
  if ($('harf-sec')) $('harf-sec').options[0].textContent = `${duz(goster()[0])} (baş harf)`;
  if (BEBEK) $('burc').options[0].textContent = burcBul ? `${BURCLAR[burcBul(alan('tarih'), alan('saat')) || 'yay']} (oto)` : 'Tarihe göre';
  $('tuval').setAttribute('aria-label', `${goster()} yazılı ${URUNLER[d.model].ad.toLocaleLowerCase('tr')}, gövde ${g.name}, yazı ${(h || g).name}. Çevirmek için sürükle ya da ok tuşlarını kullan.`);
}
const fiyatSatiri = s => { const x = FIYAT[fiyatSira(s.ad)]; return x ? [['Fiyat', `${tl(x[1])} (kargo hariç)`]] : []; };
let bekleyen = 0;
function yenile(hemen = false) {
  clearTimeout(bekleyen); const yap = () => { if (sahne) plan = sahne.kur(d.model, veri()); yazilar(); sigmayan(); };
  if (KUTULU || hemen) yap(); else { yazilar(); bekleyen = setTimeout(yap, BEBEK ? 380 : 260); }                    // yazarken takılmasın: model, parmak durunca kurulur
}
function sigmayan() {
  if (!BEBEK) return; const k = (plan?.bilgi.kalan || []).filter(x => x !== 'yildiz').map(x => ({ figur: 'figür', burc: 'burç', ...BILGI_AD })[x]);
  $('sigma').hidden = !k.length; $('sigma').textContent = k.length ? `${buyuk()} harfine şu sığmadı: ${k.join(', ')}. Daha kısa isim ya da başka büyük harf seçebilirsin.` : '';
}

/* ---------- isim girişi ---------- */
const giris = $('ad');
function adOku() {
  const once = giris.value, yer = giris.selectionStart ?? once.length, { s, atilan, uzun } = temizle(once, URUN);
  if (once !== s) { const sol = temizle(once.slice(0, yer), URUN).s.length; giris.value = s; if (document.activeElement === giris) giris.setSelectionRange(sol, sol); }
  if (atilan.length) uyar(KUTULU ? `“${atilan[0]}” basılamıyor. Harf, rakam ve & - . ' + ! yazabilirsin.` : `“${atilan[0]}” basılamıyor, yalnız harf yazabilirsin.`, true);
  else if (uzun) uyar(`En çok ${U.enCok} karakter sığıyor.`, true); else uyar(U.not);
  if (s !== d.ad) { d.ad = s; degisti(); yenile(); if (s) $('ipucu').classList.add('is-done'); }
}
giris.addEventListener('input', e => { if (!e.isComposing) adOku(); });
giris.addEventListener('compositionend', adOku);
kok.querySelectorAll('.isk-panel input:not([type=radio])').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); i.blur(); } }));
/* yazarken ürün karşıdan görünsün; telefonda sahne kısalır ki klavye açıkken hem model hem giriş ekrana sığsın */
let birak = 0; const dar = matchMedia('(max-width:900px) and (min-height:481px)');
kok.querySelectorAll('[data-isk-yaz]').forEach(i => {
  i.addEventListener('focus', () => { sahne?.don(...U.yazarken); clearTimeout(birak); if (dar.matches) { kok.classList.add('is-yaziyor'); i.scrollIntoView({ block: 'start', behavior: 'instant' }); } });
  i.addEventListener('blur', () => { birak = setTimeout(() => kok.classList.remove('is-yaziyor'), 350); });      // önce dokunuş işlensin, sonra yer değişsin
});

/* ---------- büyük harf, figür, doğum bilgileri ---------- */
if ($('harf-sec')) { for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') $('harf-sec').add(new Option(c, c)); $('harf-sec').addEventListener('change', e => { d.secHarf = e.target.value; degisti(); yenile(true); }); }
const HATA = {
  tarih: v => { const y = +v.slice(0, 4); return y < 1900 ? 'Doğum yılını kontrol et.' : Date.parse(v) > Date.now() + 864e5 ? 'Doğum tarihi ileride olamaz.' : ''; },
  boy: v => { const n = parseFloat(v.replace(',', '.')); return n >= 20 && n <= 80 ? '' : 'Boyu santimetre yaz, örneğin 52.'; },
  kilo: v => (+v >= 400 && +v <= 8000 ? '' : 'Kiloyu gram yaz, örneğin 3370.'),
};
function bilgiOku(k, bitti) {
  const i = $(k); let v = i.value.trim();
  if (k === 'boy') { v = v.replace(/[^\d.,]/g, '').replace('.', ',').slice(0, 4); if (i.value !== v) i.value = v; }
  if (k === 'kilo') {                                       // "3,37" ya da "3.370 kg" yazan da doğru sonucu alsın
    v = v.replace(/[^\d.,]/g, ''); if (bitti && v) { const kg = parseFloat(v.replace(',', '.')); v = String(kg < 10 && /[.,]/.test(v) || kg < 8 ? Math.round(kg * 1000) : Math.round(+v.replace(/[.,]/g, ''))); }
    if (i.value !== v) i.value = v;
  }
  const h = v && HATA[k] ? HATA[k](v) : ''; if (h && !bitti) { return; }
  i.setAttribute('aria-invalid', String(!!h)); $('bilgi-not').textContent = h; $('bilgi-not').hidden = !h;
  const yeni = h ? '' : v; if (yeni !== d[k]) { d[k] = yeni; bosuz = false; if ((k === 'tarih' || k === 'saat') && d.burc && d.burc !== 'yok') $('burc').value = d.burc = '';      /* tarih değişince eski burç kalmasın */ degisti(); $('ipucu').classList.add('is-done'); yenile(); }
}
if (BEBEK) {
  for (const k of Object.keys(BILGI_AD)) { $(k).addEventListener('input', () => bilgiOku(k, false)); $(k).addEventListener('change', () => bilgiOku(k, true)); }
  $('burc').append(...Object.entries(BURCLAR).map(([k, v]) => new Option(v, k)), new Option('Burç basılmasın', 'yok'));
  $('burc').addEventListener('change', e => { d.burc = e.target.value; degisti(); yenile(true); });
  kok.querySelectorAll('[name="isk-figur"]').forEach(r => r.addEventListener('change', () => { d.figur = r.value; degisti(); yenile(true); }));
}

/* ---------- renk ---------- */
const acik = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 200; };
function renkKutusu(parca, liste) {
  const kutu = $(parca + '-renkler');
  for (const r of liste) {
    const l = document.createElement('label'), i = document.createElement('input'), s = document.createElement('span');
    i.type = 'radio'; i.name = 'isk-' + parca; i.value = r.id; i.setAttribute('aria-label', r.name); l.title = r.name;
    if (r.id === AYNI) s.className = 'isk-ayni'; else { s.style.background = r.hex; if (acik(r.hex)) s.className = 'is-acik'; }
    i.addEventListener('change', () => { d[parca] = r.id; degisti(); ayir(parca); boya(parca); yazilar(); }); l.append(i, s); kutu.append(l);
  }
}
/* takı standı ve bebek harfinde yazı gövdeyle aynı renkte olamaz: okunmaz */
function ayir(degisen) {
  if (!KUTULU) {
    let not = '';
    if (d.govde === d.harf) { d.harf = ['beyaz', 'siyah', 'sakura-pink', ...RENK.map(r => r.id)].find(r => r !== d.govde && renkBul(r)); if (degisen) { boya('harf'); not = `Yazı okunsun diye ${renkBul(d.harf).name} yapıldı.`; } }
    $('renk-not').textContent = not; $('renk-not').hidden = !not;
    $('harf-renkler').querySelectorAll('input').forEach(i => { i.disabled = i.value === d.govde; });
  }
  for (const p of ['govde', 'harf']) $(p + '-renkler').querySelectorAll('input').forEach(i => { i.checked = i.value === d[p]; });
}
function boya(parca) {
  if (!sahne) return;
  if (parca === 'govde') sahne.renk('govde', renkBul(d.govde));
  if (parca === 'harf' || d.harf === AYNI) sahne.renk('harf', renkBul(d.harf === AYNI ? d.govde : d.harf));
}
function sekme(parca) {
  sekmede = parca; $('renk-ad').textContent = $(parca + '-ad').textContent;
  for (const p of ['govde', 'harf']) { $(p + '-sekme').setAttribute('aria-pressed', String(p === parca)); $(p + '-renkler').hidden = p !== parca; }
}
for (const p of ['govde', 'harf']) $(p + '-sekme').addEventListener('click', () => sekme(p));

/* ---------- gönder ---------- */
const kod = 'LT-' + randomCode(4), soyle = $('durum'), ilkNot = soyle.innerHTML, dugme = $('gonder'), dugmeYazi = dugme.lastElementChild.textContent;
let giden = null, gidiyor = false;                          // giden: yüklenmiş klasör; tasarım ya da kişi değişince yeniden yüklenir
const de = (yazi, kotu = false) => { if (yazi) soyle.textContent = yazi; else soyle.innerHTML = ilkNot; soyle.classList.toggle('is-bad', kotu); };
function degisti() { giden = null; if (!gidiyor) de(''); }
const kusur = (i, yazi) => { de(yazi, true); i.setAttribute('aria-invalid', 'true'); i.focus(); };
for (const k of ['kisi', 'telefon']) $(k).addEventListener('input', () => { $(k).removeAttribute('aria-invalid'); degisti(); });
$('telefon').addEventListener('change', () => {             // alandan çıkınca okunur biçime döner, eksikse hemen söylenir
  const v = $('telefon').value.trim(); if (!v) return;
  if (numara(v)) $('telefon').value = numaraYaz(v); else if (!gidiyor) { $('telefon').setAttribute('aria-invalid', 'true'); de(NUMARA_HATA, true); }
});
const base64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(b); });
const renkBilgi = () => { const g = renkBul(d.govde), h = renkBul(d.harf) || g; return { gn: g.name, gh: g.hex, yn: h.name, yh: h.hex }; };
const renkAdi = id => renkBul(id)?.name || id;
/* 3B açılmayan cihazda da sipariş gitsin: bilgiler düz bir karta yazılır, tasarımın kendisi yine dosyanın içindedir */
function kart(s) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = 1200; cv.height = 900; c.fillStyle = '#e9e4dc'; c.fillRect(0, 0, 1200, 900); c.fillStyle = '#1b1714';
  c.font = '700 54px "DM Sans",sans-serif'; c.fillText(URUNLER[s.model].ad, 80, 130); c.font = '400 38px "DM Sans",sans-serif'; [...satirlar(s, renkAdi), ...fiyatSatiri(s)].forEach(([a, v], i) => c.fillText(`${a}: ${v}`, 80, 210 + i * 58));
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('görsel')), 'image/jpeg', 0.9));
}
const dosyaAdi = (kisi, tel) => `litofan · ${kisi} · ${tel} · ${kod}.jpg`;       // servis siparişi bu addan tanır
async function yukle(blob, kisi, tel) {
  const r = await fetch(kok.dataset.uploadEndpoint, { method: 'POST', signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ name: dosyaAdi(kisi, tel), type: 'image/jpeg', data: await base64(blob), ref: kod.replace('-', ''), customer: kisi, last: true, count: 1 }) });
  const y = await r.json(); if (y.error || !y.folder) throw new Error(y.error || 'yanıt boş');
  servis({ is: 'yeni' }, true).catch(() => {});             // BG Studio'nun telefonuna "yeni sipariş" bildirimi; olmazsa gönderim etkilenmez
  return window.bgKlasorAdi(kisi, kod);                     // WhatsApp mesajına Drive bağlantısı değil klasörün adı yazılır
}
function indir(blob, ad) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000); }
kok.querySelector('.isk-panel').addEventListener('submit', async e => {
  e.preventDefault(); if (gidiyor) return;
  if (!gecerli(d.ad)) { uyar('Önce üzerine yazılacak ismi yaz.', true); giris.focus(); return; }
  if (BEBEK && !bosuz) {
    const hatali = Object.keys(BILGI_AD).find(k => $(k).value && !d[k]); if (hatali) { bilgiOku(hatali, true); $(hatali).focus(); return; }
    const bos = Object.keys(BILGI_AD).filter(k => !d[k]);
    if (bos.length) {
      bosuz = true; yenile(true); const y = bos.map(k => BILGI_AD[k]).join(', ');
      $('bilgi-not').hidden = false; $('bilgi-not').textContent = `${y[0].toLocaleUpperCase('tr') + y.slice(1)} boş. Böyle bırakırsan harfe basılmaz; uygunsa düğmeye bir kez daha dokun.`;
      $('bilgi-not').scrollIntoView({ block: 'center', behavior: sakin ? 'instant' : 'smooth' }); return;
    }
  }
  const kisi = $('kisi').value.replace(/[\\/:*?"<>|·]+/g, ' ').replace(/\s+/g, ' ').trim(), tel = numara($('telefon').value);
  if (kisi.length < 2) return kusur($('kisi'), 'Siparişi adınla kaydedelim: adını ve soyadını yaz.');
  if (!tel) return kusur($('telefon'), $('telefon').value.trim() ? NUMARA_HATA : 'WhatsApp numaranı yaz; siparişini oradan onaylayacağız.');
  const sekme = window.open('about:blank', '_blank');      // tıklama anında açılır; yükleme bitince WhatsApp'a gider
  gidiyor = true; dugme.disabled = true; dugme.lastElementChild.textContent = 'Gönderiliyor…'; de('Tasarımın yükleniyor, bu birkaç saniye sürebilir.');
  clearTimeout(bekleyen); if (sahne) yenile(true);          // yazdıktan hemen sonra basılırsa model son hâline gelsin
  const s = { ...d, ad: d.ad.trim(), burc: BEBEK ? d.burc || (d.tarih ? burc() : 'yok') : '' }, ekli = urunEkle(kisi, s.model); let blob = null;      // burç hesaplanmış hâliyle yazılır
  try {
    if (!giden) {
      const foto = await (sahne ? sahne.foto().catch(() => kart(s)) : kart(s)); blob = await tasarimYaz(foto, s, renkBilgi());
      giden = await yukle(blob, ekli, tel);
    }
  } catch (err) { console.warn('[Tasarla] yükleme', err); giden = null; }
  const satir = [`Merhaba BG Studio, sitenizde ${URUNLER[s.model].ad.toLocaleLowerCase('tr')} tasarladım.`, '', `Ad: ${kisi}`, `Telefon: ${numaraYaz(tel)}`, '', ...[...satirlar(s, renkAdi), ...fiyatSatiri(s)].map(x => x.join(': ')), `Ölçü: yaklaşık ${olcu()}`, `Tasarım kodu: ${kod}`];
  if (giden) satir.push(`Tasarımın klasörü: ${giden}`); else satir.push(`Tasarım: ${location.origin}${location.pathname}#${yaziyaCevir(s)}`);
  satir.push('', FIYAT.length ? 'Siparişimi onaylar mısınız?' : 'Fiyatı öğrenebilir miyim?');
  const adres = WA + encodeURIComponent(satir.join('\n')); if (!giden && blob) indir(blob, dosyaAdi(ekli, tel));
  window.bgSay?.('whatsapp');
  if (sekme && !sekme.closed) { sekme.opener = null; sekme.location.href = adres; } else location.href = adres;
  gidiyor = false; dugme.disabled = false; dugme.lastElementChild.textContent = dugmeYazi;
  if (giden) de(`Tasarımın bize ulaştı (${kod}). WhatsApp’ta mesajı göndermen yeterli.`); else de('Tasarım otomatik yüklenemedi. Cihazına indirdik; WhatsApp sohbetine ekle.', true);
});
for (const b of kok.querySelectorAll('[data-isk-ic]')) b.addEventListener('click', () => {
  kok.querySelectorAll('[data-isk-ic]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); sahne?.icindekiler(b.dataset.iskIc === 'dolu');
});

/* ---------- bağlantıyla açılan tasarım: #m=kalemlik&ad=DEFNE&g=…&y=… ---------- */
const gelen = yazidanOku(location.hash.slice(1));
if (gelen && gelen.model === URUN) {
  if (renkBul(gelen.govde)) d.govde = gelen.govde; if (renkBul(gelen.harf) || KUTULU && gelen.harf === AYNI) d.harf = gelen.harf;
  giris.value = gelen.ad; if (gelen.secHarf && $('harf-sec')) $('harf-sec').value = d.secHarf = gelen.secHarf;
  if (BEBEK) {
    for (const k of Object.keys(BILGI_AD)) if (gelen[k]) $(k).value = gelen[k];
    if (gelen.burc) $('burc').value = d.burc = gelen.burc;
    if (location.hash.includes('f=')) { kok.querySelector(`[name="isk-figur"][value="${gelen.figur}"]`).checked = true; d.figur = gelen.figur; }
  }
}
if (giris.value) { d.ad = temizle(giris.value, URUN).s; giris.value = d.ad; }                        // sayfa yenilenince tarayıcının geri getirdiği isim de buradan okunur
if (BEBEK) for (const k of Object.keys(BILGI_AD)) if ($(k).value) bilgiOku(k, true);
clearTimeout(bekleyen);
renkKutusu('govde', RENK); renkKutusu('harf', KUTULU ? [{ id: AYNI, name: 'Gövdeyle aynı' }, ...RENK] : RENK); ayir(); sekme('govde'); uyar(U.not); yazilar(); if (d.ad) $('ipucu').classList.add('is-done');

/* ---------- sahne ---------- */
async function ac() {
  const bekle = setTimeout(() => { $('yukleniyor').hidden = false; }, 700);
  try {
    const [m, f, h] = await Promise.all([import('./isimlik-sahne.js'),
      KUTULU ? fetch(kok.dataset.harfler).then(r => { if (!r.ok) throw new Error('harfler ' + r.status); return r.json(); }) : null,
      KUTULU ? null : import('./harf-model.js').then(async x => { await x.yazilariYukle(); return x; })]);
    burcBul = h?.burcBul; const g = renkBul(d.govde);
    const kur = () => m.sahneKur($('tuval'), f, { sakin, aci: U.aci, pay: { kalemlik: [0, 64], organizer: [0, 64], taki: [30, 64], bebek: [44, 4] }[URUN],      // üstteki etiketler ve alttaki düğmeler için boş yer
       yapi: h ? { [URUN]: h[URUN] } : {}, ilk: { model: d.model, ad: veri(), govde: g, harf: d.harf === AYNI ? g : renkBul(d.harf) } });
    let s; try { s = kur(); } catch (e) { if (!/WebGL/i.test(e.message)) throw e; await new Promise(r => setTimeout(r, 1200)); s = kur(); }        // ekran kartı bir anlığına meşgulse bir kez daha dener
    await s.hazir; sahne = s;
    sahne.olay.cevrildi = () => $('ipucu').classList.add('is-done');
    yenile(true); clearTimeout(bekle); $('yukleniyor').hidden = true; kok.classList.add('is-ready');
    setTimeout(() => sahne.tanit(), 3100);
  } catch (err) {
    console.warn('[Tasarla]', err); clearTimeout(bekle); kok.classList.add('is-duz');
    const y = $('yukleniyor'); y.hidden = false; y.textContent = 'Bu cihazda 3B önizleme açılamadı. Bilgilerini ve rengini seçip yine de gönderebilirsin.';
  }
}
/* telefonda sitenin yüzen düğmeleri renklerin ve gönder düğmesinin üstüne binmesin: alan ekrandayken gizlenir */
new IntersectionObserver(e => document.documentElement.classList.toggle('isk-ekranda', e.at(-1).isIntersecting), { rootMargin: '-45% 0px -10% 0px' }).observe(kok.querySelector('.isk-arac'));
const yaklas = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { yaklas.disconnect(); ac(); } }, { rootMargin: '600px 0px' });
yaklas.observe(kok);
if (location.hostname === 'localhost') window.__isk = { get sahne() { return sahne; }, get plan() { return plan; }, d };
