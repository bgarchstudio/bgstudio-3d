/* BG Studio 3D — /litofan-lamba/ müşteri tasarım sayfası (v3.3.116)
   Fotoğraflar tarayıcıda işlenir. "Gönder" denince kareler tek JPG olarak teklif formuyla aynı
   özel Drive klasörüne yüklenir ve WhatsApp mesajı hazırlanır. O JPG Litofan Stüdyo'ya bırakılınca sipariş açılır. */
import { FINE, rawLight, heightGrid, innerCount, luminance, facePixels, fitZoom, createLamp, makeSheet, sheetName, randomCode, numara, numaraYaz, NUMARA_HATA, servis } from './litofan-lamba.js';
import * as dokun from './litofan-dokun.js';

const root = document.querySelector('[data-litofan]');
const $ = id => document.getElementById('ltf-' + id);
const WA = 'https://wa.me/905302466903?text=';
const NAMES = ['Ön', 'Sağ', 'Arka', 'Sol', 'Üst'];
const MAX_SIDE = 1800;                                   // telefonda bellek için: fotoğraf açılırken küçültülür
const fresh = () => ({ zoom: 1, ox: 0, oy: 0, bright: 1, contrast: 1 });
const faces = NAMES.map(() => ({ img: null, url: '', yon: 0, ...fresh() }));     // yon: üst fotoğrafın baktığı yüz (0 Ön, 1 Sağ, 2 Arka, 3 Sol)
const samples = [];
let count = 5, active = 0, own = false, replacing = false, sent = null, sending = false;
const code = 'LT-' + randomCode(4);
const note = $('status').innerHTML;
const say = (text, bad = false) => { if (text) $('status').textContent = text; else $('status').innerHTML = note; $('status').classList.toggle('is-bad', bad); $('status').classList.toggle('is-note', Boolean(text)); };

// ---------- lamba ----------
const wide = matchMedia('(min-width: 901px)');
let lamp = null, assembly = null, lit = null;
const eksik = new Set();                                 // montaj sahnesi kurulurken değişen yüzler; kurulunca tazelenir
const slow = setTimeout(() => { $('loading').hidden = false; }, 6000);        // yavaş bağlantıda neden dönmediğini söyle
const rest = () => new Promise(r => setTimeout(r));                          // ağır işlerin arasında dokunuşlara sıra gelsin
// Hazır fotoğraf görünürken sayfa önce kullanılabilir olur; 3B sahne ondan sonra kurulur.
const idle = new Promise(r => { const go = () => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); });
function build() { try {
  // Litofan Stüdyo'daki odanın aynısı; geometriyi açamayan eski tarayıcıda bulanık oda görseliyle devam eder
  const o = root.dataset.oda, uc = 'DecompressionStream' in window;
  lamp = createLamp($('canvas'), {
    studio: uc, room: uc ? { geo: o + 'sahne.bin', isik: o + 'gun.webp', aksam: o + 'aksam.webp', masa: o + 'masa.webp' } : root.dataset.room,
    wood: root.dataset.wood, embedded: true, dokun,
    inset: () => { const alt = wide.matches ? 64 : Math.min(60, Math.max(0, $('canvas').parentElement.clientHeight - 240)); return serit ? { top: 52, bottom: Math.max(0, alt - 52) } : { bottom: alt }; },
  });
} catch (err) {
  console.warn('[Litofan]', err); clearTimeout(slow); $('loading').hidden = false;
  $('loading').textContent = 'Bu cihazda 3B önizleme açılamadı. Fotoğraflarını yine de yerleştirip gönderebilirsin.';
} }
let serit = false;                                       // yön şeridi lambanın üstündeyken lamba aynı boyda kalıp aşağı kayar
function yerAc() { const v = $('yon').offsetParent !== null; if (v !== serit) { serit = v; lamp?.resize(); } }
function paint(i) {
  if (!lamp) return;
  const n = innerCount(FINE), f = own ? faces[i] : samples[i];
  lamp.setHeights(i, heightGrid(i, f?.img ? luminance(f, n) : null, n, FINE, 0.7));
  if (assembly) assembly.refresh(i); else eksik.add(i);
}

// ---------- montaj bölümü: yaklaşınca yüklenir, seçilen fotoğrafları ve modeli kullanır ----------
function facePhoto(i) {
  const px = 384, cv = document.createElement('canvas'), f = own ? faces[i] : samples[i]; cv.width = cv.height = px;
  const ctx = cv.getContext('2d'); ctx.fillStyle = '#d9d2c8'; ctx.fillRect(0, 0, px, px);
  if (f?.img) {
    const im = facePixels(f, px), d = im.data;
    for (let k = 0; k < d.length; k += 4) d[k] = d[k + 1] = d[k + 2] = 0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2];
    ctx.putImageData(im, 0, 0);
  }
  return cv;
}
function watchAssembly() {
  const el = document.querySelector('[data-ltf-montaj]'); if (!el) return;
  const near = new IntersectionObserver(async e => {
    if (!e.at(-1).isIntersecting) return; near.disconnect();
    await new Promise(r => window.requestIdleCallback ? requestIdleCallback(r, { timeout: 2500 }) : setTimeout(r, 200));
    try {
      const { mountAssembly } = await import('./litofan-montaj.js'), ilk = count; eksik.clear();
      assembly = await mountAssembly(el, { photo: facePhoto, count }); eksik.forEach(i => assembly.refresh(i)); if (count !== ilk) assembly.model(count);
    }
    catch (err) { console.warn('[Litofan] montaj', err); el.classList.add('is-static'); }      // çizilmiş görsel ve parça listesi kalır
  }, { rootMargin: '900px 0px' });
  near.observe(el);
}
const paintAll = async () => { for (let i = 0; i < 5; i++) { paint(i); await rest(); } };
const open = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error('acilmadi')); im.src = src; });
idle.then(async () => {
  build(); if (!lamp) return;
  lamp.setTop(count === 5); if (lit !== null) lamp.setLed(lit); if (active) lamp.focus(active);       // sahne kurulmadan yapılan seçimler
  await Promise.all(root.dataset.samples.split(' ').map((s, i) => open(s).then(img => { samples[i] = { img, ...fresh() }; }, () => {})));
  for (const f of [0, 1, 4]) { await rest(); rawLight(FINE, f); }
  await paintAll(); await lamp.ready;
  watchAssembly(); clearTimeout(slow); $('loading').hidden = true;
  requestAnimationFrame(() => requestAnimationFrame(() => { root.classList.add('is-ready'); hint(); }));   // hazır fotoğrafın üstüne ilk tam kare gelir
});
// ---------- "çevir" ipucu: ilk sürüklemeye kadar yazı durur, lamba görünürken en çok iki kez kendi salınır ----------
function hint() {
  const cv = $('canvas'), el = $('turn'); let x = null, kez = 0, saat = 0;
  const seen = new IntersectionObserver(e => {
    clearTimeout(saat); if (!e.at(-1).isIntersecting) return;
    const git = () => { if (kez++ < 2) { lamp.tanit(); saat = setTimeout(git, 11000); } }; saat = setTimeout(git, 1200);
  }, { threshold: 0.6 });
  const bitir = () => { clearTimeout(saat); seen.disconnect(); };
  cv.addEventListener('pointerdown', e => { x = [e.clientX, e.clientY]; clearTimeout(saat); });
  cv.addEventListener('pointermove', e => { if (x && Math.hypot(e.clientX - x[0], e.clientY - x[1]) > 24) { el.classList.add('is-done'); x = null; bitir(); } });
  addEventListener('pointerup', () => { x = null; });
  $('faces').addEventListener('click', bitir); $('file').addEventListener('change', bitir);
  seen.observe(cv);
}
function light(on) {
  lit = on; lamp?.setLed(on);
  $('on').setAttribute('aria-pressed', String(on)); $('off').setAttribute('aria-pressed', String(!on));
}
$('on').addEventListener('click', () => light(true));
$('off').addEventListener('click', () => light(false));

// ---------- telefonda tek ekran: lamba üstte sabit kalır, altında üç adım açılır (Model, Fotoğraf, Gönder) ----------
const calm = matchMedia('(prefers-reduced-motion: reduce)');
function step(n) {
  root.dataset.step = n; [...$('steps').children].forEach((b, i) => i + 1 === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')); yerAc();
  if (wide.matches) return;
  const fark = root.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollMarginTop);
  if (Math.abs(fark) > 2) root.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });      // araç ekrana tam oturur
}
[...$('steps').children].forEach((b, i) => b.addEventListener('click', () => step(i + 1)));
$('next').addEventListener('click', () => { step(2); if (missing() === count) $('pick').click(); });
$('done').addEventListener('click', () => step(3));
const ekranda = new Set(), arac = new IntersectionObserver(es => {      // araç ya da montaj ekrandayken yüzen düğmeler çekilir
  for (const e of es) ekranda[e.isIntersecting ? 'add' : 'delete'](e.target);
  document.body.classList.toggle('ltf-arac', ekranda.size > 0);
}, { rootMargin: '-35% 0px -64% 0px' });
for (const b of [root, document.querySelector('[data-ltf-montaj]')]) if (b) arac.observe(b);
if (!wide.matches) document.querySelector('.ltf-faq details[open]')?.removeAttribute('open');      // telefonda bütün sorular bir ekranda görünsün

// ---------- yüzler ----------
// boş yüz: küpün hangi yüzü olduğunu gösteren küçük çizim (ön, sağ, arka, sol, üst)
const YUZ = ['4,7.5 12,12 12,21 4,16.500', '12,12 20,7.500 20,16.500 12,21', '12,3 20,7.500 20,16.500 12,12', '12,3 4,7.500 4,16.500 12,12', '12,3 20,7.500 12,12 4,7.500'];
const kup = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon class="y" points="${YUZ[i]}"/><path d="M12 3 20 7.500v9L12 21l-8-4.500v-9Z${i === 2 || i === 3 ? 'M12 3v9M4 16.500 12 12l8 4.500' : 'M4 7.500 12 12l8-4.500M12 12v9'}"/></svg>`;
const used = () => faces.slice(0, count);
const missing = () => used().filter(f => !f.img).length;
function render() {
  const box = $('faces'), focused = box.contains(document.activeElement);
  box.replaceChildren(...used().map((f, i) => {
    const b = document.createElement('button'), t = document.createElement('span');
    b.type = 'button'; b.setAttribute('aria-pressed', String(i === active));
    b.setAttribute('aria-label', `${NAMES[i]} yüz${f.img ? '' : ', boş'}`);
    if (f.img) t.style.backgroundImage = `url("${f.url}")`; else t.innerHTML = kup(i);
    b.append(t, NAMES[i]);
    b.addEventListener('click', () => { active = i; render(); lamp?.focus(i); if (!f.img && !wide.matches) $('pick').click(); });      // telefonda boş yüze dokunmak doğrudan fotoğraf seçtirir
    return b;
  }));
  if (focused) box.children[active]?.focus();
  const f = faces[active], left = missing();
  $('edit').hidden = !f.img;
  $('drop').hidden = left === 0; $('drop').classList.toggle('is-small', left < count && Boolean(f.img)); $('done').hidden = left > 0;
  $('count').textContent = `${count - left}/${count}`; $('next').textContent = left === count ? 'Fotoğraf seç' : 'Devam et';
  $('pick').textContent = left === count ? 'Fotoğraf seç' : `Kalan ${left} fotoğrafı seç`;
  $('sample').hidden = own;
  $('yon').hidden = active !== 4 || !f.img;
  yerAc();
  if (f.img) {
    $('zoom').min = fitZoom(f.img);
    for (const k of ['zoom', 'bright', 'contrast']) $(k).value = f[k];
    showFit(); drawCrop();
  }
}
function showFit() {
  const f = faces[active], fit = fitZoom(f.img), whole = f.zoom < 0.995, tall = f.img.height > f.img.width;
  $('fit').hidden = fit > 0.97;
  $('fill').setAttribute('aria-pressed', String(!whole)); $('whole').setAttribute('aria-pressed', String(whole));
  $('fit-text').textContent = whole ? 'Boş kalan kısım fotoğrafın bulanık devamıyla dolar.'
    : `${tall ? 'Dikey' : 'Yatay'} fotoğrafın ${tall ? 'üstünden ve altından' : 'yanlarından'} bir bölüm dışarıda kalır. Sürükleyerek görünecek yeri seç.`;
}
function setZoom(z) { Object.assign(faces[active], { zoom: z, ox: 0, oy: 0 }); $('zoom').value = z; showFit(); refresh(); }
$('fill').addEventListener('click', () => setZoom(1));
$('whole').addEventListener('click', () => setZoom(fitZoom(faces[active].img)));
// üst fotoğraf: hangi yüzden bakınca düz görünsün; lamba, kadraj, küçük resim, montaj ve gönderilen dosya birlikte döner
function kucuk(f) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d'); cv.width = cv.height = 120;
  ctx.translate(60, 60); ctx.rotate(-f.yon * Math.PI / 2); ctx.drawImage(f.mini, -60, -60); f.url = cv.toDataURL('image/jpeg', 0.85);
}
let tur = 0;
$('yon').addEventListener('click', () => {                // her basışta saat yönünde çeyrek tur
  const f = faces[4]; f.yon = (f.yon + 3) % 4; $('yon').firstElementChild.style.transform = `rotate(${++tur * 90}deg)`;
  kucuk(f); changed(); render(); paint(4);               // lamba durduğu yerde kalır, yalnızca görsel döner
});
function changed() { sent = null; if (!sending) say(''); }

async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await open(url), k = Math.min(1, MAX_SIDE / Math.max(im.naturalWidth, im.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
    const ctx = cv.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, 0, 0, cv.width, cv.height);
    const th = document.createElement('canvas'), s = Math.max(120 / cv.width, 120 / cv.height);
    th.width = th.height = 120;
    th.getContext('2d').drawImage(cv, (120 - cv.width * s) / 2, (120 - cv.height * s) / 2, cv.width * s, cv.height * s);
    return { img: cv, mini: th };
  } finally { URL.revokeObjectURL(url); }
}
async function add(files) {
  const list = [...files]; if (!list.length) return;
  let targets;
  if (replacing) targets = [active];
  else {
    const order = Array.from({ length: count }, (_, k) => (active + k) % count);
    targets = order.filter(i => !faces[i].img);
    if (!targets.length) targets = [active];
  }
  replacing = false;
  const bad = [], first = targets[0];
  let placed = 0;
  for (const file of list) {
    if (placed >= targets.length) break;
    try {
      const got = await shrink(file), i = targets[placed];
      Object.assign(faces[i], got, fresh()); kucuk(faces[i]); placed++;
      if (!own) { own = true; paintAll(); } else paint(i);
      active = i; changed(); render();
    } catch { bad.push(file.name); }
  }
  if (placed) { active = first; lamp?.focus(active); render(); step(2); }
  if (bad.length) say(`${bad.join(', ')} açılamadı. JPG ya da PNG olarak seç.`, true);
  else if (list.length > targets.length) say(`Bu modelde ${count} yüz var; fazla fotoğraflar eklenmedi.`);
}
$('pick').addEventListener('click', () => { $('file').multiple = true; $('file').click(); });
$('replace').addEventListener('click', () => { replacing = true; $('file').multiple = false; $('file').click(); });
$('file').addEventListener('cancel', () => { replacing = false; });
$('file').addEventListener('change', e => { const files = [...e.target.files]; e.target.value = ''; add(files); });
$('remove').addEventListener('click', () => {
  Object.assign(faces[active], { img: null, mini: null, url: '', yon: 0 }, fresh());
  if (!faces.some(f => f.img)) { own = false; paintAll(); } else paint(active);
  changed(); render(); $('faces').children[active].focus();
});
$('reset').addEventListener('click', () => { Object.assign(faces[active], fresh(), { yon: 0 }); kucuk(faces[active]); changed(); render(); paint(active); });
root.addEventListener('dragover', e => { e.preventDefault(); root.classList.add('is-over'); });
root.addEventListener('dragleave', e => { if (!root.contains(e.relatedTarget)) root.classList.remove('is-over'); });
root.addEventListener('drop', e => { e.preventDefault(); root.classList.remove('is-over'); add(e.dataTransfer.files); });
for (const r of document.querySelectorAll('input[name="ltf-model"]')) r.addEventListener('change', () => {
  count = Number(r.value); if (active >= count) { active = 0; lamp?.focus(0); }
  lamp?.setTop(count === 5); assembly?.model(count); changed(); render();
});

// ---------- kadraj ----------
const crop = $('crop'), cctx = crop.getContext('2d'), tmp = document.createElement('canvas');
function drawCrop() {
  const px = 280, im = facePixels(faces[active], px), d = im.data;
  for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  tmp.width = tmp.height = px; tmp.getContext('2d').putImageData(im, 0, 0);
  cctx.imageSmoothingQuality = 'high'; cctx.drawImage(tmp, 0, 0, crop.width, crop.height);
}
let queued = false;
function refresh() {
  changed(); if (queued) return; queued = true;
  requestAnimationFrame(() => { queued = false; if (faces[active].img) { drawCrop(); paint(active); } });
}
for (const k of ['zoom', 'bright', 'contrast']) $(k).addEventListener('input', e => { faces[active][k] = Number(e.target.value); showFit(); refresh(); });
function kaydir(dx, dy) {                                // kadraj çevrilmiş görünürken de fotoğraf parmağın gittiği yöne gider
  const f = faces[active]; for (let k = 0; k < f.yon; k++) [dx, dy] = [-dy, dx];
  f.ox += dx; f.oy += dy; refresh();
}
let grab = null;
crop.addEventListener('pointerdown', e => { if (grab) return; grab = { id: e.pointerId, x: e.clientX, y: e.clientY }; crop.setPointerCapture(e.pointerId); $('edit').classList.add('is-moved'); });
crop.addEventListener('pointermove', e => {
  if (!grab || grab.id !== e.pointerId) return;
  const w = crop.getBoundingClientRect().width;
  kaydir((e.clientX - grab.x) / w, (e.clientY - grab.y) / w); grab.x = e.clientX; grab.y = e.clientY;
});
for (const t of ['pointerup', 'pointercancel']) crop.addEventListener(t, () => { grab = null; });
crop.addEventListener('keydown', e => {
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
  e.preventDefault(); kaydir(d[0] * 0.02, d[1] * 0.02);
});

// ---------- gönder ----------
const base64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
async function upload(blob, name, tel) {
  const res = await fetch(root.dataset.uploadEndpoint, {
    method: 'POST', signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ name: sheetName(name, code, tel), type: 'image/jpeg', data: await base64(blob), ref: code.replace('-', ''), customer: name, last: true, count: 1 }),
  });
  const d = await res.json();
  if (d.error || !d.folder) throw new Error(d.error || 'yanıt boş');
  servis({ is: 'yeni' }, true).catch(() => {});             // BG Studio'nun telefonuna "yeni sipariş" bildirimi; olmazsa gönderim etkilenmez
  return window.bgKlasorAdi(name, code);                    // WhatsApp mesajına Drive bağlantısı değil klasörün adı yazılır
}
function save(blob, name, tel) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = sheetName(name, code, tel);
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const tamam = () => {                                     // dolu ve geçerli alanın simgesi onay işaretine döner
  $('name').parentElement.classList.toggle('is-ok', $('name').value.trim().length > 1); $('phone').parentElement.classList.toggle('is-ok', Boolean(numara($('phone').value)));
};
$('name').addEventListener('input', () => { $('name').removeAttribute('aria-invalid'); tamam(); changed(); });
$('phone').addEventListener('input', () => { $('phone').removeAttribute('aria-invalid'); tamam(); changed(); });
$('phone').addEventListener('change', () => {              // alandan çıkınca okunur biçime döner, eksikse hemen söylenir
  const v = $('phone').value.trim(); if (!v) return;
  if (numara(v)) $('phone').value = numaraYaz(v); else if (!sending) { $('phone').setAttribute('aria-invalid', 'true'); say(NUMARA_HATA, true); }
});
$('form').addEventListener('submit', async e => {
  e.preventDefault(); if (sending) return;
  const name = $('name').value.replace(/[\\/:*?"<>|·]+/g, ' ').replace(/\s+/g, ' ').trim(), left = missing();
  if (left) {
    active = used().findIndex(f => !f.img); render(); step(2);
    say(left === count ? 'Önce fotoğraflarını seç.' : `${left} fotoğraf daha ekle: ${used().map((f, i) => f.img ? '' : NAMES[i]).filter(Boolean).join(', ')}.`, true);
    $('faces').children[active].focus(); return;
  }
  if (name.length < 2) { step(3); say('Tasarımını adınla kaydedelim: adını yaz.', true); $('name').setAttribute('aria-invalid', 'true'); $('name').focus(); return; }
  const tel = numara($('phone').value);
  if (!tel) { step(3); say($('phone').value.trim() ? NUMARA_HATA : 'WhatsApp numaranı yaz; teslim süresini oradan yazacağız.', true); $('phone').setAttribute('aria-invalid', 'true'); $('phone').focus(); return; }
  const tab = window.open('about:blank', '_blank');       // tıklama anında açılır; yükleme bitince WhatsApp'a gider
  sending = true; $('submit').disabled = true; $('submit').textContent = 'Gönderiliyor…'; say('Tasarımın yükleniyor, bu birkaç saniye sürebilir.');
  let blob = null;
  try {
    if (!sent) { blob = await makeSheet(used()); sent = { folder: await upload(blob, name, tel) }; }
  } catch (err) { console.warn('[Litofan] yükleme', err); sent = null; }
  const lines = ['Merhaba BG Studio, litofan lambamı sitenizde tasarladım.', '', `Ad: ${name}`, `Telefon: ${numaraYaz(tel)}`,
    `Model: ${count === 5 ? '5 fotoğraf (4 yan ve üst)' : '4 fotoğraf (üstü kapalı)'}`, `Fiyat: ${document.querySelector('input[name="ltf-model"]:checked').dataset.price} (kargo hariç)`, `Tasarım kodu: ${code}`];
  if (sent) lines.push(`Tasarımın klasörü: ${sent.folder}`); else lines.push('Tasarım dosyasını bu sohbete ekliyorum.');
  lines.push('', 'Teslim süresini öğrenebilir miyim?');
  const url = WA + encodeURIComponent(lines.join('\n'));
  if (!sent && blob) save(blob, name, tel);
  window.bgSay?.('whatsapp');
  if (tab && !tab.closed) { tab.opener = null; tab.location.href = url; } else location.href = url;
  sending = false; $('submit').disabled = false; $('submit').textContent = 'Tasarımı WhatsApp’tan gönder';
  if (sent) say(`Tasarımın bize ulaştı (${code}). WhatsApp’ta mesajı göndermen yeterli.`);
  else say('Tasarım otomatik yüklenemedi. Cihazına indirdik; WhatsApp sohbetine ekle.', true);
});
render();
/* v3.3.173: ana sayfadaki tasarım alanında seçilen yüz sayısı ve fotoğraflar; cihazdan okunur, alınınca silinir */
if (/^#foto[45]$/.test(location.hash)) (async () => {
  if (location.hash === '#foto4') document.querySelector('input[name="ltf-model"][value="4"]')?.click();
  history.replaceState(null, '', location.pathname);
  const c = await caches.open('bg-lamba-foto'), files = [];
  for (const q of await c.keys()) files.push(new File([await (await c.match(q)).blob()], 'Fotoğraf ' + (files.length + 1)));
  await caches.delete('bg-lamba-foto'); add(files);
})().catch(() => {});
