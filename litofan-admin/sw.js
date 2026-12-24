/* BG Studio 3D — sipariş uygulaması (litofan lamba ve isme özel ürünler): yalnız bildirim. Sayfa açılışlarına karışmaz ("fetch" dinleyicisi yok).
   Bildirimin içi boş gelir; siparişler cihazdaki anahtarla burada okunur. */
import { servis, cleanOrders, statusIn, randomCode } from '../assets/js/litofan-ortak.js';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const pages = () => self.clients.matchAll({ type: 'window', includeUncontrolled: true });

const sure = (is, ms) => Promise.race([is, new Promise((_, hata) => setTimeout(() => hata(new Error('geç kaldı')), ms))]);

async function haber() {
  let title = 'Yeni sipariş',                            // dar bildirimde 12 harf kadar yer var
     body = 'Görmek için dokun.', dene = false;
  try {
    const kutu = await caches.open('litofan-ayar'), anahtar = await (await kutu.match('/anahtar'))?.text();
    dene = await kutu.delete('/dene');
    if (dene) { body = `Deneme, LT-${randomCode(4)}`; }   // gerçek sipariş bildirimiyle aynı görünür
    else {
      const d = await sure(servis({ is: 'siparisler', anahtar }), 12000), yeni = cleanOrders(d.siparisler).filter(s => statusIn(d.durumlar || {}, s) === 'yeni');
      if (yeni.length) { body = `${yeni.length > 1 ? 'Son gelen: ' : ''}${yeni[0].ad}, ${yeni[0].kod}`; }
      if (yeni.length > 1) title = `${yeni.length} sipariş`;
      await self.navigator.setAppBadge?.(yeni.length);
    }
  } catch { /* okunamadı: genel metin gösterilir, bildirim yine gelir */ }
  await self.registration.showNotification(title, { body, icon: '/litofan-admin/ikon-192.png?v=3', badge: '/litofan-admin/ikon-rozet.png?v=3', tag: 'litofan', renotify: true, data: { t: Date.now() } });
  for (const c of await pages()) c.postMessage(dene ? 'dene' : 'yenile');
}
self.addEventListener('push', e => e.waitUntil(haber()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(pages().then(l => l.length ? l[0].focus() : self.clients.openWindow('/litofan-admin/')));
});
