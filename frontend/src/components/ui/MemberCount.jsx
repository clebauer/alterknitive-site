import stats from '../../features/site/stats.json'
import { links } from '../../features/site/links'
import './MemberCount.css'

// the little community-size pill. numbers live in features/site/stats.json:
// update them by hand, or later have a script rewrite that file.
// anything left as null is simply hidden.
export default function MemberCount() {
  const parts = []
  if (stats.meetupMembers != null) {
    parts.push({ label: `${stats.meetupMembers.toLocaleString()} on meetup`, href: links.meetup.url })
  }
  if (stats.instagramFollowers != null) {
    parts.push({ label: `${stats.instagramFollowers.toLocaleString()} on instagram`, href: links.instagram.url })
  }
  if (parts.length === 0) return null

  return (
    <p className="member-count">
      {parts.map((part, i) => (
        <span key={part.href}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <a href={part.href} target="_blank" rel="noopener">{part.label}</a>
        </span>
      ))}
    </p>
  )
}