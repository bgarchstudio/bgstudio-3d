/* 360° ürün görünümü: kareler montajlı modelden çekilmiş fotoğraflardır, model dosyası sitede durmaz.
   Parmak ya da fare basılıyken ürün birebir izler; bırakınca hızıyla döner ve yavaşlar, dokununca durur. */
(() => {
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-cevir]').forEach((kutu) => {
    const galeri = kutu.closest('.product-gallery'), fotoğraf = galeri.querySelector('[data-gallery-stage]');
    const tuval = kutu.querySelector('canvas'), kalem = tuval.getContext('2d'), ayar = kutu.querySelector('input');
    const düğmeler = [...galeri.querySelectorAll('[data-cevir-sec]')];
    const n = +kutu.dataset.kare, kareler = Array(n).fill(null);
    let konum = 0, çizilen = -1, hız = 0, döngü = 0, başladı = false, gösteri = false, basılı = null;

    const mod = (x) => ((x % n) + n) % n;
    const çiz = () => {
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

    const yükle = async () => {
      if (başladı) return; başladı = true;
      const sıra = [...new Set([8, 4, 2, 1].flatMap((a) => Array.from({ length: Math.ceil(n / a) }, (_, i) => i * a)))];
      let hazır = 0, dokunuldu = false;
      kutu.addEventListener('pointerdown', () => { dokunuldu = true; }, { once: true });
      const al = async () => {
        while (sıra.length) {
          const i = sıra.shift(), g = new Image();
          g.src = `${kutu.dataset.cevir}${String(i).padStart(2, '0')}.webp?v=${kutu.dataset.surum}`;
          try { await g.decode(); } catch { continue; }
          kareler[i] = g; hazır += 1; if (!döngü) { çizilen = -1; çiz(); }
          if (hazır === Math.ceil(n / 2) && !dokunuldu && !kutu.hidden) tur();
        }
      };
      await Promise.all(Array.from({ length: 6 }, al));
      kutu.classList.toggle('is-bos', !hazır);
    };

    const geç = (dön) => {
      kutu.hidden = !dön; fotoğraf.hidden = dön;
      düğmeler.forEach((d) => d.setAttribute('aria-pressed', String((d.dataset.cevirSec === '360') === dön)));
      if (dön) yükle(); else dur();
    };
    düğmeler.forEach((d) => {
      d.addEventListener('click', () => geç(d.dataset.cevirSec === '360'));
      if (d.dataset.cevirSec === '360') d.addEventListener('pointerenter', (o) => { if (o.pointerType === 'mouse') yükle(); }, { once: true });
    });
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
