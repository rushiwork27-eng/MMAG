/* =====================================================================
   Chapter heroes: one small universe per page, framed for that chapter.
     Gravity      the brand with its orbits; gravity pulses outward
     Design…      that discipline's sphere, close, on its orbit
     Momentum     the whole system travelling along the yellow path
     Contact      the figure matte, its pieces scattered, waiting
   ===================================================================== */
import { createUniverse } from './universe.js';
import { REDUCE } from './ui.js';

const gsap = window.gsap;
const ORBIT_KEYS = ['design', 'technology', 'story', 'performance'];
const IN_ORBIT = { scatter: 0, morph: 1, orbitDraw: 1, drift: 0, map: 0 };

export async function initScenes() {
  const hero = document.querySelector('[data-scene-hero]');
  if (!hero) return;
  const canvas = hero.querySelector('canvas');
  const key = hero.dataset.sceneHero;
  const api = await createUniverse(canvas, { mode: ORBIT_KEYS.includes(key) ? 'single' : key === 'retainers' ? 'system' : 'film' });
  const st = api.state;
  const m = api.isMobile;

  if (key === 'strategy') {
    Object.assign(st, IN_ORBIT, { camX: 0, camY: 3.6, camZ: 22, tgtY: 0, shiftX: m ? 0 : 0.2, shiftY: m ? 0.1 : 0 });
    if (!REDUCE) gsap.fromTo(st, { pulse: 0 }, { pulse: 1, duration: 3.4, ease: 'power1.out', repeat: -1, repeatDelay: 0.6 });
  } else if (ORBIT_KEYS.includes(key)) {
    const i = ORBIT_KEYS.indexOf(key);
    const p = api.presentPose(i, 1);
    // framed a little wider than on the home page, so the sphere and its brand both read
    const k = 1.12;
    Object.assign(st, IN_ORBIT, p, {
      camX: p.tgtX + (p.camX - p.tgtX) * k, camY: p.tgtY + (p.camY - p.tgtY) * k, camZ: p.tgtZ + (p.camZ - p.tgtZ) * k,
      tgtY: p.tgtY + 0.8, // frame the sphere and the brand behind it together
      ['focus' + i]: 1, shiftX: m ? 0 : 0.24, shiftY: m ? 0.12 : 0,
    });
    if (!REDUCE) {
      // as the visitor reads on, the camera eases back and the sphere rejoins its orbit
      gsap.to(st, { camZ: st.camZ + 3.5, camY: st.camY + 1.2, ['focus' + i]: 0.6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 } });
    }
  } else if (key === 'retainers') {
    Object.assign(st, IN_ORBIT, { gold: 1, travel: 0.55, trails: 1, camX: 2.6, camY: 2.6, camZ: 34, tgtX: 2.6, tgtY: 1.6, shiftX: m ? 0 : 0.2, shiftY: m ? 0.08 : 0 });
    if (!REDUCE) gsap.to(st, { travel: 1, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.8 } });
  } else if (key === 'contact') {
    Object.assign(st, { camX: 0, camY: 0.9, camZ: 18, tgtY: 0.35, shiftX: m ? 0 : 0.28, shiftY: m ? 0.14 : 0, drift: 0.45, scatter: 0.82 });
    document.addEventListener('mmag:sent', () => {
      // the visitor's brand turns gold and its pieces are pulled into orbit
      const to = { gold: 1, scatter: 0, morph: 1, orbitDraw: 1, drift: 0 };
      if (REDUCE) { Object.assign(st, to); api.renderOnce(); } else gsap.to(st, { ...to, duration: 2.6, ease: 'power2.inOut' });
    });
  }

  if (REDUCE) {
    st.spin = 0;
    api.renderOnce();
  } else {
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && !document.hidden) api.start(); else api.stop(); });
    io.observe(hero);
    document.addEventListener('visibilitychange', () => { if (document.hidden) api.stop(); });
  }
  requestAnimationFrame(() => canvas.classList.add('is-on'));
}
