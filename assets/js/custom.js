window.onload = function () {
  // Back to Top
  let progressPath = document.getElementById("progress-path");
  let progressWrap = document.getElementById("progress-wrap");
  if (!progressPath || !progressWrap) return;
  let pathLength = progressPath.getTotalLength();
  progressPath.style.transition = progressPath.style.webkitTransition = "none";
  progressPath.style.strokeDasharray = pathLength + " " + pathLength;
  progressPath.style.strokeDashoffset = pathLength;
  progressPath.getBoundingClientRect();
  progressPath.style.transition = progressPath.style.webkitTransition =
    "stroke-dashoffset 10ms linear";

  const onScollEvent = function (event) {
    let scroll = window.scrollY;
    let height = document.body.scrollHeight - window.innerHeight;
    let progress = pathLength - (scroll * pathLength) / height;
    progressPath.style.strokeDashoffset = progress;

    let offset = 50;
    if (window.scrollY > offset) {
      progressWrap.classList.add("active-progress");
    } else {
      progressWrap.classList.remove("active-progress");
    }
  };

  onScollEvent();
  window.onscroll = onScollEvent;
  progressWrap.onclick = function (event) {
    window.scroll({ top: 0, behavior: "smooth" });
    return false;
  };
};

// Start flatpickr init (only when flatpickr library is loaded on the page)
if (typeof flatpickr === "function") {
  document.querySelectorAll("input[type='date']").forEach(function (input) {
    flatpickr(input, {
      minDate: "today"
    });
  });
}

  document.addEventListener('DOMContentLoaded', () => {

      // Header: switch from floating transparent-over-hero to a solid fixed bar on scroll
      const headerWrap = document.getElementById('headerWrap');
      if (headerWrap) {
        const toggleHeaderFixed = () => {
          if (window.scrollY > 80) {
            headerWrap.classList.add('is-fixed');
          } else {
            headerWrap.classList.remove('is-fixed');
          }
        };
        toggleHeaderFixed();
        window.addEventListener('scroll', toggleHeaderFixed, { passive: true });
      }

  //* ── NAVBAR scroll ── *//


      // Mobile menu: open/close + Viator-style drill-down into subcategories
      const mobileMenu = document.getElementById('mobileMenu');
      const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
      const burgerBtn = document.getElementById('burgerBtn');
      const mobileMenuClose = document.getElementById('mobileMenuClose');
      const mobileMenuBack = document.getElementById('mobileMenuBack');
      const mobileSubpanels = document.querySelectorAll('.mobile-menu__subpanel');
      const mobileDropdownToggles = document.querySelectorAll('.mobile-menu__dropdown-toggle');

      function closeMobileDropdowns(exceptToggle) {
        mobileDropdownToggles.forEach(toggle => {
          if (toggle === exceptToggle) return;
          const menu = document.getElementById(toggle.getAttribute('aria-controls'));
          toggle.setAttribute('aria-expanded', 'false');
          toggle.closest('.mobile-menu__dropdown')?.classList.remove('is-open');
          if (menu) menu.hidden = true;
        });
      }

      function openMobileMenu() {
        mobileMenu.classList.add('is-open');
        mobileMenuOverlay.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      }
      function closeMobileMenu() {
        mobileMenu.classList.remove('is-open');
        mobileMenuOverlay.classList.remove('is-open');
        mobileMenu.classList.remove('is-drilled');
        closeMobileDropdowns();
        document.body.style.overflow = '';
      }

      if (burgerBtn) burgerBtn.addEventListener('click', openMobileMenu);
      if (mobileMenuClose) mobileMenuClose.addEventListener('click', closeMobileMenu);
      if (mobileMenuOverlay) mobileMenuOverlay.addEventListener('click', closeMobileMenu);

      mobileDropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
          const menu = document.getElementById(toggle.getAttribute('aria-controls'));
          if (!menu) return;

          const willOpen = toggle.getAttribute('aria-expanded') !== 'true';
          closeMobileDropdowns(willOpen ? toggle : null);
          toggle.setAttribute('aria-expanded', String(willOpen));
          toggle.closest('.mobile-menu__dropdown')?.classList.toggle('is-open', willOpen);
          menu.hidden = !willOpen;
        });
      });

      document.querySelectorAll('.mobile-menu__dropdown-menu [data-value]').forEach(option => {
        option.addEventListener('click', (e) => {
          const dropdown = option.closest('.mobile-menu__dropdown');
          const toggle = dropdown?.querySelector('.mobile-menu__dropdown-toggle');
          const currentValue = toggle?.querySelector('.mobile-menu__current-value');
          const menuId = toggle?.getAttribute('aria-controls');
          if (menuId === 'mobileCurrencyMenu' || menuId === 'mobileLanguageMenu') {
            e.preventDefault();
          }
          if (currentValue) currentValue.textContent = option.dataset.value;
          if (menuId === 'mobileCurrencyMenu' && typeof window.trippioSetCurrency === 'function') {
            window.trippioSetCurrency(option.dataset.value);
          }
          closeMobileDropdowns();
        });
      });


      // Arrow click drills into subcategories; the category name link still navigates normally
      document.querySelectorAll('.mobile-menu__cat-arrow').forEach(arrow => {
        arrow.addEventListener('click', () => {
          const row = arrow.closest('.mobile-menu__cat-row');
          const key = row.getAttribute('data-cat');
          const panel = document.querySelector(`.mobile-menu__subpanel[data-subpanel="${key}"]`);
          if (!panel) return;

          mobileSubpanels.forEach(p => p.classList.remove('is-active'));
          panel.classList.add('is-active');

          mobileMenu.classList.add('is-drilled');
        });
      });

      if (mobileMenuBack) {
        mobileMenuBack.addEventListener('click', () => {
          mobileMenu.classList.remove('is-drilled');
        });
      }
});
  
const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

document.addEventListener("DOMContentLoaded", function () {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});


document.addEventListener("DOMContentLoaded", function () {
  const faqItems = document.querySelectorAll(".faq-item");
  const toggleBtn = document.querySelector(".BrandName-faq-toggle-btn");
  const ctaLink = document.querySelector(".BrandName-faq-cta-link");

  if (!faqItems.length || !ctaLink) return;

  const step = 5;
  let visibleCount = step;

  if (faqItems.length <= step) {
    if (toggleBtn) toggleBtn.style.display = "none";
    ctaLink.style.display = "inline-flex";
    return;
  }

  faqItems.forEach((item, index) => {
    item.style.display = index < visibleCount ? "block" : "none";
  });

  toggleBtn.addEventListener("click", () => {
    const isExpanded = toggleBtn.classList.contains("expanded");

    if (!isExpanded) {
      visibleCount += step;

      faqItems.forEach((item, index) => {
        if (index < visibleCount) {
          item.style.display = "block";
        }
      });

      if (visibleCount >= faqItems.length) {
        toggleBtn.textContent = "Show Less ↑";
        toggleBtn.classList.add("expanded");

        ctaLink.style.display = "inline-flex";
        ctaLink.style.marginLeft = "10px";
      }

    } else {
      visibleCount = step;

      faqItems.forEach((item, index) => {
        item.style.display = index < visibleCount ? "block" : "none";
      });

      toggleBtn.textContent = "Show More ↓";
      toggleBtn.classList.remove("expanded");

      ctaLink.style.display = "none";
    }
  });

  ctaLink.style.display = "none";


  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
});
/* =========================================================
   Reusable Show More / Show Less (character-length based)
   -----------------------------------------------------------
   Usage: add class="js-readmore" to any element (a <p>, a
   section description, card content, etc). Optionally set
   data-max-length="180" (defaults to 220 characters).
   If the text is shorter than the limit, nothing happens —
   no button is added. Safe to call again for content that
   gets injected later (AJAX, tabs, etc): initShowMore(scopeEl)
========================================================= */
function initShowMore(root) {
  root = root || document;
  var DEFAULT_MAX_LENGTH = 220;

  root.querySelectorAll('.js-readmore:not(.is-readmore-ready)').forEach(function (el) {
    el.classList.add('is-readmore-ready');

    var maxLength = parseInt(el.getAttribute('data-max-length'), 10) || DEFAULT_MAX_LENGTH;
    var fullText = el.textContent.trim();

    if (fullText.length <= maxLength) return;

    var cut = fullText.slice(0, maxLength);
    var lastSpace = cut.lastIndexOf(' ');
    if (lastSpace > 0) cut = cut.slice(0, lastSpace);
    var shortText = cut.trim() + '…';

    var textSpan = document.createElement('p');
    textSpan.className = 'js-readmore-text';
    textSpan.textContent = shortText;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'js-readmore-btn';
    btn.innerHTML = 'Show More <i class="fa-solid fa-chevron-down"></i>';

    btn.addEventListener('click', function () {
      var expanded = el.classList.toggle('is-expanded');
      textSpan.textContent = expanded ? fullText : shortText;
      btn.innerHTML = expanded
        ? 'Show Less <i class="fa-solid fa-chevron-up"></i>'
        : 'Show More <i class="fa-solid fa-chevron-down"></i>';
    });

    el.textContent = '';
    el.appendChild(textSpan);
    el.appendChild(document.createTextNode(' '));
    el.appendChild(btn);
  });
}

document.addEventListener('DOMContentLoaded', function () {
  initShowMore();
});

// Let desktop users drag horizontally anywhere inside the partners banner.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.partners-banner').forEach(function (banner) {
    var startX = 0;
    var startScrollLeft = 0;
    var activePointerId = null;

    banner.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;

      event.preventDefault();
      activePointerId = event.pointerId;
      startX = event.clientX;
      startScrollLeft = banner.scrollLeft;
      banner.classList.add('is-dragging');
      banner.setPointerCapture(activePointerId);
    });

    banner.addEventListener('pointermove', function (event) {
      if (event.pointerId !== activePointerId) return;

      event.preventDefault();
      banner.scrollLeft = startScrollLeft - (event.clientX - startX);
    });

    function stopDragging(event) {
      if (event.pointerId !== activePointerId) return;

      banner.classList.remove('is-dragging');
      if (banner.hasPointerCapture(activePointerId)) {
        banner.releasePointerCapture(activePointerId);
      }
      activePointerId = null;
    }

    banner.addEventListener('pointerup', stopDragging);
    banner.addEventListener('pointercancel', stopDragging);

    banner.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      event.preventDefault();
      banner.scrollBy({
        left: event.key === 'ArrowRight' ? 180 : -180,
        behavior: 'smooth'
      });
    });
  });
});


// Sliding hover indicator on main nav
  const mainNav = document.getElementById('mainNav');

  if (mainNav) {
    const navItems = [...mainNav.children].filter(item => item.matches('li'));
    const homeItem = mainNav.querySelector('.nav-link.is-active')?.closest('li') || navItems[0];
    let currentItem = homeItem;

    function moveIndicator(item) {
      const link = item?.querySelector(':scope > .nav-link');
      if (!link) return;

      const navRect = mainNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();

      mainNav.style.setProperty('--indicator-width', `${linkRect.width}px`);
      mainNav.style.setProperty('--indicator-x', `${linkRect.left - navRect.left}px`);
    }

    function initialiseIndicator() {
      if (!homeItem) return;
      currentItem = homeItem;
      moveIndicator(homeItem);
    }

    navItems.forEach(item => {
      item.addEventListener('mouseenter', () => {
        currentItem = item;
        moveIndicator(item);
      });
    });

    // On mouse leave, return to Home instead of hiding
    mainNav.addEventListener('mouseleave', () => {
      currentItem = homeItem;
      moveIndicator(homeItem);
    });

    // Keep the indicator aligned without reactivating or moving any nav item.
    window.addEventListener('resize', () => {
      moveIndicator(currentItem || homeItem);
    });

    requestAnimationFrame(initialiseIndicator);
    document.fonts?.ready.then(() => moveIndicator(currentItem || homeItem));
  }


// Services: highlight one card and restore the second card after hover ends.
(function () {
  const grid = document.getElementById('servicesGrid');
  if (!grid) return;
  const section = grid.closest('.services-section');
  const items = Array.from(grid.querySelectorAll('.service-box'));
  const defaultItem = items[1] || items[0];
  if (!defaultItem) return;

  function setActive(item) {
    items.forEach(function (service) {
      service.classList.toggle('active', service === item);
    });
  }

  setActive(defaultItem);
  items.forEach(function (item) {
    item.addEventListener('mouseenter', function () {
      setActive(item);
    });
  });
  (section || grid).addEventListener('mouseleave', function () {
    setActive(defaultItem);
  });
  grid.addEventListener('pointercancel', function () {
    setActive(defaultItem);
  });
})();

/* Homepage menu */
const tripItems = document.querySelectorAll('#mainNav .trip-item');
if (tripItems.length) {
  const drawer = document.getElementById('mobileMenu');
  const opener = document.getElementById('burgerBtn');
  const closeButton = document.getElementById('mobileMenuClose');
  const nav = document.getElementById('mainNav');
  let current;
  function showSection(next) {
    current = next;
    tripItems.forEach(item => {
      item.querySelector('button').setAttribute('aria-expanded', String(item === next));
      item.querySelector('.trip-panel').hidden = item !== next;
    });
  }
  tripItems.forEach(item => {
    const button = item.querySelector('button');
    item.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') showSection(item);
    });
    button.addEventListener('click', event => {
      showSection(current === item && !event.detail ? null : item);
    });
  });
  nav.closest('.nav-pill').addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') showSection(null);
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) showSection(null);
  });
  document.addEventListener('focusin', event => {
    if (current && !current.contains(event.target)) showSection(null);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    current?.querySelector('button').focus();
    showSection(null);
    if (!drawer.inert) closeButton.click();
  });
  opener.addEventListener('click', () => {
    drawer.inert = false;
    opener.setAttribute('aria-expanded', 'true');
    drawer.querySelectorAll('details').forEach((section, index) => section.open = index === 0);
    drawer.querySelector('.mobile-menu__panel').scrollTop = 0;
    closeButton.focus();
  });
  function restoreMenuFocus() {
    drawer.inert = true;
    opener.setAttribute('aria-expanded', 'false');
    opener.focus();
  }
  closeButton.addEventListener('click', restoreMenuFocus);
  document.getElementById('mobileMenuOverlay').addEventListener('click', restoreMenuFocus);
  matchMedia('(max-width:1099px)').addEventListener('change', () => {
    showSection(null);
    if (!drawer.inert) closeButton.click();
  });
}

/* Combined Language & Currency click-menu switcher + real data-usd currency converter */
(() => {
  const RATES = {
    USD: { symbol: '$', rate: 1 },
    EUR: { symbol: '€', rate: 0.92 },
    GBP: { symbol: '£', rate: 0.79 },
    CAD: { symbol: 'CA$', rate: 1.38 },
    AUD: { symbol: 'A$', rate: 1.54 },
    EGP: { symbol: 'E£', rate: 49.5 }
  };
  const STORAGE_KEY = 'trippio_currency';

  const switcher = document.getElementById('localeSwitcher');
  const btn = document.getElementById('localeSwitcherBtn');
  const menu = document.getElementById('localeMenu');
  const langCodeEl = document.getElementById('localeLangCode');
  const currCodeEl = document.getElementById('localeCurrCode');

  function applyCurrency(code, persist = true) {
    const curr = RATES[code] ? code : 'USD';
    const { symbol, rate } = RATES[curr];

    document.querySelectorAll('[data-usd]').forEach((el) => {
      const base = parseFloat(el.dataset.usd);
      if (Number.isNaN(base)) return;
      const converted = Math.round(base * rate).toLocaleString('en-US');
      const prefix = el.dataset.usdPrefix || '';
      if (el.dataset.usdBadge === '1') {
        el.innerHTML = `${prefix}${symbol}${converted} <span class="price-curr">${curr}</span>`;
      } else if (el.dataset.usdCode === '1') {
        el.textContent = `${prefix}${symbol}${converted} ${curr}`;
      } else {
        el.textContent = `${prefix}${symbol}${converted}`;
      }
    });

    if (currCodeEl) currCodeEl.textContent = curr;
    const mobCurr = document.querySelector('[aria-controls="mobileCurrencyMenu"] .mobile-menu__current-value');
    if (mobCurr) mobCurr.textContent = curr;

    if (menu) {
      menu.querySelectorAll('.locale-menu__option[data-locale-type="curr"]').forEach((item) => {
        const isSelected = item.dataset.code === curr;
        item.classList.toggle('is-active', isSelected);
        item.setAttribute('aria-checked', String(isSelected));
      });
    }

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, curr); } catch (_) {}
    }
  }

  window.trippioSetCurrency = applyCurrency;

  // Restore saved currency on load
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && RATES[saved] && saved !== 'USD') {
      applyCurrency(saved, false);
    }
  } catch (_) {}

  if (!switcher || !btn || !menu) return;

  function setOpen(open) {
    btn.setAttribute('aria-expanded', String(open));
    menu.hidden = !open;
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const willOpen = btn.getAttribute('aria-expanded') !== 'true';
    setOpen(willOpen);
  });

  menu.querySelectorAll('.locale-menu__option').forEach((option) => {
    option.addEventListener('click', () => {
      const type = option.dataset.localeType;
      const code = option.dataset.code;
      if (!type || !code) return;

      if (type === 'lang') {
        menu.querySelectorAll('.locale-menu__option[data-locale-type="lang"]').forEach((item) => {
          const isSelected = item === option;
          item.classList.toggle('is-active', isSelected);
          item.setAttribute('aria-checked', String(isSelected));
        });
        if (langCodeEl) langCodeEl.textContent = code;
        const mobLang = document.querySelector('[aria-controls="mobileLanguageMenu"] .mobile-menu__current-value');
        if (mobLang) mobLang.textContent = code;
      } else if (type === 'curr') {
        applyCurrency(code, true);
      }
      setOpen(false);
    });
  });

  document.addEventListener('pointerdown', (e) => {
    if (!switcher.contains(e.target) && !menu.hidden) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) {
      setOpen(false);
      btn.focus();
    }
  });
})();

/* Build WhatsApp inquiry links with full tour details & absolute tour URL */
document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '201067865053';

  document.querySelectorAll('.js-tour-wa').forEach((waLink) => {
    const card = waLink.closest('.tour-card, .tab-trip');
    if (!card) return;

    const titleLink = card.querySelector('.tour-title a, .tab-trip__title a');
    const title = titleLink?.textContent.replace(/\s+/g, ' ').trim() || '';
    const rawHref = titleLink?.getAttribute('href') || card.querySelector('.tour-cta, .tour-tabs-view')?.getAttribute('href') || '';
    let tourUrl = window.location.href;
    if (rawHref) {
      try {
        tourUrl = new URL(rawHref, window.location.href).href;
      } catch (_) {
        tourUrl = rawHref;
      }
    }

    const routeStops = [...card.querySelectorAll('.tour-route li, .tab-trip__route li:not(.line)')]
      .map((li) => li.textContent.replace(/\s+/g, ' ').trim())
      .filter(Boolean);
    const routeText = routeStops.join(' -> ');

    const duration = card.querySelector('.tour-duration, .tab-trip__duration')?.textContent.replace(/\s+/g, ' ').trim() || '';
    const price = card.querySelector('.price strong, .tab-trip__price strong')?.textContent.replace(/\s+/g, ' ').trim() || '';

    const lines = ["Hello! I'm interested in this tour:"];
    if (title) lines.push(`Tour: ${title}`);
    if (routeText) lines.push(`Route: ${routeText}`);
    if (duration) lines.push(`Duration: ${duration}`);
    if (price) lines.push(`Price: ${price}`);
    if (tourUrl) lines.push(`Link: ${tourUrl}`);

    waLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    if (title && !waLink.getAttribute('aria-label')?.includes(title)) {
      waLink.setAttribute('aria-label', `Inquire via WhatsApp about ${title}`);
    }
  });
});

// Homepage FAQ topics
document.querySelectorAll('.questions-layout').forEach(layout => {
  const tabs = [...layout.querySelectorAll('[role=tab]')];
  const narrow = matchMedia('(max-width:900px)');
  const orient = () => layout.querySelector('[role=tablist]').setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
  orient();
  narrow.addEventListener('change', orient);
  tabs.forEach((tab, index) => {
    const panel = document.getElementById(tab.getAttribute('aria-controls'));
    const questions = [...panel.querySelectorAll('details')];
    const extra = questions.slice(2);
    if (extra.length) {
      const more = document.createElement('button');
      more.type = 'button';
      const expand = open => {
        more.textContent = open ? 'Show less' : 'Show more';
        more.setAttribute('aria-expanded', String(open));
        extra.forEach(item => {
          if (!open && item.open) questions[0].open = true;
          item.hidden = !open;
        });
      };
      expand(false);
      more.addEventListener('click', () => expand(extra[0].hidden));
      panel.append(more);
    }
    tab.addEventListener('click', () => {
      tabs.forEach(item => {
        item.tabIndex = item === tab ? 0 : -1;
        item.setAttribute('aria-selected', String(item === tab));
        document.getElementById(item.getAttribute('aria-controls')).hidden = item !== tab;
      });
      questions[0].open = true;
    });
    tab.addEventListener('keydown', event => {
      const keys = narrow.matches ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      const next = tabs[(index + (event.key === keys[0] ? -1 : 1) + tabs.length) % tabs.length];
      next.focus();
      next.click();
    });
  });
});

// Guest video reels: auto-derive YouTube thumbnails & bind Fancybox popup reliably
document.addEventListener('DOMContentLoaded', () => {
  const reelLinks = document.querySelectorAll('.film-list a[data-fancybox]');
  if (!reelLinks.length) return;

  function extractYouTubeId(href) {
    try {
      const url = new URL(href);
      if (url.hostname === 'youtu.be') return url.pathname.slice(1).split('/')[0];
      const v = url.searchParams.get('v');
      if (v) return v;
      const m = url.pathname.match(/^\/(?:shorts|embed|v)\/([\w-]{11})/);
      return m ? m[1] : null;
    } catch (_) {
      return null;
    }
  }

  reelLinks.forEach((link) => {
    const id = extractYouTubeId(link.href);
    const title = link.dataset.caption || link.innerText.replace(/\s+/g, ' ').trim();
    if (!link.getAttribute('aria-label')) {
      link.setAttribute('aria-label', 'Play ' + title);
    }

    if (id && /^[\w-]{11}$/.test(id)) {
      const watchUrl = 'https://www.youtube.com/watch?v=' + id;
      link.href = watchUrl;
      link.setAttribute('data-src', watchUrl);

      if (!link.querySelector('img')) {
        const preview = new Image();
        preview.loading = 'lazy';
        preview.decoding = 'async';
        preview.alt = title;
        preview.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
        link.prepend(preview);
      }
    } else if (/\.mp4(\?|$)/i.test(link.href)) {
      link.setAttribute('data-type', 'html5video');
      if (!link.querySelector('video, img')) {
        const preview = document.createElement('video');
        preview.muted = true;
        preview.playsInline = true;
        preview.preload = 'metadata';
        preview.setAttribute('aria-hidden', 'true');
        preview.src = link.href + '#t=0.5';
        link.prepend(preview);
      }
    }
  });

  if (window.Fancybox) {
    window.Fancybox.bind('[data-fancybox="travel-films"]', {
      Thumbs: false,
      Toolbar: {
        display: ['counter', 'close'],
      },
      Html: {
        youtube: {
          autoplay: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          enablejsapi: 0,
        },
      },
      on: {
        reveal: (_, slide) => {
          const iframe = slide.$iframe || slide.$el?.querySelector('iframe');
          if (iframe) {
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
            iframe.setAttribute('allowfullscreen', '');
          }
        },
        done: (_, slide) => {
          const iframe = slide.$iframe || slide.$el?.querySelector('iframe');
          if (iframe) {
            iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
            iframe.setAttribute('allowfullscreen', '');
          }
        },
      },
    });
  }
});

/* Live Interactive Tour Filter & Sort Bar */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('tourFilterBar');
  const wrapper = document.getElementById('toursWrapper');
  if (!form || !wrapper) return;

  const destEl = document.getElementById('tfDest');
  const durEl = document.getElementById('tfDuration');
  const priceEl = document.getElementById('tfPrice');
  const sortEl = document.getElementById('tfSort');
  const submitBtn = document.getElementById('tfSubmitBtn');
  const showingEl = document.getElementById('tfShowingCount');
  const destSubEl = document.getElementById('tfDestSub');
  const emptyMsg = document.getElementById('tfEmpty');
  const resetBtn = document.getElementById('tfResetBtn');
  const originalSlides = [...wrapper.querySelectorAll('.swiper-slide')];

  function applyFilterAndSort() {
    const dest = destEl?.value || '';
    const dur = durEl?.value || '';
    const maxPrice = priceEl?.value ? Number(priceEl.value) : Infinity;
    const sortBy = sortEl?.value || 'recommended';

    const ordered = [...originalSlides];
    if (sortBy === 'price-asc') {
      ordered.sort((a, b) => Number(a.dataset.price || 0) - Number(b.dataset.price || 0));
    } else if (sortBy === 'price-desc') {
      ordered.sort((a, b) => Number(b.dataset.price || 0) - Number(a.dataset.price || 0));
    } else if (sortBy === 'duration-asc') {
      ordered.sort((a, b) => Number(a.dataset.days || 1) - Number(b.dataset.days || 1));
    }

    let visible = 0;
    ordered.forEach((slide) => {
      wrapper.appendChild(slide);
      const sDest = slide.dataset.dest || '';
      const sDays = Number(slide.dataset.days || 1);
      const sPrice = Number(slide.dataset.price || 0);

      let match = true;
      if (dest && sDest !== dest) match = false;
      if (dur === '1' && sDays !== 1) match = false;
      if (dur === '2-4' && (sDays < 2 || sDays > 4)) match = false;
      if (dur === '5+' && sDays < 5) match = false;
      if (sPrice > maxPrice) match = false;

      slide.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    const label = `${visible} ${visible === 1 ? 'tour' : 'tours'}`;
    if (submitBtn) submitBtn.textContent = `Show ${label}`;
    if (showingEl) showingEl.textContent = `Showing ${visible}`;
    if (destSubEl) destSubEl.textContent = label;
    if (emptyMsg) emptyMsg.hidden = visible > 0;
  }

  [destEl, durEl, priceEl, sortEl].forEach((el) => el?.addEventListener('change', applyFilterAndSort));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    applyFilterAndSort();
    wrapper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  resetBtn?.addEventListener('click', () => {
    form.reset();
    if (sortEl) sortEl.value = 'recommended';
    applyFilterAndSort();
  });

  // Hero Sentence Finder: syncs chosen sentence values into #tourFilterBar & scrolls to tours
  const heroFinder = document.getElementById('heroSentenceFinder');
  if (heroFinder) {
    heroFinder.addEventListener('submit', (e) => {
      e.preventDefault();
      if (destEl) destEl.value = document.getElementById('hfDest')?.value || '';
      if (durEl) durEl.value = document.getElementById('hfDuration')?.value || '';
      if (priceEl) priceEl.value = document.getElementById('hfPrice')?.value || '';
      applyFilterAndSort();
      const target = document.getElementById('popularTours') || form;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
});

/* Merged Season & Live Climate Explorer Tabs (#seasonExplorer) */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('seasonExplorer');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[data-season-tab]')];
  const panels = [...root.querySelectorAll('.season-panel')];

  function activate(tab, focus = false) {
    const targetId = tab.getAttribute('aria-controls');
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach((p) => {
      p.hidden = p.id !== targetId;
    });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      const dir = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      activate(tabs[(idx + dir + tabs.length) % tabs.length], true);
    });
  });
});
