import { Link } from 'react-router-dom'
import Page from '../components/ui/Page'
import InfoCard from '../components/ui/InfoCard'
import { infoCards } from '../features/home/infoCards'
import { links } from '../features/site/links'
import './HomePage.css'

export default function HomePage() {
  return (
    <Page title="Home">
      <section className="hero">
        <div className="wrap hero-inner">
          <p className="eyebrow">500+ members and growing</p>
          <h1>if you've been craving community, this is the right place for you.</h1>
          <p className="hero-sub">
            alterKNITive is a fiber-arts community built for queer, neurodivergent, disabled,
            and alternative folks; we're online and in person (in NJ!).
          </p>
          <div className="button-row">
            <Link className="btn btn-dark" to="/events">find an event near you</Link>
            <a className="btn btn-outline" href={links.instagram.url} target="_blank" rel="noopener">
              follow along on instagram
            </a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap cards-grid">
          {infoCards.map((card) => (
            <InfoCard key={card.title} {...card} />
          ))}
        </div>
      </section>
    </Page>
  )
}
