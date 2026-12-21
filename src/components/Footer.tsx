import { Link } from 'react-router-dom'
import { PROFILE } from '../lib/content'
import { CATEGORIES } from '../lib/categories'

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <img className="footer-logo" src="/brand/logo-full.png" alt="Personal logo of Radha Krishna Reddi" width={145} height={112} loading="lazy" />
            <p className="lede" style={{ fontSize: 15 }}>{PROFILE.name} — {PROFILE.title}, {PROFILE.location}.</p>
          </div>
          <div>
            <h4>Works</h4>
            <ul>{CATEGORIES.slice(0, 5).map((c) => <li key={c.id}><Link to={`/works?cat=${c.id}`}>{c.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4>&nbsp;</h4>
            <ul>{CATEGORIES.slice(5).map((c) => <li key={c.id}><Link to={`/works?cat=${c.id}`}>{c.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`mailto:${PROFILE.email}`}>Email</a></li>
              <li><a href={PROFILE.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="mono">© {new Date().getFullYear()} {PROFILE.name}</span>
          <span className="mono">{PROFILE.tagline}</span>
        </div>
      </div>
    </footer>
  )
}
