(() => {
  'use strict';

  const panel = document.querySelector('[data-bg-assistant="v3.3.03"]');
  const trigger = document.querySelector('[data-bg-assistant-trigger]');
  const dataNode = document.querySelector('[data-bg-assistant-data]');
  if (!panel || !trigger || !dataNode) return;

  // v3.3.129: bilgi dosyası her sayfaya gömülmez; asistana ilk yönelişte bir kez indirilir.
  let data = {}, loading = null;
  const loadData = () => loading ||= fetch(dataNode.dataset.bgAssistantData)
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then(json => { data = json; })
    .catch(error => { loading = null; console.warn('[BG Assistant] bilgi dosyası alınamadı.', error); });

  // V3.3.156: sitenin bütün sayfa metni ayrı dosyadadır; pencere açılınca arkadan iner, soruya uyan bölümler yapay zekâya verilir.
  let pageRows = [], pagesLoading = null;
  const loadPages = () => pagesLoading ||= fetch(dataNode.dataset.bgAssistantData.replace(/bg-assistant\.json.*$/, `asistan-bilgi.json?v=${data.version || ''}`))
    .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
    .then(rows => { pageRows = indexPages(rows); })
    .catch(error => { pagesLoading = null; console.warn('[BG Assistant] sayfa metinleri alınamadı.', error); });

  const closeButton = panel.querySelector('[data-bg-assistant-close]');
  const messages = panel.querySelector('[data-bg-assistant-messages]');
  const form = panel.querySelector('[data-bg-assistant-form]');
  const input = panel.querySelector('[data-bg-assistant-input]');
  const sendButton = panel.querySelector('.bg-assistant-send');
  const quickButtons = [...panel.querySelectorAll('[data-bg-assistant-prompt]')];
  const handoff = panel.querySelector('[data-bg-assistant-whatsapp]');
  const endpoint = () => window.BG_ASSISTANT_ENDPOINT || data.assistant_api?.endpoint || 'https://ai.bgstudio.com.tr/api/bg-assistant';
  const brandLogo = document.querySelector('.bg-assistant-mark img')?.getAttribute('src') || 'assets/brand/bgstudio3d-monogram.webp';
  const state = { started: false, lastUser: '', lastAssistant: '', busy: false, history: [] };


  // V3.3.49: some in-app browsers (Instagram, Facebook WebViews) shrink the layout
  // viewport itself when the keyboard opens, so visualViewport.height equals innerHeight.
  // Track the tallest height seen at this width and treat a big drop while typing as "keyboard open".
  let baseWidth = window.innerWidth;
  let baseHeight = window.innerHeight;
  const syncAssistantViewport = () => {
    const viewport = window.visualViewport;
    const height = Math.round(viewport?.height || window.innerHeight || 0);
    const offsetTop = Math.round(viewport?.offsetTop || 0);
    if (height > 0) document.documentElement.style.setProperty('--bg-assistant-vvh', `${height}px`);
    document.documentElement.style.setProperty('--bg-assistant-vvo', `${offsetTop}px`);
    const typing = document.activeElement === input;
    if (window.innerWidth !== baseWidth) { baseWidth = window.innerWidth; baseHeight = window.innerHeight; }
    else if (!typing) baseHeight = Math.max(baseHeight, window.innerHeight);
    const visualShrunk = Boolean(viewport && height < window.innerHeight * .78);
    const layoutShrunk = typing && height < baseHeight * .8;
    const keyboardOpen = Boolean(height > 0 && !panel.hidden && (visualShrunk || layoutShrunk));
    document.body.classList.toggle('bg-assistant-keyboard', keyboardOpen);
  };

  const fold = value => String(value || '')
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i').replaceAll('ğ', 'g').replaceAll('ü', 'u')
    .replaceAll('ş', 's').replaceAll('ö', 'o').replaceAll('ç', 'c');

  const tokens = value => fold(value).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(t => t.length > 1);
  const hasAny = (query, words) => {
    const normalized = fold(query);
    return words.some(word => normalized.includes(fold(word)));
  };
  // NFC sayfalarında, NFC projelerinde ve yorum rehberlerinde genel "Teklif" bağlantısı form yerine sistem seçimini açar.
  const nfcPick = document.querySelector('.footer-v3202-primary[data-nfc-secim]'), onNfcPage = !!nfcPick || /\/nfc-qr\//.test(location.pathname);
  const makeAction = (label, href, extra = {}) => (onNfcPage && /^Teklif/.test(label) && /teklif\/$/.test(href || '') ? { label: 'Sistemini seç', href: nfcPick?.href || '/nfc-qr/#sistemler', ...extra } : { label, href, ...extra });

  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const CHEVRON = icon('M9.5 6l6 6-6 6'), OUTSIDE = icon('M8 16L16.5 7.5M9.5 7H17v7.5');

  // Bağlantılar tek bir liste: ürünse küçük görsel, ad ve fiyat; sayfaysa yalnızca adı.
  const actionList = actions => {
    const list = document.createElement('div');
    list.className = 'bg-assistant-list';
    actions.forEach(action => {
      if (!action?.href) return;
      const link = document.createElement('a'), outside = /^https?:\/\//i.test(action.href);
      link.href = action.href;
      if (outside) { link.target = '_blank'; link.rel = 'noopener'; }
      if (action.img) {
        const img = document.createElement('img');
        Object.assign(img, { src: action.img, alt: '', width: 44, height: 44, decoding: 'async' });
        img.addEventListener('error', () => img.remove(), { once: true });
        link.appendChild(img);
      }
      const text = document.createElement('span');
      text.className = 'bg-assistant-row-text';
      const label = document.createElement('span');
      label.textContent = action.label || 'İncele';
      text.appendChild(label);
      if (action.price) {
        const price = document.createElement('small');
        price.textContent = action.price;
        text.appendChild(price);
      }
      link.appendChild(text);
      link.insertAdjacentHTML('beforeend', outside ? OUTSIDE : CHEVRON);
      list.appendChild(link);
    });
    return list;
  };

  const addMessage = (role, text, actions = [], extraClass = '') => {
    const row = document.createElement('div');
    row.className = `bg-assistant-message is-${role}${extraClass ? ` ${extraClass}` : ''}`;

    const bubble = document.createElement('div');
    bubble.className = 'bg-assistant-bubble';

    if (extraClass === 'is-pending') {
      const dots = document.createElement('span');
      dots.className = 'bg-assistant-typing';
      dots.setAttribute('aria-label', text || 'Yanıt hazırlanıyor');
      dots.innerHTML = '<i></i><i></i><i></i>';
      bubble.appendChild(dots);
    } else {
      const p = document.createElement('p');
      p.textContent = text;
      bubble.appendChild(p);
    }

    row.appendChild(bubble);
    if (actions.length) row.appendChild(actionList(actions));
    messages.appendChild(row);
    return row;
  };

  const currentProduct = () => {
    const path = fold(window.location.pathname);
    return (data.products || []).find(product => {
      const slug = fold(product.slug || '');
      return slug && (path.includes(`/urunler/${slug}/`) || path.endsWith(`/${slug}/`));
    }) || null;
  };

  // V3.3.131: ürün kartı yalnızca anlamlı kelime eşleşince çıkar. Bağlaç, soru eki ve her üründe geçen kelimeler sayılmaz;
  // kelimeler parça parça değil, Türkçe ek payı bırakılarak kökten karşılaştırılır (lambanı = lambası).
  const fillerWords = new Set(('acaba adet adres adresi adresini alabilir almak ama ancak arada ariyorum aslinda bana baska bile bir biraz biri birsey bize boyle bu bul bulur bunlar bunu bunun cok daha '
    + 'degil diye eder en fiyat fiyati formu formun formunun gibi gore hakkinda hangi hazir hem hepsi icin ile ilgili ise istiyorum iyi kac kadar kisiye lazim lira link linki linkini mi misin misiniz mu musun musunuz '
    + 'nasil ne neden nedir nerede olan olarak olsun olur oner onerir ozel satin sayfa sayfasi sayfasinin sey siparis site sitesi size sizin sizde studio su tam teklif tl uretim urun urunler urunu var ve veya verir vermek yada yapar yapiyor yazar yok').split(' '));
  const wordTokens = value => tokens(value).filter(word => word.length > 2 && !fillerWords.has(word));
  const sameWord = (a, b) => {
    if (a === b) return true;
    const limit = Math.min(a.length, b.length);
    if (limit < 4) return false;
    let shared = 0;
    while (shared < limit && a[shared] === b[shared]) shared += 1;
    return shared >= 4 && shared >= limit * .7;
  };
  // Sayfa metninde arama: kelimenin ilk beş harfi karşılaştırılır, az sayfada geçen kelime daha çok sayılır.
  const pageKeys = value => [...new Set(tokens(value).filter(word => word.length > 2 || word === 'qr').flatMap(word => word.length > 5 ? [word.slice(0, 5), `~${word.slice(0, 4)}`] : [word, ...(word.length > 3 ? [`~${word.slice(0, 4)}`] : [])]))];
  const indexPages = rows => {
    const list = rows.map(([path, title, head, text]) => ({ path, title, head, text, top: new Set(pageKeys(`${title} ${head}`)), body: new Set(pageKeys(text)) }));
    const seen = new Map();
    list.forEach(row => new Set([...row.top, ...row.body]).forEach(key => seen.set(key, (seen.get(key) || 0) + 1)));
    list.weight = key => seen.has(key) ? Math.log(1 + list.length / seen.get(key)) * (key[0] === '~' ? .5 : 1) : 0;      // ~: yalnız dört harfi tutan kelime (saklıyor, saklama)
    return list;
  };
  const pagesFor = (query, count = 8) => {
    const asked = pageKeys(query).filter(key => pageRows.weight?.(key));
    if (!asked.length) return [];
    const plain = new Set(pageKeys([...fillerWords].join(' '))), weigh = key => pageRows.weight(key) * (plain.has(key) ? .4 : 1);
    const total = asked.reduce((sum, key) => sum + weigh(key), 0), perPage = {}, perHead = {};
    return pageRows.map(row => ({ row, score: asked.reduce((sum, key) => sum + weigh(key) * ((row.top.has(key) ? .7 : 0) + (row.body.has(key) ? .6 : 0)), 0) / total * (row.path === window.location.pathname ? 1.15 : 1) }))
      .filter(item => item.score >= .3).sort((a, b) => b.score - a.score)
      .filter(item => (perPage[item.row.path] = (perPage[item.row.path] || 0) + 1) <= 4 && (perHead[item.row.head] = (perHead[item.row.head] || 0) + 1) <= 2).slice(0, count);
  };
  // "Evet" ya da "Hayır" ile başlayan cevap yalnız o türden bir soru sorulduysa gösterilir.
  const asksYesNo = query => /\b(mi|mu)(yim|yiz|sin|siniz|dir|dur|ydi)?\b/.test(fold(query).replace(/[^a-z0-9\s]/g, ' '));
  const fitsQuestion = (row, query) => !/^(evet|hayır)(?![a-zçğıöşü])/i.test(row.text) || asksYesNo(query);
  // Soru sitedeki bir sık sorulan soruyla aynıysa yanıtı da oradan verilir (yapay zekâ kapalıyken).
  const faqFor = query => {
    const asked = pageKeys(query), weigh = list => list.reduce((sum, key) => sum + (pageRows.weight?.(key) || 0), 0);
    if (asked.length < 2) return null;
    const found = pageRows.filter(row => row.head.endsWith('?') && fitsQuestion(row, query)).map(row => {
      const head = pageKeys(row.head), shared = weigh(head.filter(key => asked.includes(key)));
      return { row, score: Math.min(shared / (weigh(asked) || 1), shared / (weigh(head) || 1)) };
    }).filter(item => item.score >= .7).sort((a, b) => b.score - a.score);
    // Aynı soru birkaç sayfada ayrı yanıtlanıyorsa ("Nasıl sipariş veririm?") yalnız açık olan sayfanınki verilir.
    const top = found.filter(item => item.score > (found[0]?.score || 0) - .05), here = top.find(item => item.row.path === window.location.pathname);
    return (here || (new Set(top.map(item => item.row.head)).size === 1 && top.length > 1 ? null : top[0]))?.row || null;
  };
  const scoreProduct = (product, query) => {
    const q = fold(query), words = wordTokens(query);
    // Düzenleyici, organizer ve organizatör aynı şeydir; hangisi yazılırsa yazılsın bir kez sayılır.
    const same = (word, token) => sameWord(word, token) || (/^(duzenl|organiz)/.test(token) && /^(duzenl|organiz)/.test(word));
    const qTokens = [...new Set(words)];
    const name = fold(product.name), nameWords = wordTokens(product.name), categoryWords = wordTokens(product.category), tagWords = wordTokens((product.tags || []).join(' ')), descriptionWords = wordTokens(product.description);
    let score = 0;
    if (name && q.includes(name)) score += 18;
    if (product.slug && q.includes(fold(product.slug))) score += 12;
    qTokens.forEach(token => {
      if (nameWords.some(word => same(word, token))) score += /^(duzenl|organiz)/.test(token) ? 8 : 4;      // asıl aranan ürünün türüdür
      else if (tagWords.some(word => same(word, token))) score += 3;
      if (categoryWords.some(word => same(word, token))) score += 2;
      if (descriptionWords.some(word => same(word, token))) score += 1;
    });
    if (hasAny(query, ['kişiselleştir', 'kisisellestir', 'isimli', 'özel isim']) && product.personalizable) score += 3;
    return score;
  };

  const productMatches = query => (data.products || [])
    .map(product => ({ product, score: scoreProduct(product, query) }))
    .filter(item => item.score >= 3).sort((a,b) => b.score - a.score)
    .filter((item, _, list) => item.score >= list[0].score * .6).slice(0,3).map(item => item.product);
  const productActions = products => products.map(product => makeAction(product.name, product.href, { price: product.price, img: product.img }));

  const domainWords = [
    'nfc','qr','restoran','masa','stand','feedback','duo','trio','google yorum','dijital menü','dijital menu',
    'ürün','urun','lamba','stand','anahtarlık','anahtarlik','tutucu','kask','dekor',
    'özel üretim','ozel uretim','prototip','parça','parca','kurumsal','toptan','logolu',
    'mimarlık','mimarlik','architecture','kargo','teslim','berkant','bg studio',
    'figür','figur','biblo','maket','yorum standı','yorum standi','petg','malzeme','stl','3mf','dosya','iade',
    'isimli','isme özel','kalemlik','organizer','takı','bebek harfi','doğum harfi','masaj','adresiniz','referans','toplu'
  ];

  // V3.3.110: topics that have their own page. Checked before the broader NFC / custom / architecture rules,
  // so "Google yorum standı", "fotoğraftan figür" or "mimari maket" get the page that answers them.
  const topicWords = {
    bulk: ['toplu','toptan','promosyon','hediyelik','logolu'],
    reviewLink: ['yorum bağlantı','yorum link','yorum adres'],
    reviewTool: ['yorum qr','yorum karekod','yorum için qr','qr oluştur','qr kodu oluştur','ücretsiz qr'],
    quickStand: ['hızlı bağlantı','hızlı stand','tek stand','wifi','wi-fi','birden fazla bağlantı','instagram'],
    projects: ['yaptığınız iş','önceki iş','referans','projeleriniz','neler yaptınız','yaptıklarınız'],
    contact: ['adresiniz','neredesiniz','yeriniz nerede','atölyeniz','telefon numara','iletişim','konumunuz'],
    local: ['kuşadası'],
    scale: ['ölçek','kaç cm','kaç santim'],
    figure: ['figür','figur','biblo','fotoğraftan','fotograftan','heykelcik'],
    reviewStand: ['yorum standı','yorum standi','google yorum stand','yorum stand'],
    model: ['maket','vaziyet','jüri','juri'],
    material: ['petg','pla mı','pla mi','pla ile','pla nedir','pla veya','hangi malzeme','malzeme','reçine','recine','naylon','abs '],
    file: ['stl','3mf','obj dosya','dosya hazırla','dosya hazirla','dosya nasıl','için dosya','dosyam','dosya gönder','dosya gonder','çizdiğim','tasarımımı','bastırabilir mi','stl stüdyo','stl studyo'],
    priceHow: ['fiyat nasıl','fiyat nasil','neye göre','neye gore','fiyatı ne belirler','fiyati ne belirler','kaç gram','gramaj','gram başı'],
    returns: ['iade','geri gönder','geri ver','yanlış bas','bozuk','kusurlu','değişim','degisim','hasarlı','hasarli','kırık geldi','kirik geldi'],
    delivery: ['kargo','teslim','elden','söke','soke','didim','selçuk','selcuk','gönderim','gonderim']
  };
  // V3.3.131: litofan lamba ürün listesinde değil, kendi tasarım sayfasında satılır.
  const isPhotoLamp = query => hasAny(query, ['litofan','litofon','litophane','lithophane'])
    || (hasAny(query, ['foto','resim']) && hasAny(query, ['lamba','ışık küp','ışıklı küp']));
  const answerNamesLamp = text => hasAny(text, ['litofan','lithophane','fotoğraflı gece lamba','fotoğraflı lamba']);
  const photoLampAction = () => makeAction('Fotoğraflı litofan lamba', data.links?.photo_lamp);
  // Genel kelimeyle açılan konularda ikinci koşul da aranır; yoksa "kuş biblosu" figür, "logolu futbol anahtarlığı" toplu üretim sanılır.
  const figureWords = ['figür','biblo','obje','dekor','heykel'];
  const decorProduct = query => {
    const asked = wordTokens(query).filter(token => !figureWords.some(word => sameWord(fold(word), token)));
    return (data.products || []).some(item => item.category_key === 'dekoratif-duvar'
      && wordTokens(item.name).some(word => !figureWords.some(skip => sameWord(fold(skip), word)) && asked.some(token => sameWord(word, token))));
  };
  const topicGate = {
    bulk: query => !hasAny(query, ['futbol','takım','galatasaray','fenerbahçe','beşiktaş','trabzon']) || hasAny(query, ['toplu','toptan','promosyon']),
    reviewLink: query => !hasAny(query, ['stand']),
    reviewTool: query => !hasAny(query, ['stand','menü']),
    quickStand: query => hasAny(query, ['stand','nfc','qr','hızlı bağlantı','hızlı stand']) && !['wifi', 'ucqr'].includes(nfcKind(query)),
    contact: query => !hasAny(query, ['nfc','qr','stand']),
    local: query => hasAny(query, ['3d','baskı','yazıcı']) && !hasAny(query, ['kargo','teslim','elden']),
    scale: query => hasAny(query, ['maket','ölçek','1/']),
    figure: query => !hasAny(query, ['maket']) && (hasAny(query, ['foto','yaptır','yapar mı','yapıyor mu','benze']) || !decorProduct(query))
  };
  const topicOf = query => isPhotoLamp(query) ? 'photoLamp'
    : (Object.keys(topicWords).find(key => hasAny(query, topicWords[key]) && (!topicGate[key] || topicGate[key](query))) || '');

  // İsme özel tasarımlar: "üstünde adı yazan kalemlik", "küpeler için isimli stand" doğru tasarım sayfasına gider.
  const namedTypes = [
    ['isimli-kalemlik', /\bkalem/], ['isimli-makyaj-organizeri', /\bmakyaj|\borganizer|\bfirca/],
    ['isimli-taki-standi', /\btaki\b|\btakilar|\bkupe|\bkolye/], ['bebek-dogum-harfi', /\bbebek harf|\bdogum (bilgi|harf|tarihi yaz)|\bbebe\w*\b.*\b(harf|isim|isme|isimli|adi|ismi)\b/]
  ];
  const asksName = query => /\b(is(me|mine|mime|imlere) ozel|isimli|isim yaz\w*|(ismi|adi)(m|n|ni|nin|mi|miz)? yaz\w*|adina ozel|adima ozel)\b/.test(fold(query));
  const namedOf = query => {
    const folded = fold(query), bySlug = slug => (data.products || []).find(item => item.slug === slug);
    const types = namedTypes.filter(([slug, pattern]) => pattern.test(folded) && (asksName(query) || slug === 'bebek-dogum-harfi' || (slug === 'isimli-kalemlik' && /\bkalem(li|ler)/.test(folded)))).map(([slug]) => bySlug(slug)).filter(Boolean);
    if (types.length) return { items: types.slice(0, 3), all: false };
    if (!asksName(query)) return null;
    const rest = folded.replace(/\b(is(me|mine|mime|imlere) ozel|isimli|isim|ismi\w*|adi\w*|yaz\w*|kisiye|neler|hediye\w*)\b/g, ' ');
    if (productMatches(rest).length) return null;      // "isimli anahtarlık" kendi ürününe gider
    const items = namedTypes.map(([slug]) => bySlug(slug)).filter(Boolean);
    return items.length ? { items, all: true } : null;
  };
  const namedActions = named => [...productActions(named.items), ...(named.all ? [makeAction('İsme özel hediyeler', data.links?.named)] : [])];

  const effectiveQuery = (query, history = []) => {
    const clean = String(query || '').trim();
    if (!clean) return '';
    if (hasAny(clean, domainWords)) return clean;
    const userTurns = (history || []).filter(item => item?.role === 'user').slice(-2);
    if (!userTurns.length) return clean;
    const prior = userTurns.map(item => item.content).filter(Boolean).join(' · ');
    return `${prior} · ${clean}`;
  };

  const answerProductMatches = text => {
    const normalized = fold(text);
    return (data.products || [])
      .filter(product => {
        const name = fold(product?.name || '');
        return name && normalized.includes(name);
      })
      .sort((a, b) => normalized.indexOf(fold(a.name)) - normalized.indexOf(fold(b.name)))
      .slice(0, 3);
  };

  const contextualCount = value => {
    const normalized = fold(value);
    const match = normalized.match(/(?:^|\s)(\d{1,3})\s*(?:['’]\s*)?(?:lu|li|lü|lı|lik|luk|lük|lık|adet)(?:\s|$)/i);
    if (!match) return null;
    const number = Number(match[1]);
    return Number.isFinite(number) && number >= 1 && number <= 120 ? number : null;
  };

  const formatTl = value => {
    const number = Number(value);
    if (!Number.isFinite(number)) return String(value || '').trim();
    return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(number)} TL`;
  };

  // "Çerçeveli dalga masa lambası", "kişiye özel mıknatıslı açacak": ürün adının en az iki kelimesi geçiyorsa ürün soruluyordur.
  const namesProduct = query => {
    const words = wordTokens(query).filter(word => !/^masa/.test(word));
    return (data.products || []).some(item => new Set(wordTokens(item.name).filter(word => words.some(other => sameWord(word, other)))).size > 1);
  };
  const isNfcIntent = query => !phoneHolder(fold(query)) && (!!menuNew(fold(query)) || (hasAny(query, ['masa']) && !namesProduct(query) && !hasAny(query, ['lamba','masaüst','masa üst','masa alt','masaj','masam','masası','çalışma','bardak','tutucu','kalem','organizer'])) || hasAny(query, [
    'nfc','qr','restoran','dijital menü','dijital menu','feedback','memnuniyet','geri bildirim',
    'google yorum','yorum sistemi','başlangıç paket','baslangic paket',
    'profesyonel paket','premium paket','hızlı bağlantı','hizli baglanti',
    'feedback duo','feedback trio','adisyon','karekod','alerjen','premium plus','yorum topla','yorum art','yorum al','yorum sayı','yorum kazan','daha fazla yorum',
    'kart yapış','yapışan kart','erişim kart','qr kart','nfc kart','hybrid','hibrit','wifi stand','wi-fi stand','hesap iste','yorumlarım','google puan','menümü','menümüz','wifi şifre','wi-fi şifre','garson'
  ]) || /\b(trio|duo)(ya|yu|nun|da|dan)?\b|\bmenu|\d ?masa(m|miz|li|lik|si|ya)?\b|\bhesa(p|bi)\b.{0,24}(getir|gotur|stand|tutucu)|\biban\b.*(stand|paylas|goster|okut)|menu\w* telefon/.test(fold(query)) || wifiStand(fold(query)) || threeQr(fold(query)) || kidsTable(fold(query)) || businessTalk(query));

  // V3.3.156: işletme sahibi mesleğini yazınca ("kuaför salonum var") ona uyan sistem önerilir. Kurallar: tools/product_manager/asistan_v33156.py
  const SUFFIX = '(?:l[ae]r)?(?:i?m|u?m|i?miz|u?muz|i?n|u?n)?(?:[iuae]|y[iuae]|n[iuae]|d[ae]n?|d[ae]ki|il?e)?\\b';
  const businessOf = text => {
    const folded = fold(text).replace(/[^a-z0-9\s]/g, ' ');
    return (data.businesses || []).find(item => {
      item.pattern ||= new RegExp(`\\b(?:${item.words.split('|').map(word => word.length < 6 ? word + SUFFIX : word).join('|')})`);
      return item.pattern.test(folded);
    }) || null;
  };
  const madeItem = ['tabela','isimlik','kapı num','plaket','maket','parça','prototip','logolu','anahtarlık','magnet','hediye','figür','biblo','lamba','toplu','toptan','promosyon','3d baskı','kalemlik'];
  const businessTalk = query => Boolean(businessOf(query)) && !hasAny(query, madeItem) && !(data.products || []).some(item => fold(query).includes(fold(item.name)));

  const nfcPackageMatch = query => {
    const folded = fold(query);
    return (data.nfc?.packages || []).find(pkg => {
      const name = fold(pkg?.name || '');
      if (!name) return false;
      if (folded.includes(name)) return true;
      if (name.includes('profesyonel') && folded.includes('profesyonel')) return true;
      if (name.includes('başlangıç') && (folded.includes('başlangıç') || folded.includes('baslangic'))) return true;
      if (name.includes('premium') && folded.includes('premium') && !folded.includes('feedback')) return true;
      if (name.includes('hızlı bağlantı') && (folded.includes('hızlı bağlantı') || folded.includes('hizli baglanti'))) return true;
      if (name.includes('feedback duo') && folded.includes('feedback duo')) return true;
      return false;
    }) || null;
  };

  /* Kasa Wi-Fi standı: "wifi için stand var mı", "stand wifi şifresini versin". Başka bağlantı ya da masa geçiyorsa ürün o değildir. */
  const wifiStand = folded => (/kasa wi.?fi/.test(folded) || (/\bwi.?fi/.test(folded) && /\bstand/.test(folded))) && !/instagram|google|whatsapp|iban|tek stand|hizli|menu|restoran|masa|feedback|\bduo\b|\btrio\b/.test(folded.replace(/masa (erisim )?kart\w*/g, ''));
  /* v3.3.164: panelsiz, tek ödemeli 3 QR'lı stand. "3 qr lı stand", "iban için qr stand", "yıllık ücret olmasın" gibi. Panel ya da başka ürün geçiyorsa o değildir; NFC yalnız "3 qr 3 nfc" ya da panelsiz, tek ödemeli istenirse. */
  const threeNfc = folded => /\bnfc/.test(folded) && /\bstand/.test(folded) && !/hizli|menu|restoran|feedback|adisyon|\bduo\b|\btrio\b|wi.?fi|telefon|kart|\b4\b|\bdort|panelli/.test(folded)
    && (/\b(3|uc) qr\b.{0,12}\b(3|uc) nfc/.test(folded) || (/\b(3|uc|uclu)\b/.test(folded) && /google|yorum|panelsiz|tek odeme|yillik (ucret\w* )?(yok|olmasin|istemi)/.test(folded)));
  const threeQr = folded => threeNfc(folded) || /\bstand/.test(folded) && !/\bnfc|hizli|menu|restoran|feedback|adisyon|\bduo\b|\btrio\b|wi.?fi|telefon|kart|\b4\b|\bdort|panelli|dis firca/.test(folded)
    && (/\b(3|uc)(lu| lu)? (adet |tane )?(qr|karekod)|\buclu qr|\b(3|uc) ?['’]? ?lu stand|\buclu stand/.test(folded) || (/\biban\b/.test(folded) && /\bqr|karekod/.test(folded))
      || (/panelsiz|tek odeme|(yillik|panel|aylik)\w*( ucret\w*)? (olmasin|istemi|olmadan|yok)/.test(folded) && /\b(3|uc|uclu)\b|instagram|whatsapp|iban|baglanti/.test(folded)));
  /* Çocuklu masa: "oyun alanlı kafemiz var", "çocuklar standı alıp götürüyor". Çocuk için ürün sorusu (telefon standı, lamba, oyuncak) buraya girmez. */
  const kidsTable = folded => /cocuk|oyun alan/.test(folded) && /oyun alan|\bqr\b|\bnfc|stand\w* (al|kaldir|at|gotur|oyna|dusur)|(kafe|cafe|restoran|isletme)\w*/.test(folded) && !/telefon|tablet|lamba|kalemlik|hediye|dogum gun/.test(folded);
  /* v3.3.162: dijital menüye gelen üç özellik (saatli indirim, çocuk için öneri, misafirler ne soruyor). Mağazamızdaki indirim ve hediye soruları buraya girmez. */
  const menuNew = folded => {
    if (/hediye|oyuncak|dogum gun/.test(folded)) return '';
    if (/happy hour|saatli indirim/.test(folded) || (/indirim/.test(folded) && /belirli|saatler|saat aralig|bos saat|gunler|menude|menum/.test(folded))) return 'indirim';
    if (/cocu[kg]/.test(folded) && /oner|tavsiye/.test(folded) && /aile|menu|asistan|misafir|restoran|yemek|tabak/.test(folded)) return 'cocuk';
    if (/(misafir|musteri)\w* .{0,24}\bne(ler|yi|leri)? .{0,14}sor/.test(folded) || /asistana (ne |neler )?(yaz|sor)|yazismalar/.test(folded)) return 'sorular';
    return '';
  };
  /* İşletmeye logolu telefon tutucu anahtarlık: toplu soruluyorsa, müşteriye hediye/satılık ürün aranıyorsa ya da müşteriler masada telefondan video izliyorsa. */
  const phoneHolder = folded => {
    const shop = /kafe|cafe|restoran|isletme|musteri|misafir|dukkan|firma|sirket|oyun alan/.test(folded);
    if (/telefon\w* (tutucu|stand|tutan)\w*( anahtarlik)?/.test(folded) && !/masaustu|\bqr\b|\bnfc/.test(folded)) return shop || /logo|toplu|toptan|promosyon|\b\d{2,} ?(adet|tane)|adetli/.test(folded);
    if (/telefon|video|cizgi film|\bdizi/.test(folded) && /izl|seyre/.test(folded)) return shop;
    return shop && /promosyon|(musteri|misafir)\w* (hediye|dagit|sat)|hediye ed|dagitabil|satabil/.test(folded) && !/\bqr\b|\bnfc|menu|yorum|lamba|figur|magnet|maket|tabela|sevgili|dogum gun/.test(folded);
  };
  const nfcKind = text => {
    const folded = fold(text);
    if (/premium plus/.test(folded)) return 'plus';
    if (wifiStand(folded)) return 'wifi';
    if (threeQr(folded)) return 'ucqr';
    if (kidsTable(folded)) return 'kart';
    if (!/kartvizit|(kredi|banka|hediye|kimlik) kart/.test(folded) && (/erisim kart|\bhybrid|\bhibrit|yapis\w* kart|kart\w* yapis|\b(masa|qr|nfc|duo|trio) kart/.test(folded) || (/\bqr (duo|trio)\b/.test(folded) && !/stand|feedback|adisyon/.test(folded)) || (/\bkart(?!viz|on|al|us|pos)/.test(folded) && /masa|\bqr\b|nfc|menu|\bduo\b|\btrio\b/.test(folded)) || /stand (istemi|olmasin|durmasin|koymak istemi)/.test(folded))) return 'kart';
    if (/\btrio\b/.test(folded)) return 'trio';
    if (/\bduo\b|feedback|adisyon|memnuniyet|geri bildirim|\bhesa(p|bi|bin)\b.{0,24}(getir|gotur|gel|ver|stand|tutucu)/.test(folded)) return 'duo';
    if (/hizli (baglanti|stand)|\biban\b|\b(kasa|banko|resepsiyon|tezgah)(da|ya|ye|de|m|mda|mizda|nin|nda|sinda)?\b/.test(folded)) return 'hizli';
    if (/\byorum/.test(folded) && !/menu/.test(folded)) return 'yorum';
    if (/menu|restoran|alerjen|garson|\d ?masa|\bmasa(lar|ya|da|mda|miz)|(baslangic|profesyonel|premium) paket/.test(folded)) return 'restoran';
    return '';
  };
  // Hızlı Bağlantı Standı'nın iki fiyatı var; kaç bağlantı istendiği söylenmediyse ikisi de yazılır.
  const fourLinks = folded => { const son = [...folded.matchAll(/\b(?:(?:3|4|uc|dort)\b[ '’]*(?:adet |tane |farkli |ayri )?(?:baglanti|link|nokta|nfc|qr|lu\b|li\b)|dortlu|uclu)/g)].pop(); return son ? /^(4|dort)/.test(son[0]) : null; };
  const quickPrice = (four = null) => {
    const row = key => (data.nfc?.packages || []).find(item => item.key === key), uc = row('hizli_stand'), dort = row('hizli_stand_4');
    const yaz = (item, sayi) => item ? `${sayi} bağlantılı stand ${formatTl(item.price)}, yıllık yenilemesi ${formatTl(item.renewal)}.` : '';
    return `${four === true ? yaz(dort, 4) : four === false ? yaz(uc, 3) : `${yaz(uc, 3)} ${yaz(dort, 4)}`} QR, logo çizimi ve ilk 12 ay fiyatın içinde.`.trim();
  };
  // Konuşmadan ihtiyaç okunur, en son söylenen geçerlidir. Kapasite ve fiyat hep fiyat tablosundan gelir.
  const nfcPlan = (query, history = []) => {
    const plan = { kind: '', business: null, count: 0, named: null };
    const turns = [...(history || []).filter(item => item?.role === 'user').slice(-4).map(item => item.content), query];
    turns.forEach(text => {
      const folded = fold(text), business = businessTalk(text) ? businessOf(text) : null;
      let kind = nfcKind(text);
      plan.reviews = kind === 'yorum' && plan.kind === 'restoran';      // menü konuşulurken "yorum da" denirse aynı stand yeter
      if (plan.reviews) kind = '';
      if (plan.kind === 'kart' && ['duo', 'trio', 'restoran', 'yorum'].includes(kind) && !/feedback|adisyon|\bstand|restoran paket/.test(folded)) kind = '';      // kart konuşulurken "trio olsun" ya da "menü de olsun" kart modelidir
      if (/dijital menu|menu\w* (de |da )?(ekle|olsun|iste|dahil|koy|ac)|menulu|menu(su)?yle|(\+|\bve|\bile|\bart[ie]) ?menu/.test(folded)) plan.menu = !/menu\w* (istemi|olmasin)/.test(folded);
      if (kind && kind !== plan.kind) { if (plan.kind) plan.count = 0; plan.kind = kind; plan.named = null; }
      if (business && business !== plan.business) { if (plan.business && !kind) { plan.kind = ''; plan.count = 0; } plan.business = business; }
      const count = folded.match(/(\d{1,3}) ?(?:adet |tane )?(?:masa|stand|adisyon|kart|(?:qr |hybrid |hibrit |(?:premium )?feedback )?(?:duo|trio)\b)/)?.[1] || (['kart', 'duo', 'trio'].includes(plan.kind) && folded.match(/(\d{1,3}) ?(?:adet|tane)\w*\b(?! (?:qr|nfc|baglanti|link|hedef|menu))/)?.[1]) || (/^\D{0,12}\d{1,3}\D{0,14}$/.test(folded.trim()) && !/tl|lira|cm|yas/.test(folded) ? folded.match(/\d{1,3}/)[0] : contextualCount(text));
      if (Number(count)) plan.count = Number(count);
      const named = nfcPackageMatch(text);
      if (named?.tables && /paket|baslangic|profesyonel|premium/.test(folded)) plan.named = named;
    });
    const { business, count } = plan, byTables = business?.plan === 'restoran' || /\d ?masa/.test(fold(turns.join(' ')));
    if (plan.kind === 'yorum') plan.kind = byTables ? 'duo' : 'yorum';
    if (plan.kind === 'restoran' && business?.plan === 'hizli' && !/\d ?masa|restoran/.test(fold(turns.join(' ')))) plan.kind = 'hizli';
    plan.kind ||= business?.plan || '';
    if (!plan.kind) return null;
    const nfc = data.nfc || {}, links = data.links || {}, form = `${links.quote}?tur=nfc`;
    const fits = (rows, key) => (rows || []).filter(row => Number(row[key])).sort((a, b) => a[key] - b[key]);
    if (plan.kind === 'restoran') {
      const rows = [...fits(nfc.packages, 'tables'), ...fits(nfc.special_restaurant_packages, 'tables')];
      const row = plan.named || (count ? rows.find(item => item.tables >= count) : null);
      if (row) plan.size = { name: row.name ? `${row.name} paketi` : `${row.tables} masalık paket`, cap: row.tables, nfc: row.total_nfc || row.nfc, price: row.price, renewal: row.renewal, included: `${row.tables * 3} QR, dijital menü, web sitesi, logo çizimi ve kurulum` };
      plan.over = Boolean(count && !row);
      plan.from = rows[0]; plan.unit = 'masa'; plan.page = makeAction('Restoran sistemi', links.restaurant);
      plan.quote = plan.over ? makeAction(`${count} masa için teklif al`, `${form}&paket=ozel-kapasite&masa=${count}`) : makeAction(row ? `${row.tables} masalık paketi seç` : 'Paketini seç', `${links.restaurant}#${row ? `masa-${row.tables}` : 'paketler'}`);
    } else if (plan.kind === 'duo' || plan.kind === 'trio') {
      const title = plan.kind === 'duo' ? 'Duo' : 'Trio', rows = fits(nfc[`feedback_${plan.kind}_packages`], 'stands'), row = count ? rows.find(item => item.stands >= count) : null;
      if (row) plan.size = { name: `Premium Feedback ${title}`, cap: row.stands, nfc: row.nfc, price: row.price, renewal: row.renewal, included: `${row.nfc} QR ve logo çizimi` };
      plan.addon = plan.menu ? nfc.extras?.[row?.stands >= 25 ? 'trio_menu_25' : 'trio_menu'] : null;
      plan.over = Boolean(count && !row);
      plan.from = rows[0]; plan.unit = 'stand'; plan.page = makeAction('Premium Feedback Duo ve Trio', links.feedback);
      plan.quote = plan.over ? makeAction(`${title} için teklif al`, `${form}&paket=feedback-${plan.kind}`) : makeAction(row ? `${row.stands} stand ${title} seç` : `${title} standını kur`, `${links.feedback}#${plan.kind}${row ? `-${row.stands}` : ''}${plan.addon ? '-menu' : ''}`);
    } else if (plan.kind === 'kart') {
      // Model en son söylenendir: "trio" dendikten sonra "duo olsun" denirse duo.
      const last = (one, two) => turns.map(fold).reduce((pick, text) => one.test(text) ? 1 : two.test(text) ? 0 : pick, 0);
      const key = `${last(/hybrid|hibrit|dokun|nfc/, /yalniz qr|sadece qr|\bqr (duo|trio)/) ? 'hybrid' : 'qr'}-${last(/\btrio\b|\b(3|uc) (qr|hedef|baglanti)/, /\bduo\b|\b(2|iki) (qr|hedef|baglanti)/) ? 'trio' : 'duo'}`;
      const model = (nfc.card_packages || []).find(item => item.key === key) || { rows: [] };
      const row = model.rows.find(item => item[0] >= count) || null;      // sayı söylenmediyse en küçük paket
      if (row) plan.size = { name: `${row[0]} ${model.name} kart`, cap: row[0], code: `${row[0] * model.qr} QR${model.nfc ? ` ve ${row[0] * model.nfc} NFC` : ''}`, price: row[1], renewal: row[2], included: 'QR ve logo çizimi' };
      plan.addon = plan.menu ? nfc.extras?.[row?.[0] >= 25 ? 'card_menu_25' : 'card_menu'] : null;
      plan.over = Boolean(count && !row); plan.unit = 'kart'; plan.page = makeAction('Masa Erişim Kartı', links.card);
      plan.quote = plan.over ? makeAction('Kart için teklif al', `${form}&paket=kart-${key}`) : makeAction(row ? `${row[0]} kartı seç` : 'Kartını seç', `${links.card}#${key}${row ? `-${row[0]}` : ''}${plan.addon ? '-menu' : ''}`);
    } else if (plan.kind === 'wifi') {
      plan.page = makeAction('Kasa Wi-Fi standı', `${links.review_stand}#wifi`);
      plan.quote = makeAction('Kartla birlikte seç', `${links.card}#qr-duo-wifi`);
    } else if (plan.kind === 'hizli') {
      plan.four = fourLinks(fold(turns.join(' ')));
      plan.page = makeAction('Hızlı Bağlantı Standı', links.quick_stand);
      plan.quote = makeAction('Bağlantılarını seç', `${links.quick_stand}#baglantilar${plan.four === true ? '-4' : ''}`);
    } else if (plan.kind === 'ucqr') {
      plan.page = makeAction('3’lü standı gör', `${links.review_stand}#uc-qr`);
      plan.quote = makeAction('Panelli Hızlı Bağlantı Standı', links.quick_stand);
    } else if (plan.kind === 'yorum') {
      plan.page = makeAction('Google yorum standı', links.review_stand);
      plan.quote = makeAction('Panelli Hızlı Bağlantı Standı', links.quick_stand);
    } else {
      plan.page = makeAction('Premium Plus', links.premium_plus);
      plan.quote = makeAction('Bugünkü restoran paketleri', links.restaurant);
    }
    return plan;
  };
  // Kesin kurallar (tools/product_manager/asistan_v33156.py kurallar): menü eki, bağlantı seçimi ve değişikliği, IBAN, bozulma, yenileme ve net fiyat.
  // Bu sorularda yapay zekâ beklenmez, tutar her zaman fiyat dosyasındakidir.
  const rules = () => data.nfc?.kurallar || {};
  const asksPriceOf = folded => /fiyat|kac (tl|para|lira)|ne kadar|kaca\b|ucret(i|leri)? (ne|kac)/.test(folded) && !/ne kadar (sure|zaman|surede)|kac gun|teslim/.test(folded);
  // Soruda adı açıkça geçen NFC ürünü. Yalnız "menü" ya da "bağlantı" demek ürün seçmek değildir.
  const namedKind = folded => {
    if (/hizli (baglanti|stand)/.test(folded)) return 'hizli';
    if (/\b(3|uc)\b ?['’]? ?(lu|baglantili) stand|\buclu\b|\b(3|uc) (qr|nfc|karekod)/.test(folded) && !/feedback|kart/.test(folded)) return 'ucqr';
    if (wifiStand(folded)) return 'wifi';
    if (/yorum stand/.test(folded)) return 'yorum';
    if (nfcKind(folded) === 'kart' || (/\bkart(?!viz|on|al|us|pos)/.test(folded) && /baglanti|link/.test(folded))) return 'kart';
    if (/\btrio\b/.test(folded)) return 'trio';
    if (/\bduo\b|adisyon|feedback/.test(folded)) return 'duo';
    if (/restoran|lokanta|\d ?masal/.test(folded)) return 'restoran';
    return '';
  };
  const soldKind = history => (history || []).filter(item => item?.role === 'user').reduce((kind, item) => { const now = namedKind(fold(item.content)); return now && !(kind === 'kart' && /duo|trio/.test(now) && !/feedback|adisyon|\bstand/.test(fold(item.content))) ? now : kind; }, '');
  // Yeni soruda başka bir ürün geçiyorsa eski konuşma taşınmaz ("20 masalık restoran ne kadar?" kart konuşulurken sorulsa da restorandır).
  const freshHistory = (query, history = []) => {
    const folded = fold(query), now = namedKind(folded), before = soldKind(history);
    if (!now) return topicOf(query) === 'photoLamp' || (data.products || []).some(item => folded.includes(fold(item.name))) ? [] : history;
    if (asksPriceOf(folded) && /\d ?(adet|tane|kart|stand|masa)/.test(folded)) return [];      // adedi ve ürünü yazılmış fiyat sorusu kendi başına tamdır
    if (now === before || (before === 'kart' && /duo|trio/.test(now) && !/feedback|adisyon|\bstand/.test(folded))) return history;
    return [];
  };
  const LINK_NAMES = [['instagram', 'Instagram'], ['tripadvisor', 'Tripadvisor'], ['iban', 'IBAN'], ['whatsapp', 'WhatsApp'], ['facebook', 'Facebook'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['telegram', 'Telegram'], ['linkedin', 'LinkedIn'], ['pinterest', 'Pinterest'], ['snapchat', 'Snapchat'], ['threads', 'Threads'], ['web site', 'Web sitesi'], ['google', 'Google yorumu'], ['menu', 'Dijital menü']];
  const kindPage = kind => { const links = data.links || {}; return {
    restoran: ['Restoran sistemi', `${links.restaurant}#paketler`], duo: ['Feedback Duo ve Trio', `${links.feedback}#fiyat`], trio: ['Feedback Duo ve Trio', `${links.feedback}#fiyat`], kart: ['Masa Erişim Kartı', `${links.card}#fiyat`],
    hizli: ['Hızlı Bağlantı Standı', `${links.quick_stand}#baglantilar`], ucqr: ['3’lü stand', `${links.review_stand}#uc-qr`], yorum: ['Google yorum standı', links.review_stand], wifi: ['Kasa Wi-Fi standı', `${links.review_stand}#wifi`]
  }[kind] || ['NFC + QR sistemleri', `${links.nfc}#sistemler`]; };
  const ruleFor = (query, history = []) => {
    const rule = rules(), q = fold(query).replace(/[’']/g, ' ').replace(/\s+/g, ' ').trim();
    if (!rule.iban || q.length > 160 || (q.match(/\?/g) || []).length > 1 || phoneHolder(q) || menuNew(q) || namesProduct(query)) return null;
    const named = namedKind(q), context = soldKind(history), kind = named && !(context === 'kart' && /duo|trio/.test(named) && !/feedback|adisyon|\bstand/.test(q)) ? named : context, yesNo = asksYesNo(query);
    const say = (text, start = '', ...pages) => ({ text: `${start}${text}`, actions: (pages.length ? pages : [kind]).map(item => makeAction(...kindPage(item))) });
    const yearly = ['restoran', 'duo', 'trio', 'kart', 'hizli'].includes(kind), found = LINK_NAMES.filter(([word]) => q.includes(word));

    if (/(yenileme|yillik|aidat)/.test(q) && /(odem|yap|yenile|al)(ez|az|mez|maz|ezs|azs|esem|asam|emezs)/.test(q) || /yenilemez(se|sem)|yenilemesem/.test(q)) return say(rule.yenilenmezse);
    if (/bozul|okumaz|calismaz|arizalan|kirilir|garanti/.test(q) && /\bstand|\bkart|nfc|\bqr/.test(q)) return say(rule.bozulma, '', ...(kind ? [kind] : ['']));
    if (/google/.test(q) && /yorum/.test(q) && /baglanti|link|adres|\bqr/.test(q) && !/stand/.test(q) && /ucret|para(li|si)?\b|bedava/.test(q)) return { text: `${yesNo ? 'Hayır, ücretsiz. ' : ''}${rule.google_ucret}`, actions: [makeAction('Ücretsiz yorum QR’ı oluştur', data.links?.review_qr)] };

    const change = /degis|guncelle/.test(q) && !/fiyat|renk|tasarim|logo/.test(q);
    if (change && /sifre|wi ?-?fi|ag ad/.test(q) && !/restoran|menu/.test(q)) return say(rule.wifi_sifre, '', 'wifi');
    if (change && kind === 'wifi') return say(rule.wifi_sifre);
    if (change && kind === 'yorum') return say(rule.yorum_degisim);
    if (change && kind === 'ucqr') {
      const phone = /iban|whatsapp|numara|telefon/.test(q), other = found.some(([word]) => !['iban', 'whatsapp'].includes(word));
      return phone && !other ? say(rule.uclu_degisim) : other && !phone ? say(rule.uclu_diger) : say(`${rule.uclu_degisim} Öteki bağlantılar QR’ın içindedir, değişirse stand yeniden basılır.`);
    }
    if (change && /\bmenu/.test(q) && !/yerine|baglanti|link|adres/.test(q) && yesNo) return say(rule.menu_degisim, 'Evet. ', kind === 'kart' || kind === 'duo' || kind === 'trio' ? kind : 'restoran');
    if (change && yearly && (found.some(([word]) => word !== 'menu') || /baglanti|link|adres|degisiklik/.test(q)) && !/yerine/.test(q)) return say(rule.degisim, !yesNo || /kendi(m|si)\b/.test(q) ? '' : /ucret|para/.test(q) ? 'Hayır. ' : 'Evet. ');

    if (/\biban/.test(q) && /hangi|nere|hangisi/.test(q)) return say(rule.iban, '', '');
    const fits = /olur mu|olabilir mi|koyabil|konur|konul|ekle(n|ye|ne|r)|secebil|secilir|baglanir|yapilir|yapabil|yerine/.test(q);
    const wanted = LINK_NAMES.filter(([word]) => (q.includes('yerine') ? q.split('yerine').pop() : q).includes(word)).map(([, label]) => label);
    if (kind && fits && (yesNo || /yerine/.test(q)) && wanted.length && !asksPriceOf(q)) {
      const menu = wanted.includes('Dijital menü'), menuKind = named || kind;      // "Duo'ya menü" sorusu kart konuşulmuş olsa da standı anlatır
      if (kind === 'hizli' && menu) return say(rule.menu_hizli, 'Hayır. ', 'hizli', 'restoran');
      if (kind === 'wifi' || (kind === 'yorum' && !wanted.every(label => label === 'Google yorumu'))) return say(menu ? rule.menu_uclu : rule.secim_yok, 'Hayır. ', kind, 'ucqr');
      if (menu && !/yerine/.test(q)) return kind === 'restoran' ? say(rule.menu_restoran, /ucretli/.test(q) ? 'Hayır. ' : 'Evet. ') : kind === 'ucqr' ? say(rule.menu_uclu) : say(menuKind === 'kart' ? rule.menu_kart : rule.menu_duo, /ucretsiz|bedava/.test(q) ? 'Hayır, ücretli. ' : 'Evet. ', menuKind);
      if (kind !== 'yorum') return say(`${wanted.join(' ve ')} olur. ${rule.secim}`, 'Evet, ');
    }
    if (kind && /menu/.test(q) && yesNo && /var mi|dahil mi|gelir mi|ucretli mi|ucretsiz mi/.test(q) && named) return { hizli: say(rule.menu_hizli, 'Hayır. ', 'hizli', 'restoran'), restoran: say(rule.menu_restoran, /ucretli mi/.test(q) ? 'Hayır. ' : 'Evet. '), ucqr: say(rule.menu_uclu), yorum: say(rule.menu_uclu, 'Hayır. '), wifi: say(rule.menu_uclu, 'Hayır. '), kart: say(rule.menu_kart), duo: say(rule.menu_duo), trio: say(rule.menu_duo) }[kind];

    // Net fiyat: ürün ve gerekiyorsa adedi belli.
    if (asksPriceOf(q) && ['wifi', 'ucqr', 'yorum'].includes(named)) return say({ wifi: rule.wifi_fiyat, ucqr: rule.uclu_fiyat, yorum: rule.yorum_fiyat }[named]);
    if (asksPriceOf(q) && isNfcIntent(effectiveQuery(query, history))) {
      const plan = nfcPlan(query, history);
      if (plan && !plan.over && (plan.size || (named === 'hizli' && plan.kind === 'hizli'))) return { text: planText({ ...plan, priceOnly: true }), actions: planActions(plan) };
    }
    return null;
  };
  const planActions = (plan, quoteFirst = true) => quoteFirst && /\/teklif\/|#/.test(plan.quote.href) ? [plan.quote, plan.page] : [plan.page, plan.quote];
  const planText = plan => {
    const { kind, business, size, count, from } = plan;
    const price = () => {
      if (plan.over) return `120 ${{ masa: 'masanın', kart: 'kartın' }[plan.unit] || 'standın'} üstünde fiyatı kapsama göre teklifte netleştiriyoruz.`;
      if (!size) return from ? `${from.tables || from.stands} ${plan.unit === 'masa' ? 'masalık' : 'standlık'} paket ${formatTl(from.price)}. Kaç ${plan.unit === 'masa' ? 'masan var' : 'stand istersin'}?` : '';
      if (plan.addon) return `Toplam ${formatTl(size.price + plan.addon.price)}: ${size.name}${kind === 'kart' ? '' : ` ${size.cap} ${plan.unit}`} ${formatTl(size.price)}, dijital menü ${formatTl(plan.addon.price)}. İlk 12 aydan sonra yıllık yenileme ${formatTl(size.renewal + plan.addon.renewal)}. QR ve logo çizimi fiyatın içinde, menüyle birlikte web siten de gelir.`;
      const head = kind === 'kart' ? `${count && count !== size.cap ? `${count} kart için ` : ''}${size.name}, ${size.code}: ${formatTl(size.price)}` : size.cap ? `${count && count !== size.cap ? `${count} ${plan.unit} için ` : ''}${size.name}${size.name.startsWith(String(size.cap)) ? '' : ` ${size.cap} ${plan.unit}`}, ${size.nfc} NFC: ${formatTl(size.price)}` : `Fiyatı ${formatTl(size.price)}`;
      return `${head}. ${size.included[0].toLocaleUpperCase('tr-TR')}${size.included.slice(1)} fiyatın içinde.${size.renewal ? ` İlk 12 aydan sonra yıllık yenileme ${formatTl(size.renewal)}.` : ''}`;
    };
    // Fiyat sorusunda yalnız fiyat yazılır, ürün yeniden tanıtılmaz.
    if (plan.priceOnly) {
      const text = { hizli: () => quickPrice(plan.four), wifi: () => rules().wifi_fiyat, ucqr: () => rules().uclu_fiyat, yorum: () => rules().yorum_fiyat, plus: () => '' }[kind]?.() ?? price();
      if (text) return text;
    }
    const also = business?.also && business.plan === kind ? ` ${business.also}` : '';
    if (kind === 'restoran' && plan.reviews) return `Google yorumu aynı standda durur: üç bağlantıdan biri Google yorum sayfanı açar. Yorumu hesapla birlikte istemek istersen adisyon tutuculu Premium Feedback Duo ayrıca eklenebilir.\n\n${price()}`;
    if (kind === 'restoran') return `${business?.plan === 'restoran' ? `${business.label} için masadaki NFC standını öneririm. ${business.why}` : 'Masadaki stand menünü açar, Google yorumu toplar; üç bağlantıyı da sen seçersin.'} Menü 10 dilde açılır, web sitesi pakete dahildir.\n\n${price()}${also}`;
    if (kind === 'duo') return `Google yorumu için Premium Feedback Duo’yu öneririm: çalışanın hesabı standla masaya getirir, müşteri hesaba bakarken telefonunu yaklaştırır, Google yorumun ya da Instagram’ın açılır. Ayrıca rica etmesi gerekmez.\n\n${price()}`;
    if (kind === 'trio') return `Premium Feedback Trio adisyon tutuculu standda üç bağlantı taşır; üçünü de sen seçersin.\n\n${price()}`;
    if (kind === 'hizli') return `${business?.plan === 'hizli' ? `${business.label} için Hızlı Bağlantı Standı öneririm: ${business.links} tek standda. ${business.why}` : 'Hızlı Bağlantı Standı kasada ya da bankoda durur; Instagram, Google yorumu, WhatsApp, web sitesi ya da IBAN tek standda açılır. 3 ya da 4 bağlantılı yapılır, standart 3’tür.'}\n\n${quickPrice(plan.four)} Bağlantı değişikliğini panelden istersin, ücretsiz yapılır.${also}`;
    if (kind === 'kart') return `Masa Erişim Kartı çift taraflı bant ya da yapıştırıcıyla masaya sabitlenir; stand gibi yer kaplamaz, çocuklar alıp oynayamaz. Renkleri ve çizimi logona göre tasarlanır. Dört modeli var: QR Duo 2 QR, QR Trio 3 QR; Hybrid Duo ve Hybrid Trio’da aynı hedefler NFC ile dokunarak da açılır.\n\n${price()}${plan.addon ? '' : ' İstersen karta dijital menü de ücretli eklenir.'}`;
    if (kind === 'wifi') return `Kasa Wi-Fi standı kasada durur, QR kodu okutan misafir şifre sormadan Wi-Fi’ye bağlanır. ${rules().wifi_fiyat} Restoran paketi alırsan gerekmez, Wi-Fi bilgisi menünün içinde.`;
    if (kind === 'ucqr') return `${rules().uclu_fiyat} Panel yoktur; WhatsApp ve IBAN sonradan değişebilir, öteki bağlantılar QR’ın içindedir. Açılışları görmek ya da her bağlantıyı değiştirebilmek istersen Hızlı Bağlantı Standı uygun.`;
    if (kind === 'yorum') return `${rules().yorum_fiyat} Müşterin doğrudan Google yorum ekranına gelir. Yanına başka bağlantı istersen 3’lü stand, açılışları da görmek istersen Hızlı Bağlantı Standı uygun.${business ? '' : ' Hesabı masaya getiren bir yerin varsa adisyon tutuculu Feedback Duo da var.'}`;
    return 'Premium Plus geliştiriliyor, henüz satışta değil. Masadan sipariş, misafir profili ve ziyaret ödülleri gelecek; tarihi ve fiyatı netleşince duyuracağız. Dijital menü, web sitesi ve panel bugünkü restoran paketlerinde zaten var.';
  };

  // Yalnızca teklif soruluyorsa (ürün, NFC, özel üretim gibi bir konu adı geçmiyorsa) teklif sayfası verilir.
  const partWords = ['prototip','parça','yedek','ölçülü','teknik model','kırık','kırıl','dişli','aynısını'];
  const isQuoteOnly = query => hasAny(query, ['teklif']) && !topicOf(query) && !isNfcIntent(query) && !productMatches(query).length
    && !hasAny(query, [...partWords,'özel üretim','kişiye özel','yaptır','kurumsal','toptan','logolu','mimar']);

  // V3.3.132: hediye tarifi. Kime, neyi sever ve bütçe cümleden (gerekirse önceki mesajlardan) okunur;
  // ürünler hediye bulucunun kurallarıyla seçilir (data.gifts, kaynağı tools/product_manager/hediye_v33127.py).
  const giftWho = [
    ['es', /\b(es(im|ime|imin|i|ine)|sevgili\w*|kiz arkadas\w*|erkek arkadas\w*|karim(a|in)?|kocam(a|in)?|nisanli\w*|hanimim\w*|partner\w*)\b/],
    ['is', /\b((is|ofis|mesai) arkadas\w*|patron\w*|mudur\w*|ogretmen\w*|hocam\w*|meslektas\w*)\b/],
    ['anne', /\b(anne\w*|babaanne\w*|teyze\w*|halam\w*|kaynana\w*|kayinvalide\w*|yenge\w*)\b/],
    ['baba', /\b(baba(?!anne)\w*|dede\w*|amca\w*|dayi\w*|kayinpeder\w*|eniste\w*)\b/],
    ['bebek', /\b(bebe[kg]\w*|yeni ?dogan\w*)\b/],
    ['cocuk', /\b(cocu[kg]\w*|oglum\w*|oglan\w*|kizim(a|in)?|yegen\w*|torun\w*|(\d|1[0-7]) ?yas\w*)\b/],
    ['arkadas', /\b(arkadas\w*|kardes\w*|abi(m|me|min)|agabey\w*|abla\w*|kuzen\w*|komsu\w*|dost(um|uma|umun)|kanka\w*)\b/],
    ['ben', /\b(kendim|kendime)\b/]
  ];
  const giftLove = [
    ['bakim', /makyaj|kozmetik|\bcilt|\bbakim|\bbakmay|\btaki(lar\w*|si|yi)?\b|\byuzuk|\bkupe|guzellik/],
    ['hayvan', /\bkedi|\bkopek|hayvan|\bkus(lar\w*|u)?\b|tavsan/],
    ['yol', /\baraba|\barac|otomobil|motosiklet|\bmotor(u|cu|a)?\b|surucu|sofor/],
    ['oyun', /oyun|gamer|konsol|playstation|xbox|marvel|batman|iron man|kahraman|anime/],
    ['duzen', /duzen|\bofis(?! arkadas)|calisma masa|\bmasasi/],
    ['ozel', /kisiye ozel|isimli|ismi yaz|\bfoto|anlamli|unutulmaz|duygusal/],
    ['ev', /romantik|\bev(i|ini|ine|im|ime)?\b|dekor|\blamba|cicek|\bsus/],
    ['kucuk', /\bkucuk|\bufak|\bminik/]
  ];
  const giftWord = /hediye|dogum gun|yil ?donum|(sevgili|anne|baba|ogretmen)ler gun|(anne|baba)lar gun|yilbasi/;
  const giftAsk = /\b(seviyor|sever|alabilirim|alsam|alayim|alinir|al(mak|ma) ist\w*|ariyorum|bakiyorum|oner\w*|surpriz\w*)\b/;
  const giftBudget = text => {
    const number = value => Number(String(value).replace(/\./g, ''));
    const found = [...text.matchAll(/(\d{1,3}(?:\.\d{3})+|\d{2,5}) ?(?:tl|lira|₺)/g)].map(m => number(m[1]));
    const loose = text.match(/butce\D{0,16}(\d{1,3}(?:\.\d{3})+|\d{2,5})/);
    if (loose) found.push(number(loose[1]));
    const thousand = text.match(/(?:\b(\d{1,2}) ?)?\bbin ?(?:tl|lira)/);
    if (thousand) found.push(Number(thousand[1] || 1) * 1000);
    return found.length ? Math.max(...found) : 0;
  };
  const readGift = text => {
    const folded = fold(text);
    return {
      who: giftWho.find(([, pattern]) => pattern.test(folded))?.[0] || '',
      love: giftLove.find(([, pattern]) => pattern.test(folded))?.[0] || '',
      age: Number(folded.match(/\b(\d{1,2}) ?yas/)?.[1] || 0), budget: giftBudget(folded), gift: giftWord.test(folded), ask: giftAsk.test(folded),
      other: /\bbaska|\bfarkli|\bdiger/.test(folded)
    };
  };
  const giftOf = (query, history = []) => {
    if (kidsTable(fold(query)) || phoneHolder(fold(query)) || menuNew(fold(query))) return null;
    if (!(data.gifts || []).length || topicOf(query) || hasAny(query, ['nfc','restoran','feedback','kurumsal','toptan','logolu','adet','personel','teklif'])) return null;
    const now = readGift(query), asked = fold(query);
    const fresh = now.gift || (now.who && (now.ask || (now.who === 'cocuk' && now.age) || /oyuncak/.test(asked)));
    const past = (history || []).filter(item => item?.role === 'user').slice(-4).map(item => readGift(item.content)).reverse();
    const start = past.findIndex(item => item.gift || (item.who && item.ask));
    const named = (data.products || []).filter(item => asked.includes(fold(item.name))).map(item => item.name);
    const owned = /\b(aldim|almistim|aldik|almistik|zaten|onceden)/.test(asked) ? named : [];      // "daha önce aldım" denen ürün yeniden önerilmez
    if (!fresh) {
      const follows = now.who || now.love || now.budget || now.other || now.ask || /\b(ucuz|pahali|evet|olur|esnek|farketmez|fark etmez)/.test(asked);
      if (start < 0 || !follows || (named.length && !owned.length)) return null;
    }
    const wish = { ...now, owned };
    for (const item of start < 0 ? [] : past.slice(0, start + 1)) {      // yeniden eskiye; kişi değiştiyse eski ilgi taşınmaz
      if (wish.who && item.who && item.who !== wish.who) break;
      wish.who ||= item.who; wish.age ||= item.age; wish.love ||= item.love; wish.budget ||= item.budget;
    }
    return wish;
  };
  // hediye-bulucu.js içindeki seçimle aynı kural
  const tooYoung = wish => wish?.who === 'cocuk' && wish.age > 0 && wish.age < 6;      // ürün kayıtlarında yaş uygunluğu yazmıyor; küçük çocuğa ürün önerilmez
  const giftPicks = (asked, history = [], count = 6) => {
    if (!asked?.who || tooYoung(asked)) return [];
    const only = data.gift_options?.only?.[asked.who];
    const wish = only && !only.includes(asked.love) ? { ...asked, love: only.length === 1 ? only[0] : '' } : asked;
    const has = (item, key, value) => item[key].split(' ').includes(value);
    const suits = (item, key) => has(item, key, wish.who) || (wish.love && has(item, key, `${wish.who}:${wish.love}`));
    const score = item => (wish.love && has(item, 's', wish.love) ? 100 : 0) + (suits(item, 'k') ? 10 : 0) + (wish.love === 'ozel' ? 0 : item.o * 2) + item.n
      - (!wish.love && (has(item, 's', 'oyun') || has(item, 's', 'yol')) ? 20 : 0);      // ilgi söylenmediyse oyun ve araba ürünü öne geçmez
    const said = wish.other ? fold((history || []).filter(item => item?.role === 'assistant').map(item => item.content).join(' ')) : '';
    const fit = data.gifts.filter(item => (suits(item, 'k') || suits(item, 'a')) && (!wish.budget || item.f <= wish.budget) && !(said && said.includes(fold(item.name))) && !(wish.owned || []).includes(item.name))
      .sort((a, b) => score(b) - score(a) || b.f - a.f);
    const exact = wish.love ? fit.filter(item => has(item, 's', wish.love)) : fit;
    return (exact.length ? exact : fit).slice(0, count);
  };
  const nearGifts = wish => giftPicks({ ...wish, budget: 0, other: false }, [], 60).sort((a, b) => a.f - b.f).slice(0, 3);
  const giftLink = wish => {
    const base = data.links?.gift_finder;
    if (!wish.who || tooYoung(wish)) return makeAction('Hediye bulucu', base);
    const step = wish.budget ? ([2000, 1500, 1000, 500, 250].find(value => value <= wish.budget) || 250) : 0;
    const query = new URLSearchParams({ kime: wish.who, ...(wish.love ? { sever: wish.love } : {}), butce: wish.budget >= 3500 ? 0 : step });
    return makeAction('Hediye bulucuda gör', `${base}?${query}`);
  };
  const giftAction = item => makeAction(item.name, item.href, { price: item.price, img: item.img });
  const giftActions = (wish, history, answerText) => {
    if (tooYoung(wish)) return [makeAction('WhatsApp', data.links?.whatsapp)];
    const lamp = answerNamesLamp(answerText) ? data.gifts.filter(item => item.href === data.links?.photo_lamp) : [];
    const named = [...lamp, ...answerProductMatches(answerText)].filter(item => !(wish.owned || []).includes(item.name)).slice(0, 3);
    return [...(named.length ? named : giftPicks(wish, history).slice(0, 3)).map(giftAction), giftLink(wish)];
  };

  // "Kapı numarası yaptırmak istiyorum": katalogda karşılığı yoksa özel üretimdir.
  const asksCustom = query => hasAny(query, ['özel üretim','model yaptır','tasarım yaptır']) || (hasAny(query, ['kişiye özel','bana özel']) && (/yaptir|uret/.test(fold(query)) || !productMatches(query).length)) || (/yaptir|yapar mi|yapabilir mi|uretir mi|uretebilir mi|bastir/.test(fold(query)) && !(/yaptir/.test(fold(query)) ? namesProduct(query) : productMatches(query).length) && !hasAny(query, [...partWords,'kurumsal','mimar']));

  // Adı geçen işletmenin proje sayfası ("Circolo kaç yorum kazandı?").
  const projectPage = query => {
    const folded = fold(query);
    const row = pageRows.find(item => item.path.startsWith('/projeler/') && !item.path.includes('/prototip-') && item.path.split('/')[2].split('-').some(part => part.length > 4 && !/^(kusadasi|restaurant|petshop|balik|hukuk|burosu|asansor|pidecisi)$/.test(part) && folded.includes(part)));
    return row ? makeAction(row.title, row.path) : null;
  };

  const holderItem = () => (data.products || []).find(item => /telefon standi anahtarlik|telefon tutucu anahtarlik/.test(fold(item.name)));
  const holderActions = () => [makeAction('Logolu telefon tutucu anahtarlık', `${data.links?.corporate}#telefon-tutucu-anahtarlik`), makeAction('Toplu fiyat al', `${data.links?.quote}?tur=kurumsal`), ...productActions([holderItem()].filter(Boolean))].slice(0, 3);
  const contextualActions = (query, intent = '', history = [], answerText = '') => {
    const links = data.links || {};
    const effective = effectiveQuery(query, history);
    const current = currentProduct();
    const currentIntent = String(intent || '').toLowerCase();
    const asksTransaction = hasAny(effective, [
      'fiyat','fiyatı','fiyati','kaç tl','kac tl','ne kadar','kaça','kaca','teklif','satın','satin',
      'sipariş','siparis','paket','masa','adet'
    ]);

    if (currentIntent === 'founder' || hasAny(effective, ['berkant gökbel','berkant gokbel','kurucu kim','sahibi kim','bg studio sahibi','bg studio kurucusu'])) {
      return [
        makeAction('BG Studio hakkında', links.about || links.contact),
        makeAction('BG Studio Architecture', links.architecture)
      ];
    }

    if (isQuoteOnly(query)) return onNfcPage ? [makeAction('Sistemini seç', `${links.nfc}#sistemler`)] : [makeAction('Özel üretim, kurumsal, parça, maket', links.quote), makeAction('Sistemini seç', `${links.nfc}#sistemler`)];

    if (phoneHolder(fold(query))) return holderActions();
    if (menuNew(fold(query))) return [makeAction('Menünün özelliklerini gör', `${links.restaurant}#${menuNew(fold(query)) === 'sorular' ? 'yazilim' : 'dijital-menu'}`), makeAction('Sistemini seç', `${links.nfc}#sistemler`)];

    const named = namedOf(query);
    if (named && !named.all) return namedActions(named);

    const gift = giftOf(query, history);
    if (gift) return giftActions(gift, history, answerText);
    if (named) return namedActions(named);

    const topic = topicOf(query) || (isNfcIntent(query) || productMatches(query).length ? '' : topicOf(effective));
    if (topic === 'photoLamp') {
      const extra = hasAny(query, [...topicWords.returns, ...topicWords.delivery]) ? [makeAction('Teslimat / İade', links.delivery)] : [];
      return [photoLampAction(), ...extra];
    }
    if (topic === 'bulk') return [makeAction('Kurumsal üretim', links.corporate), makeAction('Teklif oluştur', `${links.quote}?tur=kurumsal`)];
    if (topic === 'reviewLink') return [makeAction('Yorum bağlantısı nasıl alınır?', links.guide_review_link), makeAction('Ücretsiz yorum QR’ı oluştur', links.review_qr)];
    if (topic === 'reviewTool') return [makeAction('Ücretsiz yorum QR’ı oluştur', links.review_qr), makeAction('Yorum QR kodu nasıl yapılır?', links.guide_review_qr)];
    if (topic === 'quickStand') return [makeAction('Hızlı Bağlantı Standı', links.quick_stand), makeAction('Bağlantılarını seç', `${links.quick_stand}#baglantilar`)];
    if (topic === 'projects') return [makeAction('Projeler', links.projects), makeAction('Kurumsal üretim', links.corporate)];
    if (topic === 'contact') return [makeAction('İletişim', links.contact), makeAction('WhatsApp', links.whatsapp)];
    if (topic === 'local') return [makeAction('Kuşadası 3D baskı', links.kusadasi), makeAction('Teklif oluştur', links.quote)];
    if (topic === 'scale') return [makeAction('Maket ölçek hesaplayıcı', links.scale_calculator), makeAction('Mimari maket', links.model)];
    if (topic === 'figure') return [makeAction('Fotoğraftan 3D figür', links.figure), makeAction('Teklif oluştur', `${links.quote}?tur=ozel`)];
    if (topic === 'reviewStand') return [makeAction('Google yorum standı fiyatları', links.review_stand), makeAction('WhatsApp', links.whatsapp)];
    if (topic === 'model') return [makeAction('Mimari maket', links.model), makeAction('Teklif oluştur', `${links.quote}?tur=maket`)];
    if (topic === 'material') return [makeAction('Malzeme testini çöz: PLA mı PETG mi?', links.material_test)];
    if (topic === 'file') return [makeAction('Dosya hazırlama', links.guide_file), makeAction('Dosya yükle (STL Stüdyo)', `${links.quote}?tur=prototip#stl-studyo`)];
    if (topic === 'priceHow') return [makeAction('Fiyatı ne belirler?', links.guide_price), makeAction('Teklif al', links.quote)];
    if (topic === 'returns' || topic === 'delivery') return [makeAction('Teslimat / İade', links.delivery), makeAction('WhatsApp', links.whatsapp)];

    // The endpoint labels intent from the last three questions, so an earlier NFC question keeps it at 'nfc'.
    // Trust that label only when the new question has no topic of its own.
    if (isNfcIntent(effective) || (currentIntent === 'nfc' && !hasAny(query, domainWords))) {
      const plan = nfcPlan(query, history), project = projectPage(query);
      if (project) return [project, makeAction('NFC + QR sistemleri', links.nfc)];
      if (plan) return planActions(plan, Boolean(plan.business || plan.size || asksTransaction));
      return [makeAction('NFC + QR sistemleri', links.nfc), makeAction('Sistemini seç', `${links.nfc}#sistemler`)];
    }

    // Soruda ürünün tam adı geçiyorsa, sohbetin öncesi ne olursa olsun o ürünün kartı gösterilir.
    const asked = (data.products || []).filter(item => fold(query).includes(fold(item.name))).slice(0, 3);
    if (asked.length) return productActions(asked);

    const matched = asksCustom(query) ? [] : productMatches(query);
    if (matched.length && (namesProduct(query) || hasAny(query, ['kişiye özel']))) return productActions(matched);

    if (currentIntent === 'custom' || asksCustom(effective)) {
      return [
        makeAction('Özel üretim', links.custom),
        makeAction('Teklif oluştur', `${links.quote}?tur=ozel-uretim`)
      ];
    }

    if (currentIntent === 'prototype' || hasAny(effective, partWords)) {
      return [
        makeAction('Prototip & Parça', links.prototype),
        makeAction('Teklif oluştur', `${links.quote}?tur=prototip`)
      ];
    }

    if (currentIntent === 'corporate' || hasAny(effective, ['kurumsal','toptan','logolu','adetli üretim','adetli uretim'])) {
      return [
        makeAction('Kurumsal üretim', links.corporate),
        makeAction('Teklif oluştur', `${links.quote}?tur=kurumsal`)
      ];
    }

    if (currentIntent === 'architecture' || hasAny(effective, ['mimarlık','mimarlik','architecture','render','mimari'])) {
      return [makeAction('BG Studio Architecture', links.architecture)];
    }

    if (currentIntent === 'delivery' || hasAny(effective, ['kargo','teslim','elden','kuşadası','kusadasi'])) {
      return [makeAction('Teslimat / İade', links.delivery || links.contact), makeAction('WhatsApp', links.whatsapp)];
    }

    if (currentIntent === 'product' || hasAny(effective, ['ürün','urun','bul','arıyorum','ariyorum','öner','oner','lamba','stand','anahtarlık','anahtarlik','tutucu','kask','dekor'])) {
      const mentioned = answerProductMatches(answerText);
      const matches = mentioned.length ? mentioned : productMatches(effective);
      const lamp = answerNamesLamp(answerText) || hasAny(query, ['gece lamba']) ? [photoLampAction()] : [];
      if (lamp.length || matches.length) return [...lamp, ...productActions(matches)].slice(0, 3);
      if (current) return [makeAction('Ürün sayfası', current.href)];
      if (!pagesFor(query, 1).length) return [makeAction('Ürünleri gör', links.products)];
    }

    // Kendi konusu olmayan soruda, cevabın geçtiği sayfa gösterilir.
    const named_ = productActions(answerProductMatches(answerText)), page = pagesFor(query, 1)[0];
    return named_.length || !page || page.score < .5 ? named_ : [makeAction(page.row.title, page.row.path)];
  };

  // V3.3.130: yapay zekâ bu sitenin sayfa yolunun önüne bazen ana siteyi (bgstudio.com.tr) yazıyor, o adres açılmıyor.
  // Yalnızca bu sitede gerçekten bulunan yollar düzeltilir; ana sitenin kendi adresi olduğu gibi kalır.
  // V3.3.132: bazen de hiç var olmayan bir adres uyduruyor (bgstudio3d.com); BG Studio adlı yabancı adresler bu siteye çevrilir.
  const ownPaths = () => new Set([...Object.values(data.links || {}), ...pageRows.map(row => row.path), ...(data.products || []).map(item => item.href)]
    .filter(path => String(path || '').startsWith('/')).map(path => path.replace(/\/+$/, '')));
  const fixSiteLinks = text => {
    const paths = ownPaths(), site = 'https://3d.bgstudio.com.tr';
    const known = path => path && paths.has(path.replace(/\/+$/, ''));
    return text
      .replace(/(?<![\w@.\-/])(?:https?:\/\/)?((?:[\w-]+\.)*bg-?studio(?:-?3d)?\.(?:com\.tr|com|net|org|tr))((?:\/[\w-]+)*\/?)/gi, (url, host, path) => {
        const name = host.toLowerCase().replace(/^www\./, '');
        if (name === '3d.bgstudio.com.tr') {
          if (!path || path === '/' || known(path)) return url;
          const first = path.split('/')[1], close = [...paths].filter(item => item.length > 3 && first.startsWith(item.slice(1).split('/')[0])).sort((a, b) => a.length - b.length)[0];      // uydurma "/gizlilik-politikasi/" yerine "/gizlilik/"
          return close ? `${site}${close}/` : `${site}/`;
        }
        if (name.endsWith('bgstudio.com.tr')) return name === 'bgstudio.com.tr' && known(path) ? site + path : url;
        return known(path) ? site + path : `${site}/`;
      })
      .replace(/(^|[\s(])(\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/)(?=$|[\s).,;!?])/gim, (all, before, path) => known(path) ? `${before}${site}${path}` : all);
  };

  const cleanAssistantText = text => fixSiteLinks(String(text || '').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (all, label, url) => label === url ? url : `${label}: ${url}`))
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const quickStandText = (query = '') => `Hızlı Bağlantı Standı standart olarak 3 bağlantı açar (Instagram, Google, WhatsApp gibi). İstersen 4 bağlantılı da yapılır; en fazla 4 olur. ${quickPrice(fourLinks(fold(query)))}`;

  // Deterministic site links remain available even when OpenAI is unavailable.
  const localResolve = (query, history = []) => {
    const links = data.links || {};
    const effective = effectiveQuery(query, history);
    const current = currentProduct();
    const matches = productMatches(effective);
    const asksPrice = hasAny(effective, ['fiyat','fiyatı','fiyati','kaç tl','kac tl','kaç para','kac para','ücret','ucret','ne kadar','kaça','kaca']);
    const refersCurrent = hasAny(effective, ['bu ürün','bu urun','bunun','şu ürün','su urun']);

    const rule = ruleFor(query, history);
    if (rule) return rule;
    // Selam yalnızca tam kelimeyse ve yanında bir soru yoksa selamlanır ("masa", "sayfa" içindeki "sa" selam değildir).
    const greeting = /(^|\s)(merhaba|selam|selamlar|hey|sa|gunaydin|iyi aksamlar|naber)(\s|$)/.test(fold(query).replace(/[^a-z0-9\s]/g, ' '));
    if (greeting && !hasAny(query, [...domainWords, 'teklif', 'sipariş']) && !topicOf(query) && !giftOf(query, history)) {
      return { text: 'Merhaba 👋 Buradayım. Ürün, NFC + QR, 3D baskı, malzeme, özel üretim, prototip, kurumsal üretim veya teklif hakkında sorabilirsin.', actions: [] };
    }
    if (hasAny(query, ['berkant gökbel','berkant gokbel','kurucu kim','sahibi kim','bg studio sahibi','bg studio kurucusu','bgstudio sahibi','bgstudio kurucusu'])) {
      const founder = data.business?.founder || {};
      return {
        text: founder.summary || 'Berkant Gökbel, mimar ve BG Studio markasının kurucusudur. BG Studio Architecture ve BG Studio 3D kendisine aittir.',
        actions: [
          makeAction('BG Studio Architecture', links.architecture),
          makeAction('BG Studio 3D', links.products)
        ]
      };
    }
    if (hasAny(query, ['nfc nedir','nfc ne','nfc nasıl','nfc nasil','nfc ne işe','nfc ne ise'])) {
      return { text: data.nfc?.definition || 'NFC, uyumlu telefonu etikete veya standa yaklaştırınca bağlantı ya da dijital içeriği temassız açabilen kısa menzilli iletişim teknolojisidir.', actions: [makeAction('BG Studio NFC + QR', links.nfc)] };
    }
    if (hasAny(query, ['qr nedir','qr ne','nfc qr fark','qr nfc fark'])) {
      return { text: data.nfc?.qr_definition || 'QR kamerayla taranır; NFC ise uyumlu telefonu etikete veya standa yaklaştırarak çalışır. İkisi aynı hedefe alternatif erişim sağlayabilir.', actions: [makeAction('NFC + QR sistemleri', links.nfc)] };
    }
    if (hasAny(query, ['3d baskı nedir','3d baski nedir','3d yazıcı','3d yazici','fdm nedir'])) {
      return { text: data.services?.['3d_printing_general'] || '3D baskı, dijital bir modeli katman katman fiziksel parçaya dönüştüren üretim yöntemidir. FDM baskıda katman dokusu doğal olarak görülebilir.', actions: [makeAction('Ürünler', links.products), makeAction('Özel üretim', links.custom)] };
    }
    const svc = data.services || {};
    const topic = topicOf(query);
    const faq = faqFor(query);
    if (faq) {
      const actions = contextualActions(query, '', history), own = makeAction(faq.title, faq.path);
      return { text: faq.text.replaceAll(' | ', ' '), actions: actions.some(item => item.href?.split(/[?#]/)[0] === faq.path) ? actions : [own, ...actions.filter(item => !['/urunler/'].includes(item.href))].slice(0, 3) };
    }
    if (topic === 'photoLamp' || (!topic && !isQuoteOnly(query) && !isNfcIntent(query) && !productMatches(query).length && topicOf(effective) === 'photoLamp')) {
      const price = String(svc.photo_lamp || '').match(/5 fotoğraflı lamba .*?alıcıya ait\./)?.[0] || '';
      return { text: `Fotoğraflı litofan lambanı kendi sayfasında tasarlıyorsun: 4 ya da 5 fotoğrafını yükle, ışıklı hâlini gör, tasarımını WhatsApp’tan gönder. ${price} Teslim süresini WhatsApp’tan yazıyoruz.`.replace(/\s+/g, ' '), actions: contextualActions(query, '', history) };
    }
    const fresh = menuNew(fold(query));
    if (fresh) {
      const text = { indirim: 'Evet. Gününü, saatini, bölümünü ve oranını sen seçersin. O saat gelince menüde eski fiyatın yanında indirimli fiyat görünür, süre bitince kendiliğinden eski hâline döner. Alkollü içkilere ve günlük fiyatlı ürünlere uygulanmaz.',
        cocuk: 'Evet. Misafir “2 yetişkin 1 çocuk geldik” yazınca asistan menünden çocuk için sade ve tanıdık bir tabak, büyükler için ayrı yemekler seçer. Çocuk için acılı, çiğ ve kafeinli ürünleri önermez; porsiyon, acı ve kılçık için garsona yönlendirir.',
        sorular: 'Evet, konularını görürsün: bir konu kaç kez soruldu, menünde kaç uygun yemek var, hangi istek karşılıksız kaldı. Yazışmalar ve kimin sorduğu kaydedilmez. En çok sorulanlar haftalık raporuna da gelir.' }[fresh];
      return { text: `${text}\n\nDijital menüye dahildir, ek ücreti yoktur.`, actions: contextualActions(query, 'nfc', history) };
    }
    if (phoneHolder(fold(query))) {
      const item = holderItem();
      return { text: `İşletmene logolu telefon tutucu anahtarlık uyar: cepte anahtarlık, masada telefon tutucu. Müşterin yemek yerken ya da kahve içerken telefonunu yaslayıp videosunu izler; çocuklu masalarda da işe yarar. İstersen hediye edersin, istersen adetle satarsın.\n\n${item ? `Tek adet ${item.price}. ` : ''}Toplu siparişte birim fiyat adede göre belirlenir; adedi yazman yeterli.`, actions: holderActions() };
    }
    const named = namedOf(query);
    const namedText = found => found.all ? 'İsme özel tasarımlarımız bunlar. Adını sayfasında yazıp rengini seçiyor, 3B görüyor ve WhatsApp’tan sipariş veriyorsun:'
      : `${found.items.map(item => `${item.name}: ${item.price}.`).join(' ')} Sayfasında yazıyı girip rengini seçiyor, 3B görüyor ve WhatsApp’tan sipariş veriyorsun. Kargo ücreti alıcıya ait.`;
    if (named && !named.all) return { text: namedText(named), actions: namedActions(named) };
    const gift = giftOf(query, history);
    if (!gift && named) return { text: namedText(named), actions: namedActions(named) };
    if (gift) {
      const picks = giftPicks(gift, history).slice(0, 3);
      const near = picks.length ? [] : nearGifts(gift).slice(0, 2);
      const rows = list => list.map(item => `• ${item.name} (${item.price}): ${item.why}`).join('\n');
      const text = picks.length
        ? `${gift.budget ? `${formatTl(gift.budget)} bütçeyle şunları` : 'Şunları'} öneririm:\n${rows(picks)}${data.gift_options?.notes?.[gift.who] ? `\n${data.gift_options.notes[gift.who].replace('bize yazın', 'WhatsApp’tan yaz')}` : ''}`
        : tooYoung(gift) ? 'Ürünlerimizin yaş uygunluğu belirtilmemiş, bu yüzden bu yaş için hazır ürün önermiyorum. Aklındakini WhatsApp’tan yazarsan ne yapabileceğimize birlikte bakalım.'
          : near.length ? `Bu bütçeye uyan hediye yok, en yakınları:\n${rows(near)}`
            : 'Kime alacağını, neyi sevdiğini ve yaklaşık bütçeni yazarsan uygun hediyeleri çıkarırım.';
      return { text, actions: tooYoung(gift) ? [makeAction('WhatsApp', links.whatsapp)] : near.length ? [...near.map(giftAction), giftLink(gift)] : giftActions(gift, history, '') };
    }
    if (isQuoteOnly(query)) {
      return { text: 'Teklif formunda ne istediğini kısaca yazıp fotoğraf veya dosyanı ekleyebilirsin; talebin WhatsApp’tan bize ulaşır.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'bulk') return { text: 'Logolu, markalı ya da adetli üretim yapıyoruz; iş yeri, düğün ve etkinlik için de olur. Teklif için ürünü, adedi ve varsa logonu yazman yeterli.', actions: contextualActions(query, '', history) };
    if (topic === 'reviewLink') return { text: 'Google yorum bağlantını İşletme Profili’ndeki “Daha fazla yorum alın” düğmesinden kopyalarsın; adımları rehberde anlattık. Bağlantıyı ücretsiz aracımıza yapıştırınca QR koda da dönüşür.', actions: contextualActions(query, '', history) };
    if (topic === 'reviewTool') return { text: 'Ücretsiz aracımıza Google yorum bağlantını yapıştırıyorsun, QR kodun ve yazdırılabilir masa kartın hemen hazır oluyor. Üyelik yok.', actions: contextualActions(query, '', history) };
    if (topic === 'quickStand') return { text: quickStandText(query), actions: contextualActions(query, '', history) };
    if (topic === 'projects') return { text: 'İşletmeler ve kişiler için yaptığımız işler Projeler sayfasında.', actions: contextualActions(query, '', history) };
    if (topic === 'contact') return { text: 'Kuşadası’ndayız. WhatsApp’tan yazabilir ya da iletişim sayfasına bakabilirsin.', actions: contextualActions(query, '', history) };
    if (topic === 'local') return { text: 'Kuşadası’nda 3D baskı yapıyoruz; şehir içinde elden teslim, diğer yerlere kargo var. Dosyan, fotoğrafın ya da ölçün yeterli.', actions: contextualActions(query, '', history) };
    if (topic === 'scale') return { text: 'Ölçek hesaplayıcıya gerçek ölçüyü metre olarak yaz; maketin seçtiğin ölçekte kaç santim olacağını A4 kâğıdın yanında gösterir.', actions: contextualActions(query, '', history) };
    if (topic === 'figure') {
      return { text: 'Fotoğraftan kişiye özel 3D figür yapıyoruz: fotoğrafı gönderiyorsun, figürü modelleyip PLA ile basıyoruz. Fiyat, renk ve süre figürün boyutuna ve ayrıntısına göre teklifte netleşir. En iyi sonuç için yüzün net göründüğü, önden ve yandan çekilmiş fotoğraflar gönder.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'reviewStand') {
      return { text: planText({ kind: 'yorum', business: null }), actions: contextualActions(query, '', history) };
    }
    if (topic === 'model') {
      return { text: 'STL, 3MF veya OBJ dosyandan kütle, cephe, vaziyet ve iç mekân maketi basıyoruz. Süre ve fiyat maketin boyutuna, ölçeğine ve parça sayısına göre dosya görüldükten sonra netleşir; jüri veya sunum tarihin varsa ona göre planlarız.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'material' && hasAny(query, ['reçine','recine','naylon','abs ','metal','resin'])) {
      return { text: 'Hayır, üretimi yalnızca PLA ve PETG ile yapıyoruz. Isı, güneş veya darbe dayanımı gereken işlerde PETG, dekoratif ve detaylı işlerde PLA öneriyoruz.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'material') {
      return { text: 'Üretimi yalnızca PLA ve PETG ile yapıyoruz. PLA dekoratif ürünlerde daha keskin detay ve temiz yüzey verir; PETG ısı, güneş, nem ve darbe dayanımı gereken işlerde, örneğin araç içi parçalarda daha uygundur. Dört soruluk testimiz parçana uygun olanı söyler.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'file') {
      return { text: 'STL, 3MF veya OBJ gönderebilirsin; elinde varsa 3MF tercih et. Ölçüler milimetre ve model kapalı olmalı. Dosyan yoksa fotoğraf, ölçü veya eskizle de başlayabiliriz. Teklif sayfasındaki STL Stüdyo yaklaşık gram ve baskı süresini gösterir.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'priceHow') {
      return { text: 'Özel işlerde fiyatı malzeme miktarı, baskı süresi, PLA veya PETG seçimi, adet ve varsa modelleme belirler; adet arttıkça birim fiyat düşer. Kesin fiyatı dosyana veya talebine bakarak veriyoruz.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'delivery') {
      return { text: 'Kuşadası içinde elden teslim yapıyoruz; Söke, Didim, Selçuk ve Türkiye geneline kargoyla gönderiyoruz. Kargo ücreti teslimatta alıcı tarafından ödenir. Hazır ürünler genellikle 1–3 iş gününde üretilip kargoya verilir.', actions: contextualActions(query, '', history) };
    }
    if (topic === 'returns') {
      return { text: svc && data.delivery?.returns ? data.delivery.returns : 'İade koşulları Teslimat / İade sayfasında. Kişiye özel üretilen ürünler iade kapsamında değildir.', actions: contextualActions(query, '', history) };
    }
    if (isNfcIntent(effective)) {
      const plan = nfcPlan(query, history);
      const asked = fold(query);
      if (/siparis/.test(asked) && /masa|menu|misafir|musteri|telefon/.test(asked) && !/kargo|teslim/.test(asked)) return { text: 'Hayır, masadan sipariş gönderme bugün yok. Misafir ürünleri menüde listesine ekler, garsona gösterir; isterseniz masadan garson da çağırır.', actions: contextualActions(query, 'nfc', history) };
      if (/garson|hesap iste/.test(asked) && !/fiyat|kac (tl|para|lira)|ne kadar/.test(asked)) return { text: 'Evet. Dijital menüsü olan işletmede misafir masadan garson çağırabilir ya da hesap isteyebilir; masanın adı panele ve telefonunuza bildirim olarak düşer. İsteğe bağlıdır, ek ücreti yoktur.', actions: contextualActions(query, 'nfc', history) };
      if (plan) return { text: planText(plan), actions: contextualActions(query, 'nfc', history) };
      const near = pagesFor(query, 1)[0];
      if (near?.score >= .55 && fitsQuestion(near.row, query)) return { text: clip(near.row.text.replaceAll(' | ', ' '), 420), actions: contextualActions(query, 'nfc', history) };
      return {
        text: data.nfc?.system_summary || 'BG Studio NFC + QR sistemi menü, feedback, sosyal yönlendirmeler ve işletme analitiğini tek yapıda toplar.',
        actions: contextualActions(query, 'nfc', history)
      };
    }
    if (current && (refersCurrent || (asksPrice && matches.length === 0))) {
      return { text: `${current.name} için sitedeki güncel fiyat ${current.price}.`, actions: [makeAction('Ürün sayfası', current.href), makeAction('WhatsApp', links.whatsapp)] };
    }
    if (matches.length && !hasAny(query, ['kurumsal','toptan','prototip','özel üretim']) && (asksPrice || hasAny(query, ['ürün','urun','bul','arıyorum','ariyorum','lamba','stand','anahtarlık','anahtarlik','tutucu','kask','dekor']))) {
      const first = matches[0];
      return { text: matches.length === 1 ? `${first.name} eşleşiyor. Güncel site fiyatı ${first.price}.` : `Katalogda soruna yakın ${matches.length} seçenek buldum.`, actions: [...(hasAny(query, ['gece lamba']) ? [photoLampAction()] : []), ...productActions(matches)].slice(0, 3) };
    }
    if (asksCustom(query)) {
      return { text: data.services?.custom_production || 'Özel üretimde fikir, görsel, ölçü veya mevcut parçadan ilerleyebiliriz.', actions: [makeAction('Özel üretimi incele', links.custom), makeAction('Teklif oluştur', `${links.quote}?tur=ozel-uretim`)] };
    }
    if (hasAny(query, partWords)) {
      return { text: data.services?.prototype || 'Prototip ve parça üretiminde ölçü, uyum ve işlev önceliklidir.', actions: [makeAction('Prototip & Parça', links.prototype), makeAction('Teklif oluştur', `${links.quote}?tur=prototip`)] };
    }
    if (hasAny(query, ['kurumsal','toptan','işletme','isletme','logolu','adetli üretim','adetli uretim']) && !namesProduct(query)) {
      return { text: data.services?.corporate || 'Kurumsal tarafta markalı ve işletmeye özel seri üretimler planlanabilir.', actions: [makeAction('Kurumsal üretim', links.corporate), makeAction('Sahadan projeler', links.projects)] };
    }
    if (hasAny(query, ['kargo','teslim','kuşadası','kusadasi','elden'])) {
      return { text: 'Kuşadası içinde elden teslim yapıyoruz; Söke, Didim, Selçuk ve Türkiye geneline kargoyla gönderiyoruz. Kargo ücreti teslimatta alıcı tarafından ödenir. Hazır ürünler genellikle 1–3 iş gününde üretilip kargoya verilir.', actions: contextualActions(query, 'delivery', history) };
    }
    if (hasAny(query, ['mimarlık','mimarlik','architecture','render','mimari'])) {
      return { text: 'Mimarlık ve mimari görselleştirme tarafı BG Studio Architecture altında ilerliyor.', actions: [makeAction('BG Studio Architecture', links.architecture)] };
    }
    if (asksPrice || hasAny(query, ['teklif','fiyatlandır','fiyatlandir','sipariş','siparis'])) {
      return { text: 'Hazır ürünlerde fiyat ürün sayfasında görünür. Özel üretim, kurumsal ve NFC işlerinde kapsam değiştiği için teklif akışı daha doğru sonuç verir.', actions: [makeAction('Ürünleri gör', links.products), makeAction('Teklif al', links.quote)] };
    }
    if (hasAny(query, ['whatsapp','iletişim','iletisim','konuşalım','konusalim'])) {
      return { text: 'WhatsApp üzerinden doğrudan BG Studio 3D ile devam edebilirsin.', actions: [makeAction('WhatsApp’a geç', links.whatsapp)] };
    }
    if (matches.length) return { text: 'Katalogda soruna yakın ürünler buldum.', actions: productActions(matches) };
    const page = pagesFor(query, 1)[0];
    if (page?.score >= .6 && fitsQuestion(page.row, query)) return { text: clip(page.row.text.replaceAll(' | ', ' '), 420), actions: [makeAction(page.row.title, page.row.path)] };
    return { text: 'Sorunu biraz daha detaylandırırsan yardımcı olayım. BG Studio ürünleri ve hizmetlerinin yanında NFC, QR ve temel 3D baskı konularını da açıklayabilirim.', actions: [makeAction('Ürünler', links.products), makeAction('NFC + QR', links.nfc), makeAction('Teklif', links.quote)] };
  };

  const setBusy = busy => {
    state.busy = busy;
    // V3.3.81: never touch disabled/readOnly on the input while it is focused — iOS Safari
    // dismisses the keyboard the moment a focused field becomes read-only, so the panel
    // shrank on every reply. The user may keep typing; sending is blocked by state.busy.
    if (input) input.setAttribute('aria-busy', busy ? 'true' : 'false');
    if (sendButton) { sendButton.setAttribute('aria-disabled', busy ? 'true' : 'false'); sendButton.classList.toggle('is-busy', busy); }
    panel.classList.toggle('is-thinking', busy);
  };

  // V3.3.110: the AI endpoint refuses requests over 64 KB, so the catalog and references are sent
  // trimmed: empty fields dropped, long texts shortened. Names, prices and pricing tiers are sent whole.
  const clip = (value, max) => String(value || '').trim().slice(0, max);
  const lean = item => Object.fromEntries(Object.entries(item).filter(([, value]) =>
    !(value === '' || value === false || (Array.isArray(value) && !value.length))));
  const compactCatalog = () => (data.products || []).slice(0, 60).map(product => lean({
    name: product.name,
    category: product.category,
    price: product.price,
    description: clip(product.description, 140),
    href: product.href,
    personalizable: Boolean(product.personalizable),
    materials: product.materials || [],
    features: (product.features || []).slice(0, 3).map(x => clip(x, 80)),
    tags: (product.tags || []).slice(0, 3),
    dimensions: clip(product.dimensions, 120),
    production_time: clip(product.production_time, 120),
    technical_info: clip(product.technical_info, 140),
    usage_info: clip(product.usage_info, 110),
    personalization_info: clip(product.personalization_info, 110),
    pricing_tiers: (product.pricing_tiers || []).map(tier => lean({ label: tier.label, quantity: tier.quantity, price: tier.price, note: clip(tier.note, 60) })),
    production_status: product.production_status === 'active' ? '' : clip(product.production_status, 40)
  }));
  // İstek 64 KB’ı geçemez: NFC sorusunda NFC bilgisi tam, katalog ad ve fiyat; öteki sorularda katalog tam, NFC özet gider.
  const fullRecord = item => lean((({ img, slug, category_key, featured, ...rest }) => rest)(item));
  const askedProducts = (message, effective) => {
    const list = [currentProduct(), ...(productMatches(message).length ? productMatches(message) : productMatches(effective))].filter(Boolean);
    return [...new Map(list.map(item => [item.href, item])).values()].slice(0, 3).map(fullRecord);
  };
  const lightCatalog = () => (data.products || []).map(({ name, price }) => ({ name, price }));
  const compactReferences = () => Object.fromEntries(Object.entries(data.references || {}).map(([group, rows]) => [
    group,
    (Array.isArray(rows) ? rows : []).slice(0, 10).map(row => lean({
      name: row.name,
      headline: clip(row.headline, 110),
      description: clip(row.description, 110),
      category: clip(row.category, 80),
      tags: (row.tags || []).slice(0, 3)
    }))
  ]));

  // Hediye sorusunda yapay zekâya bütün katalog değil, hediye bulucunun bu kişi için seçtikleri gider.
  const giftContext = (message, history) => {
    const wish = giftOf(message, history);
    if (!wish) return null;
    const picks = giftPicks(wish, history), catalog = compactCatalog();
    if (picks.length) return {
      products: picks.map(item => ({ ...(catalog.find(row => row.href === item.href) || {}), name: item.name, price: item.price, href: item.href, usage_info: item.why })),
      note: 'Müşteri hediye arıyor. products listesi hediye bulucunun bu kişi, ilgi ve bütçe için seçtikleridir, sıra önceliktir. Yalnızca bu listeden 2 ya da 3 ürün öner, adlarını ve fiyatlarını aynen yaz, başka ürün adı yazma. Müşteriyi sayfaya yönlendirmekle yetinme.' + (data.gift_options?.notes?.[wish.who] ? ` Şunu da kısaca söyle: ${data.gift_options.notes[wish.who]}` : '')
    };
    if (tooYoung(wish)) return { products: [], note: 'Müşteri küçük bir çocuk için hediye arıyor. Ürünlerin yaş uygunluğu belirtilmemiş; bunu kısaca söyle, ürün önerme, WhatsApp’tan yazmasını iste.' };
    const near = nearGifts(wish);
    if (near.length) return {
      products: near.map(item => ({ name: item.name, price: item.price, href: item.href, usage_info: item.why })),
      note: 'Müşteri hediye arıyor ama bütçesine uyan ürün yok. Bunu tek cümleyle söyle, products listesindeki en yakın fiyatlı 1 ya da 2 ürünü adını ve fiyatını aynen yazarak öner.'
    };
    return { products: catalog, note: 'Müşteri hediye arıyor. Kime alacağı belli değilse kime, neyi sevdiği ve bütçesini tek cümlede sor.' };
  };

  // İşletmelerin güncel yorum ve okutma sayısı sayfadaki kutularla aynı kaynaktan, yalnız sorulunca okunur.
  let results = null;
  const liveResults = () => results ||= fetch('https://nfc.bgstudio.com.tr/kazanim.json').then(r => r.json())
    .then(json => Object.fromEntries(Object.entries(json?.isletmeler || {}).map(([key, row]) => [key, { first_total: row.bas, total_now: row.simdi, taps: row.okutma }]))).catch(() => { results = null; return null; });
  const wait = ms => new Promise(done => window.setTimeout(done, ms));

  const askOpenAI = async (message, priorHistory = []) => {
    const gift = giftContext(message, priorHistory);
    const effective = effectiveQuery(message, priorHistory);
    const aboutNfc = !gift && (isNfcIntent(effective) || ['reviewLink','reviewTool','quickStand','reviewStand'].includes(topicOf(message)) || (onNfcPage && !productMatches(message).length));
    const plan = aboutNfc ? nfcPlan(message, priorHistory) : null;
    const { guide: nfcGuide, advice_rules, feedback_duo_packages, feedback_trio_packages, special_restaurant_packages, card_packages, ...nfcShort } = data.nfc || {};
    const nfc = !aboutNfc ? nfcShort : { ...data.nfc, ...(plan ? { this_question: { suggestion: planText(plan), quote_button: plan.quote.label } } : {}) };
    if (aboutNfc && plan?.kind !== 'kart') delete nfc.card_packages;      // kart tablosu yalnız kart konuşulurken gider
    if (aboutNfc && /referans|ornek|ise yara|sonuc|basari|kazan|art(ti|is|ir)|kac yorum|kimler|hangi isletme/.test(fold(message))) {
      const live = await Promise.race([liveResults(), wait(2500)]);
      if (live) nfc.live_results = { note: 'İşletmenin toplam Google yorum sayısı: standa geçtiği gün ve bugün. Artışın hepsi standdan değildir, aynı sonuç sözü verilmez. taps: standın okutulma sayısı.', ...live };
    }
    const sitePages = gift ? [] : pagesFor(effective).map(({ row }) => ({ page: row.title, url: `https://3d.bgstudio.com.tr${row.path}`, heading: row.head, text: row.text }));
    // Sorulan ürünün bütün kaydı (renk, boy ve model seçeneği, kutu içeriği dahil) ayrıca gider; servis products listesindeki yeni alanları okumaz.
    const asked = gift || aboutNfc ? [] : askedProducts(message, effective);
    const palette = !gift && !aboutNfc && /\brenk|siyah|beyaz|pembe|mavi|yesil|kirmizi|\bsari\b|\bmor\b|gri\b/.test(fold(message));
    // Yanıtın altında açılacak form başlığı önceden söylenir; yazıdaki ad düğmeyle aynı olur.
    const QUOTE_NAMES = { nfc: 'NFC + QR teklif formu', maket: 'Mimari Maket', kurumsal: 'Kurumsal', prototip: 'Prototip / Parça', ozel: 'Özel Üretim', 'ozel-uretim': 'Özel Üretim', 'kisiye-ozel': 'Özel Üretim' };
    const quoteName = QUOTE_NAMES[contextualActions(message, '', priorHistory).map(item => item.href?.match(/\/teklif\/\?tur=([a-z-]+)/)?.[1]).find(Boolean)];
    const services = { ...data.services, ...(phoneHolder(fold(message)) ? { phone_holder_keychain: data.phone_holder } : {}), ...(quoteName ? { quote_button: quoteName } : {}),
      ...(asked.length ? { asked_products_note: 'asked_products sorulan ürünlerin tam kaydıdır. options: seçenekler ve varsa her seçeneğin kendi fiyatı. colors: stoktaki renkler.', asked_products: asked } : {}),
      ...(palette ? { colors_by_product: Object.fromEntries((data.products || []).filter(item => item.colors?.length).map(item => [item.name, item.colors.join(', ')])) } : {}), ...(gift ? { gift_request: gift.note } : {}), ...(sitePages.length ? { site_pages_note: 'site_pages bu soruya en yakın site metinleridir ve şirket gerçeğidir. Cevap oradaysa oradan, kısaca ve kendi cümlenle ver.', site_pages: sitePages } : {}) };
    const payload = {
      message,
      history: priorHistory.slice(-12).map(item => ({ role: item.role, content: clip(item.content, 900) })),
      page: { path: window.location.pathname, title: document.title },
      context: {
        business: data.business || {},
        products: gift ? gift.products : aboutNfc ? lightCatalog() : compactCatalog(),
        nfc,
        services,
        references: compactReferences(),
        faq: data.faq || [],
        delivery: data.delivery || {},
        links: data.links || {}
      }
    };
    const size = () => new TextEncoder().encode(JSON.stringify(payload)).length;
    for (const cut of [() => { payload.history = payload.history.slice(-6); }, () => { payload.context.references = {}; }, () => { delete services.colors_by_product; }, () => { payload.context.products = lightCatalog(); }, () => { delete services.site_pages; }]) {
      if (size() < 62000) break;
      cut();
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(endpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        credentials: 'omit',
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      const json = await response.json().catch(() => ({}));
      if (!response.ok || !json?.text) throw new Error(json?.error || `HTTP ${response.status}`);
      // Servisin hazır fiyat cümlesi eski düzendedir (QR'ı ayrı toplar, Trio'ya fiyat yok der); yerine aynı tablodan kurulan kendi metnimiz gösterilir.
      if (json.source === 'deterministic-pricing' && plan) return { text: planText(plan), intent: 'nfc' };
      return { text: String(json.text).trim(), intent: String(json.intent || '').trim() };
    } finally {
      window.clearTimeout(timer);
    }
  };

  // V3.3.132 · Kılavuz: asistan soruyla açılır, dokunarak ilerlenir. Yanıtlar site verisinden gelir, yapay zekâ beklenmez.
  // Her seçim konuşma geçmişine de yazılır; kullanıcı istediği adımda kendi cümlesiyle sürdürebilir.
  const GUIDE = [
    ['gift', 'Kişiye özel hediye', 'M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5C9 7.5 7 6.5 7 5s2-2 3-1 2 3.5 2 3.5 1-2.5 2-3.5 3-.5 3 1-2 2.5-5 2.5'],
    ['business', 'İşletmeme stand, QR menü', 'M4 10v10h16V10M3 10l2-6h14l2 6a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M10 20v-5h4v5'],
    ['lamp', 'Fotoğraflarımdan gece lambası', 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3'],
    ['idea', 'Aklımdaki parçayı bastırmak', 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'],
    ['products', 'Hazır ürünlere bakmak', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    ['bulk', 'Logolu, toplu üretim', 'M3 13h8v7H3zM13 13h8v7h-8zM8 4h8v7H8z']
  ];

  const guide = {};
  const settleChoices = chosen => messages.querySelectorAll('.bg-assistant-choices:not(.is-done)').forEach(group => {
    group.classList.add('is-done');
    group.querySelectorAll('button').forEach(button => { button.disabled = true; if (button === chosen) button.classList.add('is-chosen'); });
  });
  // options: [etiket, seçilince yapılacak iş, geçmişe yazılacak cümle, simge]
  const choiceList = (options, kind = 'chips', label = 'Seçenekler') => {
    const group = document.createElement('div');
    group.className = `bg-assistant-choices is-${kind}`;
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    options.forEach(([text, next, said, path]) => {
      const button = document.createElement('button');
      button.type = 'button';
      if (path) button.insertAdjacentHTML('beforeend', icon(path));
      const span = document.createElement('span');
      span.textContent = text;
      button.appendChild(span);
      if (path) button.insertAdjacentHTML('beforeend', CHEVRON);
      button.addEventListener('click', async () => {
        if (state.busy) return;
        const keyboard = document.activeElement === button && button.matches(':focus-visible');
        settleChoices(button);
        panel.classList.remove('is-opening');
        addMessage('user', text);
        state.lastUser = said || text;
        state.history.push({ role: 'user', content: said || text });
        await loadData();
        next();
        if (keyboard) messages.querySelector('.bg-assistant-choices:not(.is-done) button, .bg-assistant-message:last-child a')?.focus({ preventScroll: true });
      });
      group.appendChild(button);
    });
    return group;
  };
  const answer = (text, actions = [], options = null) => {
    const row = addMessage('assistant', text, actions);
    if (options) row.appendChild(choiceList(options, 'chips', text));
    state.lastAssistant = text;
    state.history.push({ role: 'assistant', content: text });
    state.history = state.history.slice(-14);
  };
  const answerFrom = query => { const found = localResolve(query, []); answer(found.text, found.actions || []); };
  const priceLine = (text, pattern) => String(text || '').match(pattern)?.[0] || '';

  guide.gift = () => {
    const options = data.gift_options;
    if (!options) return answer('Hediye bulucuda kime alacağını, neyi sevdiğini ve bütçeni seçebilirsin.', [makeAction('Hediye bulucu', data.links?.gift_finder || '/hediye-bulucu/')]);
    answer('Güzel. Kime alıyorsun?', [], options.who.map(([who, label]) => [label, () => guide.love({ who }), `${label} için hediye arıyorum`]));
  };
  guide.love = wish => {
    const only = data.gift_options.only?.[wish.who];
    if (only?.length === 1) return guide.budget({ ...wish, love: only[0] });
    const fits = love => (!only || only.includes(love)) && giftPicks({ ...wish, love, budget: 0 }, [], 60).some(item => item.s.split(' ').includes(love));
    answer('Neyi sever?', [], [...data.gift_options.loves.filter(([love]) => fits(love)).map(([love, label]) => [label, () => guide.budget({ ...wish, love }), `${label} seviyor`]),
      ['Emin değilim', () => guide.budget({ ...wish, love: '' })]]);
  };
  guide.budget = wish => answer('Bütçen ne kadar?', [], data.gift_options.budget.map(([value, label]) =>
    [value === '0' ? 'Fark etmez' : label, () => guide.result({ ...wish, budget: Number(value) }), value === '0' ? 'Bütçem esnek' : `Bütçem ${label}`]));
  guide.result = wish => {
    const picks = giftPicks(wish).slice(0, 3), near = picks.length ? [] : nearGifts(wish).slice(0, 2);
    const text = picks.length ? `Bunlar ${wish.who === 'bebek' ? 'odasına' : 'ona'} yakışır:${data.gift_options.notes?.[wish.who] ? ` ${data.gift_options.notes[wish.who].replace('bize yazın', 'WhatsApp’tan yaz')}` : ''}` : near.length ? 'Bu bütçeye tam uyan yok, en yakınları bunlar:' : 'Bu seçimlere uyan hazır ürün yok; sana özel yapabiliriz.';
    answer(text, [...(picks.length ? picks : near).map(giftAction), picks.length || near.length ? giftLink(wish) : makeAction('Özel üretim', data.links?.custom)]);
  };
  // İşletme sahibi yazmadan ilerler: ne istediğini, sonra kaç masası olduğunu seçer; teklif formu seçimiyle açılır.
  const advise = (query, history = []) => { const plan = nfcPlan(query, history); answer(planText(plan), planActions(plan)); };
  guide.business = () => answer('İşletmende ne lazım?', [], [
    ['Masalara dijital menü', () => guide.tables(), 'Restoranım ya da kafem için masalara dijital menü istiyorum'],
    ['Daha çok Google yorumu', () => guide.reviews(), 'İşletmem için daha çok Google yorumu istiyorum'],
    ['Kasaya tek stand', () => guide.trade(), 'Kasada duracak tek stand istiyorum'],
    ['Logolu ürün', () => guide.bulk(), 'İşletmem için logolu ürün istiyorum']
  ]);
  guide.tables = () => answer('Kaç masan var?', [], [['10’a kadar', 10], ['11–15', 15], ['16–20', 20], ['21–30', 30], ['31–50', 50], ['Daha fazla', 0]].map(([label, count]) =>
    [label, () => count ? advise(`${count} masa restoran`) : answer('120 masaya kadar hazır fiyat var. Masa sayını yaz, paketini söyleyeyim; istersen sayfada kendin de seçebilirsin.', [makeAction('Paketini seç', `${data.links?.restaurant}#paketler`)]), count ? `${count} masa var` : '50’den fazla masa var']));
  guide.reviews = () => answer('Müşterin hesabı nerede ödüyor?', [], [
    ['Hesap masaya gidiyor', () => advise('adisyon duo'), 'Hesap masaya gidiyor, adisyonla yorum toplamak istiyorum'],
    ['Kasada, bankoda', () => advise('google yorum standı'), 'Müşteri kasada ödüyor, Google yorum istiyorum'],
    ['Önce ücretsiz deneyeyim', () => answer(rules().ucretsiz_qr, [makeAction('Ücretsiz yorum QR’ı oluştur', data.links?.review_qr)]), 'Ücretsiz yorum QR kodu istiyorum']
  ]);
  guide.trade = () => answer('Ne işi yapıyorsun?', [], [...(data.businesses || []).filter(item => item.plan === 'hizli').map(item =>
    [item.label, () => advise(item.words.split('|')[0]), `${item.label} işletiyorum, kasaya stand istiyorum`]), ['Başka bir iş', () => advise('hızlı bağlantı standı'), 'Kasada duracak Hızlı Bağlantı Standı istiyorum']]);
  guide.lamp = () => answerFrom('litofan lamba');
  guide.idea = () => answer('Elinde ne var?', [], [
    ['3D dosyam hazır', () => answerFrom('STL dosyam var'), 'STL ya da 3MF dosyam var'],
    ['Fotoğraf ya da fikir', () => answerFrom('özel üretim'), 'Fotoğraftan ya da fikirden özel üretim istiyorum'],
    ['Kırılan, yedek parça', () => answerFrom('yedek parça'), 'Kırılan bir parçanın yedeğini istiyorum'],
    ['Fotoğraftan figür', () => answerFrom('fotoğraftan figür'), 'Fotoğraftan 3D figür istiyorum'],
    ['Mimari maket', () => answerFrom('mimari maket'), 'Mimari maket istiyorum']
  ]);
  guide.products = () => {
    const groups = new Map();
    (data.products || []).forEach(item => groups.set(item.category_key, [...(groups.get(item.category_key) || []), item]));
    const many = [...groups].filter(([key, items]) => key && items.length > 2);
    if (!many.length) return answer('Bütün ürünler burada.', [makeAction('Ürünleri gör', data.links?.products || '/urunler/')]);
    answer('Hangisine bakalım?', [], [...many.map(([key, items]) => [items[0].category, () => answer(`${items[0].category} bölümünden öne çıkanlar:`,
      [...productActions([...items].sort((a, b) => Number(b.featured) - Number(a.featured)).slice(0, 3)), makeAction('Bölümün tamamı', `${data.links.products}?kategori=${key}`)])]),
      ['Bütün ürünler', () => answer(`Katalogda ${data.products.length + (data.links?.photo_lamp ? 1 : 0)} ürün var.`, [makeAction('Kataloğu aç', data.links?.products), makeAction('Hediye bulucu', data.links?.gift_finder)])]]);
  };
  guide.bulk = () => answer('Logolu, markalı ya da adetli üretim yapıyoruz. Teklif için adet, ölçü ve logonu yazman yeterli.',
    [makeAction('Kurumsal üretim', data.links?.corporate), makeAction('Teklif oluştur', `${data.links?.quote}?tur=kurumsal`)]);

  const showGuide = () => {
    settleChoices();
    const block = document.createElement('div');
    block.className = 'bg-assistant-guide';
    const title = document.createElement('p'), lead = document.createElement('p');
    title.className = 'bg-assistant-hello';
    title.textContent = state.started ? 'Ne arıyorsun?' : 'Merhaba, ne arıyorsun?';
    lead.textContent = 'Kişiye özel bir hediye mi, işletmene stand mı, yoksa aklındaki bir parça mı? Seç, birlikte bulalım.';
    block.append(title, lead, choiceList(GUIDE.map(([key, label, path]) => [label, () => guide[key](), '', path]), 'rows', 'Ne arıyorsun?'));
    messages.appendChild(block);
  };
  const start = () => {
    if (state.started) return;
    panel.classList.add('is-opening');
    showGuide();
    state.started = true;
  };
  // Baştan seç: konuşma da silinir, yeni soru eskisine karışmaz.
  panel.querySelector('[data-bg-assistant-restart]')?.addEventListener('click', () => {
    if (state.busy) return;
    Object.assign(state, { history: [], lastUser: '', lastAssistant: '' });
    messages.replaceChildren();
    showGuide();
  });

  // Pencere: telefonda alttan gelen sayfa, geniş ekranda düğmeden büyüyen pencere. Açılırken de kapanırken de yarıda kesilebilir.
  const scrim = document.querySelector('[data-bg-assistant-scrim]');
  const sheet = matchMedia('(max-width: 680px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const SHEET_EASE = 'cubic-bezier(.32,.72,0,1)', OUT_EASE = 'cubic-bezier(.23,1,.32,1)';
  let motion = null;
  const pose = () => { const now = getComputedStyle(panel); return { transform: now.transform, opacity: now.opacity }; };
  const move = (from, to, duration, easing, done) => {
    motion?.cancel();
    panel.style.transform = '';
    const run = motion = panel.animate([from, to], { duration, easing, fill: 'both' });
    run.finished.then(() => { if (motion !== run) return; done?.(); motion = null; run.cancel(); }).catch(() => {});
  };
  const away = () => calm.matches ? { transform: 'none', opacity: 0 } : sheet.matches ? { transform: 'translateY(100%)', opacity: 1 } : { transform: 'scale(.94)', opacity: 0 };
  const REST = { transform: 'none', opacity: 1 };

  const openPanel = () => {
    window.dispatchEvent(new CustomEvent('bgstudio:floating-panel-opening', { detail: { panel: 'assistant' } }));
    const from = panel.hidden ? null : pose();
    state.open = true;
    panel.hidden = false;
    if (scrim) { scrim.hidden = false; scrim.style.opacity = ''; void scrim.offsetWidth; }
    panel.setAttribute('aria-hidden', 'false');
    trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('bg-assistant-open');
    loadData().then(loadPages);
    start();
    syncAssistantViewport();
    move(from || away(), REST, calm.matches ? 160 : sheet.matches ? 420 : 220, sheet.matches ? SHEET_EASE : OUT_EASE);
    // Dokunmatikte klavye açılmaz: önce seçenekler görünür.
    window.setTimeout(() => {
      if (!state.open) return;
      syncAssistantViewport();
      (matchMedia('(pointer: coarse)').matches ? messages : input)?.focus({ preventScroll: true });
    }, 60);
  };
  const closePanel = ({ focusTrigger = true, speed = 0 } = {}) => {
    if (!state.open) return;
    state.open = false;
    const from = pose();
    panel.setAttribute('aria-hidden', 'true');
    trigger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('bg-assistant-open', 'bg-assistant-keyboard');
    if (scrim) scrim.style.opacity = '';
    if (panel.contains(document.activeElement)) document.activeElement.blur();
    if (focusTrigger) trigger.focus({ preventScroll: true });
    const left = panel.offsetHeight - (new DOMMatrixReadOnly(from.transform === 'none' ? '' : from.transform).m42 || 0);
    const time = calm.matches ? 120 : !sheet.matches ? 140 : speed ? Math.max(120, Math.min(280, left / speed)) : 280;
    move(from, away(), time, sheet.matches ? SHEET_EASE : OUT_EASE, () => { if (state.open) return; panel.hidden = true; if (scrim) scrim.hidden = true; });
  };
  scrim?.addEventListener('click', () => closePanel({ focusTrigger: false }));

  // Telefonda başlıktan tutup aşağı çekince kapanır: parmakla birebir gider, bırakınca hızına göre karar verir.
  const grab = panel.querySelector('[data-bg-assistant-grab]');
  let drag = null;
  grab?.addEventListener('pointerdown', event => {
    if (!sheet.matches || !state.open || drag || event.target.closest('button') || !event.isPrimary) return;
    const at = pose();
    drag = { id: event.pointerId, y: event.clientY, base: new DOMMatrixReadOnly(at.transform === 'none' ? '' : at.transform).m42 || 0, track: [[event.timeStamp, event.clientY]], shift: 0 };
    motion?.cancel(); motion = null;
    panel.style.transform = `translateY(${drag.base}px)`;
    grab.setPointerCapture(event.pointerId);
  });
  grab?.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const raw = drag.base + event.clientY - drag.y;
    drag.shift = raw > 0 ? raw : -((-raw * 60 * .55) / (60 + .55 * -raw));      // yukarı çekince lastik gibi direnir
    drag.track = [...drag.track.filter(([time]) => event.timeStamp - time < 90), [event.timeStamp, event.clientY]];
    panel.style.transform = `translateY(${drag.shift}px)`;
    if (scrim) { scrim.style.transition = 'none'; scrim.style.opacity = String(1 - Math.max(0, drag.shift) / panel.offsetHeight); }
  });
  const letGo = event => {
    if (event.pointerId !== drag?.id) return;
    const { shift, track } = drag, [first, last] = [track[0], track[track.length - 1]];
    const speed = last[0] > first[0] ? (last[1] - first[1]) / (last[0] - first[0]) : 0;      // piksel / milisaniye
    drag = null;
    if (scrim) scrim.style.transition = '';
    if (event.type === 'pointerup' && speed > -.1 && shift + speed * 180 > panel.offsetHeight * .4) return closePanel({ focusTrigger: false, speed: Math.max(speed, 0) });
    if (scrim) scrim.style.opacity = '';
    move(pose(), REST, 320, SHEET_EASE);
  };
  grab?.addEventListener('pointerup', letGo);
  grab?.addEventListener('pointercancel', letGo);

  window.addEventListener('bgstudio:floating-panel-opening', event => {
    if (event.detail?.panel === 'assistant') return;
    if (state.open) closePanel({ focusTrigger: false });
  });

  const submitQuery = async query => {
    const clean = String(query || '').trim().slice(0, 600);
    if (!clean || state.busy) return;
    settleChoices();
    panel.classList.remove('is-opening');

    state.lastUser = clean;
    addMessage('user', clean);
    state.history.push({ role: 'user', content: clean });

    setBusy(true);
    const pending = addMessage('assistant', 'Yanıt hazırlanıyor', [], 'is-pending');
    await loadData();
    await Promise.race([loadPages(), wait(3000)]);
    const priorHistory = freshHistory(clean, state.history.slice(-13, -1));
    const fallback = localResolve(clean, priorHistory), rule = ruleFor(clean, priorHistory);
    try {
      if (rule) {
        await wait(260);      // cevap hazır; yazıyor işareti göz kırpmasın
        pending.remove();
        addMessage('assistant', rule.text, rule.actions);
        state.lastAssistant = rule.text;
        state.history.push({ role: 'assistant', content: rule.text });
        return;
      }
      const result = await askOpenAI(clean, priorHistory);
      const aiText = cleanAssistantText(result.text);
      const actions = contextualActions(clean, result.intent, priorHistory, aiText);
      pending.remove();
      addMessage('assistant', aiText, actions);
      state.lastAssistant = aiText;
      state.history.push({ role: 'assistant', content: aiText });
    } catch (error) {
      console.warn('[BG Assistant] OpenAI endpoint unavailable, local fallback used.', error);
      pending.remove();
      addMessage('assistant', fallback.text, fallback.actions || []);
      state.lastAssistant = fallback.text;
      state.history.push({ role: 'assistant', content: fallback.text });
    } finally {
      state.history = state.history.slice(-14);
      setBusy(false);
      if (state.refocusAfterReply) window.setTimeout(() => input?.focus({ preventScroll: true }), 30);
      state.refocusAfterReply = false;
    }
  };

  trigger.addEventListener('pointerenter', loadData, { once: true, passive: true });
  trigger.addEventListener('click', () => state.open ? closePanel() : openPanel());
  closeButton?.addEventListener('click', () => closePanel());
  // V3.3.55: tapping send / quick replies must not steal focus from the input,
  // otherwise the mobile keyboard closes and the panel resizes on every message.
  [sendButton, ...quickButtons].filter(Boolean).forEach(btn => {
    btn.addEventListener('pointerdown', event => { if (document.activeElement === input) event.preventDefault(); });
    btn.addEventListener('mousedown', event => { if (document.activeElement === input) event.preventDefault(); });
  });
  const sendFromInput = () => {
    state.refocusAfterReply = document.activeElement === input;
    if (state.busy) return;
    const value = input?.value || '';
    if (!value.trim()) return;
    if (input) { input.value = ''; markEmpty(); }
    submitQuery(value);
  };
  form?.addEventListener('submit', event => {
    event.preventDefault();
    sendFromInput();
  });
  // Enter is handled here instead of the implicit form submit, which some mobile
  // browsers treat as "done" and use to hide the keyboard.
  if (input) input.setAttribute('enterkeyhint', 'send');
  input?.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    sendFromInput();
  });
  const markEmpty = () => form?.classList.toggle('is-empty', !input?.value.trim());
  input?.addEventListener('input', markEmpty);
  markEmpty();
  quickButtons.forEach(button => button.addEventListener('click', () => submitQuery(button.dataset.bgAssistantPrompt || button.textContent)));
  handoff?.addEventListener('click', () => {
    const recentUsers = state.history
      .filter(item => item?.role === 'user')
      .slice(-2)
      .map(item => item.content)
      .filter(Boolean);
    const topic = recentUsers.join(' / ') || state.lastUser || 'BG Studio 3D ürün ve hizmetleri hakkında bilgi almak istiyorum.';
    const answer = String(state.lastAssistant || '').replace(/\s+/g, ' ').slice(0, 260);
    const summary = answer ? `\nBG Assistant son yanıtı: ${answer}` : '';
    const message = `Merhaba BG Studio 3D, web sitenizdeki asistanla şu konuyu konuşuyordum: ${topic}${summary}`;
    window.bgSay?.('whatsapp');
    window.open(`https://wa.me/905302466903?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && state.open) closePanel(); });
  window.addEventListener('resize', () => { syncAssistantViewport(); }, { passive: true });
  window.visualViewport?.addEventListener('resize', () => { syncAssistantViewport(); }, { passive: true });
  window.visualViewport?.addEventListener('scroll', () => { syncAssistantViewport(); }, { passive: true });
  const resyncSoon = () => [60, 280, 600].forEach(ms => window.setTimeout(() => { syncAssistantViewport(); }, ms));
  input?.addEventListener('focus', resyncSoon);
  input?.addEventListener('blur', resyncSoon);
  syncAssistantViewport();
})();

/* V3.3.132 — Son mesaj her zaman baştan okunur: sığıyorsa en alta, sığmıyorsa başlığın hemen altına getirilir.
   Kullanıcı eski mesajları okumak için kaydırdıysa pencere boyu değişince yerinden oynatılmaz. */
(() => {
  const box = document.querySelector('[data-bg-assistant-messages]');
  if (!box) return;
  let pinned = true;
  const target = () => {
    const bottom = box.scrollHeight - box.clientHeight, last = box.lastElementChild;
    if (!last) return bottom;
    const top = box.scrollTop + last.getBoundingClientRect().top - box.getBoundingClientRect().top - parseFloat(getComputedStyle(box).scrollPaddingTop || 0);
    return Math.max(0, Math.min(bottom, top));
  };
  const settle = () => { box.scrollTop = target(); };
  box.addEventListener('scroll', () => { pinned = Math.abs(box.scrollTop - target()) < 80; }, { passive: true });
  new MutationObserver(() => { pinned = true; requestAnimationFrame(settle); }).observe(box, { childList: true, subtree: true, characterData: true });
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (pinned) settle(); }).observe(box);
  window.visualViewport?.addEventListener('resize', () => { if (pinned) requestAnimationFrame(settle); });
})();
