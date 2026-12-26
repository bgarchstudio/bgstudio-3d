/* Malzeme testi (/rehber/pla-mi-petg-mi/): dört cevaptan PLA ya da PETG. Kurallar ve gerekçeler rehber yazısıyla aynıdır. */
(() => {
  const form = document.querySelector('[data-malzeme-testi]');
  if (!form) return;
  const out = form.querySelector('[data-mt-sonuc]'), done = form.querySelector('[data-mt-bitti]');
  const title = done.querySelector('h3'), list = done.querySelector('ul'), quote = done.querySelector('[data-mt-teklif]'), wa = done.querySelector('[data-mt-wa]');
  const wait = form.querySelector('[data-mt-bekle]');
  const groups = [...form.querySelectorAll('fieldset')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const WHY = {
    arac: 'Kapalı araç yazın ısınır, PLA şeklini kaybedebilir.',
    dis: 'PETG güneşe ve dış ortama daha dayanıklıdır.',
    gunes: 'PLA yaklaşık 55–60 °C’de yumuşamaya başlar, PETG yaklaşık 75–80 °C’ye kadar formunu korur.',
    islak: 'PETG neme daha dayanıklıdır.',
    zor: 'PETG hafif esner, darbede çatlamaya daha dirençlidir.'
  };
  const verdict = codes => {
    if (codes.includes('sicak')) return ['', 'İkisi de uygun olmayabilir.', ['PETG formunu yaklaşık 75–80 °C’ye kadar korur, PLA daha erken yumuşar.', 'Parçayı ve ne kadar ısındığını yazın, basılıp basılamayacağına birlikte bakalım.']];
    const reasons = codes.filter(code => WHY[code]).map(code => WHY[code]);
    return reasons.length ? ['PETG', 'PETG seçin.', [...reasons, 'Daha yavaş basıldığı için genellikle biraz daha maliyetlidir.']]
      : ['PLA', 'PLA yeterli.', ['Detayı daha keskin basar, yüzeyi temiz ve mat görünür.', 'Isı, nem ve darbe olmadığı için PETG’ye gerek yok.']];
  };
  let shown = '';
  const update = () => {
    const picked = groups.map(group => group.querySelector('input:checked')).filter(Boolean), left = groups.length - picked.length;
    wait.hidden = !left; done.hidden = Boolean(left);
    if (left) { wait.textContent = left === groups.length ? 'Cevaplayınca sonuç burada çıkar.' : `${left} soru kaldı.`; shown = ''; return; }
    const [material, heading, reasons] = verdict(picked.map(input => input.value));
    title.textContent = heading;
    list.replaceChildren(...reasons.map(text => Object.assign(document.createElement('li'), { textContent: text })));
    const summary = `Malzeme testi: ${picked.map(input => `${input.closest('fieldset').dataset.kisa}: ${input.dataset.kisa}`).join(', ')}.${material ? ` Önerilen malzeme: ${material}.` : ''}`;
    quote.hidden = !material;
    quote.href = `../../teklif/?tur=prototip&malzeme=${material}`;
    quote.textContent = `${material} için teklif isteyin`;
    quote.dataset.ozet = summary;
    wa.className = material ? 'secondary-cta' : 'primary-cta';
    wa.href = 'https://wa.me/905302466903?text=' + encodeURIComponent(`Merhaba BG Studio 3D, bir parça için yazıyorum. ${summary}`);
    if (shown !== heading && !calm.matches) done.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.23,1,.32,1)' });
    shown = heading;
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', event => event.preventDefault());
  // Cevaplar adres satırına yazılmaz; teklif formu aynı sekmede buradan okur.
  quote.addEventListener('click', () => { try { sessionStorage.setItem('bg-malzeme-testi', quote.dataset.ozet); } catch (_) { /* depolama kapalıysa yalnızca malzeme gider */ } });
  update();      // geri dönüşte tarayıcının sakladığı cevaplar
  window.addEventListener('pageshow', update);
})();
