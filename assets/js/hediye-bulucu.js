/* Hediye bulucu: cümledeki üç boşluk seçimi belirler, kartlar sayfada hazırdır; burada yalnızca sıralanıp süzülür. */
(() => {
  const root = document.querySelector('[data-hediye]');
  if (!root) return;
  const best = root.querySelector('.hb-tam'), others = root.querySelector('.hb-diger');     // tam uyanlar ayrı bölümde: kişi saymadan görsün
  const cards = [...best.children, ...others.children];
  const restBox = root.querySelector('[data-hb-rest]'), restTitle = document.getElementById('hb-rest-title');
  const words = [...root.querySelectorAll('.hb-word')];
  const panels = words.map(w => document.getElementById(w.getAttribute('aria-controls')));
  const status = document.getElementById('hb-status');
  const wa = root.querySelector('[data-hb-wa]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const has = (el, key, v) => el.dataset[key].split(' ').includes(v);
  const chosen = i => panels[i].querySelector('[aria-pressed="true"]');
  const tl = n => n.toLocaleString('tr-TR') + ' TL';
  const lower = t => t.charAt(0).toLocaleLowerCase('tr') + t.slice(1);
  const verb = root.querySelector('[data-hb-verb]'), lovesLine = verb.parentElement;
  const note = root.querySelector('[data-hb-note]'), baseNote = note.textContent;
  const only = JSON.parse(root.dataset.only), notes = JSON.parse(root.dataset.notes);

  // Ürün yalnızca kişiye uygunsa çıkar. data-k: en çok kime, data-a: kime daha olur; "baba:oyun" yalnızca o ilgide sayılır.
  const suits = (c, key, who, love) => has(c, key, who) || has(c, key, who + ':' + love);
  const allowed = (c, who, love) => suits(c, 'k', who, love) || suits(c, 'a', who, love);
  // Bu kişiye uygun hiçbir ürünü olmayan ilgi alanı sorulmaz; seçiliyse ilk uygun olana geçilir.
  const trimLoves = who => {
    const all = [...panels[1].children];
    all.forEach(b => { b.hidden = (only[who] && !only[who].includes(b.dataset.v)) || !cards.some(c => has(c, 's', b.dataset.v) && allowed(c, who, b.dataset.v)); });
    if (chosen(1).hidden) pick(1, all.find(b => !b.hidden));
    lovesLine.hidden = all.filter(b => !b.hidden).length < 2;
  };

  const open = i => {
    panels.forEach((p, n) => { p.hidden = n !== i; });
    words.forEach((w, n) => w.setAttribute('aria-expanded', String(n === i)));
  };

  const pick = (i, button) => {
    panels[i].querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    const text = button.textContent;
    words[i].textContent = i === 2 && button.dataset.v === '0' ? lower(text) : text;
  };

  const show = animate => {
    trimLoves(chosen(0).dataset.v);
    const [who, love, limit] = [0, 1, 2].map(i => chosen(i).dataset.v);
    const max = Number(limit) || Infinity;
    verb.textContent = who === 'ben' ? 'seviyorum' : 'seviyor';
    const price = c => Number(c.dataset.f);
    const score = c => (has(c, 's', love) ? 100 : 0) + (suits(c, 'k', who, love) ? 10 : 0) + (love === 'ozel' ? 0 : Number(c.dataset.o) * 2) + Number(c.dataset.n);
    const fit = cards.filter(c => allowed(c, who, love));
    const inside = fit.filter(c => price(c) <= max).sort((a, b) => score(b) - score(a) || price(b) - price(a));
    const exact = inside.filter(c => has(c, 's', love));
    // Bütçeye tam uyan yoksa bütçeyi aşan en yakını gösterilir, fiyatı başlıkta ve kartında yazar.
    const top = exact.length ? exact : fit.filter(c => has(c, 's', love)).sort((a, b) => price(a) - price(b)).slice(0, 1);
    const rest = inside.filter(c => !top.includes(c));
    const visible = [...top, ...rest];
    const gone = cards.filter(c => !visible.includes(c));
    visible.forEach(c => { c.hidden = false; });
    gone.forEach(c => { c.hidden = true; });
    best.append(...top);
    others.append(...rest, ...gone);

    status.textContent = !exact.length ? `Bu bütçede tam uyan yok, en yakını ${tl(price(top[0]))}` : exact.length === 1 ? 'Seçiminize tam uyan hediye' : `Seçiminize tam uyan ${exact.length} hediye`;
    restTitle.textContent = `Aynı kişiye ${limit === '0' ? '' : 've bütçeye '}uygun ${rest.length} hediye daha`;
    restBox.hidden = !rest.length;

    note.textContent = notes[who] ? `${baseNote} ${notes[who]}` : baseNote;
    const say = [...root.querySelectorAll('.hb-say > span')].filter(line => !line.hidden).map(line => line.textContent).join(' ').replace(/\s+/g, ' ').trim();
    wa.href = 'https://wa.me/905302466903?text=' + encodeURIComponent('Merhaba BG Studio 3D, hediye bulucudan yazıyorum. ' + say);
    const url = new URL(location.href);
    url.searchParams.set('kime', who); url.searchParams.set('sever', love); url.searchParams.set('butce', limit);
    if (animate) history.replaceState(null, '', url);
    if (animate && !calm.matches) visible.forEach((c, n) => c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: Math.min(n, 8) * 30, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' }));
  };

  words.forEach((w, i) => w.addEventListener('click', () => open(i)));
  panels.forEach((p, i) => p.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    pick(i, b); show(true);
    // Fareyle ya da dokunarak seçince sıradaki soruya geçilir; klavyede odak yerinden oynamaz.
    if (e.detail && i < 2) open(i === 0 && lovesLine.hidden ? 2 : i + 1);
  }));

  const q = new URLSearchParams(location.search);
  ['kime', 'sever', 'butce'].forEach((k, i) => {
    const b = [...panels[i].children].find(x => x.dataset.v === q.get(k));
    if (b) pick(i, b);
  });
  open(0);
  show(false);
})();
