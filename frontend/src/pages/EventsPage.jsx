import Page from '../components/ui/Page'
import PageHero from '../components/ui/PageHero'
import CtaSection from '../components/ui/CtaSection'
import EventCard from '../components/ui/EventCard'
import { events } from '../features/events/events'
import { links } from '../features/site/links'

export default function EventsPage() {
  return (
    <Page title="Events">
      <PageHero
        hero="events"
        eyebrow="come sit with us"
        title="in-person & virtual events"
        sub="a space to make friends and memories: pick whatever fits your week."
      />

      <section className="section">
        <div className="wrap events-list">
          {events.map((e) => (
            <EventCard key={e.title} event={e} />
          ))}
        </div>
      </section>

      <CtaSection
        title="want the full calendar?"
        text={
          links.discord.show
            ? 'RSVP and see every upcoming date on Meetup, or join our Discord for real-time updates.'
            : 'RSVP and see every upcoming date on Meetup.'
        }
      >
        <div className="button-row">
          <a className="btn btn-dark" href={links.meetup.url} target="_blank" rel="noopener">view on meetup</a>
          {links.discord.show && (
            <a className="btn btn-outline" href={links.discord.url} target="_blank" rel="noopener">join the discord</a>
          )}
        </div>
      </CtaSection>
    </Page>
  )
}