import './CtaSection.css'

// the dark rounded block at the bottom of a page.
// put buttons, a form, or anything else inside it.
export default function CtaSection({ title, text, children }) {
  return (
    <section className="section cta-section">
      <div className="wrap cta-inner">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        {children}
      </div>
    </section>
  )
}
