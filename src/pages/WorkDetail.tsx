import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react'
import { useProjects } from '../lib/projects'
import { categoryById } from '../lib/categories'
import { Lightbox } from '../components/Lightbox'
import { Reveal } from '../components/Reveal'
import { usePageMeta } from '../lib/usePageMeta'
import type { Project } from '../lib/types'
import NotFound from './NotFound'

export function ProjectView({ project, siblings = [] }: { project: Project; siblings?: Project[] }) {
  const [open, setOpen] = useState<number | null>(null)
  const cat = categoryById(project.category)
  const i = siblings.findIndex((s) => s.id === project.id)
  const prev = i > 0 ? siblings[i - 1] : undefined
  const next = i >= 0 && i < siblings.length - 1 ? siblings[i + 1] : undefined
  const single = project.pages.length === 1
  const title = `${project.title}${project.variant ? ` · ${project.variant}` : ''}`
  usePageMeta(`${title} — ${cat?.label ?? 'Work'} | Radha Krishna Reddi`, project.description ?? `${title}: ${cat?.label} by Radha Krishna Reddi.`)

  return (
    <main id="main">
      <div className="page-hero wrap">
        <Link to={`/works?cat=${project.category}`} className="back"><ArrowLeft size={16} /> {cat?.label}</Link>
        <Reveal><h1 className="h2" style={{ maxWidth: '22ch' }}>{title}</h1></Reveal>
        <div className="detail-meta">
          <div><span className="mono">Category</span><b>{cat?.label}</b></div>
          <div><span className="mono">Format</span><b>{project.kind === 'pdf' ? `${project.pages.length} pages` : 'Image'}</b></div>
          {project.pages[0] && <div><span className="mono">Dimensions</span><b>{project.pages[0].w} × {project.pages[0].h}px (preview)</b></div>}
          <button className="btn btn-sm" onClick={() => setOpen(0)}><Maximize2 /> View full size</button>
        </div>
        {project.description && <p className="lede" style={{ marginTop: 24 }}>{project.description}</p>}
      </div>
      <div className="wrap">
        {single ? (
          <div className="single">
            <button className="card-media" onClick={() => setOpen(0)} aria-label="Open full-size image" style={{ cursor: 'zoom-in', padding: 0 }}>
              <img src={project.pages[0].src} width={project.pages[0].w} height={project.pages[0].h} alt={title} decoding="async" />
            </button>
          </div>
        ) : (
          <div className="pages-grid">
            {project.pages.map((p, k) => (
              <div className="card" key={p.src}>
                <button className="card-media" onClick={() => setOpen(k)} aria-label={`Open page ${k + 1} full size`} style={{ cursor: 'zoom-in', padding: 0, display: 'block', width: '100%' }}>
                  <img src={p.src} width={p.w} height={p.h} alt={`${title} — page ${k + 1}`} loading={k < 4 ? 'eager' : 'lazy'} decoding="async" />
                </button>
                <div className="card-cap"><span className="mono">Page {k + 1}</span></div>
              </div>
            ))}
          </div>
        )}
        {(prev || next) && (
          <nav className="pager" aria-label="More in this category">
            {prev ? <Link to={`/work/${prev.category}/${prev.slug}`}><span className="mono"><ArrowLeft size={12} /> Previous</span><b>{prev.title}</b></Link> : <span />}
            {next ? <Link to={`/work/${next.category}/${next.slug}`}><span className="mono">Next <ArrowRight size={12} /></span><b>{next.title}</b></Link> : <span />}
          </nav>
        )}
      </div>
      <div style={{ height: 100 }} />
      <AnimatePresence>
        {open !== null && <Lightbox images={project.pages} index={open} title={title} onIndex={setOpen} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </main>
  )
}

export default function WorkDetail() {
  const { category, slug } = useParams()
  const { projects, loading } = useProjects()
  const project = useMemo(() => projects.find((p) => p.category === category && p.slug === slug), [projects, category, slug])
  const siblings = useMemo(() => projects.filter((p) => p.category === category), [projects, category])
  if (!project) return loading ? <main id="main" className="nf"><p className="mono">Loading…</p></main> : <NotFound />
  return <ProjectView key={project.id} project={project} siblings={siblings} />
}
