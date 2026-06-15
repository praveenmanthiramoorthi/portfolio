/* ═══════════════════════════════════════════
   PORTFOLIO — main.js
   Tab-based SPA — pure vanilla JS
   ═══════════════════════════════════════════ */

(function () {
  'use strict';

  // ── Elements ───────────────────────────────
  const burger = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('nav-mobile');
  const panels = document.querySelectorAll('.panel');
  const navLinks = document.querySelectorAll('.nav__link');
  const mobileLinks = document.querySelectorAll('.nav__mobile-link');
  const allTabTriggers = document.querySelectorAll('[data-tab]');

  // ── Tab switching ──────────────────────────
  function switchTab(tabName) {
    // hide all panels
    panels.forEach((p) => p.classList.remove('active'));

    // show target
    const target = document.querySelector(`[data-panel="${tabName}"]`);
    if (target) {
      target.classList.add('active');
      // scroll to top of the panel
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // update nav active states
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.tab === tabName);
    });
    mobileLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.tab === tabName);
    });

    // update URL hash without scrolling
    history.replaceState(null, '', `#${tabName}`);

    // close mobile menu if open
    if (burger) burger.classList.remove('open');
    if (mobileMenu) mobileMenu.classList.remove('open');
  }

  // Attach click handlers to anything with data-tab
  allTabTriggers.forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(el.dataset.tab);
    });
  });

  // ── Mobile nav toggle ──────────────────────
  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
  }

  // ── URL hash on load ───────────────────────
  function initFromHash() {
    const hash = window.location.hash.replace('#', '');
    const validTabs = ['home', 'about', 'work', 'posters', 'contact'];
    if (hash && validTabs.includes(hash)) {
      switchTab(hash);
    } else {
      switchTab('home');
    }
  }

  // Handle back/forward navigation
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '');
    const validTabs = ['home', 'about', 'work', 'posters', 'contact'];
    if (hash && validTabs.includes(hash)) {
      switchTab(hash);
    }
  });

  initFromHash();

  // ── Portfolio filter (Posters tab) ─────────
  const filterBtns = document.querySelectorAll('.filter-btn');
  const workCards = document.querySelectorAll('.work-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      workCards.forEach((card) => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // ── Intersection Observer — reveal on scroll ──
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -40px 0px',
    threshold: 0.08,
  };

  const revealCallback = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  };

  const observer = new IntersectionObserver(revealCallback, observerOptions);

  document
    .querySelectorAll(
      '.about__card, .about__education, .project-card, .service-card, .work-card, .contact__card, .edu-card, .work-hero, .portfolio__filters'
    )
    .forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });

  // Inject reveal CSS
  const style = document.createElement('style');
  style.textContent = `
    .reveal {
      opacity: 0;
      transform: translateY(24px);
      transition: opacity .6s var(--ease-out), transform .6s var(--ease-out);
    }
    .reveal.revealed {
      opacity: 1;
      transform: translateY(0);
    }
    .project-card.reveal:nth-child(2) { transition-delay: .1s; }
    .project-card.reveal:nth-child(3) { transition-delay: .2s; }
    .project-card.reveal:nth-child(4) { transition-delay: .3s; }
    .service-card.reveal:nth-child(2) { transition-delay: .1s; }
    .service-card.reveal:nth-child(3) { transition-delay: .2s; }
    .work-card.reveal:nth-child(2) { transition-delay: .06s; }
    .work-card.reveal:nth-child(3) { transition-delay: .12s; }
    .work-card.reveal:nth-child(4) { transition-delay: .18s; }
    .work-card.reveal:nth-child(5) { transition-delay: .24s; }
    .work-card.reveal:nth-child(6) { transition-delay: .30s; }
    .work-card.reveal:nth-child(7) { transition-delay: .36s; }
  `;
  document.head.appendChild(style);

  // ── Re-observe when panels become active ───
  // Since hidden panels can't trigger IntersectionObserver,
  // re-observe elements when their panel is shown
  const originalSwitchTab = switchTab;
  const mutationObserver = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.target.classList.contains('active')) {
        m.target.querySelectorAll('.reveal:not(.revealed)').forEach((el) => {
          observer.observe(el);
        });
      }
    });
  });

  panels.forEach((panel) => {
    mutationObserver.observe(panel, { attributes: true, attributeFilter: ['class'] });
  });
})();
