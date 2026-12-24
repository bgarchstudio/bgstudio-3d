/* BG Studio 3D · Litofan küp lamba: ölçüler, ışık modeli ve 3B sahne.
   Litofan Stüdyo (atölye aracı), /litofan-lamba/ (müşteri tasarım sayfası) ve /lamba/ (onay sayfası) bu dosyayı kullanır.
   Ölçüler modeller/litofan-kup-lamba/litofan_kup.py ile aynıdır; birini değiştirirsen ötekini de değiştir. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

export * from './litofan-ortak.js';

// ---------- ölçüler (mm) ----------
export const P = 100, BORDER = 4, T_MIN = 0.8, T_MAX = 3.0;
export const GRID = 141;                       // müşteri bağlantısındaki ağ (0.7 mm)
export const FINE = 251;                       // stüdyo önizlemesindeki ağ (0.4 mm)
const BASE_H = 16.2, KIT_DEPTH = 8.2, KIT_H = 7.95, CAP_H = 10.8, SLOT_D = 4, POCKET = 1.2, TOP_DEPTH = 5.2;
const SLOT_C = P / 2 + 1.8, HALF = P / 2 + 8, POST = 11;
const POST_H = P - 2 * SLOT_D + POCKET, CAP_Y = BASE_H + POST_H - POCKET;
const KIT_TOP = BASE_H - KIT_DEPTH + KIT_H, TOP_Y = CAP_Y + CAP_H - TOP_DEPTH;
export const LAMP_SIZE = { w: 2 * HALF, h: CAP_Y + CAP_H };

// ---------- ışık modeli ----------
// Beyaz PLA'da ışık kalınlıkla üstel söner (Beer-Lambert): T = e^(-K·t).
// K = 1.5/mm, LED Kit 001 önünde basılı ışık testiyle seçildi (24.12.2026): 1.0 ve 1.5 fotoğrafın
// tonlarını en doğru verdi, 2.2 geride kaldı; 2.8–3.0 mm basamaklar neredeyse tamamen karardı.
export let K = 1.5;
let T_THIN = Math.exp(-K * T_MIN), T_THICK = Math.exp(-K * T_MAX);
export function setOpacity(k) { K = k; T_THIN = Math.exp(-K * T_MIN); T_THICK = Math.exp(-K * T_MAX); }   // stüdyo ayarı
const G = 1 / 2.2;                              // algısal (gamma) ara değer

/* Fotoğraf parlaklığı (0–1) → kalınlık (mm).
   Düz kalınlık eşlemesi orta tonları karartır; burada istenen ışık geçişi gamma uzayında
   doğrusal dağıtılır, sonra kalınlığa çevrilir. m ≤ 1: o noktada izin verilen en yüksek
   geçiş (LED'e yakın, fazla aydınlanan bölgeleri dengelemek için). */
export function thickness(l, m = 1) {
  const hi = Math.pow(T_THIN * m, G), lo = Math.pow(T_THICK, G);
  const T = Math.pow(lo + l * (hi - lo), 1 / G);
  return Math.min(T_MAX, Math.max(T_MIN, -Math.log(T) / K));
}
export const transmission = t => Math.exp(-K * t);

/* LED Kit 001: tabanın ortasında, ışığı yukarı veren Ø59 disk. Yayılım varsayımı:
   %80 Lambert (yukarı), %20 her yöne. Diski 7 noktayla örnekliyoruz. */
const LEDS = [[0, 0], ...Array.from({ length: 6 }, (_, i) => [20 * Math.cos(i * Math.PI / 3), 20 * Math.sin(i * Math.PI / 3)])];
function faceFrame(f, u, v) {                    // yüz f'nin (u sağa, v aşağı, mm) noktası, iç normal
  const x = u - P / 2, y = BASE_H - SLOT_D + P - v;
  switch (f) {
    case 0: return [[x, y, SLOT_C], [0, 0, -1]];
    case 1: return [[SLOT_C, y, -x], [-1, 0, 0]];
    case 2: return [[-x, y, -SLOT_C], [0, 0, 1]];
    case 3: return [[-SLOT_C, y, x], [1, 0, 0]];
    default: return [[x, TOP_Y, v - P / 2], [0, -1, 0]];
  }
}
function irradiance(f, u, v) {
  const [p, n] = faceFrame(f, u, v);
  let e = 0;
  for (const [sx, sz] of LEDS) {
    const dx = p[0] - sx, dy = p[1] - KIT_TOP, dz = p[2] - sz, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2);
    const cosUp = dy / d, cosIn = -(dx * n[0] + dy * n[1] + dz * n[2]) / d;
    if (cosUp <= 0 || cosIn <= 0) continue;
    e += (0.8 * cosUp + 0.2) * cosIn / d2;
  }
  return e;
}
const lightCache = new Map(), rawCache = new Map();
/* Tek yüzün ham aydınlanması. Karşılıklı yüzler (ön–arka, sağ–sol) birebir aynıdır; hesap üç yüz için yapılır.
   Sayfa bunu yüz yüz önceden çağırıp uzun hesabı parçalara böler. */
export function rawLight(N, f) {
  const g = f > 1 && f < 4 ? f - 2 : f, key = N + ' ' + g; if (rawCache.has(key)) return rawCache.get(key);
  const st = P / (N - 1), m = new Float32Array(N * N);
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) m[r * N + c] = irradiance(g, c * st, r * st);
  rawCache.set(key, m); return m;
}
/* 5 yüz için N×N aydınlanma haritası. 1 = referans (görünen alanın en loş %20'lik dilimi). */
export function lightMap(N) {
  if (lightCache.has(N)) return lightCache.get(N);
  const st = P / (N - 1), maps = [], inner = new Float32Array(5 * N * N); let adet = 0;
  for (let f = 0; f < 5; f++) {
    const m = rawLight(N, f).slice();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const u = c * st, v = r * st;
      if (u > BORDER && u < P - BORDER && v > BORDER && v < P - BORDER) inner[adet++] = m[r * N + c];
    }
    maps.push(m);
  }
  const ref = inner.subarray(0, adet).sort()[Math.floor(adet * 0.2)];
  for (const m of maps) for (let i = 0; i < m.length; i++) m[i] /= ref;
  lightCache.set(N, maps);
  return maps;
}

/* Bir yüzün kalınlık ağı. lum: n×n parlaklık (0–1) ya da null (fotoğrafsız yüz: düz ışık paneli).
   balance 0–1: LED dağılımını dengeleme gücü. */
export function heightGrid(face, lum, n, N, balance) {
  const h = new Float32Array(N * N).fill(T_MAX), st = P / (N - 1);
  const b = Math.round(BORDER / st), ust = tavan(face, N, balance), lo = Math.pow(T_THICK, G), s = -1 / (G * K);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {           // thickness() ile aynı formül; kuvvet ve logaritma birleşik
    const k = (b + r) * N + (b + c), t = s * Math.log(lo + (lum ? lum[r * n + c] : 0.85) * (ust[k] - lo));
    h[k] = Math.min(T_MAX, Math.max(T_MIN, t));
  }
  return h;
}
const tavanlar = new Map();
function tavan(face, N, balance) {                        // her noktada izin verilen en yüksek geçiş (gamma uzayında); fotoğrafa bağlı değil, bir kez hesaplanır
  const ad = `${face} ${N} ${balance} ${K}`; if (tavanlar.has(ad)) return tavanlar.get(ad);
  if (tavanlar.size > 40) tavanlar.clear();
  const light = lightMap(N)[face], d = new Float64Array(N * N);
  for (let k = 0; k < d.length; k++) d[k] = Math.pow(T_THIN * (balance > 0 && light[k] > 1 ? Math.pow(1 / light[k], balance) : 1), G);
  tavanlar.set(ad, d); return d;
}
export const innerCount = N => Math.round((P - 2 * BORDER) / (P / (N - 1)));

// ---------- fotoğraf kadrajı ----------
// face: { img, zoom, ox, oy, bright, contrast }. ox/oy kare kenarının oranı; sınır dışına taşmaz.
// zoom 1: fotoğraf kareyi doldurur, taşan kenar kesilir. zoom = fitZoom: fotoğrafın tamamı görünür.
// yon (yalnızca üst yüz): fotoğraf hangi yüzden bakınca düz görünür; 0 Ön, 1 Sağ, 2 Arka, 3 Sol. Kadraj fotoğrafla birlikte döner.
export const fitZoom = img => Math.min(img.width, img.height) / Math.max(img.width, img.height);
export function coverRect(face, px) {
  const s = Math.max(px / face.img.width, px / face.img.height) * face.zoom;
  const dw = face.img.width * s, dh = face.img.height * s;
  const mx = Math.max(0, (dw - px) / 2 / px), my = Math.max(0, (dh - px) / 2 / px);
  face.ox = Math.min(mx, Math.max(-mx, face.ox)); face.oy = Math.min(my, Math.max(-my, face.oy));
  return { dx: (px - dw) / 2 + face.ox * px, dy: (px - dh) / 2 + face.oy * px, dw, dh };
}
let work = null, soft = null;
/* px × px karede bundan sonra çizilenler çeyrek turlarla döner: yon 1'de fotoğrafın altı sağa, 2'de arkaya, 3'te sola bakar. */
export function cevir(ctx, px, yon = 0) {
  const c = [1, 0, -1, 0][yon], s = [0, -1, 0, 1][yon], m = px / 2;
  ctx.setTransform(c, s, -s, c, m - c * m + s * m, m - s * m - c * m);
}
/* Kadrajlanmış karenin pikselleri; parlaklık ve kontrast uygulanmış hâliyle. */
export function facePixels(face, px) {
  work ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  work.canvas.width = work.canvas.height = px;
  work.fillStyle = '#fff'; work.fillRect(0, 0, px, px);
  const r = coverRect(face, px);
  work.imageSmoothingQuality = 'high';
  cevir(work, px, face.yon);
  if (r.dw < px - 0.5 || r.dh < px - 0.5) {              // boş kalan bantlar: fotoğrafın bulanık devamı
    soft ||= document.createElement('canvas').getContext('2d');
    soft.canvas.width = soft.canvas.height = 6; soft.imageSmoothingQuality = 'high';
    const b = coverRect({ img: face.img, zoom: 1, ox: 0, oy: 0 }, 6);
    soft.drawImage(face.img, b.dx, b.dy, b.dw, b.dh);
    work.drawImage(soft.canvas, 0.5, 0.5, 5, 5, 0, 0, px, px);
  }
  work.drawImage(face.img, r.dx, r.dy, r.dw, r.dh);
  const im = work.getImageData(0, 0, px, px), d = im.data, b = face.bright, c = face.contrast;
  if (b !== 1 || c !== 1) {
    let mean = 0;
    for (let i = 0; i < d.length; i += 4) mean += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    mean = mean / (px * px) * b;
    for (let i = 0; i < d.length; i++) if (i % 4 < 3) d[i] = mean + (d[i] * b - mean) * c;
  }
  return im;
}
export function luminance(face, px) {
  const d = facePixels(face, px).data, out = new Float32Array(px * px);
  for (let i = 0; i < out.length; i++) out[i] = (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255;
  return out;
}

// ---------- tasarım dosyası ----------
// Müşterinin kareleri yan yana tek JPG: 4 ya da 5 kare. Ad, telefon ve sipariş kodu dosya adındadır;
// stüdyo bu dosyayı bırakınca modeli, kareleri, adı, telefonu ve kodu kendisi doldurur.
export const SHEET = 1000;
export const sheetName = (name, code, tel) => `litofan · ${name}${tel ? ` · ${tel}` : ''} · ${code}.jpg`;
export function parseSheetName(file) {
  const m = /^litofan[\s_·-]+(.+?)(?:[\s_·-]+(\d{8,15}))?[\s_·-]+(LT-[2-9A-HJKMNP-Z]{4})/i.exec(file);
  return m ? { name: m[1].replace(/_/g, ' '), tel: m[2] || '', code: m[3].toUpperCase() } : null;
}
export async function makeSheet(faces) {
  const cv = document.createElement('canvas'); cv.width = SHEET * faces.length; cv.height = SHEET;
  const ctx = cv.getContext('2d');
  faces.forEach((f, i) => ctx.putImageData(facePixels(f, SHEET), i * SHEET, 0));
  const jpg = await new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('görsel')), 'image/jpeg', 0.92)), yon = faces[4]?.yon;
  if (!yon) return jpg;
  // üst fotoğrafın yönü JPG'nin açıklama alanına yazılır (yonOku okur); kareler zaten çevrilmiş olduğu için yazı kaybolsa da baskı doğrudur
  const u8 = new Uint8Array(await jpg.arrayBuffer()), yer = u8[3] === 0xe0 ? 4 + (u8[4] << 8 | u8[5]) : 2, not = new TextEncoder().encode(`litofan-ust-yon=${yon}`);
  return new Blob([u8.subarray(0, yer), new Uint8Array([0xff, 0xfe, 0, not.length + 2]), not, u8.subarray(yer)], { type: 'image/jpeg' });
}

// ---------- paylaşım verisi ----------
// Yüzlerin kalınlığı (üstü kapalı modelde 4, yoksa 5) tek gri görsele yan yana yazılır, WebP olarak saklanır.
// Müşteriye giden bağlantıda yalnızca 10 haneli kod bulunur: /lamba/#XXXXXXXXXX
export async function encodeShare(grids, meta) {
  const cv = document.createElement('canvas'); cv.width = GRID * grids.length; cv.height = GRID;
  const ctx = cv.getContext('2d'), im = ctx.createImageData(cv.width, cv.height);
  grids.forEach((h, f) => {
    for (let r = 0; r < GRID; r++) for (let c = 0; c < GRID; c++) {
      const v = Math.round((h[r * GRID + c] - T_MIN) / (T_MAX - T_MIN) * 255), o = (r * cv.width + f * GRID + c) * 4;
      im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255;
    }
  });
  ctx.putImageData(im, 0, 0);
  let url = cv.toDataURL('image/webp', 0.8);
  if (!url.startsWith('data:image/webp')) url = cv.toDataURL('image/jpeg', 0.92);
  const kind = url.startsWith('data:image/webp') ? 'w' : 'j';
  const b64 = url.split(',')[1].replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const enc = s => encodeURIComponent(s || '');
  return `1~${enc(meta.name)}~${enc(meta.code)}~${kind}~${b64}`;
}
export async function decodeShare(hash) {
  const parts = hash.replace(/^#/, '').split('~');
  if (parts[0] !== '1' || parts.length !== 5) throw new Error('Bağlantı eksik ya da bozuk.');
  const [, name, code, kind, b64] = parts;
  const std = b64.replace(/-/g, '+').replace(/_/g, '/');
  const img = new Image();
  img.src = `data:image/${kind === 'w' ? 'webp' : 'jpeg'};base64,${std}`;
  await img.decode();
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 0, cv.width, cv.height).data, N = img.height, grids = [];
  for (let f = 0; f < Math.round(cv.width / N); f++) {
    const h = new Float32Array(N * N);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      h[r * N + c] = T_MIN + d[(r * cv.width + f * N + c) * 4] / 255 * (T_MAX - T_MIN);
    grids.push(h);
  }
  return { name: decodeURIComponent(name), code: decodeURIComponent(code), grids };
}

// ---------- 3B sahne ----------
/* Stüdyo odası: gerçek üç boyutlu geometri (duvar, zemin, konsol, koltuk, perde, kitaplık…). Şekiller ve oda ışığı
   modeller/litofan-kup-lamba/oda/sahne.py ile üretilir. İki ışık haritası vardır: gündüz (oda aydınlık, lamba kapalı) ve
   akşam (odanın ışıkları sönük, pencerede alacakaranlık, duvarlara vuran ışık lambanın kendisinden); arada geçiş yapılır.
   Kamera dolaşınca her eşya kendi yerinde kalır. Birim mm; masa tablası y = 0, oda zemini y = -MASA_H.
   Köşe grupları: 0 ahşap, 1 sıva, 2 düz, 3 ışık, 4 abajur, 5 kumaş, 6 metal, 7 yaprak, 8 halı. */
const MASA_H = 700, ODA = { x: 2900, z: 2800, h: 2700 };
async function odaVerisi(url) {
  const ham = await new Response((await fetch(url)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const u8 = new Uint8Array(ham), boy = new DataView(ham).getUint32(0, true), b = JSON.parse(new TextDecoder().decode(u8.subarray(4, 4 + boy)));
  let o = 4 + boy;
  const sutun = (n, bayt) => {                            // bayt düzlemleri + ardışık fark
    const d = new Uint32Array(n), m = bayt === 4 ? 0xffffffff : 2 ** (8 * bayt) - 1;
    for (let k = 0; k < bayt; k++, o += n) for (let i = 0; i < n; i++) d[i] |= u8[o + i] << (8 * k);
    for (let i = 1; i < n; i++) d[i] = (d[i] + d[i - 1]) & m;
    return d;
  };
  const dizi = (adet, cevir) => {
    const d = new Float32Array(b.n * adet);
    for (let k = 0; k < adet; k++) { const s = sutun(b.n, adet === 3 || adet === 2 ? 2 : 1); for (let i = 0; i < b.n; i++) d[i * adet + k] = cevir(s[i], k); }
    return d;
  };
  const g = new THREE.BufferGeometry(), koy = (ad, d, n) => g.setAttribute(ad, new THREE.BufferAttribute(d, n));
  koy('position', dizi(3, (v, k) => (b.p0[k] + v / 65535 * (b.p1[k] - b.p0[k])) * 1000 - (k === 1 ? MASA_H : 0)), 3);
  koy('uv', dizi(2, (v, k) => b.u0[k] + v / 65535 * (b.u1[k] - b.u0[k])), 2);
  koy('uvIsik', dizi(2, v => v / 65535), 2);
  const N = new Float32Array(b.n * 3), C = new Float32Array(b.n * 4);
  for (let k = 0; k < 3; k++) { const s = sutun(b.n, 1); for (let i = 0; i < b.n; i++) N[i * 3 + k] = (s[i] - 128) / 127; }
  for (let k = 0; k < 4; k++) { const s = sutun(b.n, 1); for (let i = 0; i < b.n; i++) C[i * 4 + k] = k < 3 ? (s[i] / 255) ** 2 * 1.6 : s[i]; }
  koy('normal', N, 3); koy('renk', C, 4); g.setIndex(new THREE.BufferAttribute(sutun(b.t * 3, 4), 1));
  return g;
}
// Yüzey ayrıntısı: odadaki eşyalar ve masa aynı gürültüyü kullanır
const DOKU_GLSL = `
      float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float gur(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y) - 0.5; }
      float ince(vec2 p){ vec2 w = fwidth(p); return smoothstep(0.8, 0.25, max(w.x, w.y)); }              // piksele sığmayan ayrıntı titremeden söner
      float ig(vec2 p){ return gur(p) * ince(p); }`;
/* Masanın ceviz tablası (mm): üç tahta yan yana yapıştırılmış, her biri kütüğün başka yerinden kesilmiş. Yıllık halkalar koni
   gibi kesildiği için ortada sivrilen kemerler, kenarda düz damar çıkar; üstüne lifler ve kısa koyu gözenekler biner.
   Dönen değer: rgb renk (doğrusal), a gözenek (0–1). */
const CEVIZ_GLSL = `
      vec4 ceviz(vec3 d){                                    // d: tabla içindeki nokta; yandan da aynı kütüğün damarı görünür
        vec2 p = d.xz;
        float t = floor((p.y + 74.0) / 148.0), o = t * 7.31 + 2.7; vec2 q = vec2(p.x + 311.0 * t, p.y + 74.0 - 148.0 * t - 74.0);
        q.y += 9.0 * gur(vec2(q.x / 210.0, o)) + 5.0 * gur(q / vec2(120.0, 46.0) + o) + 1.6 * gur(q / vec2(46.0, 13.0) + o);
        float m = (t == 0.0 ? 13.0 : t < 0.0 ? 58.0 : -66.0), y = q.y + m, egim = (t == 0.0 ? 0.20 : 0.09);
        float R = length(vec2(y, 72.0 + egim * (q.x + 120.0) - d.y)) + 0.7 * gur(q / vec2(70.0, 4.0) + o), a = R / 4.3 + 1.1 * gur(vec2(R / 21.0, o)), f = fract(a), w = fwidth(a), yl = y + 1.37 * d.y;
        float gec = smoothstep(0.30, 0.90, f) * (1.0 - smoothstep(0.93, 1.0, f)); gec = mix(gec, 0.36, smoothstep(0.35, 0.9, w));            // halkanın koyulaşan geç odunu
        float yil = 0.5 + 0.9 * gur(vec2(floor(a) * 1.7, o)), lif = ig(vec2(q.x / 26.0, yl / 0.42)) + 0.8 * ig(vec2(q.x / 60.0, yl / 1.3 + 7.0)), bant = gur(vec2(q.x / 420.0, y / 17.0 + o)) + 0.5 * gur(vec2(q.x / 160.0, y / 6.0));
        vec2 g = vec2(q.x / 7.5 + 13.0 * h1(vec2(floor(yl / 0.5), o)), yl / 0.5); vec2 gi = floor(g), gf = fract(g);                       // gözenekler: damar boyunca kısa çizikler
        float goz = step(0.84 - 0.16 * gec, h1(gi + o)) * smoothstep(0.0, 0.25, gf.x) * smoothstep(0.75, 0.45, gf.x) * smoothstep(0.5, 0.12, abs(gf.y - 0.5)) * ince(g);
        float k = clamp(0.42 + 0.27 * gec * (0.6 + yil) + 0.62 * bant, 0.0, 1.0);
        vec3 c = mix(vec3(0.128, 0.073, 0.044), vec3(0.036, 0.020, 0.0135), k); c = mix(c, c * vec3(1.10, 0.98, 0.90), clamp(0.5 + 1.6 * gur(q / vec2(300.0, 40.0) + 9.0), 0.0, 1.0));
        c *= (1.0 + 0.34 * lif) * (1.0 - 0.48 * goz) * mix(0.86, 1.10, h1(vec2(t, 3.7))); float ek = abs(fract((p.y + 74.0) / 148.0 + 0.5) - 0.5) * 148.0; c *= 1.0 - 0.42 * smoothstep(max(0.35, fwidth(p.y)), 0.0, ek);
        return vec4(c, goz);
      }`;
function createRoom(scene) {
  const u = { tIsik: { value: null }, tAksam: { value: null }, tMasa: { value: null }, tAhsap: { value: null }, tKup: { value: null }, uIsik: { value: 1 }, uGun: { value: 1 }, uAk: { value: 0 }, uYansi: { value: 0 }, uBoy: { value: 4096 }, uBoy2: { value: 2048 } };
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: u,
    vertexShader: `attribute vec2 uvIsik; attribute vec4 renk; varying vec3 vP, vN; varying vec2 vU, vL; flat varying vec4 vC;
      void main(){ vP = position; vN = normal; vU = uv; vL = uvIsik; vC = renk; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform sampler2D tIsik, tAksam, tAhsap; uniform samplerCube tKup; uniform float uGun, uAk, uYansi, uBoy, uBoy2;
      varying vec3 vP, vN; varying vec2 vU, vL; flat varying vec4 vC;
${DOKU_GLSL}
      vec3 al(sampler2D t, vec2 q){ return pow(texture2D(t, q).rgb, vec3(2.8)); }
      vec3 isik(sampler2D h, vec2 q, float boy){                                                          // iki kez yumuşatılmış okuma: harita noktaları seçilmez
        vec2 p = q * boy - 0.5, i = floor(p), f = p - i;
        vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w3 = f * f * f / 6.0, w2 = 1.0 - w0 - w1 - w3;
        vec2 a = w0 + w1, b = w2 + w3, s = (i - 0.5 + w1 / a) / boy, t = (i + 1.5 + w3 / b) / boy;
        return (al(h, s) * a.x + al(h, vec2(t.x, s.y)) * b.x) * a.y + (al(h, vec2(s.x, t.y)) * a.x + al(h, t) * b.x) * b.y;
      }
      float kabart(vec3 n, float h, float s){                                                             // dokunun kabartması: yandan-üstten gelen ışıkta aydınlanan ve gölgede kalan yanı
        vec3 x = dFdx(vP), y = dFdy(vP), a = cross(y, n), b = cross(n, x); float d = dot(x, a);
        vec3 m = normalize(abs(d) * n - s * sign(d) * (dFdx(h) * a + dFdy(h) * b) + 1e-9 * n); return clamp(1.0 + 1.15 * dot(m - n, normalize(vec3(0.45, 0.80, 0.30))), 0.55, 1.4);
      }
      void main(){
        int g = int(vC.a + 0.5); vec3 c = vC.rgb, n = normalize(vN), V = normalize(cameraPosition - vP); if (dot(n, V) < 0.0) n = -n;
        vec3 E = vec3(0.0), ek = vec3(0.0); if (uGun > 0.0) E += isik(tIsik, vL, uBoy) * vec3(5.6, 6.0, 6.6) * uGun; if (uAk > 0.0) E += isik(tAksam, vL, uBoy2) * uAk; float puruz = 0.6, f0 = 0.03, k = 0.5;
        if (g == 0) {
          vec3 d = texture2D(tAhsap, vec2(vU.x / 0.55, vU.y / 1.1)).rgb; bool zemin = vP.y < ${(-MASA_H + 6).toFixed(1)};
          c *= mix(vec3(0.40, 0.20, 0.098), d * vec3(1.0), zemin ? 0.55 : 0.75); c = mix(vec3(dot(c, vec3(0.3, 0.6, 0.1))), c, 0.78); c *= 1.0 + 0.30 * ig(vU * vec2(1900.0, 30.0)) + 0.22 * ig(vU * vec2(620.0, 14.0)); puruz = zemin ? 0.30 : 0.42; f0 = 0.04; k = 1.0;
        } else if (g == 1) {
          vec2 p = abs(n.x) > 0.5 ? vP.zy : abs(n.y) > 0.5 ? vP.xz : vP.xy;
          c *= 1.0 + 0.02 * gur(p / 420.0) + 0.06 * gur(p / 5.0) * ince(p / 5.0) + 0.05 * gur(p / 17.0) * ince(p / 17.0); k = 0.0;
        } else if (g == 5) {
          // keten: atkı ve çözgü iplikleri, yer yer kalınlaşan iplik, havın bulutlanması
          vec2 p = vU * 1000.0; vec2 a = vec2(p.x / 1.5, p.y / 26.0), b = vec2(p.x / 26.0, p.y / 1.5); float atki = ig(a) + 0.35 * ig(vec2(p.x / 2.3, p.y / 34.0) + 5.0), cozgu = ig(b) + 0.35 * ig(vec2(p.x / 34.0, p.y / 2.3) + 9.0);
          float orgu = 0.5 * sin(p.x * 2.6) * sin(p.y * 2.6) * ince(p * 0.83), hav = ig(mat2(0.8, 0.6, -0.6, 0.8) * p / 4.6) + 0.8 * ig(mat2(0.6, 0.8, -0.8, 0.6) * p / 12.0);
          c *= vec3(1.03, 1.0, 0.95) * (1.0 + 0.17 * (atki + cozgu) + 0.14 * orgu + 0.10 * hav + 0.05 * gur(p / 90.0)); c *= kabart(n, 0.40 * (atki + cozgu) + 0.20 * orgu + 0.24 * hav, 1.0);
          float t = 1.0 - max(0.0, dot(n, V)); c *= 1.0 + 0.35 * t * t * t; k = 0.0;                      // kumaşın kenarda açılan havı
        } else if (g == 8) {
          // el dokuması halı: düğüm düğüm ilmek, sıraları hafif dalgalı
          vec2 p = vP.xz, q = vec2(p.x + 5.0 * gur(p / 60.0), p.y / 1.0 + 5.0 * gur(p.yx / 60.0)); float ilmek = ig(q / 5.2) + 0.7 * ig(q / 9.5 + 3.0), sira = 0.5 * sin(length(q) * 0.42) * ince(q * 0.13);
          c *= 0.95 + 0.30 * ilmek + 0.05 * sira + 0.16 * gur(p / 38.0) * ince(p / 38.0) + 0.12 * gur(p / 170.0); c *= kabart(n, 2.6 * ilmek + 0.8 * sira, 1.0); k = 0.0;
        } else if (g == 7) { c *= 1.0 + 0.5 * gur(vU * vec2(14.0, 50.0)); puruz = 0.38; f0 = 0.04; k = 1.0; }
        else if (g == 4) { c *= 1.0 + 0.10 * gur(vU * vec2(500.0, 40.0)) * ince(vU * vec2(500.0, 40.0)) + 0.10 * gur(vU * vec2(40.0, 500.0)) * ince(vU * vec2(40.0, 500.0));
          float y = clamp(vU.y / 0.30, 0.0, 1.0); ek = c * vec3(1.0, 0.78, 0.54) * (0.95 + 0.75 * exp(-pow((y - 0.45) * 2.6, 2.0))) * uGun; k = 0.0; }
        else if (g == 3) { gl_FragColor = vec4(vec3(1.0, 0.74, 0.48) * 2.6 * uGun + 0.02 * uAk * vec3(1.0, 0.9, 0.8), 1.0); return; }
        else if (g == 6) { puruz = 0.32; }
        else { puruz = 0.45; k = 0.8; }
        vec3 L = c * E + ek;
        if (uYansi > 0.0 && k > 0.0) {                                                                    // odanın kendi yansıması, oda kutusuna göre düzeltilmiş
          vec3 r = reflect(-V, n), q0 = vec3(-${ODA.x}.0, -${MASA_H}.0, -${ODA.z}.0), q1 = vec3(${ODA.x}.0, ${ODA.h - MASA_H}.0, ${ODA.z}.0);
          vec3 m = max((q0 - vP) / r, (q1 - vP) / r); vec3 yon = vP + r * max(0.0, min(m.x, min(m.y, m.z))) - vec3(0.0, 160.0, 0.0);
          vec3 S = textureLod(tKup, yon, max(0.0, puruz * 8.0 - 1.0)).rgb * uYansi; float nv = max(0.0, dot(n, V)), gol = min(1.0, dot(E, vec3(0.3333)) * 4.0 / max(0.05, uYansi));
          if (g == 6) L = c * (S * 1.3 + E * 0.25); else L += S * (f0 + (1.0 - puruz) * (1.0 - f0) * pow(1.0 - nv, 5.0)) * k * gol;
        }
        gl_FragColor = vec4(L * min(1.0, 1.2 / max(L.r, max(L.g, L.b))), 1.0);                                              // parlak abajur kenarı tırtıklanmasın
      }`,
  }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 2; scene.add(mesh);      // en son çizilir: lambanın ve masanın arkasında kalan yer hiç boyanmaz
  return {
    mesh, u, hazirKup: false,
    setLevel(gece) {                                       // 0 gündüz, 1 akşam; uIsik masanın pişmiş oda ışığıdır
      u.uIsik.value = ODA_ISIK * (1 - 0.93 * gece); u.uGun.value = ODA_ISIK * (1 - gece) ** 1.5; u.uAk.value = AKSAM_ISIK * gece; if (this.hazirKup) u.uYansi.value = ODA_ISIK * (1 - 0.93 * gece);
    },
    async cevre(renderer, nefes) {                                     // odanın küp görüntüsü: hem lambadaki hem zemindeki yansımalar buradan gelir
      const s = new THREE.Scene(), rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
      const kam = new THREE.CubeCamera(20, 9000, rt), gun = u.uGun.value, ak = u.uAk.value; kam.position.set(0, 160, 0); u.uGun.value = 1; u.uAk.value = u.uYansi.value = 0;
      s.add(mesh); kam.update(renderer, s); scene.add(mesh); u.uGun.value = gun; u.uAk.value = ak; u.tKup.value = rt.texture; this.hazirKup = true;
      await nefes(); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromCubemap(rt.texture).texture; pm.dispose();
    },
  };
}
const ODA_ISIK = 1.7, AKSAM_ISIK = 3.4;

/* Çizim hattı: sahne bir kez kenar yumuşatmalı çizilir, parıltı yarı boyda hesaplanır, kalan her şey tek geçişte birleşir
   (parıltı, renk eşlemesi, köşelerin hafif koyulaşması ve renk basamaklarını eriten ince tane). Ara katmanlar yumuşatmasızdır.
   hizli: lamba dönerken kullanılan küçük hedef; yalnızca cihaz zorlanırsa kurulur, durunca tam çözünürlük çizilir. */
function createCizici(renderer, scene, camera, kose) {
  const hedefYap = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), hedef = hedefYap();
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0, 0.6, 0.8), q = bloom.fsQuad;
  const son = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: { tSahne: { value: null }, tParilti: { value: bloom.renderTargetsHorizontal[0].texture }, uKose: { value: kose } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `uniform sampler2D tSahne, tParilti; uniform float uKose; varying vec2 vUv;
      float hs(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){
        vec4 p = texture2D(tParilti, vUv); gl_FragColor = vec4(texture2D(tSahne, vUv).rgb + p.rgb * p.a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        if (uKose > 0.0) {
          vec2 m = (vUv - 0.5) * 1.15; gl_FragColor.rgb *= 1.0 - uKose * smoothstep(0.12, 0.62, dot(m, m));
          gl_FragColor.rgb += (hs(gl_FragCoord.xy) + hs(gl_FragCoord.xy + 71.7) - 1.0) * 1.6 / 255.0;
        }
      }`,
  });
  let kucuk = null, gx = 4, gy = 4;
  const gec = (m, h) => { q.material = m; renderer.setRenderTarget(h); q.render(renderer); };
  function parilti(doku) {                                // UnrealBloomPass'in adımları, sahneye geri yazmadan
    bloom.highPassUniforms.tDiffuse.value = doku; bloom.highPassUniforms.luminosityThreshold.value = bloom.threshold; gec(bloom.materialHighPassFilter, bloom.renderTargetBright);
    let giris = bloom.renderTargetBright;
    for (let i = 0; i < bloom.nMips; i++) {
      const m = bloom.separableBlurMaterials[i], u = m.uniforms;
      u.colorTexture.value = giris.texture; u.direction.value = UnrealBloomPass.BlurDirectionX; gec(m, bloom.renderTargetsHorizontal[i]);
      u.colorTexture.value = bloom.renderTargetsHorizontal[i].texture; u.direction.value = UnrealBloomPass.BlurDirectionY; gec(m, bloom.renderTargetsVertical[i]);
      giris = bloom.renderTargetsVertical[i];
    }
    const c = bloom.compositeMaterial.uniforms; c.bloomStrength.value = bloom.strength; c.bloomRadius.value = bloom.radius; c.bloomTintColors.value = bloom.bloomTintColors;
    gec(bloom.compositeMaterial, bloom.renderTargetsHorizontal[0]);
  }
  return {
    hedef, bloom, son, olcek: 1,
    boyut(w, h) { gx = Math.max(1, Math.floor(w * renderer.getPixelRatio())); gy = Math.max(1, Math.floor(h * renderer.getPixelRatio())); hedef.setSize(gx, gy); bloom.setSize(gx, gy); this.hizlan(this.olcek); },
    hizlan(k) { this.olcek = k; if (k >= 1) return; kucuk ||= hedefYap(); kucuk.setSize(Math.round(gx * k), Math.round(gy * k)); },
    render(hareketli) {
      const h = hareketli && this.olcek < 1 ? kucuk : hedef;
      renderer.setRenderTarget(h); renderer.render(scene, camera); parilti(h.texture); son.uniforms.tSahne.value = h.texture; gec(son, null);
    },
  };
}

/* Ürün çekimi düzeni: ceviz masa, arkada bulanık oda, yandan gün ışığı.
   Işık açıkken oda kararır (stüdyoda akşam olur); masaya düşen ışık dört panelin kendisinden (RectAreaLight) gelir.
   room: 2:1 bulanık oda görseli, wood: ahşap dokusu (adres ya da data: URL).
   intro: ışık kapalı başlar, kısa süre sonra yanar. onFace: kameraya dönük yüz değişince çağrılır.
   studio: room = { geo, isik, aksam, masa } üç boyutlu oda (geometri, gündüz ve akşam ışık haritası, masa üstünün ışığı); lamba, zemine basan dört ayaklı ahşap sehpada durur.
   embedded: sayfa içinde durur (lamba kadrajda biraz daha büyüktür); tekerlek ve dikey parmak hareketi sayfayı kaydırmaya devam eder. */
export function createLamp(canvas, { room, wood, studio = false, intro = false, embedded = false, inset = () => ({}), onFace, dokun } = {}) {
  RectAreaLightUniformsLib.init();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(embedded && matchMedia('(pointer: coarse)').matches ? 1.75 : 2, window.devicePixelRatio));
  renderer.toneMapping = THREE.NeutralToneMapping;        // fotoğrafın orta tonlarını değiştirmez
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;                  // ışık ve lamba yerinde durur; gölge yalnızca model değişince yeniden çizilir
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14110f);
  const camera = new THREE.PerspectiveCamera(studio ? 40 : 27, 1, 20, 9000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !calm; controls.dampingFactor = 0.07; controls.enablePan = false;
  if (embedded) { controls.enableZoom = false; canvas.style.touchAction = 'pan-y'; }
  controls.rotateSpeed = 0.7; controls.minPolarAngle = 0.35; controls.maxPolarAngle = Math.PI * 0.485;

  let dirty = 3;                                          // yalnızca gerektiğinde çiz (pil, ısı)
  const touch = () => { dirty = 3; };
  controls.addEventListener('change', touch);
  const loader = new THREE.TextureLoader(), waits = [];
  const texture = (url, use) => { if (url) waits.push(loader.loadAsync(url).then(use, () => {})); };   // doku gelmezse sade renkle devam
  const buyuk = (url, use) => waits.push((async () => {   // büyük görsel arka planda açılır; ana iş parçacığı donmaz
    const im = await createImageBitmap(await (await fetch(url)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const t = new THREE.Texture(im); t.flipY = false; t.needsUpdate = true; use(t);
  })().catch(() => loader.loadAsync(url).then(t => { t.flipY = false; use(t); }, () => {})));
  const oda = studio ? createRoom(scene) : null;
  if (studio) {
    waits.push(odaVerisi(room.geo).then(g => { oda.mesh.geometry = g; oda.mesh.visible = true; oda.hazir = true; }, h => console.warn('Oda yüklenemedi', h)));
    texture(room.masa, t => { oda.u.tMasa.value = t; touch(); });
    buyuk(room.aksam, t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; oda.u.tAksam.value = t; oda.u.uBoy2.value = t.image.width; touch(); });
    buyuk(room.isik, t => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; oda.u.tIsik.value = t; oda.u.uBoy.value = t.image.width; touch(); });
  } else texture(room, t => {
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t; scene.environment = t; touch();
  });

  // --- ışıklar ---
  const key = new THREE.DirectionalLight(studio ? 0xfff8f0 : 0xfff1df, 1);
  key.position.set(-260, 330, 210); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.normalBias = 0.6;
  Object.assign(key.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, near: 50, far: 900 });
  const rim = new THREE.DirectionalLight(studio ? 0xffe2c2 : 0xbfd0ea, 1); rim.position.set(280, 180, -300);
  scene.add(key, rim);

  // --- masa ---
  const TABLE_R = studio ? 215 : 330;
  const disc = new THREE.Shape(); disc.absarc(0, 0, TABLE_R, 0, Math.PI * 2);
  const tableGeo = new THREE.ExtrudeGeometry(disc, { depth: 16, bevelSize: 4, bevelThickness: 4, bevelSegments: 5, curveSegments: 128 });
  tableGeo.rotateX(-Math.PI / 2); tableGeo.translate(0, -20, 0);
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x5a3b28, roughness: 0.42 });
  (oda && wood ? buyuk : texture)(wood, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.setScalar(1 / 380); t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (oda) { oda.u.tAhsap.value = t; touch(); return; }  // stüdyoda masanın damarı çizimle üretilir, yakından da keskin kalır
    tableMat.map = t; tableMat.bumpMap = t; tableMat.bumpScale = 0.18; tableMat.color.set(0xb7a698); tableMat.needsUpdate = true; touch();
  });
  const table = new THREE.Mesh(tableGeo, tableMat); table.receiveShadow = true; table.renderOrder = 1; scene.add(table);
  if (studio) tableMat.onBeforeCompile = sh => {          // çizimle üretilen ceviz, saten yüzey
    // oda ışığı ve lambanın masadaki gölgesi pişirilmiş haritadan gelir; masayı ayrıca yalnızca panellerin kendi ışığı aydınlatır
    sh.uniforms.tMasa = oda.u.tMasa; sh.uniforms.uIsik = oda.u.uIsik; const C = THREE.ShaderChunk;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunya;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDunya = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDunya; uniform sampler2D tMasa; uniform float uIsik;' + DOKU_GLSL + CEVIZ_GLSL)
      .replace('#include <map_fragment>', 'vec4 agac = ceviz(vDunya); diffuseColor.rgb = agac.rgb;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(0.40 + 0.25 * agac.a + 0.10 * gur(vDunya.xz / vec2(60.0, 9.0)), 0.2, 1.0);')
      .replace('#include <lights_fragment_begin>', C.lights_fragment_begin.replaceAll('NUM_DIR_LIGHTS', '0'))
      .replace('#include <lights_fragment_maps>', C.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', '') + `
        vec3 mE = pow(texture2D(tMasa, vDunya.xz / 460.0 * vec2(1.0, -1.0) + 0.5).rgb, vec3(2.2)) * vec3(1.87, 2.0, 2.2) * uIsik; float golge = min(1.0, dot(mE, vec3(0.3333)) / (0.85 * uIsik)); mE *= golge;
        irradiance += mE * 3.14159265;
        vec3 mr = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix), ma = (vec3(-${HALF}.0, 0.0, -${HALF}.0) - vDunya) / mr, mb = (vec3(${HALF}.0, ${LAMP_SIZE.h.toFixed(1)}, ${HALF}.0) - vDunya) / mr;
        vec3 mn = min(ma, mb), mx = max(ma, mb); float m0 = max(mn.x, max(mn.y, mn.z)), m1 = min(mx.x, min(mx.y, mx.z));      // yansımada lambanın gövdesi odayı keser
        radiance *= (0.35 + 0.65 * golge) * (1.0 - 0.9 * smoothstep(-8.0, 45.0, m1 - max(m0, 0.0)) * step(0.0, m1));`);
  };
  if (studio) {                                           // dört konik ayak (zemindeki gölgeleri ışık haritasında)
    const boy = MASA_H - 16, egim = 0.13, bacak = new THREE.CylinderGeometry(15, 9, boy / Math.cos(egim), 28); bacak.translate(0, -boy / 2 / Math.cos(egim), 0);
    const bacakMat = new THREE.MeshStandardMaterial({ color: 0x4a2f1f, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group(), m = new THREE.Mesh(bacak, bacakMat); m.position.set(TABLE_R * 0.62, -16, 0); m.rotation.z = egim; m.castShadow = true;
      g.rotation.y = Math.PI / 4 + i * Math.PI / 2; g.add(m); scene.add(g);
    }
  }

  // temas gölgesi: lambanın masaya oturduğu yer
  const scv = document.createElement('canvas'); scv.width = scv.height = 256;
  const sx = scv.getContext('2d'); sx.filter = 'blur(11px)'; sx.fillStyle = '#000'; sx.fillRect(56, 56, 144, 144);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALF * 256 / 144, 2 * HALF * 256 / 144),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(scv), transparent: true, depthWrite: false, opacity: 0.8 }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.3; scene.add(contact);

  // --- gövde (koyu mat PLA) ---
  const bodyMat = new THREE.MeshStandardMaterial({ color: studio ? 0x2c2724 : 0x25201d, roughness: studio ? 0.55 : 0.62 });
  const add = (geo, x, y, z) => {
    const m = new THREE.Mesh(geo, bodyMat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
  };
  const BV = 0.7;
  const slab = (h, hole) => {                             // yatay plaka, kenarları hafif kırık
    const s = new THREE.Shape(), a = HALF - BV;
    s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(-a, a); s.closePath();
    if (hole) {
      const q = hole + BV, p = new THREE.Path();
      p.moveTo(-q, -q); p.lineTo(-q, q); p.lineTo(q, q); p.lineTo(q, -q); p.closePath(); s.holes.push(p);
    }
    const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * BV, bevelSize: BV, bevelThickness: BV, bevelSegments: 3 });
    g.rotateX(-Math.PI / 2); g.translate(0, BV, 0); return g;
  };
  add(slab(BASE_H), 0, 0, 0);
  const postGeo = new RoundedBoxGeometry(POST, POST_H, POST, 3, BV);
  for (const px of [-1, 1]) for (const pz of [-1, 1])
    add(postGeo, px * (HALF - POST / 2), BASE_H + POST_H / 2, pz * (HALF - POST / 2));
  const capPhoto = add(slab(CAP_H, P / 2 - BORDER), 0, CAP_Y, 0), capClosed = add(slab(CAP_H), 0, CAP_Y, 0);
  capClosed.visible = false;

  // --- paneller ---
  const WARM = new THREE.Color(1, 0.62, 0.35), EMIT = 2;   // doku 0–1 aralığına sığsın diye /EMIT saklanır
  const panelY = BASE_H - SLOT_D + P / 2;
  const place = [
    m => m.position.set(0, panelY, SLOT_C),
    m => { m.rotation.y = Math.PI / 2; m.position.set(SLOT_C, panelY, 0); },
    m => { m.rotation.y = Math.PI; m.position.set(0, panelY, -SLOT_C); },
    m => { m.rotation.y = -Math.PI / 2; m.position.set(-SLOT_C, panelY, 0); },
    m => { m.rotation.x = -Math.PI / 2; m.position.set(0, TOP_Y, 0); },
  ];
  const TEX = 768, tam = 255 / Math.pow(EMIT, 1 / 2.2), GAMA = Uint8ClampedArray.from({ length: 4097 }, (_, i) => tam * Math.pow(i / 4096 * EMIT, 1 / 2.2));
  const panels = place.map((fn, i) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = TEX;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.5, side: THREE.DoubleSide, emissive: WARM, emissiveMap: tex, emissiveIntensity: 0 });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); fn(mesh); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
    let area = null;
    if (i < 4) {                                          // panelin masaya verdiği ışık
      area = new THREE.RectAreaLight(WARM, 0, P - 2 * BORDER, P - 2 * BORDER);
      const a = i * Math.PI / 2; area.position.set(Math.sin(a) * (HALF + 1), panelY, Math.cos(a) * (HALF + 1));
      area.lookAt(Math.sin(a) * 500, panelY, Math.cos(a) * 500); scene.add(area);
    }
    return { mesh, mat, tex, cv, area, n: 0, mean: 0, yon: null };
  });
  const small = document.createElement('canvas');

  // h: N×N kalınlık (mm), satır 0 = panelin üstü
  function setHeights(i, h) {
    const p = panels[i], N = Math.round(Math.sqrt(h.length)), e = lightMap(N)[i];
    // kabartmanın ayrıntısı yön dokusundadır (her ölçü noktası); ağ seyrektir, yalnızca gerçek derinliği verir
    const a = N === FINE ? 5 : 1, S = (N - 1) / a + 1, st = P / (N - 1);
    if (p.n !== N) {
      p.mesh.geometry.dispose(); p.mesh.geometry = new THREE.PlaneGeometry(P, P, S - 1, S - 1); p.n = N; p.yon?.dispose();
      const t = p.yon = new THREE.DataTexture(new Uint16Array(N * N * 4), N, N, THREE.RGBAFormat, THREE.HalfFloatType);
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
      p.mat.normalMap = t; p.mat.normalMapType = THREE.ObjectSpaceNormalMap; p.mat.needsUpdate = true;
    }
    const pos = p.mesh.geometry.attributes.position, yon = p.yon.image.data, yari = THREE.DataUtils.toHalfFloat;
    for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) pos.setZ(r * S + c, h[r * a * N + c * a] - T_MIN);
    pos.needsUpdate = true; p.yon.needsUpdate = true; renderer.shadowMap.needsUpdate = true;
    for (let r = 0; r < N; r++) for (let c = 0, o = (N - 1 - r) * N * 4; c < N; c++, o += 4) {      // doku alttan yukarı okunur
      const k = r * N + c, x = (h[c ? k - 1 : k] - h[c < N - 1 ? k + 1 : k]) / (2 * st), y = (h[r < N - 1 ? k + N : k] - h[r ? k - N : k]) / (2 * st), b = 0.5 / Math.sqrt(x * x + y * y + 1);
      yon[o] = yari(0.5 + x * b); yon[o + 1] = yari(0.5 + y * b); yon[o + 2] = yari(0.5 + b); yon[o + 3] = 15360;
    }
    const im = new ImageData(N, N); let sum = 0;
    for (let k = 0; k < N * N; k++) {
      // görünen parlaklık = panelden geçen ışık × o noktaya düşen LED ışığı
      const lin = transmission(h[k]) / T_THIN * Math.min(e[k], 2.6); sum += lin;
      im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = GAMA[Math.min(4096, lin / EMIT * 4096 + 0.5 | 0)];
      im.data[k * 4 + 3] = 255;
    }
    p.mean = sum / (N * N);
    small.width = small.height = N; small.getContext('2d').putImageData(im, 0, 0);
    const c = p.cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, TEX, TEX);
    p.tex.needsUpdate = true; renderer.initTexture(p.tex); renderer.initTexture(p.yon); apply();      // karta şimdi yüklensin, ilk kareye yığılmasın
  }

  // üst: true = fotoğraflı kapak, false = kapalı kapak
  let hasTop = true;
  function setTop(on) {
    renderer.shadowMap.needsUpdate = true; hasTop = on; capPhoto.visible = on; capClosed.visible = !on; panels[4].mesh.visible = on; touch();
  }

  // --- ışık durumu: level 0 (kapalı) → 1 (açık) ---
  let level = embedded && !intro ? 1 : 0, target = intro ? 0 : 1;
  let gece = level;                                       // stüdyoda oda, lambadan biraz sonra ve yumuşakça kararır
  const mix = (a, b) => a + (b - a) * level, oda_ = (a, b) => a + (b - a) * gece;
  function apply() {
    key.intensity = mix(studio ? 1.5 : 2.6, 0.04); rim.intensity = studio ? oda_(0.7, 0.10) : mix(0.7, 0.12);
    scene.environmentIntensity = studio ? oda_(1.5, 0.12) : mix(1.5, 0.32); oda?.setLevel(gece);
    scene.backgroundIntensity = mix(1.5, 0.75);
    contact.material.opacity = studio ? mix(0.7, 0.6) : mix(0.75, 0.55);
    for (const p of panels) {
      p.mat.emissiveIntensity = EMIT * 1.25 * level;
      if (p.area) p.area.intensity = 11 * p.mean * level;
    }
    bloom.strength = (studio ? 0.28 : 0.16) * level; touch();
  }
  const composer = createCizici(renderer, scene, camera, studio ? 0.3 : 0), bloom = composer.bloom;
  function setLed(on) { target = on ? 1 : 0; if (calm) level = gece = target; apply(); }

  // --- kamera ---
  const CENTER = new THREE.Vector3(0, LAMP_SIZE.h * 0.5, 0);
  controls.target.copy(CENTER);
  let dist = 0, w = 0, h = 0;
  const kay = { x: 0, y: 0, hx: 0, hy: 0 };               // kadrajın kayması: boş kalan alan değişince yerine yumuşakça gider
  const kaydir = () => camera.setViewOffset(w, h, kay.x, kay.y, w, h);
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const { left = 0, right = 0, top = 0, bottom = 0 } = inset();   // yüzen panellerin kapladığı kenarlar
    const boy = w !== r.width || h !== r.height; w = r.width; h = r.height;
    if (boy) { renderer.setSize(w, h, false); composer.boyut(w, h); }
    const fw = Math.max(120, w - left - right), fh = Math.max(120, h - top - bottom);
    camera.aspect = w / h;
    kay.hx = (right - left) / 2; kay.hy = (bottom - top) / 2; if (boy || calm) { kay.x = kay.hx; kay.y = kay.hy; } kaydir();
    // lamba boş kalan alana sığsın: 215 mm genişlik, 190 mm yükseklik
    const t = Math.tan(camera.fov * Math.PI / 360) * 2;
    const pay = studio ? (embedded ? 1.14 : 1.3) : 1, next = pay * Math.max(215 / t * (h / fh), 225 / t * (h / fw));   // stüdyoda oda da görünsün
    const dir = camera.position.clone().sub(CENTER);
    if (!dist) dir.set(0.56, studio ? (embedded ? 0.36 : 0.22) : 0.25, 0.9);
    const k = dist ? dir.length() / dist : 1;
    dist = next; camera.position.copy(CENTER).addScaledVector(dir.normalize(), next * k);
    controls.minDistance = next * 0.55; controls.maxDistance = next * 1.5;
    touch();
  }
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);

  // yüze dön: kullanıcı araya girerse hemen bırakır
  let fly = null, facing = -1, sway = null;
  const sph = new THREE.Spherical();
  controls.addEventListener('start', () => { fly = sway = null; });
  if (dokun) {
    const kose = [-HALF, HALF].flatMap(x => [0, LAMP_SIZE.h].flatMap(y => [-HALF, HALF].map(z => new THREE.Vector3(x, y, z)))), v = new THREE.Vector3();
    dokun.dokunusAyir(canvas, controls, () => dokun.ekranKutusu(kose, camera, w, h, v));
  }
  function focus(i) {
    sway = null;
    sph.setFromVector3(camera.position.clone().sub(CENTER));
    const theta = i < 4 ? i * Math.PI / 2 + 0.34 : sph.theta, phi = i < 4 ? (studio ? (embedded ? 1.27 : 1.36) : 1.24) : 0.5;
    const turn = Math.atan2(Math.sin(theta - sph.theta), Math.cos(theta - sph.theta));
    fly = { theta: sph.theta + turn, phi }; touch();
  }
  // cihaz zorlanırsa önce yalnızca hareket sırasında çözünürlük iner (durunca tam netlik), yetmezse genel çözünürlük de iner
  let ardarda = 0, yavas = 0, oran = renderer.getPixelRatio();
  function hizaBak(ara) {                                 // tek tük takılma sayılmaz; art arda 30 kare/sn altı gerekir
    yavas = ara > 36 ? yavas + 1 : Math.max(0, yavas - 1);
    if (yavas < 6) return;
    yavas = 0;
    if (composer.olcek > 0.5) composer.hizlan(composer.olcek * 0.75);
    else if (oran > 0.8) { oran = Math.max(0.8, oran * 0.78); renderer.setPixelRatio(oran); composer.boyut(w, h); touch(); }
  }
  let last = performance.now(), loaded = false;
  renderer.setAnimationLoop(now => {
    const ara = now - last, dt = Math.min(0.05, ara / 1000); last = now;
    if (level !== target || gece !== target) {
      level += (target - level) * (1 - Math.exp(-dt * 6)); gece += (target - gece) * (1 - Math.exp(-dt * 3));
      if (Math.abs(target - level) < 0.003) level = target;
      if (Math.abs(target - gece) < 0.003) gece = target;
      apply();
    }
    if (fly) {
      sph.setFromVector3(camera.position.clone().sub(CENTER));
      const f = calm ? 1 : 1 - Math.exp(-dt * 7);
      sph.theta = fly.theta - Math.atan2(Math.sin(fly.theta - sph.theta), Math.cos(fly.theta - sph.theta)) * (1 - f);
      sph.phi += (fly.phi - sph.phi) * f;
      camera.position.setFromSpherical(sph).add(CENTER);
      if (Math.abs(Math.sin(fly.theta - sph.theta)) < 0.002 && Math.abs(fly.phi - sph.phi) < 0.002) fly = null;
      touch();
    }
    if (kay.x !== kay.hx || kay.y !== kay.hy) {
      const f = 1 - Math.exp(-dt * 9); for (const e of ['x', 'y']) { kay[e] += (kay['h' + e] - kay[e]) * f; if (Math.abs(kay['h' + e] - kay[e]) < 0.4) kay[e] = kay['h' + e]; }
      kaydir(); touch();
    }
    if (sway) {                                           // çevrilebildiğini gösterir: yavaşça iki yana bakar, başladığı yere döner
      sway.t ||= now; sway.th ??= sph.setFromVector3(camera.position.clone().sub(CENTER)).theta;
      const k = Math.min(1, (now - sway.t) / 3800); sph.setFromVector3(camera.position.clone().sub(CENTER));
      sph.theta = sway.th + 0.5 * Math.sin(2 * Math.PI * k) * Math.sin(Math.PI * k);
      camera.position.setFromSpherical(sph).add(CENTER); if (k === 1) sway = null; touch();
    }
    controls.update();
    if (!loaded || dirty <= 0) { ardarda = 0; return; }   // dokular gelmeden yarım sahne çizilmez
    if (ardarda++ > 0) hizaBak(ara);
    composer.render(--dirty > 0);
    if (onFace && !fly) {
      sph.setFromVector3(camera.position.clone().sub(CENTER));
      const f = hasTop && sph.phi < 0.72 ? 4 : ((Math.round(sph.theta / (Math.PI / 2)) % 4) + 4) % 4;
      if (f !== facing) { facing = f; onFace(f); }
    }
  });
  apply();
  let chosen = false;                                     // kullanıcı düğmeye bastıysa açılış ışığı karışmaz
  // gölgelendiriciler ilk kullanımdan önce arka planda hazırlanır; sayfa donmaz
  const derle = async (s, hedef, isiklar = null) => {
    try { renderer.setRenderTarget(hedef); const is = renderer.compileAsync(s, camera, isiklar); renderer.setRenderTarget(null); await Promise.race([is, new Promise(r => setTimeout(r, 6000))]); } catch { renderer.setRenderTarget(null); }
  };
  const nefes = () => new Promise(r => setTimeout(r));
  const tekli = m => { const s = new THREE.Scene(); s.add(new THREE.Mesh(contact.geometry, m)); return s; };
  const sirayla = async isler => { const l = []; for (const f of isler) { await nefes(); l.push(f()); } await Promise.all(l); };      // her biri ayrı parça: arada dokunuşa sıra gelir
  const on = sirayla([oda && (() => derle(tekli(oda.mesh.material), composer.hedef)), () => derle(tekli(composer.son), null),
    ...[bloom.materialHighPassFilter, bloom.compositeMaterial, ...bloom.separableBlurMaterials].map(m => () => derle(tekli(m), bloom.renderTargetBright))].filter(Boolean));
  const ready = Promise.all(waits).then(async () => {
    await on;
    for (const t of oda ? [oda.u.tIsik.value, oda.u.tAksam.value, oda.u.tAhsap.value] : []) if (t) { renderer.initTexture(t); await nefes(); }
    if (oda?.hazir) { await oda.cevre(renderer, nefes); apply(); await nefes(); }      // yansımalar aynı odadan gelir
    const tur = new Map(); scene.traverse(m => { if (m.isMesh && !tur.has(m.material)) tur.set(m.material, m); });
    await sirayla([...tur.values()].map(m => () => derle(m, composer.hedef, scene)));
    loaded = true; touch(); if (intro) setTimeout(() => { if (!chosen) setLed(true); }, 1100); });
  return { setHeights, setLed: on => { chosen = true; setLed(on); }, setTop, focus, resize, ready, tanit() { if (!calm && !fly) { sway = {}; touch(); } } };
}
