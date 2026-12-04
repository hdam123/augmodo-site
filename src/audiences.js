import { useEffect, useRef, useState } from 'react';
import { html } from './lib.js';
import { A, Cta, BadgeStatus } from './sections.js';
import { Page, Rows, Stats, TextLink } from './blocks.js';
import {
  Space, PickRows, useCycle, ScanVisual, CloudVisual, Chip, BadgeVisual, SpatialCardVisual,
  PrivacyVisual, TrendVisual, CoverageVisual, StoreGridVisual, RoiVisual, AuditVisual,
} from './space.js';

/* ─────────────── For Retailers and For Brands, in the homepage's space language ───────────────
   Copy: "Augmodo Website Content_For Retailers" and "…_For Brands" (latest docs). Each section is a
   Space (space.js): copy on the left, a 650 × 680 spatial visual on the right; the closing CTA walks the
   point-cloud aisle like the homepage. KPI figures in the dashboard panels are illustrative UI. */

// A section whose rows drive the visual (hover / click, or they cycle while on screen).
function Picked({ items, render, ...space }) {
  const ref = useRef(null);
  const [i, pick] = useCycle(items.length, ref);
  return html`
    <div ref=${ref}>
      <${Space} ...${space} visual=${render(i)}>
        <${PickRows} items=${items} active=${i} onPick=${pick} />
        ${space.after?.(i)}
      <//>
    </div>`;
}

/* ─────────────── For Retailers ─────────────── */

const WEARABLE = [
  ['Handhelds', 'Labor intensive, with infrequent, incomplete capture.'],
  ['Robots', 'High capex, periodic coverage, single point of failure.'],
  ['Fixed cameras', 'High capex, fixed perspective, limited coverage.'],
  ['Augmodo', 'Low capex, high frequency, distributed by design, 100% passive.'],
];
const WEARABLE_MODES = ['handheld', 'robot', 'fixed', 'augmodo'];

const LEVELS = [
  { name: 'Store Operations', lead: 'One picture across every location, no store visit needed.',
    bullets: ['Chain-wide shelf health, compliance and coverage', 'Set priorities and hold execution to standard', 'ROI, store by store'],
    data: { name: 'Store Operations', la: 'All stores', lb: 'Standard', a: [81, 82, 84, 83, 86, 88, 87, 90, 91, 90, 93, 94], b: [88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88, 88],
      k: [['Chain shelf health', 94.2, '%', 1, '+6.1 pts'], ['Stores below standard', 14, '', 0, '−22'], ['Aisle coverage', 98, '%', 0, '+11 pts']] } },
  { name: 'Merchandising', lead: 'See how every category really performs on the shelf.',
    bullets: ['Out-of-stock patterns', 'Planogram and promotion compliance', 'Space-to-sales data for your next reset', 'Data you can share with supplier partners'],
    data: { name: 'Merchandising', la: 'Category', lb: 'Last reset', a: [70, 72, 71, 75, 78, 77, 81, 83, 84, 86, 88, 91], b: [72, 71, 72, 71, 70, 71, 72, 71, 70, 71, 72, 71],
      k: [['Planogram compliance', 91, '%', 0, '+12 pts'], ['Promotion compliance', 87, '%', 0, '+16 pts'], ['Categories in view', 64, '', 0, 'All']] } },
  { name: 'E-commerce', lead: 'Pick from shelves you can trust.',
    bullets: ['Real-time on-shelf availability for pickers', 'Routes to secondary locations when a home spot is empty', 'Restocks flagged before an order fails', 'Fewer substitutions and cancellations, faster picking'],
    data: { name: 'E-commerce', la: 'Pick success', lb: 'Baseline', a: [88, 89, 89, 91, 92, 92, 94, 95, 95, 96, 97, 97], b: [88, 88, 89, 88, 88, 89, 88, 88, 89, 88, 88, 88],
      k: [['On-shelf availability', 97.1, '%', 1, '+2.9 pts'], ['Substitutions', 3.2, '%', 1, '−1.8 pts'], ['Restocks flagged', 318, '', 0, 'Today']] } },
  { name: 'In-store', lead: 'Send the team where it matters first, and keep more sales in the store.',
    bullets: ['Real-time shelf health, lost sales estimates and aisle coverage', 'A prioritized list of what to fix first', 'No manual shelf audits or gap counting', 'Zero rollout work: grab a badge, wear it, work as usual', 'It sees the shelf, never the person'],
    data: { name: 'In-store', la: 'Gaps fixed', lb: 'Gaps flagged', a: [20, 26, 31, 38, 44, 52, 60, 66, 73, 80, 86, 92], b: [34, 40, 45, 50, 56, 61, 67, 72, 78, 83, 88, 94],
      k: [['Gaps fixed today', 1284, '', 0, '+212'], ['Fix first', 12, '', 0, 'Prioritized'], ['Manual audits', 0, '', 0, 'None']] } },
];

const CAPABILITIES = [
  ['Out-of-stock detection', 'Empty facings flagged live and routed to the right associate.'],
  ['Smart gap replenishment', 'Fix the gaps with the biggest shelf impact first.'],
  ['Shelf truth signal', 'Catch mismatches between inventory systems and the shelf, so the right items get ordered.'],
  ['Planogram compliance', 'Drift caught in hours, not at the next quarterly reset.'],
  ['Promotion compliance', 'Visual proof that endcaps went live, stayed stocked and stayed compliant.'],
  ['Ecomm pick assist', 'Route pickers to secondary locations and restock before an order fails.'],
  ['Supplier visibility', 'A remote view for corporate and CPG partners, no store visit needed.'],
];

export function Solutions({ onContact }) {
  return html`
    <${Page}>
      <${Space} hero eyebrow="For Retailers" title="Track every product in every store in real-time"
        lead="Real-time shelf intelligence, with no change to how your team works. Associates wear the Smartbadge™. SpatialView™ shows HQ, store managers and associates exactly where to act."
        visual=${html`<${ScanVisual} src="photos/retail-aisle.jpg" auto><${Chip}>Store 214 / Digitizing<//><//>`}>
        <div className="pg-actions" data-fade><button className="btn" onClick=${onContact}>Book a demo</button></div>
      <//>

      <${Space} tone="alt" eyebrow="The problem" title="Every empty shelf is a silent tax on revenue."
        visual=${html`<${ScanVisual} src="photos/article-empty-shelves.jpg" focus=${[0.5, 0.5]}><${Chip}>Gaps flagged<//><//>`}>
        <${Stats} items=${[
          ['$1.2T', 'In retail sales lost globally to out-of-stocks.'],
          ['8%', 'Of SKUs out of stock at any given time.'],
          ['65%', 'Of planograms out of compliance.'],
          ['71%', 'Of shoppers leave or switch brands when they can’t find what they came for.'],
        ]} />
        <p className="body sp-note" data-fade>Most of it goes undetected until the damage is done. Handheld audits catch only part of the picture. Shelf cameras and robots are costly, high maintenance and disruptive.</p>
      <//>

      <${Space} eyebrow="The solution" title="Real-time intelligence without changing how people work."
        bullets=${[
          'Associates passively capture shelf conditions as they move through the store',
          'SpatialView turns frames into insights and tasks',
          'All-day battery, about 20 minutes to set up',
          'Delivered in the app or by API into the systems you already use',
          'One badge, more ROI: shelf intelligence, walkie-talkie and safety in one device',
        ]}
        status=${html`<${BadgeStatus} />`}
        visual=${html`<${BadgeVisual} />`} />

      <${Picked} tone="alt" eyebrow="Why a wearable" title="More places. More often. No extra task."
        lead="Associates already reach what fixed infrastructure can’t: high and low shelves, coolers and produce. Augmodo turns that movement into continuous intelligence."
        items=${WEARABLE}
        render=${(i) => html`<${CoverageVisual} mode=${WEARABLE_MODES[i]} />`} />

      <${Picked} eyebrow="Your teams" title="Built for every level of your business"
        items=${LEVELS.map((l) => [l.name, l.lead])}
        after=${(i) => html`<ul className="body bullets sp-bullets sp-sub" key=${i}>${LEVELS[i].bullets.map((b) => html`<li key=${b}>${b}</li>`)}</ul>`}
        render=${(i) => html`<${TrendVisual} mode=${`lvl${i}`} data=${LEVELS[i].data} />`} />

      <${Picked} tone="alt" eyebrow="Capabilities" title="What you can do"
        items=${CAPABILITIES}
        render=${(i) => html`<${CloudVisual} mode="shelf" size=${11}><${Chip}>${CAPABILITIES[i][0]}<//><//>`} />

      <${Space} eyebrow="ROI" title="6 to 20x typical ROI"
        visual=${html`<${RoiVisual} items=${['Revenue recovery', 'Labor productivity', 'Supplier trade funds', 'Data monetization', 'Audit cost avoidance']} />`}>
        <${Rows} compact items=${[
          ['Revenue recovery', 'The largest single driver, measurable in POS data. Retailers cut gap rates by 30% or more.'],
          ['Labor productivity', 'Hours shift from manual audits to higher-value work.'],
          ['Supplier trade funds', 'Incremental sales and fewer compliance disputes.'],
          ['Data monetization', 'Shared shelf data with suppliers offsets total program cost.'],
          ['Audit cost avoidance', 'Third-party audit spend reduced or eliminated.'],
        ]} />
      <//>

      <${Space} tone="alt" eyebrow="Private by design" title="It sees the work, not the worker."
        bullets=${[
          'Built to understand environments, products and tasks, not people',
          'People are blurred in the store before any data leaves it',
          'Badges are never mapped to people',
          'We do not track customers',
        ]}
        visual=${html`<${PrivacyVisual} />`}>
        <div className="sp-link" data-fade><${TextLink} href="#/faq/privacy">Read Trust & Privacy<//></div>
      <//>

      <${Cta} onContact=${onContact} title="See it on your floor." aisle />
    <//>`;
}

/* ─────────────── For Brands ─────────────── */

// Live readout for a field rep's badge (pairs with the homepage Smartbadge panel).
function RepStatus() {
  const [t, setT] = useState(6 * 60 + 12);
  const [frames, setFrames] = useState(4812);
  useEffect(() => {
    const id = setInterval(() => { setT((v) => v + 1); setFrames((v) => v + 3 + Math.floor(Math.random() * 4)); }, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(n).padStart(2, '0');
  return html`
    <div className="bs" aria-label="Repbadge status">
      <div className="bs-body">
        <div className="bs-device"><img src=${A('photos/smartbadge-front.png')} alt="" /><i className="bs-scan" /></div>
        <div className="bs-rows">
          <div className="bs-head"><span>Repbadge / Store visit</span><span className="bs-live"><i />Capturing</span></div>
          <div className="bs-row"><span>Visit time</span><b>${pad(Math.floor(t / 60))}:${pad(t % 60)}</b></div>
          <div className="bs-row"><span>Shelf frames</span><b>${frames.toLocaleString('en-US')}</b></div>
          <div className="bs-row"><span>Home + secondary</span><b>Both</b></div>
          <div className="bs-row"><span>Manual audit</span><b>None</b></div>
        </div>
      </div>
    </div>`;
}

const COVER = [
  ['Traditional shelf intelligence', 'About 10% of stores, captured monthly, a few categories, primary location only.'],
  ['Augmodo', 'Close to 100% coverage, high frequency, every category and every point of disruption in the store.'],
];

export function Brands({ onContact }) {
  return html`
    <${Page}>
      <${Space} hero eyebrow="For Brands" title="Shelf truth, in every store, every day."
        lead="Augmodo shows you what’s actually happening to your products in store, continuously, not quarterly."
        visual=${html`<${ScanVisual} src="photos/brand-cereal.jpg" auto><${Chip}>Share of shelf / Live<//><//>`}>
        <div className="pg-actions" data-fade><button className="btn" onClick=${onContact}>Book a demo</button></div>
      <//>

      <${Space} tone="alt" eyebrow="The problem" title="Most shelf leakage goes unseen until the damage is done."
        visual=${html`<${CloudVisual} mode="shelf" size=${11}><${Chip}>Gaps flagged<//><//>`}>
        <${Stats} items=${[
          ['$1.2T', 'In retail sales lost globally to out-of-stocks.'],
          ['8%', 'Of SKUs out of stock at any given time.'],
          ['65%', 'Of planograms out of compliance.'],
          ['71%', 'Of shoppers leave or switch brands when they can’t find your product.'],
        ]} />
        <p className="body sp-note" data-fade>Handheld audits are slow and partial. Shelf cameras and robots are expensive, high maintenance and disruptive. So brands end up deciding on a sample.</p>
      <//>

      <${Space} eyebrow="How it works" title="Repbadge + SpatialView"
        status=${html`<${RepStatus} />`}
        visual=${html`<${BadgeVisual} />`}>
        <${Rows} numbered items=${[
          ['Repbadge', 'Worn by your field reps. Captures the shelf passively during normal store work. All-day battery.'],
          ['SpatialView', 'Turns that capture into the KPIs you already manage: on-shelf availability, share of shelf and compliance.'],
          ['Your systems', 'Insights and tasks arrive in the app or by API.'],
        ]} />
      <//>

      <${Picked} tone="alt" eyebrow="Coverage" title="Traditional shelf intelligence vs Augmodo"
        items=${COVER}
        after=${() => html`<p className="body sp-note" data-fade>Plus display compliance, before and after visit measurement, supply chain optimization and real-time action.</p>`}
        render=${(i) => html`<${StoreGridVisual} mode=${i ? 'augmodo' : 'traditional'} />`} />

      <${Space} eyebrow="Visibility" title="What you can see"
        visual=${html`<${SpatialCardVisual} src="photos/brand-cooler.jpg" />`}>
        <${Rows} compact items=${[
          ['Out-of-stocks and gaps', 'What’s missing and what’s there, by location and time of day, so reps close gaps faster.'],
          ['Secondary displays', 'Confirm displays and endcaps went live and stayed stocked, with home and secondary locations measured together.'],
          ['Planogram compliance', 'The actual shelf against the plan, and what gold-standard execution is worth.'],
          ['Share of shelf', 'Your space by category, brand and store, against the competition.'],
          ['Distribution verification', 'Authorized items confirmed on shelf, true voids separated from quiet delists.'],
          ['Smarter routing', 'Time-of-day and day-of-week data shows which stores need a visit and when.'],
        ]} />
      <//>

      <${Space} tone="alt" eyebrow="ROI" title="6 to 20x typical ROI"
        visual=${html`<${RoiVisual} items=${['Recovered sales', 'Display lift', 'Rep productivity', 'Fewer disputes', 'Lower audit spend']} />`}>
        <${Rows} compact items=${[
          ['Recovered sales', 'Closing out-of-stocks faster is the largest single driver, and it shows up in POS data.'],
          ['Display lift', 'Better-executed secondary displays drive incremental sales.'],
          ['Rep productivity', 'Hours shift from manual audits to selling and merchandising.'],
          ['Fewer disputes', 'Timestamped, location-level shelf data settles compliance questions with retailers.'],
          ['Lower audit spend', 'Third-party audits reduced or replaced.'],
        ]} />
      <//>

      <${Space} eyebrow="Better together" title="Better together with retailers"
        lead="When retail associates and brand reps both wear badges, the picture is complete."
        bullets=${[
          'Retailers see shelf execution and display data they can’t generate on their own',
          'Brands see gap timing and location before a rep walks in',
        ]}
        visual=${html`<${CloudVisual} mode="aisle" size=${12} fov=${68} eyeLevel clipY=${3}><${Chip}>Retail + brand badges<//><//>`} />

      <${Space} tone="alt" eyebrow="Field teams" title="Built for your reps"
        bullets=${[
          'The Repbadge does the reporting, so reps sell more and file less',
          'A 1-hour audit drops to under 10 minutes',
          'Faster visits, more stores per day',
        ]}
        visual=${html`<${AuditVisual} />`} />

      <${Space} eyebrow="Getting started" title="It’s easy to get started"
        visual=${html`<${ScanVisual} src="photos/brand-cooler.jpg" focus=${[0.4, 0.5]}><${Chip}>KPIs live in week one<//><//>`}>
        <${Rows} numbered items=${[
          ['Align', 'Store count, rep count, categories and key use cases.'],
          ['Schedule', 'Kickoff, field rep training and weekly check-ins.'],
          ['Collect', 'Reps wear badges as they work, and data starts flowing.'],
          ['Act', 'Key KPIs go live in SpatialView one week after data collection begins.'],
        ]} />
      <//>

      <${Space} tone="alt" eyebrow="Privacy" title="Built for trust"
        lead="Only shelf data is processed. We do not track associates, reps or customers."
        visual=${html`<${PrivacyVisual} />`}>
        <div className="sp-link" data-fade><${TextLink} href="#/faq/privacy">Read Trust & Privacy<//></div>
      <//>

      <${Cta} onContact=${onContact} title="See your shelf, in every store." aisle />
    <//>`;
}
