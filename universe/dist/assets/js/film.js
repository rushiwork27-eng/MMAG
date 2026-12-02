/* =====================================================================
   HOME: the film.
   One fixed canvas, one master GSAP timeline scrubbed by one ScrollTrigger.
   The timeline only tweens a plain `state` object; the render loop reads it.
   Timeline positions are in vh of scroll, measured from the sections, so the
   choreography below reads like a script:
     at('map', 0.5)  = halfway through the "map" section's pinned phase
     out('map')      = start of the 100vh transition from "map" to the next section
   ===================================================================== */
import { createUniverse, PATH, ALIGN_ANGLE } from './universe.js';
import { REDUCE, formatCount } from './ui.js';

const html = document.documentElement;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => 1 - Math.pow(1 - t, 3); // power3.out

/* Where the result labels ride on each orbit during "Alignment" (radians, opposite the aligned spheres). */
const RESULT_ANGLE = [3.5, 5.83, 4.3, 2.6];

/* Final "Your universe" (S12) state: the figure matte again, its pieces scattered, waiting. */
const CTA_STATE = {
  camX: 0, camY: 0.9, camZ: 18, tgtX: 0, tgtY: 0.35, tgtZ: 0, shiftX: 0.28, shiftY: 0,
  figure: 1, gold: 0, scatter: 0.82, morph: 0, drift: 0.45, map: 0, mapAlpha: 1, pulse: 0, orbitDraw: 0,
  focus0: 0, focus1: 0, focus2: 0, focus3: 0, align: 0, travel: 0, trails: 0, spheres: 1, ribbon: 1,
  lblShards: 0, lblOrbits: 0, lblResults: 0, portal0: 0, portal1: 0, portal2: 0, portal3: 0,
};

export async function initFilm(loader) {
  const canvas = $('#universe');
  const api = await createUniverse(canvas, {
    mode: 'film',
    state: { lblShards: 0, lblOrbits: 0, lblResults: 0, portal0: 0, portal1: 0, portal2: 0, portal3: 0, reel: 0, days: 0 },
  });
  loader.to(88);
  const st = api.state;
  const mobile = api.isMobile;

  /* ------------------------------------------------ sections, measured in vh */
  const scenes = $$('#film > .scene');
  let S = {};
  const measure = () => {
    const vh = innerHeight / 100;
    let off = 0;
    S = {};
    scenes.forEach((el) => {
      const len = el.offsetHeight / vh;
      S[el.dataset.scene] = { el, off, len, hold: Math.max(0, len - 100) };
      off += len;
    });
    return off;
  };
  const at = (k, f = 0) => S[k].off + S[k].hold * f;
  const out = (k) => S[k].off + S[k].hold;

  /* camera poses for the four orbit chapters: the sphere on one side, the words on the other */
  const SIDE = [-1, 1, -1, 1]; // -1: sphere on the left
  const pose = (i) => {
    const p = api.presentPose(i, SIDE[i]);
    return { ...p, shiftX: mobile ? 0 : SIDE[i] * 0.21, shiftY: mobile ? 0.12 : 0 };
  };

  /* ------------------------------------------------ the master timeline */
  let tl;
  const INITIAL = { ...st };
  function build() {
    const total = measure() - 100;
    Object.assign(st, INITIAL); // tweens read their start values from here, so start clean
    const s = (vars, pos, dur, e = 'none') => tl.to(st, { ...vars, duration: dur, ease: e }, pos);
    tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });

    // S1 · at rest: two pieces start drifting away (unspoken: pieces left alone are lost)
    s({ drift: 0.55, camZ: 14.6 }, at('hero'), S.hero.hold);
    s({ camZ: 13.4, camY: 0.55, shiftX: 0.1, drift: 1 }, out('hero'), 100, 'power1.inOut');

    // S2 · Discover: purple lines map the brand to each piece
    s({ map: 1 }, at('map'), S.map.hold * 0.85, 'power1.inOut');
    s({ lblShards: 1 }, at('map', 0.2), S.map.hold * 0.6);
    s({ camZ: 20, camY: 3.4, tgtY: 0, shiftX: 0, shiftY: mobile ? 0 : -0.07, lblShards: 0 }, out('map'), 100, 'power2.inOut');
    s({ mapAlpha: 0.4 }, out('map'), 100);
    s({ pulse: 1 }, out('map') + 40, 90, 'power1.out');

    // S3 · Define: gravity switches on, pieces are pulled into orbit and become spheres
    s({ scatter: 0 }, at('gravity'), S.gravity.hold * 0.72, 'power2.inOut');
    s({ morph: 1 }, at('gravity', 0.14), S.gravity.hold * 0.62, 'power1.inOut');
    s({ orbitDraw: 1 }, at('gravity', 0.05), S.gravity.hold * 0.6, 'power1.inOut');
    s({ mapAlpha: 0 }, at('gravity'), S.gravity.hold * 0.3);
    s({ lblOrbits: 1 }, at('gravity', 0.7), S.gravity.hold * 0.25);
    s({ lblOrbits: 0 }, out('gravity'), 30);
    s({ ...pose(0), focus0: 1, orbitAlpha: 0.35 }, out('gravity'), 100, 'power2.inOut');

    // S4–S7 · each orbit opens onto real work, then the camera moves inward to the next
    ['design', 'technology', 'story', 'performance'].forEach((k, i) => {
      s({ ['portal' + i]: 1 }, at(k, 0.04), S[k].hold * 0.42, 'power2.out');
      s({ ['portal' + i]: 0 }, out(k), 36, 'power2.in');
      if (k === 'story') s({ reel: 1 }, at(k), S[k].hold + 30);
      if (k === 'technology') s({ days: 1 }, at(k, 0.1), S[k].hold * 0.75);
      if (i < 3) s({ ...pose(i + 1), ['focus' + i]: 0, ['focus' + (i + 1)]: 1 }, out(k) + 10, 90, 'power2.inOut');
    });

    // S8 · Alignment: wide shot, the orbits line up and the brand turns gold
    s({ camX: 0, camY: 4.4, camZ: 24, tgtX: 0, tgtY: 0.2, tgtZ: 0, shiftX: 0, shiftY: mobile ? 0.12 : 0.05, focus3: 0, orbitAlpha: 1 }, out('performance') + 10, 90, 'power2.inOut');
    s({ align: 1 }, at('align'), S.align.hold * 0.5, 'power2.inOut');
    s({ gold: 1 }, at('align', 0.28), S.align.hold * 0.5, 'power1.inOut');
    s({ lblResults: 1 }, at('align', 0.55), S.align.hold * 0.35);

    // S9 · Momentum: pull far back; the whole system travels along the yellow path
    const half = PATH.length / 2;
    s({ lblResults: 0 }, out('align'), 30);
    s({ camX: PATH.x * half, camY: PATH.y * half + 1.2, camZ: 40, tgtX: PATH.x * half, tgtY: PATH.y * half, shiftY: mobile ? 0.1 : 0 }, out('align'), 100, 'power2.inOut');
    s({ travel: 1 }, at('momentum'), S.momentum.hold, 'power1.inOut');
    s({ trails: 1 }, at('momentum'), S.momentum.hold * 0.25);
    s({ align: 0 }, at('momentum', 0.05), S.momentum.hold * 0.45, 'power1.inOut');

    tl.set({}, {}, total); // the timeline is exactly as long as the scroll
    return total;
  }
  build();

  /* ------------------------------------------------ 3D-anchored labels and portals */
  const tags = $$('.tag3d').map((el) => ({ el, kind: el.dataset.anchor, i: +el.dataset.i, show: el.dataset.show, n: +el.dataset.n, w: 0, h: 0 }));
  const portals = $$('[data-portal]').map((el) => ({ el, i: +el.dataset.portal, img: el.querySelector('img, video'), track: el.querySelector('.portal__track') }));
  const dayCells = $$('.days__strip i');
  const dayNow = $('[data-day-now]');
  const sizes = () => {
    tags.forEach((t) => { t.w = t.el.offsetWidth; t.h = t.el.offsetHeight; });
    portals.forEach((p) => { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; if (p.track) p.span = p.track.scrollWidth - p.w; });
  };
  sizes();
  let lastDay = -1;

  api.onFrame(() => {
    const W = innerWidth, H = innerHeight;
    // labels
    tags.forEach((t) => {
      const v = clamp01(((st[t.show] || 0) - t.n * 0.12) / 0.45);
      if (v <= 0.001) { if (t.on !== false) { t.el.style.opacity = 0; t.on = false; } return; }
      t.on = true;
      let p, dx = 0, dy = 0;
      if (t.kind === 'sphere') {
        p = api.sphereScreen(t.i);
        const r = api.sphereRadius(t.i);
        dx = r + 14; dy = -t.h / 2;
        if (p.x + dx + t.w > W - 12) dx = -r - 14 - t.w; // flip to the other side near the edge
      } else {
        p = api.orbitScreen(t.i, RESULT_ANGLE[t.i]);
        dx = -t.w / 2; dy = -t.h / 2;
      }
      const x = Math.min(W - t.w - 8, Math.max(8, p.x + dx));
      const y = Math.min(H - t.h - 8, Math.max(8, p.y + dy));
      t.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      t.el.style.opacity = v;
      if (t.show === 'lblShards') t.el.style.clipPath = `inset(0 ${((1 - v) * 100).toFixed(1)}% 0 0 round 999px)`;
    });

    // portals: the sphere opens up into a card of real work, then closes back into the sphere
    portals.forEach((p) => {
      const v = clamp01(st['portal' + p.i]);
      if (v <= 0.001) { if (p.on !== false) { p.el.style.opacity = 0; p.on = false; if (p.img && p.img.pause) p.img.pause(); } return; }
      if (!p.on && p.img && p.img.play) p.img.play().catch(() => {});
      p.on = true;
      const c = api.sphereScreen(p.i);
      const r0 = api.sphereRadius(p.i);
      const e = ease(v);
      // the card's centre: on the sphere, kept inside the screen
      const cx = Math.min(W - p.w / 2 - 16, Math.max(p.w / 2 + 16, c.x));
      const cy = Math.min(H - p.h / 2 - 16, Math.max(p.h / 2 + 80, c.y));
      const left = cx - p.w / 2, top = cy - p.h / 2;
      // inset from the card's edges to the sphere's circle, eased to zero
      const iT = (c.y - r0 - top) * (1 - e), iB = (top + p.h - (c.y + r0)) * (1 - e);
      const iL = (c.x - r0 - left) * (1 - e), iR = (left + p.w - (c.x + r0)) * (1 - e);
      const rad = r0 + (22 - r0) * e;
      p.el.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
      p.el.style.clipPath = `inset(${iT.toFixed(1)}px ${iR.toFixed(1)}px ${iB.toFixed(1)}px ${iL.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      p.el.style.opacity = Math.min(1, v * 8);
      if (p.img && !p.track) p.img.style.transform = `scale(${(1.25 - 0.25 * e).toFixed(3)})`;
      if (p.track) p.track.style.transform = `translate3d(${(-st.reel * p.span).toFixed(1)}px, 0, 0)`;
    });

    // Technology: the 20-day build, day by day
    if (dayCells.length) {
      const d = Math.max(1, Math.round(st.days * 20));
      if (d !== lastDay) {
        dayCells.forEach((cell, n) => cell.classList.toggle('is-on', n < d));
        if (dayNow) dayNow.textContent = d;
        lastDay = d;
      }
    }
    // results never sit on top of each other: push overlapping labels apart vertically
    const res = [];
    tags.forEach((t) => {
      if (t.show !== 'lblResults' || !t.on) return;
      const m = /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(t.el.style.transform);
      if (m) res.push({ t, x: +m[1], y: +m[2] });
    });
    res.sort((a, b) => a.y - b.y);
    for (let a = 1; a < res.length; a++) {
      const A = res[a];
      for (let b = 0; b < a; b++) {
        const B = res[b];
        const overlapX = A.x < B.x + B.t.w + 8 && B.x < A.x + A.t.w + 8;
        if (overlapX && A.y < B.y + B.t.h + 8) A.y = B.y + B.t.h + 8;
      }
      A.t.el.style.transform = `translate3d(${A.x.toFixed(1)}px, ${A.y.toFixed(1)}px, 0)`;
    }
    hudFrame();
  });

  /* ------------------------------------------------ HUD: a miniature of the scene */
  const hud = $('[data-hud]');
  const hudSteps = $$('.hud__steps a', hud);
  const hudRings = $$('.hud__ring', hud);
  const hudDot = $('.hud__dot', hud);
  const HUD_R = [30, 23.5, 17, 10.5];
  let hudOrbit = -1, hudT = 0;
  function hudSet(step, orbit) {
    hudSteps.forEach((a, n) => a.classList.toggle('is-on', n === step));
    hudRings.forEach((r, n) => r.classList.toggle('is-on', n === orbit));
    hud.classList.toggle('is-defined', step >= 1 && st.orbitDraw > 0.5);
    hud.classList.toggle('is-gold', st.gold > 0.5);
    hudOrbit = orbit;
  }
  function hudFrame() {
    if (!hudDot) return;
    hudT += 1 / 60;
    if (hudOrbit < 0) { hudDot.setAttribute('r', 0); return; }
    const w = (Math.PI * 2) / 32 * Math.pow(HUD_R[hudOrbit] / HUD_R[0], -1.5) * 4;
    hudDot.setAttribute('r', 2.6);
    hudDot.setAttribute('cx', (HUD_R[hudOrbit] * Math.cos(hudT * w)).toFixed(2));
    hudDot.setAttribute('cy', (HUD_R[hudOrbit] * Math.sin(hudT * w)).toFixed(2));
  }
  scenes.forEach((el) => {
    ScrollTrigger.create({
      trigger: el, start: 'top 55%', end: 'bottom 55%',
      onToggle: (self) => { if (self.isActive) hudSet(+el.dataset.hud, el.dataset.orbit != null ? +el.dataset.orbit : -1); },
    });
  });
  ScrollTrigger.create({ trigger: '#film', start: 'top top', end: 'bottom 60%', onToggle: (self) => hud.classList.toggle('is-on', self.isActive) });
  hud.querySelector('.hud__map').addEventListener('click', () => {
    const cur = hudSteps.findIndex((a) => a.classList.contains('is-on'));
    hudSteps[(cur + 1) % hudSteps.length].click();
  });

  /* ------------------------------------------------ words */
  const words = splitWords($('#s-hero .hero__h1'));
  const momentumWords = splitWords($('#s-momentum [data-words]'));

  if (REDUCE) return stills();

  // the master scrub
  const master = ScrollTrigger.create({
    trigger: '#film', start: 'top top', end: 'bottom bottom', scrub: 1,
    onUpdate: (self) => tl.progress(self.progress),
    onRefresh: () => { const p = tl.progress(); build(); tl.progress(p); sizes(); },
  });

  // S1: the headline arrives, then its words drift apart like the pieces of the brand
  const enter = () => {
    gsap.from(words, {
      yPercent: 110, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: 0.05,
      // once in place, let the words leave their masks so they can drift freely
      onComplete: () => $$('#s-hero .hero__h1 .mask').forEach((m) => { m.style.overflow = 'visible'; }),
    });
    gsap.from(['#s-hero .hero__label', '#s-hero .cue'], { opacity: 0, y: 14, duration: 0.9, ease: 'power3.out', delay: 0.5, stagger: 0.1 });
  };
  loader.done().then(enter);
  const rnd = mulberry(11);
  const driftTl = gsap.timeline({ scrollTrigger: { trigger: '#s-hero', start: 'top top', end: () => `+=${S.hero.hold * innerHeight / 100}`, scrub: 0.8 } });
  words.forEach((w) => {
    driftTl.to(w, { x: (rnd() - 0.5) * 90, y: (rnd() - 0.7) * 70, rotation: (rnd() - 0.5) * 18, opacity: 0.18, ease: 'power1.in', duration: 1 }, rnd() * 0.25);
  });
  driftTl.to('#s-hero .hero__label', { opacity: 0, duration: 0.6 }, 0.2);

  // film copy: each section's words rise in as its stage arrives
  $$('#film [data-reveal-group]').forEach((g) => {
    const kids = Array.from(g.children);
    gsap.set(kids, { opacity: 0, y: 26 });
    ScrollTrigger.create({
      trigger: g.closest('.scene'), start: 'top 45%', end: 'bottom top',
      onEnter: () => gsap.to(kids, { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out', stagger: 0.07, overwrite: true, onStart: () => kids.forEach((k) => k.classList.add('is-in')) }),
      onLeaveBack: () => gsap.to(kids, { opacity: 0, y: 26, duration: 0.4, overwrite: true }),
    });
  });

  // S9: the tagline appears word by word as the system crosses the screen
  gsap.set(momentumWords, { opacity: 0.08 });
  gsap.timeline({ scrollTrigger: { trigger: '#s-momentum', start: 'top top', end: () => `+=${S.momentum.hold * 0.85 * innerHeight / 100}`, scrub: 0.6 } })
    .from('#s-momentum .line', { opacity: 0, y: 20, duration: 0.6 })
    .to(momentumWords, { opacity: 1, stagger: 0.5, duration: 0.6 }, 0.4)
    .from('#s-momentum .link', { opacity: 0, y: 12, duration: 0.5 });
  $$('#s-momentum [data-reveal-line]').forEach((el) => el.classList.add('is-in'));

  // counters inside the film are scroll-linked: the number builds as you read
  $$('#film .scene').forEach((sec) => {
    const nums = $$('[data-count]', sec).filter((el) => !el.closest('.days'));
    if (!nums.length) return;
    ScrollTrigger.create({
      trigger: sec, start: 'top 40%', end: () => `+=${Math.max(40, S[sec.dataset.scene].hold * 0.7) * innerHeight / 100}`, scrub: 0.5,
      onUpdate: (self) => nums.forEach((el) => {
        const from = +(el.dataset.from || 0), to = +el.dataset.count;
        el.textContent = formatCount(from + (to - from) * ease(self.progress), el);
      }),
    });
  });

  /* ------------------------------------------------ S12: your universe */
  const filmEnd = snapshot(1);
  const ctaTl = gsap.timeline({ paused: true }).fromTo(st, { ...filmEnd }, { ...CTA_STATE, shiftX: mobile ? 0 : 0.28, shiftY: mobile ? 0.12 : 0, duration: 1, ease: 'power2.inOut', immediateRender: false });
  let ctaTouched = false; // only take over the state once the visitor has actually reached S12
  ScrollTrigger.create({
    trigger: '#s-cta', start: 'top bottom', end: 'top 20%', scrub: 1,
    onUpdate: (self) => { if (self.progress > 0) ctaTouched = true; if (ctaTouched) ctaTl.progress(self.progress); },
  });
  document.addEventListener('mmag:sent', () => {
    // the visitor's brand turns gold and its pieces are pulled into orbit
    gsap.to(st, { gold: 1, scatter: 0, morph: 1, orbitDraw: 1, drift: 0, duration: 2.6, ease: 'power2.inOut' });
  });

  /* ------------------------------------------------ only render when the universe can be seen */
  const proof = $('#s-proof');
  const cta = $('#s-cta');
  const vis = { film: true, cta: false };
  const io = new IntersectionObserver((es) => {
    es.forEach((en) => { vis[en.target === cta ? 'cta' : 'film'] = en.isIntersecting; });
    const show = vis.film || vis.cta;
    html.classList.toggle('canvas-off', !show);
    if (show && !document.hidden) api.start(); else api.stop();
  });
  io.observe($('#film'));
  io.observe(cta);
  document.addEventListener('visibilitychange', () => { if (document.hidden) api.stop(); else if (vis.film || vis.cta) api.start(); });
  addEventListener('resize', () => { sizes(); });
  void proof;

  // first frame, then reveal the canvas over the poster
  tl.progress(master.progress || 0);
  api.start();
  requestAnimationFrame(() => requestAnimationFrame(() => { html.classList.add('is-3d'); loader.to(100); }));

  function snapshot(p) {
    const keep = tl.progress();
    tl.progress(p);
    const snap = { ...st };
    tl.progress(keep);
    delete snap.spin;
    return snap;
  }

  /* ------------------------------------------------ reduced motion: a sequence of stills, no movement */
  function stills() {
    st.spin = 0;
    const still = { hero: () => 0, map: () => at('map', 1), gravity: () => at('gravity', 1), design: () => at('design', 0.5),
      technology: () => at('technology', 0.5), story: () => at('story', 0.5), performance: () => at('performance', 0.5),
      align: () => at('align', 1), momentum: () => at('momentum', 1) };
    const show = (key) => { tl.seek(still[key]()); api.renderOnce(); };
    scenes.forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 50%', end: 'bottom 50%', onToggle: (self) => { if (self.isActive) show(el.dataset.scene); } }));
    ScrollTrigger.create({ trigger: '#s-cta', start: 'top 50%', onEnter: () => { Object.assign(st, CTA_STATE, { shiftX: mobile ? 0 : 0.28 }); api.renderOnce(); } });
    document.addEventListener('mmag:sent', () => { Object.assign(st, { gold: 1, scatter: 0, morph: 1, orbitDraw: 1 }); api.renderOnce(); });
    $$('#film [data-count]').forEach((el) => { el.textContent = formatCount(+el.dataset.count, el); });
    dayCells.forEach((c) => c.classList.add('is-on'));
    show('hero');
    html.classList.add('is-3d');
    loader.to(100);
    loader.done();
  }
}

/* wrap each word in a span, keeping the text readable to screen readers */
function splitWords(el) {
  if (!el) return [];
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.innerHTML = text.split(/\s+/).map((w) => `<span class="mask" style="display:inline-block" aria-hidden="true"><span class="word">${w}</span></span>`).join(' ');
  return $$('.word', el);
}

function mulberry(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
