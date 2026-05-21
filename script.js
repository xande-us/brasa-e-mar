/* =====================================================
   BRASA & MAR — Premium Restaurant Website
   script.js — All Interactions & Animations
   ===================================================== */

'use strict';

/* ===== NAVBAR SCROLL BEHAVIOR ===== */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const update = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', update, { passive: true });
  update();
})();


/* ===== MOBILE DRAWER ===== */
(function initDrawer() {
  const btn      = document.getElementById('hamburger');
  const drawer   = document.getElementById('drawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const links    = document.querySelectorAll('.drawer__link, .drawer__cta');

  if (!btn || !drawer) return;

  function open() {
    btn.classList.add('open');
    drawer.classList.add('open');
    backdrop.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    btn.classList.remove('open');
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  btn.addEventListener('click', () => drawer.classList.contains('open') ? close() : open());
  backdrop.addEventListener('click', close);
  links.forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
})();


/* ===== SMOOTH ANCHOR SCROLL ===== */
(function initSmoothScroll() {
  const navH = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navH() - 12;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();


/* ===== SCROLL REVEAL ===== */
(function initReveal() {
  const els = document.querySelectorAll('.reveal-fade, .reveal-up, .reveal-left, .reveal-right');
  if (!els.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach(el => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  els.forEach(el => io.observe(el));
})();


/* ===== HERO ENTRANCE (immediate) ===== */
(function initHeroEntrance() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const heroEls = document.querySelectorAll('.hero .reveal-fade');
  requestAnimationFrame(() => {
    setTimeout(() => heroEls.forEach(el => el.classList.add('in')), 80);
  });
})();


/* ===== MENU TABS ===== */
(function initMenuTabs() {
  const tabs   = document.querySelectorAll('.menu__tab');
  const panels = document.querySelectorAll('.menu__cat');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', function () {
      const cat = this.dataset.cat;

      // Update tabs
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-selected', 'true');

      // Update panels — fade out then swap
      const current = document.querySelector('.menu__cat:not(.hidden)');
      const next    = document.querySelector(`.menu__cat[data-panel="${cat}"]`);

      if (!next || current === next) return;

      if (current) current.classList.add('hidden');
      next.classList.remove('hidden');

      // Re-trigger reveal on menu items in new panel
      next.querySelectorAll('.reveal-up').forEach(el => {
        el.classList.remove('in');
        requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
      });
    });
  });

  // Trigger initial panel items reveal
  const initialPanel = document.querySelector('.menu__cat:not(.hidden)');
  if (initialPanel) {
    setTimeout(() => {
      initialPanel.querySelectorAll('.reveal-up').forEach(el => el.classList.add('in'));
    }, 300);
  }
})();


/* ===== ACTIVE NAV LINK ===== */
(function initActiveLink() {
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav__link');
  const navH     = () => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 80;

  if (!sections.length || !links.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { rootMargin: `-${navH() + 20}px 0px -60% 0px`, threshold: 0 });

  sections.forEach(s => io.observe(s));
})();


/* ===== PHONE MASK ===== */
(function initPhoneMask() {
  const el = document.getElementById('res-tel');
  if (!el) return;

  el.addEventListener('input', function () {
    let v = this.value.replace(/\D/g, '').substring(0, 11);
    v = v.length <= 10
      ? v.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3')
      : v.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3');
    this.value = v;
  });
})();


/* ===== DATE INPUT — set min to today ===== */
(function initDateMin() {
  const dateEl = document.getElementById('res-data');
  if (!dateEl) return;
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  dateEl.min  = `${yyyy}-${mm}-${dd}`;
})();


/* ===== RESERVATION FORM VALIDATION ===== */
(function initReservationForm() {
  const form    = document.getElementById('reservationForm');
  if (!form) return;

  const submitBtn = form.querySelector('.res__submit');
  const successEl = document.getElementById('resSuccess');

  function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function validateField(input) {
    const grp = input.closest('.fgroup');
    if (!grp) return true;

    const v = input.value.trim();
    let valid = true;

    if (input.type === 'email') valid = v !== '' && validateEmail(v);
    else if (input.required) valid = v !== '';

    grp.classList.toggle('has-err', !valid);
    input.classList.toggle('err', !valid);
    input.classList.toggle('ok',  valid && input.required);
    return valid;
  }

  // Live re-validation
  form.querySelectorAll('.finput').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.closest('.fgroup').classList.contains('has-err')) validateField(input);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    let allValid = true;
    form.querySelectorAll('.finput[required]').forEach(input => {
      if (!validateField(input)) allValid = false;
    });

    if (!allValid) return;

    // Loading state
    submitBtn.classList.add('loading');

    // Simulate server round-trip
    setTimeout(() => {
      submitBtn.classList.remove('loading');

      // Reset
      form.querySelectorAll('.finput').forEach(input => {
        input.value = '';
        input.classList.remove('ok', 'err');
      });
      form.querySelectorAll('.fgroup').forEach(g => g.classList.remove('has-err'));

      // Show success
      if (successEl) {
        successEl.classList.add('visible');
        successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(() => successEl.classList.remove('visible'), 7000);
      }
    }, 1800);
  });
})();


/* ===== SCROLL CUE — hide on scroll ===== */
(function initScrollCue() {
  const cue = document.querySelector('.scroll-cue');
  if (!cue) return;

  const hide = () => {
    const gone = window.scrollY > 100;
    cue.style.opacity = gone ? '0' : '';
    cue.style.pointerEvents = gone ? 'none' : '';
  };

  window.addEventListener('scroll', hide, { passive: true });
})();


/* ===== PARALLAX HERO LAYERS (multi-depth) ===== */
(function initParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.innerWidth < 768) return;

  const plateArt  = document.querySelector('.hero__plate-art');
  const spotlight = document.querySelector('.hero__layer--spotlight');
  const embers    = document.querySelector('.hero__layer--embers');
  const sparks    = document.querySelector('.hero__sparks');

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        // Ring composition drifts slowest (background depth)
        if (plateArt)  plateArt.style.transform  = `translateY(calc(-50% + ${y * 0.16}px))`;
        // Spotlight drifts slightly — feels like camera pull
        if (spotlight) spotlight.style.transform = `translateY(${y * 0.06}px)`;
        // Embers stay anchored to base (no drift)
        // Sparks drift faster — foreground parallax
        if (sparks)    sparks.style.transform    = `translateY(${y * -0.08}px)`;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();


/* ===== HERO EMBER SPARKS — hide on reduced motion ===== */
(function initSparks() {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const sparksEl = document.querySelector('.hero__sparks');
  if (sparksEl) sparksEl.style.display = 'none';
})();


/* ===== DISH CARD — cursor follow glow ===== */
(function initDishCardGlow() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  document.querySelectorAll('.dish-card').forEach(card => {
    card.addEventListener('mousemove', function (e) {
      const rect = this.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
      const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
      this.style.setProperty('--mx', `${x}%`);
      this.style.setProperty('--my', `${y}%`);
    });
  });
})();


/* ===== SCROLL PROGRESS BAR ===== */
(function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  let rafId = null;

  window.addEventListener('scroll', () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? (window.scrollY / maxScroll * 100).toFixed(2) : 0;
      bar.style.width = pct + '%';
      rafId = null;
    });
  }, { passive: true });
})();


/* ===== MAGNETIC BUTTONS ===== */
(function initMagneticBtns() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  const STRENGTH   = 5;    // max px offset in each axis
  const LIFT       = 2;    // base upward lift to match CSS hover
  const RETURN_MS  = 450;

  document.querySelectorAll('.btn--gold').forEach(btn => {
    let rafId    = null;
    let timerId  = null;
    let leaving  = false;

    btn.addEventListener('mouseenter', function () {
      leaving = false;
      clearTimeout(timerId);
      // Immediately match the CSS hover lift so there's no snap
      this.style.transition = '';
      this.style.transform  = `translate(0px, -${LIFT}px)`;
      this.style.willChange = 'transform';
    });

    btn.addEventListener('mousemove', function (e) {
      if (leaving) return;
      cancelAnimationFrame(rafId);
      const btn = this;
      rafId = requestAnimationFrame(() => {
        const r  = btn.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width  / 2)) / (r.width  / 2)) * STRENGTH;
        const dy = ((e.clientY - (r.top  + r.height / 2)) / (r.height / 2)) * STRENGTH - LIFT;
        btn.style.transition = 'transform 0.12s cubic-bezier(0.22, 1, 0.36, 1)';
        btn.style.transform  = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
    });

    btn.addEventListener('mouseleave', function () {
      leaving = true;
      cancelAnimationFrame(rafId);
      this.style.transition = `transform ${RETURN_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      this.style.transform  = 'translate(0, 0)';
      timerId = setTimeout(() => {
        this.style.transition = '';
        this.style.transform  = '';
        this.style.willChange = '';
        leaving = false;
      }, RETURN_MS);
    });
  });
})();


/* ===== HERO STAT COUNTERS ===== */
(function initCounters() {
  const badges = document.querySelectorAll('.hero-badge__num');
  if (!badges.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function animateCounter(el, target, suffix, isDecimal) {
    const dur   = 1600;
    const start = performance.now();

    (function tick(now) {
      const t   = Math.min((now - start) / dur, 1);
      const val = target * easeOut(t);
      el.textContent = (isDecimal ? val.toFixed(1) : Math.floor(val)) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const raw   = e.target.textContent.trim();
      const match = raw.match(/^(\d+\.?\d*)(.*)$/);
      if (!match) return;                               // text-only — skip
      const target    = parseFloat(match[1]);
      const suffix    = match[2] || '';
      const isDecimal = match[1].includes('.');
      animateCounter(e.target, target, suffix, isDecimal);
    });
  }, { threshold: 0.8 });

  badges.forEach(b => io.observe(b));
})();


/* ===== DISH CARD 3D TILT ===== */
(function initDishCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  const MAX_ROT  = 5;   // degrees
  const LIFT_PX  = 8;   // match CSS hover lift
  const PERSP    = 900; // perspective px
  const RETURN_MS = 500;

  document.querySelectorAll('.dish-card').forEach(card => {
    let rafId   = null;
    let timerId = null;

    card.addEventListener('mouseenter', function () {
      clearTimeout(timerId);
      this.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s';
      this.style.willChange = 'transform';
    });

    card.addEventListener('mousemove', function (e) {
      cancelAnimationFrame(rafId);
      const el = this;
      rafId = requestAnimationFrame(() => {
        const r  = el.getBoundingClientRect();
        const rx = ((e.clientY - (r.top  + r.height / 2)) / (r.height / 2)) * -MAX_ROT;
        const ry = ((e.clientX - (r.left + r.width  / 2)) / (r.width  / 2)) *  MAX_ROT;
        el.style.transition = 'transform 0.1s linear, box-shadow 0.4s';
        el.style.transform  = `perspective(${PERSP}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) translateY(-${LIFT_PX}px)`;
      });
    });

    card.addEventListener('mouseleave', function () {
      cancelAnimationFrame(rafId);
      this.style.transition = `transform ${RETURN_MS}ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow ${RETURN_MS}ms`;
      this.style.transform  = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)';
      timerId = setTimeout(() => {
        this.style.transition = '';
        this.style.transform  = '';
        this.style.willChange = '';
      }, RETURN_MS);
    });
  });
})();


/* ===== SECTION HEADER VISIBILITY — eyebrow ornament draw-in ===== */
(function initSectionHeaderVisibility() {
  const headers = document.querySelectorAll('.section-header');
  if (!headers.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -30px 0px' });

  headers.forEach(h => io.observe(h));
})();


/* ===== TESTIMONIALS — mobile swipe carousel with dots ===== */
(function initTestimonialsSwipe() {
  // Only construct dots on touch/mobile viewports
  if (!window.matchMedia('(max-width: 768px)').matches) return;

  const grid = document.querySelector('.test__grid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.test-card'));
  if (cards.length < 2) return;

  /* ---- Build dot strip ---- */
  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'test__dots';
  dotsWrap.setAttribute('aria-label', 'Navegação de depoimentos');

  const dots = cards.map((card, i) => {
    const dot = document.createElement('button');
    dot.className = 'test__dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Depoimento ${i + 1}`);
    dot.addEventListener('click', () => {
      // Scroll to card with scroll-snap-aligned position
      const paddingLeft = parseFloat(getComputedStyle(grid).paddingLeft) || 20;
      const gap         = parseFloat(getComputedStyle(grid).gap)         || 16;
      const cardW       = card.offsetWidth;
      grid.scrollTo({ left: i * (cardW + gap), behavior: 'smooth' });
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  // Insert after the grid
  grid.insertAdjacentElement('afterend', dotsWrap);

  /* ---- Sync dots on scroll ---- */
  let rafId = null;

  grid.addEventListener('scroll', () => {
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      const gap    = parseFloat(getComputedStyle(grid).gap) || 16;
      const cardW  = cards[0].offsetWidth;
      const step   = cardW + gap;
      const idx    = Math.min(
        cards.length - 1,
        Math.round(grid.scrollLeft / step)
      );
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      rafId = null;
    });
  }, { passive: true });
})();
