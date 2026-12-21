import Page from '../components/ui/Page'
import PageHero from '../components/ui/PageHero'
import CtaSection from '../components/ui/CtaSection'
import LeadCard from '../components/ui/LeadCard'
import { leads, stats } from '../features/about/leads'
import { links } from '../features/site/links'
import './AboutPage.css'

export default function AboutPage() {
  return (
    <Page title="About">
      <PageHero
        hero="about"
        eyebrow="who we are"
        title="a community built on purpose"
        sub="AlterKNITive started with one person and a pair of needles. It's grown into a space for anyone who's been looking for one."
      />

      <section className="section">
        <div className="wrap mission-block">
          <div className="mission-text">
            <h2>our mission</h2>
            <p>
              We exist for people who haven't found their fit elsewhere: queer, neurodivergent,
              disabled, and alternative folks who want a community that gets them. We want this to be
              somewhere you can't find anywhere else: not just a group chat, but a real place with
              real people, where you can make friends in person and not only online.
            </p>
          </div>
          <div className="mission-stats">
            {stats.map((stat) => (
              <div key={stat.label} className={`stat color-${stat.color}`}>
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2 className="section-title">leadership</h2>
          <p className="section-sub">Two people, doing their best to make this sustainable.</p>
          <div className="leads-grid">
            {leads.map((lead) => (
              <LeadCard key={lead.name} lead={lead} />
            ))}
          </div>
        </div>
      </section>

      <CtaSection
        title="general questions?"
        text="For anything that isn't leadership-specific, this inbox reaches both of us."
      >
        <a className="btn btn-dark" href={`mailto:${links.email.address}`}>{links.email.address}</a>
      </CtaSection>
    </Page>
  )
}