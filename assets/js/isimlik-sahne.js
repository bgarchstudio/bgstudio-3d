/* BG Studio 3D — isme özel ürünlerin 3B sahnesi: kalemlik, makyaj organizeri, takı standı, bebek harfi.
   Modeller parametriktir: isim, model ve renk değişince geometri tarayıcıda yeniden kurulur. Birim milimetredir. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { yuzuDuzle } from './yuzey.js';

/* Kalemlik: kutunun eni harf sayısına göre sabit boylardan biridir (boy[harf sayısı] = [en, bölme]). İsim kutunun iki yanına ve
   tabanına dayanır, üstten harfH - h kadar taşar. Organizer: ölçü hep aynı, isim yazi alanına ortalanır [genişlik, alt, üst]. */
export const OLCU = {
  kalemlik: { boy: { 3: [120, 3], 4: [150, 3], 5: [185, 4], 6: [215, 4], 7: [240, 5], 8: [240, 5] }, h: 72, harfH: 79, d: 66, et: 2.4, kose: 1.2, harfT: 12, dolu: 172 },
  organizer: { w: 200, h: 100, d: 62, onH: 46, onD: 50, bolme: 7, et: 2.4, kose: 6, harfT: 3.2, yazi: [176, 54, 94], dolu: 178 },
};
export const boyBul = ad => OLCU.kalemlik.boy[Math.min(8, Math.max(3, [...ad.replace(/ /g, '')].length))];
const TABAN = 2.4, PAH = 0.6, KALIP = 60;                        // KALIP: harf kalıbının büyük harf boyu (mm), punto buna oranlanır

/* ---------- harf kalıpları ---------- */
const kutuBul = new THREE.Box2();
function sekiller(yol) {                                   // "M x y L x y Q …" -> THREE.Shape listesi
  const p = new THREE.ShapePath(), t = yol.split(' ');
  for (let i = 0; i < t.length;) {
    const k = t[i++], n = () => Number(t[i++]);
    if (k === 'M') p.moveTo(n(), n());
    else if (k === 'L') p.lineTo(n(), n());
    else if (k === 'Q') p.quadraticCurveTo(n(), n(), n(), n());
    else if (k === 'C') p.bezierCurveTo(n(), n(), n(), n(), n(), n());
    else if (k === 'Z') p.currentPath.closePath();
  }
  return p.toShapes(false);
}
export function harfBilgisi(font) {
  const depo = {};
  return c => {
    if (depo[c]) return depo[c];
    const g = font.g[c]; if (!g) return null;
    const sh = sekiller(g[1]); kutuBul.makeEmpty();
    for (const s of sh) for (const v of s.getPoints(6)) kutuBul.expandByPoint(v);
    return (depo[c] = { sh, x0: kutuBul.min.x, x1: kutuBul.max.x, ilerleme: g[0] });
  };
}
/* İsmin yerleşimi, yazı tipi biriminde soldan sağa */
function diz(ad, bilgi) {
  let x = 0; const l = [];
  for (const c of ad) {
    if (c === ' ') { x += 420; continue; }
    const b = bilgi(c); if (!b) continue;
    l.push({ c, x: x + b.x0, w: b.x1 - b.x0 }); x += b.ilerleme - 18;
  }
  const sol = l[0].x, son = l.at(-1); for (const e of l) e.x -= sol;
  return { l, w: son.x + son.w };
}
export function plan(model, ad, font, bilgi) {
  const o = OLCU[model], d = diz(ad, bilgi), B = font.buyuk;
  if (model === 'organizer') {                             // sığan en büyük punto, ortalı
    const [en, y0, y1] = o.yazi, s = Math.min(en / d.w, (y1 - y0) / B);
    return { model, o, harf: d.l.map(e => ({ c: e.c, x: (e.x - d.w / 2) * s })), kx: s * B / KALIP, ky: s * B / KALIP, taban: (y0 + y1 - B * s) / 2, w: o.w, bolme: o.bolme, derinlik: o.d + o.onD, h: o.h, dolu: o.dolu };
  }
  /* kalemlik: boy sabit, en kutuya göre. Az harfli dar isimlerde harf en çok %28 genişler, kalan boşluk harflerin arasına dağılır. */
  const [w, bolme] = boyBul(ad), sy = o.harfH / B, sx = Math.min(w / d.w, sy * 1.28), ara = d.l.length > 1 ? (w - d.w * sx) / (d.l.length - 1) : 0, sol = d.l.length > 1 ? -w / 2 : -d.w * sx / 2;
  return { model, o, harf: d.l.map((e, i) => ({ c: e.c, x: sol + e.x * sx + i * ara })), kx: sx * B / KALIP, ky: sy * B / KALIP, taban: 0, w, bolme, derinlik: o.d + o.harfT, h: o.harfH, dolu: o.dolu };
}

/* ---------- gövde geometrisi ---------- */
function dortgen(x0, z0, x1, z1, r, arka = r) {            // şekil düzleminde y = -z; r ön, arka arka köşeler
  const s = new THREE.Shape(), a = -z1, b = -z0;
  s.moveTo(x0 + r, a); s.lineTo(x1 - r, a); if (r) s.absarc(x1 - r, a + r, r, -Math.PI / 2, 0);
  s.lineTo(x1, b - arka); if (arka) s.absarc(x1 - arka, b - arka, arka, 0, Math.PI / 2);
  s.lineTo(x0 + arka, b); if (arka) s.absarc(x0 + arka, b - arka, arka, Math.PI / 2, Math.PI);
  s.lineTo(x0, a + r); if (r) s.absarc(x0 + r, a + r, r, Math.PI, Math.PI * 1.5);
  const n = s.getPoints(6).filter((v, i, l) => v.distanceTo(l[(i + 1) % l.length]) > 1e-4);     // üst üste binen noktalar pahı bozar
  return new THREE.Shape(n);
}
const ORTAK = 0.3;                                         // organizerin ön kutusu arka kutunun duvarına gömülür; iki yüz aynı düzlemde kalırsa dönerken titrer
const golge = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count); for (let i = 0; i < p.count; i++) a[i] = f(p.getX(i), p.getY(i), p.getZ(i)); g.setAttribute('ao', new THREE.BufferAttribute(a, 1)); return g; };
function kutu(x0, z0, x1, z1, h, n, et, r, arka) {
  const dis = dortgen(x0, z0, x1, z1, r, arka), ic = (x1 - x0 - et * (n + 1)) / n, rr = Math.max(0.6, Math.max(r, arka) - et);
  for (let i = 0; i < n; i++) { const a = x0 + et + i * (ic + et); dis.holes.push(new THREE.Path(dortgen(a, z0 + et, a + ic, z1 - et, rr).getPoints(5).reverse())); }
  const g = new THREE.ExtrudeGeometry(dis, { depth: h - PAH * 2, bevelThickness: PAH, bevelSize: PAH, bevelOffset: -PAH, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, PAH); g.rotateX(-Math.PI / 2);
  golge(g, (x, y, z) => x > x0 + et * .7 && x < x1 - et * .7 && z > z0 + et * .7 && z < z1 - et * .7 ? 0.16 + 0.84 * y / h : 0.82 + 0.18 * Math.min(1, y / 30));
  const t = new THREE.ExtrudeGeometry(dortgen(x0 + et / 2, z0 + et / 2, x1 - et / 2, z1 - et / 2, rr, arka ? rr : 0.6), { depth: TABAN, bevelEnabled: false, curveSegments: 5 });
  t.rotateX(-Math.PI / 2); golge(t, () => 0.12);
  return [toCreasedNormals(g, 0.3), t];
}

/* bir harfin 3B kalıbı: KALIP boyunda, 1 mm'si duvarın içinde */
function harfKalibi(model, b, font) {
  const o = OLCU[model], s = KALIP / font.buyuk, pah = model === 'kalemlik' ? 0.9 : 0.5, cu = pah / s;
  const ham = new THREE.ExtrudeGeometry(b.sh, { depth: o.harfT + 1 - pah, bevelThickness: pah, bevelSize: cu, bevelOffset: -cu, bevelSegments: 2, curveSegments: 9 });
  { const p = ham.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.min(font.buyuk, Math.max(0, p.getY(i)))); }      // yuvarlak harflerin taşması kesilir: hepsi aynı iki çizgi arasında, tabanı düz
  ham.translate(-b.x0, 0, 0); ham.scale(s, s, 1); ham.translate(0, 0, -1);       // 1 mm duvarın içine gömülür
  const g = toCreasedNormals(yuzuDuzle(ham), 0.3); return golge(g, () => 1);
}
/* baskı aracı (araclar/baski_dosyasi.py) için: ürünün parçaları, ekrandakiyle aynı ölçü ve yerde */
export function baskiParca(model, ad, font) {
  const bilgi = harfBilgisi(font), P = plan(model, ad, font, bilgi), o = P.o, W = P.w;
  const g = model === 'kalemlik' ? kutu(-W / 2, -o.d / 2, W / 2, o.d / 2, o.h, P.bolme, o.et, o.kose, o.kose)
    : [...kutu(-W / 2, -o.d, W / 2, 0, o.h, 3, o.et, 1.2, o.kose), ...kutu(-W / 2, ORTAK - o.et, W / 2, o.onD, o.onH, 4, o.et, o.kose, 0)];
  return [...g.map(geo => ({ geo, renk: 'govde' })), ...P.harf.map(h => ({ geo: harfKalibi(model, bilgi(h.c), font).scale(P.kx, P.ky, 1).translate(h.x, P.taban, model === 'kalemlik' ? o.d / 2 : 0), renk: 'harf' }))];
}

/* ---------- filament malzemesi: katman izi, alttan yukarı renk değişimi, göz içi gölgesi ---------- */
function filament(kesit) {
  const u = { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uY: { value: 1e3 }, uSim: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.52, metalness: 0, side: THREE.DoubleSide, clippingPlanes: [kesit], clipShadows: true, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying float vAo;varying vec3 vYer;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vYer=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vAo;varying vec3 vYer;uniform vec3 uA,uB;uniform float uY,uSim;
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`)
      .replace('#include <color_fragment>', `
vec3 renk=mix(uB,uA,smoothstep(-.6,.6,vYer.y-uY));
diffuseColor.rgb=renk*mix(renk*.55+.12,vec3(1.),smoothstep(0.,1.,vAo));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
vec3 dn=inverseTransformDirection(normal,viewMatrix);float kat=vYer.y/.6;
float gor=(1.-smoothstep(.18,.5,fwidth(kat)))*(1.-smoothstep(.2,.7,abs(dn.y)));
normal=normalize(normal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*cos(kat*6.2831853)*.11*gor);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
if(uSim>0.){vec3 hc=floor(vYer/.62);float r=hh(hc);vec3 bk=normalize(cameraPosition-vYer);float pir=pow(max(0.,dot(bk,normalize(vec3(hh(hc+3.),hh(hc+7.),hh(hc+11.))-.5+dn*.9))),18.);totalEmissiveRadiance+=vec3(.95,.9,.82)*step(.9,r)*pir*uSim*.55;}`);
  };
  m.customProgramCacheKey = () => 'filament-1';
  return { m, u };
}

/* ---------- içindekiler: ürünün nasıl kullanıldığını gösterir ---------- */
function esyalar() {
  const M = (color, roughness = 0.6, metalness = 0, flatShading = false) => new THREE.MeshStandardMaterial({ color, roughness, metalness, flatShading });
  const ahsap = M('#dcb98a', 0.8), koyu = M('#2b2622', 0.5), pirinc = M('#d9b071', 0.36, 0.55), fildisi = M('#efe8dc', 0.7), kil = M('#ad5a3e', 0.65, 0, true), hardal = M('#d2a13c', 0.6, 0, true), petrol = M('#3f6468', 0.6, 0, true), siyah = M('#2b2622', 0.5, 0, true), kil2 = M('#a63f3a', 0.45), pudra = M('#d8a596', 0.8), pamuk = M('#f7f4ee', 0.95), celik = M('#b9bcc0', 0.32, 0.75), lacivert = M('#3f6468', 0.42), gul = M('#c98472', 0.5);
  const C = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0);
  const grup = (...p) => { const g = new THREE.Group(); for (const [geo, mat, y = 0] of p) { const x = new THREE.Mesh(geo, mat); x.position.y = y; x.castShadow = x.receiveShadow = true; g.add(x); } return g; };
  const kalem = (mat, L) => grup([C(3.7, 3.7, L - 20, 6), mat], [C(0.9, 3.5, 17, 18), ahsap, L - 20], [C(0.15, 0.9, 4, 10), mat === siyah ? koyu : mat, L - 3]);
  const tukenmez = L => grup([C(4.6, 4.6, L - 34), fildisi], [C(5, 5, 34), koyu, L - 34], [new THREE.BoxGeometry(2, 28, 2.4).translate(0, 14, 5.6), pirinc, L - 30]);
  const cetvel = L => grup([new THREE.BoxGeometry(26, L, 2.2).translate(0, L / 2, 0), ahsap],
    [mergeGeometries(Array.from({ length: Math.floor((L - 90) / 5) }, (_, i) => new THREE.BoxGeometry(i % 2 ? 4 : 8, 0.7, 0.2).translate(i % 2 ? -11 : -9, L - 6 - i * 5, 1.15))), koyu]);
  const kil_ = (r, h) => new THREE.LatheGeometry([[0, 0], [r * .55, 0], [r * .95, h * .38], [r, h * .6], [r * .72, h * .88], [0, h]].map(p => new THREE.Vector2(...p)).reduce((c, p) => (c.points.push(p), c), new THREE.SplineCurve()).getPoints(22).map(p => p.setX(Math.max(0, p.x))), 32);
  const firca = (L, r, h, mat) => grup([C(3, 1.7, L), koyu], [C(r * .56, 3, 22), pirinc, L], [kil_(r, h), mat, L + 21]);
  const fosforlu = (L, mat, kapak) => grup([C(6.6, 6.6, L - 44), mat], [C(7.4, 7.4, 40), kapak, L - 44], [C(5.8, 7.4, 4), kapak, L - 4], [new THREE.BoxGeometry(3, 30, 2.6).translate(0, 15, 8.2), kapak, L - 34]);
  const makas = mat => {                                   // uçları aşağıda, halkaları yukarıda durur; ağızların kesiştiği yer kutunun içinde kalır
    const g = grup([C(1.4, 4.6, 84, 4).scale(1, 1, .35), celik], [C(4.4, 4.4, 5).rotateX(Math.PI / 2).translate(0, 0, -2.5), celik, 84]);
    for (const s of [-1, 1]) {
      const n = Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2; return new THREE.Vector3(s * (12.5 + 9 * Math.cos(a) + 2.6 * Math.sin(a)), 136 + 15.5 * Math.sin(a), s * 1.2); });
      const sap = new THREE.CatmullRomCurve3([[-s * 2.5, 78], [s * .5, 94], [s * 4.5, 110], [s * 9.5, 121.5]].map(([x, y]) => new THREE.Vector3(x, y, s * 1.2)));
      for (const x of [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n, true), 64, 3.1, 12, true), new THREE.TubeGeometry(sap, 20, 3.3, 12)]) { const m = new THREE.Mesh(x, mat); m.castShadow = m.receiveShadow = true; g.add(m); }
    }
    for (const m of g.children) m.geometry.rotateY(-.35);
    return g;
  };
  const ruj = mat => grup([C(9, 9, 34), koyu], [C(7.6, 7.6, 12), pirinc, 34], [new THREE.CapsuleGeometry(6.2, 12, 8, 24).translate(0, 8, 0), mat, 44]);
  const oje = mat => grup([C(11.5, 11.5, 34), mat], [C(5.6, 6.6, 23), koyu, 35]);
  const pamuklar = () => grup(...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [C(17.5, 17.5, 4.6, 32), pamuk, i * 5]));
  // [eşya, alttaki yer, kenardaki yer] — yerler bölmenin içine oranla (-1…1)
  const kalemlik = [
    [[kalem(kil, 172), [-.4, .5], [-.85, -.7]], [kalem(hardal, 158), [.5, .3], [.8, -.85]], [kalem(petrol, 166), [.2, -.6], [.5, .75]], [tukenmez(146), [-.5, -.5], [-.7, .8]]],
    [[cetvel(178), [0, -.72], [.1, -.86], 1], [makas(lacivert), [.1, .3], [.3, .62]], [kalem(siyah, 160), [-.2, .5], [-.8, .75]]],
    [[tukenmez(150), [.4, -.3], [.8, .7]], [kalem(kil, 150), [-.3, .5], [-.8, -.6]], [kalem(siyah, 168), [.1, .1], [.3, -.8]]],
    [[fosforlu(134, pudra, gul), [-.2, .3], [-.6, -.6]], [kalem(hardal, 170), [.4, .4], [.85, -.5]]],
    [[kalem(petrol, 162), [-.3, -.3], [-.8, .5]], [tukenmez(144), [.4, .3], [.7, -.7]]],
  ];
  const organizer = [
    [[firca(108, 14, 36, pudra), [-.2, .4], [-.55, -.45]], [firca(112, 10, 32, koyu), [.3, .3], [.7, .1]], [firca(100, 8, 24, fildisi), [.3, -.5], [.35, -.85]]],
    [[firca(104, 9, 27, fildisi), [-.3, -.3], [-.7, .5]], [firca(118, 7, 20, koyu), [.4, .4], [.75, -.6]], [firca(110, 12, 34, pudra), [0, 0], [0, -.5]]],
    [[kalem(siyah, 142), [-.4, .3], [-.8, -.7]], [kalem(kil, 150), [0, -.4], [.1, .8]], [tukenmez(138), [.5, .2], [.8, -.6]]],
    [[ruj(kil2), [-.42, .3], [-.42, .3]], [ruj(pudra), [.46, -.3], [.46, -.3]]],
    [[pamuklar(), [0, 0], [0, 0]]],
    [[oje(kil2), [-.44, -.2], [-.44, -.2]], [oje(petrol), [.46, .3], [.46, .3]]],
    [[ruj(kil2), [.4, .35], [.4, .35]], [oje(pudra), [-.4, -.3], [-.4, -.3]]],
  ];
  const duz = l => { const h = l.flatMap((b, bolme) => b.map(([o, a, u, donuk], n) => ({ o, a, u, bolme, donuk, n, p: 0 }))); [...h].sort((x, y) => x.n - y.n || (x.bolme * 3) % 5 - (y.bolme * 3) % 5).forEach((e, i) => { e.sira = i; }); return h; };
  return { kalemlik: duz(kalemlik), organizer: duz(organizer) };
}

function yumusakGolge() {                                 // yere değen yumuşak gölge
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.shadowColor = '#000'; x.shadowBlur = 44; x.shadowOffsetX = 512; x.fillStyle = '#000'; x.fillRect(64 - 512, 64, 128, 128);
  return new THREE.CanvasTexture(c);
}

/* yapi: { model adı: veri => { w, h, derinlik, orta, dolu, parca: [{ geo, renk }], sus } } — harf-model.js'ten gelen ürünler */
export function sahneKur(tuval, font, { sakin = false, ilk, yapi = {}, aci = [-0.5, 0.42], pay = [0, 64] } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.94;                 // parlak renkler solmadan stok rengine en yakın değer
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), oda = new RoomEnvironment();
  scene.environment = pm.fromScene(oda, 0.04).texture; scene.environmentIntensity = 0.5; pm.dispose(); oda.dispose();
  const kamera = new THREE.PerspectiveCamera(26, 1, 40, 4000);
  const ana = new THREE.DirectionalLight('#fff6ea', 2.35); ana.position.set(-190, 330, 260); ana.castShadow = true;
  const uzun = Object.keys(yapi).length > 0; Object.assign(ana.shadow.camera, uzun ? { left: -260, right: 260, top: 330, bottom: -200, near: 20, far: 1000 } : { left: -210, right: 210, top: 240, bottom: -170, near: 60, far: 900 });
  const harita = tuval.clientWidth < 600 ? 1024 : 2048; ana.shadow.mapSize.set(harita, harita); ana.shadow.radius = 5; ana.shadow.normalBias = 0.7; ana.shadow.bias = -0.0004;
  const dolgu = new THREE.DirectionalLight('#dfe8f2', 0.55); dolgu.position.set(280, 120, 160);
  const arka = new THREE.DirectionalLight('#fff4e8', 0.95); arka.position.set(120, 160, -300);
  scene.add(ana, dolgu, arka);
  const yer = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.ShadowMaterial({ color: '#3a2616', opacity: Object.keys(yapi).length ? 0.1 : 0.2 }));
  yer.rotation.x = -Math.PI / 2; yer.receiveShadow = true; scene.add(yer);
  const temas = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: yumusakGolge(), color: '#2c1b0e', transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
  temas.rotation.x = -Math.PI / 2; temas.position.y = 0.2; scene.add(temas);

  const kesit = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const F = { govde: filament(kesit), harf: filament(kesit) };
  const bilgi = font && harfBilgisi(font), kalip = new Map(), govde = new THREE.Group(), isim = new THREE.Group(), icerik = new THREE.Group(), sus = new THREE.Group();
  scene.add(govde, isim, icerik, sus);
  const takim = font ? esyalar() : {}; for (const l of Object.values(takim)) for (const e of l) { e.o.visible = false; icerik.add(e.o); }

  let P = null, harfler = [], dolu = true, w = null, mesafe = 0, odak = 0, bas = null, golgeKirli = true, tut = null, hemen = false;               // hemen: fotoğraf çekilirken bütün hareketler bitmiş sayılır
  const renkAni = {}, olay = { cevrildi: null };
  let [yaw, pitch] = aci, vy = 0, vp = 0, hedefAci = null, salin = null;

  const kalipAl = (model, c) => {
    const k = model + c; if (kalip.has(k)) return kalip.get(k);
    const g = harfKalibi(model, bilgi(c), font);
    kalip.set(k, g); return g;
  };
  const onYuz = () => P.model === 'kalemlik' ? P.o.d / 2 : 0;                 // harflerin oturduğu yüzey
  const orta = () => P.orta ?? (P.model === 'kalemlik' ? 6 : (P.o.onD - P.o.d) / 2);

  function bolmeYeri(b) {                                                  // bölmenin merkezi ve iç yarı ölçüleri
    const o = P.o, W = w ?? P.w;
    if (P.model === 'kalemlik') { const ic = (W - o.et * (P.bolme + 1)) / P.bolme; return { x: -W / 2 + o.et + ic / 2 + b * (ic + o.et), z: 0, hx: ic / 2, hz: o.d / 2 - o.et, h: o.h }; }
    const on = b > 2, n = on ? 4 : 3, i = on ? b - 3 : b, ic = (W - o.et * (n + 1)) / n;
    return { x: -W / 2 + o.et + ic / 2 + i * (ic + o.et), z: on ? o.onD / 2 : -o.d / 2, hx: ic / 2, hz: (on ? o.onD : o.d) / 2 - o.et, h: on ? 200 : o.h };
  }
  const yukari = new THREE.Vector3(0, 1, 0), yon = new THREE.Vector3();
  const INIS = 1.05, YUKSEK = 250;                                         // sn, mm: iniş ekranın üst kenarının dışından başlar
  function esyaYerlestir(e) {
    const q = Math.min(1, e.p / .6), yuk = YUKSEK * (1 - q) ** 2 * (1 + 2 * q), y = Math.min(1, Math.max(0, (e.p - .46) / .54));
    const yasla = y < .6 ? (y / .6) ** 2 : 1 - .06 * Math.sin((y - .6) / .4 * Math.PI);                  // kenara değince hafifçe geri seker
    const b = bolmeYeri(e.bolme), pay = e.donuk ? 14 : 6, x = b.hx - pay, z = b.hz - 6;
    yon.set((e.u[0] - e.a[0]) * x * yasla, b.h, (e.u[1] - e.a[1]) * z * yasla).normalize();
    e.o.quaternion.setFromUnitVectors(yukari, yon);
    e.o.position.set(b.x + e.a[0] * x, TABAN + 1 + yuk, b.z + e.a[1] * z);
    const golgeli = yuk < 60; if (golgeli !== e.golgeli) { e.golgeli = golgeli; for (const m of e.o.children) m.castShadow = golgeli; }      // havadayken arkaya keskin gölge düşmesin
  }
  function govdeKur() {
    for (const c of govde.children) c.geometry.dispose(); govde.clear();
    const o = P.o, W = P.w, g = P.model === 'kalemlik' ? kutu(-W / 2, -o.d / 2, W / 2, o.d / 2, o.h, P.bolme, o.et, o.kose, o.kose)
      : [...kutu(-W / 2, -o.d, W / 2, 0, o.h, 3, o.et, 1.2, o.kose), ...kutu(-W / 2, ORTAK - o.et, W / 2, o.onD, o.onH, 4, o.et, o.kose, 0)];
    for (const x of g) { const m = new THREE.Mesh(x, F.govde.m); m.castShadow = m.receiveShadow = true; govde.add(m); }
  }
  /* yeni isim ya da model; harfler sırasına göre eşleşir, kalanlar yerinden kayar, yeniler duvardan dışarı çıkar */
  function kur(model, ad) {
    if (yapi[model]) return yapiKur(model, ad);
    const eski = P, yeniModel = !eski || eski.model !== model; P = plan(model, ad, font, bilgi);
    if (yeniModel) { sus.clear(); if (eski && yapi[eski.model]) { isim.clear(); w = null; } for (const h of harfler) isim.remove(h.m); harfler = []; for (const l of Object.values(takim)) for (const e of l) { e.p = 0; e.ac = false; e.o.visible = false; } }
    if (yeniModel || eski.w !== P.w) govdeKur();
    if (yeniModel || w === null) w = P.w;
    const kalan = harfler.filter(h => !h.git);
    P.harf.forEach((h, i) => {
      let v = kalan[i];
      if (!v || v.c !== h.c) {
        if (v) v.git = true;
        const m = new THREE.Mesh(kalipAl(model, h.c), F.harf.m); m.castShadow = m.receiveShadow = true; isim.add(m);
        v = { c: h.c, m, x: h.x, y: P.taban, kx: P.kx, ky: P.ky, z: yeniModel ? 1 : 0.02 }; harfler.push(v);
      }
      v.hx = h.x; v.sira = i;
    });
    kalan.slice(P.harf.length).forEach(h => { h.git = true; });
    harfler = [...harfler.filter(h => !h.git).sort((a, b) => a.sira - b.sira), ...harfler.filter(h => h.git)];
    if (yeniModel) bas = sakin ? null : { t: 0, sure: eski ? 0.9 : 1.15 };
    golgeKirli = true; uyan(); return P;
  }
  /* tek parça hesaplanan ürünler: harf değişince yeniden basılır, isim ya da bilgi değişince yerinde yenilenir */
  function yapiKur(model, veri) {
    const eski = P, y = yapi[model](veri); P = { model, ...y }; const yeni = !eski || eski.model !== model || eski.anahtar !== P.anahtar;
    if (eski && !yapi[eski.model]) { harfler = []; w = null; govde.scale.x = 1; for (const l of Object.values(takim)) for (const e of l) { e.p = 0; e.ac = false; e.o.visible = false; } }
    for (const g of [govde, isim]) { for (const c of g.children) c.geometry.dispose(); g.clear(); }
    for (const p of P.parca) { const m = new THREE.Mesh(p.geo, F[p.renk].m); m.castShadow = m.receiveShadow = true; (p.renk === 'govde' ? govde : isim).add(m); }
    sus.traverse(o => o.geometry?.dispose()); sus.clear(); if (P.sus) sus.add(P.sus);
    if (yeni) bas = sakin ? null : { t: 0, sure: eski ? 1 : 1.6 };
    golgeKirli = true; uyan(); return P;
  }
  function renk(parca, r) {
    const { u, m } = F[parca], ham = new THREE.Color(r.hex), ipek = r.id.startsWith('silk');
    m.metalness = ipek ? 0.16 : 0; m.roughness = ipek ? 0.36 : 0.52; u.uSim.value = r.id.includes('glitter') ? 1 : 0;
    if (!u.uB.dolu || sakin) { u.uA.value.copy(ham); u.uB.value.copy(ham); u.uB.dolu = true; u.uY.value = 1e3; }
    else { u.uA.value.copy(u.uB.value); u.uB.value.copy(ham); u.uY.value = 0; renkAni[parca] = 0; }
    uyan();
  }

  /* ---------- kare döngüsü: yalnızca bir şey değişirken çizer ---------- */
  let hazirlik = false, ts = 0, donuyor = 0, gorunur = true, gen = 1, yuk = 1, alt = 0, ust = 0;                      // alt: Dolu/Boş düğmesine ayrılan pay
  const yakin = (a, b, k, e) => Math.abs(b - a) < e ? b : a + (b - a) * k;
  function uyan() { if (!donuyor && gorunur && !hazirlik) { ts = performance.now(); donuyor = requestAnimationFrame(kare); } }
  function kare(t) {
    donuyor = 0; const dt = Math.max(0, Math.min(0.05, (t - ts) / 1000)); ts = t;
    if (!P) return;
    let is = false; const hiz = v => sakin || hemen ? 1 : 1 - Math.exp(-dt * v), k = hiz(13);
    const iz = (a, b, e = 0.01, kk = k) => { const y = yakin(a, b, kk, e); if (y !== b) is = true; return y; };
    if (w !== null) { const w0 = w; w = iz(w, P.w, 0.05); govde.scale.x = w / P.w; if (w !== w0) golgeKirli = true; }
    const zy = P.o ? onYuz() : 0;
    for (const h of [...harfler]) {
      const z = iz(h.z, h.git ? 0 : 1, 0.004, hiz(h.git ? 20 : 11));
      if (z !== h.z || h.x !== h.hx || h.kx !== P.kx || h.ky !== P.ky || h.y !== P.taban) golgeKirli = true; h.z = z;
      if (h.git && z <= 0.004) { isim.remove(h.m); harfler.splice(harfler.indexOf(h), 1); golgeKirli = true; continue; }
      h.x = iz(h.x, h.hx, 0.02); h.y = iz(h.y, P.taban, 0.02); h.kx = iz(h.kx, P.kx, 0.0005); h.ky = iz(h.ky, P.ky, 0.0005);
      h.m.position.set(h.x, h.y, zy); h.m.scale.set(h.kx, h.ky, Math.max(0.01, z));
    }
    let basH = 1e4;
    if (bas) { bas.t = Math.min(1, bas.t + dt / bas.sure); const e = bas.t; basH = (P.h + 3) * (e < .5 ? 2 * e * e : 1 - (2 - 2 * e) ** 2 / 2); golgeKirli = true; if (bas.t >= 1) { bas = null; basH = 1e4; } is = true; }
    kesit.constant = basH;
    for (const p of Object.keys(renkAni)) { const a = renkAni[p] = Math.min(1, renkAni[p] + dt / 0.6); F[p].u.uY.value = (1 - (1 - a) ** 3) * (P.h + 6) - 2; if (a >= 1) { delete renkAni[p]; F[p].u.uA.value.copy(F[p].u.uB.value); } is = true; }
    const basiyor = bas && bas.t < 0.75;
    { const v = dolu && !basiyor; if (v !== sus.visible) { sus.visible = v; golgeKirli = true; } }
    (takim[P.model] || []).forEach(e => {
      const ic = dolu && !basiyor && e.bolme < P.bolme, once = e.p;
      if (ic && !e.ac) e.gec = e.p > 0 ? 0 : e.sira * 0.06; e.ac = ic;
      if (sakin || hemen) e.p = ic ? 1 : 0;
      else if (ic && e.gec > 0) { e.gec -= dt; is = true; }
      else if (e.p !== (ic ? 1 : 0)) { e.p = ic ? Math.min(1, e.p + dt / INIS) : Math.max(0, e.p - dt / INIS * 2.2); is = true; }
      const g = e.p > 0; if (g !== e.o.visible || once !== e.p) golgeKirli = true;
      e.o.visible = g; if (g) esyaYerlestir(e);
    });
    // kamera
    if (salin) { salin.t += dt; const s = salin.t / 2.4; if (s >= 1) { yaw = salin.y0; salin = null; } else { yaw = salin.y0 + Math.sin(s * Math.PI * 2) * 0.34 * (1 - s * 0.3); is = true; } }
    if (hedefAci) { yaw = iz(yaw, hedefAci[0], 0.002, hiz(7)); pitch = iz(pitch, hedefAci[1], 0.002, hiz(7)); if (yaw === hedefAci[0] && pitch === hedefAci[1]) hedefAci = null; }
    else if (!tut && (vy || vp)) { yaw += vy * dt; pitch += vp * dt; const s = Math.exp(-dt * 6); vy *= s; vp *= s; if (Math.abs(vy) + Math.abs(vp) < 0.02) vy = vp = 0; else is = true; }
    pitch = Math.min(1.35, Math.max(0.04, pitch));
    const boy = dolu ? P.dolu : P.h, tan = Math.tan(kamera.fov * Math.PI / 360), dolgun = (yuk - alt - ust) / yuk, en = Math.hypot(P.w, P.derinlik) / 2 * 0.97;
    const hm = Math.max(en / (tan * gen / yuk), (boy * 0.55 + P.derinlik * 0.24) / (tan * dolgun)) * 1.1 + P.derinlik / 2;
    mesafe = mesafe ? iz(mesafe, hm, 0.3, hiz(6)) : hm; odak = odak ? iz(odak, boy * 0.45, 0.1, hiz(6)) : boy * 0.45;
    const c = Math.cos(pitch); kamera.position.set(Math.sin(yaw) * c * mesafe, odak + Math.sin(pitch) * mesafe, orta() + Math.cos(yaw) * c * mesafe); kamera.lookAt(0, odak, orta());
    temas.scale.set((P.w + 10) * 2, (P.derinlik + 8) * 2, 1); temas.position.z = orta(); temas.material.opacity = 0.5 * (bas ? bas.t : 1);
    if (golgeKirli) { renderer.shadowMap.needsUpdate = true; golgeKirli = false; }
    renderer.render(scene, kamera);
    if (is || tut) donuyor = requestAnimationFrame(kare);
  }

  /* ---------- çevirme ---------- */
  const kose = new THREE.Vector3();
  const ustunde = (cx, cy) => {                           // parmak ürünün üstünde mi (dışındaysa sayfa kayar)
    if (!P) return false; const r = tuval.getBoundingClientRect(), k = [1e9, 1e9, -1e9, -1e9], boy = dolu ? P.dolu * .9 : P.h;
    for (const x of [-P.w / 2, P.w / 2]) for (const y of [0, boy]) for (const z of [orta() - P.derinlik / 2, orta() + P.derinlik / 2]) {
      kose.set(x, y, z).project(kamera); const X = r.left + (kose.x + 1) / 2 * r.width, Y = r.top + (1 - kose.y) / 2 * r.height;
      k[0] = Math.min(k[0], X); k[1] = Math.min(k[1], Y); k[2] = Math.max(k[2], X); k[3] = Math.max(k[3], Y);
    }
    return cx > k[0] && cx < k[2] && cy > k[1] && cy < k[3];
  };
  const cevrildi = () => { if (olay.cevrildi) { olay.cevrildi(); olay.cevrildi = null; } };
  tuval.style.touchAction = 'pan-y';
  tuval.addEventListener('touchstart', e => { if (e.cancelable && e.touches.length === 1 && ustunde(e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); }, { passive: false });
  tuval.addEventListener('pointerdown', e => {
    if (tut || e.button) return; tuval.setPointerCapture(e.pointerId); hedefAci = salin = null; vy = vp = 0;
    tut = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, dik: e.pointerType === 'mouse' || ustunde(e.clientX, e.clientY), yol: 0 }; uyan();
  });
  tuval.addEventListener('pointermove', e => {
    if (!tut || e.pointerId !== tut.id) return; const dx = e.clientX - tut.x, dy = tut.dik ? e.clientY - tut.y : 0, s = Math.max(0.004, (e.timeStamp - tut.t) / 1000);
    yaw -= dx * 0.0085; pitch += dy * 0.006; vy = vy * .5 - dx * 0.0085 / s * .5; vp = vp * .5 + dy * 0.006 / s * .5;
    tut.yol += Math.hypot(dx, dy); tut.x = e.clientX; tut.y = e.clientY; tut.t = e.timeStamp;
    if (tut.yol > 24) cevrildi();
  });
  const birak = e => { if (!tut || e.pointerId !== tut.id) return; if (e.timeStamp - tut.t > 80 || sakin) vy = vp = 0; vy = Math.max(-6, Math.min(6, vy)); vp = Math.max(-4, Math.min(4, vp)); tut = null; uyan(); };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  tuval.addEventListener('keydown', e => {
    const a = { ArrowLeft: [-.26, 0], ArrowRight: [.26, 0], ArrowUp: [0, .16], ArrowDown: [0, -.16] }[e.key]; if (!a) return;
    e.preventDefault(); salin = hedefAci = null; yaw += a[0]; pitch += a[1]; vy = vp = 0; cevrildi(); uyan();
  });

  function boyut() {
    const r = tuval.parentElement.getBoundingClientRect(); if (!r.width || !r.height) return; gen = r.width; yuk = r.height;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(gen, yuk, false); [ust, alt] = yuk < 240 ? [0, 0] : pay; kamera.aspect = gen / yuk; kamera.setViewOffset(gen, yuk, 0, (alt - ust) / 2, gen, yuk); mesafe = 0;
    if (P && gorunur && !hazirlik) { cancelAnimationFrame(donuyor); donuyor = 0; ts = performance.now(); kare(ts); }        // boyut değişince boş kare görünmesin
  }
  new ResizeObserver(boyut).observe(tuval.parentElement);
  new IntersectionObserver(e => { gorunur = e.at(-1).isIntersecting; if (gorunur) uyan(); else { cancelAnimationFrame(donuyor); donuyor = 0; } }, { rootMargin: '80px' }).observe(tuval);
  tuval.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(donuyor); donuyor = 0; });
  tuval.addEventListener('webglcontextrestored', () => { golgeKirli = true; uyan(); });
  /* Ağır işler (harf kalıpları, ekran kartının malzemeleri derlemesi, ilk gölge) parça parça ve hareket başlamadan yapılır;
     yoksa kutu yükselirken ve kalemler ilk belirdiğinde görüntü takılır. */
  const ara = () => new Promise(r => setTimeout(r));
  async function ac() {
    hazirlik = true;
    try {
      renk('govde', ilk.govde); renk('harf', ilk.harf); boyut();
      if (bilgi && !yapi[ilk.model]) for (const c of new Set(ilk.ad)) if (bilgi(c)) { await ara(); kalipAl(ilk.model, c); }
      await ara(); kur(ilk.model, ilk.ad); await ara();
      const l = (takim[ilk.model] || []).filter(e => e.bolme < P.bolme); for (const e of l) { e.p = 1; esyaYerlestir(e); e.o.visible = true; }
      kesit.constant = 1e4; for (const h of harfler) h.m.position.set(h.x, h.y, onYuz());
      kamera.position.set(-300, 300, 600); kamera.lookAt(0, 60, 0);
      await Promise.race([renderer.compileAsync(scene, kamera), new Promise(r => setTimeout(r, 2500))]); await ara();
      renderer.shadowMap.needsUpdate = true; renderer.render(scene, kamera); renderer.clear();
      for (const e of l) { e.p = 0; e.o.visible = false; }
      golgeKirli = true; await new Promise(r => { requestAnimationFrame(() => r()); setTimeout(r, 120); });
    } finally { hazirlik = false; }
    if (gorunur) { ts = performance.now(); kare(ts); }
  }
  const hazir = ilk ? ac() : Promise.resolve();
  return {
    hazir, kur, renk, olay,
    icindekiler(v) { dolu = v; uyan(); },
    don(y, p) { salin = null; vy = vp = 0; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); hedefAci = [y, p]; uyan(); },
    /* siparişe eklenen ürün fotoğrafı: içi boş, karşıdan hafif yandan; ekrandaki açı ve boyut değişmez */
    foto(w0 = 1200, h0 = 900) {
      if (!P) return Promise.reject(new Error('model yok'));
      const eski = [yaw, pitch, dolu, salin, hedefAci, gen, yuk, alt, ust]; cancelAnimationFrame(donuyor); donuyor = 0; const yerler = (takim[P.model] || []).map(e => [e, e.p, e.ac]);
      hemen = true; bas = null; dolu = false; salin = hedefAci = null; vy = vp = 0; for (const p of Object.keys(renkAni)) renkAni[p] = 1;
      [yaw, pitch] = aci; gen = w0; yuk = h0; alt = ust = 0; mesafe = odak = 0;
      renderer.setPixelRatio(1); renderer.setSize(w0, h0, false); kamera.aspect = w0 / h0; kamera.clearViewOffset(); ts = performance.now(); kare(ts); cancelAnimationFrame(donuyor); donuyor = 0;
      const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w0; cv.height = h0; c.fillStyle = '#e9e4dc'; c.fillRect(0, 0, w0, h0); c.drawImage(tuval, 0, 0, w0, h0);
      hemen = false; for (const [e, p, ac] of yerler) { e.p = p; e.ac = ac; } [yaw, pitch, dolu, salin, hedefAci, gen, yuk, alt, ust] = eski; mesafe = odak = 0; boyut(); uyan();
      return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('görsel')), 'image/jpeg', 0.88));
    },
    tanit() { if (!sakin && !tut && !hedefAci) { salin = { t: 0, y0: yaw }; uyan(); } },
  };
}
