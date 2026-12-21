import { CATEGORIES } from '../lib/categories'
export function Marquee() {
  const items = [...CATEGORIES, ...CATEGORIES]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">{items.map((c, i) => <span key={i}>{c.label}</span>)}</div>
    </div>
  )
}
