(() => {
  'use strict';

  const form = document.querySelector('[data-quote-form]');
  if (!form) return;

  const typeSelect = form.querySelector('select[name="talep_turu"]');
  const typeButtons = [...form.querySelectorAll('[data-quote-type]')];
  const scoped = [...form.querySelectorAll('[data-quote-scope]')];
  const status = form.querySelector('[data-quote-status]');
  const fileInputs = [...form.querySelectorAll('[data-quote-files]')];
  const fileList = form.querySelector('[data-quote-file-list]');
  const fileSummary = form.querySelector('input[name="dosya_ozeti"]');
  const uploadEndpoint = String(form.dataset.uploadEndpoint || '').trim();
  const submitButton = form.querySelector('[type="submit"]');
  let goodFiles = [];

  // Drive bağlıysa dosya alanı metinleri gerçeği anlatsın.
  if (uploadEndpoint) {
    form.querySelectorAll('.quote-file-drop small').forEach(node => {
      node.textContent = 'Dosyalar teklifle birlikte bize güvenle iletilir.';
    });
    const note = form.querySelector('.quote-security-note');
    if (note) note.textContent = 'Dosyaların yalnızca BG Studio’ya özel bir klasöre kaydedilir; herkese açık paylaşılmaz. WhatsApp’a tekrar eklemene gerek yok.';
  }

  const nfcConfig = form.querySelector('[data-nfc-quote-config]');
  const packageSelect = form.querySelector('#quote-nfc-package');
  const feedbackWrap = form.querySelector('[data-feedback-capacity-wrap]');
  const feedbackSelect = form.querySelector('#quote-feedback-capacity');
  const packageSummary = form.querySelector('[data-nfc-package-summary]');
  const packageTitle = form.querySelector('[data-nfc-package-title]');
  const packageCapacity = form.querySelector('[data-nfc-package-capacity]');
  const packagePrice = form.querySelector('[data-nfc-package-price]');
  const packageRenewal = form.querySelector('[data-nfc-package-renewal]');
  const totalValue = form.querySelector('[data-nfc-toplam]');
  const lineList = form.querySelector('[data-nfc-kalem]');
  const emptyNote = form.querySelector('[data-nfc-bos]');
  const systemButtons = [...form.querySelectorAll('[data-nfc-sistem]')];
  const tableWrap = form.querySelector('[data-nfc-masa-alan]');
  const tableSelect = form.querySelector('[data-nfc-masa]');
  const countWrap = form.querySelector('[data-nfc-adet-alan]');
  const countInput = form.querySelector('#tk-adet');
  const cardWraps = [...form.querySelectorAll('[data-nfc-kart-alan]')];
  const cardModel = form.querySelector('[data-nfc-kart-model]');
  const quickSelect = form.querySelector('[data-nfc-hizli]');
  const cardCount = form.querySelector('[data-nfc-kart]');
  const extras = form.querySelector('[data-nfc-ekler]');
  const menuText = form.querySelector('[data-nfc-menu-metin]');
  const linkBox = form.querySelector('[data-nfc-baglar]');
  const linkSelects = [...form.querySelectorAll('[data-nfc-bag]')];
  const detail = form.elements.detay;
  const detailLabel = form.querySelector('label[for="quote-detail"]');
  const detailText = { label: detailLabel?.textContent, hint: detail?.placeholder, rows: detail?.rows };
  const nfcOptions = [...form.querySelectorAll('[data-nfc-option]')];

  const money = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return 'Özel teklif';
    return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(n)} TL`;
  };

  const safeJson = () => {
    const node = document.getElementById('quote-pricing-data');
    if (!node) return {};
    try { return JSON.parse(node.textContent || '{}'); }
    catch (_) { return {}; }
  };

  const pricing = safeJson();

  const setStatus = (message = '', tone = '') => {
    if (!status) return;
    status.textContent = message;
    status.dataset.tone = tone;
  };

  const typeLabels = {
    'kisiye-ozel': 'Özel Üretim',
    'kurumsal': 'Kurumsal',
    'prototip': 'Prototip / Parça',
    'maket': 'Mimari Maket',
    'nfc': 'NFC & QR',
    'diger': 'Diğer'
  };

  const detailByType = {
    'kisiye-ozel': ['Ne yapmak istiyorsun?', 'Fikrini, nerede kullanacağını ve üzerinde olmasını istediğin isim ya da yazıyı anlat…'],
    'kurumsal': ['Ne üretelim?', 'Ürünü ve nerede kullanılacağını anlat…'],
    'prototip': ['Parçayı anlat', 'Parça nerede çalışıyor, neye bağlanıyor, ısı ya da yük görüyor mu?'],
    'maket': ['Projeni anlat', 'Yapıyı, maketin neyi göstereceğini ve istediğin rengi yaz…'],
    'nfc': ['Notunuz (isteğe bağlı)', 'Örn. masa planı, açılış tarihi ya da standın rengi']
  };

  const setScopedEnabled = (node, visible) => {
    node.hidden = !visible;
    node.querySelectorAll('input,select,textarea,button').forEach(control => {
      if (control.matches('[data-quote-type]')) return;
      if (!visible) {
        control.dataset.quoteWasRequired = control.required ? '1' : '0';
        control.required = false;
        control.disabled = true;
      } else {
        control.disabled = false;
        if (control.dataset.quoteWasRequired === '1') control.required = true;
        delete control.dataset.quoteWasRequired;
      }
    });
  };

  const setType = value => {
    const next = typeLabels[value] ? value : 'kisiye-ozel';
    if (typeSelect) typeSelect.value = next;
    form.dataset.tur = next;

    typeButtons.forEach(button => {
      const active = button.dataset.quoteType === next;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    scoped.forEach(node => {
      const allowed = (node.dataset.quoteScope || '').split(/\s+/).filter(Boolean);
      setScopedEnabled(node, allowed.includes(next));
    });

    // Her iş kendi sorusunu sorar. NFC teklifinde paket zaten seçilir; not yazmak isteğe bağlıdır.
    if (detail) {
      const [label, hint] = detailByType[next] || [detailText.label, detailText.hint];
      detail.required = next !== 'nfc';
      detail.rows = next === 'nfc' ? 4 : detailText.rows;
      detail.placeholder = hint;
      if (detailLabel) detailLabel.textContent = label;
    }
    if (form.elements.adet) form.elements.adet.placeholder = next === 'kurumsal' ? 'Örn. 50' : 'Örn. 1';

    // NFC config itself is a scoped node, but keep its pricing UI synchronized.
    if (next === 'nfc') updateNfc();
    setStatus('');
  };

  typeButtons.forEach(button => {
    button.addEventListener('click', () => setType(button.dataset.quoteType || ''));
  });

  const number = value => {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };

  const standardMeta = {
    baslangic: { title: 'Başlangıç', tables: 10, nfc: 30 },
    profesyonel: { title: 'Profesyonel', tables: 15, nfc: 45 },
    premium: { title: 'Premium', tables: 20, nfc: 60 },
    'hizli-stand': { title: 'Hızlı Bağlantı Standı, 3 bağlantı', stands: 1, nfc: 3 },
    'hizli-stand-4': { title: 'Hızlı Bağlantı Standı, 4 bağlantı', stands: 1, nfc: 4 }
  };

  const isCard = key => key.startsWith('kart-');
  const isQuick = key => key.startsWith('hizli-stand');
  const isFeedback = key => key === 'feedback-duo' || key === 'feedback-trio';

  const selectedPackageFacts = () => {
    const key = packageSelect?.value || '';
    const packages = pricing.packages || {};
    const special = pricing.special_restaurant_packages || {};
    const duo = pricing.feedback_duo_packages || {};

    if (!key) return null;

    if (isFeedback(key)) {
      const trio = key === 'feedback-trio', points = trio ? 3 : 2;
      const stands = Number(feedbackSelect?.value || 10);
      const row = (trio ? pricing.feedback_trio_packages : duo)?.[String(stands)] || {};
      return {
        key,
        title: `Premium Feedback ${trio ? 'Trio' : 'Duo'}`,
        base: number(row.price),
        renewal: number(row.renewal),
        stands,
        qrCount: stands * points,
        capacityText: `${stands} stand, ${stands * points} NFC`
      };
    }

    if (isCard(key)) {
      const cards = Number(cardCount?.value || 10), name = key.slice(5);
      const row = pricing[`card_${name.replace('-', '_')}_packages`]?.[String(cards)] || {};
      return {
        key,
        title: `Masa Erişim Kartı, ${name.split('-').map(word => word === 'qr' ? 'QR' : word[0].toUpperCase() + word.slice(1)).join(' ')}`,
        base: number(row.price),
        renewal: number(row.renewal),
        cards,
        qrCount: row.qr || 0,
        capacityText: `${cards} kart, ${row.qr} QR${row.nfc ? ` ve ${row.nfc} NFC` : ''}`
      };
    }

    if (key.startsWith('ozel-kapasite-') && key !== 'ozel-kapasite-custom') {
      const tables = Number(key.replace('ozel-kapasite-', ''));
      const row = special[String(tables)] || {};
      return {
        key,
        title: 'Özel Restoran',
        base: number(row.price),
        renewal: number(row.renewal),
        tables,
        qrCount: tables * 3,
        capacityText: `${tables} masa, ${tables * 3} NFC`
      };
    }

    if (key === 'ozel-kapasite-custom') {
      const count = Math.max(0, Number.parseInt(countInput?.value || '', 10) || 0);
      return {
        key,
        title: 'Restoran, farklı kapasite',
        base: null,
        renewal: null,
        qrCount: count * 3,
        capacityText: count ? `${count} masa, ${count * 3} NFC` : 'Masa başına 3 NFC'
      };
    }

    const meta = standardMeta[key];
    const packageKey = isQuick(key) ? key.replaceAll('-', '_') : key;
    const row = packages[packageKey] || {};
    if (!meta) return null;

    return {
      key,
      title: meta.title,
      base: number(row.price),
      renewal: number(row.renewal),
      tables: meta.tables || null,
      stands: meta.stands || null,
      nfc: meta.nfc,
      qrCount: isQuick(key) ? meta.nfc : (meta.tables || 0) * 3,
      capacityText: meta.tables
        ? `${meta.tables} masa, ${meta.nfc} NFC`
        : `${meta.stands} stand, ${meta.nfc} NFC`
    };
  };

  // Fiyatlar her şey dahildir. Ek kalemler: Premium Feedback'e ve karta dijital menü (25 adet ve üzerinde yenilemesi artar), kartla birlikte Kasa Wi-Fi standı.
  const isTable = key => ['baslangic', 'profesyonel', 'premium'].includes(key) || key.startsWith('ozel-kapasite-');
  const allowedExtras = key => ({ nfc_menu: isFeedback(key) || isCard(key), nfc_wifi: isCard(key) });
  const menuAddon = facts => pricing.extras?.[`${isCard(facts.key) ? 'card' : 'trio'}_menu${(facts.stands || facts.cards) >= 25 ? '_25' : ''}`] || {};
  const picked = name => nfcOptions.some(input => input.name === name && input.checked && !input.disabled);
  const withMenu = () => picked('nfc_menu');
  const totalOf = items => items.reduce((sum, item) => sum + (Number(item[1]) || 0), 0);
  const renewalOf = facts => facts.renewal === null ? null : facts.renewal + (withMenu() ? number(menuAddon(facts).renewal) || 0 : 0);

  const nfcItems = facts => {
    const items = [['Paket', facts.base]];
    if (withMenu()) items.push(['Dijital menü', number(menuAddon(facts).price) || 0]);
    if (picked('nfc_wifi')) items.push(['Kasa Wi-Fi standı', number(pricing.extras?.wifi_stand_card?.price) || 0]);
    items.push([facts.qrCount ? `${facts.qrCount} QR kod` : 'QR kodlar', 'Dahil']);
    if (isTable(facts.key)) items.push(['Dijital menü ve web sitesi', 'Dahil']);
    items.push([isTable(facts.key) ? 'Logo çizimi ve kurulum' : 'Logo çizimi', 'Dahil']);
    return items;
  };

  // Standdaki ya da karttaki bağlantılar: sistem seçilince yer sayısı kadar liste çıkar. Hazır gelen sıra ve numaralar kur_v33194.py ile aynıdır.
  const GOOGLE = '0', INSTAGRAM = '1', MENU = '4';
  let linkSystem = '', linkOpen = 0;
  const menuInput = nfcOptions.find(input => input.name === 'nfc_menu');
  const linkCount = key => isTable(key) || key === 'feedback-trio' || key === 'hizli-stand' ? 3 : key === 'hizli-stand-4' ? 4 : key === 'feedback-duo' ? 2 : isCard(key) ? (key.endsWith('trio') ? 3 : 2) : 0;
  const openLinks = () => linkSelects.filter(select => !select.disabled);
  const linkName = select => select.value ? select.selectedOptions[0].textContent : 'Henüz seçmedim';
  const syncLinks = key => {
    if (!linkBox) return;
    const count = linkCount(key), quick = isQuick(key), system = isTable(key) ? 'masa' : isCard(key) ? 'kart' : quick ? 'hizli' : key.replace(/-(duo|trio)$/, '');
    linkBox.hidden = !count;
    linkSelects.forEach((select, i) => { select.disabled = i >= count; select.closest('.field').hidden = i >= count; });
    const list = openLinks(), ready = [INSTAGRAM, GOOGLE, quick ? '' : MENU, ''];
    if (count && system !== linkSystem) list.forEach((select, i) => { select.value = ready[i]; });
    else if (count > linkOpen && !quick) list[2].value = [MENU, INSTAGRAM, GOOGLE].find(value => !list.some(other => other.value === value)) || '';      // Duo'dan Trio'ya geçince üçüncü yer
    linkSelects.slice(count).forEach(select => { select.value = ''; });
    if (count) linkSystem = system;
    linkOpen = count;
    if (menuInput?.checked && !menuInput.disabled && !list.some(select => select.value === MENU)) {      // ek açıkken bağlantılardan biri menü olur; Google yorumu yerinde kalır
      const spot = list.find(select => !select.value) || [...list].reverse().find(select => select.value !== GOOGLE);
      if (spot) spot.value = MENU;
    }
    list.forEach(select => [...select.options].forEach(option => { option.hidden = option.disabled = !!option.value && ((quick && option.value === MENU) || list.some(other => other !== select && other.value === option.value)); }));
    linkBox.querySelector('[data-nfc-bag-not]').textContent = isTable(key) ? 'Üçü de değişir, fiyat değişmez.' : quick ? 'Seçim fiyatı değiştirmez.' : 'Seçim fiyatı değiştirmez. Kendi menü adresinizi ücretsiz bağlarız.';
  };
  linkSelects.forEach(select => select.addEventListener('change', () => {
    if (menuInput?.checked && !openLinks().some(other => other.value === MENU)) menuInput.checked = false;      // menü bağlantısı kaldırıldıysa ek de kalkar
    updateNfc();
  }));

  const updateNfc = () => {
    if (!nfcConfig || nfcConfig.hidden) return;

    const key = packageSelect?.value || '';
    const table = isTable(key);
    const counted = key === 'ozel-kapasite-custom';
    systemButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.nfcSistem === (table ? 'restoran' : isCard(key) ? 'kart' : isQuick(key) ? 'hizli-stand' : key))));
    if (tableWrap) tableWrap.hidden = !table;
    if (tableSelect && table) tableSelect.value = key;
    if (feedbackWrap) feedbackWrap.hidden = !isFeedback(key);
    if (feedbackSelect) feedbackSelect.disabled = !isFeedback(key);
    cardWraps.forEach(wrap => { wrap.hidden = !isCard(key); wrap.querySelector('select').disabled = !isCard(key); });
    if (cardModel && isCard(key)) cardModel.value = key;
    if (quickSelect) { quickSelect.closest('[data-nfc-hizli-alan]').hidden = quickSelect.disabled = !isQuick(key); if (isQuick(key)) quickSelect.value = key; }
    if (countWrap) {
      countWrap.hidden = !counted;
      countInput.disabled = !counted;
      countWrap.querySelector('label').textContent = 'Masa sayınız';
    }
    const allowed = allowedExtras(key);
    nfcOptions.forEach(input => {
      const open = !!allowed[input.name];
      input.disabled = !open;
      if (!open) input.checked = false;
      input.closest('label').hidden = !open;
    });
    if (extras) extras.hidden = !Object.values(allowed).some(Boolean);
    syncLinks(key);

    const facts = selectedPackageFacts();
    sliders.forEach(slider => slider.sync(facts));
    if (packageSummary) packageSummary.hidden = !facts;
    if (emptyNote) emptyNote.hidden = !!facts;
    if (!facts) return;

    if (packageTitle) packageTitle.textContent = facts.title;
    if (packageCapacity) packageCapacity.textContent = facts.capacityText || '';
    if (menuText) menuText.textContent = `+${money(menuAddon(facts).price)}, yıllık yenilemeye ${money(menuAddon(facts).renewal)} ekler. ${isCard(facts.key) ? 'Karttaki hedeflerden biri' : 'Standdaki bağlantılardan biri'} 10 dilde menünüzü ve web sitenizi açar.`;
    const renewal = renewalOf(facts);
    if (packageRenewal) packageRenewal.textContent = renewal === null ? '' : `İlk 12 ay fiyatın içinde. Sonra yıllık yenileme ${money(renewal)}.`;
    const items = nfcItems(facts);
    if (lineList) {
      lineList.replaceChildren(...[...items, ...(openLinks().length ? [['Bağlantılar', openLinks().map(linkName).join(', ')]] : [])].map(([name, amount]) => {
        const row = document.createElement('div');
        const dt = document.createElement('dt');
        const dd = document.createElement('dd');
        dt.textContent = name;
        dd.textContent = amount === null ? 'Teklifte' : typeof amount === 'string' ? amount : money(amount);
        row.append(dt, dd);
        return row;
      }));
    }
    if (totalValue) totalValue.textContent = facts.base === null ? 'Teklifte netleşir' : money(totalOf(items));
  };

  const pickPackage = value => {
    packageSelect.value = value;
    setStatus('');
    updateNfc();
  };
  systemButtons.forEach(button => button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    pickPackage({ restoran: 'baslangic', kart: 'kart-qr-duo' }[button.dataset.nfcSistem] || button.dataset.nfcSistem);
  }));
  tableSelect?.addEventListener('change', () => {
    pickPackage(tableSelect.value);
    if (tableSelect.value === 'ozel-kapasite-custom') countInput?.focus();
  });
  cardModel?.addEventListener('change', () => pickPackage(cardModel.value));
  quickSelect?.addEventListener('change', () => pickPackage(quickSelect.value));
  cardCount?.addEventListener('change', updateNfc);
  countInput?.addEventListener('input', updateNfc);
  packageSelect?.addEventListener('change', updateNfc);
  feedbackSelect?.addEventListener('change', updateNfc);
  nfcOptions.forEach(input => input.addEventListener('change', updateNfc));

  // Masa, stand ve kart sayısı fiyat sayfalarındaki gibi kaydırılarak seçilir. Liste (select) yerinde durur:
  // fiyat, WhatsApp özeti ve ?masa= bağlantıları değeri ondan okur; kaydırıcı yalnızca listeyi değiştirir.
  const customTable = 'ozel-kapasite-custom';
  const sliders = [[tableSelect, 'masa', 'Masa'], [feedbackSelect, 'stand', 'Stand'], [cardCount, 'kart', 'Kart']].filter(([select]) => select).map(([select, unit, name]) => {
    const field = select.closest('.field');
    const label = field.querySelector('label');
    const sizes = [...select.options].filter(option => option.value !== customTable);
    const count = option => Number.parseInt(option.textContent, 10);
    const box = document.createElement('div');
    box.className = 'tk-hesap';
    box.innerHTML = `<div data-tk-kaydirma><div class="nx-adim"><button type="button" aria-label="${name} sayısını azalt">−</button><p><strong></strong> ${unit}<span></span></p><button type="button" aria-label="${name} sayısını artır">+</button></div>
<input class="nx-kaydir" type="range" min="0" max="${sizes.length - 1}" step="1" value="0" aria-label="${name} sayısı"><p class="nx-olcek"><span>${count(sizes[0])}</span><span>${count(sizes[sizes.length - 1])} ${unit}</span></p></div>`;
    const slide = box.firstElementChild;
    const [less, more] = box.querySelectorAll('button');
    const range = box.querySelector('input'), number = box.querySelector('strong'), points = box.querySelector('p span');
    const choose = value => {
      select.value = value;
      select.dispatchEvent(new Event('change', { bubbles: true }));
    };
    const go = value => choose(sizes[Math.max(0, Math.min(sizes.length - 1, Number(value) || 0))].value);
    range.addEventListener('input', () => go(range.value));
    less.addEventListener('click', () => go(Number(range.value) - 1));
    more.addEventListener('click', () => go(Number(range.value) + 1));

    // Listede olmayan masa sayısı elle yazılır; kaydırıcı o sırada kapanır.
    let other = null;
    if (select === tableSelect && countWrap) {
      other = document.createElement('button');
      other.type = 'button';
      other.className = 'tk-farkli';
      other.addEventListener('click', () => {
        const back = select.value === customTable;
        if (back) go(range.value); else choose(customTable);
        if (back) range.focus({ preventScroll: true });
      });
      box.append(countWrap, other);
    }
    label.addEventListener('click', event => {
      event.preventDefault();
      (slide.hidden ? countInput : range).focus();
    });
    box.prepend(label);
    field.classList.add('tk-genis');
    field.append(box);
    select.tabIndex = -1;
    select.classList.add('sr-only');
    select.setAttribute('aria-hidden', 'true');

    return { sync(facts) {
      if (field.hidden) return;
      const index = sizes.findIndex(option => option.value === select.value);
      slide.hidden = index < 0;
      if (other) other.textContent = index < 0 ? 'Hazır masa sayılarına dönün' : 'Farklı bir sayı yazın';
      if (index < 0) return;
      const detailText = (facts?.capacityText || '').split(', ')[1] || '';
      range.value = String(index);
      range.setAttribute('aria-valuetext', `${count(sizes[index])} ${unit}${detailText ? `, ${detailText}` : ''}`);
      number.textContent = count(sizes[index]);
      points.textContent = detailText;
      less.disabled = index <= 0;
      more.disabled = index >= sizes.length - 1;
    } };
  });

  const validFile = file => {
    const max = (window.bgBuyukSinir || 15) * 1024 * 1024;
    if (file.size > max) return { ok: false, reason: `${file.name}: ${max / 1048576} MB sınırını aşıyor.` };
    const ext = `.${String(file.name).split('.').pop()?.toLowerCase() || ''}`;
    const input = fileInputs.find(node => [...node.files].includes(file));
    const accepted = (input?.getAttribute('accept') || '')
      .split(',')
      .map(x => x.trim().toLowerCase())
      .filter(Boolean);
    if (accepted.length && !accepted.includes(ext)) {
      return { ok: false, reason: `${file.name}: dosya türü bu alan için desteklenmiyor.` };
    }
    return { ok: true };
  };

  const updateFiles = () => {
    const files = fileInputs.filter(input => !input.disabled).flatMap(input => [...(input.files || [])]);
    const good = [];
    const errors = [];

    files.forEach(file => {
      const result = validFile(file);
      if (result.ok) good.push(file);
      else errors.push(result.reason);
    });

    if (fileList) {
      fileList.innerHTML = '';
      good.forEach(file => {
        const li = document.createElement('li');
        const mb = Math.max(.01, file.size / 1024 / 1024);
        li.textContent = `${file.name} · ${mb.toFixed(mb >= 10 ? 0 : 1)} MB`;
        fileList.appendChild(li);
      });
      fileList.hidden = good.length === 0;
    }
    goodFiles = good;
    if (fileSummary) fileSummary.value = good.map(file => file.name).join(', ');
    if (errors.length) setStatus(errors[0], 'error');
    else setStatus('');
  };

  fileInputs.forEach(input => input.addEventListener('change', updateFiles));

  const labelFor = control => {
    if (!control) return '';
    if (control === detail) return typeSelect?.value === 'nfc' ? 'Not' : 'Talep';       // ekrandaki soru mesajda kısa başlık olur
    if (control.id) {
      const label = form.querySelector(`label[for="${CSS.escape(control.id)}"]`);
      if (label) return (label.textContent || '').trim();
    }
    return control.name || '';
  };

  const visibleValueRows = () => {
    const rows = [];
    const seen = new Set();
    [...form.elements].forEach(control => {
      if (!control.name || control.disabled || seen.has(control.name)) return;
      if (control.type === 'file' || control.type === 'submit' || control.type === 'button') return;
      if (control.type === 'checkbox' && !control.checked) return;
      if (control.type === 'radio' && !control.checked) return;
      const value = String(control.value || '').trim();
      if (!value) return;
      seen.add(control.name);

      let display = value;
      if (control.tagName === 'SELECT') {
        display = control.options[control.selectedIndex]?.textContent?.trim() || value;
      } else if (control.type === 'checkbox') {
        display = 'Evet';
      }
      rows.push([labelFor(control), display]);
    });
    return rows;
  };

  const buildNfcPricingLines = () => {
    if (typeSelect?.value !== 'nfc') return [];
    const facts = selectedPackageFacts();
    if (!facts) return [];
    const items = nfcItems(facts);
    const lines = [`Seçili çözüm: ${facts.title}${facts.capacityText ? ` (${facts.capacityText})` : ''}`];
    items.forEach(([name, amount]) => lines.push(typeof amount === 'string' ? `${amount}: ${name}` : `${name === 'Paket' ? 'Paket bedeli' : name}: ${amount === null ? 'Özel teklif' : money(amount)}`));
    if (facts.base !== null) lines.push(`Toplam: ${money(totalOf(items))}`);
    const renewal = renewalOf(facts);
    if (renewal !== null) lines.push(`Yıllık yenileme: ${money(renewal)}`);
    if (openLinks().length) lines.push('', 'Soldan sağa sıra:', ...openLinks().map((select, i) => `${i + 1}. ${linkName(select)}`));
    return lines;
  };

  const readBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

  // Dosyaları müşterinin adıyla açılan Drive klasörüne yükler; klasörün adını döner (kural: main.js bgKlasorAdi).
  // bgYuklemeKodu: sekme başına rastgele kod, yükleme sınırı kişi başına sayılsın diye gönderilir (main.js).
  const KUCUK_SINIR = 15 * 1024 * 1024; // Apps Script tek parçada en çok bunu alır
  const uploadFiles = async (files, customer) => {
    const ref = Math.random().toString(36).slice(2, 6).toUpperCase();
    const folder = window.bgKlasorAdi(customer, ref);
    // Küçük dosyalar teklif betiğinden, büyükler doğrudan Drive'a gider; hepsi aynı klasöre girer
    const buyuk = files.filter(f => f.size > KUCUK_SINIR), kucuk = files.filter(f => f.size <= KUCUK_SINIR);
    for (const f of buyuk) await window.bgBuyukYukle(f, { ref, customer, ilerleme: o => setStatus(`Dosya gönderiliyor… %${Math.round(o * 100)} · ${f.name}`, '') });
    if (buyuk.length) kucuk.push(await window.bgOzetKarti([`Müşteri: ${customer}`, ...files.map(f => `Dosya: ${f.name} (${(f.size / 1048576).toFixed(1).replace('.', ',')} MB)`), String(form.querySelector('textarea[name="talep"], textarea')?.value || '').slice(0, 600)]));
    files = kucuk;
    for (let i = 0; i < files.length; i += 1) {
      const file = files[i];
      setStatus(`Dosyalar gönderiliyor… ${i + 1}/${files.length} · ${file.name}`, '');
      const data = await readBase64(file);
      const response = await fetch(uploadEndpoint, {
        method: 'POST',
        body: JSON.stringify({
          name: file.name, type: file.type, data, ref, customer, visitor: window.bgYuklemeKodu?.(),
          last: i === files.length - 1, count: files.length
        })
      });
      const result = await response.json();
      if (!result || result.error || !result.folder) throw new Error(result?.error || 'Yükleme başarısız.');
    }
    window.bgHaberVer?.();
    return folder;
  };

  form.dataset.quoteCenter = 'hazir';       // WhatsApp'ı yalnızca bu dosya açar; main.js ölçümü yapar
  form.addEventListener('submit', async event => {
    event.preventDefault();
    setStatus('');

    const requiredVisible = [...form.querySelectorAll('[required]')].filter(node => !node.disabled);
    const invalid = requiredVisible.find(node => !node.checkValidity());
    if (invalid) {
      if (invalid === packageSelect) {
        setStatus('Önce sistemi seçin.', 'error');
        systemButtons[0]?.focus();
        return;
      }
      setStatus('Lütfen gerekli alanları tamamlayın.', 'error');
      invalid.focus({ preventScroll: false });
      invalid.reportValidity?.();
      return;
    }

    const type = typeSelect?.value || 'kisiye-ozel';
    const lines = [
      'Merhaba BG Studio 3D, web sitenizden teklif talebi gönderiyorum.',
      '',
      `Talep türü: ${typeLabels[type] || type}`
    ];

    visibleValueRows().forEach(([label, value]) => {
      // Paket, kapasite ve ekler aşağıdaki NFC + QR kapsamında yazılır.
      if (!label || ['Talep türü', 'talep_turu', 'dosya_ozeti', 'Sistem / paket', 'Kaç stand?', 'Masa sayınız'].includes(label)) return;
      if (nfcOptions.some(input => labelFor(input) === label)) return;
      lines.push(`${label}: ${value}`);
    });

    const nfcLines = buildNfcPricingLines();
    if (nfcLines.length) {
      lines.push('', 'NFC + QR kapsamı:', ...nfcLines);
    }

    const files = String(fileSummary?.value || '').trim();
    let folderName = '';
    let popup = null;
    if (files && uploadEndpoint && goodFiles.length) {
      // Pencereyi tıklama anında aç; yükleme bitince WhatsApp'a yönlendir (açılır pencere engeline takılmaz).
      popup = window.open('about:blank', '_blank');
      if (submitButton) submitButton.disabled = true;
      const customer = String(form.elements.ad?.value || '').trim();
      try {
        folderName = await uploadFiles(goodFiles, customer);
      } catch (error) {
        folderName = '';
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
    }
    if (files) {
      if (folderName) lines.push('', `Dosyalar: ${files}`, `Dosyaların klasörü: ${folderName}`);
      else lines.push('', `Dosyalar: ${files}`, 'Not: Dosyaları WhatsApp sohbetine ayrıca ekleyeceğim.');
    }

    lines.push('', type === 'nfc' ? 'Bu kapsam için teklifinizi iletir misiniz?' : 'Bu talep için fiyat ve üretim kapsamını netleştirebilir misiniz?');

    const url = `https://wa.me/905302466903?text=${encodeURIComponent(lines.join('\n'))}`;
    if (popup && !popup.closed) {
      popup.opener = null;
      popup.location.href = url;
    } else {
      // 'noopener' ile window.open her zaman null döner ve bu sayfa da WhatsApp'a giderdi; bağ açıldıktan sonra koparılır.
      const opened = window.open(url, '_blank');
      if (opened) opened.opener = null;
      else window.location.href = url;
    }
    if (files && uploadEndpoint && !folderName) {
      setStatus('Dosyalar gönderilemedi; WhatsApp açıldığında dosyaları sohbete ekleyebilirsin.', 'error');
    } else {
      setStatus(folderName ? 'Dosyaların iletildi; teklif özeti WhatsApp için hazırlandı.' : 'Teklif özeti WhatsApp için hazırlandı.', 'success');
    }
  });

  // URL-prefill: /teklif/?tur=nfc&paket=profesyonel
  const params = new URLSearchParams(window.location.search);
  const rawType = (params.get('tur') || '').toLowerCase();
  const typeAliases = {
    nfc: 'nfc',
    kurumsal: 'kurumsal',
    prototip: 'prototip',
    maket: 'maket',
    'kisiye-ozel': 'kisiye-ozel',
    'ozel-uretim': 'kisiye-ozel',
    ozel: 'kisiye-ozel',
    özel: 'kisiye-ozel',
    diger: 'diger',
    diğer: 'diger'
  };
  setType(typeAliases[rawType] || typeSelect?.value || 'kisiye-ozel');

  // Bağlantılar masa sayısını ayrı yazar (paket=ozel-kapasite&masa=25); formda ikisi tek seçenektir.
  const tableParam = params.get('masa');
  const packageParam = [params.get('paket'), `${params.get('paket')}-${tableParam}`]
    .find(value => value && packageSelect && [...packageSelect.options].some(opt => opt.value === value));
  if (packageParam) {
    packageSelect.value = packageParam;
    setType('nfc');
  } else if (params.get('paket') === 'ozel-kapasite') {
    packageSelect.value = 'ozel-kapasite-custom';
    setType('nfc');
  }
  if (countInput && !countInput.disabled && Number(tableParam) > 0) countInput.value = String(Number(tableParam));
  const capacityParam = params.get('kapasite') || tableParam;
  if (capacityParam && feedbackSelect && [...feedbackSelect.options].some(opt => opt.value === capacityParam)) {
    feedbackSelect.value = capacityParam;
  }
  if (capacityParam && cardCount && [...cardCount.options].some(opt => opt.value === capacityParam)) cardCount.value = capacityParam;

  nfcOptions.forEach(input => { if (!input.disabled && params.get(input.name.slice(4)) === '1') input.checked = true; });

  // Malzeme testinden gelen: malzeme adreste, cevaplar aynı sekmenin deposunda. Ziyaretçinin yazdığının üstüne yazılmaz.
  const material = params.get('malzeme'), materialSelect = form.elements.prototip_malzeme;
  const fromTest = ['PLA', 'PETG'].includes(material);
  if (fromTest) {
    if (materialSelect) materialSelect.value = material;
    try {
      const summary = sessionStorage.getItem('bg-malzeme-testi') || '';
      if (summary && detail && !detail.value) detail.value = `${summary}\n`;
      sessionStorage.removeItem('bg-malzeme-testi');
    } catch (_) { /* depolama kapalı */ }
  }

  updateFiles();
  updateNfc();

  // Malzeme testinden gelen ziyaretçi doğrudan bilgi alanlarında başlar. NFC görünümü zaten formla açılır (teklif-nfc).
  // Geri dönüş ve yenilemede tarayıcının kendi konumu geçerlidir; ziyaretçi kaydırdıysa karışılmaz.
  const details = form.querySelector('[data-quote-dynamic]');
  const visit = performance.getEntriesByType?.('navigation')[0]?.type;
  if (details && !window.location.hash && fromTest && (!visit || visit === 'navigate')) {
    let touched = false;
    const jump = () => { if (!touched) details.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(name => window.addEventListener(name, () => { touched = true; }, { once: true, passive: true }));
    const later = () => setTimeout(jump);          // main.js her açılışta sayfayı en üste alır; konum ondan sonra verilir
    later();
    document.addEventListener('DOMContentLoaded', later, { once: true });
    window.addEventListener('pageshow', () => { later(); document.fonts?.ready.then(later); }, { once: true });
  }
})();
/* AD_TASI: formda yazılan ad, dosya bırakılınca dosya adımındaki ad alanına da geçer (boşsa) */
addEventListener('DOMContentLoaded',()=>{const s=document.querySelector('[data-stl-studio]'),a=document.querySelector('#quote-name');if(!s||!a)return;new MutationObserver(()=>{const b=s.querySelector('input[autocomplete=name],input[data-stl-name],input[placeholder^="Adınız"]');if(b&&s.classList.contains('has-model')&&a.value.trim()&&!b.value.trim()){b.value=a.value;b.dispatchEvent(new Event('input',{bubbles:true}))}}).observe(s,{attributes:true,attributeFilter:['class']})});
