/* BG Studio 3D — sipariş uygulaması (telefon): litofan lamba, isme özel ürünler, teklif formu ve STL Stüdyo dosyaları. Anahtar sayfada yazmaz; stüdyodaki QR ile gelir, yalnızca bu telefona aittir, stüdyodan iptal edilir. */
import * as ortak from '../assets/js/litofan-ortak.js';
import { URUNLER, urunAyir, tasarimOku, satirlar } from '../assets/js/isimlik-ortak.js';
import { servis, cleanOrders, statusIn, finishRecord, mergeStatus, orderKey, DURUM, numara, numaraYaz, waLinki } from '../assets/js/litofan-ortak.js';

{                                                    // yazı alanları dışında sağ tık, basılı tutma menüsü, seçim ve sürükleme kapalı
  const yazi = e => e.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])');
  for (const t of ['contextmenu', 'selectstart', 'dragstart']) document.addEventListener(t, e => { if (!yazi(e)) e.preventDefault(); }, true);
}

const $ = id => document.getElementById(id);
const kutu = await caches.open('litofan-ayar');             // service worker da buradan okur
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let anahtar = await (await kutu.match('/anahtar'))?.text() || '', liste = [], seen = JSON.parse(localStorage.getItem('litofan-siparis') || '{}');
const silinen = new Set();
let vapid = '', acik = null, kurOlay = null, sira = 0, alindi = false, acilis = Date.now(), deneGeldi = false;
const say = t => { $('durum').textContent = $('giris-durum').textContent = t; };      // giriş ve liste ekranından yalnızca biri görünür
const isik = d => { $('giris').dataset.isik = d; };
const NEDEN = { yetki: 'karenin süresi dolmuş, bilgisayarda “Telefona kur”a yeniden basıp çıkan kareyi okut', yok: 'dosya silinmiş ya da taşınmış' };
const neden = e => NEDEN[e.message] || (/external_request|UrlFetchApp/.test(e.message) ? 'Google projesinde dış bağlantı izni verilmemiş' : e.name === 'TypeError' ? 'internet yok ya da Google’a ulaşılamadı' : e.name === 'TimeoutError' ? 'Google yanıt vermedi' : e.message);
const sor = g => servis({ ...g, anahtar });

async function baglan(k) {                                   // servis onaylamadan kaydedilmez; uymayan anahtar eskisinin yerine geçemez
  const aday = k.trim(); say('Telefon bağlanıyor…'); isik('isiniyor');
  try { await servis({ is: 'siparisler', anahtar: aday }); anahtar = aday; await kutu.put('/anahtar', new Response(aday)); navigator.storage?.persist?.().catch(() => {});   // yer açılırken silinmesin
    if (!$('giris').hidden) { isik('yandi'); say('Telefon bağlandı.'); await new Promise(r => setTimeout(r, 1100)); say(''); }   // lamba yanar, sonra liste açılır
    ekran(); return true;
  } catch (e) { isik(''); say(`Telefon bağlanamadı: ${neden(e)}.`); return false; }
}
/* karedeki kod: yeni kısa biçim (22 harf) ya da eski uzun biçim (k= ve 32 harf) */
const kodOku = h => /^k=([0-9a-f]{32})$/.exec(h)?.[1] || (/^[\w-]{22}$/.test(h) ? Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('') : '');
const gelen = kodOku(location.hash.slice(1));
if (location.hash) history.replaceState(null, '', location.pathname);   // anahtar adres çubuğunda kalmasın

ekran();                                                    // bildirim altyapısı hazırlanırken ekran boş kalmasın
const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.register('sw.js', { type: 'module' }).catch(() => null) : null;
navigator.serviceWorker?.addEventListener('message', e => { if (e.data !== 'dene') return yenile(); deneGeldi = true; say('Deneme bildirimi telefonuna ulaştı. Görmek için ekranı yukarıdan aşağı kaydır.'); });

// ---------- liste ----------
const saat = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }), tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
const zaman = ms => new Date(ms).toDateString() === new Date().toDateString() ? `bugün ${saat.format(ms)}` : `${tarih.format(ms)} ${saat.format(ms)}`;
const turu = s => (s.tur === 'dosya' ? { kisi: s.ad, dosya: true } : urunAyir(s.ad)), dosyaMi = s => s?.tur === 'dosya', boyYaz = b => (b >= 1048576 ? `${(b / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const urunAdi = m => { const t = m ? URUNLER[m].ek : 'litofan lamba'; return t[0].toLocaleUpperCase('tr') + t.slice(1); };
function satir(s) {
  const li = document.createElement('li'), b = document.createElement('button'), d = statusIn(seen, s);
  const [ad, alt, em] = ['b', 'small', 'em'].map(t => document.createElement(t));
  b.type = 'button'; b.className = 'row'; b.dataset.durum = d; const { kisi, model, dosya } = turu(s); ad.textContent = kisi; alt.textContent = `${dosya ? 'Gönderilen dosya' : urunAdi(model)}, ${zaman(s.zaman)}`; em.textContent = DURUM[d];
  b.append(ad, alt, em); b.addEventListener('click', () => ac(s)); li.append(b); return li;
}
function ciz() {
  const bek = liste.filter(s => statusIn(seen, s) !== 'bitti'), bit = liste.filter(s => statusIn(seen, s) === 'bitti'), yeni = bek.filter(s => statusIn(seen, s) === 'yeni').length;
  $('liste').replaceChildren(...bek.map(satir)); $('bos').hidden = !anahtar || !alindi || Boolean(bek.length); $('ozet').textContent = !alindi ? 'Siparişlere bakılıyor…' : yeni ? `${yeni} yeni${bek.length > yeni ? `, ${bek.length - yeni} bekliyor` : ' sipariş'}` : bek.length ? `${bek.length} sipariş bekliyor` : 'Hepsi tamam'; $('biten').replaceChildren(...bit.map(satir));
  $('biten-d').hidden = !bit.length; $('biten-d').textContent = `Tamamlananlar (${bit.length})`; if (!bit.length) { $('biten').hidden = true; $('biten-d').setAttribute('aria-expanded', 'false'); }
  if (yeni) navigator.setAppBadge?.(yeni).catch(() => {}); else navigator.clearAppBadge?.().catch(() => {});
  return bek.length;
}
const sakla = () => localStorage.setItem('litofan-siparis', JSON.stringify(seen));
const bildirDurum = k => sor({ is: 'durum', k, kayit: seen[k] }).catch(() => {});             // gitmezse bir sonraki yenilemede yeniden denenir
function isaretle(s, kayit) { const k = orderKey(s.kod, s.ad); seen[k] = { ...kayit, t: Date.now() }; sakla(); ciz(); bildirDurum(k); }
async function yenile() {
  if (!anahtar) return; const no = ++sira; $('yenile').disabled = true; $('yenile').setAttribute('aria-busy', 'true');
  if (!alindi) { ciz(); $('liste').replaceChildren(...[1, 2, 3].map(() => { const li = document.createElement('li'); li.className = 'bekle'; li.setAttribute('aria-hidden', 'true'); return li; })); }
  try {
    const d = await sor({ is: 'siparisler' }); if (no !== sira) return;
    liste = (ortak.gelenler?.(d) ?? cleanOrders(d.siparisler)).filter(s => !silinen.has(s.id)); vapid = d.bildirim || ''; const gonder = mergeStatus(seen, d.durumlar || {}, liste); sakla(); gonder.forEach(bildirDurum);
    alindi = true; say(''); ciz(); bildirimHali();
    reg?.getNotifications().then(l => l.forEach(n => { if (n.data?.t < acilis) n.close(); })).catch(() => {});   // yalnız uygulamaya dönmeden önce gelenler; açıkken gelen, dokunulana kadar kalır
  } catch (e) {
    if (no !== sira) return;
    if (e.message === 'yetki') { anahtar = ''; await kutu.delete('/anahtar'); ekran(); }
    if (anahtar && !alindi) { $('liste').replaceChildren(); $('ozet').textContent = ''; }
    say(`Siparişler alınamadı: ${neden(e)}.`);
  } finally { if (no === sira) { $('yenile').disabled = false; $('yenile').removeAttribute('aria-busy'); } }
}

// ---------- sipariş ----------
/* isme özel ürün: müşterinin gördüğü ürün görseli ve basılacak bilgiler */
async function tasarimGoster(u8, model, acikMi) {
  const t = tasarimOku(u8), f = document.createElement('figure'), im = new Image(), dl = document.createElement('dl'); f.className = 'tek'; dl.className = 'bilgi';
  im.alt = `${urunAdi(model)} önizlemesi`; im.src = URL.createObjectURL(new Blob([u8], { type: 'image/jpeg' })); try { await im.decode(); } finally { URL.revokeObjectURL(im.src); } if (!acikMi()) return;
  if (t) dl.append(...satirlar(t.d, id => id === t.d.govde ? t.renk.govde.name : t.renk.harf.name).map(([a, v]) => { const x = document.createElement('div'), k = document.createElement('dt'), y = document.createElement('dd'); k.textContent = a; y.textContent = v; x.append(k, y); return x; }));
  f.append(im); $('d-foto').classList.remove('four'); $('d-foto').replaceChildren(f, dl);
}
/* teklif formu ya da STL Stüdyo dosyaları: adları, boyları ve görsellerin küçük hâli; dosyanın kendisi Drive'da açılır */
async function dosyaGoster(s) {
  const { dosyalar } = await sor({ is: 'talep', id: s.id }); if (acik !== s) return;
  const ul = document.createElement('ul'), kucuk = []; ul.className = 'dosya';
  for (const d of dosyalar) {
    const li = document.createElement('li'), ad = document.createElement('span'), boy = document.createElement('small'); ad.textContent = d.ad; boy.textContent = boyYaz(d.boy); li.append(ad, boy); ul.append(li);
    if (!d.kucuk) continue;
    const f = document.createElement('figure'), im = new Image(); f.className = 'kucuk'; im.alt = d.ad; im.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(d.kucuk), c => c.charCodeAt(0))]));
    if (await im.decode().then(() => true, () => false)) { f.append(im); kucuk.push(f); } URL.revokeObjectURL(im.src);
  }
  if (acik === s) { $('d-foto').classList.remove('four'); $('d-foto').replaceChildren(...kucuk, ul); }
}
async function ac(s) {
  acik = s; const tel = numara(s.tel);
  const { kisi, model, dosya } = turu(s); $('d-ad').textContent = kisi; $('d-alt').textContent = `${dosya ? 'Gönderilen dosya' : urunAdi(model)}, ${s.kod}, ${zaman(s.zaman)}${tel ? `, ${numaraYaz(tel).replace(/ /g, '\u00a0')}` : ''}`;
  $('d-tel').hidden = !tel; $('d-telsiz').hidden = Boolean(tel); $('d-telsiz').textContent = dosya ? 'Müşterinin mesajı WhatsApp’tan gelir; bu kod mesajda da yazar.' : 'Bu siparişte telefon numarası yok.';
  $('d-drive').hidden = !dosya; $('d-baski').hidden = Boolean(dosya); $('d-sil').textContent = dosya ? 'Bu talebi sil' : 'Siparişi sil'; if (dosya) $('d-drive').href = `https://drive.google.com/drive/folders/${encodeURIComponent(s.id)}`;
  if (tel) { $('d-wa').href = waLinki(tel, `Merhaba ${s.ad.split(' ')[0]}, sitemizden gönderdiğiniz ${model ? URUNLER[model].ad.toLocaleLowerCase('tr') : 'litofan lamba'} tasarımı (${s.kod}) bize ulaştı.`); $('d-ara').href = `tel:+${tel}`; }
  $('d-bitir').textContent = statusIn(seen, s) === 'bitti' ? 'Bekleyenlere geri al' : 'Tamamlandı olarak işaretle';
  const p = document.createElement('p'); const ne = dosya ? 'Dosyalar' : model ? 'Tasarım' : 'Fotoğraflar'; p.textContent = `${ne} yükleniyor…`; $('d-foto').replaceChildren(p); $('detay').showModal();
  if (statusIn(seen, s) === 'yeni') isaretle(s, { durum: 'acildi', zaman: s.zaman });
  try {
    if (dosya) return await dosyaGoster(s);
    const d = await sor({ is: 'siparis', id: s.id }); if (acik !== s) return;
    const u8 = Uint8Array.from(atob(d.veri), c => c.charCodeAt(0)); if (model) return await tasarimGoster(u8, model, () => acik === s);
    const yon = ortak.yonOku?.(u8), im = await createImageBitmap(new Blob([u8], { type: 'image/jpeg' })); if (acik !== s) return;
    const n = Math.max(1, Math.round(im.width / im.height)); $('d-foto').classList.toggle('four', n === 4);
    $('d-foto').replaceChildren(...['Ön', 'Sağ', 'Arka', 'Sol', 'Üst'].slice(0, n).map((ad, i) => {
      const f = document.createElement('figure'), cv = document.createElement('canvas'), c = document.createElement('figcaption'); cv.width = cv.height = 480;
      cv.getContext('2d').drawImage(im, i * im.height, 0, im.height, im.height, 0, 0, 480, 480); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `${ad} yüzün fotoğrafı`); c.textContent = i === 4 && yon ? `${ad}, çevrilmiş` : ad; f.append(cv, c); return f;
    })); im.close();
  } catch (e) { if (acik === s) p.textContent = `${ne} açılamadı: ${neden(e)}.`; }
}
$('d-kapat').addEventListener('click', () => $('detay').close());
$('detay').addEventListener('click', e => { if (e.target === $('detay')) $('detay').close(); });
$('detay').addEventListener('close', () => { acik = null; setTimeout(() => { if (!acik) $('d-foto').replaceChildren(); }, 300); });   // kapanırken içerik kaybolmasın
$('d-bitir').addEventListener('click', () => {
  const s = acik, bitti = statusIn(seen, s) !== 'bitti'; isaretle(s, finishRecord(seen, s, bitti)); $('detay').close();
  say(`${turu(s).kisi} ${dosyaMi(s) ? 'talebi' : 'siparişi'} ${bitti ? 'tamamlandı' : 'bekleyenlere geri alındı'}.`);
});
/* Silme: önce adıyla sorulur, Google sildiğini söylemeden listeden kalkmaz. Drive'ın çöp kutusuna gider. */
let silinecek = null;
$('d-sil').addEventListener('click', () => {
  const s = silinecek = acik; $('s-ad').textContent = `${turu(s).kisi} ${dosyaMi(s) ? 'talebi' : 'siparişi'} silinsin mi?`;
  $('s-alt').textContent = `${dosyaMi(s) ? 'Gönderdiği dosyalar' : 'Tasarımı ve önizleme bağlantısı'} silinir. 30 gün içinde Drive’ın çöp kutusundan geri alabilirsin.`; $('s-not').textContent = ''; $('sil').showModal();
});
$('s-vazgec').addEventListener('click', () => $('sil').close());
$('sil').addEventListener('click', e => { if (e.target === $('sil') && !$('s-tamam').disabled) $('sil').close(); });
$('sil').addEventListener('cancel', e => { if ($('s-tamam').disabled) e.preventDefault(); });
$('s-tamam').addEventListener('click', async () => {
  const s = silinecek, k = orderKey(s.kod, s.ad), t = $('s-tamam'); t.disabled = $('s-vazgec').disabled = true; t.textContent = 'Siliniyor…'; $('s-not').textContent = '';
  try {
    await sor({ is: 'sil', id: s.id, k, ...(dosyaMi(s) && { tur: 'dosya' }) });
    silinen.add(s.id); liste = liste.filter(x => x.id !== s.id); delete seen[k]; sakla(); ciz(); $('sil').close(); $('detay').close(); say(`${turu(s).kisi} ${dosyaMi(s) ? 'talebi' : 'siparişi'} silindi.`);
  } catch (e) {
    $('s-not').textContent = `Silinemedi: ${e.message === 'yetki' ? 'Google’daki sipariş kodunun yeni sürümü henüz dağıtılmadı' : neden(e)}.`;
  } finally { t.disabled = $('s-vazgec').disabled = false; t.textContent = 'Sil'; }
});
$('biten-d').addEventListener('click', () => { const a = $('biten').hidden; $('biten').hidden = !a; $('biten-d').setAttribute('aria-expanded', String(a)); });
$('yenile').addEventListener('click', yenile);
addEventListener('visibilitychange', () => { if (!document.hidden) { acilis = Date.now(); yenile(); } });
setInterval(() => { if (!document.hidden) yenile(); }, 120000);

// ---------- bildirim ----------
const destek = Boolean(reg && 'PushManager' in window && 'Notification' in window);
async function abone() {
  const b = Uint8Array.from(atob(vapid.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); const r = await navigator.serviceWorker.ready;
  let a = await r.pushManager.getSubscription();
  if (a && a.options.applicationServerKey && String(new Uint8Array(a.options.applicationServerKey)) !== String(b)) { await a.unsubscribe(); a = null; }
  a ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b }); await sor({ is: 'abone', adres: a.endpoint });
  for (const e of await navigator.serviceWorker.getRegistrations()) if (new URL(e.scope).pathname === '/litofan-admin/') await e.unregister();   // eski adresin kaydı: aynı bildirim iki kez gelmesin
}
let kayitli = false;
async function bildirimHali() {
  const izin = destek ? Notification.permission : 'yok', goster = Boolean(anahtar && vapid && !(ios && !kurulu));
  $('izin').hidden = !goster || izin === 'granted'; $('izin-d').hidden = izin !== 'default';
  if (izin === 'denied') $('izin-p').textContent = 'Bildirimler bu uygulama için kapalı. Telefonunun ayarlarından bildirim iznini aç, sonra uygulamayı yeniden başlat.';
  if (izin === 'yok') $('izin-p').textContent = 'Bu tarayıcı bildirim desteklemiyor. Android’de Chrome, iPhone’da Safari ile kur.';
  $('dene-k').hidden = !goster || izin !== 'granted';
  $('bos-p').textContent = goster && izin === 'granted' ? 'Yeni sipariş gelince telefonuna bildirim gelir.' : 'Siteden gelen siparişler burada görünür.';
  if (goster && izin === 'granted' && !kayitli) { kayitli = true; await abone().catch(e => { kayitli = false; say(`Bildirim kaydı yapılamadı: ${neden(e)}.`); }); }
}
$('izin-d').addEventListener('click', async () => { await Notification.requestPermission(); bildirimHali(); });
$('dene').addEventListener('click', async () => {
  $('dene').disabled = true; deneGeldi = false;
  try { await kutu.put('/dene', new Response('1')); const d = await sor({ is: 'dene' }); if (!d.gonderilen) { await kutu.delete('/dene'); throw new Error('Google bildirimi iletemedi'); } if (!deneGeldi) say('Deneme gönderildi, birkaç saniye içinde gelir.'); }
  catch (e) { say(`Deneme gönderilemedi: ${neden(e)}.`); } finally { $('dene').disabled = false; }
});

// ---------- kurulum ----------
function ekran() {
  const iosTarayici = ios && !kurulu;
  $('giris').hidden = Boolean(anahtar); $('bas').hidden = !anahtar; $('ios').hidden = !(anahtar && iosTarayici); $('kur').hidden = !(anahtar && kurOlay && !kurulu);
  if (!anahtar) { isik(''); alindi = false; liste = []; ciz(); $('izin').hidden = $('dene-k').hidden = true; }
}
// Kare uygulamanın içinden okutulur. Telefonun kendi okuyucusu yoksa (iPhone) jsQR yüklenir. Görüntü telefondan çıkmaz.
const KARE = /^https:\/\/3d\.bgstudio\.com\.tr\/(?:admin|litofan-admin)\/#([\w=-]+)$/;
const bekle = ms => new Promise(r => setTimeout(r, ms));
async function okuyucu() {
  if ((await self.BarcodeDetector?.getSupportedFormats?.().catch(() => []))?.includes('qr_code')) {
    const d = new BarcodeDetector({ formats: ['qr_code'] }); let calisir = true;
    const yedek = async v => (await jsqrOku())(v);
    return async v => { if (calisir) try { return (await d.detect(v))[0]?.rawValue; } catch { calisir = false; } return yedek(v); };
  }
  return jsqrOku();
}
let jsqr;
async function jsqrOku() {
  await import('./jsqr.min.js'); const cv = jsqr ||= document.createElement('canvas'), t = cv.getContext('2d', { willReadFrequently: true });
  return v => { const o = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)); cv.width = v.videoWidth * o; cv.height = v.videoHeight * o; if (!cv.width) return ''; t.drawImage(v, 0, 0, cv.width, cv.height);
    return self.jsQR(t.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' })?.data; };
}
async function tara() {
  const d = $('tara'), v = $('tara-v'), yaz = t => { if ($('tara-p').textContent !== t) $('tara-p').textContent = t; };
  let akis = null, acikMi = true; const birak = () => { acikMi = false; akis?.getTracks().forEach(t => t.stop()); v.srcObject = null; };
  d.classList.remove('buldu'); d.classList.add('kapali'); yaz('Kamera açılıyor…'); say(''); d.showModal(); d.addEventListener('close', birak, { once: true });
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('kamera yok');
    akis = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 1280 } } });
    if (!acikMi) return birak(); v.srcObject = akis; await v.play(); const oku = await okuyucu();
    d.classList.remove('kapali'); yaz('Bilgisayardaki kareyi çerçevenin içine getir.');
    while (acikMi) {
      const m = await oku(v); if (!acikMi) return; const k = kodOku(KARE.exec(m || '')?.[1] || '');
      if (k) { d.classList.add('buldu'); navigator.vibrate?.(40); await bekle(250); d.close(); if (await baglan(k)) yenile(); return; }
      if (m) yaz('Bu başka bir kare. BG Studio 3D’de “Telefona kur”a basınca çıkanı okut.');
      await bekle(140);
    }
  } catch (e) {
    if (!acikMi) return; birak(); d.classList.add('kapali');
    yaz(e.name === 'NotAllowedError' ? 'Kamera izni kapalı. Telefonunun ayarlarından bu uygulamaya kamera izni ver ya da kareyi telefonunun kendi kamerasıyla okut.' : 'Kamera açılamadı. Kareyi telefonunun kendi kamerasıyla da okutabilirsin.');
  }
}
$('okut').addEventListener('click', tara); $('tara-kapat').addEventListener('click', () => $('tara').close());
addEventListener('visibilitychange', () => { if (document.hidden && $('tara-v').srcObject) $('tara').close(); });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurOlay = e; ekran(); });
$('kur-d').addEventListener('click', async () => { kurOlay.prompt(); await kurOlay.userChoice; kurOlay = null; ekran(); });
if (gelen && gelen !== anahtar && !await baglan(gelen)) { /* uyarı ekranda, önceki bağlantı duruyor */ } else yenile();
