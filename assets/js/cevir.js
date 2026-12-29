/* 360° ürün görünümü: kareler montajlı modelden çekilmiş fotoğraflardır, model dosyası sitede durmaz.
   Parmak ya da fare basılıyken ürün birebir izler; bırakınca hızıyla döner ve yavaşlar, dokununca durur. */
(() => {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-cevir]').forEach((kutu) => {
    const galeri = kutu.closest('.product-gallery'), fotoğraf = galeri.querySelector('[data-gallery-stage]');
    const tuval = kutu.querySelector('canvas'), kalem = tuval.getContext('2d'), ayar = galeri.querySelector('[data-cevir-ayar]');
    const düğmeler = [...galeri.querySelectorAll('[data-cevir-sec]')];
    const n = +kutu.dataset.kare, renkler = JSON.parse(kutu.dataset.renkler), seçim = document.querySelector('[data-order-option]');
    const kümeler = {}, küme = (ad) => (kümeler[ad] ||= { kareler: Array(n).fill(null), istendi: false });
    let renk = renkler[seçim?.value] || Object.values(renkler)[0], kareler = küme(renk).kareler, solma = 0;
    let konum = 0, çizilen = -1, hız = 0, döngü = 0, başladı = false, gösteri = false, basılı = null;

    const mod = (x) => ((x % n) + n) % n;
    const uzak = (i) => (i < 0 ? n : Math.min(mod(i - konum), mod(konum - i)));
    const çiz = () => {
      if (solma) { cancelAnimationFrame(solma); solma = 0; çizilen = -1; }
      const hedef = Math.round(mod(konum)) % n;
      for (let u = 0; u <= n / 2; u += 1) {
        const i = [mod(hedef + u), mod(hedef - u)].find((k) => kareler[k]);
        if (i === undefined) continue;
        if (i !== çizilen) { kalem.drawImage(kareler[i], 0, 0, tuval.width, tuval.height); çizilen = i; }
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
        kalem.drawImage(eski, 0, 0, tuval.width, tuval.height); kalem.globalAlpha = x; kalem.drawImage(üst, 0, 0, tuval.width, tuval.height); kalem.globalAlpha = 1;
        solma = x < 1 ? requestAnimationFrame(adım) : 0;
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
    const kaynak = [...document.querySelectorAll('[data-option-value]')].filter((d) => d.querySelector('.renk-iki') && renkler[d.dataset.optionValue]);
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

    const geç = (dön) => {
      satır.hidden = !dön; kutu.hidden = !dön; ayar.hidden = !dön; fotoğraf.hidden = dön;
      düğmeler.forEach((d) => d.setAttribute('aria-pressed', String((d.dataset.cevirSec === '360') === dön)));
      if (dön) yükle(); else dur();
    };
    düğmeler.forEach((d) => {
      d.addEventListener('click', () => geç(d.dataset.cevirSec === '360'));
      if (d.dataset.cevirSec === '360') d.addEventListener('pointerenter', (o) => { if (o.pointerType === 'mouse') yükle(); }, { once: true });
    });
    const renkSeç = (adı) => {
      const ad = renkler[adı]; if (!ad || ad === renk) return;
      renk = ad; if (başladı) yükle(ad); else kareler = küme(ad).kareler;
    };
    seçim?.addEventListener('change', () => renkSeç(seçim.value));
    document.addEventListener('click', (o) => { const r = o.target.closest('[data-color-name]'); if (r) renkSeç(r.dataset.colorName); });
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
