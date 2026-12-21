import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Project } from '../lib/types'
import { categoryById } from '../lib/categories'

export function ProjectCard({ project, index, preview = false }: { project: Project; index: number; preview?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const cat = categoryById(project.category)
  const to = preview ? `/admin/preview/${project.id.replace('db__', '')}` : `/work/${project.category}/${project.slug}`
  return (
    <article className="card" ref={ref}>
      <Link to={to} aria-label={`Open ${project.title}`}>
        <span className="card-media">
          <img className={`reveal-img${seen ? ' in' : ''}`} src={project.cover.src} width={project.cover.w} height={project.cover.h}
            alt={`${project.title} — ${cat?.label ?? 'design'}`} loading="lazy" decoding="async" style={{ transitionDelay: `${(index % 4) * 70}ms` }} />
          {project.kind === 'pdf' && <span className="card-badge">{project.pages.length} {project.pages.length === 1 ? 'page' : 'pages'}</span>}
        </span>
        <span className="card-cap">
          <b>{project.title}{project.variant ? ` · ${project.variant}` : ''}</b>
          <span className="mono">{String(index + 1).padStart(2, '0')}</span>
        </span>
      </Link>
    </article>
  )
}
