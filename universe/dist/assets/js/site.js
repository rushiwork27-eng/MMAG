/* =====================================================================
   Entry point for every page.
   1. Global UI (nav, menu, cursor, page transition, reveals) and the form.
   2. The 3D: the film on the home page, a small hero universe on chapter pages.
   Three.js is only fetched on pages that need it.
   ===================================================================== */
import { initUI } from './ui.js';
import { initForms } from './form.js';

const html = document.documentElement;
const page = html.dataset.page;

initUI();
initForms();

function webgl() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

/* First-visit loader on the home page: an honest count of real steps
   (fonts, the 3D engine, the scene, the first frame). The square tile becomes a sphere as it fills. */
function makeLoader() {
  const el = document.querySelector('.loader');
  const on = !!el && html.classList.contains('is-first') && getComputedStyle(el).display !== 'none';
  const mark = el && el.querySelector('.loader__mark');
  const count = el && el.querySelector('[data-count-load]');
  const o = { v: 0 };
  let finished = null;
  const paint = () => { count.textContent = Math.round(o.v); mark.style.borderRadius = `${(o.v / 2).toFixed(1)}%`; };
  const api = {
    to(v) { if (on && window.gsap) window.gsap.to(o, { v: Math.max(o.v, v), duration: 0.6, ease: 'power2.out', onUpdate: paint }); },
    done() {
      if (!on || !window.gsap) { if (el) el.hidden = true; return Promise.resolve(); }
      if (!finished) {
        finished = new Promise((resolve) => {
          window.gsap.to(o, { v: 100, duration: 0.5, ease: 'power2.out', onUpdate: paint, onComplete() {
            window.gsap.to(el, { autoAlpha: 0, duration: 0.6, ease: 'power2.inOut', onComplete() { el.hidden = true; resolve(); } });
          } });
        });
      }
      return finished;
    },
  };
  // never hold the visitor for more than a few seconds: the poster is ready underneath
  setTimeout(() => api.done(), 7000);
  return api;
}

if (page === 'home') {
  const loader = makeLoader();
  document.fonts.ready.then(() => loader.to(25));
  if (!webgl()) {
    html.classList.add('no-webgl');
    loader.done();
  } else {
    loader.to(10);
    import('./film.js')
      .then((m) => { loader.to(60); return m.initFilm(loader); })
      .catch((err) => { console.warn('3D unavailable, showing the poster', err); html.classList.add('no-webgl'); loader.done(); });
  }
} else if (document.querySelector('[data-scene-hero]')) {
  if (!webgl()) html.classList.add('no-webgl');
  else import('./scenes.js').then((m) => m.initScenes()).catch((err) => { console.warn('3D unavailable', err); html.classList.add('no-webgl'); });
}
