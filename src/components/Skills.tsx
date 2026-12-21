import { CORE_SKILLS, SOFTWARE } from '../lib/content'
import { Reveal } from './Reveal'

const ABBR: Record<string, string> = { 'Adobe Photoshop': 'Ps', 'Adobe Illustrator': 'Ai', 'Adobe InDesign': 'Id', Canva: 'Ca', Figma: 'Fg' }

export function Skills() {
  return (
    <section className="section" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <Reveal><p className="mono frame-label">Frame 05 — Tools</p></Reveal>
        <Reveal delay={0.05}><h2 className="h2" id="skills-h" style={{ marginBottom: 'clamp(32px,5vw,64px)' }}>Skills &amp; <em>software.</em></h2></Reveal>
        <div className="software">
          {SOFTWARE.map((s, i) => (
            <Reveal key={s} delay={i * 0.06}><div className="sw"><span className="ab" aria-hidden="true">{ABBR[s]}</span><b>{s}</b></div></Reveal>
          ))}
        </div>
        <Reveal><div className="skill-tags">{CORE_SKILLS.map((s) => <span key={s}>{s}</span>)}</div></Reveal>
      </div>
    </section>
  )
}
