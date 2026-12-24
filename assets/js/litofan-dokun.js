/* BG Studio 3D — 3B önizlemede parmak hareketi (v3.3.126)
   Parmak nesnenin üstündeyse nesne her yöne döner, sayfa yerinde kalır. Nesnenin dışındaysa dikey hareket sayfayı
   kaydırır, yatay hareket nesneyi yalnızca yana çevirir. İkisi aynı anda olmaz. Fare davranışı değişmez.
   kutu(): nesnenin tuval içindeki dikdörtgeni { x0, y0, x1, y1 } (CSS pikseli). */
export function dokunusAyir(canvas, controls, kutu) {
  const PAY = 10, alt = controls.minPolarAngle, ust = controls.maxPolarAngle;
  let geri = 0;
  const ustunde = e => {
    const r = canvas.getBoundingClientRect(), k = kutu(), x = e.clientX - r.left, y = e.clientY - r.top;
    return x > k.x0 - PAY && x < k.x1 + PAY && y > k.y0 - PAY && y < k.y1 + PAY;
  };
  const ac = () => { controls.minPolarAngle = alt; controls.maxPolarAngle = ust; };
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('touchstart', e => { if (e.cancelable && e.touches.length === 1 && ustunde(e.touches[0])) e.preventDefault(); }, { passive: false });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    clearTimeout(geri); ac();
    if (!ustunde(e)) controls.minPolarAngle = controls.maxPolarAngle = controls.getPolarAngle();   // sayfa kayarken nesne eğilmesin
  }, true);
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { clearTimeout(geri); geri = setTimeout(ac, 500); });   // kalan yavaşlama da bitsin
}
/* Sahnedeki noktaların (THREE.Vector3) tuvaldeki sınırları */
export function ekranKutusu(noktalar, camera, w, h, v) {
  const k = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const n of noktalar) {
    v.copy(n).project(camera); const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
    k.x0 = Math.min(k.x0, x); k.x1 = Math.max(k.x1, x); k.y0 = Math.min(k.y0, y); k.y1 = Math.max(k.y1, y);
  }
  return k;
}
