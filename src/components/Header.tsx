import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'

const LINKS = [
  { label: 'Home', to: '/', hash: '' },
  { label: 'About', to: '/', hash: 'about' },
  { label: 'Works', to: '/works', hash: '' },
  { label: 'Services', to: '/', hash: 'services' },
  { label: 'Resume', to: '/', hash: 'resume' },
  { label: 'Contact', to: '/', hash: 'contact' },
]

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
}

export function Header() {
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  useEffect(() => setOpen(false), [loc.pathname, loc.hash])

  const go = (e: React.MouseEvent, to: string, hash: string) => {
    if (!hash) return
    e.preventDefault()
    if (loc.pathname === to) { scrollToId(hash); history.replaceState(null, '', `/#${hash}`) }
    else nav({ pathname: to, hash: `#${hash}` })
  }

  return (
    <header className="site-header">
      <div className="wrap">
        <Link to="/" className="brand" aria-label="Radha Krishna Reddi — home" onClick={(e) => { if (loc.pathname === '/') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }) } }}>
          <img src="/brand/logo-mark.png" alt="" width={44} height={43} />
          <span className="brand-name">Radha Krishna Reddi</span>
        </Link>
        <nav className={`nav${open ? ' open' : ''}`} aria-label="Primary">
          {LINKS.map((l) => {
            const href = l.hash ? `${l.to}#${l.hash}` : l.to
            const active = l.hash
              ? loc.pathname === l.to && loc.hash === `#${l.hash}`
              : l.to === '/' ? loc.pathname === '/' && loc.hash === '' : loc.pathname.startsWith(l.to) || loc.pathname.startsWith('/work/')
            return (
              <Link key={l.label} to={href} className={`link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} onClick={(e) => go(e, l.to, l.hash)}>
                {l.label}
              </Link>
            )
          })}
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <a href="/#contact" className="btn btn-primary btn-sm nav-contact" onClick={(e) => go(e, '/', 'contact')}>Let’s talk <ArrowUpRight /></a>
          <button className="menu-btn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
    </header>
  )
}
