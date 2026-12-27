/* v3.3.152 NFC girişi: simgeye dokununca telefon standa yaklaşır, QR koda dokununca kamera kodu okutur; ardından o ekran açılır. */
(() => {
  const root = document.querySelector('[data-nx-giris]');
  if (!root) return;
  const phone = root.querySelector('.nx-telefon');
  const camera = root.querySelector('[data-nx-kamera]');
  const spots = [...root.querySelectorAll('[data-nx-sec]')];
  const views = [...root.querySelectorAll('[data-nx-ek]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stacked = matchMedia('(max-width: 1100px)');
  const ease = 'cubic-bezier(.23,1,.32,1)';
  let shown = 'menu', timer = 0;

  const show = (name, delay = 0) => {
    const same = name === shown && camera.hidden;
    const view = views.find(v => v.dataset.nxEk === name);
    camera.hidden = true;
    views.forEach(v => { v.hidden = v !== view; });
    shown = name;
    if (same) return;
    view.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }], { duration: calm.matches ? 180 : 280, delay, easing: ease, fill: 'backwards' });
  };

  // Telefon kısa bir hamle yapıp döner; üst üste dokununca baştan başlar.
  const move = to => {
    phone.getAnimations().forEach(a => a.cancel());
    phone.animate([{ transform: 'none' }, { transform: to, offset: .38 }, { transform: 'none' }], { duration: 560, easing: ease });
  };

  // Telefonda örnek ekran standın altında durur; görünmüyorsa dokunulan yer ekranda kalacak kadar kaydırılır.
  const reveal = spot => {
    if (!stacked.matches) return;
    const by = Math.min(root.getBoundingClientRect().bottom - innerHeight, spot.getBoundingClientRect().top - 130);
    if (by > 24) scrollBy({ top: by, behavior: calm.matches ? 'auto' : 'smooth' });
  };

  const open = spot => {
    const name = spot.dataset.nxSec;
    clearTimeout(timer);
    reveal(spot);
    spots.forEach(s => s.setAttribute('aria-pressed', String(s === spot)));
    if ('nxQr' in spot.dataset) {
      camera.hidden = true;
      camera.dataset.kod = name;
      void camera.offsetWidth; // tarama çizgisi her dokunuşta baştan başlasın
      camera.hidden = false;
      timer = setTimeout(show, 1000, name);
      return;
    }
    show(name, calm.matches ? 0 : 130);
    if (calm.matches) return;
    move(stacked.matches ? 'translateY(-7%)' : 'translate(-9%, 2%) rotate(-3deg)');
    spot.animate([{ boxShadow: '0 0 0 0 rgba(255,255,255,.55)' }, { boxShadow: '0 0 0 22px rgba(255,255,255,0)' }], { duration: 520, easing: ease });
  };
  spots.forEach(s => s.addEventListener('click', () => open(s)));
})();
