import { Link } from 'react-router-dom'
import './InfoCard.css'

// color: 'yellow' | 'lavender' | 'mint'
export default function InfoCard({ color, title, tagline, items, ctaLabel, ctaHref }) {
  return (
    <div className={`info-card color-${color}`}>
      <h3>{title}</h3>
      <p className="tagline">{tagline}</p>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <Link className="btn btn-dark" to={ctaHref}>{ctaLabel}</Link>
    </div>
  )
}
