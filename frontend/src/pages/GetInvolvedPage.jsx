import { Link } from 'react-router-dom'
import Page from '../components/ui/Page'
import PageHero from '../components/ui/PageHero'
import CtaSection from '../components/ui/CtaSection'
import { links } from '../features/site/links'
import './GetInvolvedPage.css'

// #todo placeholder form action: create email link!
const newsletterAction = 'https://buttondown.email/api/emails/embed-subscribe/alterknitive'

const mailto = (subject) => `mailto:${links.email.address}?subject=${encodeURIComponent(subject)}`

export default function GetInvolvedPage() {
  return (
    <Page title="Get Involved">
      <PageHero
        hero="get-involved"
        eyebrow="help us grow"
        title="get involved"
        sub="AlterKNITive runs on volunteers. However much time you have, there's a place for you."
      />

      <section className="section">
        <div className="wrap involve-grid">
          <div className="involve-card color-lavender">
            <h3>leadership positions</h3>
            <p>We're growing past one person! Help run events, social media, or admin. Flexible hours, real impact.</p>
            <a className="btn btn-dark" href={mailto('Interested in a leadership role')}>apply for a leadership role</a>
          </div>
          <div className="involve-card color-mint">
            <h3>host or co-host an event</h3>
            <p>Run a virtual knit night, or help host the monthly Sip &amp; Stitch. We'll support you the whole way.</p>
            <a className="btn btn-dark" href={mailto('I want to host an event')}>reach out</a>
          </div>
          <div className="involve-card color-yellow">
            <h3>donate supplies</h3>
            <p>Yarn, needles, or notions you're not using anymore go straight into the little free yarn library.</p>
            <Link className="btn btn-dark" to="/resources">see what's needed</Link>
          </div>
        </div>
      </section>

      <CtaSection
        title="stay in the loop"
        text="One email a month: new events, yarn library updates, and ways to help."
      >
        <form className="newsletter-form" action={newsletterAction} method="post" target="_blank">
          <input type="email" name="email" placeholder="you@example.com" required aria-label="Email address" />
          <button className="btn btn-dark" type="submit">sign up</button>
        </form>
      </CtaSection>
    </Page>
  )
}
