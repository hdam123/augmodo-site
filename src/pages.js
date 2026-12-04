import { html } from './lib.js';
import { Cta } from './sections.js';
import { Page, PageHero, Band, Split, Prose, Stats } from './blocks.js';

/* ─────────────── About · Our Story (copy: "…_About:Our Story") ─────────────── */

export function OurStory({ onContact }) {
  return html`
    <${Page}>
      <${PageHero}
        eyebrow="Our Story"
        title="Physical AI for the physical workforce."
        sub="Augmodo brings real-time intelligence through wearable AI that enables people without disrupting how they work.">
        <button className="btn" onClick=${onContact}>Book a demo</button>
        <a className="btn btn--ghost" href="#/careers">Join the team</a>
      <//>
      <${Band} src="photos/story-city.jpg" alt="City lights at night from above" pos="50% 50%" />

      <${Split} title="The gap">
        <${Stats} items=${[['100+ miles', 'Driven looking for baby formula every inventory system said was in stock.']]} />
        <${Prose} lead>
          <p>Out-of-stocks, misplaced inventory and blind spots on the floor cost enterprises billions every year. It happens anywhere the system of record and physical reality drift apart: a shelf, a warehouse rack, a truck, a plant line.</p>
          <p>Augmodo enables the retail associates, warehouse teams and field reps who run the physical side of every major enterprise, and who have never had the real-time intelligence that already transformed desk-based work.</p>
          <p>The insight came from a simple problem. During the nationwide baby formula shortage, Ross Finman drove more than 100 miles looking for formula that every inventory system said was in stock. The shelves said otherwise. Ross had spent his career teaching machines to understand physical space, through robotics research at MIT and the company he built and sold to Niantic. He saw that the gap between what the screen says and what’s physically true exists everywhere work happens off a screen.</p>
        <//>
      <//>

      <${Split} tone="alt" title="How we close it">
        <${Stats} items=${[['186M', 'Square feet mapped every month across some of the largest retailers and CPG brands in the world.']]} />
        <${Prose} lead>
          <p>Augmodo closes that gap with a passive, wearable Smartbadge. People keep doing their job exactly as they always have: no new task, no scanning, no dedicated hardware, zero operational disruption to deploy at scale. As they move, the badge builds a live, real-time 3D map of what’s missing, what’s out of place, what needs attention now. Every walkthrough makes the system more accurate. For brand field teams, Repbadge does the reporting, so reps get through more stores with less paperwork.</p>
          <p>The data lands in SpatialView or the systems teams already use, turning every shift into actionable data that drives ROI from day one. Today Augmodo maps more than 186 million square feet every month across some of the largest retailers and CPG brands in the world.</p>
        <//>
      <//>

      <section className="statement">
        <p className="eyebrow" data-fade>What’s next</p>
        <p className="h-display statement-text" data-lines>The physical workforce is the largest, least-instrumented labor category on earth. Augmodo is building the infrastructure to enable them. The future of work is augmented.</p>
      </section>

      <${Band} src="photos/story-team.jpg" alt="Team working together around a table" pos="50% 85%" />

      <${Split} title="Join our team">
        <${Prose} lead><p>We strive to take the deepest tech and make it easy, approachable, and helpful to the >100m people working in commerce.</p><//>
        <div data-fade><a className="btn" href="#/careers">See open roles</a></div>
      <//>

      <${Split} tone="alt" title="Press">
        <${Prose} lead><p>Writing about Augmodo? Get our press kit, logos and photos.</p><//>
        <div className="pg-actions" data-fade>
          <a className="btn" href="mailto:press@augmodo.com?subject=Press%20kit%20request">Press kit</a>
          <a className="btn" href="mailto:press@augmodo.com">Email</a>
        </div>
      <//>

      <${Cta} onContact=${onContact} />
    <//>`;
}
