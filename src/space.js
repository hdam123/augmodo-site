import React, { useEffect, useRef, useState } from 'react';
import { html, gsap, ScrollTrigger, MOBILE_BP } from './lib.js';
import { A, useScene, PIES, TrendPanel } from './sections.js';
import { PointCloud, SCAN_PARAMS, PRIVACY_PARAMS } from './pointcloud.js';
import { mountCloud } from './aisle.js';

/* ─────────────── Space sections for the content pages ───────────────
   The homepage (version D) language carried onto For Retailers, For Brands, FAQ and News: copy on the
   left (eyebrow, 48 light headline, 20 medium lead, ruled bullets or rows, an optional live status card)
   and a 650 × 680 "space" box on the right at x = 730, holding one spatial visual: a photo the point
   cloud sweeps over, the 3D store, the Smartbadge, the SpatialView card, the trend panel or a coverage map.
   The box stays put (sticky) while a longer left column scrolls past it. */

const DESKTOP = `(min-width: ${MOBILE_BP}px)`;
const BOX = [650, 680];
const U = (n) => `calc(var(--u) * ${n})`;

// The photo's crop inside the box, like object-fit: cover with `focus` as object-position (0–1).
// PointCloud takes the same rectangle in design px so the dots line up with the photo under them.
const coverRect = ([iw, ih], [fx, fy] = [0.5, 0.5]) => {
  const s = Math.max(BOX[0] / iw, BOX[1] / ih);
  const w = iw * s, h = ih * s;
  return [(BOX[0] - w) * fx, (BOX[1] - h) * fy, w, h];
};

// Pixel sizes of the photos used in boxes (for coverRect).
export const PHOTOS = {
  'store.jpg': [1456, 816],
  'photos/retail-aisle.jpg': [2880, 2160],
  'photos/brand-cereal.jpg': [2880, 2160],
  'photos/brand-cooler.jpg': [2880, 1920],
  'photos/article-empty-shelves.jpg': [2776, 2082],
  'photos/article-drinks-shelf.jpg': [2880, 2160],
  'photos/retail-checkout.jpg': [2880, 2297],
  'photos/unsplash-aisle.jpg': [1600, 1067],
  'photos/unsplash-shoppers.jpg': [1600, 1067],
};

/* ─────────────── The section ─────────────── */

// eyebrow / title / lead / bullets are the homepage copy pattern; `children` add rows, stats or links
// under it; `status` is a live card at the foot of the column; `visual` fills the box.
export function Space({ id, eyebrow, title, lead, bullets, children, status, visual, tone, hero, className = '' }) {
  const H = hero ? 'h1' : 'h2';
  return html`
    <section id=${id} className=${`sp${tone ? ` sp--${tone}` : ''}${hero ? ' sp--hero' : ''} ${className}`}>
      <div className="sp-copy">
        <${H} className="h-display sp-title" data-eyebrow=${eyebrow} data-lines>${title}<//>
        ${lead && html`<p className="body para-text sp-lead" data-lines>${lead}</p>`}
        ${bullets && html`
          <ul className="body bullets sp-bullets">
            ${bullets.map((b, i) => html`<li key=${i} data-fade>${b}</li>`)}
          </ul>`}
        ${children}
        ${status && html`<div className="sp-status" data-fade>${status}</div>`}
      </div>
      <div className="sp-stage">
        <div className="sp-box">${visual}</div>
      </div>
    </section>`;
}

// Ruled rows the visual follows: hovering or clicking a row picks it, otherwise they cycle on their own
// while the section is on screen. [title, text, tag?].
export function PickRows({ items, active, onPick }) {
  return html`
    <ul className="rows sp-pick">
      ${items.map(([title, text, tag], i) => html`
        <li key=${i} className=${i === active ? 'on' : ''}>
          <span className="row-rule" />
          <button className="row" data-fade onMouseEnter=${() => onPick(i, true)} onFocus=${() => onPick(i, true)} onClick=${() => onPick(i, true)}>
            <span className="row-title">${title}${tag && html`<span className="row-tag sp-tag">${tag}</span>`}</span>
            ${text && html`<span className="row-text">${text}</span>`}
          </button>
        </li>`)}
    </ul>`;
}

// Index that advances every `ms` while `ref`'s section is in view, until someone picks one by hand.
export function useCycle(count, ref, ms = 3200) {
  const [i, setI] = useState(0);
  const held = useRef(false);
  useEffect(() => {
    let id = 0;
    const st = ScrollTrigger.create({
      trigger: ref.current, start: 'top 70%', end: 'bottom 30%',
      onToggle: (self) => {
        clearInterval(id);
        if (self.isActive && !held.current) id = setInterval(() => !held.current && setI((v) => (v + 1) % count), ms);
      },
    });
    return () => { clearInterval(id); st.kill(); };
  }, []);
  const pick = (n, byHand) => { if (byHand) held.current = true; setI(n); };
  return [i, pick];
}

/* ─────────────── Visuals (each fills the 650 × 680 box) ─────────────── */

// Scroll tween on the box's section: from `start` to `end`, scrubbed.
const scrubOn = (el, start = 'top 75%', end = 'center 50%') => ({ trigger: el.closest('section'), start, end, scrub: 1 });

// Photo, then the point cloud sweeps across it as the section comes up (Digitize Your Space).
// `auto` plays the sweep once on load instead (page heroes).
export function ScanVisual({ src, focus, auto, children }) {
  const ref = useRef(null);
  const rect = coverRect(PHOTOS[src], focus);
  useScene(ref, ({ one }) => {
    const layer = one('.spv-scan'); const line = one('.spv-line');
    const tl = auto
      ? gsap.timeline({ delay: 0.5, defaults: { ease: 'power2.inOut' } })
      : gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubOn(ref.current) });
    tl.fromTo(layer, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: auto ? 2.4 : 1 }, 0)
      .fromTo(line, { left: '100%', autoAlpha: 1 }, { left: '0%', duration: auto ? 2.4 : 1 }, 0)
      .to(line, { autoAlpha: 0, duration: 0.15 });
  });
  const pos = `${(focus?.[0] ?? 0.5) * 100}% ${(focus?.[1] ?? 0.5) * 100}%`;
  return html`
    <div className="spv" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="" style=${{ objectPosition: pos }} />
      <div className="spv-scan"><${PointCloud} src=${A(src)} box=${BOX} imgRect=${rect} params=${SCAN_PARAMS} /></div>
      <i className="spv-line" />
      ${children}
    </div>`;
}

// The procedural point-cloud store (aisle.js). 'orbit' circles the whole floor; 'shelf' looks along one
// bay, walking it as the page scrolls, with empty facings lit up as orange gaps.
export function CloudVisual({ mode = 'orbit', children, ...opts }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current.querySelector('canvas');
    const cloud = mountCloud(canvas, { mode, revealOnView: true, ...opts });
    const st = ScrollTrigger.create({ trigger: ref.current.closest('section'), start: 'top bottom', end: 'bottom top', onUpdate: (self) => cloud.setProgress(self.progress) });
    return () => st.kill();
  }, []);
  return html`
    <div className=${`spv spv--cloud spv--${mode}`} ref=${ref}>
      <canvas className="spv-canvas" aria-hidden="true" />
      ${children}
    </div>`;
}

// Small label pinned to the box (top left), e.g. the capability being shown.
export const Chip = ({ children, live = true }) => html`
  <div className="spv-chip">${live && html`<span className="bs-live"><i /></span>`}<span>${children}</span></div>`;

// The associate photo, pushing in on the Smartbadge as the section scrolls (same framing as the homepage).
const BADGE_AT = [65.5, 53.8];
export function BadgeVisual({ children }) {
  const ref = useRef(null);
  useScene(ref, ({ one }) => {
    const img = one('img');
    gsap.set(img, { transformOrigin: `${BADGE_AT[0]}% ${BADGE_AT[1]}%` });
    gsap.fromTo(img, { scale: 1.08, filter: 'blur(6px)' }, {
      scale: 2.4, xPercent: (50 - BADGE_AT[0]) * 0.8, yPercent: (50 - BADGE_AT[1]) * 0.8, filter: 'blur(0px)', ease: 'power1.inOut',
      scrollTrigger: scrubOn(ref.current, 'top 80%', 'bottom 40%'),
    });
  });
  return html`
    <div className="spv spv--badge" ref=${ref}>
      <img src=${A('badge.jpg')} alt="Store associate wearing the Augmodo badge" />
      ${children}
    </div>`;
}

// SpatialView card rising over the softened store photo, then the three stat tiles pop in.
export function SpatialCardVisual({ src = 'store.jpg' }) {
  const ref = useRef(null);
  const S = 590 / 874;
  useScene(ref, ({ q, one }) => {
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubOn(ref.current, 'top 75%', 'center 45%') });
    tl.fromTo(one('.spv-photo'), { filter: 'blur(0px)', scale: 1.04 }, { filter: () => `blur(${10 * (innerWidth / 1440)}px)`, scale: 1.12, duration: 1 }, 0)
      .fromTo(one('.screen'), { y: () => 620 * (innerWidth / 1440), scale: S }, { y: 0, scale: S, duration: 1, ease: 'power2.out' }, 0.1)
      .from(q('.pie'), { scale: 0, autoAlpha: 0, duration: 0.35, stagger: 0.15, ease: 'back.out(2)' }, 0.9);
  });
  return html`
    <div className="spv spv--sv" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="" />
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
    </div>`;
}

// The store with shoppers blurred out in violet, settling in from a slight push (World Leading Privacy).
export function PrivacyVisual() {
  const ref = useRef(null);
  useScene(ref, ({ one }) => {
    gsap.fromTo(one('img'), { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: scrubOn(ref.current, 'top 85%', 'center 50%') });
  });
  return html`
    <div className="spv" ref=${ref}>
      <img className="spv-photo" src=${A('privacy-store.png')} alt="Store aisle with shoppers blurred out in violet" />
    </div>`;
}

// The SpatialView trend panel (homepage Retail / Brands) centred in the box.
export const TrendVisual = ({ mode, data }) => html`
  <div className="spv spv--trend"><${TrendPanel} mode=${mode} data=${data} /></div>`;

/* ── Coverage map: a store floor seen from above, one dot per shelf face. Each way of capturing the shelf
   is a set of moving sensors that light the faces near them; lit faces fade unless they're seen again. ── */

const FLOOR = { x0: 70, x1: 580, rows: [150, 210, 290, 350, 430, 490, 570], step: 12 };
const FACES = FLOOR.rows.flatMap((y) => {
  const out = [];
  for (let x = FLOOR.x0; x <= FLOOR.x1; x += FLOOR.step) out.push([x, y]);
  return out;
});
const LANES = [120, 250, 390, 530]; // walkways between the gondolas
// Sensor sets. A walker moves along a lane (y) back and forth; a camera is fixed with a cone.
const COVERAGE = {
  handheld: { decay: 0.004, walkers: [{ lane: 1, speed: 0.6, phase: 0.2, burst: true }], label: 'Handheld audit', note: 'Labor intensive, infrequent, incomplete' },
  robot: { decay: 0.012, robot: true, label: 'Robot', note: 'One machine on one loop, periodic coverage' },
  fixed: { decay: 0.05, cams: [[70, 120, 0.35], [580, 390, Math.PI - 0.35], [325, 530, -Math.PI / 2]], label: 'Fixed cameras', note: 'A fixed perspective, limited coverage' },
  augmodo: { decay: 0.0018, walkers: LANES.map((lane, i) => ({ lane: i, speed: 0.55 + i * 0.09, phase: i * 0.27 })).concat([{ lane: 2, speed: 0.4, phase: 0.6 }, { lane: 0, speed: 0.72, phase: 0.85 }]), label: 'Augmodo', note: 'Every associate is a sensor, 100% passive' },
};

export function CoverageVisual({ mode }) {
  const ref = useRef(null);
  const modeRef = useRef(mode); modeRef.current = mode;
  useEffect(() => {
    const svg = ref.current.querySelector('svg');
    const dots = [...svg.querySelectorAll('.cv-face')];
    const sensors = [...svg.querySelectorAll('.cv-sensor')];
    const cones = [...svg.querySelectorAll('.cv-cone')];
    const lit = new Float32Array(FACES.length);
    let raf = 0, last = performance.now(), visible = false, t = 0, prev = null;
    const light = (x, y, r) => FACES.forEach(([fx, fy], i) => {
      const d = Math.hypot(fx - x, fy - y);
      if (d < r) lit[i] = Math.min(1, lit[i] + (1 - d / r) * 0.5);
    });
    const frame = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
      const m = modeRef.current; const c = COVERAGE[m];
      if (m !== prev) { lit.fill(m === 'augmodo' ? 0.35 : 0); prev = m; t = 0; }
      for (let i = 0; i < lit.length; i++) lit[i] = Math.max(0, lit[i] - c.decay);
      const pts = [];
      (c.walkers || []).forEach((w) => {
        const p = (Math.sin((t * w.speed * 0.5 + w.phase) * Math.PI * 2) + 1) / 2;
        const x = FLOOR.x0 + p * (FLOOR.x1 - FLOOR.x0);
        const y = LANES[w.lane];
        if (w.burst) { // a handheld audit: short bursts, long gaps
          const on = (t % 6) < 1.4;
          if (on) light(x, y, 70);
          pts.push([x, y, on]);
        } else { light(x, y, 70); pts.push([x, y, true]); }
      });
      if (c.robot) { // serpentine through every lane, one pass at a time
        const L = LANES.length; const s = (t * 0.09) % L; const k = Math.floor(s); const f = s - k;
        const x = FLOOR.x0 + (k % 2 ? 1 - f : f) * (FLOOR.x1 - FLOOR.x0);
        light(x, LANES[k], 70); pts.push([x, LANES[k], true]);
      }
      (c.cams || []).forEach(([cx, cy, a]) => FACES.forEach(([fx, fy], i) => {
        const d = Math.hypot(fx - cx, fy - cy); let da = Math.atan2(fy - cy, fx - cx) - a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (d < 260 && Math.abs(da) < 0.32) lit[i] = Math.min(1, lit[i] + 0.2);
      }));
      dots.forEach((el, i) => { el.style.opacity = (0.16 + lit[i] * 0.84).toFixed(3); el.classList.toggle('on', lit[i] > 0.15); });
      sensors.forEach((el, i) => {
        const p = pts[i];
        el.style.opacity = p ? (p[2] ? 1 : 0.35) : 0;
        if (p) el.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
      });
      cones.forEach((el, i) => { el.style.opacity = c.cams && c.cams[i] ? 1 : 0; });
      const pct = Math.round((lit.reduce((a, v) => a + (v > 0.15 ? 1 : 0), 0) / lit.length) * 100);
      const out = ref.current?.querySelector('.cv-pct'); if (out) out.textContent = `${pct}%`;
      if (visible) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const c = COVERAGE[mode];
  const cams = COVERAGE.fixed.cams;
  return html`
    <div className="spv spv--map" ref=${ref}>
      <div className="cv-bar"><span>SpatialView / store floor</span><span className="bs-live"><i />Live</span></div>
      <svg className="cv-svg" viewBox="0 0 650 680" aria-hidden="true">
        ${FLOOR.rows.filter((_, i) => i % 2 === 0).map((y, i) => html`
          <rect key=${i} className="cv-gondola" x=${FLOOR.x0 - 8} y=${y - 8} width=${FLOOR.x1 - FLOOR.x0 + 16} height=${(FLOOR.rows[i * 2 + 1] || y) - y + 16} />`)}
        ${cams.map(([cx, cy, a], i) => html`
          <path key=${i} className="cv-cone" d=${`M${cx},${cy} L${cx + Math.cos(a - 0.32) * 260},${cy + Math.sin(a - 0.32) * 260} A260,260 0 0 1 ${cx + Math.cos(a + 0.32) * 260},${cy + Math.sin(a + 0.32) * 260} Z`} />`)}
        ${FACES.map(([x, y], i) => html`<circle key=${i} className="cv-face" cx=${x} cy=${y} r="3" />`)}
        ${[0, 1, 2, 3, 4, 5].map((i) => html`<g key=${i} className="cv-sensor"><circle r="11" className="cv-halo" /><circle r="4.5" /></g>`)}
      </svg>
      <div className="cv-foot">
        <div><span className="cv-label">${c.label}</span><span className="cv-note">${c.note}</span></div>
        <div className="cv-stat"><b className="cv-pct">0%</b><span>Shelf faces seen</span></div>
      </div>
    </div>`;
}

/* ── Store grid: 100 stores, lit by how often each one is actually seen. ── */
export function StoreGridVisual({ mode }) {
  const ref = useRef(null);
  const modeRef = useRef(mode); modeRef.current = mode;
  useEffect(() => {
    const cells = [...ref.current.querySelectorAll('.sg-cell')];
    // Ten fixed stores for the sampled panel (spread over the grid).
    const sample = new Set([3, 17, 26, 38, 44, 51, 67, 72, 85, 98]);
    let id = 0;
    const tick = () => {
      const m = modeRef.current;
      cells.forEach((el, i) => {
        const on = m === 'augmodo' ? (i !== 41 && i !== 76) : sample.has(i);
        el.classList.toggle('on', on);
        if (on && Math.random() < (m === 'augmodo' ? 0.08 : 0.01)) { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }
      });
    };
    tick(); id = setInterval(tick, 400);
    return () => clearInterval(id);
  }, []);
  const aug = mode === 'augmodo';
  return html`
    <div className="spv spv--grid" ref=${ref}>
      <div className="cv-bar"><span>Stores in view</span><span className="bs-live"><i />${aug ? 'High frequency' : 'Monthly'}</span></div>
      <div className="sg">${Array.from({ length: 100 }, (_, i) => html`<i key=${i} className="sg-cell" />`)}</div>
      <div className="cv-foot">
        <div><span className="cv-label">${aug ? 'Augmodo' : 'Traditional shelf intelligence'}</span>
          <span className="cv-note">${aug ? 'Every category and every point of disruption in the store' : 'A few categories, primary location only'}</span></div>
        <div className="cv-stat"><b>${aug ? '~100%' : '~10%'}</b><span>Of stores covered</span></div>
      </div>
    </div>`;
}

/* ── ROI: the drivers stacked from the largest down (no figures, just the order the copy gives). ── */
export function RoiVisual({ items, figure = '6–20x', caption = 'Typical ROI' }) {
  const ref = useRef(null);
  useScene(ref, ({ q }) => {
    gsap.from(q('.roi-fill'), { scaleX: 0, transformOrigin: 'left', duration: 1.1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 75%', toggleActions: 'play none none reverse' } });
  });
  return html`
    <div className="spv spv--roi" ref=${ref}>
      <div className="roi-head"><b className="roi-fig">${figure}</b><span>${caption}</span></div>
      <ul className="roi-list">
        ${items.map((t, i) => html`
          <li key=${i}><span className="roi-name">${t}</span><span className="roi-bar"><i className="roi-fill" style=${{ width: `${100 - i * 15}%` }} /></span></li>`)}
      </ul>
      <p className="roi-note">Largest driver first</p>
    </div>`;
}

/* ── Rep visit: the manual audit against the badge doing the reporting. ── */
export function AuditVisual() {
  const ref = useRef(null);
  useScene(ref, ({ q }) => {
    gsap.from(q('.au-fill'), { scaleX: 0, transformOrigin: 'left', duration: 1.4, stagger: 0.25, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 75%', toggleActions: 'play none none reverse' } });
  });
  return html`
    <div className="spv spv--audit" ref=${ref}>
      <div className="cv-bar"><span>Store visit / shelf audit</span><span className="bs-live"><i />Repbadge</span></div>
      <div className="au">
        <div className="au-row"><span className="au-label">Manual audit</span><b className="au-fig">1 hr</b><span className="au-bar"><i className="au-fill au-fill--old" /></span></div>
        <div className="au-row"><span className="au-label">With the Repbadge</span><b className="au-fig au-fig--new">${"<10 min"}</b><span className="au-bar"><i className="au-fill" style=${{ width: '16%' }} /></span></div>
      </div>
      <div className="cv-foot"><div><span className="cv-label">Faster visits, more stores per day</span><span className="cv-note">The badge does the reporting, so reps sell more and file less</span></div></div>
    </div>`;
}

/* ── Several visuals in one box, crossfading to the `active` one (steps that each have their own picture). ── */
export const LayerStack = ({ active, layers }) => html`
  <div className="spv">
    ${layers.map((l, i) => html`<div key=${i} className=${`spv-layer${i === active ? ' on' : ''}`}>${l}</div>`)}
  </div>`;

/* ── A product shot on its own stage (the badge lineup on Product). Rises in as the section arrives. ── */
export function DeviceVisual({ src = 'photos/smartbadge-front.png', alt = '', light, children }) {
  const ref = useRef(null);
  useScene(ref, ({ one }) => {
    gsap.fromTo(one('.dv-badge'), { y: () => 60 * (innerWidth / 1440), autoAlpha: 0.4 }, { y: 0, autoAlpha: 1, ease: 'none', scrollTrigger: scrubOn(ref.current, 'top 85%', 'center 50%') });
  });
  return html`
    <div className=${`spv spv--device${light ? ' spv--light' : ''}`} ref=${ref}>
      ${!light && html`<div className="dv-rings" aria-hidden="true"><i /><i /><i /></div>`}
      <div className="dv-badge"><img src=${A(src)} alt=${alt} /></div>
      ${children}
    </div>`;
}

/* ── A plain photo with an optional pulsing hotspot (x, y in % of the box) and its label. ── */
export function PhotoVisual({ src, pos = '50% 50%', spot, children }) {
  const ref = useRef(null);
  useScene(ref, ({ one }) => {
    gsap.fromTo(one('.spv-photo'), { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: scrubOn(ref.current, 'top 90%', 'center 50%') });
  });
  return html`
    <div className="spv" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="" style=${{ objectPosition: pos }} />
      ${spot && html`<div className="hs" style=${{ left: `${spot[0]}%`, top: `${spot[1]}%` }}><i /><i /><span>${spot[2]}</span></div>`}
      ${children}
    </div>`;
}

/* ── What the badge sees while someone works: detection boxes land on the shelf one after another. ── */
export function DetectVisual({ src, pos = '50% 50%', boxes, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const els = [...ref.current.querySelectorAll('.dt-box')];
    let n = 0;
    const id = setInterval(() => {
      els.forEach((el, i) => el.classList.toggle('on', i <= n % (els.length + 2)));
      n += 1;
    }, 700);
    return () => clearInterval(id);
  }, []);
  return html`
    <div className="spv spv--detect" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="" style=${{ objectPosition: pos }} />
      ${boxes.map(([x, y, w, h, label, kind], i) => html`
        <div key=${i} className=${`dt-box dt-${kind || 'ok'}`} style=${{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}><span>${label}</span></div>`)}
      ${children}
    </div>`;
}

/* ── Act on it: the day's fixes, highest shelf impact first, ticking off as the team works. ── */
const TASKS = [
  ['Aisle 7 / Bay 3', 'Cereal, 4 facings empty', 'Out of stock'],
  ['Aisle 12 / Endcap', 'Promo display half stocked', 'Promotion'],
  ['Aisle 3 / Bay 9', 'Pasta sauce in the wrong bay', 'Planogram'],
  ['Cooler 2', 'Yogurt low, backstock on hand', 'Low stock'],
  ['Aisle 18 / Bay 1', 'Price label missing', 'Label'],
];
export function TaskVisual() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setDone((d) => (d >= TASKS.length ? 0 : d + 1)), 1400);
    return () => clearInterval(id);
  }, []);
  return html`
    <div className="spv spv--tasks">
      <div className="cv-bar"><span>SpatialView / Fix first</span><span className="bs-live"><i />Live</span></div>
      <ol className="tk">
        ${TASKS.map(([where, what, tag], i) => html`
          <li key=${i} className=${i < done ? 'done' : ''}>
            <span className="tk-check" />
            <span className="tk-body"><b>${where}</b><span>${what}</span></span>
            <span className="tk-tag">${tag}</span>
          </li>`)}
      </ol>
      <div className="cv-foot"><div><span className="cv-label">${done} of ${TASKS.length} fixed</span><span className="cv-note">Sorted by shelf impact, sent to the right associate</span></div></div>
    </div>`;
}

/* ── SpatialView across stores: the chain ranked by shelf health, over a softened laptop photo. ── */
const RANK = [['Store 214', 97], ['Store 088', 95], ['Store 131', 91], ['Store 042', 84], ['Store 176', 78], ['Store 019', 71]];
export function RankVisual({ src }) {
  const ref = useRef(null);
  useScene(ref, ({ q }) => {
    gsap.from(q('.rk-fill'), { scaleX: 0, transformOrigin: 'left', duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 70%', toggleActions: 'play none none reverse' } });
  });
  return html`
    <div className="spv spv--rank" ref=${ref}>
      <img className="spv-photo rk-bg" src=${A(src)} alt="" />
      <div className="rk">
        <div className="tp-bar"><span>SpatialView / All stores</span><span>Shelf health, today</span></div>
        <ul>
          ${RANK.map(([name, v], i) => html`
            <li key=${i} className=${v < 80 ? 'warn' : ''}><span>${name}</span><span className="rk-bar"><i className="rk-fill" style=${{ width: `${v}%` }} /></span><b>${v}%</b></li>`)}
        </ul>
        <p className="rk-note">2 stores need attention</p>
      </div>
    </div>`;
}

/* ── Privacy: the shoppers photo, with the violet privacy dots sweeping down over the whole frame. ── */
export function PrivacySweepVisual({ src }) {
  const ref = useRef(null);
  const rect = coverRect(PHOTOS[src]);
  useScene(ref, ({ one }) => {
    gsap.fromTo(one('.spv-scan'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: scrubOn(ref.current, 'top 75%', 'center 45%') });
  });
  return html`
    <div className="spv" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="Shoppers in a supermarket aisle" />
      <div className="spv-scan"><${PointCloud} src=${A(src)} box=${BOX} imgRect=${rect} params=${PRIVACY_PARAMS} /></div>
    </div>`;
}

/* ── Time back: a week of shelf audits, before and after, over a photo of the work people do instead. ── */
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export function TimeVisual({ src, pos }) {
  const ref = useRef(null);
  useScene(ref, ({ q }) => {
    gsap.fromTo(q('.tv-old'), { scaleY: 1 }, { scaleY: 0.04, transformOrigin: 'bottom', stagger: 0.05, ease: 'none', scrollTrigger: scrubOn(ref.current, 'top 70%', 'center 40%') });
  });
  return html`
    <div className="spv" ref=${ref}>
      <img className="spv-photo" src=${A(src)} alt="Associate checking shelves with a tablet" style=${{ objectPosition: pos }} />
      <div className="tv">
        <div className="tp-bar"><span>Manual shelf audits</span><span>Hours per day</span></div>
        <div className="tv-bars">${WEEK.map((d) => html`<div key=${d} className="tv-day"><span className="tv-col"><i className="tv-old" /></span><span>${d}</span></div>`)}</div>
      </div>
    </div>`;
}

/* ── Data & integrations: the same shelf data arriving as an API response, line by line. ── */
const API_LINES = [
  ['c', 'GET /v1/stores/214/shelf?aisle=7'],
  ['k', '{'],
  ['p', '  "store": 214,'],
  ['p', '  "aisle": 7,'],
  ['p', '  "captured": "2026-12-04T09:41:12Z",'],
  ['p', '  "gaps": ['],
  ['g', '    { "bay": 3, "shelf": 2, "facings": 4, "status": "out_of_stock" },'],
  ['g', '    { "bay": 5, "shelf": 4, "facings": 2, "status": "low" }'],
  ['p', '  ],'],
  ['p', '  "planogram_compliance": 0.92,'],
  ['p', '  "people_in_frame": "blurred_on_device"'],
  ['k', '}'],
];
export function ApiVisual() {
  const ref = useRef(null);
  useScene(ref, ({ q }) => {
    gsap.from(q('.api-line'), { autoAlpha: 0, x: -8, duration: 0.35, stagger: 0.09, ease: 'power2.out', scrollTrigger: { trigger: ref.current, start: 'top 70%', toggleActions: 'play none none reverse' } });
  });
  return html`
    <div className="spv spv--api" ref=${ref}>
      <div className="cv-bar"><span>Augmodo API</span><span className="bs-live"><i />200 OK</span></div>
      <pre className="api">${API_LINES.map(([k, t], i) => html`<span key=${i} className=${`api-line api-${k}`}>${t}</span>`)}</pre>
      <div className="cv-foot"><div><span className="cv-label">SpatialView or your own systems</span><span className="cv-note">The same shelf data, wherever your teams already work</span></div></div>
    </div>`;
}

export { DESKTOP };
