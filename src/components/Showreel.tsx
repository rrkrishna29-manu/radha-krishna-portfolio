import { useState } from 'react'
import { REELS } from '../lib/content'
import { Reveal } from './Reveal'

export function Showreel() {
  const [i, setI] = useState(0)
  const reel = REELS[i]
  return (
    <section className="section" id="showreel" aria-labelledby="reel-h">
      <div className="wrap">
        <div className="section-head">
          <div>
            <Reveal><p className="mono frame-label">Frame 06 — Showreel</p></Reveal>
            <Reveal delay={0.05}><h2 className="h2" id="reel-h">Design <em>in motion.</em></h2></Reveal>
          </div>
        </div>
        <div className="reel">
          <div className="reel-stage">
            <video key={reel.src} controls playsInline preload="metadata" poster={reel.poster} width={reel.w} height={reel.h} aria-label={`Showreel video ${reel.label}`}>
              <source src={reel.src} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="reel-list" role="list">
            {REELS.map((r, k) => (
              <button key={r.id} role="listitem" className="reel-item" aria-current={k === i} onClick={() => setI(k)} aria-label={`Play ${r.label}`}>
                <img src={r.poster} width={r.w} height={r.h} alt="" loading="lazy" />
                <span className="meta"><span className="mono">{r.label}</span><span className="mono">{r.dur}</span></span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
