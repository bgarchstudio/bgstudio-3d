/* BG Studio 3D — litofan sipariş uygulaması (telefon). Anahtar sayfada yazmaz; stüdyodaki QR ile gelir, yalnızca bu telefona aittir, stüdyodan iptal edilir. */
import { servis, cleanOrders, statusIn, finishRecord, mergeStatus, orderKey, DURUM, numara, numaraYaz, waLinki } from '../assets/js/litofan-ortak.js';

const $ = id => document.getElementById(id);
const kutu = await caches.open('litofan-ayar');             // service worker da buradan okur
const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const kurulu = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let anahtar = await (await kutu.match('/anahtar'))?.text() || '', liste = [], seen = JSON.parse(localStorage.getItem('litofan-siparis') || '{}');
let vapid = '', acik = null, kurOlay = null, sira = 0, alindi = false;
const say = t => { $('durum').textContent = $('giris-durum').textContent = t; };      // giriş ve liste ekranından yalnızca biri görünür
const isik = d => { $('giris').dataset.isik = d; };
const NEDEN = { yetki: 'anahtar geçersiz ya da süresi dolmuş, stüdyoda “Telefona kur”a basıp yeni kareyi okut', yok: 'dosya silinmiş ya da taşınmış' };
const neden = e => NEDEN[e.message] || (/external_request|UrlFetchApp/.test(e.message) ? 'Google projesinde dış bağlantı izni verilmemiş' : e.name === 'TypeError' ? 'internet yok ya da Google’a ulaşılamadı' : e.name === 'TimeoutError' ? 'Google yanıt vermedi' : e.message);
const sor = g => servis({ ...g, anahtar });

async function baglan(k) {                                   // servis onaylamadan kaydedilmez; uymayan anahtar eskisinin yerine geçemez
  const aday = k.trim(); say('Telefon bağlanıyor…'); isik('isiniyor'); $('bagla').disabled = true;
  try { await servis({ is: 'siparisler', anahtar: aday }); anahtar = aday; await kutu.put('/anahtar', new Response(aday)); $('anahtar').value = '';
    if (!$('giris').hidden) { isik('yandi'); say('Telefon bağlandı.'); await new Promise(r => setTimeout(r, 1100)); say(''); }   // lamba yanar, sonra liste açılır
    ekran(); return true;
  } catch (e) { isik(''); if (!anahtar) $('anahtar').value = aday; say(`Telefon bağlanamadı: ${neden(e)}.`); return false; }
  finally { $('bagla').disabled = false; }
}
const gelen = new URLSearchParams(location.hash.slice(1)).get('k');
if (gelen) history.replaceState(null, '', location.pathname);   // anahtar adres çubuğunda kalmasın

ekran();                                                    // bildirim altyapısı hazırlanırken ekran boş kalmasın
const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.register('sw.js', { type: 'module' }).catch(() => null) : null;
navigator.serviceWorker?.addEventListener('message', () => yenile());

// ---------- liste ----------
const saat = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' }), tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
const zaman = ms => new Date(ms).toDateString() === new Date().toDateString() ? `bugün ${saat.format(ms)}` : `${tarih.format(ms)} ${saat.format(ms)}`;
function satir(s) {
  const li = document.createElement('li'), b = document.createElement('button'), d = statusIn(seen, s);
  const [ad, alt, em] = ['b', 'small', 'em'].map(t => document.createElement(t));
  b.type = 'button'; b.className = 'row'; b.dataset.durum = d; ad.textContent = s.ad; alt.textContent = `${s.kod}, ${zaman(s.zaman)}`; em.textContent = DURUM[d];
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
    liste = cleanOrders(d.siparisler); vapid = d.bildirim || ''; const gonder = mergeStatus(seen, d.durumlar || {}, liste); sakla(); gonder.forEach(bildirDurum);
    alindi = true; say(''); ciz(); bildirimHali();
    reg?.getNotifications().then(l => l.forEach(n => n.close())).catch(() => {});
  } catch (e) {
    if (no !== sira) return;
    if (e.message === 'yetki') { anahtar = ''; await kutu.delete('/anahtar'); ekran(); }
    if (anahtar && !alindi) { $('liste').replaceChildren(); $('ozet').textContent = ''; }
    say(`Siparişler alınamadı: ${neden(e)}.`);
  } finally { if (no === sira) { $('yenile').disabled = false; $('yenile').removeAttribute('aria-busy'); } }
}

// ---------- sipariş ----------
async function ac(s) {
  acik = s; const tel = numara(s.tel);
  $('d-ad').textContent = s.ad; $('d-alt').textContent = `${s.kod}, ${zaman(s.zaman)}${tel ? `, ${numaraYaz(tel).replace(/ /g, '\u00a0')}` : ''}`;
  $('d-tel').hidden = !tel; $('d-telsiz').hidden = Boolean(tel);
  if (tel) { $('d-wa').href = waLinki(tel, `Merhaba ${s.ad.split(' ')[0]}, sitemizden gönderdiğiniz litofan lamba tasarımı (${s.kod}) bize ulaştı.`); $('d-ara').href = `tel:+${tel}`; }
  $('d-bitir').textContent = statusIn(seen, s) === 'bitti' ? 'Bekleyenlere geri al' : 'Tamamlandı olarak işaretle';
  const p = document.createElement('p'); p.textContent = 'Fotoğraflar yükleniyor…'; $('d-foto').replaceChildren(p); $('detay').showModal();
  if (statusIn(seen, s) === 'yeni') isaretle(s, { durum: 'acildi', zaman: s.zaman });
  try {
    const d = await sor({ is: 'siparis', id: s.id }); if (acik !== s) return;
    const im = await createImageBitmap(new Blob([Uint8Array.from(atob(d.veri), c => c.charCodeAt(0))], { type: 'image/jpeg' })); if (acik !== s) return;
    const n = Math.max(1, Math.round(im.width / im.height)); $('d-foto').classList.toggle('four', n === 4);
    $('d-foto').replaceChildren(...['Ön', 'Sağ', 'Arka', 'Sol', 'Üst'].slice(0, n).map((ad, i) => {
      const f = document.createElement('figure'), cv = document.createElement('canvas'), c = document.createElement('figcaption'); cv.width = cv.height = 480;
      cv.getContext('2d').drawImage(im, i * im.height, 0, im.height, im.height, 0, 0, 480, 480); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', `${ad} yüzün fotoğrafı`); c.textContent = ad; f.append(cv, c); return f;
    })); im.close();
  } catch (e) { if (acik === s) p.textContent = `Fotoğraflar açılamadı: ${neden(e)}.`; }
}
$('d-kapat').addEventListener('click', () => $('detay').close());
$('detay').addEventListener('click', e => { if (e.target === $('detay')) $('detay').close(); });
$('detay').addEventListener('close', () => { acik = null; setTimeout(() => { if (!acik) $('d-foto').replaceChildren(); }, 300); });   // kapanırken içerik kaybolmasın
$('d-bitir').addEventListener('click', () => {
  const s = acik, bitti = statusIn(seen, s) !== 'bitti'; isaretle(s, finishRecord(seen, s, bitti)); $('detay').close();
  say(`${s.ad} siparişi ${bitti ? 'tamamlandı' : 'bekleyenlere geri alındı'}.`);
});
$('biten-d').addEventListener('click', () => { const a = $('biten').hidden; $('biten').hidden = !a; $('biten-d').setAttribute('aria-expanded', String(a)); });
$('yenile').addEventListener('click', yenile);
addEventListener('visibilitychange', () => { if (!document.hidden) yenile(); });
setInterval(() => { if (!document.hidden) yenile(); }, 120000);

// ---------- bildirim ----------
const destek = Boolean(reg && 'PushManager' in window && 'Notification' in window);
async function abone() {
  const b = Uint8Array.from(atob(vapid.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); const r = await navigator.serviceWorker.ready;
  let a = await r.pushManager.getSubscription();
  if (a && a.options.applicationServerKey && String(new Uint8Array(a.options.applicationServerKey)) !== String(b)) { await a.unsubscribe(); a = null; }
  a ||= await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b }); await sor({ is: 'abone', adres: a.endpoint });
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
  $('dene').disabled = true;
  try { await kutu.put('/dene', new Response('1')); const d = await sor({ is: 'dene' }); if (!d.gonderilen) { await kutu.delete('/dene'); throw new Error('Google bildirimi iletemedi'); } say('Deneme gönderildi, birkaç saniye içinde gelir.'); }
  catch (e) { say(`Deneme gönderilemedi: ${neden(e)}.`); } finally { $('dene').disabled = false; }
});

// ---------- kurulum ----------
function ekran() {
  const iosTarayici = ios && !kurulu;
  $('giris').hidden = Boolean(anahtar); $('bas').hidden = !anahtar; if (ios && kurulu) $('elle').open = true; $('ios').hidden = !(anahtar && iosTarayici); $('kur').hidden = !(anahtar && kurOlay && !kurulu);
  if (!anahtar) { isik(''); alindi = false; liste = []; ciz(); $('izin').hidden = $('dene-k').hidden = true; }
}
$('bagla').addEventListener('click', async () => { const k = $('anahtar').value; if (!k.trim()) { say('Önce kurulum anahtarını yapıştır.'); $('anahtar').focus(); return; } if (await baglan(k)) yenile(); });
$('anahtar').addEventListener('keydown', e => { if (e.key === 'Enter') $('bagla').click(); });
$('kopyala').addEventListener('click', async () => { try { await navigator.clipboard.writeText(anahtar); $('kopyala').textContent = 'Kopyalandı'; } catch { say('Kopyalanamadı, yeniden dene.'); } });
addEventListener('beforeinstallprompt', e => { e.preventDefault(); kurOlay = e; ekran(); });
$('kur-d').addEventListener('click', async () => { kurOlay.prompt(); await kurOlay.userChoice; kurOlay = null; ekran(); });
if (gelen && gelen !== anahtar && !await baglan(gelen)) { /* uyarı ekranda, önceki bağlantı duruyor */ } else yenile();
