/* 360° ürün görünümü: kareler montajlı modelden çekilmiş fotoğraflardır, model dosyası sitede durmaz.
   Parmak ya da fare basılıyken ürün birebir izler; bırakınca hızıyla döner ve yavaşlar, dokununca durur. */
(() => {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  // Boyanan ürün: her karede ürün bir siyah (üst yarı) bir de %75 beyaz (alt yarı) çekilmiştir. Işık toplanır olduğu için
  // ikisinin arası seçilen filament rengini gerçek gölgesiyle verir; her renk için ayrı kare indirilmez.
  const boyacı = () => {
    const c = document.createElement('canvas'), g = c.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!g) return null;
    const p = g.createProgram();
    [[g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0.,1.);}'],
      [g.FRAGMENT_SHADER, `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 u;uniform sampler2D k;uniform vec3 r;
vec3 ac(vec3 s){return mix(s/12.92,pow((s+.055)/1.055,vec3(2.4)),step(.04045,s));}
vec3 kapa(vec3 l){return mix(l*12.92,1.055*pow(max(l,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,l));}
void main(){vec3 s=ac(texture2D(k,vec2(u.x,(1.-u.y)*.5)).rgb),b=ac(texture2D(k,vec2(u.x,(1.-u.y)*.5+.5)).rgb);gl_FragColor=vec4(kapa(clamp(s+r/.75*max(b-s,0.),0.,1.)),1.);}`]].forEach(([tür, kod]) => {
      const s = g.createShader(tür); g.shaderSource(s, kod); g.compileShader(s); g.attachShader(p, s);
    });
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    const köşe = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(köşe); g.vertexAttribPointer(köşe, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture());
    [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(([a, b]) => g.texParameteri(g.TEXTURE_2D, a, b));
    const yer = g.getUniformLocation(p, 'r'); let son = null;
    return (kare, ton) => {
      const en = kare.naturalWidth, boy = kare.naturalHeight / 2;
      if (c.width !== en || c.height !== boy) { c.width = en; c.height = boy; g.viewport(0, 0, en, boy); }
      if (son !== kare) { g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, kare); son = kare; }
      g.uniform3fv(yer, ton); g.drawArrays(g.TRIANGLES, 0, 3); return c;
    };
  };
  const tonu = (hex) => [1, 3, 5].map((i) => { const s = parseInt(hex.slice(i, i + 2), 16) / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  document.querySelectorAll('[data-cevir]').forEach((kutu) => {
    const galeri = kutu.closest('.product-gallery'), fotoğraf = galeri.querySelector('[data-gallery-stage]');
    const tuval = kutu.querySelector('canvas'), kalem = tuval.getContext('2d'), ayar = galeri.querySelector('[data-cevir-ayar]');
    const düğmeler = [...galeri.querySelectorAll('[data-cevir-sec]')];
    const n = +kutu.dataset.kare, renkler = JSON.parse(kutu.dataset.renkler), seçim = document.querySelector('[data-order-option]');
    const tonlar = JSON.parse(kutu.dataset.boya || 'null'), boya = tonlar && boyacı();
    if (tonlar && !boya) { galeri.querySelector('.cv-alt').hidden = true; return; }
    const seçiliTon = () => tonlar[document.querySelector('.color-choice.selected')?.dataset.colorName] || tonlar[seçim?.value] || Object.values(tonlar)[0];
    let ton = boya && tonu(seçiliTon()), tonHedef = ton, tonGeçiş = 0;
    const bas = (kare) => kalem.drawImage(boya ? boya(kare, ton) : kare, 0, 0, tuval.width, tuval.height);
    const kümeler = {}, küme = (ad) => (kümeler[ad] ||= { kareler: Array(n).fill(null), istendi: false });
    // Klasör adı seçenek + renk birlikte ("Xbox logo|Siyah"), yalnız seçenek ya da yalnız renk olabilir.
    const klasör = () => { const r = document.querySelector('.color-choice.selected')?.dataset.colorName; return renkler[`${seçim?.value}|${r}`] || renkler[seçim?.value] || renkler[r] || Object.values(renkler)[0]; };
    let renk = klasör(), kareler = küme(renk).kareler, solma = 0;
    let konum = 0, çizilen = -1, hız = 0, döngü = 0, başladı = false, gösteri = false, basılı = null;

    const mod = (x) => ((x % n) + n) % n;
    const uzak = (i) => (i < 0 ? n : Math.min(mod(i - konum), mod(konum - i)));
    const çiz = () => {
      if (solma) { cancelAnimationFrame(solma); solma = 0; çizilen = -1; }
      const hedef = Math.round(mod(konum)) % n;
      for (let u = 0; u <= n / 2; u += 1) {
        const i = [mod(hedef + u), mod(hedef - u)].find((k) => kareler[k]);
        if (i === undefined) continue;
        if (i !== çizilen) { bas(kareler[i]); çizilen = i; }
        break;
      }
      const derece = Math.round((hedef * 360) / n);
      if (+ayar.value !== hedef) ayar.value = hedef;
      ayar.setAttribute('aria-valuetext', `${derece} derece`);
    };
    const dur = () => { cancelAnimationFrame(döngü); döngü = 0; gösteri = false; hız = 0; };

    const süzül = () => {
      if (azHareket.matches || Math.abs(hız) < 0.004) return;
      let önce = performance.now();
      const adım = (t) => {
        const dt = Math.min(48, t - önce); önce = t;
        konum += hız * dt; hız *= Math.exp(-dt / 340); çiz();
        döngü = Math.abs(hız) > 0.0025 ? requestAnimationFrame(adım) : 0;
      };
      döngü = requestAnimationFrame(adım);
    };
    // Açılınca bir kez tam tur atar: döndüğü söylenmeden anlaşılır.
    const tur = () => {
      if (azHareket.matches || basılı) return;
      gösteri = true; const baş = performance.now(), süre = 2600;
      const adım = (t) => {
        if (!gösteri) return;
        const x = Math.min(1, (t - baş) / süre), e = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
        konum = e * n; çiz();
        if (x < 1) döngü = requestAnimationFrame(adım); else { konum = 0; gösteri = false; döngü = 0; }
      };
      döngü = requestAnimationFrame(adım);
    };

    // Yeni renk, bakılan açının karesi inince eski rengin üstünde belirir; o ana kadar eski renk dönmeye devam eder.
    const renkGeç = (ad) => {
      const eski = kareler[çizilen], yeni = küme(ad).kareler;
      kareler = yeni; çizilen = -1; çiz();
      if (!eski || azHareket.matches || basılı || döngü) return;
      const üst = yeni[çizilen], baş = performance.now();
      const adım = (t) => {
        const x = Math.min(1, Math.max(0, (t - baş) / 180));
        bas(eski); kalem.globalAlpha = x; bas(üst); kalem.globalAlpha = 1;
        solma = x < 1 ? requestAnimationFrame(adım) : 0;
      };
      adım(baş);
    };

    // Boyanan üründe kare aynı kalır, yalnız boya değişir: eski renkten yenisine 180 ms'de geçer.
    const boyaSeç = () => {
      const yeni = tonu(seçiliTon()); if (String(yeni) === String(tonHedef)) return;
      const eski = ton, baş = performance.now(); tonHedef = yeni; cancelAnimationFrame(tonGeçiş);
      const adım = (t) => {
        const x = azHareket.matches || !başladı ? 1 : Math.min(1, Math.max(0, (t - baş) / 180));
        ton = eski.map((v, i) => v + (yeni[i] - v) * x);
        if (kareler[çizilen] && !solma) bas(kareler[çizilen]);
        tonGeçiş = x < 1 ? requestAnimationFrame(adım) : 0;
      };
      adım(baş);
    };

    const yükle = async (ad = renk) => {
      const k = küme(ad), ilk = !başladı;
      if (k.istendi) { if (k.kareler !== kareler && k.kareler.some(Boolean)) renkGeç(ad); return; }
      k.istendi = true; başladı = true;
      const b = Math.round(mod(konum)) % n;
      const sıra = [...new Set([8, 4, 2, 1].flatMap((a) => Array.from({ length: Math.ceil(n / a) }, (_, i) => (b + i * a) % n)))];
      let hazır = 0, dokunuldu = !ilk;
      kutu.addEventListener('pointerdown', () => { dokunuldu = true; }, { once: true });
      const al = async () => {
        while (sıra.length) {
          const i = sıra.shift(), g = new Image();
          g.src = `${kutu.dataset.cevir}${ad}/${String(i).padStart(2, '0')}.webp?v=${kutu.dataset.surum}`;
          try { await g.decode(); } catch { continue; }
          k.kareler[i] = g; hazır += 1;
          if (ad !== renk) continue;
          if (kareler !== k.kareler) renkGeç(ad); else if (!döngü && uzak(i) < uzak(çizilen)) çiz();
          if (hazır === Math.ceil(n / 2) && !dokunuldu && !kutu.hidden) tur();
        }
      };
      await Promise.all(Array.from({ length: 6 }, al));
      if (!hazır) { k.istendi = false; if (ilk) { başladı = false; geç(false); } }
    };

    // Tek sütunlu ekranda renk düğmeleri açıklamanın altında kalır; 360° açıkken aynı renkler görselin altında da durur.
    // Basınca asıl düğmeye basılmış olur: sipariş seçimi ve dönen ürün birlikte değişir.
    const palet = JSON.parse(document.querySelector('[data-product-colors]')?.textContent || '[]').filter((c) => tonlar?.[c.name] || renkler[c.name] || renkler[`${seçim?.value}|${c.name}`]);
    const kaynak = [...document.querySelectorAll('[data-option-value]')].filter((d) => d.querySelector('.renk-iki') && (renkler[d.dataset.optionValue] || tonlar?.[d.dataset.optionValue]));
    const satır = document.createElement('div'), adı = document.createElement('span');
    const kısa = kaynak.map((d) => {
      const k = document.createElement('button'); k.type = 'button'; k.setAttribute('aria-label', d.dataset.optionValue);
      k.append(d.querySelector('.renk-iki').cloneNode()); k.addEventListener('click', () => d.click()); return k;
    });
    const renkYaz = () => kaynak.forEach((d, i) => {
      const seçili = d.dataset.optionValue === seçim.value; kısa[i].setAttribute('aria-pressed', String(seçili));
      if (seçili) adı.replaceChildren(...d.querySelector('span').cloneNode(true).childNodes);
    });
    satır.className = 'cv-renk'; satır.hidden = true; satır.setAttribute('role', 'group'); satır.setAttribute('aria-label', 'Renk'); adı.setAttribute('aria-hidden', 'true');
    if (kaynak.length > 1) { satır.append(...kısa, adı); galeri.querySelector('.cv-alt').after(satır); renkYaz(); seçim.addEventListener('change', renkYaz); }

    if (palet.length > 1 && kaynak.length < 2) {
      const düğme = palet.map((c) => {
        const k = document.createElement('button'), i = document.createElement('i'); k.type = 'button'; k.setAttribute('aria-label', c.name);
        i.className = 'renk-iki'; i.setAttribute('aria-hidden', 'true'); i.style.setProperty('--ust', c.hex); i.style.setProperty('--alt', c.hex); k.append(i);
        k.addEventListener('click', () => [...document.querySelectorAll('.color-choice[data-color-slot="0"]')].find((d) => d.dataset.colorName === c.name)?.click()); return k;
      });
      const yaz = () => { const s = document.querySelector('.color-choice.selected')?.dataset.colorName; palet.forEach((c, i) => düğme[i].setAttribute('aria-pressed', String(c.name === s))); adı.textContent = s || ''; };
      satır.classList.add('cv-palet'); satır.append(...düğme, adı); galeri.querySelector('.cv-alt').after(satır); yaz();
      document.addEventListener('click', (o) => { if (o.target.closest('.color-choice')) yaz(); });
    }

    const geç = (dön) => {
      satır.hidden = !dön; if (dön && boya) { ton = tonHedef = tonu(seçiliTon()); çizilen = -1; if (başladı) çiz(); } kutu.hidden = !dön; ayar.hidden = !dön; fotoğraf.hidden = dön;
      düğmeler.forEach((d) => d.setAttribute('aria-pressed', String((d.dataset.cevirSec === '360') === dön)));
      if (dön) yükle(); else dur();
    };
    düğmeler.forEach((d) => {
      d.addEventListener('click', () => geç(d.dataset.cevirSec === '360'));
      if (d.dataset.cevirSec === '360') d.addEventListener('pointerenter', (o) => { if (o.pointerType === 'mouse') yükle(); }, { once: true });
    });
    const renkSeç = () => {
      const ad = klasör(); if (ad === renk) return;
      renk = ad; if (başladı) yükle(ad); else kareler = küme(ad).kareler;
    };
    seçim?.addEventListener('change', () => { renkSeç(); if (boya) boyaSeç(); });
    document.addEventListener('click', (o) => { const r = o.target.closest('[data-color-name]'); if (!r) return; if (!boya || r.dataset.colorSlot === '0') renkSeç(); if (boya && r.dataset.colorSlot === '0') boyaSeç(); });
    galeri.addEventListener('click', (o) => { if (o.target.closest('[data-gallery-src]')) geç(false); });

    tuval.addEventListener('pointerdown', (o) => {
      if (basılı || (o.pointerType === 'mouse' && o.button)) return;
      dur(); basılı = { id: o.pointerId, x: o.clientX, konum, iz: [[o.timeStamp, o.clientX]] };
      tuval.setPointerCapture(o.pointerId); kutu.classList.add('is-tutuldu');
    });
    tuval.addEventListener('pointermove', (o) => {
      if (!basılı || o.pointerId !== basılı.id) return;
      konum = basılı.konum + ((o.clientX - basılı.x) / tuval.clientWidth) * n; çiz();
      basılı.iz.push([o.timeStamp, o.clientX]); while (basılı.iz.length > 2 && o.timeStamp - basılı.iz[0][0] > 90) basılı.iz.shift();
    });
    const bırak = (o) => {
      if (!basılı || o.pointerId !== basılı.id) return;
      const [t0, x0] = basılı.iz[0], dt = o.timeStamp - t0; basılı.iz = basılı.iz.slice(-1);
      hız = dt > 8 && o.type === 'pointerup' ? Math.max(-0.09, Math.min(0.09, ((o.clientX - x0) / tuval.clientWidth) * n / dt)) : 0;
      basılı = null; kutu.classList.remove('is-tutuldu'); süzül();
    };
    tuval.addEventListener('pointerup', bırak); tuval.addEventListener('pointercancel', bırak);
    ayar.addEventListener('input', () => { dur(); konum = +ayar.value; çiz(); });
  });
})();
