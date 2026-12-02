"""Build the MMAG "Universe in Motion" site into universe/dist.

Usage:   python3 build.py            (from universe/build/)
Output:  ../dist/   a static folder. Serve it from the web root (paths start with /).

How it works: every page is a Python function that returns HTML. Shared parts (head, nav,
chapters menu, footer) are functions too, so a change in one place reaches every page.
All words come from content.py. Images and scripts are copied from ../src/assets.
"""
import html
import json
import os
import shutil
import sys
from datetime import date

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import content as C  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, "..", "src"))
DIST = os.path.normpath(os.path.join(HERE, "..", "dist"))
VERSION = os.environ.get("MMAG_VERSION", "dev")
THREE = "0.187.0"

E = html.escape
CASE = {c["slug"]: c for c in C.CASES}
PAGES = []  # (url, priority) for the sitemap

ARROW = '<svg class="i-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'


# ------------------------------------------------------------------ helpers
def t(value):
    """Render copy. TBD items become a visible placeholder."""
    if isinstance(value, dict) and "tbd" in value:
        return f'<mark class="tbd">[TBD: {E(value["tbd"])}]</mark>'
    if isinstance(value, (tuple, list)):
        return "".join(t(v) for v in value)
    return E(value)


_size_cache = {}


def img_size(rel):
    if rel not in _size_cache:
        with Image.open(os.path.join(SRC, "assets", "img", rel)) as im:
            _size_cache[rel] = im.size
    return _size_cache[rel]


def img(rel, alt, cls="", sizes="100vw", lazy=True, extra=""):
    w, h = img_size(rel)
    load = ' loading="lazy" decoding="async"' if lazy else ' fetchpriority="high"'
    c = f' class="{cls}"' if cls else ""
    return f'<img{c} src="/assets/img/{rel}" width="{w}" height="{h}" alt="{E(alt)}" sizes="{sizes}"{load}{extra}>'


def asset_exists(rel):
    return os.path.exists(os.path.join(SRC, "assets", rel))


def link_arrow(href, text, cls="link", attrs=""):
    return f'<a class="{cls}" href="{href}"{attrs}><span>{E(text)}</span>{ARROW}</a>'


SPHERE_KEYS = ["design", "technology", "story", "performance"]


def mini_universe(lit, cls="mini", label=None, gold=True):
    """A small SVG of the system: four orbits, the brand at the centre, lit spheres for the disciplines used.
    Spheres are positioned and moved by ui.js (Kepler speeds), so the SVG only declares them."""
    rings, dots = [], []
    for i, key in enumerate(SPHERE_KEYS):
        r = [92, 72, 54, 37][i]
        on = key in lit
        rings.append(f'<ellipse class="mini__ring{" is-lit" if on else ""}" cx="0" cy="0" rx="{r}" ry="{r * .36:.1f}"/>')
        dots.append(f'<circle class="mini__sphere mini__sphere--{key}{" is-lit" if on else ""}" r="{[7, 6.2, 5.6, 5][i] if on else 2.6}" '
                    f'data-orbit="{i}" data-r="{r}" cx="{r}" cy="0"/>')
    fig = "is-gold" if gold else "is-clay"
    aria = f'role="img" aria-label="{E(label)}"' if label else 'aria-hidden="true"'
    return (f'<svg class="{cls}" viewBox="-104 -52 208 104" {aria} data-mini>'
            f'<g transform="rotate(-12)">{"".join(rings)}'
            f'<g class="mini__figure {fig}"><circle cx="0" cy="-8.5" r="4.4"/><path d="M-7 10c0-8 3-13 7-13s7 5 7 13z"/></g>'
            f'{"".join(dots)}</g></svg>')


def sphere_dot(key):
    return f'<i class="dot dot--{key}" aria-hidden="true"></i>'


# ------------------------------------------------------------------ shared chrome
def head(title, desc, path, page, extra=""):
    url = C.SITE + path
    og = "/assets/img/poster/og.jpg"
    return f"""<!doctype html>
<html lang="en-IN" data-page="{page}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MMAG">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{C.SITE}{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAF9F5">
<link rel="icon" href="/assets/img/logo/favicon-32.png" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/logo/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/plus-jakarta-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&amp;display=swap">
<link rel="stylesheet" href="/assets/css/main.css?v={VERSION}">
<script>
/* Runs before paint: motion preference, first visit, and the arrival half of the page transition. */
(function (d) {{
  var h = d.documentElement, s = null;
  try {{ s = window.sessionStorage; }} catch (e) {{}}
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) h.classList.add('reduce');
  if (s && s.getItem('mmag-veil') === '1') {{ h.classList.add('is-arriving'); s.removeItem('mmag-veil'); }}
  if (!s || !s.getItem('mmag-seen')) h.classList.add('is-first');
  h.classList.add('js');
}})(document);
</script>
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@{THREE}/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@{THREE}/examples/jsm/"}}}}</script>
<script defer src="/assets/vendor/gsap/gsap.min.js"></script>
<script defer src="/assets/vendor/gsap/ScrollTrigger.min.js"></script>
<script defer src="/assets/vendor/gsap/SplitText.min.js"></script>
<script defer src="/assets/vendor/gsap/CustomEase.min.js"></script>
<script defer src="/assets/vendor/gsap/Flip.min.js"></script>
<script type="module" src="/assets/js/site.js?v={VERSION}"></script>
{extra}</head>
"""


def nav(where=None):
    here = f'<span class="nav__where" aria-hidden="true">{E(where)}</span>' if where else ""
    return f"""<a class="skip" href="#main">Skip to content</a>
<div class="veil" aria-hidden="true"></div>
<header class="nav" data-nav>
  <a class="nav__logo" href="/" aria-label="MMAG, home" data-logo>{img("logo/mmag-logo.png", "", "nav__mark", "40px", lazy=False)}</a>
  {here}
  <div class="nav__actions">
    <button class="nav__chapters" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>
      <span>Chapters</span>
      <svg class="nav__rings" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.5"/><circle r="6.5"/><circle r="2.2" class="nav__core"/></svg>
    </button>
    <a class="btn btn--yellow nav__cta" href="/contact-us/" data-magnet data-track="cta_click" data-track-where="nav">Start a project</a>
  </div>
</header>
{menu()}"""


def menu():
    items = []
    for key, label, url in C.CHAPTERS:
        dot = sphere_dot(key) if key in SPHERE_KEYS or key == "strategy" else '<i class="dot dot--none" aria-hidden="true"></i>'
        items.append(f'<li><a href="{url}" data-chapter="{key}">{dot}<span>{E(label)}</span></a></li>')
    # the map: the five orbit chapters around the brand
    rings = []
    for i, key in enumerate(SPHERE_KEYS):
        r = [200, 156, 116, 80][i]
        rings.append(f'<circle class="menu__ring" r="{r}" data-ring="{key}"/>'
                     f'<g class="menu__orbit" data-orbit="{i}"><circle class="menu__sphere menu__sphere--{key}" r="{[15, 13, 12, 11][i]}" cx="{r}" cy="0" data-sphere="{key}"/></g>')
    socials = " ".join(f'<a href="{u}" rel="noopener" target="_blank">{n}</a>' for n, u in C.SOCIALS)
    return f"""<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Chapters" hidden>
  <div class="menu__map" aria-hidden="true">
    <svg viewBox="-220 -220 440 440">
      <circle class="menu__pulse" r="40" data-ring="strategy"/>
      {"".join(rings)}
      <g class="menu__figure"><circle cx="0" cy="-14" r="8"/><path d="M-13 18c0-15 6-24 13-24s13 9 13 24z"/></g>
    </svg>
  </div>
  <nav class="menu__list" aria-label="Chapters"><ol>{"".join(items)}</ol></nav>
  <div class="menu__foot"><a href="mailto:{C.EMAIL}">{C.EMAIL}</a><a href="tel:{C.PHONE_HREF}">{C.PHONE}</a><span class="menu__socials">{socials}</span></div>
  <button class="menu__close" type="button" data-menu-close><span>Close</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
</div>"""


def footer(cta=True):
    chapters = "".join(f'<li><a href="{u}">{E(n)}</a></li>' for _, n, u in C.CHAPTERS)
    socials = "".join(f'<li><a href="{u}" rel="noopener" target="_blank">{n}</a></li>' for n, u in C.SOCIALS)
    cta_html = f"""<div class="foot__cta">
    <h2 class="foot__q">{E(C.CTA["h2"])}</h2>
    <a class="btn btn--yellow btn--lg" href="/contact-us/" data-magnet data-track="cta_click" data-track-where="footer">Start a project</a>
  </div>""" if cta else ""
    return f"""<footer class="foot">
  {cta_html}
  <p class="foot__tagline" aria-label="{E(C.TAGLINE)}"><span>Where Brands</span> <span>Gain Momentum.</span></p>
  <div class="foot__grid">
    <nav aria-label="Chapters"><ul class="foot__list">{chapters}</ul></nav>
    <address class="foot__contact">
      <span>{E(C.ADDRESS)}</span>
      <a href="mailto:{C.EMAIL}">{C.EMAIL}</a>
      <a href="tel:{C.PHONE_HREF}">{C.PHONE}</a>
    </address>
    <ul class="foot__list foot__social">{socials}</ul>
  </div>
  <p class="foot__legal">© 2026 MMAG. {t(C.TBD("privacy policy link"))}</p>
  <p class="sr-only" data-reduced-note>Animations are reduced to match your device settings.</p>
</footer>"""


def page(path, page_key, title, desc, body, where=None, cta=True, extra_head="", priority="0.7", schema=None):
    ld = f'<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>\n' if schema else ""
    doc = (head(title, desc, path, page_key, extra_head + ld)
           + f'<body>\n{nav(where)}\n<main id="main">\n{body}\n</main>\n{footer(cta)}\n</body>\n</html>\n')
    out = os.path.join(DIST, path.strip("/"), "index.html") if path != "/404.html" else os.path.join(DIST, "404.html")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write(doc)
    if path != "/404.html":
        PAGES.append((path, priority))


def form_block(ctx):
    """The brief form (home S12 and Contact). Two submit buttons carry the intent: retainer or one project."""
    f = C.CTA
    return f"""<form class="brief" data-brief novalidate>
      <label class="field field--brief"><span class="sr-only">Your brief</span>
        <textarea name="brief" rows="3" required placeholder="{E(f["brief"])}" aria-describedby="{ctx}-brief-err"></textarea>
        <span class="field__err" id="{ctx}-brief-err" data-err-for="brief"></span></label>
      <div class="brief__row">
        <label class="field"><span class="field__label">Name</span><input name="name" autocomplete="name" required aria-describedby="{ctx}-name-err"><span class="field__err" id="{ctx}-name-err" data-err-for="name"></span></label>
        <label class="field"><span class="field__label">Work email</span><input name="email" type="email" autocomplete="email" required aria-describedby="{ctx}-email-err"><span class="field__err" id="{ctx}-email-err" data-err-for="email"></span></label>
        <label class="field"><span class="field__label">Website (optional)</span><input name="website" type="url" inputmode="url" autocomplete="url" placeholder="https://"></label>
      </div>
      <input type="text" name="company_fax" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
      <div class="brief__actions">
        <button class="btn btn--ink btn--lg" type="submit" name="intent" value="retainer" data-magnet>{E(f["retainer"])}</button>
        <button class="btn btn--line btn--lg" type="submit" name="intent" value="project" data-magnet>{E(f["project"])}</button>
      </div>
      <p class="brief__reply">{t(f["reply"])}</p>
      <p class="brief__error" role="alert" hidden>{E(f["error"])}</p>
    </form>
    <div class="brief__done" tabindex="-1" hidden>
      <h3 class="brief__done-h">{E(f["success_h"])}</h3>
      <p>{t(f["success"])}</p>
    </div>"""


# ------------------------------------------------------------------ home
def home():
    H = C.HOME
    poster = (f'<picture class="poster" aria-hidden="true">'
              f'<source media="(max-width: 760px)" srcset="/assets/img/poster/hero-390.webp">'
              f'<img src="/assets/img/poster/hero-1440.webp" alt="" width="1440" height="900" fetchpriority="high"></picture>')

    shards = "".join(f'<li class="tag3d tag3d--shard" data-anchor="sphere" data-i="{i}" data-show="lblShards" data-n="{n}">{E(s)}</li>'
                     for n, (i, s) in enumerate(zip([0, 1, 3], H["shards"])))
    orbit_tags = "".join(f'<li class="tag3d tag3d--orbit tag3d--{k}" data-anchor="sphere" data-i="{i}" data-show="lblOrbits" data-n="{i}">{sphere_dot(k)}{E(o["name"])}</li>'
                         for i, (k, o) in enumerate(zip(SPHERE_KEYS, C.HOME_ORBITS)))
    results = "".join(f'<li class="tag3d tag3d--result" data-anchor="orbit" data-i="{i}" data-show="lblResults" data-n="{i}">{E(r)}</li>'
                      for i, r in enumerate(H["align_results"]))

    orbit_sections, portals = [], []
    for i, o in enumerate(C.HOME_ORBITS):
        cards = []
        for c in o["cases"]:
            if "stats" in c:
                stats = "".join(f'<p class="stat"><b class="stat__n" data-count="{n}" data-suffix="{E(sfx)}">{E(shown)}</b> <span>{E(lbl)}</span></p>'
                                for shown, n, sfx, lbl in c["stats"])
                body = f'<div class="stats">{stats}</div>'
            elif c.get("days"):
                strip = "".join(f'<i data-day="{d}"></i>' for d in range(1, 21))
                body = (f'<p class="case__text">{E(c["text"])} <b class="hl" data-count="{c["count"]}" data-suffix="{E(c["suffix"])}">{E(c["num"])}</b>{E(c["after"])}</p>'
                        f'<div class="days" aria-hidden="true"><span>Day <b data-day-now>1</b></span><div class="days__strip">{strip}</div><span>Day 20</span></div>')
            elif "from" in c:
                body = (f'<p class="case__text">{E(c["text"])}</p>'
                        f'<p class="stat stat--pre"><span>{E(c["pre"])}</span> <b class="stat__n">0.77% → <span data-count="{c["count"]}" data-from="{c["from"]}" data-decimals="{c["decimals"]}" data-suffix="%">3.35%</span></b></p>')
            else:
                body = (f'<p class="case__text">{E(c["text"])}</p>'
                        f'<p class="stat"><b class="stat__n" data-count="{c["count"]}" data-suffix="{E(c["suffix"])}">{E(c["num"])}</b> <span>{E(c["after"])}</span></p>')
            note = f'<p class="case__note">{E(c["note"])}</p>' if c.get("note") else ""
            cards.append(f'<a class="case" href="/case-studies/{c["slug"]}/">{body}<p class="case__who">{E(c["who"])}</p>{note}</a>')
        tag = f'<p class="tag"><b>{E(o["tag"][0])}:</b> {E(o["tag"][1])}</p>' if o.get("tag") else ""
        services = "".join(f"<li>{E(s)}</li>" for s in o["services"])
        orbit_sections.append(f"""
 <section class="scene scene--orbit is-{o["side"]}" id="s-{o["key"]}" data-scene="{o["key"]}" data-hud="{2 if i < 3 else 3}" data-orbit="{i}" style="--len:200">
  <div class="stage">
   <div class="panel" data-reveal-group>
    <h2 class="panel__name">{sphere_dot(o["key"])}{E(o["name"])}</h2>
    <ul class="services">{services}</ul>
    <p class="panel__line">{E(o["line"])}</p>
    {tag}
    <div class="cases">{"".join(cards)}</div>
    {link_arrow("/" + o["key"] + "/", o["link"])}
   </div>
  </div>
 </section>""")
        if o["key"] == "story":
            reel = "".join(f'<figure class="reel">{img(p, f"Social post for {who}", "", "180px")}<figcaption>{E(who)}</figcaption></figure>'
                           for p, who in o["posts"])
            portals.append(f'<div class="portal portal--reel" data-portal="{i}" aria-hidden="true"><div class="portal__track">{reel}</div></div>')
        else:
            w = o["work"]
            vid = f"video/orbit-{o['key']}.mp4"
            media = (f'<video src="/assets/{vid}" muted loop playsinline preload="none" poster="/assets/img/{w["img"]}"></video>'
                     if asset_exists(vid) else img(w["img"], f'{w["what"]} for {w["client"]}', "", "40vw"))
            portals.append(f'<figure class="portal" data-portal="{i}">{media}<figcaption>{E(w["client"])} · {E(w["what"])}</figcaption></figure>')

    logos = "".join(
        (f'<li class="logo" data-logo-orbit>{img(src, name, "", "160px")}</li>' if src else
         f'<li class="logo logo--type" data-logo-orbit><span>{E(name)}</span></li>') for name, src in C.LOGOS)
    quotes = "".join(f"""<figure class="quote" style="--i:{n}">
      <blockquote><p>“{E(q["quote"])}”</p></blockquote>
      <figcaption>{img(q["logo"], "", "quote__logo", "120px")}<span><b>{E(q["name"])}</b>{E(q["role"])}</span></figcaption>
    </figure>""" for n, q in enumerate(C.TESTIMONIALS))
    team = "".join(f"""<li class="person">
      <div class="person__photo">{img(p, name, "", "(max-width: 760px) 45vw, 20vw")}</div>
      <p class="person__name"><span>{E(name)}</span><svg class="person__orbit" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 Q100 -2 198 8"/></svg></p>
      <p class="person__role">{E(role)}</p></li>""" for name, role, p in C.TEAM)
    team += f'<li class="person person--tbd"><div class="person__photo"></div><p class="person__name">{t(C.TEAM_TBD)}</p></li>'

    body = f"""
<canvas class="universe" id="universe" aria-hidden="true"></canvas>
{poster}
<div class="layer3d" aria-hidden="false">
  <ul class="tags3d" aria-label="The pieces">{shards}</ul>
  <ul class="tags3d" aria-label="The orbits">{orbit_tags}</ul>
  <ul class="tags3d" aria-label="Results">{results}</ul>
  <div class="portals">{"".join(portals)}</div>
</div>
<nav class="hud" aria-label="Film chapters" data-hud>
  <svg class="hud__map" viewBox="-34 -34 68 68" aria-hidden="true">
    <circle class="hud__ring" r="30" data-ring="0"/><circle class="hud__ring" r="23.5" data-ring="1"/>
    <circle class="hud__ring" r="17" data-ring="2"/><circle class="hud__ring" r="10.5" data-ring="3"/>
    <circle class="hud__core" r="3.2"/><circle class="hud__dot" r="2.6"/>
  </svg>
  <ol class="hud__steps">
    <li><a href="#s-map" data-step="0">Discover</a></li><li><a href="#s-gravity" data-step="1">Define</a></li>
    <li><a href="#s-design" data-step="2">Design</a></li><li><a href="#s-performance" data-step="3">Drive</a></li>
  </ol>
</nav>
<div class="loader" aria-hidden="true"><div class="loader__mark"></div><span class="loader__count" data-count-load>0</span></div>

<div class="film" id="film">
 <section class="scene scene--hero" id="s-hero" data-scene="hero" data-hud="0" style="--len:170">
  <div class="stage">
   <div class="hero__copy">
    <h1 class="hero__h1" data-split>{E(H["h1"])}</h1>
    <p class="hero__label">{E(H["label"])}</p>
   </div>
   <p class="cue" aria-hidden="true"><span>{E(H["scroll"])}</span><i></i></p>
  </div>
 </section>

 <section class="scene" id="s-map" data-scene="map" data-hud="0" style="--len:170">
  <div class="stage">
   <div class="copy copy--low" data-reveal-group>
    <h2 class="line">{E(H["map_line"])}</h2>
    <p class="tag"><b>{E(H["map_tag"][0])}:</b> {E(H["map_tag"][1])}</p>
   </div>
  </div>
 </section>

 <section class="scene" id="s-gravity" data-scene="gravity" data-hud="1" style="--len:230">
  <div class="stage">
   <div class="copy copy--centre" data-reveal-group>
    <h2 class="line line--xl">{E(H["gravity_line"])}</h2>
    <p class="tag"><b>{E(H["gravity_tag"][0])}:</b> {E(H["gravity_tag"][1])}</p>
   </div>
  </div>
 </section>
{"".join(orbit_sections)}

 <section class="scene" id="s-align" data-scene="align" data-hud="3" style="--len:180">
  <div class="stage">
   <div class="copy copy--bottom" data-reveal-group>
    <h2 class="line line--xl">{E(H["align_line"])}</h2>
   </div>
  </div>
 </section>

 <section class="scene" id="s-momentum" data-scene="momentum" data-hud="3" style="--len:230">
  <div class="stage">
   <div class="copy copy--momentum">
    <p class="line" data-reveal-line>{E(H["momentum_line"])}</p>
    <h2 class="tagline" data-words>{E(C.TAGLINE)}</h2>
    {link_arrow("/retainers/", H["momentum_link"], "link", ' data-reveal-line')}
   </div>
  </div>
 </section>
</div>

<section class="block proof" id="s-proof">
  <div class="wrap">
    <div class="proof__orbit" data-logo-orbit-wrap>
      <h2 class="h2 proof__h">{E(H["proof_h2"])}</h2>
      <ul class="logos" aria-label="Clients">{logos}</ul>
    </div>
    <div class="quotes" data-stack>{quotes}</div>
  </div>
</section>

<section class="block team" id="s-team">
  <div class="wrap">
    <div class="team__head">
      <h2 class="h2" data-reveal-line>{E(H["team_h2"])}</h2>
      <p class="lead" data-reveal-line>{E(H["team_sub"])}</p>
    </div>
    <ul class="people">{team}</ul>
    <figure class="team__studio">{img("team/team-at-work.webp", "The MMAG team at work in the Pune studio", "", "(max-width: 760px) 100vw, 80vw")}</figure>
    {link_arrow("/about-us/", H["team_link"])}
  </div>
</section>

<section class="cta-scene" id="s-cta" data-scene="cta">
  <div class="cta-scene__copy">
    <h2 class="h1 cta-scene__h" data-reveal-line>{E(C.CTA["h2"])}</h2>
    {form_block("home")}
  </div>
</section>
"""
    schema = {
        "@context": "https://schema.org", "@type": "Organization", "name": "MMAG", "url": C.SITE,
        "logo": C.SITE + "/assets/img/logo/mmag-logo.png", "email": C.EMAIL, "telephone": C.PHONE,
        "slogan": "Where Brands Gain Momentum", "foundingDate": "2018",
        "address": {"@type": "PostalAddress", "addressLocality": "Kothrud, Pune", "addressRegion": "Maharashtra", "addressCountry": "IN"},
        "sameAs": [u for _, u in C.SOCIALS],
    }
    extra = ('<link rel="preload" as="image" href="/assets/img/poster/hero-1440.webp" media="(min-width: 761px)">\n'
             '<link rel="preload" as="image" href="/assets/img/poster/hero-390.webp" media="(max-width: 760px)">\n'
             '<link rel="modulepreload" href="https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js">\n')
    page("/", "home", C.HOME_META["title"], C.HOME_META["description"], body, cta=False, extra_head=extra, priority="1.0", schema=schema)


# ------------------------------------------------------------------ chapters
def chapter_hero(h1, intro, scene, extra=""):
    return f"""<section class="chero" data-scene-hero="{scene}">
  <canvas class="chero__canvas" aria-hidden="true"></canvas>
  <div class="wrap chero__copy">
    <h1 class="h1" data-split>{E(h1)}</h1>
    <p class="lead" data-reveal-line>{E(intro)}</p>
    {extra}
  </div>
</section>"""


def next_chapter(href, name):
    return f"""<section class="next">
  <a class="next__link" href="{href}" data-magnet-soft>
    <span class="next__label">Next chapter</span>
    <span class="next__name">{E(name)}</span>{ARROW}
  </a>
</section>"""


def case_card(c, cls="ccard"):
    stat = c["stats"][0]
    spheres = " ".join(c["spheres"])
    lit = ", ".join(C.SPHERE_NAMES[s] for s in c["spheres"])
    return f"""<li class="{cls}" data-spheres="{spheres}" data-industry="{E(c["filter"])}">
  <a href="/case-studies/{c["slug"]}/">
    {mini_universe(c["spheres"], "mini ccard__mini", f"Disciplines in orbit: {lit}")}
    <h3 class="ccard__title">{E(c["title"])}</h3>
    <p class="ccard__stat"><b>{E(stat[0])}</b> {E(stat[3])}</p>
    <p class="ccard__meta">{E(c["industry"])} · {E(c["where"])}</p>
  </a>
</li>"""


def strategy():
    S = C.STRATEGY
    cards = []
    for n, slug in enumerate(C.INSIGHT_ORDER):
        line, did, num, after = C.INSIGHTS[slug]
        c = CASE[slug]
        cards.append(f"""<li class="insight" style="--n:{n}">
      <a href="/case-studies/{slug}/">
        <p class="insight__line">{E(line)}</p>
        <div class="insight__body">
          <p class="insight__did">{E(did)}</p>
          <p class="insight__num"><b>{E(num)}</b> {E(after)}</p>
          <p class="insight__who">{E(c["industry"])} · {E(c["where"])}</p>
        </div>
      </a></li>""")
    services = "".join(f"<li>{E(s)}</li>" for s in S["services"])
    body = chapter_hero(S["h1"], S["intro"], "strategy") + f"""
<section class="block discover">
  <div class="wrap split">
    <h2 class="h2" data-reveal-line>{E(S["discover_h2"])}</h2>
    <p class="lead" data-reveal-line>{E(S["discover"])}</p>
  </div>
</section>
<section class="block found">
  <div class="wrap">
    <h2 class="h2" data-reveal-line>{E(S["found_h2"])}</h2>
    <ol class="insights" data-insights>{"".join(cards)}</ol>
  </div>
</section>
<section class="block define" data-define>
  <div class="wrap split">
    <div class="define__morph" aria-hidden="true"><svg viewBox="-60 -60 120 120"><rect class="define__shape" x="-44" y="-44" width="88" height="88" rx="0"/></svg></div>
    <div>
      <h2 class="h2" data-reveal-line>{E(S["define_h2"])}</h2>
      <p class="lead" data-reveal-line>{E(S["define"])}</p>
      <ul class="services services--big">{services}</ul>
    </div>
  </div>
</section>
{next_chapter("/design/", "Design")}"""
    page("/strategy/", "strategy", "Gravity · MMAG", S["intro"], body, where="Gravity", priority="0.8")


def orbit_page(key):
    P = C.ORBIT_PAGES[key]
    i = SPHERE_KEYS.index(key)
    name = C.SPHERE_NAMES[key]
    services = "".join(f'<li class="svc" data-spot><span>{E(s)}</span></li>' for s in P["services"])
    work = "".join(f"""<figure class="work">{img(p, f"{what} for {who}" if who else what, "", "(max-width: 760px) 100vw, 50vw")}
      <figcaption>{E(who) + " · " if who else ""}{E(what)}</figcaption></figure>""" for p, who, what in P["work"])
    cases = "".join(case_card(CASE[s]) for s in P["cases"])
    quote = ""
    if "quote" in P:
        q = C.TESTIMONIALS[P["quote"]]
        quote = f"""<section class="block"><div class="wrap"><figure class="quote quote--wide">
      <blockquote><p>“{E(q["quote"])}”</p></blockquote>
      <figcaption>{img(q["logo"], "", "quote__logo", "120px")}<span><b>{E(q["name"])}</b>{E(q["role"])}</span></figcaption></figure></div></section>"""
    nxt = C.ORBIT_NEXT[key]
    nxt_href, nxt_name = ("/case-studies/", "Work") if nxt == "work" else (f"/{nxt}/", C.SPHERE_NAMES[nxt])
    rhythm = f"""<section class="block rhythm-one">
  <div class="wrap split">
    <div class="rhythm-one__map">{rhythm_svg(focus=key)}</div>
    <div>
      <h2 class="h2" data-reveal-line>Its rhythm in a retainer</h2>
      <p class="lead" data-reveal-line>{E(P["rhythm"])}</p>
      {link_arrow("/retainers/", "How the momentum works")}
    </div>
  </div>
</section>"""
    body = chapter_hero(P["h1"], P["intro"], key) + f"""
<section class="block">
  <div class="wrap">
    <h2 class="h2" data-reveal-line>In this orbit</h2>
    <ul class="svcs">{services}</ul>
  </div>
</section>
<section class="block">
  <div class="wrap">
    <div class="works works--{len(P["work"])}" data-works>{work}</div>
  </div>
</section>
{rhythm}
<section class="block">
  <div class="wrap">
    <h2 class="h2" data-reveal-line>Systems with {E(name)} in orbit</h2>
    <ul class="ccards">{cases}</ul>
  </div>
</section>
{quote}
{next_chapter(nxt_href, nxt_name)}"""
    page(f"/{key}/", key, f"{name} · MMAG", P["intro"], body, where=name, priority="0.8")


def rhythm_svg(focus=None, interactive=False):
    """The four orbits with spheres turning at their relative Kepler speeds (moved by ui.js)."""
    out = []
    for i, key in enumerate(SPHERE_KEYS):
        r = [150, 117, 89, 61][i]
        on = " is-focus" if focus == key else ""
        out.append(f'<circle class="rh__ring{on}" r="{r}" data-key="{key}"/>'
                   f'<circle class="rh__sphere rh__sphere--{key}{on}" r="{[12, 11, 10, 9][i]}" cx="{r}" cy="0" data-orbit="{i}" data-r="{r}" data-key="{key}"/>')
    pulse = '<circle class="rh__pulse" r="24" data-key="strategy"/>'
    return (f'<svg class="rh{" rh--live" if interactive else ""}" viewBox="-165 -165 330 330" aria-hidden="true" data-rhythm>'
            f'{pulse}{"".join(out)}<g class="rh__figure"><circle cx="0" cy="-9" r="6"/><path d="M-10 13c0-11 4.5-18 10-18s10 7 10 18z"/></g></svg>')


def work_index():
    W = C.WORK
    fs = "".join(f'<button type="button" class="chip{" is-on" if n == 0 else ""}" data-filter-sphere="{E(f.lower())}" aria-pressed="{"true" if n == 0 else "false"}">'
                 f'{sphere_dot(f.lower()) if n else ""}{E(f)}</button>' for n, f in enumerate(W["filters_sphere"]))
    fi = "".join(f'<button type="button" class="chip" data-filter-industry="{E(f)}" aria-pressed="false">{E(f)}</button>' for f in W["filters_industry"])
    cards = "".join(case_card(c) for c in C.CASES)
    body = f"""<section class="phero">
  <div class="wrap">
    <h1 class="h1" data-split>{E(W["h1"])}</h1>
    <p class="lead" data-reveal-line>{E(W["intro"])}</p>
  </div>
</section>
<section class="block block--tight">
  <div class="wrap">
    <div class="filters" role="group" aria-label="Filter by discipline">{fs}</div>
    <div class="filters" role="group" aria-label="Filter by industry">{fi}</div>
    <ul class="ccards ccards--index" data-flip-grid>{cards}</ul>
    <p class="empty" data-empty hidden>No system matches both filters yet.</p>
  </div>
</section>"""
    page("/case-studies/", "work", "Work · MMAG", W["intro"], body, where="Work", priority="0.8")


def case_page(n, c):
    S = C.CASE_SECTIONS
    nxt = C.CASES[(n + 1) % len(C.CASES)]
    stats = []
    for shown, num, sfx, lbl in c["stats"]:
        countable = num is not None and "→" not in shown
        attrs = f' data-count="{num}" data-suffix="{E(sfx)}"' if countable else ""
        stats.append(f'<li class="bigstat"><b class="bigstat__n"{attrs}>{E(shown)}</b><span>{E(lbl)}</span></li>')
    stats = "".join(stats)
    note = f'<p class="note">{E(c["note"])}</p>' if c.get("note") else ""
    challenge = "".join(f"<li>{E(x)}</li>" for x in c["challenge"])
    groups = {}
    for key, step in c["made"]:
        groups.setdefault(key, []).append(step)
    made = "".join(f"""<div class="made">
      <h3 class="made__h">{sphere_dot(k)}{E(C.SPHERE_NAMES[k])}</h3>
      <ul>{"".join(f"<li>{E(s)}</li>" for s in steps)}</ul></div>""" for k, steps in groups.items())
    results = "".join(f"<li>{E(x)}</li>" for x in c["results"])
    found = ""
    if c["slug"] in C.INSIGHTS:
        line = C.INSIGHTS[c["slug"]][0]
        found = f"""<section class="block found-one"><div class="wrap split">
    <h2 class="h2" data-reveal-line>{E(S["found"])}</h2>
    <p class="insight__line insight__line--solo" data-reveal-line>{E(line)}</p></div></section>"""
    lit = ", ".join(C.SPHERE_NAMES[s] for s in c["spheres"])
    hero_img = f"img/work/{c['slug']}.webp"
    visual = (img(f"work/{c['slug']}.webp", c["title"], "case-hero__img", "100vw", lazy=False)
              if asset_exists(hero_img) else mini_universe(c["spheres"], "mini case-hero__mini", f"Disciplines in orbit: {lit}"))
    body = f"""<section class="case-hero">
  <div class="wrap case-hero__grid">
    <div class="case-hero__copy">
      <h1 class="h1" data-split>{E(c["title"])}</h1>
      <p class="lead" data-reveal-line>{E(c["summary"])}</p>
      <dl class="meta">
        <div><dt>Industry</dt><dd>{E(c["industry"])}</dd></div>
        <div><dt>Location</dt><dd>{E(c["where"])}</dd></div>
        <div><dt>Services</dt><dd>{E(c["services"])}</dd></div>
      </dl>
    </div>
    <div class="case-hero__visual">{visual}</div>
  </div>
</section>
<section class="block block--tight"><div class="wrap"><ul class="bigstats">{stats}</ul>{note}</div></section>
<section class="block"><div class="wrap split">
  <h2 class="h2" data-reveal-line>{E(S["brief"])}</h2>
  <ul class="bullets">{challenge}</ul>
</div></section>
{found}
<section class="block"><div class="wrap">
  <h2 class="h2" data-reveal-line>{E(S["made"])}</h2>
  <div class="mades">{made}</div>
</div></section>
<section class="block"><div class="wrap split">
  <h2 class="h2" data-reveal-line>{E(S["results"])}</h2>
  <ul class="bullets bullets--results">{results}</ul>
</div></section>
<section class="block block--tight"><div class="wrap split">
  <h2 class="h2">{E(S["next"])}</h2>
  <p class="lead">{t(C.TBD("per case"))}</p>
</div></section>
<section class="next">
  <a class="next__link" href="/case-studies/{nxt["slug"]}/" data-magnet-soft>
    <span class="next__label">{E(S["next_case"])}</span>
    <span class="next__name">{E(nxt["title"])}</span>{ARROW}
  </a>
</section>"""
    page(f"/case-studies/{c['slug']}/", "case", f"{c['title']} · MMAG", c["summary"], body, where="Work", priority="0.6")


def retainers():
    R = C.RETAINERS
    rows = "".join(f'<li class="rh-row" data-key="{k}" tabindex="0">{sphere_dot(k)}<b>{E(n)}</b><span>{E(cad)}</span></li>' for k, n, cad in R["rhythm"])
    body = chapter_hero(R["h1"], R["intro"], "retainers") + f"""
<section class="block rhythm">
  <div class="wrap split split--wide">
    <div class="rhythm__map">{rhythm_svg(interactive=True)}</div>
    <div>
      <h2 class="h2" data-reveal-line>{E(R["rhythm_h2"])}</h2>
      <ul class="rh-rows" data-rhythm-legend>{rows}</ul>
    </div>
  </div>
</section>
<section class="block block--tight"><div class="wrap rows">
  <div class="split row"><h2 class="h2">{E(R["first90_h2"])}</h2><p class="lead">{t(R["first90"])}</p></div>
  <div class="split row"><h2 class="h2">{E(R["own_h2"])}</h2><p class="lead">{t(R["own"])}</p></div>
  <div class="split row"><h2 class="h2">{E(R["faq_h2"])}</h2><p class="lead">{t(R["faq"])}</p></div>
</div></section>
<section class="block block--cta"><div class="wrap">
  <a class="btn btn--yellow btn--xl" href="/contact-us/?intent=retainer" data-magnet data-track="cta_click" data-track-where="retainers">{E(R["cta"])}</a>
</div></section>"""
    page("/retainers/", "retainers", "Momentum · MMAG", R["intro"], body, where="Momentum", priority="0.9")


def about():
    A = C.ABOUT
    team = "".join(f"""<li class="person">
      <div class="person__photo">{img(p, name, "", "(max-width: 760px) 45vw, 22vw")}</div>
      <p class="person__name"><span>{E(name)}</span><svg class="person__orbit" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M2 8 Q100 -2 198 8"/></svg></p>
      <p class="person__role">{E(role)}</p></li>""" for name, role, p in C.TEAM)
    team += f'<li class="person person--tbd"><div class="person__photo"></div><p class="person__name">{t(C.TEAM_TBD)}</p></li>'
    values = "".join(f'<li class="value"><h3>{E(h)}</h3><p>{E(p)}</p></li>' for h, p in A["values"])
    culture = "".join(f'<li>{img(f"culture/culture-{n}.webp", alt, "", "(max-width: 760px) 80vw, 36vw")}</li>' for n, alt in [
        (1, "MMAG team celebration in the studio"), (2, "MMAG team selfie"), (3, "MMAG team group photo"),
        (4, "MMAG team at a festive celebration"), (5, "MMAG team outing")])
    body = f"""<section class="phero">
  <div class="wrap">
    <h1 class="h1" data-split>{E(A["h1"])}</h1>
    <p class="lead">{E(A["since"])}</p>
  </div>
</section>
<section class="block founder">
  <div class="wrap split split--wide">
    <figure class="founder__photo">{img("team/rushikesh-kate.webp", "Rushikesh Kate, Founder & CEO of MMAG", "", "(max-width: 760px) 100vw, 40vw")}</figure>
    <figure class="founder__quote">
      <blockquote><p data-reveal-line>“{E(A["quote"])}”</p></blockquote>
      <figcaption><b>{E(A["quote_by"][0])}</b>{E(A["quote_by"][1])}</figcaption>
    </figure>
  </div>
</section>
<section class="block team">
  <div class="wrap">
    <ul class="people">{team}</ul>
    <figure class="team__studio">{img("team/team-at-work.webp", "The MMAG team at work in the Pune studio", "", "(max-width: 760px) 100vw, 80vw")}</figure>
  </div>
</section>
<section class="block reach" data-reach>
  <div class="wrap">
    <svg class="reach__arc" viewBox="0 0 1000 260" aria-hidden="true">
      <path class="reach__path" d="M860 210 C 700 10, 300 10, 140 210"/>
      <circle class="reach__pin" cx="860" cy="210" r="9"/><circle class="reach__pin" cx="140" cy="210" r="9"/>
    </svg>
    <div class="reach__grid">
      <div class="reach__place">{img("misc/usa.webp", "", "reach__flag", "48px")}<h2 class="h3">USA</h2><p>{E(A["usa"])}</p></div>
      <div class="reach__place">{img("misc/india.webp", "", "reach__flag", "48px")}<h2 class="h3">India</h2><p>{E(A["india"])}</p></div>
    </div>
  </div>
</section>
<section class="block">
  <div class="wrap"><ul class="values">{values}</ul></div>
</section>
<section class="block culture">
  <div class="wrap"><h2 class="h2" data-reveal-line>{E(A["culture"])}</h2></div>
  <ul class="drag" data-drag tabindex="0" aria-label="Culture photos">{culture}</ul>
</section>"""
    page("/about-us/", "about", "About · MMAG", C.HOME["team_sub"], body, where="About", priority="0.7")


def contact():
    body = f"""<section class="cta-scene cta-scene--page" data-scene-hero="contact">
  <canvas class="chero__canvas" aria-hidden="true"></canvas>
  <div class="cta-scene__copy">
    <h1 class="h1 cta-scene__h" data-split>{E(C.CTA["h2"])}</h1>
    {form_block("contact")}
  </div>
</section>
<section class="block">
  <div class="wrap contact-grid">
    <div><h2 class="h3">Studio</h2><p>{E(C.ADDRESS)}</p>{link_arrow(C.MAPS_URL, "Open in Google Maps", "link", ' rel="noopener" target="_blank"')}</div>
    <div><h2 class="h3">Email</h2><p><a class="link link--plain" href="mailto:{C.EMAIL}">{C.EMAIL}</a></p></div>
    <div><h2 class="h3">Phone</h2><p><a class="link link--plain" href="tel:{C.PHONE_HREF}">{C.PHONE}</a></p></div>
  </div>
</section>"""
    page("/contact-us/", "contact", "Contact · MMAG", C.CTA["h2"], body, where="Contact", cta=False, priority="0.8")


def not_found():
    body = f"""<section class="lost">
  <div class="wrap lost__grid">
    <svg class="lost__svg" viewBox="-160 -110 320 220" aria-hidden="true">
      <g transform="rotate(-12)">
        <ellipse class="mini__ring" rx="140" ry="50"/><ellipse class="mini__ring" rx="100" ry="36"/>
        <g class="mini__figure is-clay"><circle cx="0" cy="-12" r="6"/><path d="M-10 14c0-11 4.5-18 10-18s10 7 10 18z"/></g>
      </g>
      <circle class="lost__sphere" r="10" cx="128" cy="-60"/>
    </svg>
    <div>
      <h1 class="h1">This page drifted out of orbit.</h1>
      {link_arrow("/", "Back to the centre")}
    </div>
  </div>
</section>"""
    page("/404.html", "lost", "Page not found · MMAG", "This page drifted out of orbit.", body, priority="0")


# ------------------------------------------------------------------ files
def copy_assets():
    # copy over the top (files removed from src stay in dist until you clear dist by hand)
    shutil.copytree(os.path.join(SRC, "assets"), os.path.join(DIST, "assets"), dirs_exist_ok=True)
    # favicons from the logo tile
    logo = os.path.join(SRC, "assets", "img", "logo", "mmag-logo.png")
    with Image.open(logo) as im:
        im = im.convert("RGBA")
        for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png")]:
            canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
            fit = im.copy()
            fit.thumbnail((size, size), Image.LANCZOS)
            canvas.paste(fit, ((size - fit.width) // 2, (size - fit.height) // 2), fit)
            canvas.save(os.path.join(DIST, "assets", "img", "logo", name))


def seo_files():
    today = date.today().isoformat()
    urls = "".join(f"  <url><loc>{C.SITE}{p}</loc><lastmod>{today}</lastmod><priority>{pr}</priority></url>\n" for p, pr in PAGES)
    with open(os.path.join(DIST, "sitemap.xml"), "w") as f:
        f.write(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n')
    with open(os.path.join(DIST, "robots.txt"), "w") as f:
        f.write(f"User-agent: *\nAllow: /\n\nSitemap: {C.SITE}/sitemap.xml\n")
    # old WordPress URLs that no longer exist -> nearest chapter (Netlify / Cloudflare format and Apache/LiteSpeed)
    moves = [("/mmag-portfolio/", "/case-studies/"), ("/website-portfolio/", "/design/"), ("/under-development/", "/"),
             ("/hello-world/", "/"), ("/case-studies/zendale/", "/case-studies/")]
    with open(os.path.join(DIST, "_redirects"), "w") as f:
        f.write("# Old mmag.in URLs -> new chapters\n" + "".join(f"{a}  {b}  301\n" for a, b in moves))
    with open(os.path.join(DIST, ".htaccess"), "w") as f:
        f.write("# Apache / LiteSpeed\nErrorDocument 404 /404.html\n" + "".join(f"Redirect 301 {a} {b}\n" for a, b in moves))


def main():
    copy_assets()
    home()
    strategy()
    for key in SPHERE_KEYS:
        orbit_page(key)
    work_index()
    for n, c in enumerate(C.CASES):
        case_page(n, c)
    retainers()
    about()
    contact()
    not_found()
    seo_files()
    print(f"built {len(PAGES) + 1} pages -> {DIST}")


if __name__ == "__main__":
    main()
