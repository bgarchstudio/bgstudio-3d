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

  // Seçimi bağlantıyla hazır açar: restoran/#masa-25, feedback/#trio-30-menu, masa-erisim-karti/#hybrid-duo-20. Asistan ve NFC ana sayfası kullanır.
  const arrive = (root, pattern, choose) => {
    const go = () => {
      const match = pattern.exec(location.hash);
      if (!match) return;
      choose(match);
      location.replace(`#${root.closest('section[id]').id}`); // seçim yapıldı, sayfayı kendi alanına tarayıcı indirir
    };
    if (document.readyState === 'complete') go(); else addEventListener('load', () => setTimeout(go));
    addEventListener('hashchange', go);
  };
  // Bağlantı düğmeleri (kur_v33194.py): sayfadaki sıra ile simge numarası (data-kur-k) ayrıdır, düğmeler numarasıyla bulunur.
  const GOOGLE = 0, INSTAGRAM = 1, WHATSAPP = 2, IBAN = 3, MENU = 4;
  const cardsOf = root => { const list = []; root.querySelectorAll('[data-kur-k]').forEach(b => { list[Number(b.dataset.kurK)] = b; }); return list; };
  // Dijital menü eki hangi yere gelir: boş yer, yoksa Google yorumu dışındaki son bağlantı.
  const menuSpot = picks => { if (picks.includes(null)) return picks.indexOf(null); for (let i = picks.length - 1; i >= 0; i -= 1) if (picks[i] !== GOOGLE) return i; return picks.length - 1; };
  // Trio'dan Duo'ya inerken ilk iki bağlantı kalır; menü eki seçiliyse menü de kalır.
  const toTwo = (picks, menu) => { const kept = picks.filter(k => k !== null); return menu && kept.indexOf(MENU) > 1 ? [kept.includes(GOOGLE) ? GOOGLE : kept[0], MENU] : [...kept, null, null].slice(0, 2); };
  const thirdFor = picks => [MENU, INSTAGRAM, GOOGLE, WHATSAPP].find(k => !picks.includes(k));
  const sizeFor = (list, wanted) => { const at = list.findIndex(n => n >= Number(wanted || 0)); return at < 0 ? list.length - 1 : at; };

  // Premium Feedback (kur_v33194.py feedback): Duo ya da Trio, iki tasarımdan biri, bağlantılar, stand sayısı, isteğe bağlı dijital menü ve toplam aynı yerde. Sipariş WhatsApp mesajına yazılır.
  document.querySelectorAll('[data-kur-fb]').forEach(root => {
    const get = name => root.querySelector(`[data-fb-${name}]`), all = name => [...root.querySelectorAll(`[data-${name}]`)];
    const sizes = JSON.parse(root.dataset.adet), place = JSON.parse(root.dataset.yer);
    const cards = cardsOf(root), slots = all('kur-yuva'), names = all('kur-ad'), models = all('fb-model'), designs = all('fb-tasarim'), photos = all('g'), range = get('kaydir'), status = root.querySelector('[data-kur-durum]');
    const money = value => `${new Intl.NumberFormat('tr-TR').format(value)} TL`, pair = text => text.split('|').map(Number);
    const name = k => cards[k].querySelector('span').textContent;
    let index = 0, menu = false, design = 's', picks = [INSTAGRAM, GOOGLE]; // null boş yer; design s simge önde, q QR önde
    const gaps = () => { const n = picks.filter(k => k === null).length; return n ? `${n} yer boş, dokunup seçin.` : ''; };

    const render = (note = gaps()) => {
      const n = picks.length, trio = n === 3, [stands, duoRow, trioRow] = sizes[index];
      const [price, renewal] = pair(trio ? trioRow : duoRow), [menuPrice, menuRenewal] = pair(stands >= 25 ? root.dataset.menuBuyuk : root.dataset.menu);
      if (!picks.includes(MENU)) menu = false;
      const total = money(price + (menu ? menuPrice : 0));
      photos.forEach(img => img.classList.toggle('var', img.dataset.g === n + design));
      designs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fbTasarim === design)));
      models.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.fbModel) === n)));
      cards.forEach((b, k) => { const at = picks.indexOf(k); b.setAttribute('aria-pressed', String(at >= 0)); b.querySelector('b').textContent = at >= 0 ? at + 1 : ''; });
      slots.forEach((slot, i) => {
        const k = picks[i], on = k !== undefined && k !== null, icon = slot.firstElementChild, [x, y, w, h, b, c] = place[n + design][i] || place[`3${design}`][i];
        Object.assign(slot.style, { left: `${x}%`, top: `${y}%` });
        slot.style.setProperty('--w', `${w}%`); slot.style.setProperty('--h', `${h}%`); slot.style.setProperty('--m', `matrix(1,${b},${c},1,0,0)`);
        if (on) { icon.style.setProperty('--n', k); slot.setAttribute('aria-label', `${i + 1}. sıra: ${name(k)}. Çıkarmak için dokunun`); }
        icon.classList.toggle('var', on);
        slot.hidden = !on;
      });
      names.forEach((li, i) => { const k = picks[i], no = k === null || k === undefined; li.hidden = i >= n; li.classList.toggle('is-bos', no); li.textContent = no ? 'Boş' : name(k); });
      range.value = String(index);
      range.setAttribute('aria-valuetext', `${stands} stand`);
      get('sayi').textContent = stands;
      get('nokta').textContent = `${stands * n} NFC ve ${stands * n} QR`;
      get('az').toggleAttribute('disabled', index <= 0);
      get('cok').toggleAttribute('disabled', index >= sizes.length - 1);
      get('menu').setAttribute('aria-pressed', String(menu));
      get('menu-not').textContent = `10 dilde menü ve web sitesi. Yıllık yenilemeye ${money(menuRenewal)} ekler.`;
      get('menu-tutar').textContent = `+${money(menuPrice)}`;
      get('tutar').textContent = total;
      get('yenileme').textContent = `Yıllık yenileme ${money(renewal + (menu ? menuRenewal : 0))}`;
      status.textContent = note;
      const order = picks.map((k, i) => `${i + 1}. ${k === null ? 'Henüz seçmedim' : name(k)}`).join('\n');
      get('git').href = `https://wa.me/905302466903?text=${encodeURIComponent(`Merhaba BG Studio 3D, ${stands} adet Premium Feedback ${trio ? 'Trio' : 'Duo'} (${total}) istiyorum.\nTasarım: ${designs.find(b => b.dataset.fbTasarim === design).firstChild.textContent}\nSoldan sağa sıra:\n${order}${menu ? '\nDijital menüyü siz hazırlayın.' : ''}\nİşletmemin adı: `)}`;
    };
    const go = value => { index = Math.max(0, Math.min(sizes.length - 1, Number(value) || 0)); render(status.textContent); };
    const pick = k => {
      const at = picks.indexOf(k), gap = picks.indexOf(null);
      if (at >= 0) { picks[at] = null; return render(`${name(k)} çıkarıldı. ${gaps()}`); }
      if (gap < 0) return render(picks.length === 2 ? 'Duo iki bağlantı taşır. Birini çıkarın ya da Trio’yu seçin.' : 'Trio üç bağlantı taşır. Önce çıkarmak istediğinize dokunun.');
      picks[gap] = k;
      render(`${name(k)}: ${cards[k].dataset.acilir}`);
    };
    range.addEventListener('input', () => go(range.value));
    get('az').addEventListener('click', () => go(index - 1));
    get('cok').addEventListener('click', () => go(index + 1));
    const setModel = n => {
      if (n === picks.length) return;
      if (n === 2) picks = toTwo(picks, menu);
      while (picks.length < n) picks.push(thirdFor(picks));
      render();
    };
    models.forEach(b => b.addEventListener('click', () => setModel(Number(b.dataset.fbModel))));
    designs.forEach(b => b.addEventListener('click', () => { design = b.dataset.fbTasarim; render(); }));
    const toggleMenu = () => {
      menu = !menu;
      if (!menu || picks.includes(MENU)) return render('');
      const at = menuSpot(picks), old = picks[at];
      picks[at] = MENU;
      render(`Dijital Menü ${at + 1}. sıraya geldi${old === null ? '' : `, ${name(old)} çıktı`}.`);
    };
    get('menu').addEventListener('click', toggleMenu);
    root.addEventListener('click', e => {
      const card = e.target.closest('[data-kur-k]'), slot = e.target.closest('[data-kur-yuva]');
      if (card) pick(Number(card.dataset.kurK)); else if (slot) pick(picks[Number(slot.dataset.kurYuva)]);
    });
    render('');
    arrive(root, /^#(duo|trio)(?:-(\d+))?(-menu)?$/, ([, kind, n, add]) => {
      if (kind === 'trio') design = 'q'; // Trio bağlantıları öteden beri QR önde tasarımı gösterir
      setModel(kind === 'trio' ? 3 : 2);
      if (n) go(sizeFor(sizes.map(row => row[0]), n));
      if (add && !menu) toggleMenu();
    });
  });

  // Restoran, Hızlı Bağlantı, Google Yorum Standı ve Masa Erişim Kartı: bağlantı düğmeleri, seçilen sıra ve durum satırı. draw sayfanın kendi görselini ve fiyatını çizer.
  const linkPicker = (root, start, full, draw) => {
    const all = name => [...root.querySelectorAll(`[data-${name}]`)], cards = cardsOf(root), slots = all('kur-yuva'), names = all('kur-ad'), status = root.querySelector('[data-kur-durum]');
    const name = k => cards[k].querySelector('span').textContent;
    const gaps = () => { const n = self.picks.filter(k => k === null).length; return n ? `${n} yer boş, dokunup seçin.` : ''; };
    const self = {
      picks: start, name, // null boş yer
      order: () => self.picks.map((k, i) => `${i + 1}. ${k === null ? 'Henüz seçmedim' : name(k)}`).join('\n'),
      paint(note = gaps(), shown = true) {
        cards.forEach((b, k) => { const at = self.picks.indexOf(k); b.setAttribute('aria-pressed', String(at >= 0)); b.querySelector('b').textContent = at >= 0 ? at + 1 : ''; });
        slots.forEach((slot, i) => {
          const k = self.picks[i], on = shown && k !== undefined && k !== null, icon = slot.firstElementChild;
          if (on) { icon.style.setProperty('--n', k); slot.setAttribute('aria-label', `${i + 1}. sıra: ${name(k)}. Çıkarmak için dokunun`); }
          icon.classList.toggle('var', on);
          slot.hidden = !on;
        });
        names.forEach((li, i) => { const k = self.picks[i], no = k === null || k === undefined; li.hidden = i >= self.picks.length; li.classList.toggle('is-bos', no); li.textContent = no ? 'Boş' : name(k); });
        status.textContent = note;
      },
      note: () => status.textContent,
      slots
    };
    root.addEventListener('click', e => {
      const card = e.target.closest('[data-kur-k]'), slot = e.target.closest('[data-kur-yuva]');
      if (!card && !slot) return;
      const k = card ? Number(card.dataset.kurK) : self.picks[Number(slot.dataset.kurYuva)], at = self.picks.indexOf(k), gap = self.picks.indexOf(null);
      if (at >= 0) { self.picks[at] = null; return draw(`${name(k)} çıkarıldı. ${gaps()}`); }
      if (gap < 0) return draw(full(self.picks.length));
      self.picks[gap] = k;
      draw(`${name(k)}: ${cards[k].dataset.acilir}`);
    });
    return self;
  };
  const press = (buttons, key, value) => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === value)));
  const order = message => `https://wa.me/905302466903?text=${encodeURIComponent(message)}`;

  // Restoran paketleri (nfc_alt_v33153.py _rest_hesap): 10-120 masa, üç paket kısa yol, standdaki üç bağlantı.
  document.querySelectorAll('[data-rest-hesap]').forEach(root => {
    const get = name => root.querySelector(`[data-rest-${name}]`), sizes = JSON.parse(root.dataset.adet), range = get('kaydir');
    const packs = [...root.querySelectorAll('[data-rest-paket]')];
    const money = value => `${new Intl.NumberFormat('tr-TR').format(value)} TL`;
    let index = 0;
    const go = (value, note) => {
      index = Math.max(0, Math.min(sizes.length - 1, Number(value) || 0));
      const [tables, price, renewal, name] = sizes[index];
      range.value = String(index);
      range.setAttribute('aria-valuetext', `${tables} masa`);
      packs.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.restPaket) === index)));
      get('sayi').textContent = tables;
      get('nokta').textContent = `${tables * 3} NFC ve ${tables * 3} QR`;
      get('stand').textContent = `${tables} özel stand`;
      get('tutar').textContent = money(price);
      get('yenileme').textContent = `Yıllık yenileme: ${money(renewal)}`;
      get('az').toggleAttribute('disabled', index <= 0);
      get('cok').toggleAttribute('disabled', index >= sizes.length - 1);
      get('git').href = `https://wa.me/905302466903?text=${encodeURIComponent(`Merhaba BG Studio 3D, ${name ? `${name} restoran paketi, ${tables} masa` : `${tables} masalık restoran paketi`} (${money(price)}) istiyorum.\nSoldan sağa sıra:\n${links.order()}\nİşletmemin adı: `)}`;
      links.paint(note);
    };
    const links = linkPicker(root, [INSTAGRAM, GOOGLE, MENU], () => 'Stand üç bağlantı taşır. Önce çıkarmak istediğinize dokunun.', note => go(index, note));
    range.addEventListener('input', () => go(range.value));
    get('az').addEventListener('click', () => go(index - 1));
    get('cok').addEventListener('click', () => go(index + 1));
    packs.forEach(b => b.addEventListener('click', () => go(b.dataset.restPaket)));
    go(0);
    arrive(root, /^#masa-(\d+)$/, ([, n]) => go(sizeFor(sizes.map(row => row[0]), n)));
  });

  // Restoran özellikleri (ozellik_v33212.py): geniş ekranda hepsi açık durur, telefonda ilk grup açık gelir.
  document.querySelectorAll('[data-oz]').forEach(root => {
    const groups = [...root.querySelectorAll('details')], phone = matchMedia('(max-width:760px)');
    const target = () => { const box = groups.find(g => `#${g.id}` === location.hash); if (box) box.open = true; };
    const fit = () => groups.forEach((g, i) => { g.open = !phone.matches || i === 0; g.firstElementChild.tabIndex = phone.matches ? 0 : -1; });
    fit(); target();
    phone.addEventListener('change', fit);
    addEventListener('hashchange', target);
  });

  // Hızlı Bağlantı Standı: 3 ya da 4 bağlantı üstten seçilir; hazır gelen sıra öneridir, hiç boş açılmaz. 4'e geçince ilk boştaki öneri (IBAN) eklenir.
  document.querySelectorAll('[data-kur-hizli]').forEach(root => {
    const all = name => [...root.querySelectorAll(`[data-${name}]`)], place = JSON.parse(root.dataset.yer), counts = all('hizli-sayi'), photos = all('g');
    const draw = note => {
      const n = links.picks.length, price = root.dataset[`fiyat${n}`];
      press(counts, 'hizliSayi', String(n));
      photos.forEach(img => img.classList.toggle('var', img.dataset.g === String(n)));
      links.slots.forEach((slot, i) => { const [x, y] = place[n][i] || place[4][i]; Object.assign(slot.style, { left: `${x}%`, top: `${y}%` }); });
      links.paint(note);
      root.querySelector('[data-hizli-fiyat]').textContent = price;
      root.querySelector('[data-hizli-ad]').textContent = `${n} bağlantı, ilk 12 ay dahil`;
      root.querySelector('[data-hizli-git]').href = order(`Merhaba BG Studio 3D, ${n} bağlantılı Hızlı Bağlantı Standı (${price}) istiyorum.\nSoldan sağa sıra:\n${links.order()}\nİşletmemin adı: \nStand adedi: `);
    };
    const links = linkPicker(root, [INSTAGRAM, GOOGLE, WHATSAPP], n => n === 3 ? 'Stand üç bağlantı taşır. Birini çıkarın ya da 4 bağlantıyı seçin.' : 'Stand dört bağlantı taşır. Önce çıkarmak istediğinize dokunun.', draw);
    const setCount = n => {
      if (n === links.picks.length) return;
      if (n === 3) links.picks = [...links.picks.filter(k => k !== null), null, null, null].slice(0, 3);
      else links.picks.push([IBAN, WHATSAPP, GOOGLE, INSTAGRAM].find(k => !links.picks.includes(k)));
      draw();
    };
    counts.forEach(b => b.addEventListener('click', () => setCount(Number(b.dataset.hizliSayi))));
    draw();
    arrive(root, /^#baglantilar-([34])$/, ([, n]) => setCount(Number(n)));
  });

  // Google Yorum Standı sayfası: tek bağlantı, 3 bağlantı ya da Wi-Fi; yalnız QR ya da QR + NFC. Wi-Fi yalnız QR'dır.
  document.querySelectorAll('[data-kur-yorum]').forEach(root => {
    const get = name => root.querySelector(`[data-yorum-${name}]`), all = name => [...root.querySelectorAll(`[data-${name}]`)];
    const prices = JSON.parse(root.dataset.fiyat), models = all('yorum-model'), kinds = all('yorum-nfc'), notes = all('yorum-not'), photos = all('g');
    let model = '1', nfc = '0';
    const draw = note => {
      const wifi = model === 'w', three = model === '3', tap = nfc === '1' && !wifi, price = prices[wifi ? 'wifi' : three ? (tap ? 'ucn' : 'uc') : tap ? 'nfc' : 'qr'];
      root.querySelector('[data-yorum-degisir]').hidden = ![WHATSAPP, IBAN].some(k => links.picks.includes(k));
      press(models, 'yorumModel', model); press(kinds, 'yorumNfc', nfc);
      kinds[0].parentElement.hidden = wifi;
      notes.forEach(p => { p.hidden = p.dataset.yorumNot !== model; });
      photos.forEach(img => img.classList.toggle('var', img.dataset.g === `${model}-${Number(tap)}`));
      links.paint(note, three);
      get('fiyat').textContent = price;
      get('ad').textContent = `${tap ? (three ? '3 QR ve 3 NFC' : 'QR ve NFC') : three ? '3 QR' : 'Yalnız QR'}, tek ödeme`;
      const product = wifi ? 'Kasa Wi-Fi standı' : three ? `3 QR${tap ? ' + 3 NFC’li' : '’lı'} stand` : `${tap ? 'QR + NFC’li' : 'QR’lı'} Google yorum standı`;
      get('git').href = order(`Merhaba BG Studio 3D, ${product} (${price}) istiyorum.${three ? `\nSoldan sağa sıra:\n${links.order()}` : ''}\nİşletmemin adı: \nStand adedi: `);
    };
    const links = linkPicker(root, [INSTAGRAM, GOOGLE, WHATSAPP], () => 'Stand üç bağlantı taşır. Önce çıkarmak istediğinize dokunun.', draw);
    models.forEach(b => b.addEventListener('click', () => { model = b.dataset.yorumModel; draw(); }));
    kinds.forEach(b => b.addEventListener('click', () => { nfc = b.dataset.yorumNfc; draw(); }));
    draw();
    arrive(root, /^#(yalniz-qr|qr-nfc|uc-qr|uc-nfc|wifi)$/, ([, at]) => {
      model = at === 'wifi' ? 'w' : at.startsWith('uc') ? '3' : '1';
      nfc = at.endsWith('nfc') ? '1' : '0';
      draw();
    });
  });

  // Masa Erişim Kartı: Duo ya da Trio, yalnız QR ya da QR + NFC (Hybrid), bağlantılar, kart sayısı, isteğe bağlı dijital menü ve Kasa Wi-Fi standı.
  document.querySelectorAll('[data-kur-kart]').forEach(root => {
    const get = name => root.querySelector(`[data-kart-${name}]`), all = name => [...root.querySelectorAll(`[data-${name}]`)];
    const sizes = JSON.parse(root.dataset.adet), place = JSON.parse(root.dataset.yer);
    const counts = all('kart-sayi-sec'), kinds = all('kart-tur'), photos = all('g'), range = get('kaydir');
    const money = value => `${new Intl.NumberFormat('tr-TR').format(value)} TL`, pair = text => text.split('|').map(Number);
    let index = 0, kind = 'qr', menu = false, wifi = false;
    const draw = note => {
      const n = links.picks.length, nfc = kind === 'hybrid', size = n === 3 ? 'trio' : 'duo', model = `${kind}-${size}`, [cards, rows] = sizes[index];
      if (!links.picks.includes(MENU)) menu = false;
      const addon = cards >= 25 ? root.dataset.menuBuyuk : get('menu').dataset.kartMenu; // menünün yenilemesi 25 kartta artar
      const [price, renewal] = [rows[model], menu && addon, wifi && get('wifi').dataset.kartWifi].filter(Boolean).map(pair).reduce((sum, row) => [sum[0] + row[0], sum[1] + row[1]]);
      press(counts, 'kartSayiSec', String(n)); press(kinds, 'kartTur', kind);
      photos.forEach(img => img.classList.toggle('var', img.dataset.g === model));
      links.slots.forEach((slot, i) => {
        const [x, y, w, h, b, c] = place[model][i] || place[`${kind}-trio`][i];
        Object.assign(slot.style, { left: `${x}%`, top: `${y}%` });
        slot.style.setProperty('--w', `${w}%`); slot.style.setProperty('--h', `${h}%`); slot.style.setProperty('--m', `matrix(1,${b},${c},1,0,0)`);
      });
      links.paint(note);
      range.value = String(index);
      range.setAttribute('aria-valuetext', `${cards} kart`);
      get('sayi').textContent = cards;
      get('icerik').textContent = `${cards * n} QR${nfc ? ` ve ${cards * n} NFC` : ''}`;
      get('az').toggleAttribute('disabled', index <= 0);
      get('cok').toggleAttribute('disabled', index >= sizes.length - 1);
      get('menu').setAttribute('aria-pressed', String(menu)); get('wifi').setAttribute('aria-pressed', String(wifi));
      get('menu-not').textContent = `10 dilde menü ve web sitesi. Yıllık yenilemeye ${money(pair(addon)[1])} ekler.`;
      get('tutar').textContent = money(price);
      get('yenileme').textContent = `Yıllık yenileme ${money(renewal)}`;
      const beside = [menu && 'dijital menü', wifi && 'Kasa Wi-Fi standı'].filter(Boolean).join(' ve ');
      get('git').href = order(`Merhaba BG Studio 3D, ${cards} adet ${nfc ? 'Hybrid' : 'QR'} ${n === 3 ? 'Trio' : 'Duo'} Masa Erişim Kartı (${money(price)}) istiyorum.\nSoldan sağa sıra:\n${links.order()}${beside ? `\nYanında: ${beside}` : ''}\nİşletmemin adı: `);
    };
    const links = linkPicker(root, [INSTAGRAM, GOOGLE], n => n === 2 ? 'Duo iki bağlantı taşır. Birini çıkarın ya da Trio’yu seçin.' : 'Trio üç bağlantı taşır. Önce çıkarmak istediğinize dokunun.', draw);
    const setCount = n => {
      if (n === links.picks.length) return;
      if (n === 2) links.picks = toTwo(links.picks, menu);
      while (links.picks.length < n) links.picks.push(thirdFor(links.picks));
      draw();
    };
    const toggleMenu = () => {
      menu = !menu;
      const { picks } = links;
      if (!menu || picks.includes(MENU)) return draw('');
      const at = menuSpot(picks), old = picks[at];
      picks[at] = MENU; // menüyü açacak bağlantı kartta olmalı
      draw(`Dijital Menü ${at + 1}. sıraya geldi${old === null ? '' : `, ${links.name(old)} çıktı`}.`);
    };
    const go = value => { index = Math.max(0, Math.min(sizes.length - 1, Number(value) || 0)); draw(links.note()); };
    range.addEventListener('input', () => go(range.value));
    get('az').addEventListener('click', () => go(index - 1));
    get('cok').addEventListener('click', () => go(index + 1));
    counts.forEach(b => b.addEventListener('click', () => setCount(Number(b.dataset.kartSayiSec))));
    kinds.forEach(b => b.addEventListener('click', () => { kind = b.dataset.kartTur; draw(links.note()); }));
    get('menu').addEventListener('click', toggleMenu);
    get('wifi').addEventListener('click', () => { wifi = !wifi; draw(links.note()); });
    draw();
    arrive(root, /^#(qr|hybrid)-(duo|trio)(?:-(\d+))?(-menu)?(-wifi)?$/, ([, way, size, n, addMenu, addWifi]) => {
      kind = way;
      setCount(size === 'trio' ? 3 : 2);
      if (n) index = sizeFor(sizes.map(row => row[0]), n);
      if (addWifi) wifi = true;
      if (addMenu && !menu) toggleMenu(); else draw();
    });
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

/* v3.3.195 Sipariş mesajında boş kalan "İşletmemin adı" ve "Stand adedi" satırlarını WhatsApp açılmadan önce sorar; v3.3.199: her siparişte ad soyad da sorulur, mesajda işletmenin altına yazılır. Adet zaten seçildiyse (Premium Feedback) sorulmaz. JS kapalıysa bağlantı eskisi gibi açılır. */
(() => {
  const nameOnly = 'İşletmemin adı: ', blank = `${nameOnly}\nStand adedi: `;
  const tail = message => [blank, nameOnly].find(end => message.endsWith(end));
  const text = a => { try { return new URL(a.href).searchParams.get('text') || ''; } catch { return ''; } };
  let box, link, passing = false;

  const build = () => {
    box = document.createElement('dialog');
    box.className = 'sor';
    box.setAttribute('aria-labelledby', 'sor-ad');
    box.innerHTML = `<form method="dialog" novalidate><button type="button" class="sor-kapat" aria-label="Kapat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
<h2 id="sor-ad"></h2><p class="sor-sira"></p>
<label for="sor-isletme">İşletmenizin adı</label><input id="sor-isletme" name="isletme" type="text" maxlength="80" autocomplete="organization" enterkeyhint="next" aria-describedby="sor-hata"><p class="sor-hata" id="sor-hata" role="alert"></p>
<label for="sor-kisi">Adınız soyadınız</label><input id="sor-kisi" name="kisi" type="text" maxlength="80" autocomplete="name" autocapitalize="words" enterkeyhint="done" aria-describedby="sor-hata-kisi"><p class="sor-hata" id="sor-hata-kisi" role="alert"></p>
<div class="sor-kac"><label for="sor-adet">Kaç stand istiyorsunuz?</label><div class="sor-adet"><button type="button" data-adim="-1" aria-label="Bir azalt">−</button><input id="sor-adet" name="adet" type="text" inputmode="numeric" maxlength="3" value="1"><button type="button" data-adim="1" aria-label="Bir artır">+</button></div></div>
<button type="submit" class="sor-git">WhatsApp’ı açın</button><p class="sor-not">Mesajınız hazır gelir, göndermeden önce görürsünüz.</p></form>`;
    document.body.append(box);
    const form = box.querySelector('form'), count = form.elements.adet, asked = [[form.elements.isletme, 'İşletmenizin adını yazın.'], [form.elements.kisi, 'Adınızı ve soyadınızı yazın.']];
    const number = () => Math.min(999, Math.max(1, parseInt(count.value, 10) || 1));
    const mark = (field, problem) => { field.nextElementSibling.textContent = problem; field.toggleAttribute('aria-invalid', !!problem); if (problem) field.setAttribute('aria-invalid', 'true'); };
    const tidy = field => field.value.replace(/\s+/g, ' ').trim();
    asked.forEach(([field]) => field.addEventListener('input', () => mark(field, '')));
    count.addEventListener('input', () => { count.value = count.value.replace(/\D/g, ''); });
    count.addEventListener('blur', () => { count.value = number(); });
    box.querySelectorAll('[data-adim]').forEach(b => b.addEventListener('click', () => { count.value = Math.min(999, Math.max(1, number() + Number(b.dataset.adim))); }));
    box.querySelector('.sor-kapat').addEventListener('click', () => box.close());
    box.addEventListener('mousedown', e => { if (e.target === box) box.close(); });
    box.addEventListener('close', () => asked.forEach(([field]) => mark(field, '')));
    form.addEventListener('submit', e => {
      e.preventDefault();
      asked.forEach(([field, problem]) => mark(field, tidy(field) ? '' : problem));
      const missing = asked.find(([field]) => !tidy(field));
      if (missing) { missing[0].focus(); return; }
      const [business, person] = asked.map(([field]) => tidy(field));
      const url = `https://wa.me/905302466903?text=${encodeURIComponent(text(link).replace(new RegExp(`${tail(text(link))}$`), () => `İşletmemin adı: ${business}\nAdım soyadım: ${person}${tail(text(link)) === blank ? `\nStand adedi: ${number()}` : ''}`))}`;
      // Ad ve işletme bağlantıya yazılmaz: ziyaret sayacı isimsiz bağlantıyı sayar, isim yalnız WhatsApp'a gider.
      link.addEventListener('click', stop => stop.preventDefault(), { once: true });
      passing = true;
      link.click();
      passing = false;
      const opened = window.open(url, '_blank');
      if (opened) opened.opener = null; else location.href = url;
      box.close();
    });
  };

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href^="https://wa.me/"]');
    if (!a || passing || e.ctrlKey || e.metaKey || e.shiftKey || !tail(text(a)) || !window.HTMLDialogElement) return;
    e.preventDefault();
    e.stopImmediatePropagation(); // ziyaret sayacı asıl açılışta bir kez saysın
    if (!box) build();
    link = a;
    const message = text(a), order = message.replace(tail(message), '').replace('Soldan sağa sıra:\n', '').trim().split('\n').slice(1).map(s => s.replaceAll(' ', '\u00a0')).join(', ');
    box.querySelector('h2').textContent = message.match(/BG Studio 3D, (.+?) istiyorum/)?.[1] || 'Siparişiniz';
    box.querySelector('.sor-sira').textContent = order || '';
    box.querySelector('.sor-kac').hidden = tail(message) !== blank;
    box.showModal();
    box.querySelector('#sor-isletme').focus();
  }, true);
})();
