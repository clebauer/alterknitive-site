import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import logo from '../../assets/logo-heart.png'
import { navItems } from './navItems'
import { links } from '../../features/site/links'
import { InstagramIcon, DiscordIcon, FacebookIcon } from '../ui/SocialIcons'
import './Header.css'

// landing = the temporary one-page site: no nav, no menu, nothing that clicks through
export default function Header({ landing = false }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <div className="announce">
        <div className="wrap announce-inner">
          <span>
            follow us on instagram{' '}
            <a href={links.instagram} target="_blank" rel="noopener">{links.instagramHandle}</a>
            {landing ? '!' : <> and join our <Link to="/get-involved">email list</Link>!</>}
          </span>
        </div>
      </div>

      <header className="site-header">
        <div className="wrap header-inner">
          <Link to="/" className="brand" onClick={closeMenu}>
            <img src={logo} alt="AlterKNITive heart logo" width={56} height={56} />
            <span className="brand-text">
              <strong>AlterKNITive</strong>
              <small>the fiber arts community where you belong</small>
            </span>
          </Link>

          {!landing && (
            <nav className="main-nav" aria-label="Primary">
              {navItems.map((item) => (
                <NavLink key={item.to} to={item.to} end>
                  {item.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className={`socials${landing ? ' socials-always' : ''}`} aria-label="Social links">
            <a href={links.instagram} target="_blank" rel="noopener" aria-label="Instagram">
              <InstagramIcon />
            </a>
            {links.showDiscord && (
              <a href={links.discord} target="_blank" rel="noopener" aria-label="Discord">
                <DiscordIcon />
              </a>
            )}
            {links.showFacebook && (
              <a href={links.facebook} target="_blank" rel="noopener" aria-label="Facebook">
                <FacebookIcon />
              </a>
            )}
          </div>

          {!landing && (
          <button
            className="menu-toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            ☰
          </button>
          )}
        </div>

        {!landing && (
        <nav
          id="mobile-nav"
          className={`mobile-nav${menuOpen ? ' open' : ''}`}
          aria-label="Mobile"
        >
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end onClick={closeMenu}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        )}
      </header>
    </>
  )
}