/* Maket ölçek hesaplayıcı. Çizim izometriktir; maket, A4 kâğıt (21 × 29,7 cm) ve zemin kareleri aynı ölçekte çizilir. */
(() => {
  const root = document.querySelector('[data-olcek]');
  if (!root) return;
  const $ = id => document.getElementById('ok-' + id);
  const svg = root.querySelector('.ok-svg');
  const error = $('error');
  const result = root.querySelector('.ok-result');
  const wa = root.querySelector('[data-ok-wa]');
  const radios = [...root.querySelectorAll('[name="ok-scale"]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const names = { en: 'En', boy: 'Boy', yuk: 'Yükseklik' };

  const read = el => {
    let t = el.value.trim().replace(/\s/g, '');
    if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');           // 1.250,5
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');           // 1.250
    const n = /^\d*\.?\d+$/.test(t) ? Number(t) : NaN;
    return n > 0 ? n : NaN;
  };
  const fmt = (n, d = n < 1 ? 2 : 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: d });
  const scaleOf = r => r.value === 'ozel' ? Math.round(read($('ozel'))) : Number(r.value);
  const current = () => scaleOf(radios.find(r => r.checked));

  // ---- çizim
  const C = Math.cos(Math.PI / 6), S = .5;
  const flat = (x, y, z = 0) => [(x - y) * C, (x + y) * S - z];
  const draw = (a, b, h, storey) => {
    const big = Math.max(a, b, h), gap = Math.max(5, big * .22);
    const px = a + gap, right = px + 21, front = Math.max(b, 29.7);
    const cell = Math.max(right, front) > 260 ? 100 : 10;
    const m = gap * .8, x0 = -m, x1 = right + m, y0 = -m, y1 = front + m;
    const pts = [flat(x0, y0), flat(x1, y0), flat(x1, y1), flat(x0, y1), flat(0, 0, h)];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys), w = Math.max(...xs) - minX, t = Math.max(...ys) - minY;
    const k = Math.min(680 / w, 400 / t), ox = (720 - w * k) / 2 - minX * k, oy = 40 + (400 - t * k) / 2 - minY * k;
    const P = (x, y, z) => { const [u, v] = flat(x, y, z); return [+(u * k + ox).toFixed(1), +(v * k + oy).toFixed(1)]; };
    const poly = (cls, ...p) => `<polygon class="${cls}" points="${p.map(q => q.join()).join(' ')}"/>`;
    const line = (cls, p, q) => `<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
    const text = (p, s, anchor = 'middle', cls = '') => `<text class="${cls}" x="${p[0]}" y="${p[1]}" text-anchor="${anchor}">${s}</text>`;
    let o = '';
    for (let x = Math.ceil(x0 / cell) * cell; x <= x1; x += cell) o += line('g', P(x, y0, 0), P(x, y1, 0));
    for (let y = Math.ceil(y0 / cell) * cell; y <= y1; y += cell) o += line('g', P(x0, y, 0), P(x1, y, 0));
    // A4
    o += poly('a4', P(px, 0, 0), P(right, 0, 0), P(right, 29.7, 0), P(px, 29.7, 0));
    if (21 * k > 46) { const q = P(px + 10.5, 14.85, 0); o += text([q[0], q[1] + 5], 'A4', 'middle', 'a4t'); }
    // gölge ve kütle
    o += poly('sh', P(0, b, 0), P(a, b, 0), P(a, 0, 0), P(a + gap * .5, gap * .22, 0), P(a + gap * .5, b + gap * .22, 0), P(gap * .5, b + gap * .22, 0));
    o += poly('l', P(0, b, 0), P(a, b, 0), P(a, b, h), P(0, b, h)) + poly('r', P(a, b, 0), P(a, 0, 0), P(a, 0, h), P(a, b, h)) + poly('t', P(0, 0, h), P(a, 0, h), P(a, b, h), P(0, b, h));
    if (storey * k > 4) for (let z = storey; z < h - storey * .2; z += storey) o += line('f', P(0, b, z), P(a, b, z)) + line('f', P(a, b, z), P(a, 0, z));
    // ölçüler
    const d = 15 / k, A = P(0, b + d, 0), B = P(a, b + d, 0), H0 = P(0, b, 0), H1 = P(0, b, h);
    o += line('d', A, B) + line('d', [H0[0] - 13, H0[1]], [H1[0] - 13, H1[1]]);
    o += text([(A[0] + B[0]) / 2 - 8, (A[1] + B[1]) / 2 + 20], fmt(a) + ' cm', 'end') + text([H0[0] - 22, (H0[1] + H1[1]) / 2 + 5], fmt(h) + ' cm', 'end');
    const E = P(a + d, 0, 0);
    o += line('d', P(a + d, b, 0), E) + text([E[0] + 10, E[1] + 1], fmt(b) + ' cm', 'start');
    svg.innerHTML = o;
    root.querySelector('[data-ok-grid]').textContent = cell === 10 ? 'Zemindeki kareler 10 cm' : 'Zemindeki kareler 1 m';
  };

  let shown = null, frame = 0;
  const move = (to, smooth) => {
    cancelAnimationFrame(frame);
    if (!shown || !smooth || calm.matches) { shown = to; draw(...to); return; }
    const from = shown, start = performance.now();
    const step = now => {
      const p = Math.min(1, (now - start) / 320), e = 1 - Math.pow(1 - p, 4);
      shown = from.map((v, i) => v + (to[i] - v) * e);
      draw(...shown);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  // ---- hesap
  let last = 'gercek';
  const convert = () => {
    const n = current(); if (!n) return;
    const from = $(last), v = read(from), to = $(last === 'gercek' ? 'maket' : 'gercek');
    from.setAttribute('aria-invalid', String(!v));
    to.value = v ? fmt(last === 'gercek' ? v * 100 / n : v * n / 100, 2) : '';
  };

  const update = smooth => {
    const dims = Object.keys(names).map(k => [k, read($(k))]);
    const bad = dims.filter(([, v]) => !(v <= 100000));
    dims.forEach(([k, v]) => $(k).setAttribute('aria-invalid', String(!(v <= 100000))));
    const n = current(), scaleBad = !(n >= 1 && n <= 50000);
    $('ozel').setAttribute('aria-invalid', String(scaleBad));
    error.hidden = !bad.length && !scaleBad;
    root.querySelector('.ok-stage').classList.toggle('is-stale', !error.hidden);
    if (bad.length) error.textContent = `${bad.map(([k]) => names[k]).join(', ')} için metre olarak bir sayı yazın. Örnek: 12,5`;
    else if (scaleBad) error.textContent = 'Ölçek için tam sayı yazın. Örnek: 250';
    if (!scaleBad) {
      root.querySelector('[data-ok-current]').textContent = '1/' + n;
      root.querySelectorAll('.ok-thick li').forEach(li => {
        const mm = li.dataset.cm * 10 / n;
        li.querySelector('b').textContent = fmt(mm, 2) + ' mm';
        const state = mm >= 1.2 ? 'ok' : mm >= 1 ? 'edge' : 'no';
        li.dataset.state = state;
        li.querySelector('em').textContent = { ok: 'Basılır', edge: 'Sınırda', no: 'Kalınlaşmalı' }[state];
      });
      convert();
    }
    if (bad.length) return;
    const real = dims.map(d => d[1]), room = read($('yer'));
    radios.forEach(r => {
      const m = scaleOf(r), out = r.closest('.ok-row').querySelector('.ok-size');
      const size = real.map(v => v * 100 / m), fits = !(Math.max(size[0], size[1]) > room);
      out.textContent = m ? size.map(v => fmt(v)).join(' × ') + ' cm' : '';
      r.closest('.ok-row').classList.toggle('is-big', !fits);
      if (!fits) out.insertAdjacentHTML('beforeend', '<small>masaya sığmaz</small>');
    });
    if (scaleBad) return;
    const size = real.map(v => v * 100 / n), label = size.map(v => fmt(v)).join(' × ') + ' cm';
    result.firstElementChild.textContent = `1/${n} ölçekte maket`;
    result.lastElementChild.textContent = label;
    wa.href = 'https://wa.me/905302466903?text=' + encodeURIComponent(`Merhaba BG Studio 3D, mimari maket için teklif istiyorum.\nYapının ölçüsü: ${real.map(v => fmt(v, 2)).join(' × ')} m\nÖlçek: 1/${n}\nMaket: ${label}`);
    move([...size, 300 / n], smooth);
  };

  ['en', 'boy', 'yuk', 'yer'].forEach(k => $(k).addEventListener('input', () => update(false)));
  radios.forEach(r => r.addEventListener('change', () => update(true)));
  $('ozel').addEventListener('focus', () => { const r = radios.at(-1); if (!r.checked) { r.checked = true; update(true); } });
  $('ozel').addEventListener('input', () => update(false));
  ['gercek', 'maket'].forEach(k => $(k).addEventListener('input', () => { last = k; convert(); }));
  update(false);
})();
