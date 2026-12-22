import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { Marquee } from '../components/Marquee'
import { About } from '../components/About'
import { Gallery, type CatFilter } from '../components/Gallery'
import { Services } from '../components/Services'
import { Experience } from '../components/Experience'
import { Skills } from '../components/Skills'
import { Showreel } from '../components/Showreel'
import { ResumeSection } from '../components/ResumeSection'
import { Contact } from '../components/Contact'
import { Reveal } from '../components/Reveal'
import { useProjects } from '../lib/projects'
import { usePageMeta } from '../lib/usePageMeta'
import { scrollToId } from '../components/Header'
import { MobileApp } from '../components/MobileApp'
export default function Home({ ready }: { ready: boolean }) {
  const { projects } = useProjects()
  const [cat, setCat] = useState<CatFilter>('all')
  const loc = useLocation()
  usePageMeta('Radha Krishna Reddi — Senior Graphic Designer | Conference & Event Branding', 'Radha Krishna Reddi is a Senior Graphic Designer in Visakhapatnam, India with 4 years of experience in conference and event branding, print, social media and digital design.')

  useEffect(() => {
    if (!loc.hash || !ready) return
    const id = loc.hash.slice(1)
    const t = window.setTimeout(() => scrollToId(id), 120)
    return () => window.clearTimeout(t)
  }, [loc.hash, ready])

  return (
    <main id="main">
      <Hero ready={ready} />
      <Marquee />
      <About />
      <section className="section" id="works" aria-labelledby="works-h">
        <div className="wrap section-head">
          <div>
            <Reveal><p className="mono frame-label">Frame 02 — Selected works</p></Reveal>
            <Reveal delay={0.05}><h2 className="h2" id="works-h">Work I’m <em>proud of.</em></h2></Reveal>
          </div>
          <Reveal><p className="lede">Real conference posters, brochures, programs, ID cards, certificates, abstract books and more — filter by category.</p></Reveal>
        </div>
        <Gallery projects={projects} category={cat} onCategory={setCat} initial={12} step={12} seeAllLink />
      </section>
      <Services />
      <Experience />
      <Skills />
      <Showreel />
      <MobileApp />
      <ResumeSection />
      <Contact />
    </main>
  )
}
