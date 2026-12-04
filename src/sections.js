import React, { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { html, gsap, ScrollTrigger, splitLines, LINE_IN, u, U, MOBILE_BP } from './lib.js';
import { PointCloud, SCAN_PARAMS } from './pointcloud.js';
import { mountCloud } from './aisle.js';
import { MAP_W, MAP_H, DOTS } from './worldmap.js';

export const A = (f) => new URL(`./assets/${f}`, import.meta.url).href;
const DESKTOP = `(min-width: ${MOBILE_BP}px)`;
const MOBILE = `(max-width: ${MOBILE_BP - 1}px)`;
const vh = () => window.innerHeight;

// Runs `build` inside a gsap.context + matchMedia scoped to `ref`, cleaned up on unmount.
export function useScene(ref, build) {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(ref);
      const one = (s) => q(s)[0];
      const mm = gsap.matchMedia();
      build({ q, one, mm });
    }, ref);
    return () => ctx.revert();
  }, []);
}

// Simple scroll-in reveal used on mobile and for non-pinned blocks.
export function revealOnEnter(trigger, targets, start = 'top 80%') {
  return gsap.from(targets, {
    ...LINE_IN, duration: 0.9,
    scrollTrigger: { trigger, start, toggleActions: 'play none none reverse' },
  });
}

// Copy block from the Homepage content doc: a lead line and its bullet points.
function Copy({ cls, text, items }) {
  return html`
    <div className=${cls}>
      <p className="body para-text">${text}</p>
      <ul className="body bullets">${items.map((t) => html`<li key=${t}>${t}</li>`)}</ul>
    </div>`;
}
const bulletsIn = (q) => ({ targets: q('.bullets li'), vars: { autoAlpha: 0, y: () => 10 * u(), duration: 0.5, stagger: 0.08, ease: 'power3.out' } });

/* ───────────────────────── Header ───────────────────────── */

// One nav for every page; the current page's link is marked with .on.
export const NAV = [
  ['Product', 'product'], ['Solutions', 'solutions'], ['Our Story', 'our-story'],
  ['Careers', 'careers'], ['News', 'news'], ['Blog', 'blog'], ['FAQ', 'faq'], ['Contact Us', null],
];

// Solutions opens a menu of its four audience pages; #/solutions alone is For Retailers.
export const SOLUTIONS = [
  ['For Retailers', 'retailers'],
  ['For Brands', 'brands'],
  ['For Brokers', 'brokers'],
  ['For Other Industries', 'other-industries'],
];

// Version C uses the Physical AI nav from A/B: a floating bar with the full lockup, four links and Book a demo.
// It turns solid once you scroll, hides while scrolling down and returns on the way up. The button keeps C's own style.
// Industries opens a small menu (Retailers, Brands); its entry is [label, null, key, items].
const HDR_NAV = [
  ['Product', '#/product', 'product'],
  ['Industries', null, 'solutions', [['Retailers', '#/solutions/retailers', 'retailers'], ['Brands', '#/solutions/brands', 'brands']]],
  ['Our Story', '#/our-story', 'our-story'],
  ['Careers', '#/careers', 'careers'],
  ['News', '#/news', 'news'],
  ['FAQs', '#/faq', 'faq'],
];
export function Header({ page = 'home', slug = '', onContact }) {
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > lastY && y > 600);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const cls = ['hdr', scrolled && 'is-scrolled', hidden && !menu && 'is-hidden', menu && 'menu-open'].filter(Boolean).join(' ');
  return html`
    <header className=${cls}>
      <div className="hdr-in">
        <a className="brand" href="#/" aria-label="Augmodo home"><img src=${A('logo-mark.svg')} alt="" /><img className="brand-word" src=${A('logo-word.svg')} alt="Augmodo" /></a>
        <nav className="hdr-nav" onClick=${(e) => e.target.closest('a') && setMenu(false)}>
          ${HDR_NAV.map(([label, href, key, items]) => (items
            ? html`
              <div key=${key} className="hdr-dd">
                <button className="hdr-dd-btn" aria-haspopup="true" aria-current=${page === key ? 'page' : undefined}>${label}</button>
                <div className="hdr-dd-menu">
                  ${items.map(([l, h, k]) => html`<a key=${k} href=${h} aria-current=${page === key && (slug || 'retailers') === k ? 'page' : undefined}>${l}</a>`)}
                </div>
              </div>`
            : html`<a key=${key} href=${href} aria-current=${page === key ? 'page' : undefined}>${label}</a>`))}
        </nav>
        <div className="hdr-cta">
          <button className="btn hdr-btn" onClick=${onContact}>Book a demo</button>
          <button className="hdr-menu" aria-label="Menu" aria-expanded=${menu} onClick=${() => setMenu(!menu)}><span /></button>
        </div>
      </div>
    </header>`;
}

/* ─────────────── 1–3 · Hero → video takes over ─────────────── */

// Three hero layouts, switchable from the A/B/C button on the homepage:
//   a  two columns above the video, which rises and opens to full bleed as you scroll
//   b  the video full bleed from the start, with the copy stacked on it at the left
//   c  copy in the left third, the video filling the right two-thirds; it widens to full bleed as you scroll
export function Intro({ onPlay, onContact, variant = 'a' }) {
  const ref = useRef(null);
  useScene(ref, ({ q, one, mm }) => {
    const lines = [...splitLines(one('.hero-title')), ...splitLines(one('.hero-sub'))];
    gsap.from(lines, { ...LINE_IN, duration: 1.1, stagger: 0.09, delay: 0.15 });
    gsap.from(one('.hero-btn'), { autoAlpha: 0, y: 16, duration: 0.8, ease: 'power3.out', delay: 0.55 });


    mm.add(DESKTOP, () => {
      if (variant === 'c') {
        gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${vh() * 0.9}`, pin: true, scrub: 1, invalidateOnRefresh: true } })
          .fromTo(one('.video'), { left: '33.333%', width: '66.667%' }, { left: '0%', width: '100%', ease: 'power1.inOut', duration: 1 }, 0)
          .to(one('.hero-copy'), { autoAlpha: 0, ease: 'none', duration: 0.5 }, 0)
          .to({}, { duration: 0.2 });
        return;
      }
      if (variant === 'b') {
        // Video already fills the screen: hold briefly while the copy fades and the wordmark tucks away.
        gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${vh() * 0.6}`, pin: true, scrub: 1, invalidateOnRefresh: true } })
          .to(one('.hero-copy'), { autoAlpha: 0, ease: 'none', duration: 0.6 }, 0)
          .to({}, { duration: 0.2 });
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: () => `+=${vh() * 1.1}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
        },
      });
      tl.fromTo(one('.video'), { y: () => 288 * u() }, { y: 0, ease: 'none', duration: 1 })
        // thumbnail sits inside the 60px page margins, then opens to full screen as it rises
        .fromTo(one('.video'),
          { clipPath: () => `inset(0px ${60 * u()}px 0px ${60 * u()}px)` },
          { clipPath: 'inset(0px 0px 0px 0px)', ease: 'power1.inOut', duration: 1 }, 0)
        .to(one('.hero-copy'), { autoAlpha: 0, ease: 'none', duration: 0.55 }, 0.05)
        .to({}, { duration: 0.3 });
    });
    mm.add(MOBILE, () => {
    });
  });

  return html`
    <section className=${`intro intro--${variant}`} id="top" ref=${ref}>
      <div className="hero-copy">
        <h1 className="hero-title">Augment your<br />workforce</h1>
        <p className="hero-sub">Wearable AI assistants for the physical workforce</p>
        ${variant === 'b'
          ? html`<div className="hero-btn hero-btns"><button className="btn" onClick=${onContact}>Book a demo</button><button className="btn btn--ghost" onClick=${onPlay}>Watch the film</button></div>`
          : html`<button className="btn hero-btn" onClick=${onContact}>Book a demo</button>`}
      </div>
      <div className="video">
        <video className="video-thumb" autoPlay muted loop playsInline preload="auto" poster=${A('video-thumb-lanyard.jpg')} aria-label="Augmodo film: associates wearing the Smartbadge in store">
          <source src=${A('augmodo-film.mp4')} type="video/mp4" />
        </video>
        ${variant === 'b' && html`<div className="video-shade" />`}
        ${variant !== 'b' && html`<button className="play" onClick=${onPlay} aria-label="Play video">
          <img src=${A('play.svg')} alt="" />
        </button>`}
      </div>
    </section>`;
}

/* ─────────────── Partner banner ─────────────── */

export function Logos() {
  const ref = useRef(null);
  useScene(ref, ({ one }) => {
    gsap.from([one('.logos-label'), one('.logos-mask')], { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 85%' } });
  });
  // Publicly confirmed customers & partners: official logos from each company's site, shown in one colour (white).
  const PARTNERS = [['Chemist Warehouse', 'chemist-warehouse.svg', 'lw-cw'], ['Mercatus', 'mercatus.svg', 'lw-mc'], ['dunnhumby', 'dunnhumby.png', 'lw-dh']];
  const set = [...PARTNERS, ...PARTNERS];
  const row = (dup) => set.map(([name, file, cls], i) => {
    const hidden = dup || i >= PARTNERS.length;
    return html`
    <span key=${`${dup}${i}`} className=${`logo-slot ${cls}`} aria-hidden=${hidden ? 'true' : undefined}>
      <img src=${A(`partners/${file}`)} alt=${hidden ? '' : name} />
    </span>`;
  });
  return html`
    <section className="logos" aria-label="Partners" ref=${ref}>
      <p className="logos-label">PARTNERS</p>
      <div className="logos-mask"><div className="logos-track">${row('')}${row('d')}</div></div>
    </section>`;
}

/* ─────────────── 4–6 · Smartbadge: zoom + focus pull ─────────────── */

// `contained` (version D): the photo sits in the 650×680 box on the right, like Digitize Your Space, and the
// zoom happens inside it: whole figure → focus pulls in → push in until the badge sits in the middle of the box.
// The badge is at 65.5% / 53.8% of the box (photo cropped to cover the box, kept right of centre).
const BADGE_AT = [65.5, 53.8];
// Live status readout for the Smartbadge (version D, bottom left). Shift clock ticks, shelf frames count up.
export function BadgeStatus() {
  const [t, setT] = useState(4 * 3600 + 52 * 60 + 5);
  const [frames, setFrames] = useState(30165);
  useEffect(() => {
    const id = setInterval(() => { setT((v) => v + 1); setFrames((v) => v + 3 + Math.floor(Math.random() * 4)); }, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  const clock = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
  return html`
    <div className="bs" aria-label="Smartbadge status">
      <div className="bs-body">
        <div className="bs-device"><img src=${A('photos/smartbadge-front.png')} alt="" /><i className="bs-scan" /></div>
        <div className="bs-rows">
          <div className="bs-head"><span>Smartbadge / OWL-07</span><span className="bs-live"><i />Capturing</span></div>
          <div className="bs-row"><span>Shift</span><b>${clock}</b></div>
          <div className="bs-row"><span>Battery</span><span className="bs-bar"><i style=${{ width: '30%' }} /></span><b>30%</b></div>
          <div className="bs-row"><span>Shelf frames</span><b>${frames.toLocaleString('en-US')}</b></div>
          <div className="bs-row"><span>Associate input</span><b>None</b></div>
        </div>
      </div>
    </div>`;
}

export function Smartbadge({ contained = false }) {
  const ref = useRef(null);
  useScene(ref, ({ q, one, mm }) => {
    if (contained) {
      const titleLines = splitLines(one('.badge-title'));
      const paraLines = splitLines(one('.badge-para .para-text'));
      const bl = bulletsIn(q);
      const img = one('.badge-box img');
      gsap.set(img, { transformOrigin: `${BADGE_AT[0]}% ${BADGE_AT[1]}%` });
      revealOnEnter(ref.current, titleLines, 'top 70%');
      mm.add(DESKTOP, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${vh() * 2}`, pin: true, scrub: 1, invalidateOnRefresh: true },
        });
        tl.from(paraLines, { ...LINE_IN, duration: 0.6 }, 0.05)
          .from(bl.targets, bl.vars, 0.3)
          .from(one('.bs'), { autoAlpha: 0, y: () => 24 * u(), duration: 0.5, ease: 'power3.out' }, 0.55)
          .fromTo(img, { scale: 1.08, xPercent: 0, yPercent: 0, filter: 'blur(6px)' }, { scale: 1.45, xPercent: (50 - BADGE_AT[0]) * 0.5, yPercent: (50 - BADGE_AT[1]) * 0.5, filter: 'blur(0px)', duration: 1 }, 0)
          .to(img, { scale: 3.1, xPercent: 50 - BADGE_AT[0], yPercent: 50 - BADGE_AT[1], duration: 1.3 }, 1)
          .to({}, { duration: 0.35 });
      });
      mm.add(MOBILE, () => {
        revealOnEnter(ref.current, paraLines, 'top 60%');
        gsap.from(bl.targets, { ...bl.vars, scrollTrigger: { trigger: ref.current, start: 'top 50%' } });
        gsap.fromTo(img, { scale: 1.05 }, { scale: 2.6, xPercent: 50 - BADGE_AT[0], yPercent: 50 - BADGE_AT[1], ease: 'none', scrollTrigger: { trigger: one('.badge-box'), start: 'top 85%', end: 'bottom 30%', scrub: 1 } });
      });
      return;
    }
    const title = one('.badge-title');
    const titleLines = splitLines(title);
    const paraLines = splitLines(one('.badge-para .para-text'));
    const bl = bulletsIn(q);
    const media = one('.badge-media');


    mm.add(DESKTOP, () => {
      // Title starts bottom-left (frame 5: y=654 of 800) then moves to top-left (frame 6: y=108).
      const titleStartY = () => vh() - 50 * u() - title.offsetHeight - 108 * u();
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: () => `+=${vh() * 2.6}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
        },
      });
      // Image states straight from Figma: landing → frame 5 → frame 6.
      tl.fromTo(media,
        { x: () => -240 * u(), y: () => -356 * u(), scale: 1 },
        { x: () => -517 * u(), y: () => -490 * u(), scale: 2290 / 1954, duration: 1.1 }, 0)
        .fromTo(title, { y: titleStartY }, { y: titleStartY, duration: 0.01 }, 0)
        .from(titleLines, { ...LINE_IN, duration: 0.6 }, 0.25)
        .to(title, { y: 0, duration: 0.9 }, 1.3)
        .to(media, { x: () => -1155 * u(), y: () => -888 * u(), scale: 3284 / 1954, duration: 1.3 }, 1.3)
        .to(one('.text-scrim'), { autoAlpha: 1, duration: 0.9, ease: 'none' }, 1.4)
        .from(paraLines, { ...LINE_IN, duration: 0.6 }, 1.9)
        .from(bl.targets, bl.vars, 2.2)
        .to({}, { duration: 0.35 });
    });
    mm.add(MOBILE, () => {
      revealOnEnter(ref.current, [...titleLines, ...paraLines], 'top 40%');
      gsap.from(bl.targets, { ...bl.vars, scrollTrigger: { trigger: ref.current, start: 'top 30%' } });
    });
  });

  if (contained) {
    return html`
      <section className="badge badge--contained" ref=${ref}>
        <h2 className="h-display badge-title" data-eyebrow="AI Smartbadge™">Enable Humans with<br />AI Smartbadge™</h2>
        <${Copy} cls="badge-para" text="Make your greatest asset, your people, more capable. No operational changes. 100x the cost effectiveness of competing hardware." items=${['Fewer tedious audits', 'Safer shifts', 'More valuable roles']} />
        <${BadgeStatus} />
        <div className="badge-box"><img src=${A('badge.jpg')} alt="Store associate wearing the Augmodo Smartbadge" /></div>
      </section>`;
  }
  return html`
    <section className="badge panel" ref=${ref}>
      <div className="badge-media">
        <img src=${A('badge.jpg')} alt="Store associate wearing the Augmodo Smartbadge" />
      </div>
      <div className="text-scrim" aria-hidden="true" />
      <h2 className="h-display badge-title" data-eyebrow="AI Smartbadge™">Enable Humans with<br />AI Smartbadge™</h2>
      <${Copy} cls="badge-para" text="Make your greatest asset, your people, more capable. No operational changes. 100x the cost effectiveness of competing hardware." items=${['Fewer tedious audits', 'Safer shifts', 'More valuable roles']} />
    </section>`;
}

/* ─────────────── 7–10 · Real-time Spatialview ─────────────── */

export const PIES = [
  { top: 29.37, svg: 'pie1.svg', label: ['Out of Stock', '5.4%'] },
  { top: 176.2, svg: 'pie2.svg', label: ['Low Stock', '37.5%'] },
  { top: 323.04, svg: 'pie3.svg', label: ['Pricing Compliance', '83%'] },
];

// Live site readout for SpatialView (version D, bottom left): gaps get flagged, the team fixes them, sales at risk follow.
export function SiteStatus() {
  const [st, setSt] = useState({ flagged: 37, fixed: 29, ago: 0 });
  useEffect(() => {
    const id = setInterval(() => setSt((v) => {
      const flagged = v.flagged + (Math.random() < 0.25 ? 1 : 0);
      const fixed = Math.min(flagged, v.fixed + (Math.random() < 0.35 ? 1 : 0));
      return { flagged, fixed, ago: v.ago >= 14 ? 0 : v.ago + 1 };
    }), 1000);
    return () => clearInterval(id);
  }, []);
  const risk = '$' + ((st.flagged - st.fixed) * 148).toLocaleString('en-US');
  return html`
    <div className="bs bs--site" aria-label="Live site view">
      <div className="bs-body">
        <div className="bs-device bs-gap"><img src=${A('store.jpg')} alt="" /><i className="bs-gap-box" /></div>
        <div className="bs-rows">
          <div className="bs-head"><span>Store 214 / Live view</span><span className="bs-live"><i />Live</span></div>
          <div className="bs-row"><span>Realogram refreshed</span><b>${st.ago < 3 ? 'Just now' : `${st.ago}s ago`}</b></div>
          <div className="bs-row"><span>Gaps flagged today</span><b>${st.flagged}</b></div>
          <div className="bs-row"><span>Gaps fixed</span><span className="bs-bar"><i style=${{ width: `${(st.fixed / st.flagged) * 100}%` }} /></span><b>${st.fixed}</b></div>
          <div className="bs-row"><span>Sales at risk</span><b>${risk}</b></div>
        </div>
      </div>
    </div>`;
}

export function Spatialview({ contained = false }) {
  const ref = useRef(null);
  useScene(ref, ({ q, one, mm }) => {
    const titleLines = splitLines(one('.sv-title'));
    const paraLines = splitLines(one('.sv-para .para-text'));
    const bl = bulletsIn(q);
    const screen = one('.screen');

    if (contained) {
      // Version D: same story inside the 650×680 box on the right — the store photo softens as the
      // SpatialView card rises up into the box, then the stat tiles pop in.
      revealOnEnter(ref.current, titleLines, 'top 70%');
      const S = 590 / 874; // card scaled to sit inside the box with a 30px margin each side
      mm.add(DESKTOP, () => {
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut' },
          scrollTrigger: { trigger: ref.current, start: 'top top', end: () => `+=${vh() * 2}`, pin: true, pinReparent: true, scrub: 1, invalidateOnRefresh: true },
        });
        tl.from(paraLines, { ...LINE_IN, duration: 0.6 }, 0.05)
          .from(bl.targets, bl.vars, 0.3)
          .from(one('.bs--site'), { autoAlpha: 0, y: () => 24 * u(), duration: 0.5, ease: 'power3.out' }, 0.55)
          .fromTo(one('.sv-photo img'), { filter: 'blur(0px)', scale: 1.04 }, { filter: () => `blur(${10 * u()}px)`, scale: 1.12, duration: 1.1, ease: 'none' }, 0.5)
          .fromTo(screen, { y: () => 620 * u(), scale: S }, { y: 0, scale: S, duration: 1.1, ease: 'power2.out' }, 0.6)
          .from(q('.pie'), { scale: 0, autoAlpha: 0, duration: 0.45, stagger: 0.18, ease: 'back.out(2)' }, 1.6)
          .to({}, { duration: 0.4 });
      });
      mm.add(MOBILE, () => {
        revealOnEnter(ref.current, paraLines, 'top 60%');
        gsap.from(bl.targets, { ...bl.vars, scrollTrigger: { trigger: ref.current, start: 'top 50%' } });
        gsap.set(screen, { scale: S });
        gsap.from(screen, { y: () => 400 * u(), duration: 1, ease: 'power3.out', scrollTrigger: { trigger: one('.sv-box'), start: 'top 75%' } });
        gsap.from(q('.pie'), { scale: 0, autoAlpha: 0, stagger: 0.15, ease: 'back.out(2)', scrollTrigger: { trigger: one('.sv-box'), start: 'top 50%' } });
      });
      return;
    }

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: () => `+=${vh() * 3}`,
          // .scale-retail is pinned later for the Retail/Brand hold, and a pinned element carries a transform
          // that would trap this pin's position: fixed. Reparenting to <body> while pinned keeps it fixed.
          pin: true, pinReparent: true, scrub: 1, invalidateOnRefresh: true,
        },
      });
      tl.from(titleLines, { ...LINE_IN, duration: 0.6 }, 0.1)
        .from(paraLines, { ...LINE_IN, duration: 0.6 }, 0.8)
        .from(bl.targets, bl.vars, 1.1)
        // frame 9: slides up from below at full size (top 371) …
        // background softens only as the card arrives, so the text and card stay legible
        .fromTo(one('.spatial-bg'), { filter: 'blur(0px)' }, { filter: () => `blur(${12 * u()}px)`, duration: 1.1, ease: 'none' }, 0.8)
        .to(one('.text-scrim'), { autoAlpha: 1, duration: 1.1, ease: 'none' }, 0.8)
        .fromTo(screen, { y: () => vh() - 304 * u(), scale: 1 }, { y: () => 67 * u(), scale: 1, duration: 1.1, ease: 'power2.out' }, 0.8)
        // frame 10: settles smaller and centred (655.5 × 368), below the three-line title
        .to(screen, { y: () => 76 * u(), scale: 655.5 / 874, duration: 0.9 }, 2.0)
        .from(q('.pie'), { scale: 0, autoAlpha: 0, duration: 0.45, stagger: 0.18, ease: 'back.out(2)' }, 2.75)
        .to({}, { duration: 0.4 });
    });
    mm.add(MOBILE, () => {
      revealOnEnter(ref.current, [...titleLines, ...paraLines], 'top 40%');
      gsap.from(screen, { y: 120, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: screen, start: 'top 90%' } });
      gsap.from(q('.pie'), { scale: 0, autoAlpha: 0, stagger: 0.15, ease: 'back.out(2)', scrollTrigger: { trigger: screen, start: 'top 60%' } });
    });
  });

  const card = html`
      <div className="screen">
        <div className="screen-scan">
          <${PointCloud} src=${A('store.jpg')} box=${[874, 491]} imgRect=${[-2.27, -0.2, 876.1, 491]} params=${SCAN_PARAMS} />
        </div>
        ${PIES.map((p) => html`
          <div className="pie" key=${p.svg} style=${{ top: U(p.top) }}>
            <div className="pie-chart"><img src=${A(p.svg)} alt="" /></div>
            <p className="pie-label">${p.label[0]}<br />${p.label[1]}</p>
          </div>`)}
      </div>`;
  if (contained) {
    return html`
      <section className="spatial spatial--contained" ref=${ref}>
        <div className="sv-copy">
          <h2 className="h-display sv-title" data-eyebrow="SpatialView™">Real-time SpatialView™<br />of every site</h2>
          <${Copy} cls="sv-para" text="Pour your coffee, open your laptop, check any site live." items=${['Store-level Realograms™ of every shelf', 'Find and fix problems as they happen', 'Act before sales dip']} />
        </div>
        <${SiteStatus} />
        <div className="sv-box">
          <div className="sv-photo"><img src=${A('store.jpg')} alt="" /></div>
          ${card}
        </div>
      </section>`;
  }
  return html`
    <section className="spatial panel" ref=${ref}>
      <div className="spatial-bg"><img src=${A('store.jpg')} alt="" /></div>
      <div className="text-scrim" aria-hidden="true" />
      <div className="copy-block">
        <h2 className="h-display sv-title" data-eyebrow="SpatialView™">Real-time<br />SpatialView™ of every site</h2>
        <${Copy} cls="sv-para" text="Pour your coffee, open your laptop, check any site live." items=${['Store-level Realograms™ of every shelf', 'Find and fix problems as they happen', 'Act before sales dip']} />
      </div>
      <div className="screen">
        <div className="screen-scan">
          <${PointCloud} src=${A('store.jpg')} box=${[874, 491]} imgRect=${[-2.27, -0.2, 876.1, 491]} params=${SCAN_PARAMS} />
        </div>
        ${PIES.map((p) => html`
          <div className="pie" key=${p.svg} style=${{ top: U(p.top) }}>
            <div className="pie-chart"><img src=${A(p.svg)} alt="" /></div>
            <p className="pie-label">${p.label[0]}<br />${p.label[1]}</p>
          </div>`)}
      </div>
    </section>`;
}

/* ─────────────── 11–14 · Easy To Scale ─────────────── */

// Dotted world map traced from the "Global Product Market Fit" slide. About one dot in nine lights up in the
// brand violet (fixed pseudo-random pick, so it's the same on every load) to read as worldwide coverage.
const lit = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
const MAP_DOTS = DOTS.map(([x, y]) => { const r = lit(x, y); return { x, y, on: r < 0.11, tw: r < 0.04, d: ((r * 997) % 1) * 3 }; });

export function EasyToScale() {
  const ref = useRef(null);
  useScene(ref, ({ q, one, mm }) => {
    const lines = [...splitLines(one('.ets-title')), ...splitLines(one('.ets-para .para-text'))];
    const bl = bulletsIn(q);

    mm.add(DESKTOP, () => {
      // Taller than a screen now (map spans the content width), so it plays on entry instead of pinning.
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: { trigger: ref.current, start: 'top 65%', toggleActions: 'play none none reverse' },
      });
      tl.from(lines, { ...LINE_IN, duration: 0.8 }, 0)
        .from(bl.targets, bl.vars, 0.3)
        .from(one('.wm-dots'), { autoAlpha: 0, duration: 1 }, 0.4)
        .from(q('.wm-on'), { autoAlpha: 0, duration: 0.3, stagger: { each: 0.008, from: 'random' } }, 0.9);
    });
    mm.add(MOBILE, () => {
      revealOnEnter(ref.current, lines, 'top 40%');
      gsap.from(q('.wm-on'), { autoAlpha: 0, duration: 0.3, stagger: { each: 0.008, from: 'random' }, scrollTrigger: { trigger: one('.wm'), start: 'top 80%' } });
    });
  });

  return html`
    <section className="scale scale--map panel" ref=${ref}>
      <div className="copy-block">
        <h2 className="h-display ets-title" data-eyebrow="Deployment">Easy to scale</h2>
      </div>
      <${Copy} cls="ets-para ets-right" text="See your product in any location." items=${['Low capex', '100% passive for associates', 'New sites live in under 20 minutes', 'Coverage that compounds']} />
      <div className="wm">
        <svg className="wm-svg" viewBox=${`-0.5 -0.5 ${MAP_W} ${MAP_H}`} aria-label="World map" role="img">
          <g className="wm-dots">${MAP_DOTS.filter((d) => !d.on).map((d) => html`<circle key=${`${d.x}-${d.y}`} cx=${d.x} cy=${d.y} r="0.3" />`)}</g>
          <g>${MAP_DOTS.filter((d) => d.on).map((d) => html`<circle key=${`${d.x}-${d.y}`} className=${`wm-on${d.tw ? ' wm-tw' : ''}`} style=${{ animationDelay: `${d.d.toFixed(2)}s` }} cx=${d.x} cy=${d.y} r="0.34" />`)}</g>
        </svg>
      </div>
    </section>`;
}

/* ─────────────── 15–16 · Retail / Brand ─────────────── */

const FEATURES = {
  retail: ['Track out of stocks', 'Optimize store associate time', 'Improve compliance', 'Build automation', 'Provide DSD notifications', 'Optimize supply chain'],
  brand: ['On-shelf availability', 'Planogram compliance', 'Promotion compliance', 'Competitor benchmarks', 'Improved field rep routing', 'DSD notifications'],
};

// SpatialView trend panel: three KPIs over a 12-week line, Augmodo vs baseline. Follows the Retail/Brands toggle.
const TREND = {
  retail: { a: [72, 74, 73, 78, 80, 79, 84, 86, 85, 89, 91, 93], b: [72, 71, 73, 72, 71, 72, 70, 72, 71, 72, 71, 72], k: [['On-shelf availability', 96.4, '%', 1, '+3.1 pts'], ['Gaps fixed today', 1284, '', 0, '+212'], ['Planogram compliance', 92, '%', 0, '+6 pts']], la: 'With Augmodo', lb: 'Baseline', name: 'Retail' },
  brand: { a: [20, 22, 21, 24, 27, 26, 29, 31, 30, 33, 35, 36], b: [24, 24, 25, 24, 23, 24, 24, 25, 24, 24, 23, 24], k: [['Share of shelf', 31.2, '%', 1, '+4.8 pts'], ['Promo compliance', 88, '%', 0, '+19 pts'], ['Stores in view', 412, '', 0, 'Live']], la: 'Your brand', lb: 'Category avg', name: 'Brands' },
};
const fmt = (v, dp) => v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });

// `data` (same shape as a TREND entry) lets other pages show their own KPIs; `mode` is then just its key.
export function TrendPanel({ mode, data }) {
  const ref = useRef(null);
  const d = data || TREND[mode];
  const dRef = useRef(d); dRef.current = d;
  const all = [...d.a, ...d.b]; const lo = Math.min(...all) - 4, hi = Math.max(...all) + 4;
  const y = (v) => 200 - ((v - lo) / (hi - lo)) * 180;
  const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'}${(i / (arr.length - 1)) * 600},${y(v)}`).join(' ');
  const pa = path(d.a);

  // Each mode change (and the first time it scrolls into view) redraws the line and counts the figures up.
  const play = () => {
    const el = ref.current; if (!el) return;
    const ln = el.querySelector('.tp-ln'); const L = ln.getTotalLength();
    gsap.fromTo(ln, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.6, ease: 'power3.out' });
    gsap.fromTo(el.querySelectorAll('.tp-area, .tp-dot'), { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.9 });
    el.querySelectorAll('.tp-num').forEach((n, i) => {
      const [, to, suf, dp] = dRef.current.k[i];
      const o = { v: 0 };
      gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { n.textContent = fmt(o.v, dp) + suf; } });
    });
  };
  const seen = useRef(false);
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top 85%', once: true, onEnter: () => { seen.current = true; play(); } });
    return () => st.kill();
  }, []);
  useEffect(() => { if (seen.current) play(); }, [mode]);

  return html`
    <div className="trend" ref=${ref}>
      <div className="tp-bar"><span>SpatialView / trends</span><span>${d.name} · last 12 weeks</span></div>
      <div className="tp-kpis">
        ${d.k.map(([label, v, suf, dp, delta], i) => html`
          <div className="tp-kpi" key=${i}>
            <span className="tp-label">${label}</span>
            <b className="tp-num" data-mode=${mode}>${fmt(v, dp) + suf}</b>
            <span className="tp-delta">${delta}</span>
          </div>`)}
      </div>
      <div className="tp-chartwrap">
      <svg className="tp-chart" viewBox="0 0 600 220" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="tp-grad" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#594bff" stopOpacity=".45" /><stop offset="1" stopColor="#594bff" stopOpacity="0" /></linearGradient></defs>
        ${[0, 1, 2, 3].map((i) => html`<line key=${i} className="tp-grid" x1="0" x2="600" y1=${20 + i * 60} y2=${20 + i * 60} />`)}
        <path className="tp-area" d=${`${pa} L600,220 L0,220 Z`} />
        <path className="tp-ln2" d=${path(d.b)} />
        <path className="tp-ln" d=${pa} />
      </svg>
      <span className="tp-dot" style=${{ top: `${(y(d.a[d.a.length - 1]) / 220) * 100}%` }} />
      </div>
      <div className="tp-legend"><span><i />${d.la}</span><span><i className="d" />${d.lb}</span></div>
    </div>`;
}

export function RetailBrand() {
  const ref = useRef(null);
  const [mode, setMode] = useState('retail');
  const first = useRef(true);

  useScene(ref, ({ q, one, mm }) => {
    const lines = splitLines(one('.rb-title'));
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 75%', toggleActions: 'play none none reverse' } });
    tl.from(q('.toggle-row'), { autoAlpha: 0, y: 10, duration: 0.5 })
      .from(lines, { ...LINE_IN, duration: 0.9 }, 0.1)
      .from(q('.rb-rule'), { scaleX: 0, transformOrigin: 'left', duration: 0.8, stagger: 0.07, ease: 'power3.inOut' }, 0.1)
      .from(q('.rb-text'), { yPercent: 140, duration: 0.7, stagger: 0.07, ease: 'power3.out' }, 0.3);

    // Frames 15 → 16: hold with Spatialview still above (pin it + this section's wrapper once the
    // section's bottom meets the screen's) and flip to BRAND halfway. Clicks still work; scroll
    // only sets the mode when it crosses the midpoint.
    mm.add(DESKTOP, () => {
      let side = 'retail';
      ScrollTrigger.create({
        trigger: ref.current.parentElement, start: 'bottom bottom', end: () => `+=${vh() * 1.1}`,
        pin: true, invalidateOnRefresh: true,
        onUpdate: (self) => {
          const next = self.progress >= 0.45 ? 'brand' : 'retail';
          if (next !== side) { side = next; setMode(next); }
        },
      });
    });
  });

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    gsap.fromTo(ref.current.querySelectorAll('.rb-text'), { yPercent: 140 }, { yPercent: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' });
  }, [mode]);

  const toggle = (m) => () => setMode(m);
  return html`
    <section className=${`retail retail--${mode}`} ref=${ref}>
      <div className="toggle-row" role="tablist" aria-label="Audience">
        <button role="tab" aria-selected=${mode === 'retail'} className=${mode === 'retail' ? 'on' : ''} onClick=${toggle('retail')}>RETAIL</button>
        <button className=${`switch switch--${mode}`} aria-label="Switch audience" onClick=${toggle(mode === 'retail' ? 'brand' : 'retail')}>
          <span className="switch-track" /><span className="switch-knob" />
        </button>
        <button role="tab" aria-selected=${mode === 'brand'} className=${mode === 'brand' ? 'on' : ''} onClick=${toggle('brand')}>BRANDS</button>
      </div>
      <h2 className="h-display rb-title">Real-time Data and Trends</h2>
      <ul className="rb-list">
        ${FEATURES[mode].map((f, i) => html`
          <li key=${i}><span className="rb-rule" /><span className="rb-mask"><span className="rb-text">${f}</span></span></li>`)}
      </ul>
      <${TrendPanel} mode=${mode} />
    </section>`;
}

/* ─────────────── 17–20 · Principle cards ─────────────── */

function usePrinciple(ref, revealTween) {
  useScene(ref, ({ q, one, mm }) => {
    const titleLines = splitLines(one('.pr-title'));
    const paraLines = splitLines(one('.pr-para .para-text'));
    const bl = bulletsIn(q);
    revealOnEnter(ref.current, titleLines, 'top 70%');

    mm.add(DESKTOP, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ref.current, start: 'top top', end: () => `+=${vh() * 1.2}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
        },
      });
      tl.from(paraLines, { ...LINE_IN, duration: 0.6 }, 0.05)
        .from(bl.targets, bl.vars, 0.25);
      revealTween(tl, one('.pr-reveal'), 0.2);
      tl.to({}, { duration: 0.3 });
    });
    mm.add(MOBILE, () => {
      revealOnEnter(ref.current, paraLines, 'top 60%');
      gsap.from(bl.targets, { ...bl.vars, scrollTrigger: { trigger: ref.current, start: 'top 50%' } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: one('.pr-media'), start: 'top 70%', end: 'bottom 60%', scrub: 1 } });
      revealTween(tl, one('.pr-reveal'), 0);
    });
  });
}

// Live coverage readout for Digitize (version D, bottom left), the pair to the Smartbadge status panel.
// Aisles mapped is driven by the scan sweep's progress; shelf faces tick up and the last pass resets.
const AISLES = 18;
function StoreStatus({ api }) {
  const aisles = useRef(null); const bar = useRef(null);
  const [faces, setFaces] = useState(12480);
  const [ago, setAgo] = useState(0);
  useEffect(() => {
    api.current = (p) => {
      const n = Math.round(4 + p * (AISLES - 4));
      if (aisles.current) aisles.current.textContent = `${n} / ${AISLES}`;
      if (bar.current) bar.current.style.width = `${(n / AISLES) * 100}%`;
    };
    api.current(0);
    const id = setInterval(() => { setFaces((v) => v + 2 + Math.floor(Math.random() * 5)); setAgo((v) => (v >= 24 ? 0 : v + 1)); }, 1000);
    return () => clearInterval(id);
  }, []);
  return html`
    <div className="bs bs--store" aria-label="Store coverage">
      <div className="bs-body">
        <div className="bs-device bs-shelf"><img src=${A('store.jpg')} alt="" /><i className="bs-scan" /></div>
        <div className="bs-rows">
          <div className="bs-head"><span>Store 214 / Aisle 7</span><span className="bs-live"><i />Digitizing</span></div>
          <div className="bs-row"><span>Aisles mapped</span><span className="bs-bar"><i ref=${bar} /></span><b ref=${aisles} /></div>
          <div className="bs-row"><span>Shelf faces captured</span><b>${faces.toLocaleString('en-US')}</b></div>
          <div className="bs-row"><span>Last pass</span><b>${ago < 3 ? 'Just now' : `${ago}s ago`}</b></div>
          <div className="bs-row"><span>Extra associate steps</span><b>0</b></div>
        </div>
      </div>
    </div>`;
}

export function AugmentedWorkforce({ status = false }) {
  const ref = useRef(null);
  const cov = useRef(null);
  // The photo arrives clean; scrolling sweeps the point-cloud layer in from the right until it covers the box.
  usePrinciple(ref, (tl, el, at) => tl.fromTo(el,
    { clipPath: 'inset(0% 0% 0% 100%)' },
    { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power2.inOut', onUpdate() { cov.current?.(this.progress()); } }, at));
  if (status) useScene(ref, ({ one }) => {
    gsap.from(one('.bs--store'), { autoAlpha: 0, y: () => 24 * u(), duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 40%' } });
  });

  return html`
    <section className="principle principle--one" ref=${ref}>
      <h2 className="h-display pr-title" data-eyebrow="Passive capture">Digitize Your Space<br />Passively</h2>
      <${Copy} cls="pr-para" text="AI that works where your people work. Your team already walks the floor. Now that work digitizes it." items=${['Shelves, aisles and stockrooms captured as people work', 'A live view of every location, from any screen']} />
      ${status && html`<${StoreStatus} api=${cov} />`}
      <div className="pr-media">
        <div className="aw-photo"><img src=${A('store.jpg')} alt="Grocery produce aisle" /></div>
        <div className="pr-reveal aw-scan">
          <${PointCloud} src=${A('store.jpg')} box=${[650, 680]} imgRect=${[-346, -35.6, 1338, 750]} params=${SCAN_PARAMS} />
        </div>
      </div>
    </section>`;
}

// The full photo first, then the point-cloud effect sweeps down over the people only (privacy-people.png
// is a hand-traced mask of every person in the photo, in the photo's own square, placed like object-fit: cover).
export function Privacy() {
  const ref = useRef(null);
  // Figma image (node 252:28023): the store with shoppers already blurred out in violet. It settles in from a slight push.
  usePrinciple(ref, (tl, el, at) => tl.fromTo(el,
    { scale: 1.12 },
    { scale: 1, duration: 0.9, ease: 'power2.out' }, at));

  return html`
    <section className="principle principle--two" ref=${ref}>
      <h2 className="h-display pr-title" data-eyebrow="Privacy">World Leading Privacy</h2>
      <${Copy} cls="pr-para" text="Augmodo sees the work, not the worker." items=${['Only shelf data is processed, with state-of-the-art privacy filtering on premise', 'People are blurred in the store before any data leaves it', 'Over 99% of frames discarded within minutes', 'We do not track customers']} />
      <div className="pr-media">
        <img className="pv-photo pr-reveal" src=${A('privacy-store.png')} alt="Store aisle with shoppers blurred out in violet" />
      </div>
    </section>`;
}

/* ─────────────── 21–22 · Testimonials ─────────────── */

// Copy: "Augmodo Website Content" PDF. The quotes share one cell and cycle every 8s (or by the dots),
// so the band never changes height.
const TESTIMONIALS = [
  ['Augmodo was quick to set up and impressive in the speed to value. Within days I had deep data resulting in both micro and macro insights. Within a month our on-shelf availability improved by 30% and it continues to improve!', 'Head of Operations, Drug Retailer'],
  ['We can see where the gaps are, whether stock is in store to fill them, and what sales we’re missing – by store, category, brand, state, even POG type. We can be incredibly precise.', 'Commercial Sales Lead, Leading Global FMCG Supplier'],
  ['The biggest shift is speed and confidence. We’ve moved from historical averages and outdated images to live, store-specific insight we can act on the same day.', 'National Account Team, Health & Beauty Supplier'],
  ['We’re no longer reacting to gaps – we’re preventing them before they occur, especially around NPD launches, key consumption periods and weekend trade. All with one goal: driving sales.', 'Demand Planning Supplier Lead'],
];

export function Testimonials() {
  const ref = useRef(null);
  // Four quotes side by side (Figma: Testimonials frame). Title lines rise in, then the columns stagger up.
  useScene(ref, ({ q, one }) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 75%', toggleActions: 'play none none reverse' } });
    tl.from(splitLines(one('.t-title')), { ...LINE_IN, duration: 0.9 })
      .from(q('.t-col'), { autoAlpha: 0, y: () => 24 * u(), duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.2);
  });

  return html`
    <section className="testimonials testimonials--grid" ref=${ref}>
      <h2 className="h-display t-title" data-eyebrow="Testimonials">What our partners are<br />saying about us.</h2>
      <div className="t-grid">
        ${TESTIMONIALS.map(([quote, who], n) => html`
          <figure key=${n} className="t-col">
            <blockquote className="body para-text">“${quote}”</blockquote>
            <figcaption>${who}</figcaption>
          </figure>`)}
      </div>
    </section>`;
}

/* ─────────────── Closing CTA ─────────────── */

// Last section of the homepage and the content pages, so it also carries the legal row in place of a footer.
// With `aisle`, the homepage version: the closing line sits over the point-cloud aisle, which walks forward as you scroll.
export function Cta({ onContact, title = 'The future of work is augmented. Let’s start with yours.', label = 'Book a demo', aisle = false }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!aisle) return;
    const cloud = mountCloud(ref.current.querySelector('.cta-cloud'), { mode: 'aisle', size: 12, fov: 68, shift: 0.3, eyeLevel: true, clipY: 3, revealOnView: true });
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top bottom', end: 'bottom bottom', onUpdate: (self) => cloud.setProgress(self.progress) });
    return () => st.kill();
  }, []);
  useScene(ref, ({ one }) => {
    // Starts early: at the bottom of the page this section's top never rises past mid-screen.
    const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 85%', toggleActions: 'play none none reverse' } });
    tl.from(splitLines(one('.cta-title')), { ...LINE_IN, duration: 0.9 })
      .from(one('.cta-btn'), { autoAlpha: 0, y: 16, duration: 0.8, ease: 'power3.out' }, 0.4);
  });
  return html`
    <section className=${`cta${aisle ? ' cta--aisle' : ''}`} id="footer" ref=${ref}>
      ${aisle && html`<canvas className="cta-cloud" aria-hidden="true" /><div className="cta-shade" aria-hidden="true" />`}
      <h2 className="h-display cta-title" data-eyebrow="Get started">${title}</h2>
      <button className="btn cta-btn" onClick=${onContact}>${label}</button>
      <${Legal} />
    </section>`;
}

/* ─────────────── Footer (careers) and legal row ─────────────── */

// Social links from the content doc ("[SOCIALS ICONS]"), drawn as 20px monochrome icons.
const SOCIALS = [
  ['LinkedIn', 'https://www.linkedin.com/company/augmodo', 'M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-4.98c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.91 1.3-1.91 2.63V21h-4z'],
  ['X', 'http://x.com/augmodo/', 'M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77zm-1.08 16.18h1.7L7.4 4.73H5.58z'],
  ['Instagram', 'https://www.instagram.com/augmodoai/', 'M12 2.2c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.21 15.58 2.2 15.2 2.2 12s.01-3.58.07-4.85C2.42 3.92 3.94 2.38 7.15 2.23 8.42 2.21 8.8 2.2 12 2.2zm0 4.86a4.94 4.94 0 1 0 0 9.88 4.94 4.94 0 0 0 0-9.88zm0 8.14a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zm5.14-9.5a1.15 1.15 0 1 0 0 2.3 1.15 1.15 0 0 0 0-2.3z'],
  ['YouTube', 'https://www.youtube.com/@Augmodo', 'M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z'],
];

export function Legal() {
  return html`
    <div className="legal">
      <span>© 2026 Augmodo</span>
      <span className="socials">
        ${SOCIALS.map(([name, href, d]) => html`
          <a key=${name} href=${href} target="_blank" rel="noopener noreferrer" aria-label=${name}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d=${d} /></svg>
          </a>`)}
      </span>
      <span className="legal-links"><a href="#/faq/privacy">Privacy Policy</a><a href="#/">Terms Of Use</a></span>
    </div>`;
}

// Careers footer; the homepage ends on the CTA instead.
export function Footer() {
  const [sent, setSent] = useState(false);
  return html`
    <footer className="footer" id="footer">
      <h2 className="h-display">Stay up to date with the<br />latest from Augmodo</h2>
      <form className="signup" onSubmit=${(e) => { e.preventDefault(); setSent(true); }}>
        ${sent
          ? html`<p className="signup-thanks">Thanks, you’re on the list.</p>`
          : html`<input type="email" required placeholder="EMAIL" aria-label="Email address" />
                 <button type="submit" aria-label="Subscribe"><img src=${A('arrow.svg')} alt="" /></button>`}
      </form>
      <${Legal} />
    </footer>`;
}

/* ─────────────── Homepage version switch (A and B are the Physical AI builds one folder up) ─────────────── */

export function HeroSwitch({ version = 'c' }) {
  // Links work from both c/ and d/ (each is one folder below A and B).
  const items = [['a', '../index.html'], ['b', '../index-b.html'], ['c', '../c/'], ['d', '../d/']];
  return html`
    <nav className="ab-switch" aria-label="Homepage version">
      ${items.map(([v, href]) => html`<a key=${v} href=${href} className=${v === version ? 'on' : ''} aria-current=${v === version ? 'page' : undefined}>${v.toUpperCase()}</a>`)}
    </nav>`;
}

/* ─────────────── Video placeholder overlay ─────────────── */

export function VideoOverlay({ open, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    gsap.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 });
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  if (!open) return null;
  return html`
    <div className="video-overlay" ref=${ref} role="dialog" aria-modal="true" aria-label="Video" onClick=${onClose}>
      <video className="video-overlay-film" src=${A('augmodo-film.mp4')} autoPlay controls playsInline onClick=${(e) => e.stopPropagation()} />
      <button className="video-overlay-close" onClick=${onClose}>Close</button>
    </div>`;
}
