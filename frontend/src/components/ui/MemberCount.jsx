import { useEffect, useState } from 'react'
import fallback from '../../features/site/stats.json'
import { links } from '../../features/site/links'
import './MemberCount.css'

// the little community-size pill. the numbers come live from the member tracker
// (/api/stats, which reads Neon). stats.json is only a backup in case that can't be reached.
// anything that's null is simply hidden.
export default function MemberCount() {
  const [stats, setStats] = useState(fallback)

  useEffect(() => {
    let cancelled = false
    fetch('/api/stats')
      .then((res) => (res.ok ? res.json() : null))
      .then((live) => {
        if (live && !cancelled) setStats(live)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const parts = []
  if (links.meetup.show && stats.meetupMembers != null) {
    parts.push({ label: `${stats.meetupMembers.toLocaleString()} on meetup`, href: links.meetup.url })
  }
  if (links.instagram.show && stats.instagramFollowers != null) {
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