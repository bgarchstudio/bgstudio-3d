/**
 * BG Studio 3D — Google puanını ve yorum sayısını işletme profilinden okuyan servis (Google Apps Script)
 * Kurulum adımları: KURULUM.md. Bu dosyada şifre ya da anahtar yoktur; izin, servisi kuran Google hesabından gelir.
 *
 * kur()    : bir kez elle çalıştırılır. İzni alır, ilk sayıyı okur, 6 saatlik otomatik okumayı açar.
 * yenile() : profili okur. Hata olursa son doğru sayı silinmez; Google hesap sahibine hata e-postası gönderir.
 * doGet()  : siteye yalnızca puanı, sayıyı ve okuma zamanını verir. Yorum metni ve kişi bilgisi alınmaz.
 */
const ISLETME_CID = '7240535998596070578';                 // sitedeki Google Haritalar bağlantısındaki numara
const EN_FAZLA_GUN = 30;                                   // Google'ın kuralı: okunan bilgi en çok 30 gün saklanır

function kur() {
  yenile();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'yenile').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('yenile').timeBased().everyHours(6).create();
  console.log('Hazır. Okunan: ' + PropertiesService.getScriptProperties().getProperty('sonuc'));
}

function yenile() {
  const kayit = PropertiesService.getScriptProperties();
  let yer = kayit.getProperty('yer');
  if (!yer) { yer = isletmeyiBul_(); kayit.setProperty('yer', yer); }
  const o = oku_(yer);
  if (!(o.puan >= 1 && o.puan <= 5) || !(Number.isInteger(o.sayi) && o.sayi > 0)) throw new Error('Google boş ya da geçersiz değer verdi: ' + JSON.stringify(o));
  kayit.setProperty('sonuc', JSON.stringify({ puan: Math.round(o.puan * 10) / 10, sayi: o.sayi, zaman: new Date().toISOString() }));
}

function doGet() {
  const s = JSON.parse(PropertiesService.getScriptProperties().getProperty('sonuc') || 'null');
  const taze = s && Date.now() - Date.parse(s.zaman) < EN_FAZLA_GUN * 864e5;
  return ContentService.createTextOutput(JSON.stringify(taze ? s : { hata: 'veri yok' })).setMimeType(ContentService.MimeType.JSON);
}

/* Hesaptaki işletmeler içinden sitedeki işletmeyi bulur: "accounts/…/locations/…" */
function isletmeyiBul_() {
  for (const hesap of sayfalar_('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', 'accounts', '')) {
    for (const y of sayfalar_('https://mybusinessbusinessinformation.googleapis.com/v1/' + hesap.name + '/locations', 'locations', 'readMask=name,title,metadata&pageSize=100')) {
      const adres = (y.metadata && y.metadata.mapsUri) || '';
      if ((adres.match(/[?&]cid=(\d+)/) || [])[1] === ISLETME_CID) return hesap.name + '/' + y.name;
    }
  }
  throw new Error('Bu Google hesabında BG Studio 3D işletmesi bulunamadı. Servisi işletmenin sahibi olan hesapla kur.');
}

/* Önce kararlı v4 servisi, o kapanırsa yeni Reviews servisi. */
function oku_(yer) {
  try {
    const d = getir_('https://mybusiness.googleapis.com/v4/' + yer + '/reviews?pageSize=1');
    return { puan: Number(d.averageRating), sayi: Number(d.totalReviewCount) };
  } catch (ilk) {
    try {
      const d = getir_('https://businessprofilereviews.googleapis.com/v1alpha/' + yer.replace(/^accounts\/[^/]+\//, '') + '/reviewSummary');
      return { puan: Number(d.averageRating), sayi: Number(d.reviewCount) };
    } catch (ikinci) { throw new Error(ilk.message + ' | ' + ikinci.message); }
  }
}

function sayfalar_(adres, alan, sorgu) {
  const hepsi = []; let sonraki = '';
  do {
    const d = getir_(adres + '?' + sorgu + (sonraki ? '&pageToken=' + encodeURIComponent(sonraki) : ''));
    hepsi.push.apply(hepsi, d[alan] || []); sonraki = d.nextPageToken || '';
  } while (sonraki);
  return hepsi;
}

function getir_(adres) {
  const c = UrlFetchApp.fetch(adres, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (c.getResponseCode() !== 200) throw new Error('Google ' + c.getResponseCode() + ': ' + c.getContentText().slice(0, 300));
  return JSON.parse(c.getContentText());
}
