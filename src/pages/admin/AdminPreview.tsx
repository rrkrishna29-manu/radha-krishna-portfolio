import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { dbToProject, type DbProjectRow } from '../../lib/projects'
import type { Project } from '../../lib/types'
import { ProjectView } from '../WorkDetail'

export default function AdminPreview() {
  const { id } = useParams()
  const [p, setP] = useState<Project | null>(null)
  const [status, setStatus] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => {
    supabase!.from('projects').select('*, project_images(*)').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) { setErr(error?.message ?? 'Not found'); return }
      setStatus((data as DbProjectRow).status); setP(dbToProject(data as DbProjectRow))
    })
  }, [id])
  if (err) return <main className="admin"><div className="wrap"><p className="notice err">{err}</p></div></main>
  if (!p) return <main className="admin"><div className="wrap"><p className="mono">{status === '' ? 'Loading…' : 'This project has no images yet.'}</p><Link to="/admin" className="btn btn-sm">Back</Link></div></main>
  return (
    <>
      <div className="preview-banner">Preview — {status === 'published' ? 'published' : 'DRAFT (not visible to visitors)'} · <Link to={`/admin/projects/${id}`} style={{ textDecoration: 'underline' }}>Back to editor</Link></div>
      <div style={{ paddingTop: 36 }}><ProjectView project={p} /></div>
    </>
  )
}
