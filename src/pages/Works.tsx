import { useSearchParams } from 'react-router-dom'
import { Gallery, type CatFilter } from '../components/Gallery'
import { Reveal } from '../components/Reveal'
import { CATEGORIES, categoryById } from '../lib/categories'
import { useProjects } from '../lib/projects'
import { usePageMeta } from '../lib/usePageMeta'

export default function Works() {
  const { projects } = useProjects()
  const [params, setParams] = useSearchParams()
  const raw = params.get('cat') ?? 'all'
  const cat: CatFilter = CATEGORIES.some((c) => c.id === raw) ? (raw as CatFilter) : 'all'
  const current = cat === 'all' ? undefined : categoryById(cat)
  usePageMeta(`${current ? current.label : 'All Works'} — Radha Krishna Reddi`, current?.blurb ?? 'Browse conference posters, brochures, final programs, ID cards, certificates, abstract books, branding and more by Radha Krishna Reddi.')
  return (
    <main id="main">
      <div className="page-hero wrap">
        <Reveal><p className="mono frame-label">All works</p></Reveal>
        <Reveal delay={0.05}><h1 className="h2">{current ? current.label : <>Selected <em>works.</em></>}</h1></Reveal>
        <Reveal delay={0.1}><p className="lede" style={{ marginTop: 20 }}>{current ? current.blurb : 'Every design in this portfolio, organised by category. Open any piece to view it full size.'}</p></Reveal>
      </div>
      <Gallery projects={projects} category={cat} onCategory={(c) => setParams(c === 'all' ? {} : { cat: c }, { replace: true })} initial={24} step={24} />
    </main>
  )
}
