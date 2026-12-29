/* BG Studio 3D — tarayıcıda dilimleme simülasyonu (v3.3.128, ayar okuma v3.3.206)
   Bambu Lab A2L, 0,4 mm uç. Ayarlar dosyadan, yoksa "0.20mm Standard" profilinden gelir. Model katman katman kesilir; duvar, dolgu, üst/alt kat, köprü ve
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

/* Baskı ayarları: önce Bambu'nun "0.20mm Standard @A2L" profili; dosyanın kendi ayarı varsa (stl-studio.js okur) kur() ile üstüne yazılır.
   v3.3.206: aynı dosyayı Bambu Studio'da dilimleyen müşteri aynı süreyi görsün diye hesap dosyanın ayarlarıyla yapılır. */
const STANDART = {
  kat: 0.2, ilkKat: 0.2, duvar: 2, ust: 5, alt: 3, ustMm: 1, altMm: 0, dolgu: 0.15, desen: 'grid', enDis: 0.42, enIc: 0.45, enIlk: 0.5, enDolu: 0.42, enUst: 0.42, enDolgu: 0.45, tekUst: true,
  hDis: 200, hIc: 300, hDolgu: 270, hDolu: 250, hUst: 200, hBosluk: 250, hKopru: 50, hIlk: 50, hIlkDolgu: 105, hGezme: 500, hCikinti: [0, 50, 30, 10],
  iDis: 5000, iIc: 6000, iGenel: 6000, iUst: 2000, iIlk: 500, iDolgu: 6000, iGezme: 8000, iIlkGezme: 6000, kenar: 0
};
const MALZEME = { PLA: { akis: 23, katman: 6, yog: 1.26, oran: 0.98, enAz: 20 }, PETG: { akis: 8, katman: 12, yog: 1.27, oran: 0.95, enAz: 20 } };
let AY, MZ0, H, H0, LOOPS, TOP, BOT, WO, WI, WD, WT, WS, W0, SO, SI, SD, ST, SS, D01, DES;
const Q = 1000, mm2 = (w, h = H) => h * (w - h * (1 - Math.PI / 4));
// desen: yön sayısı (her yönde aralık o kadar açılır), yol uzunluğu payı, küçük adımlar (kıvrımlı desenlerde yazıcı hızlanamaz)
const DESEN = {
  grid: { yon: 2 }, cubic: { yon: 3 }, triangles: { yon: 3 }, 'tri-hexagon': { yon: 3 }, adaptivecubic: { yon: 3, pay: 0.8 }, supportcubic: { yon: 3, pay: 0.7 }, quartercubic: { yon: 2 }, lightning: { yon: 1, pay: 0.07 },
  gyroid: { yon: 1, pay: 0.93, adim: [[0.268, 0.154], [0.437, -0.042], [0.437, -0.234], [0.437, -0.48], [0.436, -0.251], [0.437, 0.042], [0.437, 0.234], [0.437, 0.48]], olcek: 0.3 }, honeycomb: { yon: 1, pay: 1.24, adim: [[3.13, 0], [1.565, 2.71], [3.13, 0], [1.565, -2.71]], olcek: 0.15 },
  '3dhoneycomb': { yon: 1, adim: [[1.9, 1.9], [1.9, -1.9]], olcek: 0.15 }, crosshatch: { yon: 1, pay: 0.98, adim: [[7.5, 0], [1.1, 1.1], [1.1, -1.1]], olcek: 0.15 }
};
function kur(ayar, malzeme) {
  AY = { ...STANDART, ...(ayar || {}) }; MZ0 = { ...MALZEME[malzeme], ...(ayar?.malzeme === malzeme ? ayar.filament : {}) };
  H = AY.kat; H0 = AY.ilkKat; LOOPS = Math.max(1, AY.duvar); TOP = AY.ust ? Math.max(AY.ust, Math.ceil(AY.ustMm / H - 1e-6)) : 0; BOT = AY.alt ? Math.max(AY.alt, Math.ceil(AY.altMm / H - 1e-6)) : 0;
  WO = AY.enDis; WI = AY.enIc; WD = AY.enDolu; WT = AY.enUst; WS = AY.enDolgu; W0 = AY.enIlk; const s = w => w - H * (1 - Math.PI / 4);
  SO = s(WO); SI = s(WI); SD = s(WD); ST = s(WT); SS = s(WS); D01 = (SO + SI) / 2; DES = DESEN[AY.desen] || { yon: 1 };
}
/* Bambu Studio / OrcaSlicer proje ayarları (Metadata/project_settings.config) -> hesabın kullandığı ayarlar.
   Hızlar yalnız dosya A2L için hazırlanmışsa dosyadan alınır; başka yazıcının dosyası bizde A2L'nin hızlarıyla basılır. */
function ayarOku(c) {
  if (!c || !c.layer_height) return null;
  const tek = k => Array.isArray(c[k]) ? c[k][0] : c[k], uc = parseFloat(tek('nozzle_diameter')) || 0.4;
  const say = (k, y, yuzde) => { const x = String(tek(k) ?? ''), n = parseFloat(x); return !Number.isFinite(n) || n < 0 ? y : x.includes('%') ? n / 100 * (yuzde ?? 1) : n; }, arti = (k, y, yuzde) => say(k, y, yuzde) || y;
  const S = STANDART, a2l = /A2L/i.test(String(tek('printer_model') || tek('printer_settings_id') || '')), a = { a2l, yazici: String(tek('printer_model') || '') };
  a.kat = Math.min(0.6, Math.max(0.04, arti('layer_height', S.kat))); a.ilkKat = Math.min(0.6, Math.max(0.04, arti('initial_layer_print_height', a.kat)));
  a.duvar = arti('wall_loops', S.duvar); a.ust = say('top_shell_layers', S.ust); a.alt = say('bottom_shell_layers', S.alt); a.ustMm = say('top_shell_thickness', 0); a.altMm = say('bottom_shell_thickness', 0);
  a.dolgu = Math.min(1, say('sparse_infill_density', S.dolgu)); if (!String(tek('sparse_infill_density')).includes('%') && a.dolgu === 1 && parseFloat(tek('sparse_infill_density')) > 1) a.dolgu = Math.min(1, parseFloat(tek('sparse_infill_density')) / 100);
  a.desen = String(tek('sparse_infill_pattern') || S.desen); a.tekUst = String(tek('top_one_wall_type') ?? 'all top') !== 'not apply';
  for (const [k, n] of [['enDis', 'outer_wall'], ['enIc', 'inner_wall'], ['enIlk', 'initial_layer'], ['enDolu', 'internal_solid_infill'], ['enUst', 'top_surface'], ['enDolgu', 'sparse_infill']]) a[k] = arti(n + '_line_width', S[k], uc);
  a.destek = String(tek('enable_support')) === '1'; a.destekDolu = /^normal/.test(String(tek('support_type') || '')) ? arti('support_base_pattern_spacing', 2.5) + 0.42 : 0; const kenar = String(tek('brim_type') || ''); a.kenar = /^(outer|outer_and_inner|brim_ears)/.test(kenar) && !/ears/.test(kenar) ? say('brim_width', 0) : 0;
  if (String(tek('spiral_mode')) === '1') Object.assign(a, { duvar: 1, ust: 0, ustMm: 0, dolgu: 0, destek: false, vazo: true });
  if (a2l) {
    a.iGenel = arti('default_acceleration', S.iGenel); const iv = (k, y) => arti(k, y, y);
    Object.assign(a, { hDis: arti('outer_wall_speed', S.hDis), hIc: arti('inner_wall_speed', S.hIc), hDolgu: arti('sparse_infill_speed', S.hDolgu), hDolu: arti('internal_solid_infill_speed', S.hDolu), hUst: arti('top_surface_speed', S.hUst), hBosluk: arti('gap_infill_speed', S.hBosluk),
      hKopru: arti('bridge_speed', S.hKopru), hIlk: arti('initial_layer_speed', S.hIlk), hIlkDolgu: arti('initial_layer_infill_speed', S.hIlkDolgu), hGezme: arti('travel_speed', S.hGezme),
      hCikinti: String(tek('enable_overhang_speed') ?? '1') === '0' ? [0, 0, 0, 0] : ['1_4', '2_4', '3_4', '4_4'].map((x, i) => say('overhang_' + x + '_speed', S.hCikinti[i])),
      iDis: iv('outer_wall_acceleration', a.iGenel), iIc: iv('inner_wall_acceleration', a.iGenel), iUst: iv('top_surface_acceleration', a.iGenel), iIlk: iv('initial_layer_acceleration', S.iIlk), iDolgu: iv('sparse_infill_acceleration', a.iGenel), iGezme: iv('travel_acceleration', S.iGezme) });
  }
  const no = Math.max(0, (c.__filament || 1) - 1), fil = k => { const x = c[k]; return Array.isArray(x) ? x[no] ?? x[0] : x; }, ad = String(fil('filament_type') || '').toUpperCase(); a.filamentAdi = ad;
  a.malzeme = /PETG|PCTG/.test(ad) ? 'PETG' : /PLA/.test(ad) ? 'PLA' : ''; const F = {}, f = (h, k) => { const x = parseFloat(fil(k)); if (x > 0) F[h] = x; };
  f('yog', 'filament_density'); f('oran', 'filament_flow_ratio'); if (a2l) { f('akis', 'filament_max_volumetric_speed'); f('katman', 'slow_down_layer_time'); f('enAz', 'slow_down_min_speed'); if (String(fil('slow_down_for_layer_cooling')) === '0') F.katman = 0.1; } a.filament = F;
  return a;
}
const AYAR = 1.02, KATSN = 0.4;                           // Bambu Studio'nun kendi G-code'una göre kalan pay: %2 ve katman başına 0,4 sn
const HAZIRLIK = 414;                                     // Bambu'nun hazırlık payı 6 dk 54 sn: ısıtma, tabla ölçümü, filament yükleme (toplam süre − baskı süresi; 22 dilimlemede hep aynı)
const katZ = z => Math.round((z - H0) / H) + 1;           // bu yüksekliğin altında kaç katman var

function hazirla(pos, C, kok) {                         // üçgen çorbası -> birleşik köşeler, taban z=0
  const n = pos.length / 3, M = new Map(), id = new Int32Array(n), V = [];
  let zmin = Infinity, zmax = -Infinity, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2]; if (z < zmin) zmin = z; if (z > zmax) zmax = z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (kok) [x0, y0, zmin] = kok;
  for (let i = 0; i < n; i++) {
    const x = Math.round((pos[i * 3] - x0) * 1e4), y = Math.round((pos[i * 3 + 1] - y0) * 1e4), z = Math.round((pos[i * 3 + 2] - zmin) * 1e4);
    const k = (x * 4194301 + y) * 4194301 % 9007199254740881 + z * 7; let a = M.get(k);
    while (a !== undefined && (V[a * 3] !== x || V[a * 3 + 1] !== y || V[a * 3 + 2] !== z)) a = V.next?.get(a);
    if (a === undefined) { a = V.length / 3; V.push(x, y, z); if (M.has(k)) (V.next ||= new Map()).set(a, M.get(k)); M.set(k, a); }
    id[i] = a;
  }
  const T = []; for (let i = 0; i < n; i += 3) if (id[i] !== id[i + 1] && id[i + 1] !== id[i + 2] && id[i] !== id[i + 2]) T.push(id[i], id[i + 1], id[i + 2]);
  const v = Float64Array.from(V, x => x / 1e4), t = Int32Array.from(T), nt = t.length / 3, kat = Math.max(1, katZ(zmax - zmin));
  const BIN = 8, nb = Math.ceil((kat + 1) / BIN) + 2, say = new Int32Array(nb + 1), yuz = { ust: new Float64Array(kat + 2), alt: new Float64Array(kat + 2) };
  const iz = new Int32Array(kat + 2);                    // hangi katmanlarda var
  const ara = i => { const a = v[t[i] * 3 + 2], b = v[t[i + 1] * 3 + 2], c = v[t[i + 2] * 3 + 2]; return [Math.min(a, b, c), Math.max(a, b, c)]; };
  const bn = z => Math.max(0, Math.min(nb - 1, Math.floor(z / H / BIN)));
  for (let i = 0; i < nt * 3; i += 3) {
    const [a, b] = ara(i); for (let k = bn(a); k <= bn(b); k++) say[k + 1]++;
    { const k0 = Math.max(0, Math.min(kat, Math.ceil((a - H0) / H + 0.5 - 1e-6))), k1 = Math.min(kat - 1, Math.floor((b - H0) / H + 0.5 - 1e-6)); if (a <= H0 / 2 && b > H0 / 2) iz[0]++, iz[k1 + 1 > 0 ? Math.max(1, k1 + 1) : 1]--; else if (k1 >= k0) iz[k0]++, iz[k1 + 1]--; }
    if (b - a < 0.02) { const p = t[i] * 3, q = t[i + 1] * 3, r = t[i + 2] * 3, al = ((v[q] - v[p]) * (v[r + 1] - v[p + 1]) - (v[q + 1] - v[p + 1]) * (v[r] - v[p])) / 2, k = Math.max(0, Math.min(kat + 1, katZ(a))); if (al > 0) yuz.ust[k] += al; else yuz.alt[k] -= al; }
  }
  for (let k = 0; k < nb; k++) say[k + 1] += say[k]; for (let k = 0; k < kat; k++) iz[k + 1] += iz[k];
  const li = new Int32Array(say[nb]), yer = say.slice(); for (let i = 0; i < nt * 3; i += 3) { const [a, b] = ara(i); for (let k = bn(a); k <= bn(b); k++) li[yer[k]++] = i; }
  return { v, t, kat, say, li, BIN, yuz, iz, kok: [x0, y0, zmin], olcu: [x1 - x0, y1 - y0, zmax - zmin], ucgen: nt };
}

function dilimleyici(g, malzeme, C, kopya = 1, komsu) {
  const { v, t, kat, say, li, BIN } = g, MZ = { ...MZ0 }, cap = (hiz, alan) => Math.min(hiz, MZ.akis / alan);
  MZ.katman /= kopya;                                   // aynı tablada birden çok parça varken katman daha uzun sürer, soğuma beklemesi azalır
  const nz = C.PolyFillType.pftNonZero, eo = C.PolyFillType.pftEvenOdd, pos = C.PolyFillType.pftPositive;
  const islem = (tip, A, B, fA = nz) => { const c = new C.Clipper(); if (A.length) c.AddPaths(A, C.PolyType.ptSubject, true); if (B?.length) c.AddPaths(B, C.PolyType.ptClip, true); const o = new C.Paths(); c.Execute(tip, o, fA, nz); return o; };
  const fark = (A, B) => !A.length || !B.length ? A : islem(C.ClipType.ctDifference, A, B), kes = (A, B) => !A.length || !B.length ? [] : islem(C.ClipType.ctIntersection, A, B), birles = (A, B) => !A.length ? B : !B.length ? A : islem(C.ClipType.ctUnion, A, B);
  const of = (A, d) => { if (!A.length) return A; const o = new C.ClipperOffset(3, 5); o.AddPaths(A, C.JoinType.jtMiter, C.EndType.etClosedPolygon); const r = new C.Paths(); o.Execute(r, d * Q); return r; };
  const ac = (A, d) => of(of(A, -d), d), alan = A => { let s = 0; for (const p of A) s += C.Clipper.Area(p); return s / Q / Q; };
  const SB = new Map(), FB = new Map();
  function dilim(i) {                                     // i. katmanın kesiti
    if (i < 0 || i >= kat) return []; let r = SB.get(i); if (r) return r;
    const Z = (i ? H0 + (i - 0.5) * H : H0 / 2) + 1e-6, b = Math.min(say.length - 2, Math.floor(Z / H / BIN)), bas = new Map(), son = []; let ek = null;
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
    r = C.Clipper.CleanPolygons(r, g.ucgen > 1.5e6 ? 30 : 12).filter(p => p.length > 2 && Math.abs(C.Clipper.Area(p)) > 0.02 * Q * Q);
    SB.set(i, r); if (SB.size > 90) SB.delete(SB.keys().next().value); return r;
  }
  const tum = komsu || dilim;                            // alttaki/üstteki katman bütün tabladan okunur: gömme renk gövdenin üstüne oturur, köprü sayılmaz
  const ayni = (i, j) => { const a = tum(i), b = tum(j); if (a.length !== b.length || !a.length) return false; for (let q = 0; q < a.length; q++) { if (a[q].length !== b[q].length) return false; for (let w = 0; w < a[q].length; w++) if (Math.abs(a[q][w].X - b[q][w].X) > 6 || Math.abs(a[q][w].Y - b[q][w].Y) > 6) return false; } return true; };
  const parca = A => { const o = []; for (const p of A) if (C.Clipper.Orientation(p)) o.push({ p, delik: [], al: Math.abs(C.Clipper.Area(p)) / Q / Q, ce: 0 }); for (const h of A) if (!C.Clipper.Orientation(h)) { if (!o.sirali) { o.sort((a, b) => a.al - b.al); o.sirali = true; } const u = o.length === 1 ? o[0] : o.find(x => C.Clipper.PointInPolygon(h[0], x.p)); if (u) { u.delik.push(h); u.al -= Math.abs(C.Clipper.Area(h)) / Q / Q; } }
    for (const u of o) for (const p of [u.p, ...u.delik]) for (let q = 0; q < p.length; q++) { const b = p[(q + 1) % p.length]; u.ce += Math.hypot(p[q].X - b.X, p[q].Y - b.Y) / Q; } return o; };
  const EGIM = 0;                                       // komşu katmanın duvarı bu kadar kaymayı zaten kapatır
  const FIN = LOOPS > 1 ? WO / 2 + D01 + (LOOPS - 2) * SI + SI / 2 - 0.06 : WO / 2 + SO / 2 - 0.06;               // kesit kenarından dolgu alanına
  const ic = i => { if (i < 0 || (!komsu && i >= kat)) return []; let r = FB.get(i); if (!r) { r = of(tum(i), -FIN + EGIM); FB.set(i, r); if (FB.size > 60) FB.delete(FB.keys().next().value); } return r; };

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
    const S = dilim(i); if (!S.length) return { t: komsu ? 0 : 0.3, g: 0, by: {}, S };
    const ilk = i === 0, z = H0 + i * H, ust = Math.max(1000, 8000 - 7000 * z / 225), A = a => ilk ? AY.iIlk : Math.min(a, ust), GA = ilk ? AY.iIlkGezme : Math.min(AY.iGezme, ust);
    const yol = [];                                       // {k, v, a, p:[x,y...], w, kapali, f (bağlantı katsayısı), cek}
    const ekle = (k, hiz, a, p, w, o = {}) => yol.push({ k, v: ilk ? (o.dolgu ? AY.hIlkDolgu : AY.hIlk) : cap(hiz, o.kopru ? 0.1257 : mm2(w)), a: A(a), p, m: o.kopru ? 0.1257 : ilk ? mm2(W0, H0) : mm2(w), ...o });
    // --- duvarlar
    const alt = i ? tum(i - 1) : null, dis = of(S, -WO / 2), tek = AY.tekUst && i === kat - 1 && kat > 1;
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
      const d = duz(p), HZ = [0, 1, 2, 3].map(q => Math.min(hiz, AY.hCikinti[q] || hiz)); let bas = [d[0], d[1]], c0 = -1;
      for (let q = 2; q < d.length; q += 2) {
        const x0 = d[q - 2], y0 = d[q - 1], L = Math.hypot(d[q] - x0, d[q + 1] - y0), n = Math.max(1, Math.min(40, Math.ceil(L / 2)));
        for (let s = 0; s < n; s++) { const c = sinif(x0 + (d[q] - x0) * (s + 0.5) / n, y0 + (d[q + 1] - y0) * (s + 0.5) / n), x = x0 + (d[q] - x0) * (s + 1) / n, y = y0 + (d[q + 1] - y0) * (s + 1) / n;
          if (c !== c0 && c0 >= 0) { ekle(c0 === 3 ? 'cikinti' : k, HZ[c0], a, bas, w, { ...o, cek: false, sabit: c0 === 3 }); o.kisa = false; o.devam = true; bas = bas.slice(-2); }
          c0 = c; bas.push(x, y); } }
      ekle(c0 === 3 ? 'cikinti' : k, HZ[c0], a, bas, w, { ...o, sabit: c0 === 3 });
    };
    const kalan = icd.flat(); const uzak = (p, q) => Math.hypot(p[0].X - q[0].X, p[0].Y - q[0].Y);
    for (const p of dis) { let e = -1, m = Infinity; for (let q = 0; q < kalan.length; q++) if (C.Clipper.Orientation(kalan[q]) === C.Clipper.Orientation(p)) { const u = uzak(p, kalan[q]); if (u < m) { m = u; e = q; } } if (e >= 0) duvar(kalan.splice(e, 1)[0], 'ic', AY.hIc, AY.iIc, WI, false); duvar(p, 'dis', AY.hDis, AY.iDis, WO, e >= 0); }
    for (const p of yakinla(kalan, dis[0]?.[0].X / Q || 0, dis[0]?.[0].Y / Q || 0)) duvar(p, 'ic', AY.hIc, AY.iIc, WI, false);
    if (ilk && AY.kenar > 0) for (let l = Math.min(40, Math.round(AY.kenar / W0)); l > 0; l--) for (const p of of(S, 0.1 + (l - 0.5) * W0)) if (C.Clipper.Orientation(p)) ekle('taban', AY.hIlk, AY.iIlk, duz(p), W0, { cek: false });
    // --- ince boşluklar
    const boyunca = (u, L, k, hiz, a, w, o) => { const h = duz(u.p), d = [h[0], h[1]]; for (let q = 2; q < h.length; q += 2) if (Math.hypot(h[q] - d.at(-2), h[q + 1] - d.at(-1)) > 0.25) d.push(h[q], h[q + 1]); if (d.length < 4) return ekle(k, hiz, a, [d[0], d[1], d[0] + L, d[1]], w, o); d.push(d[0], d[1]); const r = [d[0], d[1]]; let kal = L; for (let q = 2; kal > 0; q += 2) { if (q >= d.length) q = 2; const l = Math.hypot(d[q] - d[q - 2], d[q + 1] - d[q - 1]); if (l < 1e-6) { kal -= 1e-3; continue; } const f = Math.min(1, kal / l); r.push(r.at(-2) + (d[q] - d[q - 2]) * f, r.at(-1) + (d[q + 1] - d[q - 1]) * f); kal -= l; } ekle(k, hiz, a, r, w, o); };
    if (bosluk.length) for (const u of yakinla(parca(ac(bosluk, 0.05)), dis[0]?.[0].X / Q || 0, dis[0]?.[0].Y / Q || 0)) { const L = u.ce / 2, w = u.al / L; if (L < 1.2 || w < 0.1) continue; boyunca(u, L, 'bosluk', AY.hBosluk, AY.iGenel, Math.max(0.2, Math.min(0.8, w + 0.04)), { cek: L > 6 }); }
    // --- dolgu
    const R = tek ? of(dis, -(SO / 2 - 0.02)) : dar.length ? ac(fark(of(S, -FIN), of(dar, 0.03)), 0.1) : of(S, -FIN), w0 = ilk ? W0 : WD, aci = (i & 1 ? 135 : 45) * Math.PI / 180;
    const doldur = (b, k, hiz, a, ara, w, o = {}) => { if (!b.length) return; let bir = true; for (const p of tara(b, o.aci ?? aci, ara, k === 'seyrek' && AY.dolgu < 0.7 ? 14 : 0)) { ekle(k, hiz, a, p, w, { dolgu: true, cek: false, ilkp: bir, ...o, aci: o.aci ?? aci }); bir = false; } if (!bir) yol.at(-1).cek = true; };
    if (R.length) {
      let up = R, dn = R, up4 = null; for (let k = 1; k <= TOP && up.length; k++) { if (k === TOP) up4 = up; if (!ayni(i, i + k)) up = kes(up, ic(i + k)); } for (let k = 1; k <= BOT && dn.length; k++) if (!ayni(i, i - k)) dn = kes(dn, ic(i - k));
      let sey = up.length && dn.length ? kes(up, dn) : []; sey = ac(sey, 0.35); sey = sey.filter(p => !C.Clipper.Orientation(p) || C.Clipper.Area(p) / Q / Q > 15 || AY.dolgu >= 1);
      const dolu = ac(fark(R, sey), 0.09), altta = u => dn.length > 0 && !dn.some(p => C.Clipper.PointInPolygon(u.p[0], p)) && dn !== R;
      if (dolu.length) {
        const te = i === kat - 1 && !komsu ? dolu : ac(fark(dolu, tum(i + 1)), 0.2), ko = ilk ? [] : ac(fark(dolu, alt), 0.3); let kal = ilk ? dolu : fark(fark(dolu, te), ko), kb = [];
        if (!ilk && AY.dolgu < 1 && up4?.length && dn.length) { kb = ac(kes(fark(up4, ic(i + TOP)), kes(dn, ic(i - BOT - 1))), 0.4); kal = fark(kal, kb); }
        doldur(ko, 'kopru', AY.hKopru, AY.iGenel, 0.45, 0, { kopru: true, sabit: true }); doldur(kb, 'kopru', AY.hKopru, AY.iGenel, 0.45, 0, { kopru: true, sabit: true });
        if (ilk) doldur(ac(kal, 0.05), 'taban', AY.hDolu, AY.iGenel, w0 - H0 * (1 - Math.PI / 4), w0); else { const gen = []; for (const u of parca(ac(kal, 0.05))) { const en = 2 * u.al / u.ce; if (en > 4) gen.push(u.p, ...u.delik); else if (en > 0.2 && u.al > 0.15) boyunca(u, u.al / Math.max(SD, Math.min(en, 0.6)), 'dolu', altta(u) ? 50 : 0.8 * AY.hDolu, AY.iGenel, Math.max(w0, Math.min(en, 0.6)), { cek: u.al > 0.5 }); } for (const u of parca(gen)) doldur([u.p, ...u.delik], 'dolu', AY.hDolu, AY.iGenel, SD, w0); } doldur(te, 'ust', AY.hUst, AY.iUst, ST, ilk ? W0 : WT);
      }
      if (sey.length && AY.dolgu > 0) {
        const n = DES.yon, a = SS / AY.dolgu * n / (DES.pay || 1);
        if (n === 1) doldur(sey, 'seyrek', AY.hDolgu, AY.iDolgu, a, WS, AY.dolgu > 0.7 ? {} : { adim: DES.adim, olcek: (DES.olcek || 1) / AY.dolgu });
        else for (let q = 0; q < n; q++) doldur(sey, 'seyrek', AY.hDolgu, AY.iDolgu, a, WS, { aci: Math.PI / 4 + q * Math.PI / n, kose: true, ilkp: !q }), q < n - 1 && yol.length && (yol.at(-1).cek = false);
      }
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
    let sabit = 0; const oy = []; let gmm = 0; const bag = q => (q / 4 | 0) % 4 === 3 ? 7.4 * 0.15 / AY.dolgu : 0.28;      // kesişen çizgiler duvarda ikişer ikişer birleşir: üç kısa, bir uzun bağ
    for (const y of yol) { let L = 0; const p = y.p; for (let q = 2; q < p.length; q += 2) L += y.kose && (q / 2) % 2 === 0 ? bag(q) : Math.hypot(p[q] - p[q - 2], p[q + 1] - p[q - 1]); y.L = L; gmm += L * y.m; if (y.sabit) sabit += L / y.v; else oy.push(y); if (y.cek) sabit += 0.05; }
    const sur = c => oy.reduce((s, y) => s + y.L / Math.min(y.v, c), sabit); let sinir = 1e9;
    if (sur(1e9) < MZ.katman) { let a = MZ.enAz, b = 500; if (sur(a) <= MZ.katman) sinir = a; else { for (let q = 0; q < 24; q++) { const m = (a + b) / 2; if (sur(m) > MZ.katman) a = m; else b = m; } sinir = a; } }
    // --- hareket
    const P = new Plan(A2L); P.k0 = 0; let x = null, y = null; const G = (dx, dy, dz = 0) => P.add(dx, dy, dz, 0, AY.hGezme, GA, 'gezme');
    const cek = (vx, vy) => { P.add(vx * 2, vy * 2, 0, -0.76, 147, A(6000), 'gezme'); P.add(0, 0, 0, -0.04, 30, A(6000), 'gezme'); };
    const git = (nx, ny, geri) => { const dx = nx - x, dy = ny - y, d = Math.hypot(dx, dy); if (geri && d > 1.5) { G(4.6, 6, 0.4); G(dx, dy); G(0, 0, -0.4); P.add(0, 0, 0, 0.8, 30, GA, 'gezme'); } else if (d > 0.02) P.add(dx, dy, 0, 0, AY.hGezme, geri === 2 ? A(250) : GA, 'gezme'); };
    const don = (p, a) => a === undefined ? p : p;        // dolgu yolları dönük eksendedir; gezme uzaklığı için yaklaşık yer yeter
    let cekili = true, bas = true, ort = false;
    if (yol.length) { const u = yol.at(-1), n = u.p.length, c = u.dolgu ? Math.cos(u.aci ?? aci) : 1, s = u.dolgu ? Math.sin(u.aci ?? aci) : 0; x = u.p[n - 2] * c - u.p[n - 1] * s; y = u.p[n - 2] * s + u.p[n - 1] * c; }      // önceki katman kabaca burada bitmiştir
    for (const yl of yol) {
      const p = yl.p, hz = yl.sabit ? yl.v : Math.min(yl.v, sinir), e = yl.m * MZ.oran / 2.405; let px = p[0], py = p[1];
      if (yl.dolgu) { const c = Math.cos(yl.aci ?? aci), s = Math.sin(yl.aci ?? aci); px = p[0] * c - p[1] * s; py = p[0] * s + p[1] * c; }
      if (cekili && !bas && !ort) { ort = true; G(0, (g.olcu[1] / 2 - y) * 0.9); y += (g.olcu[1] / 2 - y) * 0.9; }      // A2L her katmanda bir kez tablanın ortasından geçer
      if (yl.kisa) P.add(0.4, 0.45, 0, 0, AY.hGezme, A(250), 'gezme'); else if (!yl.devam) git(px, py, cekili || bas); bas = false; cekili = false;
      let vx = 1, vy = 0;
      let ad = 0;
      for (let q = 2; q < p.length; q += 2) {
        let dx = p[q] - p[q - 2], dy = p[q + 1] - p[q - 1]; const bagli = yl.dolgu && (q / 2) % 2 === 0;
        if (yl.kose) { if (bagli) { const l = bag(q); dx = dy = l * 0.7071; } else if ((q / 2 >> 1) & 1) { dy = Math.abs(dx); dx = 0; } }      // komşu çizgi dik açıyla döner
        const L = Math.hypot(dx, dy); if (L < 1e-6) continue; vx = dx / L; vy = dy / L;
        if (yl.adim && !bagli && L > 1) { let kal = L; while (kal > 0.01) { const s = yl.adim[ad++ % yl.adim.length], sx = s[0] * yl.olcek, sy = s[1] * yl.olcek, l = Math.min(kal, Math.hypot(sx, sy)), f = l / Math.hypot(sx, sy); P.add(sx * f, sy * f, 0, l * e, hz, yl.a, yl.k); kal -= l; } }
        else P.add(dx, dy, 0, L * e, hz, yl.a, yl.k);
      }
      const n = p.length; if (yl.dolgu) { const c = Math.cos(yl.aci ?? aci), s = Math.sin(yl.aci ?? aci); x = p[n - 2] * c - p[n - 1] * s; y = p[n - 2] * s + p[n - 1] * c; } else { x = p[n - 2]; y = p[n - 1]; }
      if (yl.cek) { cek(vx, vy); cekili = true; }
    }
    P.flush(); return { yol, t: P.total, g: gmm * MZ.oran * MZ.yog / 1000, by: P.by, S, sinir };
  }
  const askida = i => { if (!i) return 0; const A = fark(dilim(i), of(tum(i - 1), H * 1.73)); return A.length ? alan(ac(A, 0.2)) : 0; };
  return { katman, dilim, kat, askida };
}

/* Desteğin süresi, gerçek parçaların destekli ve desteksiz dilimlemesinden: ağaç destek alan ve yükseklikle, normal destek altındaki boşluğun hacmiyle büyür */
const destekHesap = (A, V, malzeme) => {
  if (A < 20 || V / A < 0.8) return { sn: 0, gram: 0 };
  const n = AY.destekDolu, sn = (n ? V * 0.0417 / n + A * 0.25 : 1.75 * Math.pow(V, 0.6)) * (malzeme === 'PETG' ? 1.25 : 1);      // n: normal destekte çizgi aralığı
  return { sn, gram: (n ? V * 0.00052 / n + A * 0.0013 : sn / 285) * MZ0.yog / 1.26 };
};

/* Bütün modelin süresi: düz yüzeylerin çevresi tek tek, değişmeyen bölgeler örneklenerek. Ara katmanların süresi iki yanındakilerden bulunur. */
function hesapla(g, malzeme, C, { simdi = () => Date.now(), ilerle, kopya = 1, destekli = AY.destek ?? true, komsu, katSn = KATSN } = {}) {
  const D = dilimleyici(g, malzeme, C, kopya, komsu), kat = g.kat, r = new Map(), al = i => { let x = r.get(i); if (!x) { const k = D.katman(i); r.set(i, x = { t: k.t, g: k.g, S: k.S, by: k.by, as: destekli ? D.askida(i) : 0 }); } return x; }, t0 = simdi();
  // Hangi katmanların hesaplanacağı yalnız modele bağlıdır: hızlı bilgisayar da yavaş telefon da aynı süreyi bulur.
  const ozel = new Set(), ekle = (a, b) => { for (let i = Math.max(0, a); i <= Math.min(kat - 1, b); i++) ozel.add(i); };
  ekle(0, BOT); ekle(kat - TOP - 1, kat - 1); if (komsu) { let s = 0; for (let k = 1; k < kat && s < 40; k++) if (!g.iz[k] !== !g.iz[k - 1]) { ekle(k - 1, k); s++; } }
  const agir = g.ucgen > 1.5e6, yuzler = []; for (let k = 1; k < kat; k++) { if (g.yuz.ust[k] > 4) yuzler.push([g.yuz.ust[k], k - TOP, k - 1]); if (g.yuz.alt[k] > 4) yuzler.push([g.yuz.alt[k], k - 1, k + BOT - 1]); }
  yuzler.sort((a, b) => b[0] - a[0]); for (const [, a, b] of yuzler) { if (ozel.size > (agir ? 30 : g.ucgen > 1e5 ? 70 : 120)) break; ekle(a, b); }
  // özel katmanların arasında kalan düz bölgeler eşit aralıkla örneklenir; bölgenin iki ucu her zaman hesaba girer
  const bolge = []; for (let i = 0; i < kat;) { if (ozel.has(i)) { i++; continue; } let j = i; while (j < kat && !ozel.has(j)) j++; bolge.push([i, j - 1]); i = j; }
  const N = agir ? 26 : g.ucgen > 1e5 ? 56 : 90, bos = bolge.reduce((s, [a, b]) => s + b - a + 1, 0), dizi = [...ozel];
  for (const [a, b] of bolge) { const n = Math.min(b - a + 1, Math.max(2, Math.round(N * (b - a + 1) / bos))); for (let q = 0; q < n; q++) dizi.push(n > 1 ? Math.round(a + (b - a) * q / (n - 1)) : a); }
  let n = 0; for (const i of dizi) { al(i); if (ilerle && !(++n & 3)) ilerle(n / dizi.length); }
  const s = [...r.keys()].sort((a, b) => a - b), t = new Float64Array(kat); let gr = 0, ask = 0, askV = 0; const by = {};
  for (let q = 0; q < s.length; q++) { const i = s[q], x = r.get(i), w = (q ? (i - s[q - 1] - 1) / 2 : 0) + 1 + (q < s.length - 1 ? (s[q + 1] - i - 1) / 2 : 0); gr += x.g * w; if (x.as > 0.5) { ask += x.as * w; askV += x.as * w * (H0 + i * H); } for (const k in x.by) by[k] = (by[k] || 0) + x.by[k] * w; t[i] = x.t; if (q < s.length - 1) { const j = s[q + 1], y = r.get(j); for (let k = i + 1; k < j; k++) t[k] = x.t + (y.t - x.t) * (k - i) / (j - i); } }
  let sn = HAZIRLIK; for (let i = 0; i < kat; i++) sn += t[i] = t[i] * AYAR + katSn; return { sn, gram: gr, kat, t, by, D, destek: destekHesap(ask, askV, malzeme).sn, destekGram: destekHesap(ask, askV, malzeme).gram, ask, askV, islenen: s.length, ms: simdi() - t0 };
}

/* Sayfayla konuşma: model bir kez hazırlanır, süre hesabı ve tek katman çizimi istek üzerine yapılır. */
const TUR = { dis: 0, cikinti: 0, ic: 1, bosluk: 1, seyrek: 2, taban: 3, dolu: 3, ust: 3, kopru: 3 };
// Renk değişimi: AMS'in filamenti çekip yenisini sürmesi, temizlemesi ve temizleme kulesi
const RENKSN = 62, KULESN = 2.6, RENKGR = 0.35;
function renkDegisimi(gorunen, kat) {                    // gorunen: her rengin bulunduğu katmanlar
  let simdi = -1, say = 0, son = -1;
  for (let i = 0; i < kat; i++) { const v = gorunen.map((x, q) => x[i] ? q : -1).filter(q => q >= 0); if (!v.length) continue; const s = gorunen.map((x, q) => x[i + 1] ? q : -1).filter(q => q >= 0);
    const n = v.length - 1 + (simdi >= 0 && !v.includes(simdi) ? 1 : 0); if (n) son = i; say += n; if (v.length > 1) simdi = v.find(q => q !== simdi && s.includes(q)) ?? v.find(q => q !== simdi); else simdi = v[0]; }
  return { say, sn: say ? say * RENKSN + (son + 1) * KULESN : 0, gram: say * RENKGR + (son + 1) * 0.012 };
}
let govde = null, bambu = null, bolum = null, sonuc = null;
self.onmessage = ({ data: m }) => {
  try {
    if (m.tip === 'model') { govde = m.pos; bambu = m.ayar || null; bolum = m.bolum?.length ? m.bolum : null; sonuc = null; return; }
    if (m.tip === 'hesap') {
      sonuc = null; const pos = m.carpan === 1 ? govde : Float32Array.from(govde, v => v * m.carpan), C = ClipperLib, temel = ayarOku(bambu);
      const topla = d => { if (d.length === 1 && d[0][0] === 0 && d[0][1] === pos.length) return pos; const p = new Float32Array(d.reduce((s, [a, b]) => s + b - a, 0)); let y = 0; for (const [a, b] of d) { p.set(pos.subarray(a, b), y); y += b - a; } return p; };
      // bolum: [{ tabla, renk, ozel, d: [[baş, son]…], boya }]. Her tabla ayrı basılır; aynı tablada her renk ve her özel ayar ayrı gövdedir.
      const B = bolum || [{ tabla: 0, renk: 0, ozel: null, d: [[0, pos.length]] }], tablalar = [...new Set(B.map(x => x.tabla))]; let x = null, q = 0, degisim = 0; const katH = [];
      const ekle = (y, h, h0) => { if (!x) { x = y; x.renkSn = 0; katH[0] = h; katH[1] = h0; return; }
        const yer = i => Math.max(0, Math.round((h0 + i * h - katH[1]) / katH[0])), n = yer(y.kat - 1) + 1; if (n > x.kat) { const t = new Float64Array(n); t.set(x.t); x.t = t; x.kat = n; } for (let i = 0; i < y.kat; i++) x.t[yer(i)] += y.t[i]; x.gram += y.gram; x.destek += y.destek; x.destekGram += y.destekGram; };
      for (const T of tablalar) {
        const hac = B.filter(y => y.tabla === T), kume = new Map(); for (const y of hac) { const k = y.ozel?.layer_height || ''; kume.set(k, [...(kume.get(k) || []), y]); }
        for (const K of kume.values()) {
          kur(ayarOku(bambu ? { ...bambu, ...K[0].ozel, __filament: K[0].renk || 1 } : null), m.malzeme);
          const hep = K.length > 1 ? hazirla(topla(K.flatMap(y => y.d)), C) : null, komsu = hep && dilimleyici(hep, m.malzeme, C).dilim, gorunen = new Map(); let ilk = true, enKat = 0;
          for (const y of K) {
            kur(ayarOku(bambu ? { ...bambu, ...y.ozel, __filament: y.renk || 1 } : null), m.malzeme);
            const g = hazirla(topla(y.d), C, hep?.kok), s = hesapla(g, m.malzeme, C, { komsu, katSn: ilk ? KATSN : 0, kopya: B.length > 1 ? 1 : m.kopya, ilerle: o => self.postMessage({ tip: 'ilerleme', no: m.no, o: (q + o) / B.length }) });
            ilk = false; q++; enKat = Math.max(enKat, s.kat); const v = gorunen.get(y.renk) || []; for (let i = 0; i < s.kat; i++) if (g.iz[i]) v[i] = 1; gorunen.set(y.renk, v);
            // boyanmış yüzey: renk yüzeyden birkaç katman içeri işler
            for (const [r, a, b] of y.boya || []) { const v2 = gorunen.get('b' + r) || [], z = g.kok[2] / m.carpan, k0 = katZ((a - z) * m.carpan), k1 = katZ((b - z) * m.carpan); for (let i = Math.max(0, k1 - k0 < 2 ? k0 - TOP : k0); i <= Math.min(s.kat - 1, k1 - k0 < 2 ? Math.max(k0 - 1, 0) : k1); i++) v2[i] = 1; gorunen.set('b' + r, v2); }
            ekle(s, H, H0);
          }
          if (gorunen.size > 1) { const r = renkDegisimi([...gorunen.values()], enKat); degisim += r.say; x.gram += r.gram; for (let i = 0; i < enKat; i++) x.t[Math.min(x.kat - 1, i)] += r.sn / enKat; }
        }
      }
      const tek = B.length > 1; kur(temel, m.malzeme); const D = tek ? dilimleyici(hazirla(pos, C), m.malzeme, C) : x.D, t = new Float32Array(x.kat); let s = 0; for (let i = 0; i < x.kat; i++) t[i] = s += x.t[i];
      sonuc = { no: m.no, D };
      self.postMessage({ tip: 'sonuc', no: m.no, hazirlik: HAZIRLIK * tablalar.length, tabla: tablalar.length, degisim, baski: s, gram: x.gram, destek: x.destek, destekGram: x.destekGram, kat: x.kat, t, h: katH[0], h0: katH[1],
        ayar: { dosyadan: !!temel, a2l: temel ? temel.a2l : true, kat: H, duvar: LOOPS, dolgu: AY.dolgu, destek: AY.destek ?? null, vazo: !!AY.vazo, ozel: B.some(y => y.ozel && Object.keys(y.ozel).length) } }, [t.buffer]); return;
    }
    if (m.tip === 'katman') {
      if (!sonuc || sonuc.no !== m.no) return;
      const r = sonuc.D.katman(m.i), P = [], K = [];
      for (const y of r.yol || []) { const c = y.dolgu ? Math.cos(y.aci) : 1, s = y.dolgu ? Math.sin(y.aci) : 0, p = y.p, k = TUR[y.k] ?? 3; for (let q = 2; q < p.length; q += 2) { P.push(p[q - 2] * c - p[q - 1] * s, p[q - 2] * s + p[q - 1] * c, p[q] * c - p[q + 1] * s, p[q] * s + p[q + 1] * c); K.push(k); } }
      const a = Float32Array.from(P), b = Uint8Array.from(K); self.postMessage({ tip: 'katman', no: m.no, i: m.i, yol: a, tur: b }, [a.buffer, b.buffer]);
    }
  } catch (e) { self.postMessage({ tip: 'hata', no: m.no, neden: String(e && e.message || e) }); }
};
