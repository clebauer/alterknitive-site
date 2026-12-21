import { Link } from 'react-router-dom'
import logo from '../../assets/logo-heart.png'
import { footerItems } from './navItems'
import { links } from '../../features/site/links'
import './Footer.css'

export default function Footer({ landing = false }) {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <img src={logo} alt="AlterKNITive heart logo" width={44} height={44} />
          <div>
            <strong>AlterKNITive</strong>
            <p>the fiber arts community where you belong</p>
          </div>
        </div>

        <div className="footer-links">
          {!landing && (
            <div>
              <h4>explore</h4>
              {footerItems.map((item) => (
                <Link key={item.to} to={item.to}>{item.label}</Link>
              ))}
            </div>
          )}
          <div>
            <h4>connect</h4>
            <a href={links.instagram.url} target="_blank" rel="noopener">instagram</a>
            {links.discord.show && <a href={links.discord.url} target="_blank" rel="noopener">discord</a>}
            {links.facebook.show && <a href={links.facebook.url} target="_blank" rel="noopener">facebook</a>}
            <a href={`mailto:${links.email.address}`}>{links.email.address}</a>
          </div>
        </div>
      </div>

      <div className="wrap footer-bottom">
        <p>&copy; {year} AlterKNITive. queer &amp; neurodivergent-led, all skill levels welcome.</p>
      </div>
    </footer>
  )
}