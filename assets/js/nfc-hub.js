(() => {
  'use strict';
  const roots = [...document.querySelectorAll('[data-capacity-stepper-root]')];
  roots.forEach(root => {
    const range = root.querySelector('[data-capacity-range]');
    const prev = root.querySelector('[data-capacity-prev]');
    const next = root.querySelector('[data-capacity-next]');
    const display = root.querySelector('[data-capacity-display]');
    const nfcDisplay = root.querySelector('[data-capacity-nfc-display]');
    const buttons = [...root.querySelectorAll('[data-special-capacity]')];
    if (!range || !buttons.length) return;
    const clamp = value => Math.max(0, Math.min(buttons.length - 1, Number(value) || 0));
    const selectIndex = index => {
      index = clamp(index);
      range.value = String(index);
      const button = buttons[index];
      if (!button) return;
      const tables = Number(button.dataset.specialCapacity || 0);
      const nfc = Number(button.dataset.specialNfc || tables * 3);
      if (display) display.textContent = String(tables);
      if (nfcDisplay) nfcDisplay.textContent = `${nfc} NFC`;
      button.click();
      prev?.toggleAttribute('disabled', index <= 0);
      next?.toggleAttribute('disabled', index >= buttons.length - 1);
    };
    range.max = String(buttons.length - 1);
    range.addEventListener('input', () => selectIndex(range.value));
    prev?.addEventListener('click', () => selectIndex(Number(range.value) - 1));
    next?.addEventListener('click', () => selectIndex(Number(range.value) + 1));
    const selected = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
    selectIndex(selected >= 0 ? selected : 0);
  });

  // Premium Feedback: Duo (2 nokta) ve Trio (3 nokta) aynı hesapta. Fiyata QR ve logo çizimi dahildir; Trio'ya dijital menü eklenebilir.
  document.querySelectorAll('[data-fb-hesap]').forEach(root => {
    const get = name => root.querySelector(`[data-fb-${name}]`);
    const sizes = [...root.querySelectorAll('[data-fb-stand]')];
    const models = [...root.querySelectorAll('[data-fb-model]')];
    const range = get('kaydir'), menuButton = get('menu');
    const money = value => `${new Intl.NumberFormat('tr-TR').format(value)} TL`;
    const pair = text => text.split('|').map(Number);
    let index = 0, model = 'duo', menu = false;
    const render = () => {
      const size = sizes[index], stands = Number(size.dataset.fbStand), trio = model === 'trio', points = stands * (trio ? 3 : 2);
      const [price, renewal] = pair(size.dataset[model]);
      const [menuPrice, menuRenewal] = pair(stands >= 25 ? root.dataset.menuBuyuk : root.dataset.menu);
      const added = trio && menu;
      range.value = String(index);
      models.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.fbModel === model)));
      get('sayi').textContent = stands;
      get('nfc').textContent = `${points} NFC`;
      get('qr').textContent = points;
      get('tutar').textContent = money(price + (added ? menuPrice : 0));
      get('yenileme').textContent = `Yıllık yenileme: ${money(renewal + (added ? menuRenewal : 0))}`;
      get('menu-alan').hidden = !trio;
      menuButton.setAttribute('aria-pressed', String(added));
      get('menu-not').textContent = `10 dilde menü ve web sitesi. Yıllık yenilemeye ${money(menuRenewal)} ekler.`;
      get('menu-tutar').textContent = `+${money(menuPrice)}`;
      get('az').toggleAttribute('disabled', index <= 0);
      get('cok').toggleAttribute('disabled', index >= sizes.length - 1);
      get('teklif').href = `${root.dataset.offerBase}?tur=nfc&paket=feedback-${model}&masa=${stands}${added ? '&menu=1' : ''}`;
      get('teklif').textContent = `${stands} stand ${trio ? 'Trio' : 'Duo'} için teklif al`;
    };
    const go = value => { index = Math.max(0, Math.min(sizes.length - 1, Number(value) || 0)); render(); };
    range.addEventListener('input', () => go(range.value));
    get('az').addEventListener('click', () => go(index - 1));
    get('cok').addEventListener('click', () => go(index + 1));
    models.forEach(button => button.addEventListener('click', () => { model = button.dataset.fbModel; render(); }));
    menuButton.addEventListener('click', () => { menu = !menu; render(); });
    render();
  });

  // Masa Erişim Kartı: dört model, kart sayısı, isteğe bağlı dijital menü ve Kasa Wi-Fi standı.
  document.querySelectorAll('[data-kart-hesap]').forEach(root => {
    const get = name => root.querySelector(`[data-kart-${name}]`);
    const sizes = [...root.querySelectorAll('[data-kart-adet]')];
    const models = [...root.querySelectorAll('[data-kart-model]')];
    const range = get('kaydir');
    const extras = ['menu', 'wifi'].map(name => ({ name, button: get(name) }));
    const money = value => `${new Intl.NumberFormat('tr-TR').format(value)} TL`;
    const pair = text => text.split('|').map(Number);
    let index = 0, model = models[0];
    const render = () => {
      const size = sizes[index], cards = Number(size.dataset.kartAdet), qr = cards * model.dataset.qr, nfc = cards * model.dataset.nfc;
      const added = extras.filter(item => item.on);
      const [price, renewal] = [pair(size.getAttribute(`data-${model.dataset.kartModel}`)), ...added.map(item => pair(item.button.getAttribute(`data-kart-${item.name}`)))]
        .reduce((sum, row) => [sum[0] + row[0], sum[1] + row[1]], [0, 0]);
      range.value = String(index);
      models.forEach(button => button.setAttribute('aria-pressed', String(button === model)));
      extras.forEach(item => item.button.setAttribute('aria-pressed', String(Boolean(item.on))));
      get('sayi').textContent = cards;
      get('icerik').textContent = `${qr} QR${nfc ? ` ve ${nfc} NFC` : ''}`;
      get('kod').textContent = `${qr} QR kod${nfc ? ` ve ${nfc} NFC` : ''}`;
      get('tutar').textContent = money(price);
      get('yenileme').textContent = `Yıllık yenileme: ${money(renewal)}`;
      get('az').toggleAttribute('disabled', index <= 0);
      get('cok').toggleAttribute('disabled', index >= sizes.length - 1);
      get('teklif').href = `${root.dataset.offerBase}?tur=nfc&paket=kart-${model.dataset.kartModel}&masa=${cards}${added.map(item => `&${item.name}=1`).join('')}`;
      get('teklif').textContent = `${cards} kart için teklif al`;
    };
    const go = value => { index = Math.max(0, Math.min(sizes.length - 1, Number(value) || 0)); render(); };
    range.addEventListener('input', () => go(range.value));
    get('az').addEventListener('click', () => go(index - 1));
    get('cok').addEventListener('click', () => go(index + 1));
    models.forEach(button => button.addEventListener('click', () => { model = button; render(); }));
    extras.forEach(item => item.button.addEventListener('click', () => { item.on = !item.on; render(); }));
    render();
  });

  // Sticky section navigation on detail pages, without interfering with the global header.
  const sectionNav = document.querySelector('.nfc-section-nav');
  if (sectionNav) {
    const links = [...sectionNav.querySelectorAll('a[href^="#"]')];
    const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
      const observer = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        links.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === `#${visible.target.id}`));
      }, { rootMargin: '-32% 0px -58% 0px', threshold: [0,.25,.6] });
      sections.forEach(section => observer.observe(section));
    }
  }

  // Gentle reveal for the new NFC cards. Existing .reveal behavior is untouched.
  const motionItems = [...document.querySelectorAll('.nfc-solution-card,.nfc-feature-matrix article,.nfc-software-copy article,.nfc-premium-roadmap-grid article')];
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    motionItems.forEach(item => item.classList.add('nfc-motion-item'));
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    motionItems.forEach(item => observer.observe(item));
  }
})();

/* v3.3.154 Dijital Menü: özelliğe dokununca telefondaki ekran, dile dokununca menünün dili değişir.
   Dar ekranda telefon açılan maddenin altına taşınır; dokunulan başlık yerinden oynamaz. */
(() => {
  const root = document.querySelector('[data-nx-menu]');
  if (!root) return;
  const stage = root.querySelector('.nx-dm-sahne');
  const home = stage.parentNode;
  const items = [...root.querySelectorAll('[data-dm]')];
  const views = [...root.querySelectorAll('[data-dm-ek]')];
  const langs = [...root.querySelectorAll('[data-dm-dil]')];
  const pages = [...root.querySelectorAll('[data-dm-dilek]')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 900px)');
  let active = items[0];

  const enter = el => el.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: calm.matches ? 160 : 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  const place = () => {
    const box = narrow.matches ? active.querySelector('.nx-dm-metin') : home;
    if (stage.parentNode !== box) box.append(stage);
  };
  const spread = (li, on) => {
    li.classList.toggle('is-acik', on);
    li.querySelector('h3 button').setAttribute('aria-expanded', String(on));
  };
  const open = item => {
    const wide = !narrow.matches, shown = item.classList.contains('is-acik');
    if (wide && shown) { spread(item, false); return; }
    if (item === active && shown) return;
    const head = item.querySelector('button');
    const before = head.getBoundingClientRect().top;
    const changed = item !== active;
    active = item;
    // v3.3.190: tek madde açık kalır; öncekinin kapanmasıyla kayan yer aşağıda geri alınır, dokunulan başlık yerinde durur.
    items.forEach(li => {
      spread(li, li === item);
      li.classList.toggle('is-secili', li === item);
    });
    place();
    if (!changed) return;
    const view = views.find(v => v.dataset.dmEk === item.dataset.dm);
    views.forEach(v => { v.hidden = v !== view; });
    const moved = head.getBoundingClientRect().top - before;
    if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' });
    enter(view);
  };
  const speak = button => {
    const page = pages.find(p => p.dataset.dmDilek === button.dataset.dmDil);
    langs.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    // Telefonda başka bir ekran duruyorsa önce menü ekranı gelir; yoksa seçilen dil görünmez.
    const owner = button.closest('[data-dm]');
    if (owner !== active) open(owner);
    if (!page.hidden) return;
    pages.forEach(p => { p.hidden = p !== page; });
    enter(page);
  };

  root.classList.add('is-hazir');
  active.classList.add('is-secili');
  place();
  narrow.addEventListener('change', () => { if (narrow.matches) spread(active, true); place(); });
  items.forEach(li => li.querySelector('h3 button').addEventListener('click', () => open(li)));
  langs.forEach(b => b.addEventListener('click', () => speak(b)));
})();
