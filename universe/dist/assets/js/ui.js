/* =====================================================================
   Global UI for every page: nav, chapters menu, cursor and magnets,
   the yellow-square page transition, text reveals, counters, the small
   SVG universes (Kepler speeds), filters, galleries and analytics.
   GSAP is loaded as classic scripts before this module runs.
   ===================================================================== */
import { CONFIG } from './config.js';

const html = document.documentElement;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
export const REDUCE = html.classList.contains('reduce');
export const FINE = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* The four orbits, outer to inner. Angular speed ∝ r^-1.5 (Kepler): the inner orbits really are faster. */
export const ORBIT_R = [6.4, 5.0, 3.8, 2.6];
export const ORBIT_PHASE = [0.6, 2.4, 4.1, 5.3];
const W0 = (Math.PI * 2) / 32; // the outer orbit turns once every 32 s
export const orbitSpeed = (i) => W0 * Math.pow(ORBIT_R[i] / ORBIT_R[0], -1.5);

/* ------------------------------------------------------------- analytics */
export function track(name, params = {}) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params);
}
function initAnalytics() {
  if (!CONFIG.GA4_ID || !CONFIG.GA4_HOSTS.includes(location.hostname)) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.GA4_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', CONFIG.GA4_ID);
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-track]');
    if (a) track(a.dataset.track, { where: a.dataset.trackWhere || '', label: a.textContent.trim() });
  });
}

/* ------------------------------------------------------------- nav: hides on the way down, returns on the way up */
function initNav() {
  const nav = $('[data-nav]');
  if (!nav) return;
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (html.classList.contains('menu-open')) return;
    if (y > 140 && y > lastY + 6) nav.classList.add('is-hidden');
    else if (y < lastY - 6 || y < 140) nav.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
}

/* ------------------------------------------------------------- chapters menu: the chapters are spheres on orbits */
function initMenu() {
  const menu = $('#menu');
  const openBtn = $('[data-menu-open]');
  if (!menu || !openBtn) return;
  const closeBtn = $('[data-menu-close]', menu);
  const orbits = $$('.menu__orbit', menu);
  const path = location.pathname.replace(/index\.html$/, '');
  $$('.menu__list a', menu).forEach((a) => {
    const href = a.getAttribute('href');
    if (href === path || (href !== '/' && path.startsWith(href))) a.setAttribute('aria-current', 'page');
  });

  // turn the menu orbits at Kepler speeds while open
  let raf = 0, t0 = 0;
  const spin = (now) => {
    const t = (now - t0) / 1000;
    orbits.forEach((g) => {
      const i = +g.dataset.orbit;
      const deg = ((ORBIT_PHASE[i] + orbitSpeed(i) * t) * 180) / Math.PI;
      g.setAttribute('transform', `rotate(${deg.toFixed(2)})`);
    });
    raf = requestAnimationFrame(spin);
  };

  const focusables = () => $$('a, button', menu).filter((el) => el.offsetParent !== null);
  function open() {
    menu.hidden = false;
    html.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    t0 = performance.now();
    if (!REDUCE) {
      raf = requestAnimationFrame(spin);
      // the spheres fly into orbit, inner first (inner orbits are pulled hardest)
      gsap.fromTo($$('.menu__sphere', menu), { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.8, ease: 'back.out(1.6)', stagger: { each: 0.06, from: 'end' } });
      gsap.fromTo($$('.menu__ring, .menu__pulse', menu), { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' },
        { scale: 1, opacity: 0.55, duration: 0.9, ease: 'power3.out', stagger: { each: 0.05, from: 'end' } });
      gsap.fromTo($$('.menu__list li', menu), { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.035, delay: 0.05 });
    } else {
      spin(performance.now());
      cancelAnimationFrame(raf);
    }
    $('.menu__list a', menu).focus();
    track('chapter_menu_open');
  }
  function close() {
    cancelAnimationFrame(raf);
    menu.hidden = true;
    html.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  }
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables();
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  // hovering a chapter lights its orbit on the map
  $$('.menu__list a', menu).forEach((a) => {
    const key = a.dataset.chapter;
    const lit = $$(`[data-ring="${key}"], [data-sphere="${key}"]`, menu);
    const on = () => { if (!lit.length) return; menu.classList.add('is-focus'); lit.forEach((el) => el.classList.add('is-on')); };
    const off = () => { menu.classList.remove('is-focus'); lit.forEach((el) => el.classList.remove('is-on')); };
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    a.addEventListener('pointerleave', off); a.addEventListener('blur', off);
  });
}

/* ------------------------------------------------------------- cursor + magnets (gravity, made tangible) */
function initCursor() {
  if (!FINE || REDUCE) return;
  const c = document.createElement('div');
  c.className = 'cursor';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  html.classList.add('has-cursor');
  const x = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3.out' });
  const y = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3.out' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); c.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
  addEventListener('pointerdown', () => c.classList.add('is-down'));
  addEventListener('pointerup', () => c.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    c.classList.toggle('is-link', !!e.target.closest('a, button, [data-magnet], .rh-row, .chip, input, textarea'));
  });

  // magnets: buttons lean toward the cursor, like a body pulled by gravity
  $$('[data-magnet], [data-magnet-soft]').forEach((el) => {
    const k = el.hasAttribute('data-magnet-soft') ? 0.08 : 0.28;
    const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - (r.left + r.width / 2)) * k);
      my((e.clientY - (r.top + r.height / 2)) * k);
    });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
}

/* ------------------------------------------------------------- page transition: MMAG's yellow square */
function initVeil() {
  const veil = $('.veil');
  if (!veil) return;
  const logo = $('[data-logo]');

  // arrival: the square shrinks back into the logo tile in the nav
  if (html.classList.contains('is-arriving')) {
    const S = Math.max(innerWidth, innerHeight) * 1.5;
    const r = logo ? logo.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const tx = r.left + r.width / 2 - innerWidth / 2;
    const ty = r.top + r.height / 2 - innerHeight / 2;
    gsap.to(veil, {
      x: tx, y: ty, scale: Math.max(r.width, 1) / S, duration: 0.55, ease: 'power3.inOut', delay: 0.05,
      onComplete() {
        gsap.to(veil, { autoAlpha: 0, duration: 0.15, onComplete() { html.classList.remove('is-arriving'); gsap.set(veil, { clearProps: 'all' }); } });
      },
    });
  }
  addEventListener('pageshow', (e) => { if (e.persisted) { html.classList.remove('is-arriving'); gsap.set(veil, { clearProps: 'all' }); } });

  // leaving: the square grows from what was clicked
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || /^(mailto|tel):/.test(a.href)) return;
    if (url.pathname === location.pathname && url.hash) return; // in-page anchor
    if (REDUCE) return;
    e.preventDefault();
    try { sessionStorage.setItem('mmag-veil', '1'); } catch (err) { /* private mode */ }
    const r = a.getBoundingClientRect();
    const cx = e.clientX || r.left + r.width / 2;
    const cy = e.clientY || r.top + r.height / 2;
    const S = Math.max(innerWidth, innerHeight) * 1.5;
    gsap.set(veil, { visibility: 'visible', width: S, height: S, left: cx - S / 2, top: cy - S / 2, x: 0, y: 0, scale: 24 / S, autoAlpha: 1 });
    gsap.to(veil, { scale: 1, duration: 0.45, ease: 'power3.in', onComplete: () => { location.href = url.href; } });
  });
}

/* ------------------------------------------------------------- reveals */
function initReveals() {
  if (REDUCE || !gsap) return;
  const SplitText = window.SplitText;
  document.fonts.ready.then(() => {
    // headings: masked lines rise into place
    $$('[data-split]').forEach((el) => {
      if (el.closest('.film')) return; // the home hero has its own choreography
      SplitText.create(el, {
        type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 108, duration: 1.05, ease: 'power3.out', stagger: 0.09, delay: html.classList.contains('is-arriving') ? 0.45 : 0.1 }),
      });
    });
  });
  $$('[data-reveal-line]').forEach((el) => {
    ScrollTrigger.create({
      trigger: el, start: 'top 88%', once: true,
      onEnter: () => gsap.fromTo(el, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', onStart: () => el.classList.add('is-in') }),
    });
  });
  $$('[data-reveal-group]').forEach((g) => {
    if (g.closest('.film')) return; // film panels are revealed by film.js
    const kids = Array.from(g.children);
    ScrollTrigger.create({
      trigger: g, start: 'top 85%', once: true,
      onEnter: () => gsap.fromTo(kids, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out', stagger: 0.07, onStart() { kids.forEach((k) => k.classList.add('is-in')); } }),
    });
  });
}

/* ------------------------------------------------------------- counters: real numbers count up once, when seen */
export function formatCount(v, el) {
  const dec = +(el.dataset.decimals || 0);
  const n = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN');
  return n + (el.dataset.suffix || '');
}
function initCounters() {
  const els = $$('[data-count]').filter((el) => !el.closest('.film'));
  if (REDUCE || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      const el = en.target;
      const o = { v: +(el.dataset.from || 0) };
      gsap.to(o, { v: +el.dataset.count, duration: 1.8, ease: 'power2.out', onUpdate: () => { el.textContent = formatCount(o.v, el); } });
    });
  }, { threshold: 0.6 });
  els.forEach((el) => io.observe(el));
}

/* ------------------------------------------------------------- small SVG universes, all on one clock */
function initOrbiters() {
  const svgs = $$('[data-mini], [data-rhythm]');
  if (!svgs.length) return;
  const items = svgs.map((svg) => ({
    svg, visible: false, fast: 1,
    ellipse: svg.hasAttribute('data-mini'),
    dots: $$('[data-orbit]', svg).map((d) => ({ d, i: +d.dataset.orbit, r: +d.dataset.r })),
  }));
  const place = (it, t) => {
    it.dots.forEach(({ d, i, r }) => {
      const a = ORBIT_PHASE[i] + orbitSpeed(i) * t * it.fast;
      d.setAttribute('cx', (r * Math.cos(a)).toFixed(2));
      d.setAttribute('cy', (r * (it.ellipse ? 0.36 : 1) * Math.sin(a)).toFixed(2));
    });
  };
  items.forEach((it) => place(it, 0));
  if (REDUCE) return;
  // a card's lit spheres orbit faster on hover: attention speeds the system up
  items.forEach((it) => {
    const card = it.svg.closest('.ccard');
    if (!card) return;
    card.addEventListener('pointerenter', () => gsap.to(it, { fast: 3, duration: 0.6 }));
    card.addEventListener('pointerleave', () => gsap.to(it, { fast: 1, duration: 0.8 }));
  });
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    const it = items.find((x) => x.svg === en.target);
    if (it) it.visible = en.isIntersecting;
  }));
  items.forEach((it) => io.observe(it.svg));
  // each item keeps its own clock so speeding up never jumps
  items.forEach((it) => { it.t = 0; });
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    items.forEach((it) => {
      if (!it.visible) return;
      it.t += dt * it.fast;
      it.dots.forEach(({ d, i, r }) => {
        const a = ORBIT_PHASE[i] + orbitSpeed(i) * it.t;
        d.setAttribute('cx', (r * Math.cos(a)).toFixed(2));
        d.setAttribute('cy', (r * (it.ellipse ? 0.36 : 1) * Math.sin(a)).toFixed(2));
      });
    });
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

/* ------------------------------------------------------------- the orbit rhythm legend (Momentum, orbit chapters) */
function initRhythm() {
  const svg = $('.rh--live');
  const rows = $$('[data-rhythm-legend] .rh-row');
  if (!svg || !rows.length) return;
  const set = (key) => {
    svg.classList.toggle('has-focus', !!key);
    $$('[data-key]', svg).forEach((el) => el.classList.toggle('is-focus', el.dataset.key === key));
    rows.forEach((r) => r.classList.toggle('is-on', r.dataset.key === key));
  };
  rows.forEach((r) => {
    r.addEventListener('pointerenter', () => set(r.dataset.key));
    r.addEventListener('focus', () => set(r.dataset.key));
    r.addEventListener('pointerleave', () => set(null));
    r.addEventListener('blur', () => set(null));
  });
}

/* ------------------------------------------------------------- stacks: earlier cards settle back as the next arrives */
function initStacks() {
  if (REDUCE) return;
  [['[data-stack] > .quote'], ['[data-insights] > .insight a']].forEach(([sel]) => {
    const cards = $$(sel);
    cards.forEach((card, n) => {
      const next = cards[n + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.94, opacity: 0.55, ease: 'none',
        scrollTrigger: { trigger: next.closest('li, figure') || next, start: 'top 85%', end: 'top 25%', scrub: true },
      });
    });
  });
}

/* ------------------------------------------------------------- Gravity page: the square tile becomes a sphere (Define) */
function initDefine() {
  const shape = $('.define__shape');
  if (!shape) return;
  if (REDUCE) { shape.setAttribute('rx', 44); return; }
  const o = { rx: 0, rot: 0 };
  gsap.to(o, {
    rx: 44, rot: 90, ease: 'none',
    scrollTrigger: { trigger: '[data-define]', start: 'top 75%', end: 'center 45%', scrub: 0.6 },
    onUpdate: () => { shape.setAttribute('rx', o.rx.toFixed(2)); shape.setAttribute('transform', `rotate(${o.rot.toFixed(1)})`); },
  });
}

/* ------------------------------------------------------------- About: the path between Pune and the USA draws in */
function initReach() {
  const p = $('.reach__path');
  if (!p || REDUCE) return;
  gsap.to(p, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '[data-reach]', start: 'top 80%', end: 'top 25%', scrub: 0.6 } });
}

/* ------------------------------------------------------------- team names: orbit lines become underlines */
function initPeople() {
  const people = $$('.person');
  if (!people.length) return;
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-drawn'); io.unobserve(en.target); }
  }), { threshold: 0.5 });
  people.forEach((p, n) => { p.style.setProperty('--d', n % 5); io.observe(p); });
}

/* ------------------------------------------------------------- hover-lit service cards */
function initSpot() {
  $$('[data-spot]').forEach((el) => el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* ------------------------------------------------------------- draggable gallery */
function initDrag() {
  $$('[data-drag]').forEach((el) => {
    let down = false, sx = 0, sl = 0, moved = 0;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = el.scrollLeft; el.classList.add('is-dragging'); });
    addEventListener('pointermove', (e) => { if (!down) return; moved = Math.abs(e.clientX - sx); el.scrollLeft = sl - (e.clientX - sx); });
    addEventListener('pointerup', () => { down = false; el.classList.remove('is-dragging'); });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') el.scrollBy({ left: el.clientWidth * 0.6, behavior: 'smooth' });
      if (e.key === 'ArrowLeft') el.scrollBy({ left: -el.clientWidth * 0.6, behavior: 'smooth' });
    });
    el.addEventListener('click', (e) => { if (moved > 6) e.preventDefault(); }, true);
  });
}

/* ------------------------------------------------------------- S10: client logos orbit the heading; hover pauses the orbit */
function initLogoOrbit() {
  const wrap = $('[data-logo-orbit-wrap]');
  if (!wrap) return;
  const logos = $$('[data-logo-orbit]', wrap);
  const n = logos.length;
  const speed = { v: 1 };
  let t = 0, raf = 0, last = performance.now(), visible = false;
  const place = () => {
    const w = wrap.clientWidth, h = wrap.clientHeight;
    const rx = Math.min(w * 0.44, 620), ry = h * 0.36;
    logos.forEach((el, k) => {
      const a = (k / n) * Math.PI * 2 + t * 0.12;
      const depth = (Math.sin(a) + 1) / 2; // 0 = back, 1 = front
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(0.78 + depth * 0.32).toFixed(3)})`;
      el.style.opacity = (0.45 + depth * 0.55).toFixed(2);
      el.style.zIndex = depth > 0.5 ? 3 : 1;
    });
  };
  place();
  addEventListener('resize', place);
  if (REDUCE) return;
  wrap.addEventListener('pointerenter', () => gsap.to(speed, { v: 0, duration: 0.6 }));
  wrap.addEventListener('pointerleave', () => gsap.to(speed, { v: 1, duration: 0.8 }));
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt * speed.v;
    place();
    if (visible) raf = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }).observe(wrap);
}

/* ------------------------------------------------------------- Work: filter by sphere and industry (Flip) */
function initFilters() {
  const grid = $('[data-flip-grid]');
  if (!grid) return;
  const cards = $$('.ccard', grid);
  const empty = $('[data-empty]');
  let sphere = 'all', industry = null;
  const apply = () => {
    const Flip = window.Flip;
    const state = Flip && !REDUCE ? Flip.getState(cards) : null;
    let shown = 0;
    cards.forEach((c) => {
      const ok = (sphere === 'all' || c.dataset.spheres.split(' ').includes(sphere)) && (!industry || c.dataset.industry === industry);
      c.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    empty.hidden = shown > 0;
    if (state) {
      Flip.from(state, {
        duration: 0.6, ease: 'power3.inOut', absolute: true, scale: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5 }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.35 }),
      });
    }
    ScrollTrigger && ScrollTrigger.refresh();
  };
  $$('[data-filter-sphere]').forEach((b) => b.addEventListener('click', () => {
    sphere = b.dataset.filterSphere;
    $$('[data-filter-sphere]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    apply();
  }));
  $$('[data-filter-industry]').forEach((b) => b.addEventListener('click', () => {
    industry = industry === b.dataset.filterIndustry ? null : b.dataset.filterIndustry;
    $$('[data-filter-industry]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.filterIndustry === industry)));
    apply();
  }));
}

/* ------------------------------------------------------------- start */
export function initUI() {
  if (!gsap) { html.classList.add('no-gsap'); return; }
  gsap.registerPlugin(ScrollTrigger, window.SplitText, window.CustomEase, window.Flip);
  initAnalytics();
  initNav();
  initMenu();
  initCursor();
  initVeil();
  initReveals();
  initCounters();
  initOrbiters();
  initRhythm();
  initStacks();
  initDefine();
  initReach();
  initPeople();
  initSpot();
  initDrag();
  initFilters();
  initLogoOrbit();
  try { sessionStorage.setItem('mmag-seen', '1'); } catch (e) { /* private mode */ }
}
