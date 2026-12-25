/* BG Studio 3D — büyük harfli ürünler: takı standı ve bebek doğum harfi.
   Yöntem: şekiller görünmeyen bir tuvale milimetre ölçüsüyle çizilir, kenarı çıkarılır ve kalınlık verilir.
   Böylece birbirine değen el yazısı harfleri, çerçeve ve bütün kabartmalar tek parça, basılabilir gövde olur. */
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { yuzuDuzle } from './yuzey.js';

/* ---------- yazı tipleri (hepsi SIL OFL) ---------- */
const CDN = 'https://cdn.jsdelivr.net/npm/@fontsource/';
const YAZI = [
  ['BG Blok', '900', 'montserrat@5.2.8/files/montserrat-latin-900-normal', 'U+0000-024F'],
  ['BG Rakam', '900', 'nunito@5.2.7/files/nunito-latin-900-normal', 'U+0000-024F'],
  ['BG Imza', '400', 'pacifico@5.3.1/files/pacifico-latin-400-normal', 'U+0000-00FF,U+0131'],
  ['BG Imza', '400', 'pacifico@5.3.1/files/pacifico-latin-ext-400-normal', 'U+0100-0130,U+0132-024F'],
];
export const yazilariYukle = (kaynak = yol => CDN + yol + '.woff2') => Promise.all(YAZI.map(async ([ad, weight, yol, unicodeRange]) => {
  const r = await fetch(kaynak(yol)); if (!r.ok) throw new Error('yazı tipi ' + r.status);
  const f = new FontFace(ad, await r.arrayBuffer(), { weight, unicodeRange }); await f.load(); document.fonts.add(f);
}));
const BLOK = '900 100px "BG Blok"', RAKAM = '900 100px "BG Rakam"', IMZA = '400 100px "BG Imza"';

/* ---------- çizim levhası: birim mm, y aşağı ---------- */
const Q = 3;                                                // mm başına nokta
class Levha {
  constructor(w, h, pay = 2) {
    this.w = w; this.h = h; this.pay = pay; this.W = Math.ceil((w + pay * 2) * Q); this.H = Math.ceil((h + pay * 2) * Q);
    const c = this.c = document.createElement('canvas'); c.width = this.W; c.height = this.H;
    const x = this.x = c.getContext('2d', { willReadFrequently: true }); x.setTransform(Q, 0, 0, Q, pay * Q, pay * Q); x.lineCap = x.lineJoin = 'round';
  }
  kes(f) { this.x.save(); this.x.globalCompositeOperation = 'destination-out'; f(this.x); this.x.restore(); return this; }
  ekle(l) { this.x.drawImage(l.c, -l.pay, -l.pay, l.W / Q, l.H / Q); return this; }
  oku() { this.v = this.x.getImageData(0, 0, this.W, this.H); return this; }
  dolu(x, y) { const X = Math.round((x + this.pay) * Q), Y = Math.round((y + this.pay) * Q); return X >= 0 && Y >= 0 && X < this.W && Y < this.H && this.v.data[(Y * this.W + X) * 4 + 3] > 127; }
  /* çizimin gerçek dış hattından içeri doğru siler (fontun üst üste binen iç hatları işe karışmaz) */
  daralt(pay, kaynak = this) {
    const y = new Path2D(), ek = l => { l.forEach((p, i) => y[i ? 'lineTo' : 'moveTo'](p.x, kaynak.h - p.y)); y.closePath(); };
    for (const s of kaynak.sekil()) { ek(s.getPoints()); s.holes.forEach(k => ek(k.getPoints())); }
    return this.kes(x => { x.lineWidth = pay * 2; x.stroke(y); });
  }
  /* kenar çıkarma (marching squares) -> THREE.Shape listesi, y yukarı, sol alt köşe 0,0 */
  sekil(tol = 0.045) {
    const { W, H } = this, d = (this.v = this.x.getImageData(0, 0, W, H)).data, a = (x, y) => d[(y * W + x) * 4 + 3];
    for (let x = 0; x < W; x++) d[x * 4 + 3] = d[((H - 1) * W + x) * 4 + 3] = 0;          // kenara dayanan çizim de kapalı çizgi versin
    for (let y = 0; y < H; y++) d[y * W * 4 + 3] = d[(y * W + W - 1) * 4 + 3] = 0;
    const son = new Int32Array(W * H * 2).fill(-1), bas = [];
    const T = (x, y) => (y * W + x) * 2, L = (x, y) => (y * W + x) * 2 + 1;
    for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
      const k = (a(x, y) > 127 ? 1 : 0) | (a(x + 1, y) > 127 ? 2 : 0) | (a(x + 1, y + 1) > 127 ? 4 : 0) | (a(x, y + 1) > 127 ? 8 : 0);
      if (!k || k === 15) continue;
      const t = T(x, y), b = T(x, y + 1), l = L(x, y), r = L(x + 1, y), bag = (p, q) => { son[p] = q; bas.push(p); };
      switch (k) {
        case 1: bag(l, t); break; case 2: bag(t, r); break; case 4: bag(r, b); break; case 8: bag(b, l); break;
        case 3: bag(l, r); break; case 6: bag(t, b); break; case 12: bag(r, l); break; case 9: bag(b, t); break;
        case 5: bag(l, t); bag(r, b); break; case 10: bag(t, r); bag(b, l); break;
        case 14: bag(t, l); break; case 13: bag(r, t); break; case 11: bag(b, r); break; case 7: bag(l, b); break;
      }
    }
    const nokta = e => {
      const i = e >> 1, x = i % W, y = (i / W) | 0, p = a(x, y), q = e & 1 ? a(x, y + 1) : a(x + 1, y), t = (127.5 - p) / (q - p);
      return new THREE.Vector2((x + 0.5 + (e & 1 ? 0 : t)) / Q - this.pay, this.h + this.pay - (y + 0.5 + (e & 1 ? t : 0)) / Q);
    };
    const dis = [], ic = [];
    for (const b of bas) {
      if (son[b] < 0) continue;
      const l = []; for (let e = b; son[e] >= 0;) { l.push(nokta(e)); const n = son[e]; son[e] = -1; e = n; }
      const s = sadelestir(l, tol), al = s.length > 2 ? THREE.ShapeUtils.area(s) : 0;
      if (Math.abs(al) > 0.4) (al > 0 ? dis : ic).push({ s, al: Math.abs(al), sh: null });
    }
    dis.sort((p, q) => p.al - q.al); for (const e of dis) e.sh = new THREE.Shape(e.s);
    for (const e of ic) { const o = dis.find(k => k.al > e.al && icinde(e.s[0], k.s)); if (o) o.sh.holes.push(new THREE.Path(e.s)); }
    return dis.map(e => e.sh);
  }
}
function sadelestir(l, tol) {                              // Douglas-Peucker, kapalı çizgi
  const n = l.length; if (n < 8) return l;
  let u = 0, m = 0; for (let i = 1; i < n; i++) { const d = l[i].distanceToSquared(l[0]); if (d > m) { m = d; u = i; } }
  const p = [...l, l[0]], kal = new Uint8Array(n + 1); kal[0] = kal[u] = kal[n] = 1;
  const y = [[0, u], [u, n]];
  while (y.length) {
    const [a, b] = y.pop(), dx = p[b].x - p[a].x, dy = p[b].y - p[a].y, uz = Math.hypot(dx, dy); let en = 0, k = -1;
    for (let i = a + 1; i < b; i++) { const d = uz > 1e-6 ? Math.abs((p[i].x - p[a].x) * dy - (p[i].y - p[a].y) * dx) / uz : p[i].distanceTo(p[a]); if (d > en) { en = d; k = i; } }
    if (en > tol) { kal[k] = 1; y.push([a, k], [k, b]); }
  }
  return l.filter((_, i) => kal[i]);
}
function icinde(p, l) { let v = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < (l[j].x - l[i].x) * (p.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) v = !v; return v; }

/* Üçgenlemenin sağlaması: üçgenlerin alanı şeklin alanını tutmuyorsa noktalar gözle görülmeyecek kadar (0,02 mm'den az) oynatılıp yeniden denenir */
function saglam(sh) {
  const c0 = sh.getPoints(6), h0 = sh.holes.map(k => k.getPoints(6)), hedef = Math.abs(THREE.ShapeUtils.area(c0)) - h0.reduce((t, k) => t + Math.abs(THREE.ShapeUtils.area(k)), 0);
  let iyi = sh, hata = Infinity;
  for (let i = 0; i < 8; i++) {
    let n = i * 7 + 1; const oy = v => { n = (n * 16807) % 2147483647; const a = n / 2147483647 - 0.5; n = (n * 16807) % 2147483647; return i ? new THREE.Vector2(v.x + a * 0.005 * i, v.y + (n / 2147483647 - 0.5) * 0.005 * i) : v; };
    const c = c0.map(oy), h = h0.map(k => k.map(oy)), t = new THREE.Shape(c); t.holes = h.map(k => new THREE.Path(k)); const p = t.extractPoints(6), d = p.shape, dl = p.holes; if (THREE.ShapeUtils.isClockWise(d)) d.reverse();
    const f = THREE.ShapeUtils.triangulateShape(d, dl), v = [d, ...dl].flat(); let al = 0;
    for (const [a, b, e] of f) al += Math.abs((v[b].x - v[a].x) * (v[e].y - v[a].y) - (v[e].x - v[a].x) * (v[b].y - v[a].y)) / 2;
    const u = Math.abs(al - hedef) / hedef; if (u < hata) { hata = u; iyi = t; } if (u < 0.002) break;
  }
  if (hata > 0.01) console.warn('[Harf] üçgenleme sapması', hata.toFixed(3)); return iyi;
}
/* şekle kalınlık verir: z0..z1, x ve y kaydırmalı */
function kalinlik(sekil, z0, z1, { x = 0, y = 0, pah = 0.5 } = {}) {
  const g = new THREE.ExtrudeGeometry(sekil.map(saglam), { depth: z1 - z0 - pah * 2, bevelEnabled: pah > 0, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1, curveSegments: 6 });
  g.translate(x, y, z0 + pah); const n = toCreasedNormals(yuzuDuzle(g), 0.6); g.dispose();
  n.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count).fill(1), 1)); return n;
}
const olcer = document.createElement('canvas').getContext('2d');
function olc(font, yazi) { olcer.font = font; const m = olcer.measureText(yazi); return { l: -m.actualBoundingBoxLeft, u: m.actualBoundingBoxAscent, w: m.actualBoundingBoxRight + m.actualBoundingBoxLeft, h: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent }; }

/* büyük harf: h boyunda; geniş harfler enCok'a sığacak kadar daralır. gom: altta düzlenen ya da tabana gömülen pay */
function buyukHarf(harf, h, enCok, gom = 0) {
  const m = olc(BLOK, harf), kuyruk = harf === 'Q' ? m.h - m.u : 0, sy = (h + gom) / (m.u + kuyruk), sx = Math.min(sy, enCok / m.w), w = m.w * sx;
  const ciz = x => { x.save(); x.font = BLOK; x.translate(-m.l * sx, h + gom - kuyruk * sy); x.scale(sx, sy); x.fillText(harf, 0, 0); x.restore(); };
  return { w, ciz };
}

/* el yazısı isim; istenen kalınlıkta dış payı olan levhaya çizilir */
function imza(ad, enCok, boyCok, dis) {
  const m = olc(IMZA, ad), k = Math.min(enCok / m.w, boyCok / m.h), w = m.w * k, h = m.h * k;
  const levha = kalin => { const l = new Levha(w, h, dis + 3); l.x.save(); l.x.font = IMZA; l.x.translate(-m.l * k, m.u * k); l.x.scale(k, k); if (kalin) { l.x.lineWidth = kalin * 2 / k; l.x.strokeText(ad, 0, 0); } l.x.fillText(ad, 0, 0); l.x.restore(); return l; };
  return { w, h, levha };
}

/* ================= takı standı ================= */
const TAKI = { boy: 250, taban: 16, tabanD: 60, panel: [-10, 0], ism: [9, 18], delik: 2.6, adim: 12 };
let takiMalzeme = null;
export function taki({ ad, harf }) {
  const T = TAKI, h = T.boy - T.taban, H = buyukHarf(harf, h, 262, 2), l = new Levha(H.w, h + 4); H.ciz(l.x); l.oku();
  /* kolye çentikleri: harfin üst kenarındaki düzlüklerde */
  const ustu = x => { let u = 0; while (u < 16 && !l.dolu(x, u)) u++; return u; }, aday = []; let bas = null;
  for (let x = 0; x <= H.w + 1; x++) {
    if (x <= H.w && ustu(x) < 9) bas ??= x;
    else if (bas !== null) { const en = x - 1 - bas, n = Math.max(0, Math.floor((en - 16) / 14) + 1); for (let i = 0; i < n; i++) aday.push(bas + en / 2 + (i - (n - 1) / 2) * 14); bas = null; }
  }
  const cok = Math.min(6, aday.length), centik = Array.from({ length: cok }, (_, i) => aday[cok === 1 ? 0 : Math.round(i * (aday.length - 1) / (cok - 1))]).map(x => ({ x, y: ustu(x) + 6 }));
  const oy = (x, p) => { for (const c of centik) { x.beginPath(); x.moveTo(c.x, -5); x.lineTo(c.x, c.y); x.lineWidth = 3.6 + p * 2; x.stroke(); } };
  const dar = new Levha(H.w, h + 4); H.ciz(dar.x); dar.daralt(5).kes(x => oy(x, 4)).oku();
  l.kes(x => oy(x, 0));
  /* isimlik */
  const I = imza(ad, Math.min(230, Math.max(150, H.w * 0.9)), 64, 7), arka = I.levha(6.5).oku();
  { const { W, H: Y } = arka, d = arka.v.data; for (let x = 0; x < W; x++) { let dolu = false; for (let y = 0; y < Y; y++) { const i = (y * W + x) * 4 + 3; if (dolu) d[i] = 255; else if (d[i] > 200) dolu = true; } } arka.x.putImageData(arka.v, 0, 0); }   // altı dolu: tabana oturur
  const arkaS = arka.sekil(), iy = T.taban + 3, levhaUst = x => { const X = x + I.w / 2; for (let y = -9; y < I.h; y++) if (arka.dolu(X, y)) return iy + I.h - y; return 0; };
  /* küpe delikleri: kenardan pay bırakan ızgara; isimliğin arkasında kalanlar delinmez */
  const sekil = l.sekil(), delik = [], nx = Math.ceil(H.w / 2 / T.adim), noktalar = sekil.map(s => s.getPoints());
  for (let y = 11; y < h; y += T.adim) for (let i = -nx; i <= nx; i++) {
    const x = H.w / 2 + i * T.adim, Y = T.taban + h - y; if (!dar.dolu(x, y) || Y < levhaUst(x - H.w / 2) + 3) continue;
    const k = noktalar.findIndex(n => icinde({ x, y: h + 4 - y }, n)); if (k < 0) continue;
    const p = new THREE.Path(); p.absarc(x, h + 4 - y, T.delik / 2 + 0.3, 0, Math.PI * 2, true); sekil[k].holes.push(p); delik.push([x - H.w / 2, Y]);
  }
  const W = Math.max(H.w + 26, I.w + 34), r = 5, tz = T.tabanD, tb = new THREE.Shape(), z0 = -26, tx = W / 2, P = Math.PI;
  tb.moveTo(-tx + r, 0); tb.lineTo(tx - r, 0); tb.absarc(tx - r, r, r, -P / 2, 0); tb.lineTo(tx, tz - r); tb.absarc(tx - r, tz - r, r, 0, P / 2); tb.lineTo(-tx + r, tz); tb.absarc(-tx + r, tz - r, r, P / 2, P); tb.lineTo(-tx, r); tb.absarc(-tx + r, r, r, P, P * 1.5);
  const tabanS = new THREE.Shape(tb.getPoints(6).filter((v, i, d) => v.distanceTo(d[(i + 1) % d.length]) > 1e-3));
  const taban = kalinlik([tabanS], 0, T.taban, { pah: 1 }); taban.rotateX(-P / 2); taban.translate(0, 0, z0 + tz);
  const yer = { x: -I.w / 2, y: iy }, parca = [
    { geo: taban, renk: 'govde' },
    { geo: kalinlik(sekil, ...T.panel, { x: -H.w / 2, y: T.taban - 4 }), renk: 'govde' },
    { geo: kalinlik(arkaS, ...T.ism, { ...yer, pah: 0.8 }), renk: 'govde' },
    { geo: kalinlik(I.levha(0).sekil(), T.ism[1] - 0.6, T.ism[1] + 2.2, { ...yer, pah: 0.4 }), renk: 'harf' },
  ];
  return { w: W, h: T.boy, derinlik: tz, orta: z0 + tz / 2, dolu: T.boy, parca, anahtar: harf, bilgi: { en: W, delik: delik.length, kolye: centik.length }, sus: takilar(centik.map(c => [c.x - H.w / 2, T.taban + h - c.y + 1.8]), delik, levhaUst) };
}
function takilar(centik, delik, ust) {
  const M = takiMalzeme ??= { altin: new THREE.MeshStandardMaterial({ color: '#e0b768', roughness: 0.24, metalness: 0.85 }), inci: new THREE.MeshStandardMaterial({ color: '#fbf6ee', roughness: 0.22 }) };
  const g = new THREE.Group(), z = TAKI.panel[1], ekle = (geo, m, x, y, zz) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, zz); k.castShadow = k.receiveShadow = true; g.add(k); };
  const yol = [];
  const kolye = (a, b, boy) => {
    const xm = (a[0] + b[0]) / 2, tepe = Math.min(a[1], b[1]), L = Math.min(boy, tepe - ust(xm) - 26); if (L < 40) return;
    const p = [[a[0], a[1], z - 5], [a[0], a[1] - 0.5, z + 0.9]]; for (let i = 1; i < 12; i++) { const t = i / 12, u = 1 - Math.abs(2 * t - 1); p.push([a[0] + (b[0] - a[0]) * t, tepe - L * (u * 0.86 + (1 - (1 - u) ** 2) * 0.14), z + 1.3]); } p.push([b[0], b[1] - 0.5, z + 0.9], [b[0], b[1], z - 5]);
    ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v => new THREE.Vector3(...v)), false, 'centripetal'), 90, 0.62, 6), M.altin, 0, 0, 0);
    ekle(new THREE.TorusGeometry(2, 0.5, 8, 20), M.altin, xm, tepe - L - 1.6, z + 1.6); ekle(new THREE.SphereGeometry(4.2, 24, 18), M.inci, xm, tepe - L - 7.4, z + 4.2); yol.push([a[0] - 6, b[0] + 6, tepe - L - 16]);
  };
  const n = centik.length; if (n > 1) kolye(centik[0], centik[1], 128); if (n > 3) kolye(centik[n - 2], centik[n - 1], 78);
  /* küpe çiftleri: kolyelerin değmediği yan yana delikler */
  const bos = delik.filter(([x, y]) => !yol.some(([p, q, r]) => x > p && x < q && y > r)), var_ = new Set(bos.map(p => p.map(Math.round).join())), cift = bos.filter(([x, y]) => var_.has([Math.round(x + TAKI.adim), Math.round(y)].join()));
  const al = []; for (const c of [...cift].sort((a, b) => b[0] - a[0] || b[1] - a[1])) if (al.length < 4 && al.every(k => Math.abs(k[1] - c[1]) > 30 || Math.abs(k[0] - c[0]) > 50)) al.push(c);
  al.forEach(([x, y], i) => { for (const dx of [0, TAKI.adim]) if (i % 2) ekle(new THREE.SphereGeometry(2.7, 18, 14), M.altin, x + dx, y, z + 2.2); else { ekle(new THREE.SphereGeometry(3.7, 22, 16), M.inci, x + dx, y, z + 3.4); ekle(new THREE.CylinderGeometry(2.2, 2.2, 1, 16).rotateX(Math.PI / 2), M.altin, x + dx, y, z + 0.6); } });
  return g;
}

/* ================= bebek doğum harfi ================= */
const cizgi = (x, yol, en) => { x.lineWidth = en; x.stroke(new Path2D(yol)); };
const elips = (x, cx, cy, rx, ry, aci = 0) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, aci, 0, Math.PI * 2); x.fill(); };
const silerek = (x, f) => { x.save(); x.globalCompositeOperation = 'destination-out'; f(); x.restore(); };
const metin = (x, yazi, boy, cx, taban) => { const m = olc(RAKAM, yazi), k = boy / 100; x.save(); x.font = RAKAM; x.translate(cx - (m.l + m.w / 2) * k, taban); x.scale(k, k); x.fillText(yazi, 0, 0); x.restore(); };
const en = (yazi, boy) => olc(RAKAM, yazi).w * boy / 100;
const BURC_CIZIM = {
  koc: 'M12 21V9C12 4.500 9.200 2.600 6.600 3.200C3.400 4 3.400 8.600 6.600 9.100M12 9C12 4.500 14.800 2.600 17.400 3.200C20.600 4 20.600 8.600 17.400 9.100',
  boga: 'M4 3C5.800 8.200 8.600 9.200 12 9.200C15.400 9.200 18.200 8.200 20 3M6.200 15.200a5.800 5.800 0 1 0 11.600 0a5.800 5.800 0 1 0 -11.600 0',
  ikizler: 'M4 4C8 6.400 16 6.400 20 4M4 20C8 17.600 16 17.600 20 20M9 5.800V18.200M15 5.800V18.200',
  yengec: 'M4 9.500a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M14 14.500a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M4 9C6 4 15 3.400 20.500 7M20 15C18 20 9 20.600 3.500 17',
  aslan: 'M4.300 14a3.200 3.200 0 1 0 6.400 0a3.200 3.200 0 1 0 -6.400 0M10.200 12.200C7.200 7.200 8.400 3 12.600 3C17 3 17.600 7.500 15.600 11.500C13.600 16 13.400 20.600 17 20.600C18.600 20.600 19.600 19.600 20 18.400',
  basak: 'M3 5C5 5 5.600 6.500 5.600 8V17M5.600 8C5.600 4 10.200 4 10.200 8V17M10.200 8C10.200 4 14.800 4 14.800 8V16C14.800 19 17 21 20 21.500M14.800 10.500C17 7.500 21 8.500 20.500 12.500C20 16 16 19 12.500 21',
  terazi: 'M3.500 20.500H20.500M3.500 15.500H9C5.400 12.600 6 5 12 5C18 5 18.600 12.600 15 15.500H20.500',
  akrep: 'M3 5C5 5 5.500 6.500 5.500 8V17M5.500 8C5.500 4 10 4 10 8V17M10 8C10 4 14.500 4 14.500 8V16.500C14.500 19.600 17.200 20.600 20.500 18.500M18 15.800L21 18.300L18.600 21.200',
  yay: 'M4.500 19.500L19.500 4.500M11.500 4.500H19.500V12.500M6.500 10.500L13.500 17.500',
  oglak: 'M3.500 5C6 5 7 7 7 10V17M7 10C7 5 12.500 4.500 12.500 9.500V16C12.500 19 11 21 8.500 21M12.500 15C13 11.500 20 11.500 20 15.800C20 20 13.500 20 12.500 16',
  kova: 'M3 10.500L7 7L10 10.500L14 7L17 10.500L21 7M3 17L7 13.500L10 17L14 13.500L17 17L21 13.500',
  balik: 'M6 3.500C10 9 10 15 6 20.500M18 3.500C14 9 14 15 18 20.500M4.500 12H19.500',
};
/* uyuyan figürler, 92 x 56 mm */
const FIGUR = {
  kedi(x) {
    elips(x, 55, 36, 34, 19); x.fillRect(24, 44, 62, 11);
    silerek(x, () => { x.beginPath(); x.arc(25, 34, 20.5, 0, 7); x.fill(); });
    x.fill(new Path2D('M9 26L10.500 8.500Q11 6.500 13 7.800L23 16ZM41 26L39.500 8.500Q39 6.500 37 7.800L27 16Z')); elips(x, 25, 34, 19, 17.5);
    silerek(x, () => { cizgi(x, 'M13.500 34Q17 38 20.500 34M29.500 34Q33 38 36.500 34', 1.9); elips(x, 25, 39.5, 2, 1.4); cizgi(x, 'M25 40.500V42.500M25 42.500Q22.500 45 20.500 43M25 42.500Q27.500 45 29.500 43', 1.4); cizgi(x, 'M47 53.500Q70 56 80 47Q87 39 78 33', 2); cizgi(x, 'M60 45Q58 35 67 31', 1.7); });
  },
  ayi(x) {
    elips(x, 56, 36, 33, 19); x.fillRect(26, 44, 58, 11);
    silerek(x, () => { x.beginPath(); x.arc(26, 33, 21, 0, 7); x.fill(); });
    elips(x, 12, 17, 7.5, 7.5); elips(x, 40, 17, 7.5, 7.5); elips(x, 26, 33, 19.5, 18.5);
    silerek(x, () => { elips(x, 12, 17, 3, 3); elips(x, 40, 17, 3, 3); cizgi(x, 'M13.500 31Q17 35 20.500 31M31.500 31Q35 35 38.500 31', 1.9); elips(x, 26, 37, 3, 2.1); cizgi(x, 'M26 38V41.500M22.500 42.500Q26 45 29.500 42.500', 1.5); cizgi(x, 'M49 53.500Q47 44 56 43Q64 43 64 53.500', 1.9); cizgi(x, 'M70 53.500Q68 41 79 38', 1.7); });
  },
  tavsan(x) {
    const kulak = (cx, aci, y, rx, ry) => { x.save(); x.translate(cx, 27); x.rotate(aci); elips(x, 0, y, rx, ry); x.restore(); }, kulaklar = (...o) => { kulak(18, -0.2, ...o); kulak(33, 0.34, ...o); };
    elips(x, 57, 38, 28, 17); x.beginPath(); x.roundRect(28, 42, 54, 13, [0, 0, 8, 2]); x.fill(); elips(x, 85, 41, 6.6, 6.6);
    silerek(x, () => { elips(x, 25, 39, 20.4, 17.4); kulaklar(-14, 8.2, 17); });
    kulaklar(-12, 6.4, 15); elips(x, 25, 39, 18.6, 15.6);
    silerek(x, () => { kulaklar(-12.5, 2.5, 8.6); cizgi(x, 'M12.500 38Q16 42 19.500 38M30.500 38Q34 42 37.500 38', 1.9); elips(x, 25, 43, 2.1, 1.5); cizgi(x, 'M25 44V46M25 46Q22.500 48.500 20.500 46.500M25 46Q27.500 48.500 29.500 46.500', 1.4); cizgi(x, 'M60 53.500Q55 39 69 36Q78 35 80 43', 1.9); });
  },
};
/* bilgi blokları: her birinin dik ve yatık hâli var, harfin şekline hangisi sığarsa o basılır */
function bloklar(v) {
  const B = [];
  if (v.tarih) {
    const [y, a, g] = v.tarih.split('-'), k = `${g}.${a}`, u = `${k}.${y}`, e = Math.max(en(k, 27), en(y, 27));
    B.push({ id: 'tarih', hx: 0, hy: 0, zor: 1, hal: [{ w: e, h: 45, ciz: x => { metin(x, k, 27, e / 2, 20); metin(x, y, 27, e / 2, 44.5); } }, { w: en(u, 21), h: 16, ciz: x => metin(x, u, 21, en(u, 21) / 2, 15.5) }] });
  }
  if (v.saat) {
    const [s, dk] = v.saat.split(':').map(Number), saat = (x, c, m) => {
      x.lineWidth = 2.6; x.beginPath(); x.arc(c, m, 16, 0, 7); x.stroke();
      for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6, ic = i % 3 ? 11.6 : 10; x.lineWidth = i % 3 ? 1.3 : 2; x.beginPath(); x.moveTo(c + Math.sin(t) * 13, m - Math.cos(t) * 13); x.lineTo(c + Math.sin(t) * ic, m - Math.cos(t) * ic); x.stroke(); }
      for (const [t, uz, k] of [[((s % 12) + dk / 60) * Math.PI / 6, 6.6, 2.7], [dk * Math.PI / 30, 9.8, 2]]) { x.lineWidth = k; x.beginPath(); x.moveTo(c, m); x.lineTo(c + Math.sin(t) * uz, m - Math.cos(t) * uz); x.stroke(); }
    }, e = Math.max(35, en(v.saat, 21)), y = en(v.saat, 22);
    B.push({ id: 'saat', hx: 0, hy: 0.24, zor: 1, hal: [{ w: e, h: 55, ciz: x => { metin(x, v.saat, 21, e / 2, 15.5); saat(x, e / 2, 37.5); } }, { w: 40 + y, h: 35, ciz: x => { saat(x, 17.5, 17.5); metin(x, v.saat, 22, 40 + y / 2, 25.5); } }] });
  }
  if (v.boy) {
    const t = `${v.boy} cm`, e = Math.max(52, en(t, 21)), cetvel = (x, X, Y, W) => { x.lineWidth = 2.2; x.strokeRect(X + 1.1, Y + 1.1, W - 2.2, 10); for (let i = 1; i < 10; i++) { const p = X + i * W / 10; x.lineWidth = 1.4; x.beginPath(); x.moveTo(p, Y + 1.5); x.lineTo(p, Y + (i === 5 ? 8 : 5.6)); x.stroke(); } };
    B.push({ id: 'boy', hx: 0, hy: 0.78, zor: 1, hal: [{ w: e, h: 32, ciz: x => { metin(x, t, 21, e / 2, 15.5); cetvel(x, (e - 52) / 2, 19.5, 52); } }] });
  }
  if (v.kilo) {
    const t = `${v.kilo} g`, e = Math.max(38, en(t, 21)), ayak = (x, X, yon) => { x.save(); x.translate(X, 0); x.scale(yon, 1); elips(x, 0, 12, 5.2, 6); elips(x, 1.2, 20, 4.3, 5.4); for (const [a, b, r] of [[-5, 4.2, 2.3], [-1, 2.3, 2], [2.6, 2.8, 1.8], [5.6, 4.6, 1.6], [7.6, 7.4, 1.4]]) elips(x, a, b, r, r); x.restore(); };
    B.push({ id: 'kilo', hx: 0, hy: 1, zor: 1, hal: [{ w: e, h: 44, ciz: x => { ayak(x, e / 2 - 9.5, -1); ayak(x, e / 2 + 9.5, 1); metin(x, t, 21, e / 2, 43.5); } }, { w: en(t, 21), h: 16, ciz: x => metin(x, t, 21, en(t, 21) / 2, 15.5) }] });
  }
  if (v.burc) B.push({ id: 'burc', hx: 1, hy: 0, hal: [{ w: 42, h: 42, ciz: x => { x.lineWidth = 2.6; x.beginPath(); x.arc(21, 21, 19.6, 0, 7); x.stroke(); x.save(); x.translate(8.4, 8.4); x.scale(1.05, 1.05); x.lineWidth = 2.4; x.stroke(new Path2D(BURC_CIZIM[v.burc])); x.restore(); } }] });
  if (FIGUR[v.figur]) B.push({ id: 'figur', hx: 1, hy: 1, hal: [{ w: 92, h: 56, ciz: FIGUR[v.figur] }] });
  const yildiz = (x, X, Y, R) => { x.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.5 : R; x[i ? 'lineTo' : 'moveTo'](X + r * Math.cos(t), Y + r * Math.sin(t)); } x.closePath(); x.lineWidth = 1.6; x.fill(); x.stroke(); };
  B.push({ id: 'yildiz', hx: 0.75, hy: 0.3, hal: [{ w: 64, h: 50, ciz: x => { yildiz(x, 18, 31, 16); yildiz(x, 46, 15, 11.5); yildiz(x, 52, 39, 8); yildiz(x, 31, 6.5, 4.6); } }, { w: 34, h: 32, ciz: x => { yildiz(x, 13, 18, 11.5); yildiz(x, 27, 7, 5.6); yildiz(x, 28, 25, 4.4); } }] });
  return B;
}
/* boş alan ızgarasında (2 mm) yer arar: hedefine en yakın, tamamı boş dikdörtgen */
const G = 2;
function yerlestir(bos, W, H, B, olcek) {
  bos = bos.slice(); const yer = [], kalan = [], top = new Int32Array((W + 1) * (H + 1));
  const topla = () => { for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += bos[y * W + x]; top[(y + 1) * (W + 1) + x + 1] = top[y * (W + 1) + x + 1] + s; } } };
  for (const b of B) {
    topla(); let iyi = null;
    for (const k of b.zor ? [olcek] : [1.25, 1.1, 1, 0.85, 0.7, 0.58].map(v => v * olcek).filter(v => v <= 1.35 && v >= 0.42)) {
      b.hal.forEach((s, sira) => {
        const w = Math.ceil((s.w * k + 5) / G), h = Math.ceil((s.h * k + 5) / G);
        for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) {
          const A = (y + h) * (W + 1), C = y * (W + 1); if (top[A + x + w] - top[A + x] - top[C + x + w] + top[C + x] !== w * h) continue;
          const p = Math.abs(x - b.hx * (W - w)) * (b.zor ? 1.1 : 0.8) + Math.abs(y - b.hy * (H - h)) * 1.2 + sira * 16; if (!iyi || p < iyi.p) iyi = { p, x, y, w, h, s, k };
        }
      });
      if (iyi) break;
    }
    if (!iyi) { kalan.push(b.id); if (b.zor) return { yer, kalan, eksik: true }; continue; }
    for (let y = iyi.y; y < iyi.y + iyi.h; y++) bos.fill(0, y * W + iyi.x, y * W + iyi.x + iyi.w);
    yer.push({ id: b.id, hal: b.hal.indexOf(iyi.s), x: (iyi.x + iyi.w / 2) * G - iyi.s.w * iyi.k / 2, y: (iyi.y + iyi.h / 2) * G - iyi.s.h * iyi.k / 2, k: iyi.k, alan: iyi.w * iyi.h, ciz: iyi.s.ciz });
  }
  return { yer, kalan };
}
const YUVARLAK = 'CGJOQSU', BEBEK = { boy: 300, kalin: 30, cerceve: 7, enCok: 280, yuzey: 1.2 };   // enCok: A2L tablasında (330 x 320) yanına renk kulesi sığsın
const HARF_BILGI = new Map();
export function bebek(v) {
  const h = BEBEK.boy, z = BEBEK.kalin / 2, H = buyukHarf(v.harf, h, BEBEK.enCok, YUVARLAK.includes(v.harf) ? 5 : 0);       // yuvarlak harfin altı 5 mm düzlenir, kendi başına durur
  const W = Math.floor(H.w / G), Y = Math.floor(h / G);
  let K = HARF_BILGI.get(v.harf);
  if (!K) {                                                // harf başına bir kez: dış, iç yüz, çerçeve
    const dis = new Levha(H.w, h); H.ciz(dis.x); dis.x.clearRect(-9, h, H.w + 18, 9); dis.oku();
    const yuz = new Levha(H.w, h).ekle(dis).daralt(BEBEK.cerceve, dis).oku();
    const cer = new Levha(H.w, h).ekle(dis).kes(x => x.drawImage(yuz.c, -yuz.pay, -yuz.pay, yuz.W / Q, yuz.H / Q));
    const bos = new Uint8Array(W * Y); for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) bos[y * W + x] = yuz.dolu((x + 0.5) * G, (y + 0.5) * G) ? 1 : 0;
    K = { dis, bos, yuzS: yuz.sekil(), cerS: cer.sekil() }; HARF_BILGI.set(v.harf, K); if (HARF_BILGI.size > 2) HARF_BILGI.delete(HARF_BILGI.keys().next().value);      // her harf ~6 MB: yalnız son ikisi tutulur
  }
  /* ismin yeri: bilgiler en büyük boyda hangi yükseklikte sığıyorsa orası */
  const I = imza(v.ad, Math.max(170, Math.min(H.w * 1.08, BEBEK.enCok - 12)), 78, 7), arka = I.levha(6).oku(), B = bloklar(v), ix = (H.w - I.w) / 2;
  const alan = K.bos.reduce((t, v) => t + v, 0), bul = k => B.find(b => b.id === k), dize = (l, yerler = {}) => l.map(bul).filter(Boolean).map(b => yerler[b.id] ? { ...b, hx: yerler[b.id][0], hy: yerler[b.id][1] } : b);
  const DIZI = [                                          // aynı bilgilerin farklı dizilişleri: harfin şekline en iyi oturan kazanır
    dize(['tarih', 'saat', 'boy', 'kilo', 'burc', 'figur', 'yildiz']),
    dize(['tarih', 'saat', 'kilo', 'boy', 'figur', 'burc', 'yildiz'], { kilo: [0, 0.8], boy: [0.5, 1], saat: [0, 0.3] }),
    dize(['figur', 'tarih', 'saat', 'boy', 'kilo', 'burc', 'yildiz'], { figur: [1, 1], boy: [0, 0.8], kilo: [0, 1] }),
    dize(['figur', 'tarih', 'burc', 'saat', 'kilo', 'boy', 'yildiz'], { figur: [0.5, 1], burc: [1, 0], saat: [0, 0.3], kilo: [1, 0.5], boy: [0, 0.7] }),
    dize(['figur', 'tarih', 'saat', 'kilo', 'boy', 'burc', 'yildiz'], { figur: [0, 1], saat: [1, 0.2], kilo: [1, 1], boy: [1, 0.7], burc: [0, 0.3] }),
  ];
  let iyi = null;
  for (const oran of [0.53, 0.46, 0.6, 0.4, 0.67]) {
    const iy = oran * h - I.h / 2, bos = K.bos.slice(); let ust = 0;
    for (let y = 0; y < Y; y++) for (let x = 0; x < W; x++) if (arka.dolu((x + 0.5) * G - ix, (y + 0.5) * G - iy)) { bos[y * W + x] = 0; if (K.dis.dolu((x + 0.5) * G, (y + 0.5) * G)) ust++; }
    for (const l of DIZI) {
      let ilk = 0;
      for (const s of [1.2, 1.08, 0.96, 0.86, 0.76, 0.67, 0.59, 0.52, 0.45]) {
        if (iyi && s * 10 + 23 - Math.abs(oran - 0.53) * 9 < iyi.top) break;                  // en iyi hâliyle bile geçemez
        const r = yerlestir(bos, W, Y, l, s); if (r.eksik) continue;
        const k = id => r.yer.find(b => b.id === id)?.k || 0, dolu = r.yer.reduce((t, b) => t + b.alan, 0) / alan;
        const top = s * 10 + Math.min(1.2, k('figur')) * 5 + Math.min(1.1, k('burc')) * 2.5 + Math.min(1, k('yildiz')) + dolu * 9 - r.kalan.length * 1.5 - (r.yer.find(b => b.id === 'kilo')?.hal ? 1.6 : 0) - Math.abs(oran - 0.53) * 9 + Math.min(1, ust / 900) * 4;
        if (!iyi || top > iyi.top) iyi = { ...r, top, iy }; if (++ilk === 2) break;      // bir küçük boy da denenir: figür büyüyebilir
      }
    }
  }
  iyi ??= { ...yerlestir(K.bos, W, Y, B.map(b => ({ ...b, zor: 0 })), 0.6), iy: 0.53 * h - I.h / 2 };
  const kab = new Levha(H.w, h); for (const b of iyi.yer) { kab.x.save(); kab.x.translate(b.x, b.y); kab.x.scale(b.k, b.k); b.ciz(kab.x); kab.x.restore(); }
  const o = { x: -H.w / 2 }, i = { x: ix - H.w / 2, y: h - iyi.iy - I.h }, on = z - 3, gen = Math.max(H.w, I.w + 12);
  const parca = [
    { geo: kalinlik(K.cerS, -z, z, { ...o, pah: 0.8 }), renk: 'harf' },
    { geo: kalinlik(K.yuzS, -z, on - BEBEK.yuzey, { ...o, pah: 0 }), renk: 'harf' },        // gövdenin içi ve arkası çerçeve renginde: sırtüstü basılınca AMS yalnızca üstteki birkaç katmanda renk değiştirir
    { geo: kalinlik(K.yuzS, on - BEBEK.yuzey, on, { ...o, pah: 0 }), renk: 'govde' },
    { geo: kalinlik(arka.sekil(), on - 1, z + 3, { ...i, pah: 0.7 }), renk: 'harf' },
    { geo: kalinlik(I.levha(2.1).sekil(), z + 2, z + 4.2, { ...i, pah: 0.3 }), renk: 'govde' },
    { geo: kalinlik(I.levha(0).sekil(), z + 3, z + 6, { ...i, pah: 0.4 }), renk: 'harf' },
  ];
  if (iyi.yer.length) parca.push({ geo: kalinlik(kab.sekil(0.04), on - 0.5, on + 2.6, { ...o, pah: 0.35 }), renk: 'harf' });
  return { w: gen, h, derinlik: BEBEK.kalin + 6, orta: 0, dolu: h, parca, anahtar: v.harf, bilgi: { en: gen, kalan: iyi.kalan, sira: iyi.yer.map(b => [b.id, +b.k.toFixed(2)]) } };
}

/* ---------- burç: Güneş'in doğum anındaki yeri (sınır günlerinde saat de sayılır, Türkiye saati) ---------- */
export const BURC = [['koc', 'Koç'], ['boga', 'Boğa'], ['ikizler', 'İkizler'], ['yengec', 'Yengeç'], ['aslan', 'Aslan'], ['basak', 'Başak'], ['terazi', 'Terazi'], ['akrep', 'Akrep'], ['yay', 'Yay'], ['oglak', 'Oğlak'], ['kova', 'Kova'], ['balik', 'Balık']];
export function burcBul(tarih, saat) {
  if (!tarih) return null; const n = Date.parse(`${tarih}T${saat || '12:00'}:00+03:00`) / 864e5 - 10957.5, r = Math.PI / 180;       // 1 Ocak 2000 12:00'den bu yana gün
  const g = (357.529 + 0.98560028 * n) * r, l = 280.459 + 0.98564736 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  return BURC[Math.floor((((l % 360) + 360) % 360) / 30)][0];
}
