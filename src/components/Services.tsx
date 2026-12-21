import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { SERVICES } from '../lib/content'
import { useProjects } from '../lib/projects'
import { categoryById } from '../lib/categories'
import { Reveal } from './Reveal'

export function Services() {
  const { projects } = useProjects()
  const [active, setActive] = useState(0)
  const svc = SERVICES[active]
  const sample = projects.find((p) => p.category === svc.category)
  return (
    <section className="section" id="services" aria-labelledby="services-h">
      <div className="wrap">
        <div className="section-head">
          <div>
            <Reveal><p className="mono frame-label">Frame 03 — Services</p></Reveal>
            <Reveal delay={0.05}><h2 className="h2" id="services-h">What I can do <em>for you.</em></h2></Reveal>
          </div>
          <Reveal><p className="lede">Eight areas of design work, each backed by real projects in this portfolio.</p></Reveal>
        </div>
        <div className="services-grid">
          <div className="service-list">
            {SERVICES.map((s, i) => (
              <Link key={s.id} to={`/works?cat=${s.category}`} className={`service${i === active ? ' on' : ''}`}
                onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span>
                <span><h3>{s.title}</h3><p>{s.text}</p></span>
                <ArrowUpRight className="arr" aria-hidden="true" />
              </Link>
            ))}
          </div>
          <div className="service-preview" aria-hidden="true">
            {sample && <img key={sample.id} src={sample.cover.src} width={sample.cover.w} height={sample.cover.h} alt="" loading="lazy" />}
            <span className="cap mono">{categoryById(svc.category)?.label}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
