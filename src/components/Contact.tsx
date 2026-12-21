import { useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { PROFILE } from '../lib/content'
import { Reveal } from './Reveal'

const LinkedInIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>
)
const KEY = ((import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) ?? '').trim()
type Status = 'idle' | 'sending' | 'success' | 'error' | 'unconfigured'

function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false)
  return (
    <button type="button" className="copy" aria-label={`Copy ${label}`} onClick={async () => {
      try { await navigator.clipboard.writeText(value); setDone(true); window.setTimeout(() => setDone(false), 1800) } catch { /* clipboard unavailable */ }
    }}>{done ? 'Copied' : 'Copy'}</button>
  )
}

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')
  const [msg, setMsg] = useState('')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    if (fd.get('botcheck')) return // honeypot
    if (!KEY) { setStatus('unconfigured'); return }
    setStatus('sending'); setMsg('')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: KEY,
          name: fd.get('name'), email: fd.get('email'), subject: fd.get('subject'), message: fd.get('message'),
          from_name: 'Portfolio website — Radha Krishna Reddi',
        }),
      })
      let data: { success?: boolean; message?: string } = {}
      try { data = await res.json() } catch { /* non-JSON response */ }
      if (res.ok && data.success) { setStatus('success'); form.reset() }
      else { setStatus('error'); setMsg(data.message || `The message could not be sent (server responded ${res.status}).`) }
    } catch {
      setStatus('error'); setMsg('Network error — please check your connection and try again.')
    }
  }

  const rows = [
    { k: 'Email', icon: <Mail size={16} />, node: <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>, copy: PROFILE.email },
    { k: 'Phone', icon: <Phone size={16} />, node: <a href={`tel:${PROFILE.phone.replace(/\s/g, '')}`}>{PROFILE.phone}</a>, copy: PROFILE.phone },
    { k: 'WhatsApp', icon: <MessageCircle size={16} />, node: <a href={`${PROFILE.whatsapp}?text=${encodeURIComponent('Hello Radha Krishna, I found your portfolio and would like to talk about a project.')}`} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a> },
    { k: 'Location', icon: <MapPin size={16} />, node: <span className="val">{PROFILE.location}</span> },
    { k: 'LinkedIn', icon: <LinkedInIcon size={16} />, node: <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">Radha Krishna Reddi</a> },
  ]

  return (
    <section className="section contact" id="contact" aria-labelledby="contact-h">
      <div className="wrap contact-grid">
        <div>
          <Reveal><p className="mono frame-label">Frame 08 — Contact</p></Reveal>
          <Reveal delay={0.05}><h2 className="h2" id="contact-h">Have a project? <em>Let’s shoot.</em></h2></Reveal>
          <Reveal delay={0.1}><p className="lede" style={{ marginTop: 22 }}>Tell me what you are making — conference branding, event creatives, print or digital design. I’ll get back to you as soon as I can.</p></Reveal>
          <Reveal delay={0.15}><div className="contact-list">
            {rows.map((r) => (
              <div className="contact-row" key={r.k}>
                <span className="mono" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>{r.icon}{r.k}</span>
                {r.node}
                {r.copy ? <CopyButton value={r.copy} label={r.k} /> : <span />}
              </div>
            ))}
          </div></Reveal>
        </div>
        <Reveal delay={0.1}>
          <form className="form" onSubmit={onSubmit} noValidate={false} aria-describedby="form-status">
            <p className="mono">Send a message</p>
            <div className="two">
              <div className="field"><label htmlFor="c-name">Name</label><input id="c-name" name="name" required autoComplete="name" maxLength={120} /></div>
              <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" required autoComplete="email" maxLength={160} /></div>
            </div>
            <div className="field"><label htmlFor="c-subject">Subject</label><input id="c-subject" name="subject" required maxLength={160} /></div>
            <div className="field"><label htmlFor="c-message">Message</label><textarea id="c-message" name="message" required minLength={10} maxLength={5000} /></div>
            <input className="hp" type="text" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <div id="form-status" role="status" aria-live="polite">
              {status === 'success' && <div className="notice ok"><CheckCircle2 size={18} /><span>Thank you — your message has been sent. I’ll reply to your email soon.</span></div>}
              {status === 'error' && <div className="notice err"><AlertCircle size={18} /><span>{msg} You can also email me directly at <a href={`mailto:${PROFILE.email}`} style={{ textDecoration: 'underline' }}>{PROFILE.email}</a>.</span></div>}
              {status === 'unconfigured' && <div className="notice info"><AlertCircle size={18} /><span>The contact form isn’t connected yet (missing Web3Forms access key). Please email <a href={`mailto:${PROFILE.email}`} style={{ textDecoration: 'underline' }}>{PROFILE.email}</a> in the meantime.</span></div>}
            </div>
            <button className="btn btn-primary" type="submit" disabled={status === 'sending'} style={{ justifySelf: 'start' }}>
              {status === 'sending' ? 'Sending…' : 'Send Message'} <Send />
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
