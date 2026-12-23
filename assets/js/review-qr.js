/* Google yorum QR oluşturucu: QR tamamen tarayıcıda üretilir, bağlantı hiçbir yere gönderilmez. */
(() => {
  const root = document.querySelector('[data-review-qr]');
  if (!root) return;
  const link = root.querySelector('#yqr-link');
  const name = root.querySelector('#yqr-name');
  const box = root.querySelector('#yqr-qr');
  const check = root.querySelector('#yqr-check');
  const cardName = root.querySelector('#yqr-card-name');
  const pngBtn = root.querySelector('#yqr-png');
  const printBtn = root.querySelector('#yqr-print');
  const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const ICON_WARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>';
  const EMPTY = '<div class="yqr-qr-empty">Bağlantını yapıştırınca QR burada oluşur.</div>';
  let current = null;

  const classify = (value) => {
    let url;
    try { url = new URL(value); } catch (e) { return 'invalid'; }
    if (!/^https?:$/.test(url.protocol)) return 'invalid';
    const host = url.hostname.replace(/^www\./, '');
    if ((host === 'g.page' && /\/review\/?$/.test(url.pathname)) ||
        (host === 'search.google.com' && url.pathname.includes('writereview'))) return 'review';
    if (host === 'g.page' || host === 'maps.app.goo.gl' || host === 'goo.gl' || /(^|\.)google\.[a-z.]+$/.test(host)) return 'maps';
    return 'other';
  };
  const setCheck = (state, text) => {
    check.hidden = false;
    check.dataset.state = state;
    check.innerHTML = (state === 'ok' ? ICON_OK : ICON_WARN) + '<span></span>';
    check.querySelector('span').textContent = text;
  };

  const render = () => {
    const value = link.value.trim();
    cardName.textContent = name.value.trim() || 'İşletmenin adı';
    current = null;
    if (!value) {
      check.hidden = true; box.innerHTML = EMPTY; pngBtn.disabled = true; printBtn.disabled = true; return;
    }
    const kind = classify(value);
    if (kind === 'invalid') {
      setCheck('warn', 'Bu bir bağlantıya benzemiyor. https:// ile başlayan bağlantıyı yapıştır.');
      link.setAttribute('aria-invalid', 'true');
      box.innerHTML = EMPTY; pngBtn.disabled = true; printBtn.disabled = true; return;
    }
    link.removeAttribute('aria-invalid');
    if (kind === 'review') setCheck('ok', 'Bu bağlantı doğrudan Google yorum ekranını açar.');
    else if (kind === 'maps') setCheck('warn', 'Bu bir Haritalar bağlantısı: işletme sayfasını açar, yorum ekranını değil. Daha iyi sonuç için “Yorum iste” bağlantısını kullan.');
    else setCheck('warn', 'Bu bir Google bağlantısı değil. QR yine oluşur ama yorum ekranını açmayabilir.');
    if (typeof window.qrcode !== 'function') {
      box.innerHTML = '<div class="yqr-qr-empty">QR aracı yüklenemedi. Sayfayı yenileyip tekrar dene.</div>';
      pngBtn.disabled = true; printBtn.disabled = true; return;
    }
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(value);
      qr.make();
      current = qr;
      box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
      const svg = box.querySelector('svg');
      if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Google yorum bağlantısının QR kodu'); }
      pngBtn.disabled = false; printBtn.disabled = false;
    } catch (e) {
      box.innerHTML = '<div class="yqr-qr-empty">Bu bağlantı QR için çok uzun. Kısa “Yorum iste” bağlantısını kullan.</div>';
      pngBtn.disabled = true; printBtn.disabled = true;
    }
  };

  const slug = (text) => (text || 'isletme').toLocaleLowerCase('tr')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'isletme';

  pngBtn.addEventListener('click', () => {
    if (!current) return;
    const count = current.getModuleCount();
    const quiet = 4;
    const scale = Math.max(8, Math.floor(1200 / (count + quiet * 2)));
    const size = (count + quiet * 2) * scale;
    const canvas = document.createElement('canvas');
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#000000';
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (current.isDark(r, c)) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
    const a = document.createElement('a');
    a.download = 'google-yorum-qr-' + slug(name.value.trim()) + '.png';
    a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  });
  /* Baskı boyutları (mm). paper: hangi kâğıda basılır; A4 ve A3 kâğıdı doldurur, küçükler A4'e gerçek boyutta kesim çizgisiyle basılır. */
  const SIZES = {
    s5:  { w: 50,  h: 50,  paper: 'A4', fill: false, font: 7,  layout: 'mini' },
    s10: { w: 100, h: 100, paper: 'A4', fill: false, font: 9,    layout: 'square' },
    a6:  { w: 105, h: 148, paper: 'A4', fill: false, font: 10,   layout: 'card' },
    a5:  { w: 148, h: 210, paper: 'A4', fill: false, font: 14,   layout: 'card' },
    a4:  { w: 210, h: 297, paper: 'A4', fill: true,  font: 20,   layout: 'card' },
    a3:  { w: 297, h: 420, paper: 'A3', fill: true,  font: 28,   layout: 'card' },
  };
  const card = root.querySelector('#yqr-card');
  const sizeNote = root.querySelector('#yqr-size-note');
  const sizeInputs = [...root.querySelectorAll('input[name="yqr-size"]')];
  const selectedSize = () => (sizeInputs.find((i) => i.checked) || {}).value || 'a6';
  const applySize = () => {
    const key = selectedSize();
    const s = SIZES[key];
    card.dataset.size = key;
    card.dataset.layout = s.layout;
    card.style.setProperty('--yqr-ar', `${s.w} / ${s.h}`);
    sizeNote.textContent = s.fill
      ? `${s.paper} kâğıdın tamamına basılır.`
      : 'A4 kâğıda gerçek boyutunda basılır; kesik çizgiden kes.';
  };
  sizeInputs.forEach((i) => i.addEventListener('change', applySize));
  applySize();

  printBtn.addEventListener('click', () => {
    if (!current) return;
    const s = SIZES[selectedSize()];
    const style = document.createElement('style');
    style.id = 'yqr-print-page';
    style.textContent = `@page{size:${s.paper} portrait;margin:${s.fill ? 0 : '10mm'}}`;
    document.head.appendChild(style);
    card.style.setProperty('--yqr-pw', `${s.w}mm`);
    card.style.setProperty('--yqr-ph', `${s.h}mm`);
    card.style.setProperty('--yqr-pq', `${Math.round(Math.min(s.w, s.h) * (s.layout === 'mini' ? 0.78 : 0.58))}mm`);
    card.style.setProperty('--yqr-pf', `${s.font}pt`);
    card.classList.toggle('is-cut', !s.fill);
    const cleanup = () => { style.remove(); window.removeEventListener('afterprint', cleanup); };
    window.addEventListener('afterprint', cleanup);
    window.print();
  });

  link.addEventListener('input', render);
  name.addEventListener('input', render);
  render();
})();
