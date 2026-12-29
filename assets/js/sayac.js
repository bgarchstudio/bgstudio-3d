/* v3.3.202 BG Studio 3D'nin kendi ziyaret sayacı. Çerez yazmaz, ziyaretçiye numara vermez; yalnız "hangi gün, hangi sayfa, hangi adım" toplamı tutulur (cloudflare/sayac-worker.js). Sayılar yalnız panelde görünür. */
(() => {
  // Eskiden kullanılan Google Analytics'in tarayıcıda bıraktıkları silinir.
  try { localStorage.removeItem('bgstudio3d_consent_v1'); } catch (_) {}
  document.cookie.split(';').map(c => c.trim().split('=')[0]).filter(c => /^_g(a|id|at)($|_)/.test(c)).forEach(c => ['', ';domain=.bgstudio.com.tr', ';domain=3d.bgstudio.com.tr'].forEach(d => { document.cookie = `${c}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/${d}`; }));

  let kendi = false; // stüdyonun kendi cihazı: panelden #sayma ile açılınca işaretlenir
  try { if (location.hash === '#sayma') { localStorage.setItem('bg-sayma', '1'); history.replaceState(null, '', location.pathname); } kendi = !!localStorage.getItem('bg-sayma'); } catch (_) {}
  const deneme = ['localhost', '127.0.0.1'].includes(location.hostname) && window.BG_SAYAC_DENE;
  const acik = !kendi && (deneme || !navigator.webdriver && location.hostname === '3d.bgstudio.com.tr');
  const ADRES = deneme || 'https://sayac.bgstudio.com.tr/api/sayac'; // site GitHub'dan gelir, Cloudflare'den geçmez: sayaç ayrı alt adreste
  const sayfa = new URL(document.querySelector('link[rel="canonical"]')?.href || location.href).pathname;
  const giden = new Set();
  const say = (tur, ad = sayfa) => { // bir sayfa açılışında her adım bir kez sayılır
    if (!acik || giden.has(tur + ad)) return;
    giden.add(tur + ad);
    const veri = JSON.stringify({ tur, ad });
    if (!navigator.sendBeacon?.(ADRES, veri)) fetch(ADRES, { method: 'POST', body: veri, mode: 'no-cors', keepalive: true }).catch(() => {});
  };
  window.bgSay = say;

  const KAYNAK = [['yapay-zeka', /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/], ['instagram', /(^|\.)instagram\.com$|^com\.instagram/], ['facebook', /(^|\.)(facebook\.com|fb\.com|fb\.me)$|^com\.facebook/],
    ['whatsapp', /(^|\.)(whatsapp\.com|wa\.me)$|^com\.whatsapp/], ['google', /(^|\.)google\.[a-z.]+$|^com\.google/], ['arama', /(^|\.)(bing\.com|yandex\.[a-z.]+|duckduckgo\.com|yahoo\.com|ecosia\.org)$/], ['shopier', /(^|\.)shopier\.com$/], ['bgstudio', /(^|\.)bgstudio\.com\.tr$/]];
  const nereden = () => {
    const p = new URLSearchParams(location.search), u = (p.get('utm_source') || '').toLowerCase();
    const isim = u && (/chatgpt|openai|perplexity|gemini|copilot|claude/.test(u) ? 'yapay-zeka' : (/insta|^ig$/.test(u) ? 'instagram' : ['facebook', 'whatsapp', 'google', 'shopier'].find(k => u.includes(k))));
    if (isim) return isim;
    if (p.has('igsh')) return 'instagram';
    if (p.has('gclid')) return 'google';
    if (!document.referrer) return p.has('fbclid') ? 'facebook' : 'dogrudan';
    let ev = ''; try { ev = new URL(document.referrer).hostname; } catch (_) {}
    return KAYNAK.find(([, r]) => r.test(ev))?.[0] || 'diger';
  };
  const icten = document.referrer.startsWith(location.origin + '/');
  const yeni = (performance.getEntriesByType?.('navigation')[0]?.type || 'navigate') === 'navigate'; // yenileme ve geri tuşu yeni ziyaret değildir
  const basla = () => { if (yeni) { if (!icten) say('ziyaret', nereden()); say('sayfa'); } };
  if (document.prerendering) document.addEventListener('prerenderingchange', basla, { once: true }); else basla();

  // Sipariş yolu: tasarlamaya başladı, siparişe geçti. WhatsApp, telefon ve Shopier main.js ile sipariş betiklerinden gelir.
  const TASARLA = '.ltf-stage,.isk-arac,[data-kur],[data-kur-fb],[data-stl-studio]', SIPARIS = '#ltf-name,#ltf-phone,[data-isk="kisi"],[data-isk="telefon"],[data-quote-form] input,[data-quote-form] textarea,.sor input';
  for (const t of ['click', 'change']) document.addEventListener(t, e => { if (e.isTrusted && e.target.closest?.(TASARLA) && !e.target.closest('a')) say('tasarla'); }, true);
  document.addEventListener('focusin', e => { if (e.target.matches?.(SIPARIS)) say('siparis'); });
})();
