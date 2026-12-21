import { useState, type FormEvent } from 'react'
import { AlertCircle, LogIn } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'

export default function AdminLogin({ notAdmin }: { notAdmin?: boolean }) {
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr(''); setBusy(true)
    const fd = new FormData(e.currentTarget)
    const { error } = await supabase!.auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) })
    if (error) setErr(error.message)
    setBusy(false)
  }
  return (
    <main id="main" className="admin">
      <div className="wrap">
        <div className="panel login-box">
          <p className="mono">Admin dashboard</p>
          <h1>Sign in</h1>
          {!isSupabaseConfigured && <div className="notice info" style={{ marginTop: 16 }}><AlertCircle size={18} /><span>Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file (see README), then restart.</span></div>}
          {notAdmin && <div className="notice err" style={{ marginTop: 16 }}><AlertCircle size={18} /><span>This account is signed in but is not on the admin list. Add it with the SQL line at the end of <code>supabase/schema.sql</code>.</span></div>}
          <form className="form" style={{ border: 0, padding: '20px 0 0', boxShadow: 'none', background: 'none' }} onSubmit={submit}>
            <div className="field"><label htmlFor="a-email">Email</label><input id="a-email" name="email" type="email" required autoComplete="username" disabled={!isSupabaseConfigured} /></div>
            <div className="field"><label htmlFor="a-pw">Password</label><input id="a-pw" name="password" type="password" required autoComplete="current-password" disabled={!isSupabaseConfigured} /></div>
            {err && <div className="notice err" role="alert"><AlertCircle size={18} /><span>{err}</span></div>}
            <button className="btn btn-primary" type="submit" disabled={busy || !isSupabaseConfigured} style={{ justifySelf: 'start' }}><LogIn /> {busy ? 'Signing in…' : 'Sign in'}</button>
            {notAdmin && <button type="button" className="btn btn-sm" onClick={() => supabase!.auth.signOut()} style={{ justifySelf: 'start' }}>Sign out</button>}
          </form>
        </div>
      </div>
    </main>
  )
}
