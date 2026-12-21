import { Download, Eye } from 'lucide-react'
import { RESUME_URL } from '../lib/content'
import { Reveal } from './Reveal'

export function ResumeSection() {
  return (
    <section className="section" id="resume" aria-labelledby="resume-h">
      <div className="wrap">
        <Reveal><div className="resume-box">
          <div>
            <p className="mono frame-label">Frame 07 — Résumé</p>
            <h3 id="resume-h">Read the full story.</h3>
            <p>View or download my original résumé (PDF) for the complete profile, experience and education.</p>
          </div>
          <div className="resume-actions">
            <a className="btn btn-primary" href={RESUME_URL} target="_blank" rel="noopener noreferrer"><Eye /> View Resume</a>
            <a className="btn" href={RESUME_URL} download="Radha-Krishna-Reddi-Resume.pdf"><Download /> Download Resume</a>
          </div>
        </div></Reveal>
      </div>
    </section>
  )
}
