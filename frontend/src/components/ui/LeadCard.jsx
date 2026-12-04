import './LeadCard.css'

export default function LeadCard({ lead }) {
  return (
    <div className={`lead-card color-${lead.color}`}>
      <h3>{lead.name}</h3>
      <p className="role">{lead.role}</p>
      <p className="blurb">{lead.blurb}</p>
      <a className="btn btn-dark" href={`mailto:${lead.email}`}>{lead.email}</a>
    </div>
  )
}