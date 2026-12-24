/* BG Studio 3D navigation v3.1.88 */
/* V3.3.107 copy-guard: outside text fields, right-click, copy, cut, select and drag are blocked. */
(() => {
  const d = document;
  const FIELD = 'input,textarea,select,[contenteditable]:not([contenteditable=false])';
  const inField = (t) => !!(t && t.closest && t.closest(FIELD));
  d.addEventListener('contextmenu', (e) => { if (!inField(e.target)) e.preventDefault(); }, true);
  ['copy', 'cut', 'selectstart', 'dragstart'].forEach((type) => {
    d.addEventListener(type, (e) => {
      if (!inField(e.target) && !inField(d.activeElement)) e.preventDefault();
    }, true);
  });
  // Kaynağı gösteren ve sayfayı kaydeden kısayollar; AltGr ile yazılan harflere dokunmaz.
  d.addEventListener('keydown', (e) => {
    const k = (e.key || '').toLowerCase(), code = e.code || '';
    const kaynak = e.ctrlKey && !e.altKey && !e.shiftKey && (code === 'KeyU' || code === 'KeyS' || k === 'u' || k === 's');
    const arac = (e.ctrlKey && e.shiftKey && !e.altKey) && ['KeyI', 'KeyJ', 'KeyC', 'KeyK'].includes(code);
    const mac = e.metaKey && (k === 's' || (e.altKey && ['KeyI', 'KeyJ', 'KeyC', 'KeyU'].includes(code)));
    if (k === 'f12' || kaynak || arac || mac) e.preventDefault();
  }, true);
})();
(() => {
  const INIT_VERSION = '3.1.88';
  const init = () => {
    const header = document.querySelector('.site-header');
    const nav = document.querySelector('.main-nav');
    if (!header || !nav) return;
    if (nav.dataset.bgNavigationReady === INIT_VERSION) return;
    nav.dataset.bgNavigationReady = INIT_VERSION;

    const groups = [...nav.querySelectorAll('.nav-group')];
    const mobileMq = window.matchMedia('(max-width: 1040px)');

    const syncDesktopSubmenuOffsets = () => {
      if (mobileMq.matches) {
        groups.forEach((group) => {
          group.style.removeProperty('--submenu-drop-offset');
          group.style.removeProperty('--submenu-bridge-top');
          group.style.removeProperty('--submenu-bridge-height');
          group.style.removeProperty('--submenu-viewport-top');
          group.style.removeProperty('--submenu-viewport-left');
          group.style.removeProperty('--submenu-hover-bridge');
        });
        return;
      }

      const headerRect = header.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      const submenuTop = Math.round(headerRect.bottom + 8);
      // Üst bar bulanık zeminliyken (backdrop-filter) sabit menü ekrana göre değil bara göre konumlanır;
      // bar yukarı kaydığında aradaki fark kadar düzelt.
      const headerStyle = getComputedStyle(header);
      const insideHeader = [headerStyle.backdropFilter, headerStyle.webkitBackdropFilter, headerStyle.filter, headerStyle.transform].some((value) => value && value !== 'none');
      const originTop = insideHeader ? Math.round(headerRect.top) : 0;

      groups.forEach((group) => {
        const toggle = group.querySelector(':scope > .nav-group-toggle');
        const submenu = group.querySelector(':scope > .nav-submenu');
        if (!toggle || !submenu) return;

        const toggleRect = toggle.getBoundingClientRect();
        const menuWidth = Math.max(238, submenu.offsetWidth || 0);
        const half = menuWidth / 2;
        const desiredCenter = toggleRect.left + toggleRect.width / 2;
        const safeCenter = Math.min(
          Math.max(desiredCenter, half + 12),
          Math.max(half + 12, viewportWidth - half - 12)
        );
        const bridge = Math.max(8, Math.ceil(submenuTop - toggleRect.bottom));

        group.style.setProperty('--submenu-viewport-top', `${submenuTop - originTop}px`);
        group.style.setProperty('--submenu-viewport-left', `${Math.round(safeCenter)}px`);
        group.style.setProperty('--submenu-hover-bridge', `${bridge}px`);
      });
    };

    const closeGroup = (group) => {
      if (!group) return;
      group.classList.remove('is-open');
      const toggle = group.querySelector(':scope > .nav-group-toggle');
      toggle?.setAttribute('aria-expanded', 'false');
    };

    const closeAllGroups = (except = null) => {
      groups.forEach((group) => {
        if (group !== except) closeGroup(group);
      });
    };

    const openGroup = (group) => {
      if (!group) return;
      closeAllGroups(group);
      group.classList.add('is-open');
      group.querySelector(':scope > .nav-group-toggle')?.setAttribute('aria-expanded', 'true');
    };

    groups.forEach((group) => {
      const toggle = group.querySelector(':scope > .nav-group-toggle');
      const submenu = group.querySelector(':scope > .nav-submenu');
      if (!toggle || !submenu) return;

      toggle.addEventListener('click', (event) => {
        event.preventDefault();
        const next = !group.classList.contains('is-open');
        if (next) openGroup(group); else closeGroup(group);
      });

      toggle.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          openGroup(group);
          submenu.querySelector('a')?.focus();
        }
      });

      submenu.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        closeGroup(group);
        toggle.focus();
      });

      // Desktop pointer behavior: hover opens immediately, click can still
      // keep the group open for keyboard/touchpad users. Position is synced
      // against the real viewport/header geometry before every hover open.
      group.addEventListener('pointerenter', () => {
        if (mobileMq.matches || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
        syncDesktopSubmenuOffsets();
        closeAllGroups(group);
        toggle.setAttribute('aria-expanded', 'true');
      });

      group.addEventListener('pointerleave', () => {
        if (mobileMq.matches || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
        if (!group.classList.contains('is-open')) toggle.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.nav-group')) closeAllGroups();
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeAllGroups();
    });

    let headerScrolled = null;
    let headerRaf = 0;
    const syncHeaderState = () => {
      headerRaf = 0;
      const scrolled = window.scrollY > 12;
      if (scrolled !== headerScrolled) { headerScrolled = scrolled; header.classList.toggle('is-scrolled', scrolled); }
    };
    const requestHeaderState = () => { if (!headerRaf) headerRaf = requestAnimationFrame(syncHeaderState); };
    // Measure on the next frame: reading scrollY/rects synchronously at startup
    // forced a layout while styles were still dirty (PageSpeed "forced reflow").
    requestAnimationFrame(() => {
      syncHeaderState();
      syncDesktopSubmenuOffsets();
    });
    window.addEventListener('scroll', requestHeaderState, { passive: true });
    // V3.3.124: duyuru şeridi sayfayla kaydığı için menünün alt kenarı değişir; açılır menü onu izler.
    let headerBottom = header.getBoundingClientRect().bottom, bottomRaf = 0;
    window.addEventListener('scroll', () => {
      if (bottomRaf) return;
      bottomRaf = requestAnimationFrame(() => {
        bottomRaf = 0;
        const next = header.getBoundingClientRect().bottom;
        if (Math.abs(next - headerBottom) < 1) return;
        headerBottom = next;
        syncDesktopSubmenuOffsets();
      });
    }, { passive: true });
    window.addEventListener('resize', syncDesktopSubmenuOffsets, { passive: true });
    window.addEventListener('load', syncDesktopSubmenuOffsets, { once: true });

    const menuButton = document.querySelector('.menu-toggle');
    menuButton?.addEventListener('click', () => {
      queueMicrotask(() => {
        if (menuButton.getAttribute('aria-expanded') !== 'true') closeAllGroups();
      });
    });

    const clearDesktopClickState = () => {
      closeAllGroups();
      syncDesktopSubmenuOffsets();
    };
    if (typeof mobileMq.addEventListener === 'function') mobileMq.addEventListener('change', clearDesktopClickState);
    else if (typeof mobileMq.addListener === 'function') mobileMq.addListener(clearDesktopClickState);
  };

  window.BGStudioNavigationInit = init;
  init();
})();
