/* BG Studio 3D — kabartma harflerin ön ve arka yüzünü yeniden örer.
   ExtrudeGeometry yüzü pah verilmeden önceki kenara göre üçgenler; köşeler içeri çekilince ince üçgenler kendi üstüne katlanır,
   yüzeyde çatlak gibi çizgi görünür. Burada yüz, pahtan sonraki gerçek kenarına göre yeniden üçgenlenir. Pahtan küçük yuvarlakta kenar ilmek atar;
   ilmeğin noktaları kesiştiği köşede toplanır. Aynı noktayı kullanan pah üçgenleri de birlikte taşındığı için gövde kapalı kalır.
   Stüdyo bu dosyayı derlerken modellerin içine gömer (studyo_derle.py). */
import * as THREE from 'three';

const alan = (a, b, c) => ((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;
const cevre = l => l.reduce((t, a, i) => { const b = l[(i + 1) % l.length]; return t + a.x * b.y - b.x * a.y; }, 0) / 2;
function icinde(p, l) { let v = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < (l[j].x - l[i].x) * (p.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) v = !v; return v; }
/* üçgenlerin ortak olmayan kenarları: a * KN + b → kaç kez */
const KN = 1 << 22;
function kenarlar(ucgen) {
  const k = new Map(); for (const t of ucgen) for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3]; if (a === b) continue; const s = a * KN + b, z = b * KN + a, m = k.get(z); if (m) { m > 1 ? k.set(z, m - 1) : k.delete(z); } else k.set(s, (k.get(s) || 0) + 1); }
  return k;
}
const katlanan = (l, nokta) => { let t = 0; for (const u of l) t += Math.max(0, -alan(nokta[u[0]], nokta[u[1]], nokta[u[2]])); return t; };                  // ters dönen alan, mm²
/* yüzün kenar halkaları: nokta numaraları, dış kenar saatin tersine, delik saat yönünde */
function halkalar(ucgen) {
  const sonra = new Map(), l = []; for (const [s, n] of kenarlar(ucgen)) { if (n > 1) return null; const a = Math.floor(s / KN), b = s % KN; sonra.has(a) ? sonra.get(a).push(b) : sonra.set(a, [b]); }
  for (const [bas, c] of sonra) while (c.length) { const h = [bas]; let i = c.pop(); while (i !== bas) { h.push(i); const d = sonra.get(i); if (!d?.length) return null; i = d.pop(); } if (h.length > 2) l.push(h); }
  return l;
}
/* ana şekle ters dönen ilmekleri kapatır: noktaları yerinde taşır */
function ilmekTopla(h, nokta) {
  const n = h.length, yon = Math.sign(cevre(h.map(i => nokta[i])));
  for (let tur = 0; tur < 6; tur++) {
    let var_ = false;
    for (let i = 0; i < n; i++) {
      const a = nokta[h[i]], b = nokta[h[(i + 1) % n]]; let yol = 0;
      for (let k = 2; k < Math.min(240, n - 2); k++) {
        const c = nokta[h[(i + k) % n]], d = nokta[h[(i + k + 1) % n]], e = nokta[h[(i + k - 1) % n]]; yol += Math.hypot(c.x - e.x, c.y - e.y); if (yol > 20) break;
        const p = alan(a, b, c), q = alan(a, b, d), r = alan(c, d, a), s = alan(c, d, b); if (!(p * q < 0 && r * s < 0)) continue;
        const o = r / (r - s), x = a.x + (b.x - a.x) * o, y = a.y + (b.y - a.y) * o, ic = [{ x, y }]; for (let m = 1; m <= k; m++) ic.push(nokta[h[(i + m) % n]]);
        if (yol > 6 && cevre(ic) * yon >= 0) continue;
        for (let m = 1; m <= k; m++) { const v = nokta[h[(i + m) % n]]; v.x = x; v.y = y; } var_ = true; break;
      }
    }
    if (!var_) return;
  }
}
/* ucgen: nokta numarası üçlüleri. Katlanma yoksa ya da azaltılamıyorsa null; varsa yeni üçgenler (noktalar taşınmış olabilir). */
function yenidenOr(ucgen, nokta) {
  const ters = l => katlanan(l, nokta), once = ters(ucgen); if (once < 1e-3) return null;
  const eski = new Map(ucgen.flat().map(i => [i, { ...nokta[i] }])), vaz = () => { eski.forEach((v, i) => Object.assign(nokta[i], v)); return null; };
  let halka = halkalar(ucgen); if (!halka) return null; for (const h of halka) ilmekTopla(h, nokta);
  const ayni = (a, b) => Math.hypot(nokta[a].x - nokta[b].x, nokta[a].y - nokta[b].y) < 1e-6; halka = halka.map(h => h.filter((a, i) => !ayni(a, h[(i + 1) % h.length]))).filter(h => h.length > 2);
  const yer = h => h.map(i => nokta[i]), dis = halka.filter(h => cevre(yer(h)) > 0).map(h => ({ h, a: cevre(yer(h)), delik: [] }));
  for (const h of halka) if (cevre(yer(h)) <= 0) { const u = dis.filter(d => icinde(nokta[h[0]], yer(d.h))).sort((a, b) => a.a - b.a)[0]; if (!u) return vaz(); u.delik.push(h); }
  let n = 7; const oyna = g => { n = (n * 16807) % 2147483647; return (n / 2147483647 - 0.5) * g; }, son = [];
  for (const d of dis) {
    let iyi = null, kusur = Infinity; const no = [d.h, ...d.delik].flat(), esas = new Set(); for (const h of [d.h, ...d.delik]) h.forEach((a, i) => esas.add(a * KN + h[(i + 1) % h.length]));
    for (let dene = 0; dene < 10 && kusur > 0.02; dene++) {                             // aynı doğrudaki noktalar atlanmasın: hesapta kıl payı oynatılır
      const v = h => h.map(i => new THREE.Vector2(nokta[i].x + oyna(dene * 0.002), nokta[i].y + oyna(dene * 0.002)));
      let f = THREE.ShapeUtils.triangulateShape(v(d.h), d.delik.map(v)).map(t => t.map(i => no[i]));
      if (f.reduce((t, u) => t + alan(nokta[u[0]], nokta[u[1]], nokta[u[2]]), 0) < 0) f = f.map(([a, b, c]) => [a, c, b]);
      const k = kenarlar(f); if (k.size === esas.size && [...k].every(([s, c]) => c === 1 && esas.has(s))) { const t = ters(f); if (t < kusur) { kusur = t; iyi = f; } }
    }
    if (!iyi) return vaz(); son.push(...iyi);
  }
  return ters(son) < once ? son : vaz();
}
/* geo: indekssiz ExtrudeGeometry, z ekseni kalınlık. Düzeltilmiş geometriyi döner. */
export function yuzuDuzle(geo) {
  const p = geo.attributes.position.array.slice(), T = p.length / 9; let a = Infinity, u = -Infinity; for (let i = 2; i < p.length; i += 3) { a = Math.min(a, p[i]); u = Math.max(u, p[i]); }
  const yeni = [], atla = new Uint8Array(T), p0 = geo.attributes.position.array, yanBas = (geo.groups[0]?.count ?? 0) / 3;
  for (const [z, yon] of [[a, -1], [u, 1]]) {
    const no = new Map(), nokta = [], yerler = [], ucgen = [], sira = [], num = i => { const s = Math.round(p[i] * 1e3) * 1e7 + Math.round(p[i + 1] * 1e3); if (!no.has(s)) { no.set(s, nokta.length); nokta.push({ x: p[i], y: p[i + 1] }); yerler.push([]); } return no.get(s); };
    for (let t = 0; t < T; t++) { const q = [0, 3, 6].map(k => t * 9 + k).filter(i => Math.abs(p[i + 2] - z) < 1e-3), v = q.map(num); q.forEach((i, j) => yerler[v[j]].push(i)); if (q.length === 3) { ucgen.push(yon > 0 ? v : [v[0], v[2], v[1]]); sira.push(t); } }
    /* yüz noktasının pah başlamadan önceki yeri: yan duvar dörtgenleri a,b,d + b,c,d sırasında; a-d ve b-c aynı kenar noktasının iki katıdır */
    const es = new Map(); for (let t = yanBas; t + 1 < T; t += 2) for (const [x, y] of [[0, 6], [9, 12]]) { const i = t * 9 + x, j = t * 9 + y, a = Math.abs(p[i + 2] - z) < 1e-3, b = Math.abs(p[j + 2] - z) < 1e-3; if (a !== b) es.set(num(a ? i : j), a ? j : i); }
    const ilk = p0, disi = i => { const j = es.get(i); return j === undefined ? nokta[i] : { x: ilk[j], y: ilk[j + 1] }; };
    const kok = nokta.map((_, i) => i), bul = i => { while (kok[i] !== i) i = kok[i] = kok[kok[i]]; return i; }, grup = new Map(), son = []; let oldu = false;      // birbirine değmeyen şekiller ayrı ele alınır
    for (const v of ucgen) { kok[bul(v[1])] = bul(v[0]); kok[bul(v[2])] = bul(v[0]); }
    for (const v of ucgen) { const g = bul(v[0]); grup.has(g) ? grup.get(g).push(v) : grup.set(g, [v]); }
    for (const l of grup.values()) {
      if (katlanan(l, nokta) < 1e-3) { son.push(...l); continue; }
      const uc = [...new Set(l.flat())].map(i => [i, { ...nokta[i] }, disi(i)]); let en = null;
      for (const f of [0, 0.35, 0.6, 0.8, 0.95]) {                                       // pah sığmayan ince şekilde pah sığana kadar küçülür
        for (const [i, v, d] of uc) { nokta[i].x = v.x + (d.x - v.x) * f; nokta[i].y = v.y + (d.y - v.y) * f; }
        const y = yenidenOr(l, nokta) || l, k = katlanan(y, nokta); if (!en || k < en.k - 1e-3) en = { k, y, n: uc.map(([i]) => ({ ...nokta[i] })) }; if (k < 0.02) break;
      }
      uc.forEach(([i], j) => Object.assign(nokta[i], en.n[j])); oldu = true; son.push(...en.y);
    }
    if (!oldu) continue;
    yerler.forEach((l, j) => l.forEach(i => { p[i] = nokta[j].x; p[i + 1] = nokta[j].y; })); for (const t of sira) atla[t] = 1;
    for (const t of son) for (const j of yon > 0 ? t : [t[0], t[2], t[1]]) yeni.push(nokta[j].x, nokta[j].y, z);
  }
  if (!yeni.length) return geo;
  const es = (i, j) => p[i] === p[j] && p[i + 1] === p[j + 1] && p[i + 2] === p[j + 2];
  for (let t = 0, i = 0; t < T; t++, i += 9) if (!atla[t] && !es(i, i + 3) && !es(i + 3, i + 6) && !es(i, i + 6)) for (let k = i; k < i + 9; k++) yeni.push(p[k]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(yeni, 3)); g.computeVertexNormals(); return g;
}
