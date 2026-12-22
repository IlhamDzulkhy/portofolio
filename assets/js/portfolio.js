/* ==========================================================================
   ILHAM DZULKHY — Portfolio Interactive Engine
   Scroll progress · Reveals · Pointer glow · Live WIB clock · i18n · Lightbox
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. LIVE BANDUNG / WIB CLOCK ---------- */
  function startClock() {
    const clockEls = document.querySelectorAll('[data-clock]');
    if (!clockEls.length) return;
    const fmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
    const tick = () => {
      const now = fmt.format(new Date()) + ' WIB';
      clockEls.forEach(el => { el.textContent = now; });
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 2. SCROLL PROGRESS & HEADER STATE ---------- */
  function initScrollChrome() {
    const bar = document.querySelector('.scroll-progress-bar');
    const header = document.querySelector('.site-header');
    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (bar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;
        bar.style.width = pct.toFixed(2) + '%';
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 3. INTERSECTION OBSERVER REVEALS ---------- */
  function initReveals() {
    const nodes = document.querySelectorAll('[data-reveal]');
    if (!nodes.length) return;

    // Immediately paint hero reveals on first frame so initial view is instant
    requestAnimationFrame(() => {
      document.querySelectorAll('.hero [data-reveal], .subpage-hero [data-reveal]').forEach(n => n.classList.add('in'));
    });

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(n => n.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px 40px 0px' });

    nodes.forEach(n => io.observe(n));

    // Fast anchor-jump safety: reveal anything above or inside viewport on hashchange
    const revealVisible = () => {
      const vh = window.innerHeight || 900;
      nodes.forEach(n => {
        if (n.classList.contains('in')) return;
        const rect = n.getBoundingClientRect();
        if (rect.top < vh + 80) {
          n.classList.add('in');
          io.unobserve(n);
        }
      });
    };
    window.addEventListener('hashchange', () => setTimeout(revealVisible, 60));
    window.addEventListener('scroll', revealVisible, { passive: true });
  }

  /* ---------- 4. SUBTLE POINTER GLOW ON CARDS & MAGNETIC BUTTONS ---------- */
  function initPointerCraft() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    document.querySelectorAll('.glow-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
      });
    });

    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ---------- 5. MOBILE NAVIGATION DRAWER ---------- */
  function initMobileNav() {
    const toggle = document.querySelector('.menu-toggle');
    const drawer = document.querySelector('.mobile-drawer');
    if (!toggle || !drawer) return;

    const close = () => {
      toggle.classList.remove('open');
      drawer.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });

    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------- 6. ACTIVE SECTION SPY ON INDEX ---------- */
  function initSectionSpy() {
    const links = document.querySelectorAll('.nav-links a[href^="#"]');
    if (!links.length) return;
    const sections = Array.from(links)
      .map(a => document.querySelector(a.getAttribute('href')))
      .filter(Boolean);

    const onScroll = () => {
      const pos = window.scrollY + 140;
      let activeId = '';
      sections.forEach(s => {
        if (pos >= s.offsetTop) activeId = s.id;
      });
      links.forEach(a => {
        a.classList.toggle('active', a.getAttribute('href') === '#' + activeId);
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 7. BILINGUAL ID / EN SWITCHER ---------- */
  let currentLang = localStorage.getItem('dz_lang') || 'id';

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('dz_lang', lang);
    document.documentElement.lang = lang;

    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    document.querySelectorAll('[data-id][data-en]').forEach(el => {
      const val = el.getAttribute('data-' + lang);
      if (val !== null) {
        if (el.hasAttribute('data-html')) {
          el.innerHTML = val;
        } else {
          el.textContent = val;
        }
      }
    });

    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang } }));
  }

  function initLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
    });
    applyLanguage(currentLang);
  }

  /* ---------- 8. EXPERIENCE FILTER ---------- */
  function initExpFilter() {
    const bar = document.querySelector('[data-exp-filter]');
    if (!bar) return;
    const rows = document.querySelectorAll('.exp-row');
    bar.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        const cat = btn.dataset.cat;
        bar.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b === btn));
        rows.forEach(r => {
          const match = cat === 'all' || r.dataset.cat === cat;
          r.classList.toggle('hidden', !match);
        });
      });
    });
  }

  /* ---------- 9. COPY EMAIL WITH TOAST ---------- */
  function showToast(msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  function initCopyButtons() {
    document.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const text = btn.dataset.copy;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => {
            showToast(currentLang === 'en' ? 'Copied: ' + text : 'Tersalin: ' + text);
          });
        } else {
          showToast(text);
        }
      });
    });
  }

  /* ---------- 10. EDITORIAL GALLERY RENDERER & LIGHTBOX ---------- */
  function initGallery() {
    const mount = document.querySelector('[data-gallery]');
    if (!mount || !window.PORTFOLIO_GALLERIES) return;

    const key = mount.dataset.gallery;
    const cfg = window.PORTFOLIO_GALLERIES[key];
    if (!cfg) return;

    const filterBar = document.querySelector('[data-gallery-filters]');
    let activeCat = 'all';
    let visibleItems = cfg.items.slice();
    let lbIndex = 0;

    // Build filter buttons
    if (filterBar && cfg.categories) {
      filterBar.innerHTML = cfg.categories.map(c => {
        const count = c.id === 'all'
          ? cfg.items.length
          : cfg.items.filter(it => it.cat === c.id).length;
        return `<button class="filter-pill${c.id === 'all' ? ' active' : ''}" data-cat="${c.id}">
          <span data-id="${c.labelId}" data-en="${c.labelEn}">${currentLang === 'en' ? c.labelEn : c.labelId}</span>
          <span class="count">${count}</span>
        </button>`;
      }).join('');

      filterBar.querySelectorAll('.filter-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.cat;
          filterBar.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b === btn));
          renderGrid();
        });
      });
    }

    function renderGrid() {
      visibleItems = activeCat === 'all'
        ? cfg.items.slice()
        : cfg.items.filter(it => it.cat === activeCat);

      mount.innerHTML = visibleItems.map((item, idx) => {
        const title = currentLang === 'en' ? item.en : item.id;
        const catLabel = currentLang === 'en' ? item.catEn : item.catId;
        return `<figure class="gallery-item" data-idx="${idx}" tabindex="0" role="button" aria-label="${title}">
          <div class="gallery-thumb-wrap">
            <img src="${item.thumb}" alt="${title}" width="${item.w}" height="${item.h}" loading="lazy" decoding="async" />
          </div>
          <figcaption class="gallery-caption">
            <span class="gallery-cat">${catLabel}</span>
            <span class="gallery-title">${title}</span>
            <span class="gallery-year">${item.year}</span>
          </figcaption>
        </figure>`;
      }).join('');

      mount.querySelectorAll('.gallery-item').forEach(fig => {
        const openIt = () => openLightbox(Number(fig.dataset.idx));
        fig.addEventListener('click', openIt);
        fig.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openIt(); }
        });
      });
    }

    // Lightbox DOM
    let lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-hidden', 'true');
      lb.innerHTML = `
        <div class="lb-top">
          <span class="lb-counter">01 / 01</span>
          <button class="lb-close" aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div class="lb-stage">
          <button class="lb-nav prev" aria-label="Previous">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <img src="" alt="" />
          <button class="lb-nav next" aria-label="Next">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        <div class="lb-foot">
          <div class="lb-caption"></div>
          <div class="lb-sub"></div>
        </div>`;
      document.body.appendChild(lb);
    }

    const lbImg = lb.querySelector('.lb-stage img');
    const lbCounter = lb.querySelector('.lb-counter');
    const lbCaption = lb.querySelector('.lb-caption');
    const lbSub = lb.querySelector('.lb-sub');

    function updateLightbox() {
      const item = visibleItems[lbIndex];
      if (!item) return;
      lbImg.style.opacity = '0.2';
      lbImg.src = item.full;
      lbImg.alt = currentLang === 'en' ? item.en : item.id;
      lbImg.onload = () => { lbImg.style.opacity = '1'; };
      const pad = n => String(n).padStart(2, '0');
      lbCounter.textContent = `${pad(lbIndex + 1)} / ${pad(visibleItems.length)}`;
      lbCaption.textContent = currentLang === 'en' ? item.en : item.id;
      lbSub.textContent = `${currentLang === 'en' ? item.catEn : item.catId} · ${item.year}`;
    }

    function openLightbox(idx) {
      lbIndex = idx;
      updateLightbox();
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    function step(delta) {
      if (!visibleItems.length) return;
      lbIndex = (lbIndex + delta + visibleItems.length) % visibleItems.length;
      updateLightbox();
    }

    lb.querySelector('.lb-close').addEventListener('click', closeLightbox);
    lb.querySelector('.lb-nav.prev').addEventListener('click', () => step(-1));
    lb.querySelector('.lb-nav.next').addEventListener('click', () => step(1));
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('lb-stage')) closeLightbox();
    });

    window.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    // Touch swipe in lightbox
    let touchX = 0;
    lb.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1);
    }, { passive: true });

    document.addEventListener('langchange', () => {
      renderGrid();
      if (lb.classList.contains('open')) updateLightbox();
    });

    renderGrid();
  }

  /* ---------- BOOT ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    startClock();
    initScrollChrome();
    initMobileNav();
    initLangSwitcher();
    initSectionSpy();
    initExpFilter();
    initCopyButtons();
    initGallery();
    initReveals();
    initPointerCraft();
  });
})();
