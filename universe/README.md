# MMAG website v3: "A Universe in Motion"

The client's brand is a faceless figure at the centre of its own universe. Four glass spheres are MMAG's disciplines (Design, Technology, Story, Performance, outer to inner). Strategy is the gravity that holds them in orbit; MMAG itself is never drawn as an object, only as the purple paths and the yellow path of momentum.

## Folders
| Path | What it is |
|---|---|
| `build/content.py` | Every word on the site (from `build-pack/02-copy-deck.md` and the live case studies). Edit copy here. |
| `build/build.py` | Turns content + templates into `dist/`. Run `python3 build.py` from `build/`. |
| `build/make_release.sh` | Builds and zips a release into `releases/`. |
| `src/assets/css/main.css` | The one stylesheet (tokens at the top). |
| `src/assets/js/universe.js` | The Three.js scene: figure, shards → spheres, orbits, gravity pulse, path, trails. One `state` object drives it. |
| `src/assets/js/film.js` | Home page: the master scroll timeline (S1–S9), 3D-anchored labels, "sphere opens up" portals, HUD, S12. |
| `src/assets/js/scenes.js` | The small 3D hero on Gravity, the four orbit chapters, Momentum and Contact. |
| `src/assets/js/ui.js` | Nav, chapters menu, cursor and magnets, yellow-square page transition, reveals, counters, SVG mini-universes, filters. |
| `src/assets/js/form.js` | The brief form. |
| `src/assets/js/config.js` | Settings: form endpoint, email, GA4, frame-sequence flag. |
| `src/assets/vendor/gsap/` | GSAP 3.15.1 (core, ScrollTrigger, SplitText, CustomEase, Flip), served locally. |
| `dist/` | The built site. Upload this folder to the web root. |

## Run it locally
```bash
cd universe/build && python3 build.py
cd ../dist && python3 -m http.server 8000
# open http://localhost:8000
```
Opening `index.html` by double-click won't work (ES modules need a server, and paths start at `/`).

## Stack
- Plain HTML, CSS and JS modules. No framework, no npm install.
- Three.js 0.187.0 from jsDelivr (import map in every page head).
- GSAP 3.15.1, standard "no charge" licence (free for commercial use since GSAP joined Webflow).
- Fonts: Plus Jakarta Sans (self-hosted), Satoshi (Fontshare CDN).

## How the home film works
- One fixed canvas behind the page. One GSAP timeline, scrubbed by one ScrollTrigger over `#film`, tweens a plain `state` object. The render loop reads `state` every frame; the orbits keep turning over time even when the visitor stops scrolling.
- Each section's length is set in `build.py` with `style="--len:N"` (in vh). The timeline is written in vh, so changing a length re-times the film automatically.
- `prefers-reduced-motion`: no scrub. Each section shows one still of the scene.
- No WebGL (or the CDN is blocked): the poster image stays and all words still show.

## Before launch
- [ ] Replace every `[TBD: …]` placeholder (reply time, team members to show, Momentum onboarding / ownership / FAQ, privacy policy link, "What happened next" per case).
- [ ] Confirm the ⚠ items in the copy deck: client logo usage rights, the retainer rhythm per orbit, florist users (5,859+).
- [ ] Set `FORM_ENDPOINT` in `config.js` (until then, the form opens the visitor's email app).
- [ ] Confirm GA4 `G-9WNY7XF2FT` (it only loads on mmag.in).
- [ ] Sign off new structural copy: "In this orbit", "Its rhythm in a retainer", "Systems with … in orbit", "Next chapter", "This page drifted out of orbit.", "Back to the centre", "No system matches both filters yet."
- [ ] Optional real assets from `build-pack/03-assets-to-make.md`: drop `assets/video/orbit-<design|technology|performance>.mp4` into `src/assets/` and rebuild; the home portals switch from image to video automatically. Case hero images at `src/assets/img/work/<case-slug>.webp` replace the SVG universe on that case page.
- [ ] The figure is real-time 3D for now. A pre-rendered frame sequence (A3 in the asset list) can replace it later; `FIGURE_FRAMES` in `config.js` is reserved for that switch.
- [ ] Posters (`src/assets/img/poster/`) and the share image are rendered from the live 3D. Re-render them if the scene changes.
- [ ] Redirects for old URLs are in `dist/_redirects` (Netlify / Cloudflare) and `dist/.htaccess` (Apache / LiteSpeed).
