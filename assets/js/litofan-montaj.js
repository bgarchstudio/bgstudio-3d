/* BG Studio 3D — /litofan-lamba/ montaj bölümü (v3.3.116)
   Lambanın parçalarını ayrık hâlden monte hâle getirir. Bölüm ekrana yaklaşınca litofan-tasarla.js yükler.
   Parçalar yalnızca görüntü için burada çizilir: yuvalar ve paylar yoktur, baskı dosyası sitede durmaz. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { dokunusAyir, ekranKutusu } from './litofan-dokun.js';

const HALF = 58, P = 100, BASE = 16, TOP = BASE + 92, BV = 0.6;

function plate(h, { hole = 0, half = HALF, seat = false } = {}) {       // yatay plaka, kenarları hafif kırık
  const a = half - BV, s = new THREE.Shape();
  if (seat) {                                                            // LED yuvası ve arkaya açılan kablo kanalı tek çizgi
    const r = 29.8, w = 1.8, k = Math.asin(w / r);
    s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(w, a); s.lineTo(w, r * Math.cos(k));
    s.absarc(0, 0, r, Math.PI / 2 - k, Math.PI / 2 + k, true); s.lineTo(-w, a); s.lineTo(-a, a);
  } else { s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(-a, a); }
  s.closePath();
  if (hole) { const q = hole + BV, p = new THREE.Path(); p.moveTo(-q, -q); p.lineTo(-q, q); p.lineTo(q, q); p.lineTo(q, -q); p.closePath(); s.holes.push(p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * BV, bevelSize: BV, bevelThickness: BV, bevelSegments: 2, curveSegments: 40 });
  g.rotateX(-Math.PI / 2); g.translate(0, BV, 0); return g;              // çizimdeki +y arkaya (-z) bakar
}

/* photo(i): i. yüzün kare tuvali. root: [data-ltf-montaj]. Söz verir: { refresh(i), model(n) }. Kurulum parça parça yapılır, sayfa kayarken donmaz. */
export async function mountAssembly(root, { photo, count }) {
  const nefes = () => new Promise(r => setTimeout(r));
  const q = s => root.querySelector(s), canvas = q('canvas'), range = q('input[type="range"]'), play = q('[data-play]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(matchMedia('(pointer: coarse)').matches ? 1.75 : 2, devicePixelRatio)); renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false;      // gölge yalnızca parçalar oynayınca yenilenir
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), room = new RoomEnvironment();
  await nefes(); scene.environment = pm.fromScene(room, 0.04).texture; scene.environmentIntensity = 0.55; room.dispose(); pm.dispose(); await nefes();
  const key = new THREE.DirectionalLight(0xfff4e6, 2.3); key.position.set(-190, 420, 260); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.8; key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -200, right: 200, top: 260, bottom: -200, near: 50, far: 900 }); scene.add(key);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.ShadowMaterial({ opacity: 0.15 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 3000), controls = new OrbitControls(camera, canvas);
  controls.enableZoom = controls.enablePan = false; controls.enableDamping = !calm.matches; controls.rotateSpeed = 0.7;
  controls.minPolarAngle = 0.5; controls.maxPolarAngle = Math.PI * 0.49;

  const mat = (color, roughness = 0.72) => new THREE.MeshStandardMaterial({ color, roughness });
  const dark = mat(0x3b3430), white = mat(0xffffff, 0.5), paper = mat(0xf4f0e8, 0.55);
  const group = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const base = group(), kit = group(), sides = group(), tray = group(), top = group(), frame = group(), lid = group();
  put(base, plate(BASE, { seat: true }), dark); put(base, new THREE.BoxGeometry(114, BASE / 2, 114), dark, 0, BASE / 4 + 0.1);
  const post = new RoundedBoxGeometry(11, 92.6, 11, 2, BV), neck = new RoundedBoxGeometry(8.8, 8, 8.8, 2, BV);     // neck: kapağın geçtiği tepe
  for (const x of [-1, 1]) for (const z of [-1, 1]) { put(base, post, dark, x * 52.5, BASE + 45.7, z * 52.5); put(base, neck, dark, x * 51.4, TOP, z * 51.4); }
  put(kit, new THREE.CylinderGeometry(29.4, 29.4, 8, 72), white, 0, BASE / 2 + 4);
  put(kit, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 9.5, -28], [0, 9.5, -44], [0, 9.5, -60], [5, 4, -78], [22, 1.4, -104], [60, 1.4, -122]].map(a => new THREE.Vector3(...a))), 80, 1.35, 12), white);
  put(tray, plate(1.6, { hole: 46, half: 53.6 }), dark, 0, TOP + 4); put(frame, plate(10.8, { hole: 46 }), dark, 0, TOP); put(lid, plate(10.8), dark, 0, TOP);

  const box = new THREE.BoxGeometry(P, P, 3), yan = new THREE.BoxGeometry(P, P - 0.8, 3).translate(0, -0.4, 0), face = new THREE.PlaneGeometry(P - 8, P - 8), faces = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(), tex = new THREE.CanvasTexture(photo(i)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffc07a, emissiveMap: tex, emissiveIntensity: 0 });
    put(g, i < 4 ? yan : box, paper);      // yan levhanın üstü direğin ucundan 0,8 mm aşağıda: aynı yükseklikte iki yüzey tırtıklı görünür
    put(g, face, m, 0, 0, 1.56).castShadow = false; faces.push({ tex, m }); renderer.initTexture(tex); await nefes();
    if (i < 4) { const t = new THREE.Group(); g.position.set(0, BASE - 4 + P / 2, 51.8); t.rotation.y = i * Math.PI / 2; t.add(g); sides.add(t); }
    else { g.rotation.x = -Math.PI / 2; g.position.y = TOP + 7.1; top.add(g); }
  }

  // [parça, altındaki parçayla ayrık hâldeki ek mesafesi, üst yüzünün monte yüksekliği]; kit kendi başına iner, üsttekiler birlikte alçalır
  const SETS = { 5: [[kit, 46, 0], [sides, 112, 0], [tray, 24, 0], [top, 22, 0], [frame, 34, TOP + 10.8]], 4: [[kit, 46, 0], [sides, 112, 0], [lid, 28, TOP + 10.8]] };
  let n = count, t = 0, run = 0, height = 0, dirty = true, seen = true;
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  /* Kadraj: görünen parçaların kutusu her açıda ve her adımda tuvale %8 payla sığar; kullanıcının baktığı yön korunur. */
  const dir = new THREE.Vector3(), rx = new THREE.Vector3(), uy = new THREE.Vector3(), v = new THREE.Vector3();
  function frameAll() {
    dir.copy(camera.position).sub(controls.target); if (dir.lengthSq() < 1) dir.set(-330, 190, 560); dir.normalize();
    rx.set(dir.z, 0, -dir.x).normalize(); uy.crossVectors(dir, rx);
    const mid = height / 2, ty = Math.tan(camera.fov * Math.PI / 360) * 0.92, tx = ty * camera.aspect; let d = 0;
    for (const y of [-mid, mid]) for (const [x, z] of [[-HALF, -HALF], [HALF, -HALF], [-HALF, HALF], [HALF, HALF]]) {
      v.set(x, y, z); const near = v.dot(dir);
      d = Math.max(d, near + Math.abs(v.dot(rx)) / tx, near + Math.abs(v.dot(uy)) / ty);
    }
    controls.target.set(0, mid, 0); camera.position.copy(controls.target).addScaledVector(dir, d); camera.lookAt(controls.target);
  }
  const adimlar = { 4: [...root.querySelectorAll('ol[data-model="4"] button')], 5: [...root.querySelectorAll('ol[data-model="5"] button')] };
  let son = '';
  function apply() {
    const set = SETS[n], len = set.length;
    for (const [o] of [...SETS[5], ...SETS[4]]) o.visible = false;
    let above = 0;
    set.forEach(([o, gap, rise], i) => {
      const y = gap * (1 - ease(t * len - i)); o.visible = true;
      o.position.y = i ? above += y : y; if (rise) height = rise + above;
    });
    for (const f of faces) f.m.emissiveIntensity = 0.55 * ease((t - 0.94) / 0.06);     // son parça oturunca ışık yanar
    const cur = Math.max(0, Math.min(len - 1, Math.ceil(t * len - 1e-6) - 1));
    renderer.shadowMap.needsUpdate = true; dirty = true; range.value = t;
    const hal = [n, cur, Math.floor(t * len + 1e-6), run ? 1 : 0, t > 0.999].join(); if (hal === son) return; son = hal;      // sayfa her karede yeniden dizilmesin
    adimlar[n].forEach((b, i) => { b.classList.toggle('is-done', t * len >= i + 1 - 1e-6); if (i === cur) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
    range.setAttribute('aria-valuetext', `${Math.floor(t * len + 1e-6)} / ${len} parça yerinde`);
    play.textContent = run ? 'Durdur' : t > 0.999 ? 'Baştan oynat' : 'Montajı oynat';
  }
  const stop = () => { cancelAnimationFrame(run); run = 0; };
  function go(to, ms) {
    stop(); if (calm.matches) { t = to; return apply(); }
    const from = t; let s = 0;
    const f = now => { s ||= now; const k = Math.min(1, (now - s) / ms); t = from + (to - from) * k; run = k < 1 ? requestAnimationFrame(f) : 0; apply(); };
    run = requestAnimationFrame(f);
  }
  const start = () => { if (t > 0.999) t = 0; go(1, (1 - t) * SETS[n].length * 1150); };
  function model(m) {
    stop(); n = m;
    for (const b of root.querySelectorAll('[data-pick]')) b.setAttribute('aria-pressed', String(Number(b.dataset.pick) === n));
    for (const o of root.querySelectorAll('ol[data-model]')) o.hidden = Number(o.dataset.model) !== n;
    apply();
  }
  const hizala = () => {                                                              // telefonda bölüm ekrana tam oturur
    if (!matchMedia('(max-width: 900px)').matches) return;
    const fark = root.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollMarginTop);
    if (Math.abs(fark) > 2) root.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  };
  play.addEventListener('click', () => { hizala(); if (run) { stop(); apply(); } else start(); });
  range.addEventListener('input', () => { stop(); t = Number(range.value); apply(); });
  for (const b of root.querySelectorAll('[data-pick]')) b.addEventListener('click', () => model(Number(b.dataset.pick)));
  for (const o of root.querySelectorAll('ol[data-model]')) [...o.querySelectorAll('button')].forEach((b, i, all) => b.addEventListener('click', () => { hizala(); go((i + 1) / all.length, 800); }));

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    dirty = true;
  }
  const nokta = [-HALF, HALF].flatMap(x => [0, 1].flatMap(y => [-HALF, HALF].map(z => new THREE.Vector3(x, y, z))));
  dokunusAyir(canvas, controls, () => { nokta.forEach((p, i) => { p.y = (i >> 1) % 2 * height; }); return ekranKutusu(nokta, camera, canvas.clientWidth, canvas.clientHeight, v); });
  size();
  new ResizeObserver(size).observe(canvas); controls.addEventListener('change', () => { dirty = true; });
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(canvas);
  model(n);
  frameAll(); await Promise.race([renderer.compileAsync(scene, camera), new Promise(r => setTimeout(r, 4000))]);
  renderer.setAnimationLoop(() => { if (!seen) return; controls.update(); if (dirty) { dirty = false; frameAll(); renderer.render(scene, camera); } });
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));
  // bölüm ilk kez iyice görününce bir kez kendiliğinden oynar (hareket azaltma açıksa oynamaz)
  const once = new IntersectionObserver(e => { if (!e.at(-1).isIntersecting) return; once.disconnect(); if (!calm.matches && t === 0 && !run) start(); }, { threshold: 0.6 });
  once.observe(canvas);
  return { model, refresh(i) { faces[i].tex.image = photo(i); faces[i].tex.needsUpdate = true; dirty = true; } };
}
