import { eventWhere } from '../../features/events/events'
import './EventCard.css'

export default function EventCard({ event }) {
  return (
    <div className={`event-card color-${event.color}`}>
      <div className="event-main">
        <h3>{event.title}</h3>
        <p className="event-desc">{event.desc}</p>
      </div>
      <div className="event-meta">
        <p><strong>when</strong><br />{event.when}</p>
        <p><strong>where</strong><br />{eventWhere(event)}</p>
      </div>
    </div>
  )
}