import Page from '../components/ui/Page'
import CtaSection from '../components/ui/CtaSection'
import MemberCount from '../components/ui/MemberCount'
import { events, eventWhere } from '../features/events/events'
import { leads } from '../features/about/leads'
import { links } from '../features/site/links'
import './HomePage.css'
import './LandingPage.css'

// TEMPORARY: the one-page site that's live while the full site is built.
// shown in production when VITE_LANDING_ONLY=true (see App.jsx). preview locally at /landing.
// photos for you + jessie live in features/about/leads.js

const landingEvents = events.filter((e) => e.onLanding)

// each event's links; falls back to the meetup group page if none are set in events.js
const urlsFor = (e) => (e.urls?.length ? e.urls : [{ url: links.meetup.url }])

export default function LandingPage() {
  return (
    <Page title="Home">
      <section className="hero landing-hero">
        <div className="wrap hero-inner">
          <MemberCount />
          <h1>if you've been craving community, this is the right place for you.</h1>
          <p className="hero-sub">
            a fiber arts community for everyone, centering queer, neurodivergent, and disabled folks
          </p>
          <div className="button-row">
            <a className="btn btn-dark" href="#events">find an event</a>
            <a className="btn btn-outline" href={links.instagram.url} target="_blank" rel="noopener">
              follow on instagram
            </a>
          </div>
        </div>
      </section>

      <section className="landing-section" id="events">
        <div className="wrap">
          <div className="landing-head">
            <h2>come sit with us</h2>
          </div>
          <div className="landing-events">
            {landingEvents.map((e) => (
              <div key={e.title} className={`landing-card landing-event accent-${e.color}`}>
                  <span className="landing-tag">{e.tag}</span>
                  <h3>{e.title}</h3>
                  <p className="landing-when">{e.when}</p>
                  <p className="landing-where">{eventWhere(e)}</p>
                  <p className="landing-short">{e.short}</p>
                  <p className="landing-dates">
                    {urlsFor(e).map((u) => (
                      <a key={u.url} href={u.url} target="_blank" rel="noopener">
                        {u.label || 'event link'} ↗<span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </p>
                </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section" id="about">
        <div className="wrap">
          <div className="landing-about-intro">
            <h2>who we are</h2>
          </div>
          <div className="landing-leads">
            {leads.map((lead) => (
              <div key={lead.name} className={`landing-card landing-lead accent-${lead.color}`}>
                <div className="landing-avatar">
                  {lead.photo ? (
                    <img src={lead.photo} alt={lead.name} />
                  ) : (
                    <span aria-hidden="true">{lead.name[0]}</span>
                  )}
                </div>
                <div className="landing-lead-text">
                  <h3>{lead.name}</h3>
                  <p className="landing-role">{lead.role}</p>
                  <a className="btn btn-dark btn-small" href={`mailto:${lead.email}`}>{lead.email}</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div id="contact">
        <CtaSection title="get in touch" text="Questions, ideas, or want to help out? Reach us either way.">
          <div className="button-row">
            <a className="btn btn-dark" href={`mailto:${links.email.address}`}>{links.email.address}</a>
            <a className="btn btn-outline" href={links.instagram.url} target="_blank" rel="noopener">
              DM us {links.instagram.handle}
            </a>
          </div>
        </CtaSection>
      </div>
    </Page>
  )
}