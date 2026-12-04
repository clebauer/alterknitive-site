import { Link } from 'react-router-dom'
import Page from '../components/ui/Page'
import PageHero from '../components/ui/PageHero'
import './DonatePage.css'

// #todo these are placeholder links, not real ones
const knitForFoodUrl = 'https://knitforfood.com/alterknitive'
const venmoUrl = 'https://venmo.com/alterknitive'

export default function DonatePage() {
  return (
    <Page title="Donate">
      <PageHero
        hero="donate"
        eyebrow="knit for food"
        title="two ways to donate"
        sub="Every dollar goes back into the little free yarn library and our in-person events."
      />

      <section className="section">
        <div className="wrap donate-grid">
          <div className="donate-card color-yellow">
            <h3>KnitForFood</h3>
            <p>Donate directly through KnitForFood, under AlterKNITive.</p>
            <a className="btn btn-dark" href={knitForFoodUrl} target="_blank" rel="noopener">donate via knitforfood</a>
          </div>
          <div className="donate-card color-mint">
            <h3>Venmo</h3>
            <p>Include "AlterKNITive" or "Knit for Food" in your memo and we'll route it to the fund.</p>
            <a className="btn btn-dark" href={venmoUrl} target="_blank" rel="noopener">donate via venmo</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="note-card">
            <p>
              Not able to donate right now? You can still help by dropping off unused yarn, needles,
              or notions at a Sip &amp; Stitch for the <Link to="/resources">little free yarn library</Link>.
            </p>
          </div>
        </div>
      </section>
    </Page>
  )
}
