/* v3.3.152 NFC girişi: standdaki simgeye dokununca telefon yaklaşır ve o ekran açılır. */
(() => {
  const root = document.querySelector('[data-nx-giris]');
  if (!root) return;
  const phone = root.querySelector('.nx-telefon');
  const spots = [...root.querySelectorAll('[data-nx-sec]')];
  const views = [...root.querySelectorAll('[data-nx-ek]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.23,1,.32,1)';

  const open = spot => {
    const again = spot.getAttribute('aria-pressed') === 'true';
    spots.forEach(s => s.setAttribute('aria-pressed', String(s === spot)));
    const view = views.find(v => v.dataset.nxEk === spot.dataset.nxSec);
    views.forEach(v => { v.hidden = v !== view; });
    if (calm.matches) { if (!again) view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); return; }
    // Telefon standa doğru kısa bir hamle yapıp döner; üst üste dokununca baştan başlar.
    phone.getAnimations().forEach(a => a.cancel());
    phone.animate([{ transform: 'none' }, { transform: 'translate(-9%, 2%) rotate(-3deg)', offset: .38 }, { transform: 'none' }], { duration: 560, easing: ease });
    spot.animate([{ boxShadow: '0 0 0 0 rgba(255,255,255,.55)' }, { boxShadow: '0 0 0 22px rgba(255,255,255,0)' }], { duration: 520, easing: ease });
    if (!again) view.animate([{ opacity: 0, transform: 'translateY(8%)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 130, easing: ease, fill: 'backwards' });
  };
  spots.forEach(s => s.addEventListener('click', () => open(s)));
})();
