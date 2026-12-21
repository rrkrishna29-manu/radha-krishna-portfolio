import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { CategoryId, Project } from '../lib/types'
import { CATEGORIES } from '../lib/categories'
import { ProjectCard } from './ProjectCard'

export type CatFilter = CategoryId | 'all'

/** Round-robin across categories so "All" shows a varied selection. */
export function interleave(projects: Project[]): Project[] {
  const groups = CATEGORIES.map((c) => projects.filter((p) => p.category === c.id))
  const out: Project[] = []
  for (let i = 0; groups.some((g) => i < g.length); i++) groups.forEach((g) => { if (g[i]) out.push(g[i]) })
  return out
}

interface Props {
  projects: Project[]
  category: CatFilter
  onCategory: (c: CatFilter) => void
  initial?: number
  step?: number
  seeAllLink?: boolean
}

export function Gallery({ projects, category, onCategory, initial = 16, step = 16, seeAllLink = false }: Props) {
  const [count, setCount] = useState(initial)
  const list = useMemo(() => (category === 'all' ? interleave(projects) : projects.filter((p) => p.category === category)), [projects, category])
  const counts = useMemo(() => {
    const m: Record<string, number> = { all: projects.length }
    projects.forEach((p) => { m[p.category] = (m[p.category] ?? 0) + 1 })
    return m
  }, [projects])
  const shown = list.slice(0, count)

  return (
    <div>
      <div className="filter-bar">
        <div className="wrap">
          <div className="chips" role="group" aria-label="Filter works by category">
            {[{ id: 'all' as const, label: 'All works' }, ...CATEGORIES].map((c) => (
              <button key={c.id} className="chip" aria-pressed={category === c.id} onClick={() => { onCategory(c.id as CatFilter); setCount(initial) }}>
                {c.label} <small>{counts[c.id] ?? 0}</small>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap">
        {shown.length === 0 ? <p className="empty">No works in this category yet.</p> : (
          <div className="masonry" aria-live="polite">
            {shown.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
          </div>
        )}
        <div className="more-row">
          {count < list.length && <button className="btn" onClick={() => setCount((c) => c + step)}>Load more <span className="mono">({list.length - count} left)</span></button>}
          {seeAllLink && <Link className="btn btn-primary" to={category === 'all' ? '/works' : `/works?cat=${category}`}>View all works <ArrowRight /></Link>}
        </div>
      </div>
    </div>
  )
}
