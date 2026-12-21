import { EDUCATION, EXPERIENCE } from '../lib/content'
import { Reveal } from './Reveal'

export function Experience() {
  return (
    <section className="section" id="experience" aria-labelledby="exp-h">
      <div className="wrap">
        <Reveal><p className="mono frame-label">Frame 04 — Experience</p></Reveal>
        <Reveal delay={0.05}><h2 className="h2" id="exp-h" style={{ marginBottom: 'clamp(32px,5vw,64px)' }}>The <em>credits.</em></h2></Reveal>
        <div className="credits">
          <div className="timeline">
            {EXPERIENCE.map((j) => (
              <Reveal key={j.role + j.period}><div className="job">
                <span className="mono">{j.period}</span>
                <h3>{j.role}</h3>
                <p className="co">{j.company}</p>
                <p className="kind">{j.kind}</p>
                <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </div></Reveal>
            ))}
          </div>
          <Reveal delay={0.1}><div>
            <p className="mono">Education</p>
            <div className="edu">{EDUCATION.map((e) => <div key={e.name}><b>{e.name}</b><span>{e.place} · {e.period}</span></div>)}</div>
          </div></Reveal>
        </div>
      </div>
    </section>
  )
}
