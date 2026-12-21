import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import type { PageImage } from '../lib/types'

interface Props { images: PageImage[]; index: number; title: string; onIndex: (i: number) => void; onClose: () => void }

export function Lightbox({ images, index, title, onIndex, onClose }: Props) {
  const [scale, setScale] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const img = images[index]

  const reset = useCallback(() => { setScale(1); setPos({ x: 0, y: 0 }) }, [])
  const go = useCallback((d: number) => { const n = index + d; if (n >= 0 && n < images.length) { onIndex(n); reset() } }, [index, images.length, onIndex, reset])
  const zoomTo = useCallback((s: number) => { const c = Math.min(5, Math.max(1, s)); setScale(c); if (c === 1) setPos({ x: 0, y: 0 }) }, [])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = prevOverflow }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') zoomTo(scale + 0.5)
      else if (e.key === '-') zoomTo(scale - 0.5)
      else if (e.key === '0') reset()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose, zoomTo, reset, scale])

  // preload neighbours + keep strip thumb in view
  useEffect(() => {
    ;[index - 1, index + 1].forEach((i) => { if (images[i]) { const im = new Image(); im.src = images[i].src } })
    stripRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [index, images])

  const onWheel = (e: React.WheelEvent) => zoomTo(scale + (e.deltaY < 0 ? 0.3 : -0.3))
  const onDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y, moved: false }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    if (scale > 1) setDragging(true)
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 5) d.moved = true
    if (scale > 1) setPos({ x: d.px + dx, y: d.py + dy })
  }
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; setDragging(false)
    if (!d) return
    const dx = e.clientX - d.x
    if (scale === 1 && Math.abs(dx) > 70 && Math.abs(e.clientY - d.y) < 60) { go(dx < 0 ? 1 : -1); return } // swipe
    if (!d.moved) zoomTo(scale > 1 ? 1 : 2.2) // click toggles zoom
  }

  return (
    <motion.div className="lb" role="dialog" aria-modal="true" aria-label={`${title} — image viewer`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
      <div className="lb-top">
        <div className="t"><b>{title}</b> <span className="mono" style={{ color: '#9db0bb', marginLeft: 10 }}>{index + 1} / {images.length}</span></div>
        <div className="lb-tools">
          <button className="lb-btn" onClick={() => zoomTo(scale - 0.5)} aria-label="Zoom out" disabled={scale <= 1}><ZoomOut size={18} /></button>
          <button className="lb-btn" onClick={() => zoomTo(scale + 0.5)} aria-label="Zoom in" disabled={scale >= 5}><ZoomIn size={18} /></button>
          <button className="lb-btn" onClick={reset} aria-label="Reset zoom" disabled={scale === 1}><RotateCcw size={18} /></button>
          <button className="lb-btn" ref={closeRef} onClick={onClose} aria-label="Close viewer"><X size={20} /></button>
        </div>
      </div>
      <div className={`lb-stage${scale > 1 ? ' zoomed' : ''}${dragging ? ' dragging' : ''}`} onWheel={onWheel}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; setDragging(false) }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={img.src} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
            <img className="lb-img" src={img.src} width={img.w} height={img.h} alt={`${title}${images.length > 1 ? ` — page ${index + 1}` : ''}`} draggable={false}
              style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, transition: dragging ? 'none' : 'transform .25s ease' }} />
          </motion.div>
        </AnimatePresence>
      </div>
      {index > 0 && <button className="lb-btn lb-nav lb-prev" onClick={() => go(-1)} aria-label="Previous image"><ChevronLeft /></button>}
      {index < images.length - 1 && <button className="lb-btn lb-nav lb-next" onClick={() => go(1)} aria-label="Next image"><ChevronRight /></button>}
      {images.length > 1 && (
        <div className="lb-strip" ref={stripRef}>
          {images.map((p, i) => (
            <button key={p.src} aria-current={i === index} aria-label={`Go to image ${i + 1}`} onClick={() => { onIndex(i); reset() }}>
              <img src={p.src} alt="" width={p.w} height={p.h} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </motion.div>
  )
}
