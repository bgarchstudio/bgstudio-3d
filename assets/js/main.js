// V3.3.21 · CANONICAL INDEX.HTML URL NORMALIZER
(() => {
  try {
    const pathname = String(window.location.pathname || '/');
    let clean = pathname;
    if (pathname === '/index.html') clean = '/';
    else if (pathname.endsWith('/index.html')) clean = pathname.slice(0, -'index.html'.length);
    if (clean !== pathname && window.history?.replaceState) {
      window.history.replaceState(null, document.title, `${clean}${window.location.search || ''}${window.location.hash || ''}`);
    }
  } catch (_) {}
})();


// v3.3.128 — ziyaretçi sayfaya dokunduysa (tekerlek, parmak, tuş) açılıştaki konum düzeltmeleri durur; sayfa onu geri çekmez.
// v3.3.185 — yenileme ve geri/ileri dönüşte de durur: tarayıcı ziyaretçiyi kaldığı yere koyar.
const bgVisitor = { moved: ['reload', 'back_forward'].includes(performance.getEntriesByType?.('navigation')[0]?.type) };
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(name => window.addEventListener(name, () => { bgVisitor.moved = true; }, { capture: true, passive: true }));

// v3.3.129 — dosya yükleme sınırı kişi başına sayılsın diye sekmeye özel rastgele kod (kimlik bilgisi içermez, sekme kapanınca silinir).
// Kural (kullanıcı, 29.12.2026): yüklenen her dosya Drive'da müşterinin adı, tarih ve sipariş koduyla açılan klasöre girer.
// WhatsApp mesajına bu klasörün adı yazılır, Drive bağlantısı hiçbir zaman yazılmaz: müşteri tıklarsa erişim izni istiyordu.
// Ad, tools/upload-drive/Code.gs içindeki folderName ile aynı kurulur; biri değişirse öteki de değişir.
window.bgKlasorAdi = (kisi, kod) => {
  const temiz = String(kisi || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60) || 'Müşteri';
  const gun = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return `${temiz} · ${gun} · ${String(kod || '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) || 'TALEP'}`;
};

// v3.3.207 — 15 MB'tan büyük dosya: servis müşterinin klasörünü açar ve tek kullanımlık yükleme adresi verir, dosya tarayıcıdan
// doğrudan Drive'a gider. Bağlantı koparsa kaldığı yerden sürer. Klasöre bir de özet görseli girer; bildirim e-postasını o tetikler.
window.bgBuyukSinir = 200;
const bgBetikYolu = document.currentScript?.src || '';
window.bgBuyukYukle = async (file, { ref, customer, ilerleme }) => {
  const u = new URL('litofan-ortak.js', bgBetikYolu); u.search = new URL(bgBetikYolu).search;
  const { servis } = await import(u.href);
  const r = await servis({ is: 'buyuk', name: file.name, size: file.size, ref, customer, visitor: window.bgYuklemeKodu(), kok: location.origin });
  if (!r?.adres || !/^https:\/\/www\.googleapis\.com\/upload\/drive\//.test(r.adres)) throw new Error(r?.error || 'Yükleme adresi alınamadı.');
  const gonder = (bas) => new Promise((tamam, olmadi) => {
    const x = new XMLHttpRequest(); x.open('PUT', r.adres); if (bas) x.setRequestHeader('Content-Range', `bytes ${bas}-${file.size - 1}/${file.size}`);
    x.upload.onprogress = (e) => ilerleme?.(Math.min(1, (bas + e.loaded) / file.size));
    x.onload = () => (x.status === 200 || x.status === 201 ? tamam() : olmadi(new Error('Drive ' + x.status))); x.onerror = () => olmadi(new Error('bağlantı')); x.send(bas ? file.slice(bas) : file);
  });
  const nerede = async () => { const y = await fetch(r.adres, { method: 'PUT', headers: { 'Content-Range': `bytes */${file.size}` } }); if (y.ok) return file.size; const m = /-(\d+)$/.exec(y.headers.get('Range') || ''); return m ? +m[1] + 1 : 0; };
  let bas = 0;
  for (let deneme = 0; ; deneme += 1) {
    try { await gonder(bas); return; } catch (hata) {
      if (deneme >= 3) throw hata;
      await new Promise((z) => setTimeout(z, 1500 * (deneme + 1))); bas = await nerede().catch(() => bas); if (bas >= file.size) return;
    }
  }
};
// Dosyalar yüklenince BG Studio'nun telefonuna bildirim gider; olmazsa gönderim etkilenmez.
window.bgHaberVer = () => {
  const u = new URL('litofan-ortak.js', bgBetikYolu); u.search = new URL(bgBetikYolu).search;
  import(u.href).then(({ servis }) => servis({ is: 'yeni' }, true)).catch(() => {});
};
// Talebin özeti düz bir karta yazılır (klasörde "Talep özeti.png")
window.bgOzetKarti = (satirlar) => new Promise((tamam, olmadi) => {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), yazi = [];
  c.font = '30px "DM Sans",sans-serif';
  for (const s of satirlar.filter(Boolean)) { let l = ''; for (const k of String(s).split(' ')) { if (l && c.measureText(l + ' ' + k).width > 1040) { yazi.push(l); l = k; } else l = l ? l + ' ' + k : k; } yazi.push(l); }
  cv.width = 1200; cv.height = 180 + yazi.length * 46; c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = '#14110f';
  c.font = '700 40px "DM Sans",sans-serif'; c.fillText('Talep özeti', 80, 90); c.font = '30px "DM Sans",sans-serif'; yazi.forEach((s, i) => c.fillText(s, 80, 160 + i * 46));
  cv.toBlob((b) => (b ? tamam(new File([b], 'Talep özeti.png', { type: 'image/png' })) : olmadi(new Error('özet'))), 'image/png');
});

window.bgYuklemeKodu = () => {
  const yeni = () => [...crypto.getRandomValues(new Uint8Array(8))].map(x => x.toString(16).padStart(2, '0')).join('');
  try {
    let kod = sessionStorage.getItem('bg-yukleme');
    if (!kod) sessionStorage.setItem('bg-yukleme', kod = yeni());
    return kod;
  } catch (_) { return window.bgYuklemeGecici ||= yeni(); }
};

// Yeni gelen ziyaretçi (arama motoru, bağlantı) sayfanın başından başlar.
(() => {
  if ('scrollRestoration' in history) history.scrollRestoration = 'auto';
  if (bgVisitor.moved) {      // dönüşte süzülmeden, anında yerine oturur
    const kok = document.documentElement; kok.style.scrollBehavior = 'auto';
    window.addEventListener('load', () => setTimeout(() => kok.style.removeProperty('scroll-behavior'), 900), { once: true });
  }
  const goTop = () => {
    if (!window.location.hash && !bgVisitor.moved) window.scrollTo({top:0,left:0,behavior:'auto'});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', goTop, {once:true});
  else goTop();
  window.addEventListener('pageshow', event => { if (!event.persisted) goTop(); });
})();

// V3.3.19-R1 - public header runtime compatibility layer.
// Keep the shared runtime synchronized with Product Manager V3.2.03 Rich Navigation.
(() => {
  const HEADER_VERSION = 'v3.2.03';
  const ASSET_VERSION = '3.3.19-R1';
  const header = document.querySelector('.site-header');
  if (!header) return;

  const path = String(window.location.pathname || '/').replace(/\/index\.html$/i, '/');
  const isRoute = route => path === route || path.startsWith(route);
  const activeKey = isRoute('/urunler/') ? 'products'
    : isRoute('/ozel-uretim/') ? 'custom-production'
    : isRoute('/prototip-parca/') ? 'prototype'
    : isRoute('/kusadasi-3d-baski/') ? 'local-production'
    : isRoute('/kurumsal/') ? 'corporate'
    : isRoute('/nfc-qr/') ? 'nfc'
    : isRoute('/projeler/') ? 'projects'
    : isRoute('/hakkimizda/') ? 'about'
    : isRoute('/iletisim/') ? 'contact'
    : '';

  const directActive = key => activeKey === key ? ' aria-current="page" class="nav-link is-active"' : ' class="nav-link"';
  const groupClass = (...keys) => keys.includes(activeKey) ? 'nav-group is-active' : 'nav-group';
  const childActive = key => activeKey === key ? ' aria-current="page" class="is-active"' : '';
  const richItem = (href,title,description,active='',external=false) => {
    const attrs = external ? ' rel="noopener" target="_blank"' : '';
    return `<a${active} href="${href}"${attrs}><span class="nav-rich-copy"><strong>${title}</strong><small>${description}</small></span><span class="nav-rich-arrow" aria-hidden="true">↗</span></a>`;
  };

  const canonicalHeader = () => `
    <header class="site-header" id="top" data-bg-nav="${HEADER_VERSION}">
      <div class="shell nav-shell">
        <a aria-label="BG Studio 3D ana sayfa" class="brand" href="/"><span class="brand-monogram">BG</span> <span class="brand-text"><strong>STUDIO</strong> <small>3D</small></span></a>
        <button aria-controls="primary-navigation" aria-expanded="false" aria-label="Menüyü aç" class="menu-toggle" type="button"><span></span><span></span></button>
        <nav aria-label="Ana menü" class="main-nav" id="primary-navigation">
          <a${directActive('products')} href="/urunler/">Ürünler</a>
          <div class="${groupClass('custom-production','prototype','local-production')}"><button class="nav-group-toggle" type="button" aria-expanded="false" aria-controls="nav-production">Üretim</button><div class="nav-submenu nav-submenu-rich" id="nav-production"><div class="nav-rich-head"><span>ÜRETİM</span><small>Fikirden çalışan fiziksel ürüne.</small></div>${richItem('/ozel-uretim/','Özel Üretim','Fikir, görsel veya ölçüden kişiye özel ürün.',childActive('custom-production'))}${richItem('/prototip-parca/','Prototip & Parça','Teknik model, uyum ve işlev odaklı üretim.',childActive('prototype'))}${richItem('/kusadasi-3d-baski/','Kuşadası 3D Baskı','Kuşadası ve Aydın için yerel 3D baskı hizmeti.',childActive('local-production'))}</div></div>
          <div class="${groupClass('corporate','nfc')}"><button class="nav-group-toggle" type="button" aria-expanded="false" aria-controls="nav-business">İşletmeler</button><div class="nav-submenu nav-submenu-rich" id="nav-business"><div class="nav-rich-head"><span>İŞLETMELER</span><small>Markaya ve sahaya göre üretim.</small></div>${richItem('/kurumsal/','Kurumsal Üretim','Toplu, markalı ve işletmeye özel fiziksel üretim.',childActive('corporate'))}${richItem('/nfc-qr/','NFC + QR Sistemleri','Menü, feedback, yönlendirme ve işletme analitiği.',childActive('nfc'))}</div></div>
          <a${directActive('projects')} href="/projeler/">Projeler</a>
          <div class="${groupClass('about','contact')}"><button class="nav-group-toggle" type="button" aria-expanded="false" aria-controls="nav-studio">BG Studio</button><div class="nav-submenu nav-submenu-rich nav-submenu-studio" id="nav-studio"><div class="nav-rich-head"><span>BG STUDIO</span><small>Stüdyo, iletişim ve mimarlık.</small></div>${richItem('/hakkimizda/','Hakkımızda','Üretim yaklaşımı, stüdyo ve çalışma biçimi.',childActive('about'))}${richItem('/iletisim/','İletişim','Kuşadası, teklif ve iletişim kanalları.',childActive('contact'))}${richItem('https://bgstudio.com.tr','Architecture','Mimarlık ve görselleştirme projeleri.',' class="arch-link"',true)}</div></div>
          <div class="nav-actions"><a class="nav-whatsapp" href="https://wa.me/905302466903?text=Merhaba%20BG%20Studio%203D%2C%20web%20sitenizden%20yaz%C4%B1yorum." rel="noopener" target="_blank">WhatsApp</a></div>
        </nav>
      </div>
    </header>`;

  const productionMenu = header.querySelector('#nav-production');
  const hasCurrentProductionNav = Boolean(productionMenu?.classList.contains('nav-submenu-rich') && productionMenu.querySelector('a[href*="kusadasi-3d-baski"]'));
  const alreadyCurrent = header.dataset.bgNav === HEADER_VERSION && hasCurrentProductionNav;
  if (!alreadyCurrent) {
    const holder = document.createElement('div');
    holder.innerHTML = canonicalHeader().trim();
    const replacement = holder.firstElementChild;
    if (replacement) header.replaceWith(replacement);
  }

  const ensureNavigationRuntime = () => {
    if (typeof window.BGStudioNavigationInit === 'function') { window.BGStudioNavigationInit(); return; }
    if (document.querySelector(`script[data-bg-nav-runtime="${ASSET_VERSION}"]`)) return;
    const script = document.createElement('script');
    script.src = `/assets/js/navigation.js?v=${ASSET_VERSION}`;
    script.dataset.bgNavRuntime = ASSET_VERSION;
    script.async = true;
    document.head.appendChild(script);
  };
  ensureNavigationRuntime();
})();

// v3.1.17 — stronger managed-reference deep jump.
// “İşi incele” links now land on the exact managed card on every listing page,
// including NFC & QR. Native anchor jumps are normalized and then re-positioned
// with repeated center/alignment passes so the target never stays clipped under
// the sticky header on desktop or mobile.
(() => {
  const STORE_KEY = 'bgstudio3d.referenceJump.v3';
  const clean = value => String(value || '').trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');
  const cssEsc = value => {
    try { return CSS.escape(String(value || '')); }
    catch (_) { return String(value || '').replace(/[\"\\]/g, '\\$&'); }
  };
  const canonicalFromHash = value => String(value || '').replace(/^#/, '').replace(/^referans-/, '').trim();
  const normalizedPath = value => {
    const raw = String(value || '').trim() || '/';
    const noOrigin = raw.replace(/^https?:\/\/[^/]+/i, '');
    const noIndex = noOrigin.replace(/\/index\.html$/i, '/');
    const tidy = noIndex.replace(/\/+/g, '/').replace(/\/$/, '');
    return tidy || '/';
  };

  const findTarget = data => {
    const id = canonicalFromHash(data?.id || data?.key || data?.ref || '');
    const hashKey = id ? 'referans-' + id : String(data?.key || '');
    if (id) {
      try {
        const byIdentity = document.querySelector(`.case-card[data-reference-id="${cssEsc(id)}"]`);
        if (byIdentity) return byIdentity;
      } catch (_) {}
      const byId = document.getElementById(hashKey) || document.getElementById(id);
      if (byId) return byId;
    }

    const wantedName = clean(data?.name);
    if (wantedName) {
      const cards = [...document.querySelectorAll('.case-card')];
      const exactName = cards.find(card => clean(card.dataset.referenceName) === wantedName);
      if (exactName) return exactName;
      const headingName = cards.find(card => clean(card.querySelector('.case-identity .case-type')?.textContent) === wantedName || clean(card.querySelector('h3')?.textContent) === wantedName);
      if (headingName) return headingName;
    }

    const wantedHeadline = clean(data?.headline);
    if (!wantedHeadline) return null;
    return [...document.querySelectorAll('.case-card')].find(card => clean(card.querySelector('h3')?.textContent) === wantedHeadline)
      || [...document.querySelectorAll('.case-card')].find(card => {
        const title = clean(card.querySelector('h3')?.textContent);
        return title && (title.includes(wantedHeadline) || wantedHeadline.includes(title));
      }) || null;
  };

  const headerHeight = () => {
    const header = document.querySelector('.site-header');
    if (!header) return 0;
    return Math.max(0, Math.round(header.getBoundingClientRect().height));
  };

  const viewportGap = () => (window.innerWidth <= 760 ? 14 : 18);

  const computeScrollTop = target => {
    const header = headerHeight();
    const gap = viewportGap();
    const rect = target.getBoundingClientRect();
    const usableHeight = Math.max(120, window.innerHeight - header - gap * 2);
    const targetTopAbs = window.scrollY + rect.top;
    const desiredTop = rect.height <= usableHeight
      ? header + gap + Math.max(0, (usableHeight - rect.height) / 2)
      : header + gap;
    const docMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.max(0, Math.min(docMax, Math.round(targetTopAbs - desiredTop)));
  };

  const highlightTarget = target => {
    target.classList.add('reference-jump-focus');
    window.clearTimeout(target.__bgRefFocusTimer);
    target.__bgRefFocusTimer = window.setTimeout(() => target.classList.remove('reference-jump-focus'), 1700);
  };

  const placeTarget = target => {
    if (!target || bgVisitor.moved) return false;
    const top = computeScrollTop(target);
    window.scrollTo({ top, left: 0, behavior: 'auto' });
    highlightTarget(target);
    return true;
  };

  const jump = data => {
    const target = findTarget(data);
    if (!target) return false;
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => placeTarget(target)));
    return true;
  };

  const scheduleJump = data => {
    if (!data || bgVisitor.moved) return;
    document.documentElement.classList.add('reference-jump-active');
    // Neutralize native anchor placement first, then center precisely.
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    [0, 40, 120, 260, 520, 900, 1400, 2100].forEach(delay => window.setTimeout(() => jump(data), delay));

    const target = findTarget(data);
    if (target && typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(() => placeTarget(target));
      ro.observe(target);
      window.setTimeout(() => ro.disconnect(), 2400);
    }

    const imgs = [...document.querySelectorAll('.case-card img')];
    imgs.forEach(img => {
      if (img.complete) return;
      img.addEventListener('load', () => jump(data), { once: true });
      img.addEventListener('error', () => jump(data), { once: true });
    });
  };

  const buildPayloadFromLink = link => {
    const card = link.closest('.field-work-card, .case-card, [data-reference-id], [data-reference-target]');
    let url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return null; }
    const id = card?.dataset.referenceId || canonicalFromHash(url.hash) || canonicalFromHash(card?.dataset.referenceTarget);
    const name = card?.dataset.referenceName || card?.querySelector('.case-profile img')?.alt?.replace(/\s+profil(?:\s+fotoğrafı|\s+görseli)?$/i, '') || '';
    const headline = card?.querySelector('h3')?.textContent?.trim() || '';
    const pathname = normalizedPath(url.pathname);
    return { id, ref: id, key: id ? 'referans-' + id : canonicalFromHash(url.hash), name, headline, pathname, at: Date.now() };
  };

  document.addEventListener('click', event => {
    const link = event.target.closest('.field-work-link, a[href*="#referans-"]');
    if (!link) return;
    const payload = buildPayloadFromLink(link);
    if (!payload?.id) return;

    try { sessionStorage.setItem(STORE_KEY, JSON.stringify(payload)); } catch (_) {}

    let url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    if (/^https?:$/.test(url.protocol) && url.origin === window.location.origin) {
      event.preventDefault();
      url.hash = 'referans-' + payload.id;
      url.searchParams.set('ref', payload.id);
      window.location.assign(url.href);
    }
  }, true);

  const resolveIncomingJump = () => {
    const params = new URLSearchParams(window.location.search);
    const hashRaw = decodeURIComponent((window.location.hash || '').replace(/^#/, ''));
    const hashId = canonicalFromHash(hashRaw);
    const queryRef = canonicalFromHash(params.get('ref') || '');
    let stored = null;
    try { stored = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null'); } catch (_) {}
    const currentPath = normalizedPath(window.location.pathname);
    const storedIsFresh = stored && Date.now() - Number(stored.at || 0) < 60000;
    const storedMatches = storedIsFresh && normalizedPath(stored.pathname || '/') === currentPath;

    const id = hashId || queryRef || canonicalFromHash(stored?.id || '');
    const payload = id
      ? { ...(storedMatches ? stored : {}), id, ref: id, key: 'referans-' + id }
      : (storedMatches ? stored : null);
    if (!payload?.id) return;
    scheduleJump(payload);
    window.setTimeout(() => {
      try { sessionStorage.removeItem(STORE_KEY); } catch (_) {}
      if (params.has('ref')) {
        params.delete('ref');
        const qs = params.toString();
        const nextUrl = `${window.location.pathname}${qs ? '?' + qs : ''}${window.location.hash || ('#referans-' + payload.id)}`;
        history.replaceState(null, '', nextUrl);
      }
    }, 2600);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', resolveIncomingJump, { once: true });
  else resolveIncomingJump();
  window.addEventListener('load', resolveIncomingJump, { once: true });
  window.addEventListener('pageshow', resolveIncomingJump);
  window.addEventListener('hashchange', () => { bgVisitor.moved = false; resolveIncomingJump(); });      // sayfa içi bağlantıya bilerek basıldı
})();

const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href || window.location.href;

const DEFAULT_ANNOUNCEMENT_BAR_CONFIG = {
  enabled: true,
  speed: 'normal',
  direction: 'rtl',
  separator: '✦',
  messages: [
    { text: 'Kuşadası elden teslim', url: '', enabled: true },
    { text: 'Kişiye özel 3D üretim', url: '/ozel-uretim/', enabled: true },
    { text: 'Kurumsal toplu sipariş', url: '/kurumsal/', enabled: true },
    { text: 'NFC + QR işletme çözümleri', url: '/nfc-qr/', enabled: true }
  ]
};

const announcementPixelsPerSecond = speed => ({ slow: 55, normal: 85, fast: 130 }[String(speed || '').toLowerCase()] || 85);

const safeAnnouncementHref = value => {
  const raw = String(value || '').trim();
  if (!raw) return '';
  if (/^(?:javascript|data|vbscript):/i.test(raw)) return '';
  if (raw.startsWith('/') || raw.startsWith('#') || /^https?:\/\//i.test(raw)) return raw;
  return '/' + raw.replace(/^\/+/, '');
};

const loadAnnouncementBarConfig = async () => {
  try {
    const response = await fetch('/data/site_settings.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('site settings unavailable');
    const settings = await response.json();
    const config = settings?.announcement_bar;
    if (!config || typeof config !== 'object') throw new Error('announcement settings unavailable');
    return config;
  } catch (_) {
    return DEFAULT_ANNOUNCEMENT_BAR_CONFIG;
  }
};

const mountAnnouncementBar = async () => {
  const header = document.querySelector('.site-header');
  const navShell = header?.querySelector('.nav-shell');
  // V3.3.109: the build reserves the bar's row (data-ann-ssr) so the page does not jump.
  const reserved = header?.querySelector('.announcement-marquee[data-ann-ssr]');
  if (!header || !navShell || header.querySelector('.announcement-marquee:not([data-ann-ssr])')) return;

  const config = await loadAnnouncementBarConfig();
  if (config?.enabled === false) { reserved?.remove(); return; }
  const messages = (Array.isArray(config?.messages) ? config.messages : [])
    .filter(item => item && item.enabled !== false && String(item.text || '').trim())
    .slice(0, 30);
  if (!messages.length) { reserved?.remove(); return; }

  const separator = '✦';
  const direction = ['rtl', 'ltr'].includes(String(config?.direction || '').toLowerCase()) ? String(config.direction).toLowerCase() : 'rtl';
  const makeSequence = duplicate => messages.map(item => {
    const text = String(item.text || '').trim();
    const safeText = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const href = safeAnnouncementHref(item.url);
    let itemHtml = '';
    if (!href) itemHtml = `<span class="announcement-marquee-item">${safeText}</span>`;
    else {
      const external = /^https?:\/\//i.test(href) && !href.startsWith(window.location.origin);
      const attrs = duplicate ? ' tabindex="-1"' : '';
      const target = external ? ' target="_blank" rel="noopener"' : '';
      const safeHref = href.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      itemHtml = `<a class="announcement-marquee-item is-link" href="${safeHref}"${target}${attrs}>${safeText}</a>`;
    }
    // A trailing separator is intentional. It makes the boundary between the end
    // of one segment and the beginning of the next visually identical to every
    // internal boundary, so the animation never looks like it restarts.
    return `${itemHtml}<span class="announcement-marquee-separator" aria-hidden="true">${separator}</span>`;
  }).join('');

  const bar = document.createElement('div');
  bar.className = 'announcement-marquee';
  bar.dataset.direction = direction;
  bar.setAttribute('role', 'region');
  bar.setAttribute('aria-label', 'Kampanya ve duyuru şeridi');
  const announcementSpeed = announcementPixelsPerSecond(config?.speed);
  bar.dataset.speed = String(config?.speed || 'normal').toLowerCase();
  // v3.3.98 — panelden seçilen şerit renkleri
  const annColors = config?.colors && typeof config.colors === 'object' ? config.colors : {};
  [['bg', '--ann-bg'], ['fg', '--ann-fg'], ['accent', '--ann-accent']].forEach(([key, prop]) => {
    const value = String(annColors[key] || '');
    if (/^#[0-9a-f]{6}$/i.test(value)) bar.style.setProperty(prop, value);
  });
  bar.innerHTML = `
    <div class="announcement-marquee-viewport">
      <div class="announcement-marquee-track">
        <div class="announcement-marquee-group" data-marquee-primary></div>
        <div class="announcement-marquee-group" data-marquee-clone aria-hidden="true"></div>
      </div>
    </div>`;

  if (reserved) reserved.replaceWith(bar);
  else header.insertBefore(bar, navShell);

  const viewport = bar.querySelector('.announcement-marquee-viewport');
  const primary = bar.querySelector('[data-marquee-primary]');
  const clone = bar.querySelector('[data-marquee-clone]');
  const firstSequence = makeSequence(false);
  const duplicateSequence = makeSequence(true);
  primary.innerHTML = firstSequence;
  clone.innerHTML = duplicateSequence;

  // Build two pixel-identical segments and move by the EXACT measured width
  // of one segment. This avoids the small percentage/sub-pixel jump that can
  // appear on mobile when a -50% transform is rounded differently.
  let lastViewportWidth = 0;
  let resizeTimer = 0;
  const fitSegments = (force = false) => {
    const viewportWidth = Math.max(1, Math.round(viewport.getBoundingClientRect().width));
    if (!force && Math.abs(viewportWidth - lastViewportWidth) < 4) return;
    lastViewportWidth = viewportWidth;

    primary.innerHTML = firstSequence;
    clone.innerHTML = duplicateSequence;

    requestAnimationFrame(() => {
      const baseWidth = Math.max(1, primary.scrollWidth);
      // Keep each half comfortably wider than the viewport. The extra headroom
      // prevents mobile browser chrome changes from exposing an empty edge.
      const targetWidth = Math.max(viewportWidth * 1.35, viewportWidth + 120);
      const repeats = Math.max(1, Math.ceil(targetWidth / baseWidth));
      primary.innerHTML = firstSequence + duplicateSequence.repeat(repeats - 1);
      clone.innerHTML = duplicateSequence.repeat(repeats);

      requestAnimationFrame(() => {
        const segmentWidth = Math.max(1, primary.scrollWidth);
        const duration = Math.max(4, segmentWidth / announcementSpeed);
        bar.style.setProperty('--announcement-distance', `${segmentWidth}px`);
        bar.style.setProperty('--announcement-duration', `${duration.toFixed(3)}s`);
      });
    });
  };

  fitSegments(true);
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => fitSegments(false), 140);
    });
    observer.observe(viewport);
  }
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { mountAnnouncementBar(); }, { once: true });
else mountAnnouncementBar();



// Kendi sayacımız (sayac.js). Olay adları eskiden kaldı; burada sayacın adımlarına çevrilir, gerisi sayılmaz.
const SAYAC_ADIMI = { whatsapp_click: 'whatsapp', whatsapp_order: 'whatsapp', whatsapp_quick_contact: 'whatsapp', quote_request: 'whatsapp', phone_click: 'telefon', shopier_click: 'shopier' };
const trackEvent = (name, params = {}) => {
  const adim = name === 'social_click' ? (params.network === 'instagram' && 'instagram') : SAYAC_ADIMI[name];
  if (adim) window.bgSay?.(adim);
};

const analyticsProductContext = () => {
  const config = document.querySelector('[data-order-config]');
  if (!config) return null;
  const itemName = config.dataset.productName || document.querySelector('.product-info h1')?.textContent?.trim() || 'Ürün';
  const itemId = canonicalUrl.match(/\/urunler\/([^/]+)\/?$/)?.[1] || itemName;
  const priceText = config.dataset.productPrice || '';
  const numeric = Number(String(priceText).replace(/[^0-9,]/g, '').replace(',', '.')) || undefined;
  return { item_name: itemName, item_id: itemId, price: numeric };
};

// Track high-intent outbound actions without changing navigation behavior.
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  if (href.includes('wa.me/')) {
    // Dedicated order/quick-contact buttons have richer event payloads below; avoid double counting.
    if (link.classList.contains('floating-whatsapp') && link.getAttribute('aria-haspopup') === 'dialog') return;
    if (link.matches('[data-order-whatsapp],[data-mobile-order-whatsapp],.wa-panel-send')) return;
    const payload = {
      method: 'whatsapp_generic',
      link_text: (link.textContent || '').trim().slice(0, 100),
      page_location: canonicalUrl
    };
    trackEvent('whatsapp_click', payload);
    trackEvent('generate_lead', payload);
  } else if (href.includes('shopier.com/')) {
    trackEvent('shopier_click');
  } else if (href.includes('instagram.com/bgstudio.3dtr')) {
    trackEvent('social_click', {
      network: 'instagram',
      link_text: (link.textContent || '').trim().slice(0, 100),
      page_location: canonicalUrl
    });
  } else if (href.includes('facebook.com/bgstudio.3dtr')) {
    trackEvent('social_click', {
      network: 'facebook',
      link_text: (link.textContent || '').trim().slice(0, 100),
      page_location: canonicalUrl
    });
  } else if (href.startsWith('tel:')) {
    const payload = { method:'phone', link_text:(link.textContent || '').trim().slice(0,100), page_location:canonicalUrl };
    trackEvent('phone_click', payload);
    trackEvent('generate_lead', payload);
  }
  const projectRoot=document.querySelector('[data-project-detail]');
  const projectContext=projectRoot ? { project_id:projectRoot.dataset.projectSlug||undefined, project_name:projectRoot.dataset.projectName||undefined, project_type:projectRoot.dataset.projectKind||undefined, page_location:canonicalUrl } : null;
  if (projectContext && link.matches('[data-project-quote]')) trackEvent('project_quote_click', projectContext);
  else if (projectContext && link.matches('[data-project-service]')) trackEvent('project_service_click', projectContext);
  else if (projectContext && link.matches('[data-project-related]')) trackEvent('project_related_click', { ...projectContext, destination:link.getAttribute('href')||undefined });
  else if (link.matches('[data-project-index-quote]')) trackEvent('project_index_quote_click', { page_location:canonicalUrl });
});

// Mobile navigation
const syncMobileNavGeometry = () => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const rect = header.getBoundingClientRect();
  const bottom = Math.max(0, Math.min(window.innerHeight || rect.bottom, rect.bottom));
  document.documentElement.style.setProperty('--mobile-header-bottom', `${Math.round(bottom)}px`);
};

let mobileNavScrollY = 0;
const setMenuState = (open) => {
  if (!nav || !menuButton) return;
  if (open) {
    syncMobileNavGeometry();
    mobileNavScrollY = window.scrollY || 0;
  }
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
  menuButton.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  document.body.classList.toggle('nav-open', open);
  if (open && window.matchMedia('(max-width: 1040px)').matches) {
    document.body.style.position = 'fixed';
    document.body.style.top = `-${mobileNavScrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
  } else if (!open && document.body.style.position === 'fixed') {
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.left = '';
    document.body.style.right = '';
    document.body.style.width = '';
    // 'auto', sayfanın yumuşak kaydırma ayarına uyup sayfayı baştan akıtıyordu.
    window.scrollTo({ top: mobileNavScrollY, left: 0, behavior: 'instant' });
  }
};

menuButton?.addEventListener('click', () => setMenuState(!nav?.classList.contains('open')));
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => setMenuState(false)));
document.addEventListener('click', (event) => {
  if (!nav?.classList.contains('open')) return;
  if (nav.contains(event.target) || menuButton?.contains(event.target)) return;
  setMenuState(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    setMenuState(false);
    menuButton?.focus();
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1040 && nav?.classList.contains('open')) {
    setMenuState(false);
    return;
  }
  if (nav?.classList.contains('open')) syncMobileNavGeometry();
}, { passive: true });
window.visualViewport?.addEventListener('resize', () => {
  if (nav?.classList.contains('open')) syncMobileNavGeometry();
}, { passive: true });

// Reveal animations with graceful fallback
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(el => observer.observe(el));
} else {
  revealItems.forEach(el => el.classList.add('visible'));
}

// Product catalog filters + live search
const filterButtons = document.querySelectorAll('.filter-btn');
const catalogCards = document.querySelectorAll('.catalog-grid .product-card');
const productSearch = document.querySelector('#product-search');
const catalogCount = document.querySelector('#catalog-count');
const catalogEmpty = document.querySelector('#catalog-empty');
if (catalogCards.length && !window.BGStudioCatalogV3164) {
  let activeFilter = 'all';
  let searchTerm = '';
  const normalize = (value) => String(value || '').toLocaleLowerCase('tr-TR').trim();
  const applyCatalog = () => {
    let visible = 0;
    catalogCards.forEach(card => {
      const categoryOK = activeFilter === 'all' || String(card.dataset.category || '').split(' ').includes(activeFilter);
      const searchOK = !searchTerm || normalize(card.dataset.search || card.textContent).includes(searchTerm);
      const show = categoryOK && searchOK;
      card.classList.toggle('hidden', !show);
      card.setAttribute('aria-hidden', show ? 'false' : 'true');
      if (show) visible += 1;
    });
    filterButtons.forEach(btn => {
      const active = btn.dataset.filter === activeFilter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (catalogCount) catalogCount.textContent = `${visible} ürün gösteriliyor`;
    if (catalogEmpty) catalogEmpty.hidden = visible !== 0;
    try {
      const url = new URL(window.location.href);
      if (activeFilter !== 'all') url.searchParams.set('kategori', activeFilter); else url.searchParams.delete('kategori');
      if (searchTerm && productSearch) url.searchParams.set('q', productSearch.value.trim()); else url.searchParams.delete('q');
      history.replaceState({}, '', url);
    } catch (_) {}
  };
  filterButtons.forEach(btn => btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter || 'all';
    applyCatalog();
  }));
  productSearch?.addEventListener('input', () => {
    searchTerm = normalize(productSearch.value);
    applyCatalog();
  });
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('kategori');
  if (requested && [...filterButtons].some(btn => btn.dataset.filter === requested)) activeFilter = requested;
  const query = params.get('q');
  if (query && productSearch) {
    productSearch.value = query;
    searchTerm = normalize(query);
  }
  applyCatalog();
}

// Image lightbox (V3.3.27): gallery navigation, swipe, click-to-zoom with pan,
// thumbnail strip and focus trap. Exposed as window.bgOpenImageLightbox so
// runtime-injected media (NFC stand schema) shares the same dialog.
const createImageLightbox = () => {
  const make = (tag, className, attrs = {}) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };
  const lightbox = make('div', 'image-lightbox', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Ürün görseli' });
  lightbox.hidden = true;
  const viewport = make('div', 'lightbox-viewport');
  const img = make('img', 'lightbox-image', { alt: '', draggable: 'false' });
  viewport.append(img);
  const caption = make('p', 'lightbox-caption');
  const counter = make('p', 'lightbox-counter', { 'aria-live': 'polite' });
  const close = make('button', 'lightbox-close', { type: 'button', 'aria-label': 'Görseli kapat' });
  close.textContent = '×';
  const prev = make('button', 'lightbox-nav lightbox-prev', { type: 'button', 'aria-label': 'Önceki görsel' });
  prev.textContent = '‹';
  const next = make('button', 'lightbox-nav lightbox-next', { type: 'button', 'aria-label': 'Sonraki görsel' });
  next.textContent = '›';
  const thumbs = make('div', 'lightbox-thumbs', { role: 'group', 'aria-label': 'Görseller' });
  lightbox.append(viewport, caption, counter, prev, next, thumbs, close);
  document.body.append(lightbox);

  const ZOOM = 2.2;
  let slides = [];
  let index = 0;
  let returnFocus = null;
  let onClose = null;
  let zoomed = false;
  let pan = { x: 0, y: 0 };
  let drag = null;

  const applyTransform = () => {
    img.style.transform = zoomed ? `translate(${pan.x}px, ${pan.y}px) scale(${ZOOM})` : '';
    viewport.classList.toggle('is-zoomed', zoomed);
  };
  const clampPan = () => {
    const maxX = (img.offsetWidth * (ZOOM - 1)) / 2;
    const maxY = (img.offsetHeight * (ZOOM - 1)) / 2;
    pan.x = Math.max(-maxX, Math.min(maxX, pan.x));
    pan.y = Math.max(-maxY, Math.min(maxY, pan.y));
  };
  const setZoom = (on, clientX, clientY) => {
    zoomed = on;
    pan = { x: 0, y: 0 };
    if (on && clientX != null) {
      // Keep the clicked point under the pointer: t = p * (1 - scale).
      const rect = img.getBoundingClientRect();
      pan.x = (clientX - (rect.left + rect.width / 2)) * (1 - ZOOM);
      pan.y = (clientY - (rect.top + rect.height / 2)) * (1 - ZOOM);
      clampPan();
    }
    applyTransform();
  };

  const show = (nextIndex) => {
    if (!slides.length) return;
    index = (nextIndex + slides.length) % slides.length;
    const slide = slides[index];
    setZoom(false);
    img.src = slide.src;
    img.alt = slide.alt || 'Ürün görseli';
    caption.textContent = slide.alt || '';
    const many = slides.length > 1;
    counter.textContent = many ? `${index + 1} / ${slides.length}` : '';
    prev.hidden = next.hidden = thumbs.hidden = counter.hidden = !many;
    thumbs.querySelectorAll('button').forEach((button, i) => {
      button.classList.toggle('active', i === index);
      button.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    if (many) {
      // Warm the neighbours so arrow/swipe navigation feels instant.
      [index + 1, index - 1].forEach(i => { new Image().src = slides[(i + slides.length) % slides.length].src; });
    }
  };

  const closeBox = () => {
    if (lightbox.hidden) return;
    lightbox.classList.remove('open');
    lightbox.hidden = true;
    setZoom(false);
    document.body.style.overflow = '';
    onClose?.(index);
    returnFocus?.focus?.();
  };

  const open = (items, startIndex = 0, focusTarget = null, closeCallback = null) => {
    slides = (items || []).filter(item => item && item.src);
    if (!slides.length) return;
    returnFocus = focusTarget;
    onClose = closeCallback;
    thumbs.replaceChildren(...slides.map((slide, i) => {
      const button = make('button', 'lightbox-thumb', { type: 'button', 'aria-label': `Görsel ${i + 1}: ${slide.alt || 'Ürün görseli'}` });
      const thumb = make('img', '', { src: slide.src, alt: '', loading: 'lazy', decoding: 'async' });
      button.append(thumb);
      button.addEventListener('click', () => show(i));
      return button;
    }));
    show(startIndex);
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add('open'));
    document.body.style.overflow = 'hidden';
    close.focus();
    trackEvent('view_item_image', { item_name: slides[0].alt || document.title, image_count: slides.length });
  };

  prev.addEventListener('click', () => show(index - 1));
  next.addEventListener('click', () => show(index + 1));
  close.addEventListener('click', closeBox);
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeBox(); });

  // One pointer stream handles click-to-zoom, pan while zoomed and swipe otherwise.
  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y, moved: false };
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) drag.moved = true;
    if (zoomed && drag.moved) {
      pan = { x: drag.panX + dx, y: drag.panY + dy };
      clampPan();
      applyTransform();
    }
  });
  const endDrag = event => {
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const wasMoved = drag.moved;
    drag = null;
    if (!wasMoved) {
      // Pointer capture retargets pointerup to the viewport, so hit-test the image box.
      const rect = img.getBoundingClientRect();
      const onImage = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
      if (onImage) setZoom(!zoomed, event.clientX, event.clientY);
      else if (!zoomed) closeBox();
      return;
    }
    if (!zoomed && slides.length > 1 && Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', () => { drag = null; });

  document.addEventListener('keydown', event => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeBox(); return; }
    if (event.key === 'ArrowRight' && slides.length > 1) { event.preventDefault(); show(index + 1); return; }
    if (event.key === 'ArrowLeft' && slides.length > 1) { event.preventDefault(); show(index - 1); return; }
    if (event.key === 'Tab') {
      const focusable = [...lightbox.querySelectorAll('button')].filter(button => !button.hidden && !button.closest('[hidden]'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });

  return open;
};

let imageLightboxOpen = null;
window.bgOpenImageLightbox = (items, startIndex, focusTarget, closeCallback) => {
  imageLightboxOpen = imageLightboxOpen || createImageLightbox();
  imageLightboxOpen(items, startIndex, focusTarget, closeCallback);
};

const mediaSlides = (media) => {
  const resolve = src => new URL(src, location.href).href;
  // Product gallery: every thumbnail becomes a slide, starting at the shown one.
  if (media.matches('[data-gallery-stage]')) {
    const buttons = [...document.querySelectorAll('[data-gallery-src]')];
    if (buttons.length) {
      const items = buttons.map(button => ({ src: resolve(button.dataset.gallerySrc), alt: button.dataset.galleryAlt || '' }));
      const start = Math.max(0, buttons.findIndex(button => button.classList.contains('active')));
      return { items, start, onClose: i => { if (buttons[i] && !buttons[i].classList.contains('active')) buttons[i].click(); } };
    }
  }
  const source = media.querySelector('img');
  return source ? { items: [{ src: source.currentSrc || source.src, alt: source.alt || '' }], start: 0 } : null;
};

document.querySelectorAll('.zoomable-media').forEach(media => {
  const openMedia = () => {
    const set = mediaSlides(media);
    if (set) window.bgOpenImageLightbox(set.items, set.start, media, set.onClose);
  };
  media.addEventListener('click', openMedia);
  media.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openMedia();
    }
  });
});

// Back to top
const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  const updateTopButton = () => backToTop.classList.toggle('show', window.scrollY > 650);
  window.addEventListener('scroll', updateTopButton, { passive: true });
  // V3.3.109: first check in the next frame; calling it here forced a full layout during load.
  requestAnimationFrame(updateTopButton);
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

// V3.1.61 — NFC top-flow order + always-visible Stand Şeması + Premium Plus reveal fix.
// Runtime compatibility is intentional: copying this repo-safe patch is enough even
// before Product Manager rebuilds the managed NFC page HTML.
(() => {
  const money = value => Number(value || 0).toLocaleString('tr-TR') + ' TL';
  const numberOrNull = value => {
    const n = Number(value);
    return Number.isFinite(n) && String(value ?? '').trim() !== '' ? n : null;
  };
  const setPressed = (button, pressed) => {
    button.setAttribute('aria-pressed', pressed ? 'true' : 'false');
    button.classList.toggle('is-selected', pressed);
  };
  // V3.1.63 keeps the proven V3.1.61 NFC runtime but points stale pages to the current shared stylesheet.
  document.querySelectorAll('link[rel="stylesheet"][href*="assets/css/styles.css"]').forEach(link => {
    try {
      const url = new URL(link.href, window.location.href);
      if (url.searchParams.get('v') !== '3.1.67') { url.searchParams.set('v', '3.1.67'); link.href = url.toString(); }
    } catch (_) {}
  });

  const arrangeNfcTopFlow = () => {
    const main = document.querySelector('main');
    const hero = document.querySelector('.nfc-platform-hero');
    if (!main || !hero) return;
    const referenceSection = [...main.querySelectorAll('section')].find(section => {
      const title = section.querySelector('h2');
      return title && title.textContent.trim().toLocaleLowerCase('tr-TR') === 'sahada çalışan örnekler.';
    });
    const schema = document.querySelector('[data-nfc-stand-schema]');
    if (main.firstElementChild !== hero) main.insertBefore(hero, main.firstElementChild);
    if (referenceSection) {
      referenceSection.classList.add('nfc-reference-first');
      hero.insertAdjacentElement('afterend', referenceSection);
      if (schema) referenceSection.insertAdjacentElement('afterend', schema);
    } else if (schema) {
      hero.insertAdjacentElement('afterend', schema);
    }
  };

  const ensureNfcStandSchematic = () => {
    if (!document.querySelector('.nfc-platform-hero')) return;
    const currentSchema = document.querySelector('[data-nfc-stand-schema]');
    if (currentSchema) { currentSchema.dataset.nfcStandSchemaVersion = '3.1.61'; return; }
    const refs = document.querySelector('main > .nfc-reference-first') || [...document.querySelectorAll('main section')].find(section => section.querySelector('h2')?.textContent.trim().toLocaleLowerCase('tr-TR') === 'sahada çalışan örnekler.');
    const hero = document.querySelector('.nfc-platform-hero');
    if (!hero) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<section class="section-pad-sm nfc-stand-schema" id="stand-semasi" data-nfc-stand-schema data-nfc-stand-schema-version="3.1.61"><div class="shell"><div class="split-title nfc-stand-schema-heading"><div><p class="eyebrow">STAND YAPISI</p><h2>Tek stand üzerinde tüm erişim noktaları.</h2></div><p>Logo, QR alanları, uygulama ikonları ve NFC temas bölgeleri işletmenize özel tasarlanır. Restoran sistemlerinde arka yüz her masa için numaralandırılabilir.</p></div><figure class="nfc-stand-schema-figure zoomable-media" tabindex="0" role="button" aria-label="BG Studio NFC stand şemasını büyüt"><img src="../assets/images/nfc-stand-semasi.webp" alt="BG Studio NFC restoran stand şeması; işletmeye özel logo, menü, Google ve sosyal medya QR alanları, NFC temas bölgeleri ve arka yüzde masa numarası gösterimi" width="1254" height="1254" loading="lazy" decoding="async"><figcaption><span>Büyütmek için görsele dokun veya tıkla</span></figcaption></figure><div class="nfc-stand-schema-points"><article><span>01</span><div><strong>İşletmeye özel kimlik</strong><p>Logo ve fiziksel stand görünümü işletmeye göre hazırlanır.</p></div></article><article><span>02</span><div><strong>QR erişim alanları</strong><p>Menü, Google ve sosyal medya hedefleri QR ile de erişilebilir.</p></div></article><article><span>03</span><div><strong>NFC temas noktaları</strong><p>Telefonu temas alanına yaklaştıran misafir ilgili dijital hedefe geçer.</p></div></article><article><span>04</span><div><strong>Masa numaralı arka yüz</strong><p>Restoran kurulumunda her standın arka yüzü masa numarasına göre ayrıştırılabilir.</p></div></article></div><div class="nfc-stand-schema-actions"><a class="secondary-cta" href="#restoran-sistemleri">Paketleri incele ↓</a><a class="primary-cta" href="../teklif/?tur=nfc">İşletmen için teklif al ↗</a></div></div></section>`;
    const schema = wrap.firstElementChild;
    if (!schema) return;
    if (refs && refs.parentNode) refs.insertAdjacentElement('afterend', schema); else hero.insertAdjacentElement('beforebegin', schema);
    const media = schema.querySelector('.zoomable-media');
    if (media) {
      const openRuntimeLightbox = () => {
        const source = media.querySelector('img'); if (!source) return;
        if (window.bgOpenImageLightbox) {
          window.bgOpenImageLightbox([{ src: source.currentSrc || source.src, alt: source.alt || 'BG Studio NFC stand şeması' }], 0, media);
          return;
        }
        let box = document.querySelector('.image-lightbox');
        if (!box) {
          box = document.createElement('div'); box.className='image-lightbox'; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true'); box.setAttribute('aria-label','Stand şeması görseli'); box.hidden=true;
          const image=document.createElement('img'); image.alt=''; const close=document.createElement('button'); close.type='button'; close.setAttribute('aria-label','Görseli kapat'); close.textContent='×'; box.append(image,close); document.body.append(box);
          const closeBox=()=>{box.classList.remove('open');box.hidden=true;document.body.style.overflow='';}; close.addEventListener('click',closeBox); box.addEventListener('click',e=>{if(e.target===box)closeBox();}); document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)closeBox();});
        }
        const image=box.querySelector('img'); if(!image)return; image.src=source.currentSrc||source.src; image.alt=source.alt||'BG Studio NFC stand şeması'; box.hidden=false; requestAnimationFrame(()=>box.classList.add('open')); document.body.style.overflow='hidden'; box.querySelector('button')?.focus();
      };
      media.addEventListener('click', openRuntimeLightbox);
      media.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){e.preventDefault();openRuntimeLightbox();} });
    }
  };

  const ensureRestaurantCommonPlatformV160 = () => {
    const packages = document.querySelector('#restoran-sistemleri');
    if (!packages || packages.querySelector('.restaurant-common-platform')) return;
    const special = packages.querySelector('.special-ready-card');
    const rule = packages.querySelector('.nfc-package-rule');
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="restaurant-common-platform"><div class="restaurant-common-head"><div><p class="eyebrow">TÜM STANDART RESTORAN PAKETLERİNDE MEVCUT</p><h3>Mevcut restoran altyapısı tüm kapasitelerde devam eder.</h3></div><p>Başlangıç, Profesyonel, Premium ve 25–120 masa Özel Restoran Hazır Paketleri aynı sistem çekirdeğini kullanır. Premium Plus bu kapsamın yerine geçmez.</p></div><div class="restaurant-common-grid"><article><h4>Dijital Menü</h4><ul><li>Dijital Menü ve çoklu dil altyapısı</li><li>Tek dijital menü: Türkçe, İngilizce ve 8 dile çeviri</li><li>Ürün içerikleri</li><li>14 alerjen bilgi katmanı</li><li>Yaklaşık kalori bilgileri</li></ul></article><article><h4>Değerlendirme & Google</h4><ul><li>Müşteri değerlendirme sistemi</li><li>Google değerlendirme devam akışı</li><li>Google puan ve yorum performansı</li><li>Sosyal medya / iletişim yönlendirmeleri</li></ul></article><article><h4>Panel & Analitik</h4><ul><li>İşletme müşteri paneli</li><li>Masa ve alan bazlı kullanım analitikleri</li><li>Bildirim / push altyapısı</li><li>Uzaktan sistem yönetimi</li></ul></article><article class="restaurant-common-accent"><h4>Servis Talepleri</h4><ul><li>Garson Çağır</li><li>Hesap İste</li><li>Talebin masa / alan bilgisiyle panele düşmesi</li><li>İşletme bazında aktif / pasif yönetim</li></ul><p>Garson Çağır + Hesap İste, Premium Plus avantajı değildir. Tüm Standart Restoran paketlerinin mevcut ortak özelliğidir.</p></article></div></div>`;
    const block = wrap.firstElementChild;
    if (!block) return;
    if (special) packages.insertBefore(block, special); else if (rule) rule.insertAdjacentElement('afterend', block); else packages.append(block);
  };

  const ensurePremiumPlusRoadmapV161 = () => {
    if (!document.querySelector('.nfc-platform-hero')) return;
    const existing = document.querySelector('#premium-plus');
    if (existing?.dataset.premiumPlusRoadmap === '3.1.61') return;
    const html = `<section class="section-pad-sm shell premium-plus-teaser" id="premium-plus" data-premium-plus-roadmap="3.1.61" aria-labelledby="premium-plus-title"><div class="premium-plus-shell"><div class="premium-plus-head"><div class="premium-plus-copy"><p class="eyebrow">YAKINDA</p><h2 id="premium-plus-title">Premium Plus</h2><p>Mevcut Dijital Menü, çoklu dil, ürün içerikleri, 14 alerjen, yaklaşık kalori, Google performansı, müşteri değerlendirme sistemi ile Garson Çağır + Hesap İste özellikleri tüm Standart Restoran paketlerinde devam eder.</p><p>Premium Plus bunların üzerine doğrudan masa siparişi, Akıllı Misafir Profili ve CRM, sadakat sistemi, rezervasyon / masa yönetimi ve AI destekli müşteri deneyimi araçlarını ekleyen gelişmiş üst katman olarak konumlandırılacaktır.</p></div><div class="premium-plus-state" aria-label="Premium Plus ürün durumu"><span class="premium-plus-badge">YAKINDA</span><span class="premium-plus-progress">Geliştiriliyor</span><small>Henüz satışta değil</small></div></div><div class="premium-plus-roadmap-head"><div><p class="eyebrow">YAKINDA GELECEK ÖZELLİKLER</p><h3>Restoran deneyiminin bir sonraki katmanı.</h3></div><p>Özellik başlığına tıklayarak planlanan kapsamın ayrıntısını görebilirsin.</p></div><div class="premium-plus-grid">
<details class="premium-plus-feature"><summary><span class="premium-plus-no">01</span><div><h4>NFC dijital menüden masaya doğrudan sipariş oluşturma</h4><p>Müşteri, Dijital Menü üzerinden seçimini doğrudan bulunduğu masadan iletebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Müşteri Dijital Menü içerisinden ürünlerini seçerek siparişi doğrudan bulunduğu masadan işletmeye iletebilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">02</span><div><h4>Soğansız gibi müşteri notlarını masa siparişine ekleme</h4><p>Siparişe ürün tercihi ve özel talepler eklenebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Müşteri siparişine:</p><ul><li>Soğansız</li><li>Acısız</li><li>Buzsuz</li><li>Ekstra sos</li><li>Pişirme tercihi</li><li>veya özel not</li></ul><p>gibi talepler ekleyebilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">03</span><div><h4>Akıllı Misafir Profili ve CRM</h4><p>İzinli müşteri ilişkileri tek misafir profili altyapısında yönetilebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>İşletmenin izinli müşteri ilişkilerini tek noktada yönetebilmesini sağlayacak gelişmiş misafir profili altyapısı.</p><p>Sistem ileride ziyaret geçmişi, müşteri tercihleri ve işletmeyle olan etkileşimleri kullanarak daha kişiselleştirilmiş müşteri deneyimi sunabilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">04</span><div><h4>Sadakat, puan ve ziyaret ödülleri</h4><p>İşletme kendi sadakat ve ziyaret ödülü kurgusunu yönetebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>İşletmeler kendi sadakat sistemlerini oluşturabilecek.</p><p>Örnek kullanım:</p><ul><li>5 ziyaret sonrası ödül</li><li>10 ziyaret sonrası özel avantaj</li><li>Puan biriktirme</li><li>Ziyaret bazlı ödül</li><li>İşletmeye özel kampanya veya ayrıcalık</li></ul></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">05</span><div><h4>VIP ve tekrar gelen misafir tanıma</h4><p>İzinli kullanıcılar üzerinden tekrar gelen misafirler ayrıştırılabilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Sistem izinli kullanıcılar üzerinden tekrar gelen misafirleri tanıyabilecek.</p><p>Örnek segmentler:</p><ul><li>İlk kez gelen</li><li>Tekrar gelen</li><li>Sadık misafir</li><li>VIP misafir</li></ul></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">06</span><div><h4>Otomatik segmentler ve geri kazanım</h4><p>Davranışlara göre müşteri segmentleri ve geri kazanım grupları tanımlanabilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>İşletme müşterileri davranışlarına göre segmentleyebilecek.</p><p>Örnekler:</p><ul><li>30 gündür ziyaret etmeyen müşteriler</li><li>3 veya daha fazla kez gelen müşteriler</li><li>VIP müşteriler</li><li>Yüksek memnuniyet bırakan müşteriler</li><li>Geri kazanılması hedeflenen müşteriler</li></ul><p>Bu segmentler gelecekte işletmeye özel kampanya ve müşteri geri kazanım akışlarında kullanılabilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">07</span><div><h4>Rezervasyon, bekleme listesi ve masa yönetimi</h4><p>Ön salon ve masa operasyonları tek akışta yönetilebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Premium Plus kapsamında gelecekte:</p><ul><li>Online rezervasyon</li><li>Walk-in müşteri kaydı</li><li>Dijital bekleme listesi</li><li>Rezervasyon durumu</li><li>Masa hazır bilgisi</li><li>Müşterinin masaya alınması</li><li>Rezervasyon tamamlandı / gelmedi durumu</li></ul><p>gibi ön salon ve masa operasyon araçları geliştirilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">08</span><div><h4>AI ürün eşleştirme ve akıllı upsell</h4><p>Dijital Menü seçilen ürüne göre tamamlayıcı öneriler sunabilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Dijital Menü müşterinin seçtiği ürüne göre tamamlayıcı ürünler önerebilecek.</p><p>Örnek:</p><ul><li>“Bu ürünle birlikte en çok tercih edilenler”</li><li>“Şefin önerisi”</li><li>“Menünü tamamla”</li><li>“Ana yemeğinin yanında bunu da deneyebilirsin”</li></ul><p>İşletme gerektiğinde öneri ilişkilerini manuel olarak da yönetebilecek.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">09</span><div><h4>AI günlük yönetici özeti</h4><p>İşletme verileri sade günlük özet ve kısa aksiyon önerilerine dönüşebilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Sistem işletme verilerini sade bir günlük özet halinde yöneticinin önüne getirebilecek.</p><p>Örnek:</p><ul><li>Bugünkü NFC etkileşimleri</li><li>Yeni müşteri değerlendirmeleri</li><li>Google performansındaki değişimler</li><li>Memnuniyet kategorilerindeki yükseliş / düşüşler</li><li>Yoğun etkileşim alanları</li><li>Tekrar gelen misafirler</li><li>Dikkat edilmesi gereken müşteri deneyimi sinyalleri</li></ul><p>ve bunlara göre kısa aksiyon önerileri.</p></div></details>
<details class="premium-plus-feature"><summary><span class="premium-plus-no">10</span><div><h4>Gelişmiş modüllerde öncelikli erişim</h4><p>Yeni CRM, sadakat, rezervasyon ve AI modüllerinde öncelikli kapsama alınabilecek.</p></div><span class="premium-plus-toggle" aria-hidden="true"></span></summary><div class="premium-plus-feature-body"><p>Premium Plus kullanıcıları gelecekte geliştirilecek ileri seviye CRM, sadakat, rezervasyon, müşteri deneyimi ve AI modüllerinde öncelikli kapsama alınabilecek.</p></div></details>
</div><div class="premium-plus-note-group"><p class="premium-plus-note"><strong>Premium Plus mevcut paket özelliklerini yeniden paketlemez.</strong> Garson Çağır + Hesap İste zaten tüm Standart Restoran paketlerinin mevcut kapsamındadır. Premium Plus; NFC menüden doğrudan sipariş, müşteri sipariş notları, Akıllı Misafir Profili ve CRM, sadakat ve ziyaret ödülleri, VIP / tekrar gelen misafir tanıma, otomatik müşteri segmentleri, geri kazanım kampanyaları, rezervasyon ve dijital bekleme listesi, AI ürün önerileri ve AI yönetici özetleri için geliştirilen ayrı bir üst katmandır.</p><p class="premium-plus-release-note">Çıkış tarihi, kesin özellik kapsamı ve fiyatlandırma tamamlandığında BG Studio tarafından duyurulacaktır.</p></div><div class="premium-plus-footer"><span class="premium-plus-follow">Premium Plus gelişmelerini takip et</span><span class="premium-plus-coming">YAKINDA</span></div></div></section>`;
    const wrap = document.createElement('div'); wrap.innerHTML = html; const next = wrap.firstElementChild; if (!next) return;
    if (existing) existing.replaceWith(next); else document.querySelector('#hizli-stand')?.insertAdjacentElement('beforebegin', next);
  };

  const modernNfcExperience = !!document.querySelector('[data-nfc-hub-v3167]');
  // V3.1.67 keeps legacy repair only for stale pages. The new hub/subpages must
  // not receive the old long Premium Plus or capacity-card markup again.
  if (!modernNfcExperience) {
    ensureNfcStandSchematic();
    ensureRestaurantCommonPlatformV160();
    ensurePremiumPlusRoadmapV161();
  }
  if (document.querySelector('.nfc-platform-hero')) arrangeNfcTopFlow();

  // 25–120 masa: seçilen kapasitenin fiyatı. Tutarlar sayfa üretilirken düğmelere yazılır, QR ve menü fiyatın içindedir.
  const special = document.querySelector('[data-special-package-calculator]');
  const capacityButtons = [...document.querySelectorAll('[data-special-capacity]')];
  if (special && capacityButtons.length) {
    const el = name => special.querySelector(`[data-special-${name}]`);
    const show = button => {
      const { specialCapacity: tables, specialNfc: nfc, specialPrice, specialRenewal } = button.dataset;
      const price = numberOrNull(specialPrice), renewal = numberOrNull(specialRenewal);
      capacityButtons.forEach(item => setPressed(item, item === button));
      el('base-price').textContent = price == null ? 'Özel teklif' : money(price);
      el('renewal').textContent = `Yıllık yenileme: ${renewal == null ? 'Özel teklif' : money(renewal)}`;
      el('qr').textContent = nfc;
      el('offer').href = `https://wa.me/905302466903?text=${encodeURIComponent(`Merhaba BG Studio 3D, ${tables} masalık restoran paketi (${el('base-price').textContent}) istiyorum.\nİşletmemin adı: `)}`;
    };
    capacityButtons.forEach(button => button.addEventListener('click', () => show(button)));
  }
})();

// Teklif formu: alanları, fiyatı ve WhatsApp mesajını quote-center.js yönetir. Burası ölçümü yapar;
// o dosya yüklenemezse formu yine de WhatsApp'a taşır.
const quoteForm = document.querySelector('[data-quote-form]');
if (quoteForm) {
  const params = new URLSearchParams(window.location.search);
  const requestedTypeRaw = params.get('tur');
  const requestedType = ({'ozel-uretim':'kisiye-ozel','urun':'diger'}[requestedTypeRaw] || requestedTypeRaw);
  const typeSelect = quoteForm.querySelector('[name="talep_turu"]');
  const packageSelect = quoteForm.querySelector('[name="nfc_paket"]');
  if (requestedType && typeSelect && [...typeSelect.options].some(option => option.value === requestedType)) typeSelect.value = requestedType;

  quoteForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!quoteForm.reportValidity()) return;
    const data = new FormData(quoteForm);
    const labels = {'kisiye-ozel':'Özel Üretim','ozel-uretim':'Özel Üretim','kurumsal':'Kurumsal / toplu üretim','nfc':'NFC & QR sistemi','prototip':'Prototip / parça üretimi','maket':'Mimari maket','urun':'Mevcut ürün hakkında','diger':'Diğer'};
    const isNfc = data.get('talep_turu') === 'nfc';
    const packageName = isNfc && packageSelect?.value ? packageSelect.selectedOptions[0].textContent.trim() : '';
    const lines = ['Merhaba BG Studio 3D, web sitesinden bir talep oluşturuyorum.','',`Talep türü: ${labels[data.get('talep_turu')] || data.get('talep_turu')}`,`Ad / Soyad: ${data.get('ad') || '-'}`,`İşletme / Marka: ${data.get('isletme') || '-'}`];
    if (isNfc) {
      lines.push(`Seçilen çözüm: ${packageName || '-'}`);
    } else {
      lines.push(`Adet: ${data.get('adet') || '-'}`,`Yaklaşık ölçü / ebat: ${data.get('olcu') || '-'}`,`Renk / malzeme: ${data.get('renk') || '-'}`);
      const optionalLines = [
        ['Ürün / ihtiyaç tipi', data.get('urun_tipi')],
        ['Kullanım / sektör', data.get('kurumsal_kullanim')],
        ['Markalama / logo', data.get('kurumsal_markalama')],
        ['Parçanın görevi', data.get('prototip_gorev')],
        ['Tercih edilen malzeme', data.get('prototip_malzeme')],
      ];
      optionalLines.forEach(([label, value]) => { if (String(value || '').trim()) lines.push(`${label}: ${value}`); });
    }
    const fileSummary = String(data.get('dosya_ozeti') || '').trim();
    if (fileSummary) lines.push(`Seçilen dosyalar: ${fileSummary}`, 'Not: Dosyalar web sitesine yüklenmedi. WhatsApp açıldığında sohbete ayrıca eklenmelidir.');
    lines.push(`Şehir: ${data.get('sehir') || '-'}`,'',`Talep: ${data.get('detay') || '-'}`);
    const leadPayload = { method:'quote_form_whatsapp', lead_type:data.get('talep_turu')||'unknown', nfc_package:packageName||undefined, page_location:canonicalUrl };
    trackEvent('quote_request', leadPayload);
    trackEvent('generate_lead', leadPayload);
    // Mesajı quote-center.js gönderir (dosyaları Drive'a yükleyip bağlantısını ekler). O dosya yüklenemediyse burası devreye girer.
    if (quoteForm.dataset.quoteCenter === 'hazir') return;
    window.open('https://wa.me/905302466903?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
}

// Product gallery switcher
const galleryMain = document.querySelector('[data-gallery-main]');
const galleryStage = document.querySelector('[data-gallery-stage]');
const galleryThumbs = document.querySelectorAll('[data-gallery-src]');
if (galleryMain && galleryThumbs.length) {
  galleryThumbs.forEach(btn => btn.addEventListener('click', () => {
    galleryMain.removeAttribute('srcset');      // küçük görselin ölçüleri yalnızca ilk görsele ait
    galleryMain.src = btn.dataset.gallerySrc || galleryMain.src;
    galleryMain.alt = btn.dataset.galleryAlt || '';
    galleryStage?.setAttribute('aria-label', `${galleryMain.alt || 'Ürün görseli'} büyüt`);
    galleryThumbs.forEach(item => {
      const active = item === btn;
      item.classList.toggle('active', active);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }));
}

// Share product URL. Canonical URL prevents local file paths from being shared during PC testing.
const shareProduct = document.querySelector('.share-product');
if (shareProduct) {
  const originalText = shareProduct.textContent;
  shareProduct.addEventListener('click', async () => {
    const title = shareProduct.dataset.shareTitle || document.title;
    try {
      if (navigator.share && location.protocol.startsWith('http')) {
        await navigator.share({ title, url: canonicalUrl });
        trackEvent('share', { method: 'native_share', content_type: 'product', item_id: canonicalUrl });
        return;
      }
      await navigator.clipboard.writeText(canonicalUrl);
      trackEvent('share', { method: 'copy_link', content_type: 'product', item_id: canonicalUrl });
      shareProduct.textContent = 'Link kopyalandı ✓';
      shareProduct.classList.add('copied');
      setTimeout(() => {
        shareProduct.textContent = originalText;
        shareProduct.classList.remove('copied');
      }, 1800);
    } catch (_) {
      shareProduct.textContent = 'Link: 3d.bgstudio.com.tr';
      setTimeout(() => { shareProduct.textContent = originalText; }, 1800);
    }
  });
}

// Smart product order configurator
const orderConfig = document.querySelector('[data-order-config]');
if (orderConfig) {
  const name = orderConfig.dataset.productName || document.querySelector('.product-info h1')?.textContent?.trim() || 'Ürün';
  const fallbackPriceText = orderConfig.dataset.productPrice || '';
  const basePriceValue = Number(String(orderConfig.dataset.productBasePriceValue || '').replace(',', '.')) || 0;
  const option = orderConfig.querySelector('[data-order-option]');
  const selectedOptionPrice = () => Number(option?.selectedOptions?.[0]?.dataset.optionPrice) || 0;
  const tier = orderConfig.querySelector('[data-order-tier]');
  const qty = orderConfig.querySelector('[data-order-qty]');
  const note = orderConfig.querySelector('[data-order-note]');
  const summary = orderConfig.querySelector('[data-order-summary]');
  const send = orderConfig.querySelector('[data-order-whatsapp]');
  const mobileSend = document.querySelector('[data-mobile-order-whatsapp]');
  const priceDisplay = document.querySelector('[data-product-price-display]');
  const mobilePrice = document.querySelector('[data-mobile-price]');
  const discountListPrices = document.querySelectorAll('[data-discount-list-price]');
  const discountBadges = document.querySelectorAll('[data-discount-badge]');
  const tierBtns = document.querySelectorAll('[data-order-tier-choice]');
  const colorSlotsWrap = orderConfig.querySelector('[data-order-color-slots]');
  const colorDataNode = orderConfig.querySelector('[data-product-colors]');
  let colorOptions = [];
  try { colorOptions = colorDataNode ? JSON.parse(colorDataNode.textContent || '[]') : []; } catch (_) { colorOptions = []; }
  let colorSelections = [];

  const formatTL = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return '';
    return new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n) + ' TL';
  };
  const escapeHtml = value => String(value ?? '').replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  // v3.3.129: yazarken kutuya dokunulmaz (boş kalabilir); sınır yalnızca kutudan çıkınca yazılır.
  const clampQty = () => {
    const value = parseInt(qty?.value || '1', 10);
    return Number.isFinite(value) ? Math.min(12, Math.max(1, value)) : 1;
  };
  const commitQty = () => { if (qty) qty.value = clampQty(); };
  const selectedTier = () => {
    const opt = tier?.selectedOptions?.[0];
    if (!opt) return null;
    const packQty = parseInt(opt.dataset.tierQty || '1', 10) || 1;
    const packPrice = Number(String(opt.dataset.tierPrice || '').replace(',', '.'));
    return {
      index: opt.value,
      label: opt.dataset.tierLabel || opt.textContent.trim(),
      packQty,
      packPrice: Number.isFinite(packPrice) ? packPrice : 0,
      priceLabel: opt.dataset.tierPriceLabel || (Number.isFinite(packPrice) ? formatTL(packPrice) : '')
    };
  };
  const totalItemCount = () => {
    const amount = clampQty();
    const t = selectedTier();
    return Math.max(1, (t ? t.packQty : 1) * amount);
  };
  const syncTierUi = () => {
    const t = selectedTier();
    const baseSaleSelected = !t || t.packQty === 1;
    discountListPrices.forEach(el => { el.hidden = !baseSaleSelected; });
    discountBadges.forEach(el => { el.hidden = !baseSaleSelected; });
    tierBtns.forEach(btn => {
      const active = !!t && btn.dataset.orderTierChoice === t.index;
      btn.classList.toggle('selected', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const unitPrice = selectedOptionPrice() || basePriceValue;
    const label = t?.priceLabel || (unitPrice ? formatTL(unitPrice) : fallbackPriceText);
    if (priceDisplay && label) priceDisplay.textContent = label;
    if (mobilePrice && label) mobilePrice.textContent = label;
  };
  const renderColorSlots = () => {
    if (!colorSlotsWrap || !colorOptions.length) return;
    const count = totalItemCount();
    const previous = colorSelections.slice();
    colorSelections = Array.from({ length: count }, (_, i) => previous[i] || colorOptions[0]?.name || '');
    colorSlotsWrap.innerHTML = colorSelections.map((selected, index) => {
      const buttons = colorOptions.map(color => {
        const active = color.name === selected;
        return `<button type="button" class="color-choice${active ? ' selected' : ''}" data-color-slot="${index}" data-color-name="${escapeHtml(color.name)}" aria-pressed="${active ? 'true' : 'false'}"><i style="--swatch:${escapeHtml(color.hex || '#c7b9a6')}"></i><span>${escapeHtml(color.name)}</span></button>`;
      }).join('');
      return `<div class="color-slot"><div class="color-slot-title"><strong>${index + 1}. ürün</strong><span data-color-slot-value="${index}">${escapeHtml(selected)}</span></div><div class="color-choice-grid">${buttons}</div></div>`;
    }).join('');
    colorSlotsWrap.querySelectorAll('.color-choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = Number(btn.dataset.colorSlot || 0);
        colorSelections[index] = btn.dataset.colorName || colorOptions[0]?.name || '';
        const slot = btn.closest('.color-slot');
        slot?.querySelectorAll('.color-choice').forEach(item => {
          const active = item === btn;
          item.classList.toggle('selected', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        const value = slot?.querySelector('[data-color-slot-value]');
        if (value) value.textContent = colorSelections[index];
        buildMessage(false);
      });
    });
  };
  const colorSummaryText = () => {
    if (!colorSelections.length) return '';
    if (colorSelections.length === 1) return colorSelections[0];
    return colorSelections.map((color, i) => `${i + 1}. ${color}`).join(' / ');
  };
  const buildMessage = (refreshColors = false) => {
    const amount = clampQty();
    const selected = option?.value || '';
    const t = selectedTier();
    const totalItems = t ? t.packQty * amount : amount;
    const totalValue = (t ? t.packPrice : selectedOptionPrice() || basePriceValue) * amount;
    if (refreshColors && colorOptions.length) renderColorSlots();
    const colors = colorSummaryText();
    const summaryParts = [];
    if (selected) summaryParts.push(selected);
    if (t) summaryParts.push(`${t.label} • ${amount} set (${totalItems} adet)`);
    else summaryParts.push(`${amount} adet`);
    if (colors) summaryParts.push(colors);
    if (totalValue) summaryParts.push(formatTL(totalValue));
    if (summary) summary.textContent = summaryParts.join(' • ');

    const lines = [
      'Merhaba BG Studio 3D, web sitesinden sipariş için yazıyorum.',
      '',
      `Ürün: ${name}`,
      selected ? `Seçenek: ${selected}` : '',
      t ? `Paket: ${t.label}` : '',
      t ? `Paket adedi: ${amount}` : `Adet: ${amount}`,
      t ? `Toplam ürün: ${totalItems} adet` : '',
      colorSelections.length === 1 ? `Renk: ${colorSelections[0]}` : '',
      colorSelections.length > 1 ? 'Renkler:' : '',
      ...colorSelections.map((color, i) => colorSelections.length > 1 ? `  ${i + 1}. ürün: ${color}` : '').filter(Boolean),
      t && t.packPrice ? `Paket fiyatı: ${formatTL(t.packPrice)}` : '',
      totalValue ? `Toplam: ${formatTL(totalValue)}` : (fallbackPriceText ? `Sayfadaki fiyat: ${fallbackPriceText}` : ''),
      note?.value.trim() ? `Not: ${note.value.trim()}` : '',
      '',
      `Ürün sayfası: ${canonicalUrl}`
    ].filter(Boolean);
    const href = 'https://wa.me/905302466903?text=' + encodeURIComponent(lines.join('\n'));
    if (send) send.href = href;
    if (mobileSend) mobileSend.href = href;
    syncTierUi();
    // v3.3.178: düğmenin yanındaki fiyat seçilen adedin toplamıdır; birden çok adette eski fiyat ve indirim etiketi gizlenir.
    if (totalValue) [priceDisplay, mobilePrice].forEach(el => { if (el) el.textContent = formatTL(totalValue); });
    if (amount > 1) [...discountListPrices, ...discountBadges].forEach(el => { el.hidden = true; });
  };
  const trackProductOrder = () => {
    const amount = clampQty();
    const selected = option?.value || '';
    const t = selectedTier();
    const product = analyticsProductContext();
    const totalItems = t ? t.packQty * amount : amount;
    const totalValue = (t?.packPrice || selectedOptionPrice() || product?.price || basePriceValue) * amount;
    const payload = {
      method: 'product_order_whatsapp',
      item_id: product?.item_id || name,
      item_name: product?.item_name || name,
      option: selected || undefined,
      colors: colorSelections.length ? colorSelections.join(' | ') : undefined,
      quantity: totalItems,
      set_count: t ? amount : undefined,
      set_label: t?.label || undefined,
      page_location: canonicalUrl
    };
    if (totalValue) { payload.value = totalValue; payload.currency = 'TRY'; }
    trackEvent('whatsapp_order', payload);
    trackEvent('generate_lead', payload);
  };
  send?.addEventListener('click', trackProductOrder);
  mobileSend?.addEventListener('click', trackProductOrder);

  orderConfig.querySelector('[data-qty-minus]')?.addEventListener('click', () => {
    if (qty) qty.value = clampQty() - 1;
    commitQty();
    buildMessage(true);
  });
  orderConfig.querySelector('[data-qty-plus]')?.addEventListener('click', () => {
    if (qty) qty.value = clampQty() + 1;
    commitQty();
    buildMessage(true);
  });
  qty?.addEventListener('input', () => buildMessage(true));
  qty?.addEventListener('change', () => { commitQty(); buildMessage(true); });
  qty?.addEventListener('blur', commitQty);
  option?.addEventListener('change', () => buildMessage(false));

  // V3.3.29 option cards drive the hidden option select.
  const optionChips = orderConfig.querySelectorAll('[data-option-value]');
  optionChips.forEach(chip => chip.addEventListener('click', () => {
    if (!option) return;
    option.value = chip.dataset.optionValue;
    optionChips.forEach(item => {
      const active = item === chip;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    option.dispatchEvent(new Event('change', { bubbles: true }));
  }));
  tier?.addEventListener('change', () => buildMessage(true));
  note?.addEventListener('input', () => buildMessage(false));
  tierBtns.forEach(btn => btn.addEventListener('click', () => {
    if (tier) tier.value = btn.dataset.orderTierChoice;
    buildMessage(true);
  }));
  mobileSend?.addEventListener('click', event => {
    if (mobileSend.getAttribute('href') === '#') {
      event.preventDefault();
      orderConfig.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  if (colorOptions.length) renderColorSlots();
  buildMessage(false);
}

// Navigation active state
const normalizePath = (url) => {
  try {
    const parsed = new URL(url, window.location.href);
    let path = parsed.pathname.replace(/\/index\.html$/, '/');
    if (!path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) path += '/';
    return path;
  } catch (_) {
    return '';
  }
};
document.querySelectorAll('.main-nav a[href]').forEach(link => {
  const href = link.getAttribute('href') || '';
  if (href.startsWith('http') || href.startsWith('https://wa.me')) return;
  const current = normalizePath(link.href) === normalizePath(window.location.href);
  if (current) {
    link.setAttribute('aria-current', 'page');
    link.classList.add('is-active');
  }
});

// Footer year
const currentYear = String(new Date().getFullYear());
document.querySelectorAll('[data-current-year]').forEach(el => { el.textContent = currentYear; });

// v1.4 — Brand-family icon treatment and Architecture-inspired WhatsApp quick panel.
document.querySelectorAll('a[href*="wa.me/"]').forEach(link => link.classList.add('has-brand-icon', 'icon-whatsapp'));
document.querySelectorAll('a[href*="instagram.com/bgstudio.3dtr"]').forEach(link => link.classList.add('has-brand-icon', 'icon-instagram'));
document.querySelectorAll('a[href*="facebook.com/bgstudio.3dtr"]').forEach(link => link.classList.add('has-brand-icon', 'icon-facebook'));
document.querySelectorAll('a[href^="https://bgstudio.com.tr"]').forEach(link => {
  if (!link.closest('.footer-socials') && !link.classList.contains('brand-branch-card')) {
    link.classList.add('has-brand-icon', 'icon-architecture');
  }
});

if (document.querySelector('.mobile-product-cta')) document.body.classList.add('has-mobile-product-cta');

const floatingWhatsApp = document.querySelector('.floating-whatsapp');
if (floatingWhatsApp) {
  const originalHref = floatingWhatsApp.href;
  const productName = document.querySelector('.product-info h1')?.textContent?.trim();
  const defaultMessage = productName
    ? `Merhaba BG Studio 3D, ${productName} hakkında bilgi almak istiyorum.`
    : 'Merhaba BG Studio 3D, web sitenizden yazıyorum. Ürün ve üretim seçenekleri hakkında bilgi almak istiyorum.';
  const options = [
    ['Ürün siparişi', productName ? `Merhaba BG Studio 3D, ${productName} hakkında bilgi almak istiyorum.` : 'Merhaba BG Studio 3D, bir ürün hakkında bilgi almak istiyorum.'],
    ['Kişiye özel üretim', 'Merhaba BG Studio 3D, kişiye özel 3D baskı üretim için teklif almak istiyorum.'],
    ['Toplu / kurumsal', 'Merhaba BG Studio 3D, işletmem için toplu veya kurumsal üretim hakkında görüşmek istiyorum.'],
    ['Prototip / parça', 'Merhaba BG Studio 3D, prototip veya yedek parça üretimi için görüşmek istiyorum. Parçanın fotoğrafını ve yaklaşık ölçülerini paylaşacağım.'],
    ['NFC & QR', 'Merhaba BG Studio 3D, NFC & QR sistemleri hakkında bilgi almak istiyorum.'],
    ['Mimari maket', 'Merhaba BG Studio 3D, mimari maket 3D baskı için teklif almak istiyorum. Proje dosyalarını ve istediğim ölçeği paylaşacağım.']
  ];

  const panel = document.createElement('aside');
  panel.className = 'wa-quick-panel';
  panel.setAttribute('aria-label', 'WhatsApp hızlı iletişim');
  panel.setAttribute('aria-hidden', 'true');
  panel.hidden = true;
  panel.inert = true;
  panel.innerHTML = `
    <div class="wa-panel-head">
      <div><h2>Merhaba 👋</h2><p>Ürün, özel üretim, prototip veya işletme çözümü için mesajını birkaç saniyede hazırla.</p></div>
      <button class="wa-panel-close" type="button" aria-label="WhatsApp panelini kapat">×</button>
    </div>
    <span class="wa-panel-label">HIZLI SEÇENEKLER</span>
    <div class="wa-panel-options"></div>
    <div class="wa-panel-message" aria-live="polite"></div>
    <a class="wa-panel-send has-brand-icon icon-whatsapp" target="_blank" rel="noopener">WhatsApp'ta Gönder</a>
    <p class="wa-panel-meta">Ortalama yanıt süresi: aynı gün içinde</p>`;
  document.body.append(panel);

  const messageBox = panel.querySelector('.wa-panel-message');
  const sendLink = panel.querySelector('.wa-panel-send');
  const optionWrap = panel.querySelector('.wa-panel-options');
  const closeButton = panel.querySelector('.wa-panel-close');
  let selectedContactType = productName ? 'product' : 'general';
  const setMessage = (message, activeButton = null, contactType = selectedContactType) => {
    selectedContactType = contactType;
    messageBox.textContent = message;
    sendLink.href = 'https://wa.me/905302466903?text=' + encodeURIComponent(message);
    optionWrap.querySelectorAll('.wa-panel-option').forEach(btn => btn.classList.toggle('active', btn === activeButton));
  };
  setMessage(defaultMessage);
  const contactTypeMap = ['product', 'custom_production', 'corporate', 'prototype_part', 'nfc_qr'];
  options.forEach(([label, message], index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wa-panel-option';
    btn.textContent = label;
    btn.addEventListener('click', () => setMessage(message, btn, contactTypeMap[index] || 'general'));
    optionWrap.append(btn);
  });
  sendLink.addEventListener('click', () => {
    const payload = { method: 'quick_whatsapp_panel', contact_type: selectedContactType, page_location: canonicalUrl };
    if (productName) payload.item_name = productName;
    trackEvent('whatsapp_quick_contact', payload);
    trackEvent('generate_lead', payload);
  });

  const seenKey = 'bgstudio-wa-seen-v1';
  try { if (sessionStorage.getItem(seenKey)) floatingWhatsApp.classList.add('wa-seen'); } catch (_) {}
  floatingWhatsApp.title = 'WhatsApp ile hızlı iletişim';
  const positionWhatsAppPanel = () => {
    if (!panel.classList.contains('open')) return;
    const viewport = window.visualViewport;
    const viewportHeight = viewport?.height || window.innerHeight;
    const viewportOffsetTop = viewport?.offsetTop || 0;
    const rect = floatingWhatsApp.getBoundingClientRect();
    const triggerTop = rect.top - viewportOffsetTop;
    const bottom = Math.max(10, Math.round(viewportHeight - triggerTop + 8));
    panel.style.setProperty('--bg-wa-panel-bottom', `${bottom}px`);
  };

  const setPanel = (open) => {
    panel.toggleAttribute('hidden', !open);
    if ('inert' in panel) panel.inert = !open;
    else panel.toggleAttribute('inert', !open);
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    floatingWhatsApp.classList.toggle('is-open', open);
    floatingWhatsApp.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('wa-quick-open', open);
    if (open) {
      positionWhatsAppPanel();
      floatingWhatsApp.classList.add('wa-seen');
      try { sessionStorage.setItem(seenKey, '1'); } catch (_) {}
      trackEvent('whatsapp_panel_open', { page_location: canonicalUrl });
      requestAnimationFrame(() => {
        positionWhatsAppPanel();
        panel.scrollTo?.({ top: 0, behavior: 'auto' });
      });
    } else {
      panel.style.removeProperty('--bg-wa-panel-bottom');
    }
  };
  floatingWhatsApp.setAttribute('aria-haspopup', 'dialog');
  floatingWhatsApp.setAttribute('aria-expanded', 'false');

  // V3.1.89: Mobile Safari/Chrome tap hardening. Some fixed-layer stacks can
  // suppress or delay the synthetic click after touchend. Toggle on touchend
  // and ignore the follow-up click so one tap always equals one action.
  let lastTouchToggleAt = 0;
  const toggleWhatsAppPanel = () => {
    const opening = !panel.classList.contains('open');
    if (opening) {
      window.dispatchEvent(new CustomEvent('bgstudio:floating-panel-opening', { detail: { panel: 'whatsapp' } }));
    }
    setPanel(opening);
  };

  window.addEventListener('bgstudio:floating-panel-opening', event => {
    if (event.detail?.panel === 'whatsapp') return;
    if (panel.classList.contains('open')) setPanel(false);
  });

  window.addEventListener('resize', positionWhatsAppPanel, { passive: true });
  window.visualViewport?.addEventListener('resize', positionWhatsAppPanel, { passive: true });
  window.visualViewport?.addEventListener('scroll', positionWhatsAppPanel, { passive: true });
  floatingWhatsApp.addEventListener('touchend', event => {
    if (event.changedTouches && event.changedTouches.length > 1) return;
    lastTouchToggleAt = Date.now();
    event.preventDefault();
    event.stopPropagation();
    toggleWhatsAppPanel();
  }, { passive: false });
  floatingWhatsApp.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (Date.now() - lastTouchToggleAt < 700) return;
    toggleWhatsAppPanel();
  });
  closeButton.addEventListener('click', () => { setPanel(false); floatingWhatsApp.focus(); });
  document.addEventListener('click', event => {
    if (!panel.classList.contains('open')) return;
    if (panel.contains(event.target) || floatingWhatsApp.contains(event.target)) return;
    setPanel(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && panel.classList.contains('open')) {
      setPanel(false);
      floatingWhatsApp.focus();
    }
  });
}

// v2.4 — Playfair Display has an ornamental ampersand.
// Normalize any ampersand rendered with the display serif, not only h1/h2/h3.
const normalizeDisplayAmpersands = (root = document) => {
  const candidates = root?.matches?.('h1,h2,h3,h4,a,span,strong,p') ? [root] : [...(root?.querySelectorAll?.('h1,h2,h3,h4,a,span,strong,p') || [])];
  candidates.forEach((el) => {
    if (!el.textContent?.includes('&') || el.querySelector?.('.plain-amp')) return;
    const family = getComputedStyle(el).fontFamily || '';
    if (!family.toLowerCase().includes('playfair')) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) { const node = walker.currentNode; if (node.nodeValue?.includes('&')) nodes.push(node); }
    nodes.forEach((node) => {
      const parts = node.nodeValue.split('&'); const fragment = document.createDocumentFragment();
      parts.forEach((part, index) => {
        if (part) fragment.append(document.createTextNode(part));
        if (index < parts.length - 1) { const amp = document.createElement('span'); amp.className='plain-amp'; amp.textContent='&'; fragment.append(amp); }
      });
      node.replaceWith(fragment);
    });
  });
};
// V3.3.109: run after first paint; getComputedStyle here forced a layout during load.
requestAnimationFrame(() => normalizeDisplayAmpersands());
const displayAmpObserver = new MutationObserver((mutations) => mutations.forEach((m) => {
  if (m.type === 'characterData') normalizeDisplayAmpersands(m.target.parentElement);
  m.addedNodes?.forEach((node) => { if (node.nodeType === 1) normalizeDisplayAmpersands(node); });
}));
displayAmpObserver.observe(document.body,{subtree:true,childList:true,characterData:true});

// v2.8.2 — navigation self-heal: every page must expose the same Prototip & Parça Üretim tab.
(() => {
  const normalizePrototypeNav = () => {
    const nav = document.querySelector('.main-nav');
    if (!nav) return;
    const links = [...nav.querySelectorAll('a[href]')];
    let prototypeLink = links.find(a => (a.getAttribute('href') || '').includes('prototip-parca/'));
    const nfcLink = links.find(a => (a.getAttribute('href') || '').includes('nfc-qr/'));
    if (!prototypeLink && nfcLink) {
      prototypeLink = document.createElement('a');
      prototypeLink.href = (nfcLink.getAttribute('href') || '').replace('nfc-qr/', 'prototip-parca/');
      nfcLink.insertAdjacentElement('afterend', prototypeLink);
    }
    if (!prototypeLink) return;
    // v3.3.139 — açıklamalı menü satırına dokunma: düz yazı, açıklamayı ve oku siliyordu.
    if (!prototypeLink.querySelector('.nav-rich-copy')) prototypeLink.textContent = 'Prototip & Parça Üretim';

    // Active state is also repaired from the URL so static pages cannot drift visually.
    const path = window.location.pathname.replace(/index\.html$/, '');
    const routeMap = [
      ['/urunler/', 'urunler/'],
      ['/ozel-uretim/', 'ozel-uretim/'],
      ['/kurumsal/', 'kurumsal/'],
      ['/nfc-qr/', 'nfc-qr/'],
      ['/prototip-parca/', 'prototip-parca/'],
      ['/hakkimizda/', 'hakkimizda/'],
      ['/iletisim/', 'iletisim/']
    ];
    const matched = routeMap.find(([route]) => path.includes(route));
    if (matched) {
      nav.querySelectorAll('a[aria-current="page"],a.is-active').forEach(a => {
        a.removeAttribute('aria-current');
        a.classList.remove('is-active');
      });
      const active = [...nav.querySelectorAll('a[href]')].find(a => (a.getAttribute('href') || '').includes(matched[1]));
      if (active) {
        active.setAttribute('aria-current', 'page');
        active.classList.add('is-active');
      }
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', normalizePrototypeNav, { once:true });
  else normalizePrototypeNav();
})();


// V3.3.09: Spatial hero autoplay follows viewport visibility only.
// Hover/focus/dock interaction no longer freezes the countdown. Autoplay pauses
// only when the hero fully leaves the viewport or the browser tab is hidden.
(() => {
  const initSpatialHero = () => {
    const hero = document.querySelector('[data-spatial-hero]');
    if (!hero || hero.dataset.spatialReady === '1') return;
    const stage = hero.querySelector('[data-spatial-stage]');
    const slides = [...hero.querySelectorAll('[data-spatial-slide]')];
    const controls = [...hero.querySelectorAll('[data-spatial-control]')];
    const status = hero.querySelector('[data-spatial-status]');
    const counter = hero.querySelector('[data-spatial-counter]');
    const category = hero.querySelector('[data-spatial-category]');
    const name = hero.querySelector('[data-spatial-name]');
    const description = hero.querySelector('[data-spatial-description]');
    const price = hero.querySelector('[data-spatial-price]');
    const productLink = hero.querySelector('[data-spatial-link]');
    const productCopy = hero.querySelector('.home-spatial-product-copy');
    const prevButton = hero.querySelector('[data-spatial-prev]');
    const nextButton = hero.querySelector('[data-spatial-next]');
    const liveRegion = hero.querySelector('[data-spatial-live]');
    const dock = hero.querySelector('.home-spatial-dock');
    const progressEl = hero.querySelector('[data-spatial-progress]');
    if (!stage || !slides.length || !controls.length) return;

    hero.dataset.spatialReady = '1';
    const duration = 7200;
    let activeIndex = 0;
    let autoplayTimer = 0;
    let progressAnimation = null;
    let dockInteracting = false;
    let dockInteractTimer = 0;
    let dockScrollFrame = 0;
    let pageHidden = document.hidden;
    let heroVisible = (() => {
      const rect = hero.getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    })();
    let copyTimer = 0;
    let suppressClickUntil = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    const reduceMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    const count = Math.min(slides.length, controls.length);

    const updateCopy = control => {
      if (!control) return;
      if (copyTimer) window.clearTimeout(copyTimer);
      if (productCopy && !reduceMotion) productCopy.classList.add('is-switching');
      const apply = () => {
        const selectedName = control.dataset.spatialName || 'BG Studio 3D';
        if (category) category.textContent = control.dataset.spatialCategory || 'BG Studio 3D';
        if (name) name.textContent = selectedName;
        if (description) description.textContent = control.dataset.spatialDescription || '';
        if (price) price.textContent = control.dataset.spatialPrice || 'Teklif al';
        if (productLink) productLink.href = control.dataset.spatialHref || 'urunler/';
        if (liveRegion) liveRegion.textContent = `Seçili ürün: ${selectedName}`;
        productCopy?.classList.remove('is-switching');
      };
      if (reduceMotion) apply();
      else copyTimer = window.setTimeout(apply, 110);
    };

    const canAutoplay = () => !reduceMotion && !pageHidden && heroVisible && count > 1;

    const stopProgress = () => {
      if (progressAnimation) {
        try { progressAnimation.cancel(); } catch (_) {}
        progressAnimation = null;
      }
      if (progressEl) {
        progressEl.style.transition = 'none';
        progressEl.style.transform = 'scaleX(0)';
      }
      hero.classList.remove('is-spatial-running', 'is-spatial-paused');
    };

    const stopAutoplay = () => {
      if (autoplayTimer) window.clearTimeout(autoplayTimer);
      autoplayTimer = 0;
      stopProgress();
    };

    const startProgress = () => {
      if (!progressEl || !canAutoplay()) return;
      if (typeof progressEl.animate === 'function') {
        progressAnimation = progressEl.animate(
          [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
          { duration, easing: 'linear', fill: 'forwards' }
        );
        return;
      }
      // Fallback without a synchronous layout read.
      progressEl.style.transition = 'none';
      progressEl.style.transform = 'scaleX(0)';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (!canAutoplay()) return;
        progressEl.style.transition = `transform ${duration}ms linear`;
        progressEl.style.transform = 'scaleX(1)';
      }));
    };

    const syncAutoplay = () => {
      if (autoplayTimer) window.clearTimeout(autoplayTimer);
      autoplayTimer = 0;
      stopProgress();
      if (!canAutoplay()) return;
      startProgress();
      autoplayTimer = window.setTimeout(() => {
        autoplayTimer = 0;
        if (!canAutoplay()) return;
        setActive(activeIndex + 1, false, true);
        syncAutoplay();
      }, duration);
    };

    const setDockInteracting = value => {
      dockInteracting = Boolean(value);
      if (dockInteractTimer) window.clearTimeout(dockInteractTimer);
      if (!dockInteracting) return;
      dockInteractTimer = window.setTimeout(() => {
        dockInteracting = false;
      }, 160);
    };

    const centerActiveControl = index => {
      if (!dock || window.innerWidth > 760) return;
      const control = controls[index];
      if (!control) return;
      const run = () => {
        const dockRect = dock.getBoundingClientRect();
        const controlRect = control.getBoundingClientRect();
        const visibilityPad = 16;
        const fullyVisible = controlRect.left >= dockRect.left + visibilityPad && controlRect.right <= dockRect.right - visibilityPad;
        if (fullyVisible) return;
        const maxLeft = Math.max(0, dock.scrollWidth - dock.clientWidth);
        const targetLeft = Math.max(0, Math.min(maxLeft, control.offsetLeft - (dock.clientWidth - control.offsetWidth) / 2));
        if (Math.abs(targetLeft - dock.scrollLeft) < 2) return;
        if (typeof dock.scrollTo === 'function') {
          dock.scrollTo({ left: targetLeft, top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        } else {
          dock.scrollLeft = targetLeft;
        }
      };
      if (dockScrollFrame) cancelAnimationFrame(dockScrollFrame);
      dockScrollFrame = requestAnimationFrame(run);
    };

    if (dock) {
      dock.addEventListener('pointerdown', () => setDockInteracting(true), { passive: true });
      dock.addEventListener('touchstart', () => setDockInteracting(true), { passive: true });
      dock.addEventListener('scroll', () => {
        if (window.innerWidth > 760) return;
        setDockInteracting(true);
      }, { passive: true });
      ['pointerup', 'touchend', 'touchcancel'].forEach(eventName => {
        dock.addEventListener(eventName, () => setDockInteracting(false), { passive: true });
      });
    }

    const setActive = (nextIndex, userInitiated = false, fromAutoplay = false) => {
      if (!count) return;
      const normalized = ((Number(nextIndex) || 0) % count + count) % count;
      activeIndex = normalized;
      hero.dataset.spatialVariant = String(normalized % 3);
      slides.forEach((slide, index) => {
        const active = index === normalized;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (slide.matches('a,button,[tabindex]')) slide.tabIndex = active ? 0 : -1;
      });
      controls.forEach((control, index) => {
        const active = index === normalized;
        control.classList.toggle('is-active', active);
        control.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const label = `${String(normalized + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
      if (status) status.textContent = label;
      if (counter) counter.textContent = label;
      updateCopy(controls[normalized]);
      centerActiveControl(normalized);
      if (userInitiated && !fromAutoplay) syncAutoplay();
    };

    controls.forEach((control, index) => {
      control.addEventListener('click', () => setActive(index, true));
      control.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const next = ((index + delta) % count + count) % count;
        controls[next]?.focus({ preventScroll: true });
        setActive(next, true);
      });
    });

    prevButton?.addEventListener('click', () => setActive(activeIndex - 1, true));
    nextButton?.addEventListener('click', () => setActive(activeIndex + 1, true));

    document.addEventListener('visibilitychange', () => {
      pageHidden = document.hidden;
      syncAutoplay();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        const entry = entries[0];
        const nextVisible = Boolean(entry?.isIntersecting && entry.intersectionRatio > 0);
        if (nextVisible === heroVisible) return;
        heroVisible = nextVisible;
        syncAutoplay();
      }, { threshold: [0, 0.001] });
      observer.observe(hero);
    }

    window.addEventListener('resize', () => {
      if (window.innerWidth > 760) {
        dockInteracting = false;
        if (dockInteractTimer) window.clearTimeout(dockInteractTimer);
      }
      centerActiveControl(activeIndex);
    }, { passive: true });

    // V3.3.54: swipe/drag moved to the hero drag module at the end of this file.
    stage.addEventListener('click', event => {
      if (Date.now() >= suppressClickUntil) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);

    if (!reduceMotion && window.matchMedia?.('(hover:hover) and (pointer:fine)')?.matches) {
      let raf = 0;
      const updateTilt = event => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = stage.getBoundingClientRect();
          const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left)) / Math.max(1, rect.width) - .5;
          const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top)) / Math.max(1, rect.height) - .5;
          stage.style.setProperty('--spatial-ry', `${(x * 4.2).toFixed(2)}deg`);
          stage.style.setProperty('--spatial-rx', `${(-y * 3.4).toFixed(2)}deg`);
        });
      };
      stage.addEventListener('pointermove', updateTilt, { passive: true });
      stage.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        stage.style.setProperty('--spatial-ry', '0deg');
        stage.style.setProperty('--spatial-rx', '0deg');
      });
    }

    setActive(0);
    syncAutoplay();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initSpatialHero, { once: true });
  else initSpatialHero();
})();


// V3.2.00: page-based homepage product carousel.
// Arrows move by a full visible page, status reports PAGE / TOTAL PAGE,
// and an end spacer keeps the last page aligned without half cards.
(() => {
  const initHomeProductCarousel = () => {
    const track = document.querySelector('[data-product-carousel-track]');
    if (!track || track.dataset.carouselReady === '1') return;
    const cards = [...track.querySelectorAll('[data-product-carousel-card]')];
    const prev = document.querySelector('[data-product-carousel-prev]');
    const next = document.querySelector('[data-product-carousel-next]');
    const status = document.querySelector('[data-product-carousel-status]');
    if (!cards.length) return;

    track.dataset.carouselReady = '1';
    const reduceMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    let currentPage = 0;
    let raf = 0;

    const gapSize = () => {
      const styles = getComputedStyle(track);
      const raw = parseFloat(styles.columnGap || styles.gap || '0');
      return Number.isFinite(raw) ? raw : 0;
    };
    const cardsPerPage = () => {
      const raw = parseInt(getComputedStyle(track).getPropertyValue('--carousel-columns'), 10);
      return Number.isFinite(raw) && raw > 0 ? raw : 1;
    };
    const pageCount = () => Math.max(1, Math.ceil(cards.length / cardsPerPage()));
    const clampPage = page => Math.max(0, Math.min(pageCount() - 1, page));

    const syncEndSpacer = () => {
      const perPage = cardsPerPage();
      const remainder = cards.length % perPage;
      const missing = remainder === 0 ? 0 : perPage - remainder;
      const width = cards[0]?.getBoundingClientRect().width || 0;
      const spacer = missing > 0 ? missing * (width + gapSize()) : 0;
      track.style.setProperty('--carousel-end-spacer', `${Math.max(0, spacer)}px`);
    };

    const pageStartIndex = page => Math.min(cards.length - 1, clampPage(page) * cardsPerPage());
    const targetLeft = page => Math.max(0, cards[pageStartIndex(page)]?.offsetLeft || 0);

    const updateUi = page => {
      currentPage = clampPage(page);
      const totalPages = pageCount();
      if (status) status.textContent = `${String(currentPage + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
      const atStart = currentPage === 0;
      const atEnd = currentPage >= totalPages - 1;
      if (prev) {
        prev.disabled = atStart;
        prev.setAttribute('aria-disabled', atStart ? 'true' : 'false');
      }
      if (next) {
        next.disabled = atEnd;
        next.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
      }
      const start = pageStartIndex(currentPage);
      const end = start + cardsPerPage();
      cards.forEach((card, index) => card.classList.toggle('is-carousel-current', index >= start && index < end));
    };

    const nearestPage = () => {
      const perPage = cardsPerPage();
      const x = track.scrollLeft;
      let nearestCard = 0;
      let distance = Infinity;
      cards.forEach((card, index) => {
        const delta = Math.abs((card.offsetLeft || 0) - x);
        if (delta < distance) {
          distance = delta;
          nearestCard = index;
        }
      });
      return clampPage(Math.floor(nearestCard / perPage));
    };

    const paintFromScroll = () => {
      raf = 0;
      updateUi(nearestPage());
    };
    const schedulePaint = () => {
      if (raf) return;
      raf = requestAnimationFrame(paintFromScroll);
    };

    const goToPage = page => {
      syncEndSpacer();
      const normalized = clampPage(page);
      updateUi(normalized);
      const left = targetLeft(normalized);
      if (typeof track.scrollTo === 'function') {
        track.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        track.scrollLeft = left;
      }
      window.setTimeout(schedulePaint, reduceMotion ? 0 : 120);
      window.setTimeout(schedulePaint, reduceMotion ? 0 : 420);
    };

    prev?.addEventListener('click', event => {
      event.preventDefault();
      goToPage(currentPage - 1);
    });
    next?.addEventListener('click', event => {
      event.preventDefault();
      goToPage(currentPage + 1);
    });
    track.addEventListener('scroll', schedulePaint, { passive: true });
    track.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      goToPage(currentPage + (event.key === 'ArrowRight' ? 1 : -1));
    });

    // V3.3.48: masaüstünde fareyle tut-çek. Sürüklerken şerit imleci izler; bırakınca 50px'den fazla
    // çekildiyse sonraki/önceki sayfaya, değilse aynı sayfaya oturur. Dokunmatik kaydırma tarayıcıda kalır.
    let drag = null;
    let suppressClick = false;
    const endDrag = event => {
      if (!drag) return;
      const { moved, dx, startPage } = drag;
      drag = null;
      track.classList.remove('is-dragging');
      if (event?.pointerId != null && track.hasPointerCapture?.(event.pointerId)) track.releasePointerCapture(event.pointerId);
      if (!moved) return;
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
      const target = dx <= -50 ? startPage + 1 : dx >= 50 ? startPage - 1 : startPage;
      requestAnimationFrame(() => goToPage(target));
    };
    track.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      drag = { x: event.clientX, left: track.scrollLeft, startPage: currentPage, dx: 0, moved: false, id: event.pointerId };
    });
    track.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      drag.dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(drag.dx) > 5) {
        drag.moved = true;
        track.classList.add('is-dragging');
        track.setPointerCapture?.(event.pointerId);
      }
      if (drag.moved) {
        event.preventDefault();
        track.scrollLeft = drag.left - drag.dx;
      }
    });
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('lostpointercapture', endDrag);
    // Sürükleme sonrası bağlantı açılmasın; normal tıklama etkilenmez.
    track.addEventListener('click', event => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);
    track.addEventListener('dragstart', event => event.preventDefault());

    window.addEventListener('resize', () => {
      syncEndSpacer();
      currentPage = Math.min(currentPage, pageCount() - 1);
      goToPage(currentPage);
    }, { passive: true });

    syncEndSpacer();
    updateUi(0);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHomeProductCarousel, { once: true });
  else initHomeProductCarousel();
})();

// V3.2.00: 21st-inspired How It Works interaction.
// The active step follows scroll position and keyboard/pointer focus without
// changing the actual production content or requiring an animation framework.
(() => {
  const initHowItWorks = () => {
    const section = document.querySelector('[data-how-it-works]');
    if (!section || section.dataset.howReady === '1') return;
    const steps = [...section.querySelectorAll('[data-how-step]')];
    const progress = section.querySelector('[data-how-progress]');
    if (!steps.length) return;
    section.dataset.howReady = '1';

    const setActive = index => {
      const normalized = Math.max(0, Math.min(steps.length - 1, Number(index) || 0));
      steps.forEach((step, stepIndex) => {
        const active = stepIndex === normalized;
        step.classList.toggle('is-active', active);
        step.setAttribute('aria-current', active ? 'step' : 'false');
      });
      if (progress) {
        const pct = steps.length <= 1 ? 100 : (normalized / (steps.length - 1)) * 100;
        progress.style.height = `${Math.max(8, pct)}%`;
      }
    };

    let activeStep = 0;
    let scrollRaf = 0;
    let walkTimer = 0;

    const activateDirectly = index => {
      activeStep = Math.max(0, Math.min(steps.length - 1, index));
      if (walkTimer) {
        window.clearTimeout(walkTimer);
        walkTimer = 0;
      }
      setActive(activeStep);
    };

    steps.forEach((step, index) => {
      step.addEventListener('mouseenter', () => activateDirectly(index));
      step.addEventListener('focusin', () => activateDirectly(index));
    });

    const targetStepFromScroll = () => {
      // v3.3.71: sabitlenmiş (pinned) modda aktif adım bölüm ilerlemesinden gelir.
      if (section.classList.contains('is-story-pin')) {
        const r = section.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
        return Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999));
      }
      const triggerY = Math.max(150, window.innerHeight * 0.38);
      let target = 0;
      steps.forEach((step, index) => {
        const rect = step.getBoundingClientRect();
        if (rect.top <= triggerY) target = index;
      });
      return Math.max(0, Math.min(steps.length - 1, target));
    };

    const walkToStep = target => {
      const normalized = Math.max(0, Math.min(steps.length - 1, target));
      if (walkTimer) {
        window.clearTimeout(walkTimer);
        walkTimer = 0;
      }
      if (normalized === activeStep) {
        setActive(activeStep);
        return;
      }
      const direction = normalized > activeStep ? 1 : -1;
      const tick = () => {
        if (activeStep === normalized) return;
        activeStep += direction;
        setActive(activeStep);
        if (activeStep !== normalized) {
          walkTimer = window.setTimeout(tick, 105);
        }
      };
      tick();
    };

    const syncFromScroll = () => {
      scrollRaf = 0;
      walkToStep(targetStepFromScroll());
    };

    const scheduleScrollSync = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(syncFromScroll);
    };

    window.addEventListener('scroll', scheduleScrollSync, { passive: true });
    window.addEventListener('resize', scheduleScrollSync, { passive: true });

    setActive(0);
    activeStep = 0;
    scheduleScrollSync();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHowItWorks, { once: true });
  else initHowItWorks();
})();


// V3.2.04: final performance polish.
(() => {
  const initViewportMarquees = () => {
    const marquees = [...document.querySelectorAll('.home-client-marquee-v3199r1, .home-testimonial-marquee-v3199')];
    if (!marquees.length) return;
    const setPaused = (node, paused) => node.classList.toggle('is-viewport-paused', Boolean(paused));

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => setPaused(entry.target, !entry.isIntersecting));
      }, { rootMargin: '180px 0px', threshold: 0.01 });
      marquees.forEach(node => observer.observe(node));
    }

    const syncVisibility = () => {
      marquees.forEach(node => {
        if (document.hidden) {
          setPaused(node, true);
          return;
        }
        const rect = node.getBoundingClientRect();
        const nearViewport = rect.bottom >= -180 && rect.top <= window.innerHeight + 180;
        setPaused(node, !nearViewport);
      });
    };

    document.addEventListener('visibilitychange', syncVisibility);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initViewportMarquees, { once: true });
  else initViewportMarquees();
})();

/* v3.3.53 — Kart ikonları: boş kartlara başlığa göre çizgi ikon ekler.
   Dekoratif (aria-hidden), mutlak konumlu → yerleşim kaymaz. Görünüme girince çizilir. */
(() => {
  const P = {
    camera: '<path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/>',
    ruler: '<path d="M3.5 15.5 15.5 3.5l5 5-12 12z"/><path d="m7 12 2 2M10 9l1.5 1.5M13 6l2 2"/>',
    pen: '<path d="M4 20l1.2-4.6L15.6 5a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="m13.8 6.8 3.4 3.4M4 20h16"/>',
    cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
    layers: '<path d="m12 4 9 4.5-9 4.5-9-4.5z"/><path d="m3 12.5 9 4.5 9-4.5M3 16.5 12 21l9-4.5"/>',
    printer: '<path d="M4 4h16v16H4z"/><path d="M4 8h16M10 8v3h4V8"/><path d="m11 11 1 2 1-2"/><path d="M8.5 20v-3.5h7V20"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.5 5.5l-1.8 1.8M7.3 16.7l-1.8 1.8M18.5 18.5l-1.8-1.8M7.3 7.3 5.5 5.5"/><circle cx="12" cy="12" r="6.6"/>',
    nfc: '<path d="M7 7.5a6 6 0 0 1 0 9M10.2 5.2a9.5 9.5 0 0 1 0 13.6M13.4 3a13 13 0 0 1 0 18"/>',
    qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19h2M19 14v2"/>',
    box: '<path d="m12 3 8.5 4.2v9.6L12 21l-8.5-4.2V7.2z"/><path d="m3.5 7.2 8.5 4.3 8.5-4.3M12 11.5V21M7.8 5.1l8.5 4.3"/>',
    truck: '<path d="M3 6h11v10H3zM14 9.5h4l3 3.2V16h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    gift: '<path d="M4 9.5h16v3H4zM5.5 12.5h13V20h-13zM12 9.5V20"/><path d="M12 9.5C10.5 6 7 5.5 7.6 8c.3 1.2 2.4 1.5 4.4 1.5zM12 9.5c1.5-3.5 5-4 4.4-1.5-.3 1.2-2.4 1.5-4.4 1.5z"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>',
    palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.9-1 1.6-2-.4-1.1.3-2.2 1.5-2.2h1.6A3.8 3.8 0 0 0 20.5 12 8.5 8.5 0 0 0 12 3.5z"/><circle cx="8" cy="11" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
    stack: '<path d="M5 15h14v5H5zM7 10h10v5H7zM9 5h6v5H9z"/>',
    tag: '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.5"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    workshop: '<path d="M3 20h18M5 20V9l4 2.5V9l4 2.5V9l4 2.5V5h2v15"/>',
    building: '<path d="M5 20V4h9v16M14 9h5v11M3 20h18"/><path d="M8 7.5h3M8 11h3M8 14.5h3"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.3 2.5 2.5 5-5.3"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    bulb: '<path d="M9 17.5h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.8.6-1 1.4-1 3h-5c0-1.6-.2-2.4-1-3z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    menu: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6M9 11.5h6M9 15h4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    phone: '<path d="M7.5 3h9v18h-9z"/><path d="M11 18h2"/>',
    pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'
  };
  const RULES = [
    [/kurulum planı|kapsam|ihtiyaç/, 'menu'], [/deneme|petg/, 'check'], [/ okut /, 'qr'], [/ dokun /, 'phone'], [/kafe|kuaför|petshop|ofis|mimari maket|cephe/, 'building'], [/kütle|hazır ürün/, 'cube'], [/topoğrafya|sunum tabanı|peyzaj/, 'layers'], [/ aydın |ege bölgesi/, 'pin'], [/üretelim| pla /, 'printer'], [/gece lambası/, 'bulb'], [/inceleme/, 'compass'],
    [/ gönder/, 'chat'], [/değerlendir/, 'check'], [/netleştir/, 'compass'], [/ üret /, 'printer'],
    [/fotoğraf|görsel|örnek ürün/, 'camera'], [/ölçü|ebat|boyut/, 'ruler'], [/eskiz|çizim|tasarım|form/, 'pen'],
    [/stl|3mf|cad|model/, 'cube'], [/hazırlı|parametre|katman|dilimle/, 'layers'], [/prototip|parça|yedek|mekanik|teknik/, 'gear'],
    [/qr/, 'qr'], [/nfc|işletme sistem|dijital|bağlantı/, 'nfc'], [/menü/, 'menu'], [/yorum|feedback|değerlendirme/, 'star'],
    [/paket|teslim/, 'box'], [/kargo|gönderi|türkiye/, 'truck'], [/hediye|etkinlik|özel gün/, 'gift'], [/ev |ev&|ev ve|dekor|duvar|mekân/, 'home'],
    [/renk|kimlik|logo|marka/, 'palette'], [/seri|adet|toplu|ölçek/, 'stack'], [/kişisel|isim|kişiye/, 'tag'], [/yaklaşım|strateji|yön/, 'compass'],
    [/atölye|stüdyo/, 'workshop'], [/kurumsal|firma|şirket|promosyon/, 'building'], [/test|kontrol|kalite|garanti/, 'check'],
    [/fikir|nedir|neden|amaç/, 'bulb'], [/iletişim|whatsapp|mesaj|talep|teklif/, 'chat'], [/süre|hız|gün/, 'clock'],
    [/telefon|mobil/, 'phone'], [/kuşadası|konum|adres|yerel/, 'pin'], [/üretim|baskı|yazıcı|3d/, 'printer']
  ];
  const SELECTORS = [
    '.v3169-brand-panel>span', '.v3169-about-grid>article', '.v3169-process>article', '.cap-card', '.flow-card',
    '.metric', '.v3169-grid>article', '.v3169-card', '.service-card', '.feature-card', '.info-card', '.local-card', '.value-card'
  ].join(',');
  const pick = (text) => {
    const t = ' ' + String(text || '').toLocaleLowerCase('tr-TR') + ' ';
    for (const [re, key] of RULES) if (re.test(t)) return key;
    return 'spark';
  };
  const titleOf = (el) => (el.querySelector('h3,h4,strong,b,.cap-title') || el).textContent;
  const cards = [...document.querySelectorAll(SELECTORS)].filter((el) => !el.querySelector('.bg-card-icon, img, svg, video, picture'));
  if (!cards.length) return;
  cards.forEach((el) => {
    const key = pick(titleOf(el));
    const wrap = document.createElement('span');
    wrap.className = 'bg-card-icon';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.dataset.icon = key;
    wrap.innerHTML = `<svg viewBox="0 0 24 24" focusable="false">${P[key].replace(/<(path|circle)/g, '<$1 pathLength="1"')}</svg>`;
    el.classList.add('has-card-icon');
    el.prepend(wrap);
  });
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) { cards.forEach((el) => el.classList.add('icon-drawn')); return; }
  document.documentElement.classList.add('card-icons-anim');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('icon-drawn'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
  cards.forEach((el) => io.observe(el));
})();

/* v3.3.53 — Yukarı dön butonu: kaydırma ilerlemesi (--p, 0–1). */
(() => {
  const btns = [...document.querySelectorAll('.back-to-top')];
  if (!btns.length) return;
  let raf = 0;
  const update = () => {
    raf = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    btns.forEach((b) => b.style.setProperty('--p', p.toFixed(3)));
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
})();

/* v3.3.54 — Hero: parmağı/fareyi takip eden sürükleyerek ürün geçişi.
   Yatay hareket kilitlenir, dikey kaydırma tarayıcıda kalır (touch-action: pan-y). */
(() => {
  const hero = document.querySelector('[data-spatial-hero]');
  if (!hero) return;
  const zone = hero.querySelector('.home-hero-v3191-shell') || hero;
  const stage = hero.querySelector('[data-spatial-stage]');
  const prev = hero.querySelector('[data-spatial-prev]');
  const next = hero.querySelector('[data-spatial-next]');
  if (!stage || !prev || !next) return;
  let id = null, startX = 0, startY = 0, lastX = 0, lastT = 0, vx = 0, axis = null, suppress = 0;
  const ignored = (el) => el.closest('.home-spatial-dock-wrap, .hero-actions, button, input, select, textarea');
  const setDrag = (px) => stage.style.setProperty('--drag-x', `${px.toFixed(1)}px`);
  const reset = () => { id = null; axis = null; hero.classList.remove('is-dragging'); setDrag(0); };
  zone.addEventListener('pointerdown', (e) => {
    if ((e.pointerType === 'mouse' && e.button !== 0) || ignored(e.target)) return;
    id = e.pointerId; startX = lastX = e.clientX; startY = e.clientY; lastT = performance.now(); vx = 0; axis = null;
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (axis === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axis = Math.abs(dx) > Math.abs(dy) * 1.1 ? 'x' : 'y';
      if (axis === 'x') { hero.classList.add('is-dragging'); try { zone.setPointerCapture(id); } catch (_) {} }
    }
    if (axis !== 'x') return;
    const now = performance.now();
    vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    const limit = stage.clientWidth * 0.45;
    const eased = Math.sign(dx) * Math.min(limit, Math.abs(dx) * 0.7);
    setDrag(eased);
  });
  const finish = (e) => {
    if (e.pointerId !== id) return;
    if (axis === 'x') {
      const dx = e.clientX - startX;
      const flick = Math.abs(vx) > 0.45 && Math.abs(dx) > 24;
      if (Math.abs(dx) > Math.min(90, stage.clientWidth * 0.18) || flick) {
        (dx < 0 ? next : prev).click();
      }
      suppress = Date.now() + 380;
    }
    reset();
  };
  zone.addEventListener('pointerup', finish);
  zone.addEventListener('pointercancel', (e) => { if (e.pointerId === id) reset(); });
  zone.addEventListener('click', (e) => { if (Date.now() < suppress) { e.preventDefault(); e.stopPropagation(); } }, true);
  zone.addEventListener('dragstart', (e) => { if (e.target.closest('[data-spatial-stage]')) e.preventDefault(); });
})();

/* v3.3.63 — Üretim hikâyesi: aktif adıma göre sahne, "Üretim" adımında kaydırmayla baskı. */
(() => {
  const story = document.querySelector('[data-print-story]');
  const section = document.querySelector('[data-how-it-works]');
  if (!story || !section) return;
  const steps = [...section.querySelectorAll('[data-how-step]')];
  const label = section.querySelector('[data-print-story-label]');
  const caption = section.querySelector('[data-print-story-caption]');
  const TEXT = [
    ['01 · Fikir', 'Fikrin kâğıda dökülür.'],
    ['02 · Modelleme', 'Ölçülü, üretilebilir 3D model.'],
    ['03 · Test', 'Prototiple ölçü ve uyum kontrolü.'],
    ['04 · Üretim', 'Katman katman basılır.'],
    ['05 · Teslim', 'Paketlenir, Kuşadası’ndan yola çıkar.']
  ];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 860px)');
  // v3.3.71: geniş ve yeterince yüksek ekranlarda bölüm sabitlenir, adımlar kaydırmayla ilerler.
  const pinMq = window.matchMedia('(min-width: 861px) and (min-height: 640px)');
  const syncPin = () => section.classList.toggle('is-story-pin', pinMq.matches && !reduce);
  syncPin(); pinMq.addEventListener?.('change', syncPin);
  let stage = -1;
  const show = (i) => {
    i = Math.max(0, Math.min(4, i));
    if (i === stage) return;
    stage = i;
    story.dataset.stage = String(i);
    if (label) label.textContent = TEXT[i][0];
    if (caption) caption.textContent = TEXT[i][1];
  };
  const activeIndex = () => Math.max(0, steps.findIndex((s) => s.classList.contains('is-active')));
  // Masaüstü: mevcut adım mantığını izle
  new MutationObserver(() => { if (!mobile.matches) show(activeIndex()); })
    .observe(section, { subtree: true, attributes: true, attributeFilter: ['class'] });
  // "Üretim" adımında baskı yüksekliği kaydırmaya bağlı
  let raf = 0;
  const updatePrint = () => {
    raf = 0;
    const s3 = steps[3];
    if (mobile.matches) return;
    if (section.classList.contains('is-story-pin')) {
      const r = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      story.style.setProperty('--print', Math.min(1, Math.max(0.05, (p - 0.6) / 0.2)).toFixed(3));
      return;
    }
    if (!s3 || reduce) { story.style.setProperty('--print', '1'); return; }
    const r = s3.getBoundingClientRect();
    const trigger = window.innerHeight * 0.45;
    const p = Math.min(1, Math.max(0.05, (trigger - r.top) / Math.max(1, r.height)));
    story.style.setProperty('--print', p.toFixed(3));
  };
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(updatePrint); }, { passive: true });
  updatePrint();
  // Telefon: bölüm görünürken sahneleri sırayla oynat
  let timer = 0;
  const startAuto = () => {
    if (timer || reduce) return;
    timer = window.setInterval(() => {
      const next = (stage + 1) % 5;
      show(next);
      steps.forEach((s, i) => s.classList.toggle('is-active', i === next));
    }, 2600);
  };
  const stopAuto = () => { window.clearInterval(timer); timer = 0; };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      stopAuto(); // v3.3.65: telefonda da kaydırmaya bağlı (sahne yapışkan)
    }, { threshold: 0.35 }).observe(story);
  }
  // v3.3.66 — Telefon: yatay kart kaydırması sahneyi sürer; noktalarla gezinme.
  const track = section.querySelector('.home-process-timeline-v3200');
  if (track) {
    const dots = document.createElement('div');
    dots.className = 'ps-dots'; dots.setAttribute('role', 'group'); dots.setAttribute('aria-label', 'Üretim adımları');
    steps.forEach((s, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${i + 1}. adım`);
      b.addEventListener('click', () => s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }));
      dots.appendChild(b);
    });
    track.after(dots);
    const syncMobile = () => {
      if (!mobile.matches) return;
      const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
      let best = 0, dist = Infinity;
      steps.forEach((s, i) => { const r = s.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < dist) { dist = d; best = i; } });
      show(best);
      steps.forEach((s, i) => s.classList.toggle('is-current', i === best));
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', String(i === best)));
      story.style.setProperty('--print', best === 3 ? '1' : best > 3 ? '1' : '0.05');
    };
    let r2 = 0;
    track.addEventListener('scroll', () => { if (!r2) r2 = requestAnimationFrame(() => { r2 = 0; syncMobile(); }); }, { passive: true });
    mobile.addEventListener?.('change', syncMobile);
    syncMobile();
  }
  show(activeIndex());
})();

/* v3.3.63 — Rakamlar: tüm sayaçlar aynı anda başlar, 1.5 sn'de birlikte hedefe ulaşır (easeOutCubic). */
(() => {
  const section = document.querySelector('.home-stats-v3198');
  if (!section) return;
  const cards = [...section.querySelectorAll('.home-stat-card-v3198')];
  const nums = cards.map((c) => c.querySelector(':scope > strong')).filter(Boolean);
  if (!nums.length) return;
  const targets = nums.map((n) => { const m = n.textContent.match(/\d+/); return m ? Number(m[0]) : 0; });
  const suffix = nums.map((n) => n.textContent.replace(/^\s*\d+/, ''));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  const set = (p) => {
    nums.forEach((n, i) => { n.textContent = String(Math.round(targets[i] * p)) + (p >= 1 ? suffix[i] : ''); });
    cards.forEach((c) => c.style.setProperty('--count', p.toFixed(3)));
  };
  set(0);
  section.classList.add('is-counting-ready');
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    const start = performance.now(), dur = 1500;
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      set(ease(t));
      if (t < 1) requestAnimationFrame(tick); else set(1);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });
  io.observe(section.querySelector('.home-stat-card-v3198')?.parentElement || section);
})();

/* Drone harita (kaydırmaya bağlı): kart ekranda sabit kalır, kaydırdıkça Türkiye → Ege → Kuşadası iner, geri kaydırınca geri oynar.
   v3.3.209: harita her karede yeniden çizilmez (Safari'de takılıyordu). Yedi yakınlık bir kez resme çizilir; kaydırırken yalnız bu
   katmanlar büyür (transform + opacity). Şehir adları HTML'dir, hep aynı boyda durur. Katmanlar hazır olana kadar SVG gösterilir. */
(() => {
  const svg = document.querySelector('[data-drone-map]');
  if (!svg) return;
  const section = svg.closest('.home-gplace-v3350'), card = svg.closest('.gplace-map-v3350');
  let views;
  try { views = JSON.parse(svg.dataset.views); } catch (_) { return; }
  if (!section || !card) return;
  const KUS = [3026, 7199], KM_PER_UNIT = 0.085;      // Kuşadası (harita birimi); ölçek İzmir–Bodrum ≈ 165 km'den
  const steps = card.querySelector('[data-drone-steps]'), bar = card.querySelector('[data-drone-progress]'), scaleEl = card.querySelector('[data-drone-scale]');
  const beacon = card.querySelector('[data-drone-beacon]'), pins = card.querySelectorAll('.gplace-pin-v3350,.gplace-place-v3350');
  let W = svg.clientWidth, H = svg.clientHeight, cam = [], raf = 0, cur = null, son = 0, lastKm = -1, lastLvl = 0, staticMode = false;

  // Görünüm kutunun oranına getirilir (SVG'deki "slice" ile aynı)
  const kutu = v => { const s = Math.max(W / v[2], H / v[3]), w = W / s, h = H / s; return { x: v[0] + (v[2] - w) / 2, y: v[1] + (v[3] - h) / 2, w, h }; };
  // İki görünüm arası: genişlik üstel küçülür, hedef yerinden oynamaz; her görünüm bir öncekinin içindedir
  const ara = (a, b, t) => { const w = Math.exp(Math.log(a.w) + (Math.log(b.w) - Math.log(a.w)) * t), u = (w - b.w) / (a.w - b.w); return { x: b.x + (a.x - b.x) * u, y: b.y + (a.y - b.y) * u, w, h: w * H / W }; };
  const olc = () => {
    W = svg.clientWidth; H = svg.clientHeight; if (!W || !H) return;
    cam = [kutu(views.tr), kutu(views.ege), kutu(views.kus)]; const c = cam[2];
    pins.forEach(p => { p.style.setProperty('left', `${(KUS[0] - c.x) / c.w * W}px`, 'important'); p.style.setProperty('top', `${(KUS[1] - c.y) / c.h * H + (p.matches('.gplace-place-v3350') ? 18 : 0)}px`, 'important'); });
  };
  olc();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { if ('ResizeObserver' in window) new ResizeObserver(olc).observe(svg); return; }

  // ---------- katmanlar ----------
  const zemin = document.createElement('div'); zemin.className = 'gmap-kat'; zemin.setAttribute('aria-hidden', 'true'); svg.after(zemin);
  const adlar = [...svg.querySelectorAll('text')].map(t => {
    const n = t.previousElementSibling, nokta = n?.tagName === 'circle' ? n : null, e = document.createElement('span');
    e.className = `gmap-ad ${t.getAttribute('class').replace('m-lab', '').trim()} ${nokta ? 'is-nokta' : ''} ${/Pamucak|Güzelçamlı/.test(t.textContent) ? 'is-sol' : ''} ${t.textContent === 'Güzelçamlı' ? 'is-guney' : t.textContent === 'Pamucak' ? 'is-kuzey' : ''}`; e.dataset.lvl = t.dataset.lvl; e.append(document.createElement('b')); e.firstChild.textContent = t.textContent;
    return { e, x: +(nokta || t).getAttribute(nokta ? 'cx' : 'x'), y: nokta ? +nokta.getAttribute('cy') : +t.getAttribute('y') - t.getAttribute('font-size') * 0.34 };
  });
  const yollar = [...svg.querySelectorAll('path')].map(p => ({ p2: new Path2D(p.getAttribute('d')), el: p, yol: p.classList.contains('m-road') }));
  let kat = [], hazir = false, no = 0, yakin = false, olcu = '', adLvl = '', eskiLvl = '', gecis = 0;
  const ciz = (k, i) => {
    const dpr = Math.min(2, devicePixelRatio || 1), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    const o = c.width / k.w; g.fillStyle = getComputedStyle(svg.querySelector('.m-sea')).fill; g.fillRect(0, 0, c.width, c.height); g.setTransform(o, 0, 0, o, -k.x * o, -k.y * o); g.lineJoin = g.lineCap = 'round';
    for (const y of yollar) { if (y.yol && i < 5) continue; const s = getComputedStyle(y.el); if (s.fill !== 'none') { g.fillStyle = s.fill; g.fill(y.p2); } g.strokeStyle = s.stroke; g.lineWidth = parseFloat(s.strokeWidth) * dpr / o; g.stroke(y.p2); }
    return c;
  };
  const bosta = self.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 400 }) : f => setTimeout(f, 30);
  const hazirla = () => {                                  // her boşlukta bir katman çizilir; kaydırmayı bekletmez
    if (!yakin || staticMode || !W || olcu === `${W}x${H}`) return;
    olcu = `${W}x${H}`; const bu = ++no, l = [0, 1 / 3, 2 / 3].map(t => ara(cam[0], cam[1], t)).concat([0, 1 / 3, 2 / 3, 1].map(t => ara(cam[1], cam[2], t))), yeni = [];
    const sirada = () => {
      if (bu !== no) return;
      yeni.push({ ...l[yeni.length], c: ciz(l[yeni.length], yeni.length) });
      if (yeni.length < l.length) return bosta(sirada);
      kat = yeni; zemin.replaceChildren(...kat.map(k => k.c), ...adlar.map(a => a.e)); hazir = true; card.classList.add('is-kat'); lastLvl = 0; req();
    };
    bosta(sirada);
  };
  const goster = v => {
    if (!hazir) { svg.setAttribute('viewBox', [v.x, v.y, v.w, v.h].map(n => n.toFixed(2)).join(' ')); return; }
    let i = 0; while (i < kat.length - 1 && v.w <= kat[i + 1].w * 1.0005) i++;
    const f = i ? Math.min(1, (kat[i].w - v.w) / (kat[i].w * 0.18)) : 1;     // yeni katman bir öncekinin üstünde açılır
    kat.forEach((k, j) => {
      const acik = j === i || (j === i - 1 && f < 1); k.c.style.visibility = acik ? 'visible' : 'hidden'; if (!acik) return;
      const s = k.w / v.w; k.c.style.transform = `translate(${((k.x - v.x) / v.w * W).toFixed(2)}px,${((k.y - v.y) / v.h * H).toFixed(2)}px) scale(${s.toFixed(4)})`; k.c.style.opacity = j === i && (i < kat.length - 1 || f < 1) ? f.toFixed(3) : '1';
    });
    const simdi = performance.now(), z = zemin.dataset.level; if (z !== adLvl) { eskiLvl = adLvl; adLvl = z; gecis = simdi + 260; }   // yalnız görünen (ve solmakta olan) adlar taşınır
    for (const a of adlar) if (a.e.dataset.lvl === z || (a.e.dataset.lvl === eskiLvl && simdi < gecis)) a.e.style.transform = `translate(${((a.x - v.x) / v.w * W).toFixed(1)}px,${((a.y - v.y) / v.h * H).toFixed(1)}px)`;
  };

  // ---------- kartın ekranda sabitlenmesi ----------
  /* Kart ekrana sığmıyorsa harita kısalır; 190px altına inecekse bölüm sabitlenmez ve son görünüm (Kuşadası) durur.
     Ölçü 100svh'den alınır (adres çubuğu açılıp kapanınca değişmez). Telefonda kart başlığın 12px altında kilitlenir. */
  const stickyEl = section.querySelector('.gplace-card-v3350'), phoneMq = matchMedia('(max-width:760px)'), svhProbe = document.createElement('div');
  svhProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.append(svhProbe);
  let lastTop = '', fitKey = '', fitRaf = 0;
  const fitCard = () => {
    const svh = svhProbe.offsetHeight, key = `${innerWidth}x${svh}x${lastTop}`; if (key === fitKey) return;
    fitKey = key; staticMode = false; section.classList.add('is-drone-scroll'); stickyEl.style.removeProperty('--gplace-map-max');
    const avail = svh - (parseFloat(getComputedStyle(stickyEl).top) || 0) - 8, over = stickyEl.offsetHeight - avail;
    if (over > 0) {
      const target = Math.floor(card.offsetHeight - over); if (target >= 190) stickyEl.style.setProperty('--gplace-map-max', `${target}px`);
      if (target < 190 || stickyEl.offsetHeight > avail) { stickyEl.style.removeProperty('--gplace-map-max'); staticMode = true; section.classList.remove('is-drone-scroll'); }
    }
    olc(); hazirla(); req();
  };
  const reqFit = () => { if (!fitRaf) fitRaf = requestAnimationFrame(() => { fitRaf = 0; fitCard(); }); };
  const placeSticky = () => {
    const top = phoneMq.matches ? `${Math.round(Math.max(0, document.querySelector('.site-header')?.getBoundingClientRect().bottom || 0) + 12)}px` : '';
    if (top !== lastTop) { lastTop = top; stickyEl.style.setProperty('top', top, top ? 'important' : ''); reqFit(); }
  };

  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), seg = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));
  const render = simdi => {
    raf = 0; placeSticky(); if (!cam.length) return;
    const r = section.getBoundingClientRect(), hedef = staticMode ? 1 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    // Fare tekerleğinin basamakları yumuşatılır; parmakla kaydırmada gecikme hissedilmeyecek kadar kısa
    const dt = Math.min(64, simdi - son || 16); son = simdi; if (cur === null || staticMode) cur = hedef;
    cur += (hedef - cur) * (1 - Math.exp(-dt / (phoneMq.matches ? 38 : 90))); if (Math.abs(hedef - cur) < 0.0006) cur = hedef;
    const p = cur, v = p < 0.5 ? ara(cam[0], cam[1], ease(seg(p, 0.1, 0.46))) : ara(cam[1], cam[2], ease(seg(p, 0.54, 0.88)));
    const lvl = (v.w > 8800 ? 1 : v.w > 950 ? 2 : 3) + (p >= 0.9 ? 1 : 0);
    if (lvl !== lastLvl) { lastLvl = lvl; const d = String(Math.min(3, lvl)); svg.dataset.level = zemin.dataset.level = d; if (steps) steps.dataset.level = d; card.classList.toggle('is-flying', p < 0.9); }
    goster(v);
    if (bar) bar.style.transform = `scaleX(${p.toFixed(3)})`;
    if (beacon) beacon.style.transform = `translate(${((KUS[0] - v.x) / v.w * W).toFixed(1)}px,${((KUS[1] - v.y) / v.h * H).toFixed(1)}px)`;
    const km = v.w * KM_PER_UNIT, k = km > 200 ? Math.round(km / 100) * 100 : km > 20 ? Math.round(km / 5) * 5 : Math.round(km); if (scaleEl && k !== lastKm) { lastKm = k; scaleEl.textContent = `≈ ${k.toLocaleString('tr-TR')} km`; }
    if (cur !== hedef) req();
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(render); };
  const kaydir = () => { if (yakin) req(); };
  section.classList.add('is-drone-scroll');
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { yakin = es[0].isIntersecting; if (yakin) { hazirla(); req(); } }, { rootMargin: '1400px 0px' }).observe(section); else yakin = true;
  if ('ResizeObserver' in window) new ResizeObserver(() => { olc(); hazirla(); req(); }).observe(svg);
  addEventListener('scroll', kaydir, { passive: true }); addEventListener('resize', () => { reqFit(); kaydir(); }, { passive: true });
  req(); reqFit();
})();

/* v3.3.90 — Üretim hattı ("Nasıl ilerliyoruz"): masaüstünde bölüm sabitlenir ve kaydırma
   adımları ilerletir; telefonda adım kartları yana kaydırılır, sahne ve hat aktif karta uyar. */
(() => {
  const sec = document.querySelector('[data-pline]');
  if (!sec) return;
  const stage = sec.querySelector('.pline-stage');
  const btns = [...sec.querySelectorAll('[data-pline-go]')];
  const panels = [...sec.querySelectorAll('[data-pline-panel]')];
  const strip = sec.querySelector('[data-pline-panels]');
  const fill = sec.querySelector('[data-pline-fill]');
  const hud = sec.querySelector('[data-pline-hud]');
  const N = panels.length || 5;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pinMq = window.matchMedia('(min-width: 861px) and (min-height: 640px)');
  const stripMq = window.matchMedia('(max-width: 760px)');
  let cur = -1;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    stage.dataset.step = String(i);
    panels.forEach((p, k) => p.classList.toggle('is-active', k === i));
    btns.forEach((b, k) => {
      b.classList.toggle('is-done', k < i);
      b.classList.toggle('is-active', k === i);
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (hud) hud.textContent = `0${i + 1} / 0${N}`;
  };
  const isLive = () => pinMq.matches && !reduce;
  /* v3.3.93 — telefon/tablet: hat + sahne + aktif adım başlığın altında kilitlenir,
     aşağı kaydırdıkça adımlar sırayla ilerler, yukarı çıkarken geri döner */
  const mliveMq = window.matchMedia('(max-width: 860px)');
  const sticky = sec.querySelector('.pline-sticky');
  const spacer = sec.querySelector('.pline-spacer');
  const isMLive = () => !isLive() && mliveMq.matches && !reduce && !!sticky && !!spacer;
  let stickTop = 0;
  const setFill = (f) => { if (fill) fill.style.transform = `scaleX(${Math.min(1, Math.max(0, f)).toFixed(3)})`; };
  const headerTop = () => {
    const h = document.querySelector('.site-header');
    const b = h ? Math.max(0, h.getBoundingClientRect().bottom) : 0;
    const next = Math.round(b + (isMLive() ? 8 : 16));
    if (next === stickTop && sec.style.getPropertyValue('--pline-top')) return;
    stickTop = next;
    sec.style.setProperty('--pline-top', `${stickTop}px`);
  };
  const mProgress = () => {
    const sp = spacer.getBoundingClientRect();
    const naturalTop = sp.top - sticky.offsetHeight;
    return Math.min(1, Math.max(0, (stickTop - naturalTop) / Math.max(1, sp.height)));
  };
  let raf = 0;
  const onScroll = () => {
    raf = 0;
    if (isMLive()) {
      headerTop();
      const p = mProgress();
      set(Math.min(N - 1, Math.floor(p * N)));
      setFill(p);
      return;
    }
    if (!isLive()) return;
    headerTop();
    const r = sec.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight);
    const p = Math.min(1, Math.max(0, -r.top / total));
    set(Math.min(N - 1, Math.floor(p * N)));
    setFill(p);
  };
  const req = () => { if (!raf) raf = requestAnimationFrame(onScroll); };
  const onStrip = () => {
    if (!sec.classList.contains('is-strip') || !strip) return;
    const w = panels[1] ? panels[1].offsetLeft - panels[0].offsetLeft : strip.clientWidth;
    const i = Math.min(N - 1, Math.max(0, Math.round(strip.scrollLeft / Math.max(1, w))));
    set(i);
    setFill(i / (N - 1));
  };
  const apply = () => {
    sec.classList.toggle('is-live', isLive());
    sec.classList.toggle('is-mlive', isMLive());
    sec.classList.toggle('is-strip', stripMq.matches && !isMLive());
    headerTop();
    if (isLive() || isMLive()) onScroll(); else { if (cur < 0) set(0); setFill(cur / (N - 1)); onStrip(); }
  };
  btns.forEach((b) => b.addEventListener('click', () => {
    const i = Number(b.dataset.plineGo) || 0;
    if (isMLive()) {
      const sp = spacer.getBoundingClientRect();
      const p = (i + 0.5) / N;
      const target = window.scrollY + sp.top - (stickTop + sticky.offsetHeight - p * sp.height);
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else if (isLive()) {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      const total = sec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + total * ((i + 0.5) / N), behavior: reduce ? 'auto' : 'smooth' });
    } else if (sec.classList.contains('is-strip') && strip) {
      strip.scrollTo({ left: panels[i].offsetLeft - panels[0].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
      set(i); setFill(i / (N - 1));
    } else { set(i); setFill(i / (N - 1)); }
  }));
  strip?.addEventListener('scroll', () => requestAnimationFrame(onStrip), { passive: true });
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', apply, { passive: true });
  pinMq.addEventListener?.('change', apply);
  stripMq.addEventListener?.('change', apply);
  mliveMq.addEventListener?.('change', apply);
  apply();
})();

/* v3.3.94 — Sipariş süreci: görünür olunca hat çizilir, adımlar sırayla belirir */
(() => {
  const el = document.querySelector('[data-order-steps]');
  if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
  el.classList.add('is-anim');
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.25 });
  io.observe(el);
})();

/* V3.3.108: endless animations pause while their block is off-screen (no work for what nobody sees). */
(() => {
  if (!('IntersectionObserver' in window)) return;
  const SEL = [
    '.home-bento-primary-v3196', '.home-bento-digital-v3196', '.home-bento-local-v3196',
    '.gplace-map-v3350', '.home-testimonial-marquee-track-v3199', '.home-client-marquee-track-v3199r1',
    '.pline-stage', '.print-story-v3363', '.stl-drop-icon', '.model3d-btn-icon'
  ].join(',');
  const els = document.querySelectorAll(SEL);
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('is-anim-paused', !e.isIntersecting));
  }, { rootMargin: '120px 0px' });
  els.forEach((el) => io.observe(el));
})();

/* v3.3.112 — Ürünler sayfası kaydırma davranışı (IKEA / Allbirds örneği):
   - Kategori şeridi menünün altına sabitlenince masaüstü ve tablette iki satırdan tek satıra iner.
   - Şerit sabitken aşağı kaydırılınca duyuru şeridi ve menü yukarı çekilir, şerit ekranın en üstüne oturur;
     yukarı kaydırılınca menü hemen geri gelir. Sayfanın başında her şey olduğu gibidir.
   Yalnızca transform ile hareket eder; menü açıkken ya da odak menüdeyken gizlenmez. */
(() => {
  const row = document.querySelector('.catalog-category-row');
  const header = document.querySelector('.site-header');
  if (!row) return;
  const wide = window.matchMedia('(min-width:681px)');
  const mark = document.createElement('div');
  mark.setAttribute('aria-hidden', 'true');
  mark.style.cssText = 'height:0;margin:0;padding:0';
  row.before(mark);
  let raf = 0, holdUntil = 0, stuck = false, oneLine = false, tucked = false, baseGap = 34, lastY = scrollY, travel = 0;
  if (header) document.documentElement.classList.add('catalog-smart-header');
  const setOneLine = (on) => {
    if (on === oneLine) return;
    if (on) {
      baseGap = parseFloat(getComputedStyle(row).marginBottom) || 34;
      const full = row.offsetHeight;
      row.classList.add('is-stuck');
      row.style.marginBottom = `${baseGap + Math.max(0, full - row.offsetHeight)}px`;
    } else {
      row.classList.remove('is-stuck');
      row.style.marginBottom = '';
    }
    oneLine = on;
    if (typeof updateArrows === 'function') requestAnimationFrame(updateArrows);
  };
  const headerBusy = () => header && (document.body.classList.contains('nav-open') || header.contains(document.activeElement) || header.querySelector('[aria-expanded="true"]'));
  const setTucked = (on) => {
    if (!header || on === tucked) return;
    tucked = on;
    header.classList.toggle('is-tucked', on);
    row.classList.toggle('is-header-tucked', on);
    if (on) row.style.setProperty('--tuck', `${header.offsetHeight}px`);
  };
  const check = () => {
    raf = 0;
    const y = scrollY, dy = y - lastY; lastY = y;
    const top = parseFloat(getComputedStyle(row).top) || 0;
    stuck = mark.getBoundingClientRect().top < top - 1;
    setOneLine(stuck && wide.matches);
    if (performance.now() < holdUntil) { travel = 0; return; }
    if (!stuck || headerBusy()) { travel = 0; setTucked(false); return; }
    // Yön değişince sayaç sıfırlanır; küçük titreşimler menüyü oynatmaz.
    travel = (Math.sign(dy) === Math.sign(travel)) ? travel + dy : dy;
    if (travel > 24) setTucked(true);
    else if (travel < -12) setTucked(false);
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { setOneLine(false); setTucked(false); queue(); });
  if (header) header.addEventListener('focusin', () => setTucked(false));

  // v3.3.112 — Tek satırdayken gizli kalan kategorilere fareyle ulaşmak için ‹ › okları (IKEA / Apple örneği).
  const finePointer = window.matchMedia('(hover:hover) and (pointer:fine)');
  const makeArrow = (dir) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `cat-scroll-btn is-${dir}`;
    b.tabIndex = -1; // klavyede kategoriler zaten sırayla odaklanır; ok yalnızca fare kolaylığı
    b.setAttribute('aria-hidden', 'true');
    b.innerHTML = dir === 'prev'
      ? '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>'
      : '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';
    b.addEventListener('click', () => row.scrollBy({ left: (dir === 'prev' ? -1 : 1) * Math.round(row.clientWidth * 0.7), behavior: 'smooth' }));
    return b;
  };
  const prevBtn = makeArrow('prev'), nextBtn = makeArrow('next');
  row.prepend(prevBtn); row.append(nextBtn);
  const updateArrows = () => {
    const on = oneLine && finePointer.matches;
    const max = row.scrollWidth - row.clientWidth;
    row.classList.toggle('can-prev', on && row.scrollLeft > 2);
    row.classList.toggle('can-next', on && row.scrollLeft < max - 2);
  };
  row.addEventListener('scroll', updateArrows, { passive: true });
  addEventListener('scroll', updateArrows, { passive: true });
  addEventListener('resize', updateArrows);
  // İmleç şeridin üstündeyken tekerlek şeridi yana kaydırır; şeridin ucuna gelince sayfa kaymaya devam eder.
  row.addEventListener('wheel', (e) => {
    if (!oneLine || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const max = row.scrollWidth - row.clientWidth;
    if (max <= 0) return;
    if ((e.deltaY > 0 && row.scrollLeft >= max - 1) || (e.deltaY < 0 && row.scrollLeft <= 1)) return;
    e.preventDefault();
    row.scrollLeft += e.deltaY;
  }, { passive: false });
  // Seçilen kategori şeridin görünen alanına gelir.
  // Liste içindeyken kategori değişirse sonuçların başına dönülür (aksi hâlde az sonuçlu kategoride boş alt kısımda kalınıyordu).
  const grid = document.querySelector('.catalog-grid');
  row.addEventListener('click', (e) => {
    if (!e.target.closest('[data-filter]') || !stuck || !grid) return;
    requestAnimationFrame(() => {
      const target = grid.getBoundingClientRect().top + scrollY - row.offsetHeight - 16;
      if (target < scrollY) {
        holdUntil = performance.now() + 900;
        setTucked(true);
        scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    });
  });
  row.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-filter]');
    if (!chip || row.scrollWidth <= row.clientWidth) return;
    const pad = 56, r = chip.getBoundingClientRect(), rr = row.getBoundingClientRect();
    if (r.left < rr.left + pad) row.scrollBy({ left: r.left - rr.left - pad, behavior: 'smooth' });
    else if (r.right > rr.right - pad) row.scrollBy({ left: r.right - rr.right + pad, behavior: 'smooth' });
  });
  queue();
  requestAnimationFrame(updateArrows);
})();
/* v3.3.187 — Yüzen düğmeler: asistan ve WhatsApp bir çifttir, hep yerinde durur. Yalnızca altlarındaki bir tuşun
   büyük bölümünü kapatırlarsa ikisi birlikte kenara çekilir.
   Yukarı oku çağrılınca gelir: ziyaretçi yukarı kaydırınca ya da footer görününce. Aşağı inerken gizlenir.
   Menü sayfayı kilitlerken oluşan sahte kaydırma sayılmaz. */
(() => {
  // iOS Safari :active durumunu ancak sayfada bir dokunma dinleyicisi varsa uygular.
  document.addEventListener('touchstart', () => {}, { passive: true });
  const rail = document.querySelector('.floating-actions');
  if (!rail || typeof document.elementsFromPoint !== 'function') return;
  const CONTROL = 'a[href],button,summary,input,select,textarea,label,[role="button"],.fbrand-switch';
  const NOKTA = [.08, .5, .92], KAPANAN = .4;
  const topBtn = rail.querySelector('.back-to-top'), cift = [...rail.children].filter(fab => fab !== topBtn);
  let touched = false, asked = false, footerSeen = false, lastY = window.scrollY, travel = 0, timer = 0;
  const busy = () => document.body.matches('.bg-assistant-open,.wa-quick-open,.nav-open');
  const covers = fab => {
    // Yer, düğme kenara çekilmişken de aynı ölçülsün diye rayın konumundan hesaplanır.
    const r = rail.getBoundingClientRect();
    const L = r.left + fab.offsetLeft, T = r.top + fab.offsetTop, W = fab.offsetWidth, H = fab.offsetHeight;
    if (!W || !H) return false;
    const seen = new Set();
    for (const nx of NOKTA) for (const ny of NOKTA) {
      const under = document.elementsFromPoint(L + W * nx, T + H * ny).find(el => !rail.contains(el));
      const control = under && under.closest(CONTROL);
      if (!control || seen.has(control)) continue;
      seen.add(control);
      const q = control.getBoundingClientRect();
      const w = Math.min(q.right, L + W) - Math.max(q.left, L), h = Math.min(q.bottom, T + H) - Math.max(q.top, T);
      if (w > 0 && h > 0 && w * h > q.width * q.height * KAPANAN) return true;
    }
    return false;
  };
  const placeTop = () => { if (topBtn) topBtn.classList.toggle('is-yielding', !(asked || footerSeen)); };
  const settle = () => {
    timer = 0;
    const kenara = !busy() && cift.some(covers);
    cift.forEach(fab => fab.classList.toggle('is-yielding', kenara));
  };
  const later = wait => { clearTimeout(timer); timer = setTimeout(settle, wait); };
  placeTop();
  const footer = document.querySelector('footer.footer');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => { footerSeen = es[es.length - 1].isIntersecting; placeTop(); }, { rootMargin: '0px 0px -120px 0px' }).observe(footer);
  }
  // Yenilemede tarayıcı konumu geri yüklerken sayfa oynar: ziyaretçi dokunmadan yukarı kaydırma sayılmaz.
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(ad => window.addEventListener(ad, () => { touched = true; }, { once: true, passive: true }));
  window.addEventListener('scroll', () => {
    if (document.body.style.position === 'fixed') return;
    const y = window.scrollY, dy = touched ? y - lastY : 0;
    lastY = y;
    travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
    const next = travel < -24 ? true : travel > 40 ? false : asked;
    if (next !== asked) { asked = next; placeTop(); }
    later(130);
  }, { passive: true });
  window.addEventListener('resize', () => later(160), { passive: true });
  // Yavaş telefonda ray yerine oturmadan ölçülmesin: hareket bitince bir kez daha bakılır.
  rail.addEventListener('transitionend', event => { if (event.target === rail) later(80); });
  document.addEventListener('click', () => later(360));
  window.addEventListener('load', () => later(300));
  later(600);
})();

/* v3.3.190 — Soru listeleri: yeni satır açılınca açık olan kapanır. Dokunulan başlık ekranda yerinden oynamaz. */
document.addEventListener('click', event => {
  const row = event.target.closest('summary')?.parentElement;
  if (row?.closest('[data-oz]')) return; // paket özellikleri: gruplar birlikte açık kalabilir
  if (!row || row.tagName !== 'DETAILS' || row.open || event.defaultPrevented) return;
  const others = [...row.parentElement.children].filter(el => el !== row && el.tagName === 'DETAILS' && el.open);
  if (!others.length) return;
  const before = row.getBoundingClientRect().top;
  others.forEach(el => { el.classList.add('is-anlik'); el.open = false; });
  const moved = row.getBoundingClientRect().top - before;
  if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: 'instant' });
  requestAnimationFrame(() => others.forEach(el => el.classList.remove('is-anlik')));
});

/* v3.3.136 — Google puanı ve yorum sayısı işletme profilinden gelir (tools/google-yorum). Bölüm ekrana yaklaşınca bir kez sorulur;
   servis yanıt vermezse ya da değer geçersizse sayfadaki son sayı kalır. */
(() => {
  const box = document.querySelector('[data-google-yorum]');
  if (!box || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting)) return;
    io.disconnect();
    try {
      const { puan, sayi } = await (await fetch(box.dataset.googleYorum, { signal: AbortSignal.timeout(12000) })).json();
      if (!(puan >= 1 && puan <= 5) || !Number.isInteger(sayi) || sayi < 1) return;
      const yazi = puan.toFixed(1).replace('.', ','), stars = box.querySelector('.review-stars-v3328');
      box.querySelector('.review-score-v3328').textContent = yazi;
      box.querySelector('.review-count-v3328').textContent = `${sayi.toLocaleString('tr-TR')} Google yorumu`;
      stars.setAttribute('aria-label', `5 üzerinden ${yazi} yıldız`);
      stars.style.setProperty('--rating-pct', `${Math.round(puan * 200) / 10}%`);
    } catch { /* sayfadaki sayı kalır */ }
  }, { rootMargin: '900px 0px' });
  io.observe(box);
})();

/* v3.3.137 · İşletmelerin kazandığı Google yorumu ve okutma: sayfadaki yazılı sayı yedektir, güncel sayı NFC sisteminden gelir. */
(() => {
  const items = [...document.querySelectorAll('[data-kazanim]')], total = document.querySelector('[data-kazanim-toplam]');
  if ((!items.length && !total) || !window.fetch) return;
  const fmt = n => new Intl.NumberFormat('tr-TR').format(n);
  const ok = n => Number.isInteger(n) && n >= 0;
  const put = (root, key, text) => root.querySelectorAll(`[data-k="${key}"]`).forEach(el => { if (el.textContent !== text) el.textContent = text; });
  const show = (root, key, on) => root.querySelectorAll(`[data-k-${key}]`).forEach(el => { el.hidden = !on; });
  fetch('https://nfc.bgstudio.com.tr/kazanim.json').then(r => (r.ok ? r.json() : null)).then(data => {
    const all = (data && data.isletmeler) || {};
    items.forEach(root => {
      const row = all[root.dataset.kazanim];
      if (!row || !ok(row.bas) || !ok(row.simdi) || !ok(row.okutma)) return;
      const gain = row.simdi - row.bas;
      put(root, 'fark', `+${fmt(Math.max(0, gain))}`); put(root, 'bas', fmt(row.bas)); put(root, 'simdi', fmt(row.simdi)); put(root, 'okutma', fmt(row.okutma));
      if (row.bas > 0 && gain > 0) {
        put(root, 'yuzde', fmt(Math.round(gain / row.bas * 100))); put(root, 'kat', new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(row.simdi / row.bas));
        root.style.setProperty('--oran', (row.bas / row.simdi).toFixed(4));
      }
      if (root.dataset.kazanimGun) {      // başlangıçtan bugüne geçen gün, Türkiye takvimiyle
        const bugun = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Istanbul' });
        const gun = Math.round((Date.parse(bugun) - Date.parse(root.dataset.kazanimGun)) / 864e5);
        if (gun > 0) { put(root, 'gun', fmt(gun)); put(root, 'bugun', new Date(bugun).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })); }
      }
      show(root, 'yorum', gain > 0); show(root, 'okutma', row.okutma >= 50);
    });
    if (!total) return;
    const rows = total.dataset.kazanimToplam.split(',').map(key => all[key]);
    if (rows.some(row => !row || !ok(row.bas) || !ok(row.simdi))) return;
    const gains = rows.map(row => row.simdi - row.bas).filter(n => n > 0);
    put(total, 'toplam', `+${fmt(gains.reduce((a, b) => a + b, 0))}`); put(total, 'adet', String(gains.length));
  }).catch(() => {});
})();
