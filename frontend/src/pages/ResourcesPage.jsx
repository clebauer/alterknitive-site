import Page from '../components/ui/Page'
import PageHero from '../components/ui/PageHero'
import { resources } from '../features/resources/resources'
import './ResourcesPage.css'

export default function ResourcesPage() {
  return (
    <Page title="Resources">
      <PageHero
        hero="resources"
        eyebrow="a space we build together"
        title="community resources"
        sub="patterns, swaps, and ways to help the community thrive."
      />

      <section className="section">
        <div className="wrap">
          <h2 className="section-title">patterns &amp; how-tos</h2>
          <p className="section-sub">
            A growing list, curated by members. Have something to add? Bring it to admin hour or drop it in the Discord.
          </p>
          <div className="cards-grid">
            {resources.map((r) => (
              <div key={r.title} className={`resource-card color-${r.color}`}>
                <h3>{r.title}</h3>
                <p>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Page>
  )
}
