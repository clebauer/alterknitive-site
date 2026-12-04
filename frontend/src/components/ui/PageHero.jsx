import './PageHero.css'

// the colored banner at the top of every inner page.
// `hero` picks the gradient from colors.css: hero="events" -> var(--hero-events)
export default function PageHero({ hero, eyebrow, title, sub }) {
  return (
    <section className="page-hero" style={{ background: `var(--hero-${hero})` }}>
      <div className="wrap">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
    </section>
  )
}
