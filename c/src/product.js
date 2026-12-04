import { useRef } from 'react';
import { html } from './lib.js';
import { Cta } from './sections.js';
import { Page, Rows, Stats, Quotes, TextLink } from './blocks.js';
import {
  Space, PickRows, useCycle, CloudVisual, Chip, CoverageVisual, LayerStack, DeviceVisual, ApiVisual,
  PhotoVisual, DetectVisual, TaskVisual, RankVisual, PrivacySweepVisual, TimeVisual,
} from './space.js';

/* ─────────────── Product (copy: "Augmodo Website Content_Product") ───────────────
   Same space language as For Retailers / For Brands (space.js): copy left, a live visual in the 650 × 680
   box on the right. Nothing here repeats a homepage picture or visual: new photos come from Unsplash
   (assets/photos/unsplash-*, credits in UNSPLASH-CREDITS.txt), the badge shot is the Owl lineup, quotes use
   the violet band rather than the homepage grid. The closing CTA keeps the homepage point-cloud aisle on purpose. */

const QUOTES = [
  ['Augmodo was quick to set up and impressive in the speed to value. Within days I had deep data resulting in both micro and macro insights. Within a month our on-shelf availability improved by 30% and it continues to improve!', 'Head of Operations, Drug Retailer'],
  ['We can see where the gaps are, whether stock is in store to fill them, and what sales we’re missing – by store, category, brand, state, even POG type. We can be incredibly precise.', 'Commercial Sales Lead, Leading Global FMCG Supplier'],
  ['The biggest shift is speed and confidence. We’ve moved from historical averages and outdated images to live, store-specific insight we can act on the same day.', 'National Account Team, Health & Beauty Supplier'],
  ['We’re no longer reacting to gaps – we’re preventing them before they occur, especially around NPD launches, key consumption periods and weekend trade. All with one goal: driving sales.', 'Demand Planning Supplier Lead'],
];

// Hero: what the badge sees in the aisle (boxes in % of the 650 × 680 box).
const HERO_BOXES = [
  [4, 36, 20, 11, 'Facings OK'], [5, 56, 18, 11, 'Gap', 'gap'], [73, 34, 22, 11, 'Planogram OK'],
  [74, 55, 21, 12, 'Low stock', 'gap'], [57, 66, 13, 20, 'Display live'],
];

const STEPS = [
  ['Wear it.', 'Associates clip on a Smartbadge at the start of a shift, the same way they’d wear an ID badge.'],
  ['Work as usual.', 'As people move through the store, the badge passively captures what’s on the shelf. No new task, no scanning, no app to open.'],
  ['Act on it.', 'SpatialView turns every shift into a live map of what’s missing, what’s out of place and what needs attention now.'],
];

const BADGES = [
  ['Owl Mini', 'Our lightest badge yet, at 120g. Triple-camera spatial vision, full-shift battery and an associate-activated panic button.', 'Rolling out 2027'],
  ['Owl Pro', 'An all-in-one badge for facility-wide operations. Always-readable e-ink display, built-in associate-activated walkie-talkie and panic button, and up to 15 hours of battery.', 'Rolling out 2027'],
  ['Repbadge', 'For brand field teams. The badge does the reporting, so reps get through more stores with less paperwork.'],
];

const CAPABILITIES = [
  ['Out of Stock', 'Spot empty shelves as they happen and send the fix to the right person. Retailers cut gap rates by 30% or more.'],
  ['Planogram & Promotion Compliance', 'Compare what’s on the shelf to the plan and the promo, and close the gap before it costs sales.'],
  ['Share of Shelf & Competitor Benchmarks', 'See how much space your products hold, how you stack up in the aisle and whether your strategy was executed.'],
  ['DSD & Inventory', 'Know what’s actually on the shelf, not just what the system says should be there, with DSD notifications when it’s time to restock.'],
  ['Smarter Field Visits', 'Route field reps to the stores that need them most, so every visit counts.'],
];

const MODES = ['handheld', 'robot', 'fixed', 'augmodo'];

// A section whose rows pick what the box shows (hover / click, or they cycle while on screen).
function Picked({ items, render, after, ...space }) {
  const ref = useRef(null);
  const [i, pick] = useCycle(items.length, ref);
  return html`
    <div ref=${ref}>
      <${Space} ...${space} visual=${render(i)}>
        <${PickRows} items=${items} active=${i} onPick=${pick} />
        ${after}
      <//>
    </div>`;
}

// Why a badge: no rows to pick, so the coverage map cycles through the four approaches on its own.
function WhyBadge() {
  const ref = useRef(null);
  const [i] = useCycle(MODES.length, ref, 3600);
  return html`
    <div ref=${ref}>
      <${Space} tone="alt" eyebrow="Why a badge" title="Coverage that moves with the work."
        lead="A fixed camera sees one angle and stays put. A robot covers one aisle at a time, and when it goes down, the store goes dark until a service call."
        visual=${html`<${CoverageVisual} mode=${MODES[i]} />`}>
        <p className="body sp-note" data-fade>Your team already walks the whole floor, every shift. Twenty badges means shelves are seen all day, with redundancy built in: if one goes down, the other nineteen keep going. No hardware in the aisle, low capex, and it follows the work from the shelf to the stockroom.</p>
      <//>
    </div>`;
}

export function Product({ onContact }) {
  return html`
    <${Page}>
      <${Space} hero eyebrow="Product" title="See what’s really happening on your floor."
        lead="The Smartbadge™ captures the shelf while your team works. SpatialView™ turns it into a live picture of every store, so teams know exactly where to act."
        visual=${html`<${DetectVisual} src="photos/unsplash-aisle.jpg" boxes=${HERO_BOXES}><${Chip}>Aisle 7 / Live<//><//>`}>
        <div className="pg-actions" data-fade><button className="btn" onClick=${onContact}>Book a demo</button></div>
      <//>

      <${Picked} tone="alt" eyebrow="How it works" title="Wear it. Work as usual. Act on it."
        items=${STEPS}
        after=${html`<p className="body sp-note" data-fade>Setup takes less than 20 minutes per store. Plug in the charging dock, hand out the badges and walk the floor. No retrofit, no new infrastructure.</p>`}
        render=${(i) => html`<${LayerStack} active=${i} layers=${[
          html`<${PhotoVisual} src="photos/unsplash-lanyard.jpg" pos="40% 50%" spot=${[40, 53, 'Clips on like an ID badge']}><${Chip}>01 / Wear it<//><//>`,
          html`<${PhotoVisual} src="photos/unsplash-stocking.jpg" pos="80% 50%" spot=${[72, 58, 'Shelf captured']}><${Chip}>02 / Work as usual<//><//>`,
          html`<${TaskVisual} />`,
        ]} />`} />

      <${Picked} eyebrow="Smartbadge™" title="Six hardware generations in 24 months."
        lead="Each shaped by the associates who wear it. Worn like a standard ID badge, cameras facing out toward shelves and products, a full 8 to 10 hour shift on one charge, back in the dock at the end of the day to charge and sync."
        items=${BADGES.map(([t, d, tag]) => [t, d, tag])}
        render=${(i) => html`<${DeviceVisual} light src="news/02-owl-lineup.jpg" alt="Six generations of the Augmodo badge, side by side"><${Chip}>${BADGES[i][0]}${BADGES[i][2] ? ` / ${BADGES[i][2]}` : ''}<//><//>`} />

      <${Space} tone="alt" eyebrow="SpatialView™" title="Every store, in real time, from your laptop."
        lead="A clear view of what’s actually happening on the shelf, without waiting on week-old reports."
        visual=${html`<${RankVisual} src="photos/unsplash-laptop.jpg" />`}>
        <${Rows} compact items=${[
          ['Store associates', 'A daily, prioritized list of the gaps to fix first.'],
          ['Store leadership', 'Real-time shelf health, lost sales estimates and aisle coverage.'],
          ['Corporate leadership', 'Which stores need attention, with category insights and planogram reset analytics.'],
          ['Brands', 'Share of shelf, gap timelines and competitive benchmarking.'],
        ]} />
      <//>

      <${Picked} eyebrow="Capabilities" title="What it does on the shelf"
        items=${CAPABILITIES}
        render=${(i) => html`<${CloudVisual} mode="shelf" size=${10}><${Chip}>${CAPABILITIES[i][0]}<//><//>`} />

      <${Space} tone="alt" eyebrow="Your team’s time" title="Less time counting, more time selling"
        lead="The Smartbadge handles shelf audits and gap counting in the background, so teams spend their time restocking, picking online orders and helping customers."
        visual=${html`<${TimeVisual} src="photos/unsplash-shelf-tablet.jpg" pos="30% 30%" />`}>
        <${Stats} items=${[['14 hrs', 'A week per employee can go to manual shelf audits and gap counting.']]} />
      <//>

      <${Quotes} items=${QUOTES} />

      <${Space} eyebrow="Data & Integrations" title="Your data, wherever you work."
        lead="SpatialView is one place your data lands, not the only one. Drill into any store, product or timestamp and export it in a few clicks."
        bullets=${['Export from SpatialView in a few clicks', 'Augmodo APIs bring the same data into your own systems']}
        visual=${html`<${ApiVisual} />`} />

      <${WhyBadge} />

      <${Space} eyebrow="Built for trust" title="It sees the work, not the worker."
        bullets=${[
          'People in a frame are blurred in the store before any data leaves it',
          'Over 99% of frames are discarded within minutes',
          'Badges are never mapped to people, and we do not track customers',
          'Audio is captured only when an associate presses a panic button',
        ]}
        visual=${html`<${PrivacySweepVisual} src="photos/unsplash-shoppers.jpg" />`}>
        <div className="sp-link" data-fade><${TextLink} href="#/faq/privacy">Read Trust & Privacy<//></div>
      <//>

      <${Cta} onContact=${onContact} title="See it on your floor." label="Contact Us" aisle />
    <//>`;
}
