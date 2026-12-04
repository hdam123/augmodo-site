import { html } from './lib.js';
import { Cta } from './sections.js';
import { Page, PageHero, Band, Split, Prose, Rows, Stats, TextLink } from './blocks.js';

/* ─────────────── Solutions · the three pages beside For Retailers ───────────────
   Copy: "Augmodo Website Content" doc, tabs For Brands / For Brokers / For Other Industries.
   Same blocks and rhythm as For Retailers (pages.js): hero, photo band, alternating splits, CTA. */

export function Brokers({ onContact }) {
  return html`
    <${Page}>
      <${PageHero}
        eyebrow="For Brokers"
        title="Every visit, verified."
        sub="Your business is serving your CPG clients. Augmodo turns the work your reps already do into continuous, store-level evidence, so every visit is faster, every hour counts and every client sees the proof.">
        <button className="btn" onClick=${onContact}>Book a demo</button>
      <//>
      <${Band} src="photos/broker-promo.jpg" alt="Store shelf with a promotional sale sign" pos="50% 50%" />

      <${Split} title="The challenge">
        <${Prose} lead>
          <p>Brokers are measured on how much ground their reps cover, how well they can prove the work got done, and ultimately, whether their clients’ sales go up. Manual photos, checklists and reports slow every visit, and what clients get back is a snapshot, not the full picture of what’s happening on their shelves.</p>
          <p>Augmodo’s Repbadge allows for faster store visits, more stores per day and no manual audits.</p>
        <//>
      <//>

      <${Split} tone="alt" title="How it works">
        <${Rows} numbered items=${[
          ['Capture', 'Your rep walks the store wearing the Repbadge. It captures hands-free, replacing manual photos and checklists.'],
          ['Encrypt', 'Everything is encrypted on the device the moment it’s captured.'],
          ['Filter', 'Frames without audit content are discarded, and anyone incidentally in a remaining frame is masked.'],
          ['Deliver', 'Compliance findings and frame-level evidence arrive in FieldRep or through API.'],
        ]} />
      <//>

      <${Split} title="Efficiency">
        <${Rows} items=${[
          ['More stores, less paperwork.', 'No more manual photos or checklists. The badge captures as reps work, so they spend their time merchandising, talking with store managers and building incremental displays.'],
          ['Walk in knowing the gaps.', 'Where retailers share store data, reps see which gaps to close before they arrive, so the visit goes to fixing, not searching.'],
          ['Route smarter.', 'Time-of-day and day-of-week shelf data shows which stores need a visit and when, so routes move from static to dynamic.'],
        ]} />
      <//>

      <${Band} src="photos/broker-shelf.jpg" alt="Supermarket shelf with price tags" pos="50% 50%" />

      <${Split} tone="alt" title="Effectiveness">
        <${Rows} items=${[
          ['Do the highest-impact work first.', 'Every visit starts with a prioritized view of what will move sales most in that store, so reps spend their time where it counts.'],
          ['Know every visit moved the needle.', 'On-shelf availability on arrival and on departure shows the impact of each stop, store by store.'],
          ['Resets and audits, done right.', 'Capture store conditions in the background and compare the shelf to the planogram without a separate audit pass.'],
        ]} />
      <//>

      <${Split} title="Proving compliance">
        <${Rows} items=${[
          ['Show clients the shelf, not just the report.', 'Frame-level, timestamped evidence of promotions, displays, resets and completed work gives every brand you represent continuous proof of execution.'],
          ['Every client, kept separate.', 'Each client’s audit data sits in its own workspace, and clients own their data and outputs.'],
        ]} />
      <//>

      <${Cta} onContact=${onContact} title="Deliver more for every client." />
    <//>`;
}

export function OtherIndustries({ onContact }) {
  return html`
    <${Page}>
      <${PageHero}
        eyebrow="For Other Industries"
        title="Wherever work happens off a screen."
        sub="Smartbadge intelligence works anywhere people do physical work, from the retail shelf to the warehouse rack to the factory floor.">
        <button className="btn" onClick=${onContact}>Partner with us</button>
      <//>
      <${Band} src="photos/industry-warehouse.jpg" alt="Warehouse aisle between tall pallet racks" pos="50% 55%" />

      <${Split} title="The same gap, everywhere">
        <${Prose} lead>
          <p>Every physical operation runs on a system of record that drifts from reality. In a store, that gap is a lost sale. In a warehouse, it’s a wrong shipment. In a factory, it’s a wrong part. The higher the stakes, the more it’s worth to close.</p>
          <p>The Smartbadge sees the work as it happens and closes that gap in real time, whatever the site looks like.</p>
        <//>
      <//>

      <${Split} tone="alt" label="Warehouse & Logistics" title="Know what’s on every rack, not just what the system says.">
        <${Prose} lead>
          <p>Workers already walk the aisles, docks and staging areas all day. The Smartbadge turns that movement into a live picture of what’s where, so misplaced inventory and empty locations surface before they become missed shipments.</p>
        <//>
      <//>

      <${Split} label="Manufacturing" title="The right part, in the right place, every shift.">
        <${Prose} lead>
          <p>From line-side inventory to tool cribs, the Smartbadge captures what’s actually on the floor as teams work. Supervisors see what needs attention now, without adding a single task to the line.</p>
        <//>
      <//>

      <${Band} src="photos/industry-factory.jpg" alt="Automated production line on a factory floor" pos="50% 50%" />

      <${Split} tone="alt" title="More physical workplaces">
        <${Prose} lead>
          <p>Hospitals, field operations, facility maintenance and more. If your team works on its feet, the Smartbadge gives you a live view of the space and what needs attention next.</p>
        <//>
      <//>

      <${Split} title="Built the same way, everywhere">
        <${Rows} items=${[
          ['Frictionless', 'People keep working exactly as they do today. No new task, no scanning, no retrofit.'],
          ['High frequency', 'Every shift updates the picture, so you see what’s happening now, not at the next audit.'],
          ['Low capex', 'No fixed cameras or machines to install. Hand out badges, plug in a dock and go.'],
        ]} />
      <//>

      <${Cta} onContact=${onContact} title="Bring Augmodo to your operation." label="Partner with us" />
    <//>`;
}
