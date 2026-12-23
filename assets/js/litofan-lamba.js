/* BG Studio 3D · Litofan küp lamba: ölçüler, ışık modeli ve 3B sahne.
   Litofan Stüdyo (atölye aracı), /litofan-lamba/ (müşteri tasarım sayfası) ve /lamba/ (onay sayfası) bu dosyayı kullanır.
   Ölçüler modeller/litofan-kup-lamba/litofan_kup.py ile aynıdır; birini değiştirirsen ötekini de değiştir. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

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
// K varsayımdır: kaynaklar beyaz PLA'nın ~3 mm'de ışığı neredeyse kestiğini, 0.6–0.8 mm'nin
// en parlak bölge olduğunu söylüyor; 1.5/mm bu ikisine uyar. Işık test şeridiyle doğrulanır.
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
const lightCache = new Map();
/* 5 yüz için N×N aydınlanma haritası. 1 = referans (görünen alanın en loş %20'lik dilimi). */
export function lightMap(N) {
  if (lightCache.has(N)) return lightCache.get(N);
  const st = P / (N - 1), maps = [], inner = [];
  for (let f = 0; f < 5; f++) {
    const m = new Float32Array(N * N);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const u = c * st, v = r * st;
      m[r * N + c] = irradiance(f, u, v);
      if (u > BORDER && u < P - BORDER && v > BORDER && v < P - BORDER) inner.push(m[r * N + c]);
    }
    maps.push(m);
  }
  inner.sort((a, b) => a - b);
  const ref = inner[Math.floor(inner.length * 0.2)];
  for (const m of maps) for (let i = 0; i < m.length; i++) m[i] /= ref;
  lightCache.set(N, maps);
  return maps;
}

/* Bir yüzün kalınlık ağı. lum: n×n parlaklık (0–1) ya da null (fotoğrafsız yüz: düz ışık paneli).
   balance 0–1: LED dağılımını dengeleme gücü. */
export function heightGrid(face, lum, n, N, balance) {
  const h = new Float32Array(N * N).fill(T_MAX), st = P / (N - 1);
  const b = Math.round(BORDER / st), light = lightMap(N)[face];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const k = (b + r) * N + (b + c), e = light[k];
    const m = balance > 0 && e > 1 ? Math.pow(1 / e, balance) : 1;
    h[k] = thickness(lum ? lum[r * n + c] : 0.85, m);
  }
  return h;
}
export const innerCount = N => Math.round((P - 2 * BORDER) / (P / (N - 1)));

// ---------- fotoğraf kadrajı ----------
// face: { img, zoom, ox, oy, bright, contrast }. ox/oy kare kenarının oranı; sınır dışına taşmaz.
// zoom 1: fotoğraf kareyi doldurur, taşan kenar kesilir. zoom = fitZoom: fotoğrafın tamamı görünür.
export const fitZoom = img => Math.min(img.width, img.height) / Math.max(img.width, img.height);
export function coverRect(face, px) {
  const s = Math.max(px / face.img.width, px / face.img.height) * face.zoom;
  const dw = face.img.width * s, dh = face.img.height * s;
  const mx = Math.max(0, (dw - px) / 2 / px), my = Math.max(0, (dh - px) / 2 / px);
  face.ox = Math.min(mx, Math.max(-mx, face.ox)); face.oy = Math.min(my, Math.max(-my, face.oy));
  return { dx: (px - dw) / 2 + face.ox * px, dy: (px - dh) / 2 + face.oy * px, dw, dh };
}
let work = null, soft = null;
/* Kadrajlanmış karenin pikselleri; parlaklık ve kontrast uygulanmış hâliyle. */
export function facePixels(face, px) {
  work ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  work.canvas.width = work.canvas.height = px;
  work.fillStyle = '#fff'; work.fillRect(0, 0, px, px);
  const r = coverRect(face, px);
  work.imageSmoothingQuality = 'high';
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

// ---------- telefon numarası ----------
// Nasıl yazılırsa yazılsın WhatsApp'ın istediği hâle döner: 05302466903, 5302466903, +90 (0530) 246 69 03, 0090…,
// wa.me bağlantısı -> 905302466903. Yabancı numara + ya da 00 ile yazılır. Eksik ya da fazla haneliyse '' döner.
export function numara(yazi) {
  let s = String(yazi || '').trim();
  const bag = /(?:wa\.me\/|whatsapp\.com\/send\/?\?(?:[^#]*&)?phone=)(?:\+|%2B)?([\d\s-]+)/i.exec(s);
  if (bag) s = '+' + bag[1];
  else if (/[a-zçğıöşü]/i.test(s)) return '';
  let r = s.replace(/\D/g, '');
  const ulke = s.startsWith('+') || r.startsWith('00');
  r = r.replace(/^00/, '');
  const tr = (x) => { const y = x.replace(/^0+/, ''); return /^[2-5]\d{9}$/.test(y) || /^850\d{7}$/.test(y) ? '90' + y : ''; };
  if (r.startsWith('90') && r.length >= 12) return tr(r.slice(2));
  if (/^5\d{9}$/.test(r)) return '90' + r; // cep numarası, ülke kodu unutulmuş (+530... yazılsa da)
  if (ulke && !/^0/.test(r)) return r.length >= 8 && r.length <= 15 ? r : '';
  return tr(r) || (/^[1-9]\d{10,14}$/.test(r) ? r : '');
}
/* ekranda okunacak hâli: 0530 246 69 03, yabancıysa +44... Tanınmayan yazı olduğu gibi kalır */
export function numaraYaz(yazi) {
  const n = numara(yazi);
  if (!n) return String(yazi || '').trim();
  return n.startsWith('90') && n.length === 12 ? '0' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8, 10) + ' ' + n.slice(10) : '+' + n;
}
export const waLinki = (tel, metin) => (numara(tel) ? 'https://wa.me/' + numara(tel) + (metin ? '?text=' + encodeURIComponent(metin) : '') : '');
export const NUMARA_HATA = 'Bu numara eksik ya da fazla haneli. 0532 123 45 67 gibi yaz; yabancı numaranın başına + koy.';

// ---------- tasarım dosyası ----------
// Müşterinin kareleri yan yana tek JPG: 4 ya da 5 kare. Ad, telefon ve sipariş kodu dosya adındadır;
// stüdyo bu dosyayı bırakınca modeli, kareleri, adı, telefonu ve kodu kendisi doldurur.
export const SHEET = 1000;
export const sheetName = (name, code, tel) => `litofan · ${name}${tel ? ` · ${tel}` : ''} · ${code}.jpg`;
export function parseSheetName(file) {
  const m = /^litofan[\s_·-]+(.+?)(?:[\s_·-]+(\d{8,15}))?[\s_·-]+(LT-[2-9A-HJKMNP-Z]{4})/i.exec(file);
  return m ? { name: m[1].replace(/_/g, ' '), tel: m[2] || '', code: m[3].toUpperCase() } : null;
}
/* Sipariş servisi adı ve telefonu tek yazı olarak döndürür: "Ayşe Örnek · 905…" */
export function splitCustomer(ad) {
  const m = /^(.+) · (\d{8,15})$/.exec(ad);
  return m ? { ad: m[1], tel: m[2] } : { ad, tel: '' };
}
export async function makeSheet(faces) {
  const cv = document.createElement('canvas'); cv.width = SHEET * faces.length; cv.height = SHEET;
  const ctx = cv.getContext('2d');
  faces.forEach((f, i) => ctx.putImageData(facePixels(f, SHEET), i * SHEET, 0));
  return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('görsel')), 'image/jpeg', 0.92));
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

// ---------- kısa bağlantı kaydı (modeller/litofan-kup-lamba/baglanti-servisi) ----------
const KAYIT_URL = 'https://script.google.com/macros/s/AKfycbwfV3VQY5eWTzFwWs3Ts6Wkt0yK1d2RGCzlKxUYnk5PpZVr0wZZrxdbAIout_adyiGn/exec';
const kayitUrl = () => (location.hostname === 'localhost' && new URLSearchParams(location.search).get('kayit')) || KAYIT_URL;
export const servisVar = () => Boolean(kayitUrl());
const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const randomCode = n => Array.from(crypto.getRandomValues(new Uint8Array(n * 4)).filter(b => b < 248), b => ABC[b % 31]).slice(0, n).join('');
export const isShareId = s => /^[2-9A-HJKMNP-Z]{10}$/.test(s);
async function call(url, init) {
  if (!servisVar()) throw new Error('Google servisi henüz kurulmadı');
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(40000) });
  const d = await r.json();
  if (d.error) throw new Error(d.error);
  return d;
}
// text/plain: tarayıcı ön istek (preflight) göndermesin, Apps Script onu yanıtlamaz
export const servis = govde => call(kayitUrl(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(govde) });
export const saveShare = (k, veri, anahtar) => servis({ k, veri, anahtar });
export const loadShare = async k => (await call(`${kayitUrl()}?k=${k}`)).veri;

// ---------- 3B sahne ----------
/* Ürün çekimi düzeni: ceviz masa, arkada bulanık oda, yandan gün ışığı.
   Işık açıkken oda kararır; masaya düşen ışık dört panelin kendisinden (RectAreaLight) gelir.
   room: 2:1 bulanık oda görseli, wood: ahşap dokusu (adres ya da data: URL).
   intro: ışık kapalı başlar, kısa süre sonra yanar. onFace: kameraya dönük yüz değişince çağrılır.
   embedded: sayfa içinde durur; tekerlek ve dikey parmak hareketi sayfayı kaydırmaya devam eder. */
export function createLamp(canvas, { room, wood, intro = false, embedded = false, inset = () => ({}), onFace } = {}) {
  RectAreaLightUniformsLib.init();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.toneMapping = THREE.NeutralToneMapping;        // fotoğrafın orta tonlarını değiştirmez
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14110f);
  const camera = new THREE.PerspectiveCamera(27, 1, 20, 6000);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = !calm; controls.dampingFactor = 0.07; controls.enablePan = false;
  if (embedded) { controls.enableZoom = false; canvas.style.touchAction = 'pan-y'; }
  controls.rotateSpeed = 0.7; controls.minPolarAngle = 0.35; controls.maxPolarAngle = Math.PI * 0.485;

  let dirty = 3;                                          // yalnızca gerektiğinde çiz (pil, ısı)
  const touch = () => { dirty = 3; };
  controls.addEventListener('change', touch);
  const loader = new THREE.TextureLoader(), waits = [];
  const texture = (url, use) => { if (url) waits.push(loader.loadAsync(url).then(use, () => {})); };   // doku gelmezse sade renkle devam
  texture(room, t => {
    t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    scene.background = t; scene.environment = t; touch();
  });

  // --- ışıklar ---
  const key = new THREE.DirectionalLight(0xfff1df, 1);
  key.position.set(-260, 330, 210); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.normalBias = 0.6;
  Object.assign(key.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, near: 50, far: 900 });
  const rim = new THREE.DirectionalLight(0xbfd0ea, 1); rim.position.set(280, 180, -300);
  scene.add(key, rim);

  // --- masa ---
  const TABLE_R = 330;
  const disc = new THREE.Shape(); disc.absarc(0, 0, TABLE_R, 0, Math.PI * 2);
  const tableGeo = new THREE.ExtrudeGeometry(disc, { depth: 16, bevelSize: 4, bevelThickness: 4, bevelSegments: 5, curveSegments: 128 });
  tableGeo.rotateX(-Math.PI / 2); tableGeo.translate(0, -20, 0);
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x5a3b28, roughness: 0.42 });
  texture(wood, t => {
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
    t.repeat.set(1 / 380, 1 / 380); t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tableMat.map = t; tableMat.bumpMap = t; tableMat.bumpScale = 0.18; tableMat.color.set(0xb7a698); tableMat.needsUpdate = true; touch();
  });
  const table = new THREE.Mesh(tableGeo, tableMat); table.receiveShadow = true; scene.add(table);

  // temas gölgesi: lambanın masaya oturduğu yer
  const scv = document.createElement('canvas'); scv.width = scv.height = 256;
  const sx = scv.getContext('2d'); sx.filter = 'blur(11px)'; sx.fillStyle = '#000'; sx.fillRect(56, 56, 144, 144);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALF * 256 / 144, 2 * HALF * 256 / 144),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(scv), transparent: true, depthWrite: false, opacity: 0.8 }));
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.3; scene.add(contact);

  // --- gövde (koyu mat PLA) ---
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x25201d, roughness: 0.62 });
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
  const TEX = 768;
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
    return { mesh, mat, tex, cv, area, n: 0, mean: 0 };
  });
  const small = document.createElement('canvas');

  // h: N×N kalınlık (mm), satır 0 = panelin üstü
  function setHeights(i, h) {
    const p = panels[i], N = Math.round(Math.sqrt(h.length)), e = lightMap(N)[i];
    if (p.n !== N) { p.mesh.geometry.dispose(); p.mesh.geometry = new THREE.PlaneGeometry(P, P, N - 1, N - 1); p.n = N; }
    const pos = p.mesh.geometry.attributes.position;
    for (let k = 0; k < pos.count; k++) pos.setZ(k, h[k] - T_MIN);
    pos.needsUpdate = true; p.mesh.geometry.computeVertexNormals();
    const im = new ImageData(N, N); let sum = 0;
    for (let k = 0; k < N * N; k++) {
      // görünen parlaklık = panelden geçen ışık × o noktaya düşen LED ışığı
      const lin = transmission(h[k]) / T_THIN * Math.min(e[k], 2.6); sum += lin;
      im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = 255 * Math.pow(Math.min(1, lin / EMIT), 1 / 2.2);
      im.data[k * 4 + 3] = 255;
    }
    p.mean = sum / (N * N);
    small.width = small.height = N; small.getContext('2d').putImageData(im, 0, 0);
    const c = p.cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(small, 0, 0, TEX, TEX);
    p.tex.needsUpdate = true; apply();
  }

  // üst: true = fotoğraflı kapak, false = kapalı kapak
  let hasTop = true;
  function setTop(on) {
    hasTop = on; capPhoto.visible = on; capClosed.visible = !on; panels[4].mesh.visible = on; touch();
  }

  // --- ışık durumu: level 0 (kapalı) → 1 (açık) ---
  let level = embedded && !intro ? 1 : 0, target = intro ? 0 : 1;
  const mix = (a, b) => a + (b - a) * level;
  function apply() {
    key.intensity = mix(2.6, 0.04); rim.intensity = mix(0.7, 0.12);
    scene.environmentIntensity = mix(1.5, 0.32);
    scene.backgroundIntensity = mix(1.5, 0.75);
    contact.material.opacity = mix(0.75, 0.55);
    for (const p of panels) {
      p.mat.emissiveIntensity = EMIT * 1.25 * level;
      if (p.area) p.area.intensity = 11 * p.mean * level;
    }
    bloom.strength = 0.16 * level; touch();
  }
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0, 0.6, 0.8);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  function setLed(on) { target = on ? 1 : 0; if (calm) level = target; apply(); }

  // --- kamera ---
  const CENTER = new THREE.Vector3(0, LAMP_SIZE.h * 0.5, 0);
  controls.target.copy(CENTER);
  let dist = 0, w = 0, h = 0;
  function resize() {
    const r = canvas.parentElement.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const { left = 0, right = 0, top = 0, bottom = 0 } = inset();   // yüzen panellerin kapladığı kenarlar
    w = r.width; h = r.height;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    const fw = Math.max(120, w - left - right), fh = Math.max(120, h - top - bottom);
    camera.aspect = w / h;
    camera.setViewOffset(w, h, (right - left) / 2, (bottom - top) / 2, w, h);
    // lamba boş kalan alana sığsın: 215 mm genişlik, 190 mm yükseklik
    const t = Math.tan(camera.fov * Math.PI / 360) * 2;
    const next = Math.max(215 / t * (h / fh), 225 / t * (h / fw));
    const dir = camera.position.clone().sub(CENTER);
    if (!dist) dir.set(0.56, 0.25, 0.9);
    const k = dist ? dir.length() / dist : 1;
    dist = next; camera.position.copy(CENTER).addScaledVector(dir.normalize(), next * k);
    controls.minDistance = next * 0.55; controls.maxDistance = next * 1.5;
    touch();
  }
  resize();
  new ResizeObserver(resize).observe(canvas.parentElement);

  // yüze dön: kullanıcı araya girerse hemen bırakır
  let fly = null, facing = -1;
  const sph = new THREE.Spherical();
  controls.addEventListener('start', () => { fly = null; });
  function focus(i) {
    sph.setFromVector3(camera.position.clone().sub(CENTER));
    const theta = i < 4 ? i * Math.PI / 2 + 0.34 : sph.theta, phi = i < 4 ? 1.24 : 0.5;
    const turn = Math.atan2(Math.sin(theta - sph.theta), Math.cos(theta - sph.theta));
    fly = { theta: sph.theta + turn, phi }; touch();
  }
  let last = performance.now(), loaded = false;
  renderer.setAnimationLoop(now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (level !== target) {
      level += (target - level) * (1 - Math.exp(-dt * 6));
      if (Math.abs(target - level) < 0.003) level = target;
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
    controls.update();
    if (!loaded || dirty <= 0) return;                    // dokular gelmeden yarım sahne çizilmez
    dirty--; composer.render();
    if (onFace && !fly) {
      sph.setFromVector3(camera.position.clone().sub(CENTER));
      const f = hasTop && sph.phi < 0.72 ? 4 : ((Math.round(sph.theta / (Math.PI / 2)) % 4) + 4) % 4;
      if (f !== facing) { facing = f; onFace(f); }
    }
  });
  apply();
  let chosen = false;                                     // kullanıcı düğmeye bastıysa açılış ışığı karışmaz
  const ready = Promise.all(waits).then(() => { loaded = true; touch(); if (intro) setTimeout(() => { if (!chosen) setLed(true); }, 1100); });
  return { setHeights, setLed: on => { chosen = true; setLed(on); }, setTop, focus, resize, ready };
}
