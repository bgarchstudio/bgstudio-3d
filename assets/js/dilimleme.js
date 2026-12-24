/* BG Studio 3D — tarayıcıda dilimleme simülasyonu (v3.3.128)
   Bambu Lab A2L, 0,4 mm uç, "0.20mm Standard" ayarları. Model katman katman kesilir; duvar, dolgu, üst/alt kat, köprü ve
   çıkıntı yolları çıkarılır, hareketler yazıcının ivme ve sıçrama sınırlarıyla tek tek zamanlanır. */
'use strict';
importScripts('clipper.js');
// Bambu Studio'nun süre hesabındaki hareket modeli: yamuk hız profili + eksen sıçrama (jerk) sınırı
class Plan {
  constructor(m){ this.m=m; this.n=0; const N=this.N=1<<16; for(const k of ['d','v','a','en','sf','mx','t','k']) this[k]=new Float64Array(N); this.px=this.py=this.pz=this.pe=0; this.pv=0; this.total=0; this.by={}; }
  // dx,dy,dz,de: yer değiştirme; v: istenen hız; a: ivme; k: tür
  no(k){ this.ad??=[]; let i=this.ad.indexOf(k); if(i<0) i=this.ad.push(k)-1; return i; }
  add(dx,dy,dz,de,v,a,k){
    const m=this.m; let d=Math.hypot(dx,dy,dz); const eo=d<1e-9; if(eo){ d=Math.abs(de); if(d<1e-9) return; }
    let ax=dx/d*v, ay=dy/d*v, az=dz/d*v, ae=de/d*v, f=1; const lim=(x,M)=>{ x=Math.abs(x); if(x>M) f=Math.min(f,M/x); };
    lim(ax,m.vx);lim(ay,m.vx);lim(az,m.vz);lim(ae,m.ve); v*=f; ax*=f;ay*=f;az*=f;ae*=f;
    const al=(x,M)=>{ x=Math.abs(x/d)*a; if(x>M) a*=M/x; }; al(dx,m.ax);al(dy,m.ax);al(dz,m.az);al(de,m.ae);
    let safe=v; const s=(x,J)=>{ if(Math.abs(x)>J) safe=Math.min(safe,J); }; s(ax,m.jx);s(ay,m.jx);s(az,m.jz);s(ae,m.je);
    const i=this.n; let en=safe;
    if(i>0&&this.pv>1e-9){
      const larger=this.pv>v, r=larger?v/this.pv:this.pv/v; let vj=larger?v:this.pv, vf=1, li=false;
      const jk=(o,c,J)=>{ if(larger) o*=r; if(li){ o*=vf; c*=vf; } const j=o>c?((c>0||o<0)?o-c:Math.max(o,-c)):((c<0||o>0)?c-o:Math.max(-o,c)); if(j>J){ vf*=J/j; li=true; } };
      jk(this.px,ax,m.jx);jk(this.py,ay,m.jx);jk(this.pz,az,m.jz);jk(this.pe,ae,m.je);
      if(li) vj*=vf; const th=vj*0.99; if(this.sf[i-1]>th&&safe>th) vj=safe; en=vj;
    }
    this.d[i]=d;this.v[i]=v;this.a[i]=a;this.sf[i]=safe;this.mx[i]=en;this.en[i]=Math.min(en,Math.sqrt(safe*safe+2*a*d));this.k[i]=this.no(k);
    this.px=ax;this.py=ay;this.pz=az;this.pe=ae;this.pv=v; this.n++; if(this.n===this.N) this.flush();
  }
  flush(){                                   // geri ve ileri geçiş, sonra süreler
    const {d,v,a,en,sf,mx,n,by}=this; if(!n) return 0; let sum=0;
    let nx=sf[n-1]; for(let i=n-1;i>=0;i--){ const e=Math.sqrt(nx*nx+2*a[i]*d[i]); en[i]=Math.min(mx[i],e); nx=en[i]; }
    for(let i=0;i<n-1;i++){ const e=Math.sqrt(en[i]*en[i]+2*a[i]*d[i]); if(en[i+1]>e) en[i+1]=e; }
    for(let i=0;i<n;i++){ const v0=en[i], v1=i<n-1?en[i+1]:sf[i], V=v[i], A=a[i]; let t; const da=(V*V-v0*v0)/(2*A), dd=(V*V-v1*v1)/(2*A);
      if(da+dd<=d[i]) t=(V-v0)/A+(V-v1)/A+(d[i]-da-dd)/V; else { const p=Math.sqrt(Math.max(v0*v0,v1*v1,(2*A*d[i]+v0*v0+v1*v1)/2)); t=(p-v0)/A+(p-v1)/A; }
      sum+=t; { const k=this.ad[this.k[i]]; by[k]=(by[k]||0)+t; } }
    this.total+=sum; this.n=0; this.pv=0; return sum;
  }
}
const A2L={vx:500,vz:30,ve:30,ax:12000,az:1500,ae:5000,jx:9,jz:3,je:3};

const H = 0.2, Q = 1000, LOOPS = 2, TOP = 5, BOT = 3;
const mm2 = (w, h = H) => h * (w - h * (1 - Math.PI / 4)), sp = w => w - H * (1 - Math.PI / 4);
const WO = 0.42, WI = 0.45, SO = sp(WO), SI = sp(WI), D01 = (SO + SI) / 2;
const MALZEME = { PLA: { akis: 12, katman: 8, yog: 1.24, oran: 0.98 }, PETG: { akis: 8, katman: 12, yog: 1.27, oran: 0.95 } };
const AYAR = 1.02;                                       // 51 parçada Bambu Studio'ya göre ortalama eksik kalan pay
const HAZIRLIK = 413;                                     // başlangıç: ısıtma, tabla ölçümü, filament yükleme

function hazirla(pos, C) {                         // üçgen çorbası -> birleşik köşeler, taban z=0
  const n = pos.length / 3, M = new Map(), id = new Int32Array(n), V = [];
  let zmin = Infinity, zmax = -Infinity, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2]; if (z < zmin) zmin = z; if (z > zmax) zmax = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  for (let i = 0; i < n; i++) {
    const x = Math.round((pos[i * 3] - x0) * 1e4), y = Math.round((pos[i * 3 + 1] - y0) * 1e4), z = Math.round((pos[i * 3 + 2] - zmin) * 1e4);
    const k = (x * 4194301 + y) * 4194301 % 9007199254740881 + z * 7; let a = M.get(k);
    while (a !== undefined && (V[a * 3] !== x || V[a * 3 + 1] !== y || V[a * 3 + 2] !== z)) a = V.next?.get(a);
    if (a === undefined) { a = V.length / 3; V.push(x, y, z); if (M.has(k)) (V.next ||= new Map()).set(a, M.get(k)); M.set(k, a); }
    id[i] = a;
  }
  const T = []; for (let i = 0; i < n; i += 3) if (id[i] !== id[i + 1] && id[i + 1] !== id[i + 2] && id[i] !== id[i + 2]) T.push(id[i], id[i + 1], id[i + 2]);
  const v = Float64Array.from(V, x => x / 1e4), t = Int32Array.from(T), nt = t.length / 3, kat = Math.max(1, Math.round((zmax - zmin) / H));
  const BIN = 8, nb = Math.ceil(kat / BIN) + 1, say = new Int32Array(nb + 1), yuz = { ust: new Float64Array(kat + 2), alt: new Float64Array(kat + 2) };
  let ask = 0, askV = 0;                                // mm2, mm3
  const ara = i => { const a = v[t[i] * 3 + 2], b = v[t[i + 1] * 3 + 2], c = v[t[i + 2] * 3 + 2]; return [Math.min(a, b, c), Math.max(a, b, c)]; };
  const bn = z => Math.max(0, Math.min(nb - 1, Math.floor(z / H / BIN)));
  for (let i = 0; i < nt * 3; i += 3) {
    const [a, b] = ara(i); for (let k = bn(a); k <= bn(b); k++) say[k + 1]++;
    if (b > 0.3) { const p = t[i] * 3, q = t[i + 1] * 3, r = t[i + 2] * 3, ux = v[q] - v[p], uy = v[q + 1] - v[p + 1], uz = v[q + 2] - v[p + 2], wx = v[r] - v[p], wy = v[r + 1] - v[p + 1], wz = v[r + 2] - v[p + 2], nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; if (nz < 0 && -nz > 0.866 * Math.hypot(nx, ny, nz)) { ask -= nz / 2; askV -= nz / 2 * (v[p + 2] + v[q + 2] + v[r + 2]) / 3; } }
    if (b - a < 0.02) { const p = t[i] * 3, q = t[i + 1] * 3, r = t[i + 2] * 3, al = ((v[q] - v[p]) * (v[r + 1] - v[p + 1]) - (v[q + 1] - v[p + 1]) * (v[r] - v[p])) / 2, k = Math.min(kat + 1, Math.round(a / H)); if (al > 0) yuz.ust[k] += al; else yuz.alt[k] -= al; }
  }
  for (let k = 0; k < nb; k++) say[k + 1] += say[k];
  const li = new Int32Array(say[nb]), yer = say.slice(); for (let i = 0; i < nt * 3; i += 3) { const [a, b] = ara(i); for (let k = bn(a); k <= bn(b); k++) li[yer[k]++] = i; }
  return { v, t, kat, say, li, BIN, yuz, olcu: [x1 - x0, y1 - y0, zmax - zmin], ucgen: nt, destek: ask > 100 ? { sn: 75.3 * (ask / 100) * Math.pow(askV / ask / 10, 0.25), alan: ask } : null };
}

function dilimleyici(g, malzeme, C, kopya = 1) {
  const { v, t, kat, say, li, BIN } = g, MZ = { ...MALZEME[malzeme] }, cap = (hiz, alan) => Math.min(hiz, MZ.akis / alan);
  MZ.katman /= kopya;                                   // aynı tablada birden çok parça varken katman daha uzun sürer, soğuma beklemesi azalır
  const nz = C.PolyFillType.pftNonZero, eo = C.PolyFillType.pftEvenOdd, pos = C.PolyFillType.pftPositive;
  const islem = (tip, A, B, fA = nz) => { const c = new C.Clipper(); if (A.length) c.AddPaths(A, C.PolyType.ptSubject, true); if (B?.length) c.AddPaths(B, C.PolyType.ptClip, true); const o = new C.Paths(); c.Execute(tip, o, fA, nz); return o; };
  const fark = (A, B) => !A.length || !B.length ? A : islem(C.ClipType.ctDifference, A, B), kes = (A, B) => !A.length || !B.length ? [] : islem(C.ClipType.ctIntersection, A, B), birles = (A, B) => !A.length ? B : !B.length ? A : islem(C.ClipType.ctUnion, A, B);
  const of = (A, d) => { if (!A.length) return A; const o = new C.ClipperOffset(3, 5); o.AddPaths(A, C.JoinType.jtMiter, C.EndType.etClosedPolygon); const r = new C.Paths(); o.Execute(r, d * Q); return r; };
  const ac = (A, d) => of(of(A, -d), d), alan = A => { let s = 0; for (const p of A) s += C.Clipper.Area(p); return s / Q / Q; };
  const SB = new Map(), FB = new Map();
  function dilim(i) {                                     // i. katmanın kesiti
    if (i < 0 || i >= kat) return []; let r = SB.get(i); if (r) return r;
    const Z = (i + 0.5) * H + 1e-6, b = Math.min(say.length - 2, Math.floor(Z / H / BIN)), bas = new Map(), son = []; let ek = null;
    const N = v.length / 3, nokta = (a, c) => { const za = v[a * 3 + 2], zc = v[c * 3 + 2], f = (Z - za) / (zc - za); return { X: Math.round((v[a * 3] + (v[c * 3] - v[a * 3]) * f) * Q), Y: Math.round((v[a * 3 + 1] + (v[c * 3 + 1] - v[a * 3 + 1]) * f) * Q) }; };
    for (let q = say[b]; q < say[b + 1]; q++) {
      const k = li[q], a = t[k], c = t[k + 1], d = t[k + 2], A = v[a * 3 + 2] >= Z, B = v[c * 3 + 2] >= Z, D = v[d * 3 + 2] >= Z; if (A === B && B === D) continue;
      let in1, in2, ou1, ou2; const kenar = (p, r2, P, R) => { if (P === R) return; if (P) { in1 = p; in2 = r2; } else { ou1 = p; ou2 = r2; } }; kenar(a, c, A, B); kenar(c, d, B, D); kenar(d, a, D, A);
      const s = Math.min(in1, in2) * N + Math.max(in1, in2), e = Math.min(ou1, ou2) * N + Math.max(ou1, ou2), S = { s, e, p: in1 < in2 ? nokta(in1, in2) : nokta(in2, in1), u: false, y: null };
      son.push(S); S.y = bas.get(s) || null; bas.set(s, S);
    }
    const yol = [];
    // önce açık zincirlerin başından yürü (delikli dosya), sonra kapalı halkalar
    const uclar = new Set(); for (const S of son) uclar.add(S.e); const acik = [];
    const yuru = S => { const p = []; let x = S, e = 0; while (x && !x.u) { x.u = true; p.push(x.p); e = x.e; let n = bas.get(x.e); while (n && n.u) n = n.y; x = n; } return [p, e]; };
    for (const S of son) if (!S.u && !uclar.has(S.s)) { const [p, e] = yuru(S), a = Math.floor(e / N), c = e % N; p.push(nokta(a, c)); acik.push(p); }
    for (const S of son) if (!S.u) { const [p] = yuru(S); if (p.length > 2) yol.push(p); }
    while (acik.length) {                                 // kopuk uçları en yakın başlangıca bağla
      const p = acik.pop(); for (;;) { const u = p.at(-1), kendi = Math.hypot(p[0].X - u.X, p[0].Y - u.Y); let m = kendi, k = -1; for (let q = 0; q < acik.length; q++) { const d = Math.hypot(acik[q][0].X - u.X, acik[q][0].Y - u.Y); if (d < m) { m = d; k = q; } } if (k < 0) break; p.push(...acik.splice(k, 1)[0]); }
      if (p.length > 2) yol.push(p);
    }
    if (!yol.length) { SB.set(i, []); return []; }
    if (alan(yol) < 0) for (const p of yol) p.reverse();
    r = islem(C.ClipType.ctUnion, yol, null, pos); const e2 = islem(C.ClipType.ctUnion, yol, null, eo); if (alan(r) < 0.5 * alan(e2)) r = e2;
    r = C.Clipper.CleanPolygons(r, 12).filter(p => p.length > 2 && Math.abs(C.Clipper.Area(p)) > 0.02 * Q * Q);
    SB.set(i, r); if (SB.size > 90) SB.delete(SB.keys().next().value); return r;
  }
  const ayni = (i, j) => { const a = dilim(i), b = dilim(j); if (a.length !== b.length || !a.length) return false; for (let q = 0; q < a.length; q++) { if (a[q].length !== b[q].length) return false; for (let w = 0; w < a[q].length; w++) if (Math.abs(a[q][w].X - b[q][w].X) > 6 || Math.abs(a[q][w].Y - b[q][w].Y) > 6) return false; } return true; };
  const parca = A => { const o = []; for (const p of A) if (C.Clipper.Orientation(p)) o.push({ p, delik: [], al: Math.abs(C.Clipper.Area(p)) / Q / Q, ce: 0 }); for (const h of A) if (!C.Clipper.Orientation(h)) { if (!o.sirali) { o.sort((a, b) => a.al - b.al); o.sirali = true; } const u = o.length === 1 ? o[0] : o.find(x => C.Clipper.PointInPolygon(h[0], x.p)); if (u) { u.delik.push(h); u.al -= Math.abs(C.Clipper.Area(h)) / Q / Q; } }
    for (const u of o) for (const p of [u.p, ...u.delik]) for (let q = 0; q < p.length; q++) { const b = p[(q + 1) % p.length]; u.ce += Math.hypot(p[q].X - b.X, p[q].Y - b.Y) / Q; } return o; };
  const EGIM = 0;                                       // komşu katmanın duvarı bu kadar kaymayı zaten kapatır
  const FIN = WO / 2 + D01 + SI / 2 - 0.06;               // kesit kenarından dolgu alanına
  const ic = i => { if (i < 0 || i >= kat) return []; let r = FB.get(i); if (!r) { r = of(dilim(i), -FIN + EGIM); FB.set(i, r); if (FB.size > 60) FB.delete(FB.keys().next().value); } return r; };

  function tara(bolge, aci, aralik, yakin = 0) {                     // bölgeyi çizgilerle doldurur, komşu çizgileri uç uca bağlar
    const c = Math.cos(aci), s = Math.sin(aci), sat = new Map();
    for (const p of bolge) for (let i = 0, n = p.length; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n], ax = (a.X * c + a.Y * s) / Q, ay = (-a.X * s + a.Y * c) / Q, bx = (b.X * c + b.Y * s) / Q, by = (-b.X * s + b.Y * c) / Q; if (ay === by) continue;
      const k0 = Math.ceil(Math.min(ay, by) / aralik), k1 = Math.ceil(Math.max(ay, by) / aralik); for (let k = k0; k < k1; k++) { let l = sat.get(k); if (!l) sat.set(k, l = []); l.push(ax + (bx - ax) * (k * aralik - ay) / (by - ay)); }
    }
    const zincir = []; let onceki = [], ok = null;
    for (const k of [...sat.keys()].sort((a, b) => a - b)) {
      const l = sat.get(k).sort((a, b) => a - b), y = k * aralik, yeni = [];
      for (let i = 0; i + 1 < l.length; i += 2) {
        const a = l[i], b = l[i + 1]; if (b - a < 0.05) continue; let z = null;
        if (ok === k - 1) for (const o of onceki) if (!o.dolu && o.a < b && o.b > a) { z = o; break; }
        if (z) { z.dolu = true; const z2 = z.z, sag = !z.sag; z2.push(sag ? a : b, y, sag ? b : a, y); yeni.push({ a, b, z: z2, sag }); }
        else { const z2 = [a, y, b, y]; zincir.push(z2); yeni.push({ a, b, z: z2, sag: true }); }
      }
      onceki = yeni; ok = k;
    }
    if (yakin) for (let i = 0; i < zincir.length; i++) {  // seyrek dolgu: ucu yakın olan parçalar duvar boyunca birleşir
      const a = zincir[i]; for (;;) { const X = a.at(-2), Y = a.at(-1); let e = -1, m = yakin, ters = false; for (let j = i + 1; j < Math.min(zincir.length, i + 60); j++) { const b = zincir[j], p = Math.hypot(b[0] - X, b[1] - Y), q = Math.hypot(b.at(-2) - X, b.at(-1) - Y); if (p < m) { m = p; e = j; ters = false; } if (q < m) { m = q; e = j; ters = true; } }
        if (e < 0) break; const b = zincir.splice(e, 1)[0]; if (ters) for (let q = b.length - 2; q >= 0; q -= 2) a.push(b[q], b[q + 1]); else for (const q of b) a.push(q); }
    }
    return zincir;                                        // dönük eksende x,y; uzunluk ve köşe açıları aynı kalır
  }

  const say2 = {}; let gram = 0;
  /* bir katmanın süresi (sn) ve gram; cizim: dış duvar yolları */
  function katman(i) {
    const S = dilim(i); if (!S.length) return { t: 0.3, g: 0, by: {}, S };
    const ilk = i === 0, z = (i + 1) * H, ust = Math.max(1000, 8000 - 7000 * z / 225), A = a => ilk ? 500 : Math.min(a, ust), GA = ilk ? 6000 : Math.min(8000, ust);
    const yol = [];                                       // {k, v, a, p:[x,y...], w, kapali, f (bağlantı katsayısı), cek}
    const ekle = (k, hiz, a, p, w, o = {}) => yol.push({ k, v: ilk ? (o.dolgu ? 105 : 50) : cap(hiz, o.kopru ? 0.1257 : mm2(w)), a: A(a), p, m: o.kopru ? 0.1257 : mm2(ilk ? 0.5 : w), ...o });
    // --- duvarlar
    const alt = i ? dilim(i - 1) : null, dis = of(S, -WO / 2), tek = i === kat - 1 && kat > 1;
    let son = dis, bosluk = []; const icd = []; let dar = [];
    for (let l = 1; l < LOOPS && !tek; l++) { const d = l === 1 ? D01 : SI, y = of(of(son, -(d + SI * 0.3)), SI * 0.3); bosluk = birles(bosluk, fark(of(son, -0.5 * d), of(y, 0.5 * SI + 0.01))); if (!y.length) { son = y; break; } icd.push(y); son = y; }
    if (son.length && !tek && i) { const a = SI * 0.3, y = of(of(son, -(SI + a)), a), b = ac(fark(of(son, -SI / 2), of(y, SI / 2 + 0.01)), 0.045); dar = b; bosluk = birles(bosluk, b); }
    const duz = p => { const o = [p[0].X / Q, p[0].Y / Q]; for (let q = 1; q < p.length; q++) { const x = p[q].X / Q, y = p[q].Y / Q; if (Math.abs(x - o.at(-2)) + Math.abs(y - o.at(-1)) > 0.03) o.push(x, y); } o.push(o[0], o[1]); return o; };      // birkaç mikronluk kırıklar yazıcıyı yavaşlatmasın
    const yakinla = (A, X, Y) => { const o = []; A = A.slice(); while (A.length) { let e = 0, m = Infinity; for (let q = 0; q < A.length; q++) { const p = A[q].p || A[q], u = Math.hypot(p[0].X / Q - X, p[0].Y / Q - Y); if (u < m) { m = u; e = q; } } const b = A.splice(e, 1)[0], p = b.p || b; X = p[0].X / Q; Y = p[0].Y / Q; o.push(b); } return o; };
    const askida = i && !ayni(i, i - 1) ? [0.25, 0.55, 0.9].map(f => of(alt, -WO / 2 + f * WO)) : null;
    const duvar = (p, k, hiz, a, w, bir) => {
      const o = { duvar: true, cek: !bir, kisa: bir }; if (!askida || !fark([p], askida[0]).length) return ekle(k, hiz, a, duz(p), w, o);
      // çıkıntı: alttaki katmana ne kadar oturduğuna göre yavaşlar
      const sinif = (x, y) => { const pt = { X: x * Q, Y: y * Q }; for (let c = 0; c < 3; c++) { let n = 0; for (const q of askida[c]) { const r = C.Clipper.PointInPolygon(pt, q); if (r === -1) { n = 1; break; } if (r) n++; } if (n & 1) return c; } return 3; };
      const d = duz(p), HZ = [hiz, 50, 30, 10]; let bas = [d[0], d[1]], c0 = -1;
      for (let q = 2; q < d.length; q += 2) {
        const x0 = d[q - 2], y0 = d[q - 1], L = Math.hypot(d[q] - x0, d[q + 1] - y0), n = Math.max(1, Math.min(40, Math.ceil(L / 2)));
        for (let s = 0; s < n; s++) { const c = sinif(x0 + (d[q] - x0) * (s + 0.5) / n, y0 + (d[q + 1] - y0) * (s + 0.5) / n), x = x0 + (d[q] - x0) * (s + 1) / n, y = y0 + (d[q + 1] - y0) * (s + 1) / n;
          if (c !== c0 && c0 >= 0) { ekle(c0 === 3 ? 'cikinti' : k, HZ[c0], a, bas, w, { ...o, cek: false, sabit: c0 === 3 }); o.kisa = false; o.devam = true; bas = bas.slice(-2); }
          c0 = c; bas.push(x, y); } }
      ekle(c0 === 3 ? 'cikinti' : k, HZ[c0], a, bas, w, { ...o, sabit: c0 === 3 });
    };
    const kalan = icd.flat(); const uzak = (p, q) => Math.hypot(p[0].X - q[0].X, p[0].Y - q[0].Y);
    for (const p of dis) { let e = -1, m = Infinity; for (let q = 0; q < kalan.length; q++) if (C.Clipper.Orientation(kalan[q]) === C.Clipper.Orientation(p)) { const u = uzak(p, kalan[q]); if (u < m) { m = u; e = q; } } if (e >= 0) duvar(kalan.splice(e, 1)[0], 'ic', 300, 6000, WI, false); duvar(p, 'dis', 200, 5000, WO, e >= 0); }
    for (const p of yakinla(kalan, dis[0]?.[0].X / Q || 0, dis[0]?.[0].Y / Q || 0)) duvar(p, 'ic', 300, 6000, WI, false);
    // --- ince boşluklar
    const boyunca = (u, L, k, hiz, a, w, o) => { const h = duz(u.p), d = [h[0], h[1]]; for (let q = 2; q < h.length; q += 2) if (Math.hypot(h[q] - d.at(-2), h[q + 1] - d.at(-1)) > 0.25) d.push(h[q], h[q + 1]); if (d.length < 4) return ekle(k, hiz, a, [d[0], d[1], d[0] + L, d[1]], w, o); d.push(d[0], d[1]); const r = [d[0], d[1]]; let kal = L; for (let q = 2; kal > 0; q += 2) { if (q >= d.length) q = 2; const l = Math.hypot(d[q] - d[q - 2], d[q + 1] - d[q - 1]); if (l < 1e-6) { kal -= 1e-3; continue; } const f = Math.min(1, kal / l); r.push(r.at(-2) + (d[q] - d[q - 2]) * f, r.at(-1) + (d[q + 1] - d[q - 1]) * f); kal -= l; } ekle(k, hiz, a, r, w, o); };
    if (bosluk.length) for (const u of yakinla(parca(ac(bosluk, 0.05)), dis[0]?.[0].X / Q || 0, dis[0]?.[0].Y / Q || 0)) { const L = u.ce / 2, w = u.al / L; if (L < 1.2 || w < 0.1) continue; boyunca(u, L, 'bosluk', 250, 6000, Math.max(0.2, Math.min(0.8, w + 0.04)), { cek: L > 6 }); }
    // --- dolgu
    const R = tek ? of(dis, -(SO / 2 - 0.02)) : dar.length ? ac(fark(of(S, -FIN), of(dar, 0.03)), 0.1) : of(S, -FIN), w0 = ilk ? 0.5 : WO, aci = (i & 1 ? 135 : 45) * Math.PI / 180;
    const doldur = (b, k, hiz, a, ara, w, o = {}) => { if (!b.length) return; let bir = true; for (const p of tara(b, o.aci ?? aci, ara, k === 'seyrek' ? 14 : 0)) { ekle(k, hiz, a, p, w, { dolgu: true, cek: false, ilkp: bir, ...o, aci: o.aci ?? aci }); bir = false; } if (!bir) yol.at(-1).cek = true; };
    if (R.length) {
      let up = R, dn = R, up4 = null; for (let k = 1; k <= TOP && up.length; k++) { if (k === TOP) up4 = up; if (!ayni(i, i + k)) up = kes(up, ic(i + k)); } for (let k = 1; k <= BOT && dn.length; k++) if (!ayni(i, i - k)) dn = kes(dn, ic(i - k));
      let sey = up.length && dn.length ? kes(up, dn) : []; sey = ac(sey, 0.35); sey = sey.filter(p => !C.Clipper.Orientation(p) || C.Clipper.Area(p) / Q / Q > 15);
      const dolu = ac(fark(R, sey), 0.09), altta = u => dn.length > 0 && !dn.some(p => C.Clipper.PointInPolygon(u.p[0], p)) && dn !== R;
      if (dolu.length) {
        const te = i === kat - 1 ? dolu : ac(fark(dolu, dilim(i + 1)), 0.2), ko = ilk ? [] : ac(fark(dolu, alt), 0.3); let kal = ilk ? dolu : fark(fark(dolu, te), ko), kb = [];
        if (!ilk && up4?.length && dn.length) { kb = ac(kes(fark(up4, ic(i + TOP)), kes(dn, ic(i - BOT - 1))), 0.4); kal = fark(kal, kb); }
        doldur(ko, 'kopru', 50, 6000, 0.45, 0, { kopru: true, sabit: true }); doldur(kb, 'kopru', 50, 6000, 0.45, 0, { kopru: true, sabit: true });
        if (ilk) doldur(ac(kal, 0.05), 'taban', 250, 6000, sp(w0), w0); else { const gen = []; for (const u of parca(ac(kal, 0.05))) { const en = 2 * u.al / u.ce; if (en > 4) gen.push(u.p, ...u.delik); else if (en > 0.2 && u.al > 0.15) boyunca(u, u.al / Math.max(sp(w0), Math.min(en, 0.6)), 'dolu', altta(u) ? 50 : 200, 6000, Math.max(w0, Math.min(en, 0.6)), { cek: u.al > 4 }); } if (gen.length) doldur(gen, 'dolu', 250, 6000, sp(w0), w0); } doldur(te, 'ust', 200, 2000, sp(w0), w0);
      }
      if (sey.length) { const a = SI / 0.15 * 2; doldur(sey, 'seyrek', 270, 6000, a, WI, { aci: Math.PI / 4, f: 0.5 }); doldur(sey, 'seyrek', 270, 6000, a, WI, { aci: 3 * Math.PI / 4, f: 0.5, ilkp: false }); }
    }
    // --- ada sırası: yazıcı bir adanın duvarını ve dolgusunu bitirip sonrakine geçer
    const adalar = S.filter(p => C.Clipper.Orientation(p));
    if (adalar.length > 1 && adalar.length < 150 && yol.length < 3000) {
      const kume = adalar.map(() => []), son2 = [];
      const yer = u => { const c = u.dolgu ? Math.cos(u.aci) : 1, q = u.dolgu ? Math.sin(u.aci) : 0; return [u.p[0] * c - u.p[1] * q, u.p[0] * q + u.p[1] * c]; };
      let sonki = 0; for (const u of yol) { if (!u.devam && !u.kisa) { const [X, Y] = yer(u), pt = { X: Math.round(X * Q), Y: Math.round(Y * Q) }; if (!C.Clipper.PointInPolygon(pt, adalar[sonki])) { const k = adalar.findIndex(p => C.Clipper.PointInPolygon(pt, p)); if (k >= 0) sonki = k; } } kume[sonki].push(u); }
      const dolular = kume.filter(k => k.length); let X = 0, Y = 0;
      while (dolular.length) { let e = 0, m = Infinity; for (let q = 0; q < dolular.length; q++) { const [a, b] = yer(dolular[q][0]), d = Math.hypot(a - X, b - Y); if (d < m) { m = d; e = q; } } const k = dolular.splice(e, 1)[0]; [X, Y] = yer(k[0]); k.at(-1).cek = true; son2.push(...k); }
      yol.length = 0; for (const u of son2) yol.push(u);
    }
    // --- soğuma: katman 8 sn'nin (PETG 12) altındaysa en hızlı yollar aynı hıza iner, en az 20 mm/sn
    let sabit = 0; const oy = []; let gmm = 0;
    for (const y of yol) { let L = 0; const p = y.p, f = y.f ?? 1; for (let q = 2; q < p.length; q += 2) L += Math.hypot(p[q] - p[q - 2], p[q + 1] - p[q - 1]) * (y.dolgu && (q / 2) % 2 === 0 ? f : 1); y.L = L; gmm += L * y.m; if (y.sabit) sabit += L / y.v; else oy.push(y); if (y.cek) sabit += 0.05; }
    const sur = c => oy.reduce((s, y) => s + y.L / Math.min(y.v, c), sabit); let sinir = 1e9;
    if (sur(1e9) < MZ.katman) { let a = 20, b = 400; if (sur(20) <= MZ.katman) sinir = 20; else { for (let q = 0; q < 24; q++) { const m = (a + b) / 2; if (sur(m) > MZ.katman) a = m; else b = m; } sinir = a; } }
    // --- hareket
    const P = new Plan(A2L); P.k0 = 0; let spiral = 2, x = null, y = null; const G = (dx, dy, dz = 0) => P.add(dx, dy, dz, 0, 500, GA, 'gezme');
    const cek = (vx, vy) => { P.add(vx * 2, vy * 2, 0, -0.76, 147, A(6000), 'gezme'); P.add(0, 0, 0, -0.04, 30, A(6000), 'gezme'); };
    const git = (nx, ny, geri) => { const dx = nx - x, dy = ny - y, d = Math.hypot(dx, dy); if (geri && d > 1.5) { if (spiral-- > 0) for (let q = 0; q < 24; q++) G(0.3186 * Math.cos(q * 0.2618), 0.3186 * Math.sin(q * 0.2618), 0.0167); G(dx, dy); G(0, 0, -0.4); P.add(0, 0, 0, 0.8, 30, GA, 'gezme'); } else if (d > 0.02) P.add(dx, dy, 0, 0, 500, geri === 2 ? A(250) : GA, 'gezme'); };
    const don = (p, a) => a === undefined ? p : p;        // dolgu yolları dönük eksendedir; gezme uzaklığı için yaklaşık yer yeter
    let cekili = true, bas = true, ort = false;
    if (yol.length) { const u = yol.at(-1), n = u.p.length, c = u.dolgu ? Math.cos(u.aci ?? aci) : 1, s = u.dolgu ? Math.sin(u.aci ?? aci) : 0; x = u.p[n - 2] * c - u.p[n - 1] * s; y = u.p[n - 2] * s + u.p[n - 1] * c; }      // önceki katman kabaca burada bitmiştir
    for (const yl of yol) {
      const p = yl.p, hz = yl.sabit ? yl.v : Math.min(yl.v, sinir), e = yl.m * MZ.oran / 2.405; let px = p[0], py = p[1];
      if (yl.dolgu) { const c = Math.cos(yl.aci ?? aci), s = Math.sin(yl.aci ?? aci); px = p[0] * c - p[1] * s; py = p[0] * s + p[1] * c; }
      if (cekili && !bas && !ort) { ort = true; G(0, (g.olcu[1] / 2 - y) * 0.9); y += (g.olcu[1] / 2 - y) * 0.9; }      // A2L her katmanda bir kez tablanın ortasından geçer
      if (yl.kisa) P.add(0.4, 0.45, 0, 0, 500, A(250), 'gezme'); else if (!yl.devam) git(px, py, cekili || bas); bas = false; cekili = false;
      let vx = 1, vy = 0;
      for (let q = 2; q < p.length; q += 2) { let dx = p[q] - p[q - 2], dy = p[q + 1] - p[q - 1]; if (yl.dolgu && (q / 2) % 2 === 0 && yl.f) { dx *= yl.f; dy *= yl.f; } const L = Math.hypot(dx, dy); if (L < 1e-6) continue; vx = dx / L; vy = dy / L; P.add(dx, dy, 0, L * e, hz, yl.a, yl.k); }
      const n = p.length; if (yl.dolgu) { const c = Math.cos(yl.aci ?? aci), s = Math.sin(yl.aci ?? aci); x = p[n - 2] * c - p[n - 1] * s; y = p[n - 2] * s + p[n - 1] * c; } else { x = p[n - 2]; y = p[n - 1]; }
      if (yl.cek) { cek(vx, vy); cekili = true; }
    }
    P.flush(); return { yol, t: P.total, g: gmm * MZ.oran * MZ.yog / 1000, by: P.by, S, sinir };
  }
  return { katman, dilim, kat };
}

/* Bütün modelin süresi: düz yüzeylerin çevresi tek tek, değişmeyen bölgeler örneklenerek. Ara katmanların süresi iki yanındakilerden bulunur. */
function hesapla(g, malzeme, C, { sure = 5000, simdi = () => Date.now(), ilerle, kopya = 1 } = {}) {
  const D = dilimleyici(g, malzeme, C, kopya), kat = g.kat, r = new Map(), al = i => { let x = r.get(i); if (!x) { const k = D.katman(i); r.set(i, x = { t: k.t, g: k.g, S: k.S, by: k.by }); } return x; }, t0 = simdi();
  const ist = new Set(), ekle = (a, b) => { for (let i = Math.max(0, a); i <= Math.min(kat - 1, b); i++) ist.add(i); };
  ekle(0, BOT + 1); ekle(kat - TOP - 2, kat - 1); const esik = 4;
  for (let k = 1; k <= kat; k++) { if (g.yuz.ust[k] > esik) ekle(k - TOP - 1, k); if (g.yuz.alt[k] > esik) ekle(k - 1, k + BOT); }
  let onemli = [...ist]; if (onemli.length > 160) { const a = onemli.sort((x, y) => x - y), s = a.length / 160; onemli = Array.from({ length: 160 }, (_, i) => a[Math.floor(i * s)]); }
  const ad = Math.max(1, Math.ceil(kat / 24)); const kaba = [0, kat - 1]; for (let i = 0; i < kat; i += ad) kaba.push(i);
  const sira = [...new Set([...kaba, ...onemli])];      // önce bütün boya yayılan kaba örnekler: yavaş cihazda erken kesilse de tahmin ayakta kalır
  let n = 0; for (const i of sira) { al(i); if (ilerle && !(++n & 7)) ilerle(n / sira.length * 0.6); if (simdi() - t0 > sure * 2) break; }
  // en belirsiz aralıktan başlayarak ikiye böl
  const aralik = (a, b) => ({ a, b, e: (b - a - 1) * (Math.abs(r.get(a).t - r.get(b).t) + 0.02 * r.get(a).t) }); const yap = [...r.keys()].sort((a, b) => a - b), L = []; for (let q = 1; q < yap.length; q++) if (yap[q] - yap[q - 1] > 1) L.push(aralik(yap[q - 1], yap[q]));
  let top = 0; for (const x of r.values()) top += x.t; const pay = () => 0.0015 * top * kat / r.size;
  while (L.length && simdi() - t0 < sure) { let m = 0; for (let q = 1; q < L.length; q++) if (L[q].e > L[m].e) m = q; const x = L[m]; if (x.e < pay()) break; const o = (x.a + x.b) >> 1, once = (r.get(x.a).t + r.get(x.b).t) / 2, y = al(o); top += y.t; L.splice(m, 1);
    const sap = Math.abs(y.t - once) * (x.b - x.a); for (const [a, b] of [[x.a, o], [o, x.b]]) if (b - a > 1) { const z = aralik(a, b); z.e = Math.max(sap / 2, z.e * 0.35); L.push(z); } if (ilerle) ilerle(0.6 + 0.4 * Math.min(1, (simdi() - t0) / sure)); }
  const s = [...r.keys()].sort((a, b) => a - b), t = new Float64Array(kat); let gr = 0; const by = {};
  for (let q = 0; q < s.length; q++) { const i = s[q], x = r.get(i), w = (q ? (i - s[q - 1] - 1) / 2 : 0) + 1 + (q < s.length - 1 ? (s[q + 1] - i - 1) / 2 : 0); gr += x.g * w; for (const k in x.by) by[k] = (by[k] || 0) + x.by[k] * w; t[i] = x.t; if (q < s.length - 1) { const j = s[q + 1], y = r.get(j); for (let k = i + 1; k < j; k++) t[k] = x.t + (y.t - x.t) * (k - i) / (j - i); } }
  let sn = HAZIRLIK; for (let i = 0; i < kat; i++) sn += t[i] *= AYAR; return { sn, gram: gr, kat, t, by, D, destek: g.destek ? g.destek.sn * (malzeme === 'PETG' ? 1.25 : 1) : 0, islenen: s.length, ms: simdi() - t0 };
}

/* Sayfayla konuşma: model bir kez hazırlanır, süre hesabı ve tek katman çizimi istek üzerine yapılır. */
const TUR = { dis: 0, cikinti: 0, ic: 1, bosluk: 1, seyrek: 2, taban: 3, dolu: 3, ust: 3, kopru: 3 };
let govde = null, sonuc = null;
self.onmessage = ({ data: m }) => {
  try {
    if (m.tip === 'model') { govde = m.pos; sonuc = null; return; }
    if (m.tip === 'hesap') {
      const pos = m.carpan === 1 ? govde : Float32Array.from(govde, v => v * m.carpan), g = hazirla(pos, ClipperLib);
      sonuc = null; const x = hesapla(g, m.malzeme, ClipperLib, { sure: 4500, kopya: m.kopya, ilerle: o => self.postMessage({ tip: 'ilerleme', no: m.no, o }) });
      const t = new Float32Array(x.kat); let s = 0; for (let i = 0; i < x.kat; i++) t[i] = s += x.t[i];
      sonuc = { no: m.no, D: x.D }; self.postMessage({ tip: 'sonuc', no: m.no, hazirlik: HAZIRLIK, baski: s, gram: x.gram, destek: x.destek, destekGram: x.destek / 60 * 0.2, kat: x.kat, t }, [t.buffer]); return;
    }
    if (m.tip === 'katman') {
      if (!sonuc || sonuc.no !== m.no) return;
      const r = sonuc.D.katman(m.i), P = [], K = [];
      for (const y of r.yol || []) { const c = y.dolgu ? Math.cos(y.aci) : 1, s = y.dolgu ? Math.sin(y.aci) : 0, p = y.p, k = TUR[y.k] ?? 3; for (let q = 2; q < p.length; q += 2) { P.push(p[q - 2] * c - p[q - 1] * s, p[q - 2] * s + p[q - 1] * c, p[q] * c - p[q + 1] * s, p[q] * s + p[q + 1] * c); K.push(k); } }
      const a = Float32Array.from(P), b = Uint8Array.from(K); self.postMessage({ tip: 'katman', no: m.no, i: m.i, yol: a, tur: b }, [a.buffer, b.buffer]);
    }
  } catch (e) { self.postMessage({ tip: 'hata', no: m.no, neden: String(e && e.message || e) }); }
};
