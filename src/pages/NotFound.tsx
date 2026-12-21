import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/usePageMeta'

export default function NotFound() {
  usePageMeta('Page not found — Radha Krishna Reddi')
  return (
    <main id="main" className="nf">
      <div className="wrap">
        <p className="mono">That’s a cut</p>
        <h1>404</h1>
        <p className="lede" style={{ margin: '12px auto 28px' }}>This page doesn’t exist or has moved.</p>
        <Link className="btn btn-primary" to="/">Back to home</Link>
      </div>
    </main>
  )
}
