import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { motion } from 'framer-motion'

const pad = (n: number) => String(Math.floor(n)).padStart(2, '0')

export function Loader({ onDone }: { onDone: () => void }) {
  const tc = useRef<HTMLSpanElement>(null)
  const pct = useRef<HTMLElement>(null)
  const bar = useRef<HTMLElement>(null)
  const done = useRef(false)

  useEffect(() => {
    const finish = () => { if (!done.current) { done.current = true; onDone() } }
    const o = { v: 0 }
    const tween = gsap.to(o, {
      v: 100, duration: 2.3, ease: 'power2.inOut',
      onUpdate: () => {
        const frames = o.v * 24 * 3 / 100 // 3 seconds of film time
        const s = Math.floor(frames / 24)
        if (tc.current) tc.current.textContent = `00:00:${pad(s)}:${pad(frames % 24)}`
        if (pct.current) pct.current.textContent = `${Math.round(o.v)}%`
        if (bar.current) bar.current.style.transform = `scaleX(${o.v / 100})`
      },
      onComplete: () => window.setTimeout(finish, 250),
    })
    const skip = () => { tween.kill(); finish() }
    window.addEventListener('keydown', skip)
    return () => { window.removeEventListener('keydown', skip); tween.kill() }
  }, [onDone])

  return (
    <motion.div className="loader" role="status" aria-label="Loading portfolio" onClick={() => onDone()}
      exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      initial={{ clipPath: 'inset(0 0 0% 0)' }}>
      <div className="loader-inner">
        <div className="slate">
          <div className="slate-top" />
          <div className="slate-body">
            <div className="full"><span className="mono">Portfolio 2026</span><b>RADHA KRISHNA REDDI</b></div>
            <div><span className="mono">Scene</span><b>01</b></div>
            <div><span className="mono">Take</span><b>1</b></div>
            <div className="full"><span className="mono">Role</span><b>Senior Graphic Designer</b></div>
          </div>
        </div>
        <div className="timecode"><span ref={tc}>00:00:00:00</span><small>ROLLING · <i ref={pct} style={{ fontStyle: 'normal' }}>0%</i></small></div>
        <div className="loader-bar"><i ref={bar} /></div>
        <p className="mono skiptext">Click or press any key to skip</p>
      </div>
    </motion.div>
  )
}
