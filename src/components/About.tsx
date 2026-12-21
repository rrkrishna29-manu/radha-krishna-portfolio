import { PROFILE } from '../lib/content'
import { useProjects } from '../lib/projects'
import { Reveal } from './Reveal'

export function About() {
  const { projects } = useProjects()
  const stats = [
    ['01', `${PROFILE.years} years`, 'of professional graphic design experience'],
    ['02', '100+', 'event and social media creatives across multiple campaigns'],
    ['03', String(projects.length), 'designs presented in this portfolio'],
  ]
  return (
    <section className="section" id="about" aria-labelledby="about-h">
      <div className="wrap about-grid">
        <div>
          <Reveal><p className="mono frame-label">Frame 01 — About</p></Reveal>
          <Reveal delay={0.05}><h2 className="h2" id="about-h">Design with <em>purpose</em>, built to be seen.</h2></Reveal>
        </div>
        <div>
          <div className="about-copy">
            {PROFILE.about.map((p, i) => <Reveal key={i} delay={0.05 * i}><p>{p}</p></Reveal>)}
          </div>
          <Reveal><div className="stats">
            {stats.map(([n, big, text]) => (
              <div className="stat" key={n}><span className="mono">{n}</span><div><b>{big}</b><span>{text}</span></div></div>
            ))}
          </div></Reveal>
        </div>
      </div>
    </section>
  )
}
