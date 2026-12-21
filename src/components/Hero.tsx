import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PROFILE } from '../lib/content'
import { scrollToId } from './Header'
import { usePrefersReducedMotion } from '../lib/useReducedMotion'

const line = { hidden: { y: '110%' }, show: (i: number) => ({ y: '0%', transition: { duration: 1.05, delay: 0.1 + i * 0.12, ease: [0.2, 0.75, 0.2, 1] as const } }) }
const fade = (d: number) => ({ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, delay: d, ease: [0.2, 0.7, 0.2, 1] as const } } })

export function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()
  const state = ready || reduced ? 'show' : 'hidden'

  useEffect(() => {
    const el = ref.current; if (!el || reduced) return
    let raf = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
        el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
      })
    }
    el.addEventListener('pointermove', move)
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [reduced])

  return (
    <section className="hero" id="home" ref={ref} aria-label="Introduction">
      <div className="wrap">
        <div className="hero-grid">
          <div>
            <motion.div className="hero-meta mono" initial="hidden" animate={state} variants={fade(0.05)}>
              <span><i className="rec" aria-hidden="true" /> Portfolio 2026 · Scene 01</span>
              <span>{PROFILE.location}</span>
              <span>{PROFILE.years} years of experience</span>
            </motion.div>
            <h1 className="hero-name" aria-label={PROFILE.name.toUpperCase()}>
              {['Radha', 'Krishna', 'Reddi'].map((w, i) => (
                <span className="line" key={w} aria-hidden="true">
                  <motion.span className={i === 2 ? 'accent' : ''} custom={i} initial="hidden" animate={state} variants={line}>{w}</motion.span>
                </span>
              ))}
            </h1>
            <motion.p className="hero-role" initial="hidden" animate={state} variants={fade(0.55)}>
              <em>{PROFILE.title}</em>
            </motion.p>
            <motion.p className="hero-tag" initial="hidden" animate={state} variants={fade(0.65)}>{PROFILE.tagline}</motion.p>
            <motion.p className="hero-intro" initial="hidden" animate={state} variants={fade(0.75)}>{PROFILE.intro}</motion.p>
            <motion.div className="hero-cta" initial="hidden" animate={state} variants={fade(0.85)}>
              <Link to="/works" className="btn btn-primary">Explore My Work <ArrowRight /></Link>
              <a href="/#contact" className="btn" onClick={(e) => { e.preventDefault(); scrollToId('contact') }}><Mail /> Contact Me</a>
            </motion.div>
          </div>
          <motion.figure className="portrait" style={{ margin: 0 }} initial={{ opacity: 0, y: 40, rotate: 1.5 }} animate={state === 'show' ? { opacity: 1, y: 0, rotate: 0 } : {}} transition={{ duration: 1.1, delay: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
            <div className="portrait-frame">
              <img src="/brand/profile.jpg" alt="Portrait of Radha Krishna Reddi" width={400} height={400} fetchPriority="high" />
            </div>
            <i className="corner tl" /><i className="corner tr" /><i className="corner bl" /><i className="corner br" />
            <figcaption className="portrait-cap mono"><span>Print 01</span><span>{PROFILE.name}</span></figcaption>
          </motion.figure>
        </div>
        <div className="hero-foot">
          <img className="hero-logo" src="/brand/logo-full.png" alt="Radha Krishna Reddi personal logo" width={70} height={54} />
          <a href="/#works" className="mono" onClick={(e) => { e.preventDefault(); scrollToId('works') }} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>Scroll to selected works <ArrowDown size={14} /></a>
        </div>
      </div>
    </section>
  )
}
