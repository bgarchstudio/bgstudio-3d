/* BG Studio 3D — STL Stüdyo (v3.3.76: kendi 3MF okuyucusu + OBJ; v3.3.128: dilimleme simülasyonu)
   Müşteri STL dosyasını bırakır; model tarayıcıda 3D açılır, dilimleme.js onu Bambu Lab A2L ayarlarıyla katman katman
   keser, süre ve gram bu yollardan çıkar, WhatsApp teklif mesajı hazırlanır. İnceleme tarayıcıda yapılır; v3.3.113'ten beri teklif
   istenince dosya teklif formuyla aynı özel Drive klasörüne yüklenir (15 MB'tan büyükse doğrudan Drive'a, en çok 200 MB).
   three.js yalnızca dosya seçilince CDN'den yüklenir (sayfa hızını etkilemez). */
(() => {
  const root = document.querySelector('[data-stl-studio]');
  if (!root) return;

  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/+esm';
  const STL_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/STLLoader.js/+esm';
  const ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm';
  const WA_NUMBER = '905302466903';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_MB = 60;
  // Bambu Lab A2L tablası (mm)
  const TABLA = [330, 320, 325];
  const WORKER_URL = new URL('dilimleme.js' + (new URL(document.currentScript.src).search || ''), document.currentScript.src).href;

  const $ = (sel) => root.querySelector(sel);
  const drop = $('[data-stl-drop]');
  const input = $('[data-stl-input]');
  const viewer = $('[data-stl-viewer]');
  const result = $('[data-stl-result]');
  const status = $('[data-stl-status]');
  const fileName = $('[data-stl-name]');
  const out = {
    size: $('[data-stl-size]'), weight: $('[data-stl-weight]'),
    time: $('[data-stl-time]'), fit: $('[data-stl-fit]'), support: $('[data-stl-support]')
  };
  const scrub = $('[data-stl-scrub]'), slider = $('[data-stl-layer]'), layerOut = $('[data-stl-layer-out]'), elapsedOut = $('[data-stl-elapsed]'), playBtn = $('[data-stl-play]');
  const qty = $('[data-stl-qty]');
  const unitSel = $('[data-stl-unit]');
  const materialBtns = [...root.querySelectorAll('[data-stl-material]')];
  const waLink = $('[data-stl-whatsapp]');
  const customerInput = $('[data-stl-customer]');
  const nameError = $('[data-stl-name-error]');
  const resetBtn = $('[data-stl-reset]');

  let lib = null;
  let scene, camera, renderer, controls, mesh, raf = 0;
  let current = null; // { name, volMm3, size:[x,y,z] }
  // v3.3.113: teklif istenince dosya Drive'daki teklif klasörüne yüklenir (teklif formuyla aynı uç).
  const uploadEndpoint = String(root.dataset.uploadEndpoint || '').trim();
  const UPLOAD_MAX_MB = 15; // Apps Script sınırı
  let currentFile = null;
  let summaryLines = [];
  let uploaded = null; // { file, folder, ref }
  let sending = false;
  let material = 'PLA';

  const setStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle('is-error', isError);
  };
  const waUrl = (lines) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  const readBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  // Dosyayı müşterinin adıyla açılan Drive klasörüne yükler; klasörün adını döner (kural: main.js bgKlasorAdi).
  const uploadFile = async (file, customer) => {
    const ref = Math.random().toString(36).slice(2, 6).toUpperCase();
    if (file.size > UPLOAD_MAX_MB * 1024 * 1024) {
      await window.bgBuyukYukle(file, { ref, customer, ilerleme: (o) => setStatus(`Dosyan BG Studio’ya gönderiliyor… %${Math.round(o * 100)}`) });
      const ozet = await window.bgOzetKarti(summaryLines.slice(1));
      return { ...(await kucukYukle(ozet, customer, ref)), file };
    }
    return kucukYukle(file, customer, ref);
  };
  const kucukYukle = async (file, customer, ref) => {
    const data = await readBase64(file);
    const response = await fetch(uploadEndpoint, {
      method: 'POST',
      body: JSON.stringify({ name: file.name, type: file.type, data, ref, customer, visitor: window.bgYuklemeKodu?.(), last: true, count: 1 })
    });
    const res = await response.json();
    if (!res || res.error || !res.folder) throw new Error(res?.error || 'Yükleme başarısız.');
    window.bgHaberVer?.();
    return { file, customer, folder: window.bgKlasorAdi(customer, ref), ref };
  };
  const fmt = (n, d = 0) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });

  const loadLib = async () => {
    if (lib) return lib;
    const [THREE, stl, orbit] = await Promise.all([import(THREE_URL), import(STL_URL), import(ORBIT_URL)]);
    lib = { THREE, STLLoader: stl.STLLoader, OrbitControls: orbit.OrbitControls };
    return lib;
  };
  // v3.3.76 — Kendi 3MF okuyucumuz: Bambu Studio / OrcaSlicer / PrusaSlicer "production"
  // uzantısı (parçalar 3D/Objects/*.model içinde, p:path ile bağlı), bileşen + yapı dönüşümleri,
  // birim dönüşümü ve Bambu ayar hacimlerinin (modifier) atlanması.
  const FFLATE_URL = 'https://cdn.jsdelivr.net/npm/fflate@0.8.2/+esm';
  const OBJ_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/OBJLoader.js/+esm';
  const attr = (s, k) => { const m = s.match(new RegExp('(?:^|\\s)' + k + '="([^"]*)"')); return m ? m[1] : null; };
  const mat = (t) => {
    if (!t) return [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
    const v = t.trim().split(/\s+/).map(Number);
    return v.length >= 12 ? v.slice(0, 12) : [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0];
  };
  // 3MF matrisi satır vektörü: p' = [x y z 1] · M(4x3)
  const mul = (a, b) => { // a sonra b uygulanır (önce a, sonra b) → a·b
    const r = new Array(12);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      r[i * 3 + j] = (i < 3 ? 0 : b[9 + j]) + a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j];
    }
    return r;
  };
  // v3.3.206 — Dosyanın kendi baskı ayarları (katman, duvar, dolgu, hız, destek, filament), tablaları ve varsa Bambu Studio'nun
  // dilimleme sonucu. Aynı dosyayı kendisi dilimleyen müşteri burada da aynı süreyi görür.
  const bambuOku = (names, oku) => {
    const bul = (re) => names.find((n) => re.test(n)), B = { ayar: null, tablalar: [], renk: 0, parca: new Map(), sonuc: null };
    const meta = (s) => { const o = {}; for (const m of s.matchAll(/<metadata\s+key="([^"]+)"\s+value="([^"]*)"/g)) if (!(m[1] in o)) o[m[1]] = m[2]; return o; };
    try { const n = bul(/project_settings\.config$/i); if (n) B.ayar = JSON.parse(oku(n)); } catch (_) { B.ayar = null; }
    try {
      const n = bul(/model_settings\.config$/i);
      if (n) {
        const s = oku(n), renkler = new Set(), ozelAyar = (o) => Object.fromEntries(Object.entries(o).filter(([k]) => k !== 'extruder' && B.ayar && k in B.ayar && /layer|wall|infill|shell|speed|accel|support|brim|line_width/.test(k)));
        // nesnenin ve parçanın kendi rengi ve ayarı: "nesne" ve "nesne/parça" anahtarıyla
        for (const m of s.matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/g)) {
          const no = attr(m[1], 'id'), bas = meta(m[2].split('<part')[0]), genel = { renk: +bas.extruder || 1, ozel: ozelAyar(bas) }; B.parca.set(no, genel); let var_ = false;
          for (const p of m[2].matchAll(/<part\b([^>]*)>([\s\S]*?)<\/part>/g)) if (/normal_part/.test(p[1])) { const o = meta(p[2]), x = { renk: +o.extruder || genel.renk, ozel: { ...genel.ozel, ...ozelAyar(o) } }; B.parca.set(no + '/' + attr(p[1], 'id'), x); renkler.add(x.renk); var_ = true; }
          if (!var_) renkler.add(genel.renk);
          if (B.ayar && !B.ayar.__filament) B.ayar.__filament = var_ ? [...renkler][0] : genel.renk;
        }
        B.renk = renkler.size;
        for (const m of s.matchAll(/<plate>([\s\S]*?)<\/plate>/g)) { const id = [...m[1].matchAll(/key="object_id"\s+value="(\d+)"/g)].map((x) => x[1]); if (id.length) B.tablalar.push(id); }
      }
    } catch (_) { B.tablalar = []; }
    try {
      const n = bul(/slice_info\.config$/i), s = n ? oku(n) : '', p = [...s.matchAll(/<plate>([\s\S]*?)<\/plate>/g)].map((m) => meta(m[1])).filter((x) => +x.prediction > 0);
      // tablaların bir bölümü dilimlenmemişse sonuç eksiktir, kullanılmaz
      if (p.length && p.length >= B.tablalar.length) B.sonuc = { sure: p.reduce((t, x) => t + +x.prediction, 0), gram: p.reduce((t, x) => t + (+x.weight || 0), 0), tabla: p.length };
    } catch (_) { B.sonuc = null; }
    return B;
  };
  const parse3MF = async (buf) => {
    const { unzipSync, strFromU8 } = await import(FFLATE_URL);
    const files = unzipSync(new Uint8Array(buf));
    const names = Object.keys(files);
    const skip = new Set();
    const cfgName = names.find((n) => /model_settings\.config$/i.test(n));
    if (cfgName) {
      const cfg = strFromU8(files[cfgName]);
      for (const m of cfg.matchAll(/<part\s+id="(\d+)"\s+subtype="([^"]+)"/g)) if (m[2] !== 'normal_part') skip.add(m[1]);
    }
    const bambu = bambuOku(names, (n) => strFromU8(files[n]));
    const objects = new Map(); let unit = 1;
    const UNITS = { micron: 0.001, millimeter: 1, centimeter: 10, inch: 25.4, foot: 304.8, meter: 1000 };
    for (const n of names.filter((x) => /\.model$/i.test(x))) {
      const path = '/' + n.replace(/^\/+/, '');
      const text = strFromU8(files[n]);
      if (/3dmodel\.model$/i.test(n)) { const u = attr(text.slice(0, 2000), 'unit'); if (u && UNITS[u]) unit = UNITS[u]; }
      for (const o of text.matchAll(/<object\b([^>]*)>([\s\S]*?)<\/object>/g)) {
        const id = attr(o[1], 'id'); const body = o[2]; const entry = {};
        const mesh = body.match(/<mesh>([\s\S]*?)<\/mesh>/);
        if (mesh) {
          const vs = []; for (const v of mesh[1].matchAll(/<vertex\b([^>]*)\/?>/g)) vs.push(+attr(v[1], 'x'), +attr(v[1], 'y'), +attr(v[1], 'z'));
          const ts = [], boyalar = []; for (const t of mesh[1].matchAll(/<triangle\b([^>]*)\/?>/g)) { if (t[1].includes('paint_color')) { const r = attr(t[1], 'paint_color'); if (r && r.length < 3) boyalar.push([ts.length / 3, r]); } ts.push(+attr(t[1], 'v1'), +attr(t[1], 'v2'), +attr(t[1], 'v3')); }
          if (vs.length && ts.length) entry.mesh = [vs, ts, boyalar];
        }
        const comps = [];
        for (const c of body.matchAll(/<component\b([^>]*)\/?>/g)) comps.push([attr(c[1], 'p:path') || path, attr(c[1], 'objectid'), mat(attr(c[1], 'transform'))]);
        if (comps.length) entry.comps = comps;
        objects.set(path + '#' + id, entry);
      }
    }
    const rootName = names.find((n) => /3dmodel\.model$/i.test(n));
    const rootPath = '/' + (rootName || '3D/3dmodel.model');
    const rootText = rootName ? strFromU8(files[rootName]) : '';
    const items = [...rootText.matchAll(/<item\b([^>]*)\/?>/g)].filter((m) => attr(m[1], 'printable') !== '0').map((m) => [attr(m[1], 'objectid'), mat(attr(m[1], 'transform'))]);
    const tri = [];
    const aralik = []; let parcaNo = ''; // [baş, son, nesne/parça, boya]
    const emit = (path, id, M, depth) => {
      const e = objects.get(path + '#' + id);
      if (!e || depth > 10) return;
      if (depth > 0 && skip.has(String(id))) return;
      if (e.mesh) {
        const [vs, ts, boyalar] = e.mesh, bas = tri.length;
        for (let i = 0; i < ts.length; i++) {
          const k = ts[i] * 3, x = vs[k], y = vs[k + 1], z = vs[k + 2];
          tri.push((x * M[0] + y * M[3] + z * M[6] + M[9]) * unit, (x * M[1] + y * M[4] + z * M[7] + M[10]) * unit, (x * M[2] + y * M[5] + z * M[8] + M[11]) * unit);
        }
        const boya = new Map(); for (const [n, r] of boyalar || []) { const z = [2, 5, 8].map((k) => tri[bas + n * 9 + k]), a = Math.min(...z), b = Math.max(...z); boya.set(`${r}|${a.toFixed(1)}|${b.toFixed(1)}`, [r, a, b]); }
        if (tri.length > bas) aralik.push([bas, tri.length, parcaNo + '/' + id, [...boya.values()]]);
      }
      for (const [cp, cid, cm] of e.comps || []) emit(cp, cid, mul(cm, M), depth + 1);
    };
    const pay = new Map(); // tabla + renk + özel ayar -> üçgen aralıkları
    const ayir = (tabla, no) => { for (const [a, b, p, boya] of aralik.splice(0)) { const x = bambu.parca.get(p) || bambu.parca.get(no) || { renk: 1, ozel: {} }, k = `${tabla}|${x.renk}|${JSON.stringify(x.ozel)}`; if (!pay.has(k)) pay.set(k, { tabla, renk: x.renk, ozel: x.ozel, d: [], boya: [] }); const y = pay.get(k); y.d.push([a, b]); y.boya.push(...boya); } };
    if (items.length) items.forEach(([id, M]) => { parcaNo = id; emit(rootPath, id, M, 0); ayir(Math.max(0, bambu.tablalar.findIndex((x) => x.includes(id))), id); });
    else objects.forEach((e, key) => { if (e.mesh) { const [p, id] = key.split('#'); emit(p, id, mat(null), 0); } });
    if (!tri.length) throw new Error('3MF içinde model bulunamadı');
    const geo = new lib.THREE.BufferGeometry();
    geo.setAttribute('position', new lib.THREE.Float32BufferAttribute(tri, 3));
    bambu.bolum = [...pay.values()]; bambu.boyali = bambu.bolum.some((x) => x.boya.length); geo.userData.bambu = bambu;
    return geo;
  };
  const parseOBJ = async (buf) => {
    const { OBJLoader } = await import(OBJ_URL);
    const group = new OBJLoader().parse(new TextDecoder().decode(buf));
    const out = [];
    group.traverse((o) => { if (o.isMesh) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry; const a = g.attributes.position.array; for (let i = 0; i < a.length; i++) out.push(a[i]); } });
    if (!out.length) throw new Error('OBJ içinde model bulunamadı');
    const geo = new lib.THREE.BufferGeometry();
    geo.setAttribute('position', new lib.THREE.Float32BufferAttribute(out, 3));
    return geo;
  };

  const ensureScene = () => {
    const { THREE, OrbitControls } = lib;
    if (renderer) return;
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    viewer.appendChild(renderer.domElement);
    scene.add(new THREE.HemisphereLight(0xfff4e6, 0x1a1410, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(1, 1.4, 1.2); scene.add(key);
    const rim = new THREE.DirectionalLight(0xc8894a, 1.1); rim.position.set(-1.2, 0.6, -1); scene.add(rim);
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.autoRotate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotateSpeed = 1.1;
    controls.addEventListener('start', () => { controls.autoRotate = false; });
    controls.addEventListener('end', () => { if (!reduce) controls.autoRotate = true; });
    const resize = () => {
      const w = viewer.clientWidth || 400, h = viewer.clientHeight || 300;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(viewer);
    resize();
    const loop = () => { raf = requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); };
    loop();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf) loop();
    });
  };

  const unitFactor = () => Number(unitSel?.value || 1);

  // --- Dilimleme: hesap ayrı bir iş parçacığında, sayfa donmaz
  let worker = null, jobNo = 0, busy = false, again = false, slice = null, sliceState = 'yok', progress = 0, guard = 0, debounce = 0;
  const pieces = () => Math.max(1, Math.min(9999, parseInt(qty?.value || '1', 10) || 1));
  const dims = () => (current.tablaBoy || current.size).map((s) => s * unitFactor());
  // Dosya Bambu Studio'da dilimlenmişse ve birim/malzeme değiştirilmemişse süre ve ağırlık birebir oradan alınır.
  const hazirSonuc = () => (current?.bambu?.sonuc && unitFactor() === 1 && material === current.malzeme ? current.bambu.sonuc : null);
  // Aynı tablaya kaç tane yan yana sığar (aralarda 5 mm)
  const perPlate = () => { const [x, y] = dims(); const k = (a, b) => Math.floor((TABLA[0] + 5) / (a + 5)) * Math.floor((TABLA[1] + 5) / (b + 5)); return Math.max(1, k(x, y), k(y, x)); };
  const fitOf = () => {
    const [x, y, z] = dims(), t = [...TABLA].sort((a, b) => a - b), o = [x, y, z].sort((a, b) => a - b);
    if (Math.max(x, y, z) < 5) return ['Çok küçük görünüyor. Birim cm ya da inç olabilir, aşağıdan değiştir.', true];
    if (Math.max(x, y) <= TABLA[0] && Math.min(x, y) <= TABLA[1] && z <= TABLA[2]) return ['Evet, tablaya sığıyor.', false];
    if (o.every((v, i) => v <= t[i])) return ['Evet, ama yan yatırılarak. Süre değişebilir.', true];
    return ['Hayır, bölünüp birleştirilir. Nasıl böleceğimizi birlikte seçeriz.', true];
  };
  const hm = (sec) => { const m = Math.max(1, Math.round(sec / 60)), h = Math.floor(m / 60); return h ? `${fmt(h)} sa${m % 60 && h < 100 ? ` ${m % 60} dk` : ''}` : `${m} dk`; };
  const totals = () => {
    const n = pieces(), B = hazirSonuc();
    if (B) return { n, sec: B.sure * n, gram: B.gram * n };
    if (!slice) return null;
    const one = slice.baski + slice.destek;
    return { n, sec: one * n + slice.hazirlik * Math.ceil(n / perPlate()), gram: (slice.gram + slice.destekGram) * n };
  };
  const noTime = () => { slice = null; sliceState = 'hata'; endPlay(); scrub.hidden = true; setStatus('Bu dosyanın süresini tarayıcıda çıkaramadık. Teklif istersen dosyana bakıp iletiriz.'); render(); };
  const failSlice = () => { clearTimeout(guard); worker?.terminate(); worker = null; busy = false; again = false; noTime(); };
  const calc = () => {
    if (!current) return;
    clearTimeout(debounce);
    if (busy) { again = true; return; }
    if (Math.max(...dims()) > 1500) { resetLayers(); noTime(); return; }
    if (!worker) {
      try { worker = new Worker(WORKER_URL); } catch (_) { failSlice(); return; }
      worker.onerror = failSlice;
      worker.onmessage = ({ data: m }) => {
        if (m.no !== jobNo) return;
        if (m.tip === 'ilerleme') { clearTimeout(guard); guard = setTimeout(failSlice, 60000); progress = m.o; if (!slice) render(); return; }
        if (m.tip === 'katman') { gotLayer(m); return; }
        if (m.tip === 'hata') { failSlice(); return; }
        clearTimeout(guard); busy = false;
        const B = hazirSonuc(); if (B && !again) { const o = Math.max(0.05, (B.sure - m.hazirlik) / (m.baski + m.destek)); m.baski *= o; m.destek *= o; for (let i = 0; i < m.t.length; i++) m.t[i] *= o; }
        if (again) { again = false; calc(); return; }
        slice = m; sliceState = 'tamam'; render(); startLayers();
      };
      const copy = current.pos.slice(); worker.postMessage({ tip: 'model', pos: copy, ayar: current.bambu?.ayar || null, bolum: current.bambu?.bolum || null }, [copy.buffer]);
    }
    busy = true; slice = null; progress = 0; sliceState = 'hesap'; jobNo += 1; resetLayers(); render();
    clearTimeout(guard); guard = setTimeout(failSlice, 60000);
    worker.postMessage({ tip: 'hesap', no: jobNo, carpan: unitFactor(), malzeme: material, kopya: Math.min(pieces(), perPlate()) });
  };
  const calcSoon = () => { clearTimeout(debounce); render(); debounce = setTimeout(calc, 450); };

  // --- Katman görünümü: model baskı sırasındaki hâliyle, seçilen katmanın yolları çizili
  const RENK = [[0.95, 0.61, 0.3], [1, 0.86, 0.62], [0.42, 0.68, 0.78], [0.86, 0.42, 0.3]];
  let plane = null, ghost = null, lines = null, layer = 0, asked = 0, lag = 0, playing = 0, shown = -1;
  const resetLayers = () => { endPlay(); shown = -1; asked = 0; if (lines) lines.visible = false; if (ghost) ghost.visible = false; if (plane) plane.constant = 1e9; scrub.classList.add('is-wait'); };
  const elapsed = (i) => hm(slice.hazirlik + slice.t[i] * (1 + slice.destek / slice.baski)); // destek baskıya yayılır
  const setLayer = (i, wantPath = true) => {
    layer = Math.max(0, Math.min(slice.kat - 1, i));
    const f = unitFactor(), full = layer === slice.kat - 1 && !wantPath;
    plane.constant = full ? 1e9 : (slice.h0 + layer * slice.h) / f - current.size[2] / 2; ghost.visible = !full;
    if (shown !== layer) lines.visible = false;
    slider.value = String(layer + 1); slider.setAttribute('aria-valuetext', `Katman ${layer + 1}, ${elapsed(layer)}`);
    layerOut.textContent = `Katman ${fmt(layer + 1)} / ${fmt(slice.kat)}`; elapsedOut.textContent = elapsed(layer);
    slider.style.setProperty('--dolu', `${slice.kat > 1 ? layer / (slice.kat - 1) * 100 : 100}%`);
    if (wantPath && !asked) { asked = performance.now(); worker.postMessage({ tip: 'katman', no: jobNo, i: layer }); }
  };
  const gotLayer = (m) => {
    lag = lag ? lag * 0.6 + (performance.now() - asked) * 0.4 : performance.now() - asked; asked = 0;
    if (!slice || !mesh) return;
    if (m.i !== layer) { if (!playing) setLayer(layer); return; }
    const { THREE } = lib, f = unitFactor(), [sx, sy, sz] = current.size, n = m.tur.length, P = new Float32Array(n * 6), K = new Float32Array(n * 6), h = (slice.h0 + m.i * slice.h) / f - sz / 2 + sz * 0.0008;
    for (let q = 0; q < n; q++) {
      P[q * 6] = m.yol[q * 4] / f - sx / 2; P[q * 6 + 1] = h; P[q * 6 + 2] = sy / 2 - m.yol[q * 4 + 1] / f;
      P[q * 6 + 3] = m.yol[q * 4 + 2] / f - sx / 2; P[q * 6 + 4] = h; P[q * 6 + 5] = sy / 2 - m.yol[q * 4 + 3] / f;
      const c = RENK[m.tur[q]]; K.set(c, q * 6); K.set(c, q * 6 + 3);
    }
    lines.geometry.dispose(); lines.geometry = new THREE.BufferGeometry();
    lines.geometry.setAttribute('position', new THREE.BufferAttribute(P, 3)); lines.geometry.setAttribute('color', new THREE.BufferAttribute(K, 3));
    lines.visible = true; shown = m.i;
  };
  function endPlay() { if (playing) cancelAnimationFrame(playing); playing = 0; root.classList.remove('is-playing'); playBtn?.setAttribute('aria-label', 'Baskıyı baştan izle'); }
  const play = () => {
    if (!slice) return;
    endPlay(); root.classList.add('is-playing'); playBtn.setAttribute('aria-label', 'Durdur');
    const t0 = performance.now(), D = 6500;
    const step = () => {
      const o = Math.min(1, (performance.now() - t0) / D), i = Math.round(o * (slice.kat - 1));
      // yavaş cihazda yollar beklenmez, yalnızca model büyür
      if (lag < 90 ? !asked : true) setLayer(i, lag < 90);
      if (o < 1) playing = requestAnimationFrame(step); else { endPlay(); setLayer(slice.kat - 1, false); }
    };
    playing = requestAnimationFrame(step);
  };
  const startLayers = () => {
    scrub.hidden = false; scrub.classList.remove('is-wait'); slider.min = '1'; slider.max = String(slice.kat);
    setStatus('Hazır. Çubuğu kaydır, baskıyı katman katman izle.');
    if (reduce) setLayer(slice.kat - 1, false); else play();
  };
  slider?.addEventListener('input', () => { if (slice) { endPlay(); setLayer(Number(slider.value) - 1); } });
  playBtn?.addEventListener('click', () => { if (playing) { endPlay(); setLayer(layer); } else play(); });

  // Sürenin hangi ayarla bulunduğu müşteriye açıkça yazılır
  const ayarOut = $('[data-stl-ayar]'), ayarIlk = ayarOut?.textContent || '';
  const ayarOzeti = () => { const a = slice.ayar; return [`${fmt(a.kat, 2)} mm katman`, a.vazo ? 'vazo modu' : `${a.duvar} duvar`, `%${fmt(a.dolgu * 100)} dolgu`, ...(a.dosyadan ? [a.destek ? 'destek açık' : 'destek kapalı'] : [])].join(', '); };
  const ayarMetni = () => {
    if (!slice) return ayarIlk;
    const a = slice.ayar, son = [`Yazıcının ısınma ve tabla ölçümü (${hm(414)}) süreye dahil.`];
    if (slice.tabla > 1) son.push(`${slice.tabla} tablanın toplamıdır.`);
    if (slice.degisim && !hazirSonuc()) son.push(`${fmt(slice.degisim)} renk değişimi süreye dahil.`);
    if (hazirSonuc()) return `Süre ve ağırlık, dosyandaki Bambu Studio dilimlemesinden birebir alındı (${ayarOzeti()}). ${son.join(' ')}`;
    if (a.dosyadan) return `Dosyandaki baskı ayarlarıyla hesaplandı: ${ayarOzeti()}.${a.a2l ? '' : ' Hızlar bizim yazıcımıza göre alındı.'} ${son.join(' ')}`;
    return `Standart ayarımızla hesaplandı: ${ayarOzeti()}, dosyadaki duruş. ${son.join(' ')}`;
  };
  const render = () => {
    if (!current) return;
    const [sx, sy, sz] = dims(), n = pieces(), T = totals(), wait = sliceState === 'hesap';
    out.size.textContent = `${fmt(sx, 1)} × ${fmt(sy, 1)} × ${fmt(sz, 1)} mm`;
    const [fitText, warn] = fitOf();
    out.fit.textContent = fitText; out.fit.classList.toggle('is-warn', warn);
    const pending = wait ? `Dilimleniyor, %${Math.round(progress * 100)}` : 'Dosyana bakıp biz iletelim.';
    out.time.textContent = T ? hm(T.sec) : pending;
    out.weight.textContent = T ? (T.gram < 0.1 ? '0,1 gramdan az' : `${fmt(T.gram, T.gram < 10 ? 1 : 0)} g`) : (wait ? '…' : pending);
    out.support.textContent = slice ? (slice.ayar.destek === false ? 'Dosyanda kapalı.' : slice.destek ? (hazirSonuc() ? 'Evet, süreye dahil.' : `Evet, ${hm(slice.destek * n)} eklendi.`) : 'Hayır.') : (wait ? '…' : pending);
    const ayarYazi = ayarMetni(); if (ayarOut) ayarOut.textContent = ayarYazi;
    root.classList.toggle('is-slicing', wait);
    root.style.setProperty('--dilim', wait ? progress.toFixed(3) : '1');
    const extra = $('[data-stl-time-note]');
    if (extra) { extra.hidden = !(T && n > 1); if (T && n > 1) extra.textContent = `${fmt(n)} adet toplam, tanesi ortalama ${hm(T.sec / n)}`; }
    const customer = String(customerInput?.value || '').replace(/\s+/g, ' ').trim();
    summaryLines = [
      'Merhaba BG Studio 3D, sitenizdeki STL Stüdyo’da dosyamı inceledim.',
      ...(customer ? [`Ad Soyad: ${customer}`] : []),
      `Dosya: ${current.name}`,
      `Ölçü: ${fmt(sx, 1)} × ${fmt(sy, 1)} × ${fmt(sz, 1)} mm`,
      `Malzeme: ${material} · Adet: ${n}`,
      ...(T ? [`${hazirSonuc() ? 'Bambu Studio sonucu' : 'Tahmini'}: ${out.weight.textContent}, ${hm(T.sec)}${slice?.destek ? ' (destek dahil)' : ''}`] : []),
      ...(slice ? [`Baskı ayarı: ${ayarOzeti()} (${slice.ayar.dosyadan ? 'dosyadaki ayar' : 'standart ayar'})`] : [])
    ];
    // Yükleme yapılamazsa (JS akışı dışında) müşteri dosyayı sohbete kendisi ekler.
    waLink.href = waUrl([...summaryLines, 'Dosyayı bu sohbete gönderiyorum, fiyat teklifi alabilir miyim?']);
  };

  const dropModel = () => {
    if (!mesh) return;
    scene.remove(mesh, ghost, lines); mesh.geometry.dispose(); lines.geometry.dispose(); mesh = ghost = lines = null;
  };
  // Birden çok tablalı projede ölçü, en büyük tablanın ölçüsüdür (tablalar arası boşluk sayılmaz)
  const tablaBoyu = (pos, bolum) => {
    const tablalar = [...new Set((bolum || []).map((x) => x.tabla))]; if (tablalar.length < 2) return null; const boy = [0, 0, 0];
    for (const d of tablalar.map((t) => bolum.filter((x) => x.tabla === t).flatMap((x) => x.d))) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const [x, y] of d) for (let i = x; i < y; i++) { const k = i % 3; if (pos[i] < a[k]) a[k] = pos[i]; if (pos[i] > b[k]) b[k] = pos[i]; } for (let k = 0; k < 3; k++) boy[k] = Math.max(boy[k], b[k] - a[k]); }
    return boy;
  };
  const showModel = (geometry) => {
    const { THREE } = lib;
    ensureScene();
    dropModel();
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    const center = new THREE.Vector3(); box.getCenter(center);
    geometry.translate(-center.x, -center.y, -center.z);
    geometry.rotateX(-Math.PI / 2); // STL Z-yukarı → sahne Y-yukarı
    geometry.computeVertexNormals();
    renderer.localClippingEnabled = true;
    plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e9);
    mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5, metalness: 0.02, side: THREE.DoubleSide, clippingPlanes: [plane] }));
    ghost = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.05, depthWrite: false })); ghost.visible = false;
    lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true })); lines.visible = false;
    scene.add(mesh, ghost, lines);
    const size = new THREE.Vector3(); box.getSize(size);
    const r = Math.max(size.x, size.y, size.z) || 1;
    camera.near = r / 100; camera.far = r * 100; camera.updateProjectionMatrix();
    camera.position.set(r * 1.75, r * 1.2, r * 1.95);
    controls.target.set(0, 0, 0); controls.update();
  };

  const handleFile = async (file) => {
    if (!file) return;
    if (!/\.(stl|3mf|obj)$/i.test(file.name)) { setStatus('STL, 3MF veya OBJ dosyası açabiliyoruz. STEP ya da başka bir format için dosyanı WhatsApp’tan gönder, biz açalım.', true); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setStatus(`Dosya ${MAX_MB} MB’tan büyük olduğu için burada açılmıyor. Aşağıdaki formda “Prototip / Parça” seçip ${window.bgBuyukSinir} MB’a kadar gönderebilirsin.`, true); return; }
    root.classList.add('is-loading');
    setStatus('Model açılıyor…');
    try {
      await loadLib();
      const buf = await file.arrayBuffer();
      const ext = (file.name.match(/\.(\w+)$/) || [])[1].toLowerCase();
      const geometry = ext === '3mf' ? await parse3MF(buf) : ext === 'obj' ? await parseOBJ(buf) : new lib.STLLoader().parse(buf);
      const pos = geometry.attributes.position.array;
      if (!pos.length) throw new Error('empty');
      geometry.computeBoundingBox();
      const s = geometry.boundingBox.getSize(new lib.THREE.Vector3());
      clearTimeout(guard); worker?.terminate(); worker = null; busy = false; again = false; jobNo += 1; slice = null; sliceState = 'yok';
      const bambu = geometry.userData.bambu || null, filament = String([].concat(bambu?.ayar?.filament_type || '')[(bambu?.ayar?.__filament || 1) - 1] || '').toUpperCase();
      const dosyaMalzeme = /PETG|PCTG/.test(filament) ? 'PETG' : /PLA/.test(filament) ? 'PLA' : '';
      if (dosyaMalzeme) { material = dosyaMalzeme; materialBtns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.stlMaterial === material))); }
      current = { name: file.name, pos: Float32Array.from(pos), size: [s.x, s.y, s.z], bambu, malzeme: material, tablaBoy: tablaBoyu(pos, bambu?.bolum) };
      currentFile = file;
      fileName.textContent = file.name;
      showModel(geometry);
      root.classList.add('has-model');
      result.hidden = false;
      setStatus('Model açıldı, dilimleniyor. Döndürmek için sürükle.');
      scrub.hidden = true;
      calc();
    } catch (err) {
      console.warn('[STL Stüdyo]', err);
      const why = String(err && err.message || '');
      setStatus(/model bulunamadı/i.test(why) ? 'Dosyada basılabilir bir model bulamadık. Dosyayı WhatsApp’tan gönderirsen birlikte bakalım.' : 'Bu dosyayı tarayıcıda açamadık. WhatsApp’tan gönderirsen biz açıp ölçülerini iletelim.', true);
    } finally {
      root.classList.remove('is-loading');
    }
  };

  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => handleFile(input.files?.[0]));
  ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('is-over'); }));
  ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('is-over'); }));
  drop.addEventListener('drop', (e) => handleFile(e.dataTransfer?.files?.[0]));
  qty?.addEventListener('input', calcSoon);
  customerInput?.addEventListener('input', () => {
    if (nameError && customerInput.value.trim().length >= 2) { nameError.hidden = true; customerInput.removeAttribute('aria-invalid'); }
    render();
  });
  unitSel?.addEventListener('change', calc);
  materialBtns.forEach((b) => b.addEventListener('click', () => {
    material = b.dataset.stlMaterial;
    materialBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    calc();
  }));
  waLink?.addEventListener('click', async (e) => {
    if (!uploadEndpoint || !currentFile || !current) return; // varsayılan bağlantı: müşteri dosyayı sohbete ekler
    e.preventDefault();
    if (sending) return;
    // v3.3.114: Drive klasörü müşterinin adıyla açılsın diye ad zorunlu.
    const customer = String(customerInput?.value || '').replace(/\s+/g, ' ').trim();
    if (customerInput && customer.length < 2) {
      if (nameError) nameError.hidden = false;
      customerInput.setAttribute('aria-invalid', 'true');
      customerInput.focus();
      return;
    }
    render();
    const file = currentFile;
    // Pencereyi tıklama anında aç; yükleme bitince WhatsApp'a yönlendir (açılır pencere engeline takılmaz).
    const popup = window.open('about:blank', '_blank');
    let lines;
    {
      sending = true;
      waLink.setAttribute('aria-disabled', 'true');
      setStatus('Dosyan BG Studio’ya gönderiliyor…');
      try {
        if (!uploaded || uploaded.file !== file || uploaded.customer !== customer) uploaded = await uploadFile(file, customer);
        lines = [...summaryLines, `Dosyanın klasörü: ${uploaded.folder}`, 'Fiyat teklifi alabilir miyim?'];
      } catch (err) {
        console.warn('[STL Stüdyo] yükleme', err);
        lines = [...summaryLines, 'Dosyayı bu sohbete gönderiyorum, fiyat teklifi alabilir miyim?'];
      } finally {
        sending = false;
        waLink.removeAttribute('aria-disabled');
      }
    }
    const url = waUrl(lines);
    window.bgSay?.('whatsapp');
    if (popup && !popup.closed) { popup.opener = null; popup.location.href = url; }
    else if (!window.open(url, '_blank', 'noopener,noreferrer')) window.location.href = url;
    const ok = uploaded && uploaded.file === file && uploaded.customer === customer;
    setStatus(ok ? 'Dosyan iletildi; WhatsApp’ta mesajı göndermen yeterli.' : 'Dosyan otomatik gönderilemedi; WhatsApp açıldığında dosyayı sohbete ekle.', !ok);
  });
  resetBtn?.addEventListener('click', () => {
    current = null; currentFile = null; input.value = '';
    clearTimeout(guard); clearTimeout(debounce); worker?.terminate(); worker = null; busy = false; again = false; jobNo += 1; slice = null; sliceState = 'yok';
    endPlay(); dropModel(); scrub.hidden = true;
    Object.values(out).forEach((el) => { el.textContent = ''; el.classList.remove('is-warn'); }); root.classList.remove('is-slicing');
    root.classList.remove('has-model'); result.hidden = true; setStatus('');
  });
})();
