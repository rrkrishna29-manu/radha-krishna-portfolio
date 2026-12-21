import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, LogOut, Pencil, Plus, Trash2 } from 'lucide-react'
import { supabase, BUCKET } from '../../lib/supabase'
import { categoryById } from '../../lib/categories'
import { publicUrl, type DbProjectRow } from '../../lib/projects'

export default function AdminDashboard() {
  const [rows, setRows] = useState<DbProjectRow[]>([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase!.from('projects').select('*, project_images(*)').order('created_at', { ascending: false })
    if (error) setErr(error.message); else setRows((data ?? []) as DbProjectRow[])
    setLoading(false)
  }, [])
  useEffect(() => { void load() }, [load])

  async function toggle(r: DbProjectRow) {
    const status = r.status === 'published' ? 'draft' : 'published'
    const { error } = await supabase!.from('projects').update({ status }).eq('id', r.id)
    if (error) setErr(error.message); else setRows((x) => x.map((p) => (p.id === r.id ? { ...p, status } : p)))
  }
  async function remove(r: DbProjectRow) {
    if (!window.confirm(`Delete “${r.title}” and all its images? This cannot be undone.`)) return
    const paths = (r.project_images ?? []).map((i) => i.path)
    if (paths.length) await supabase!.storage.from(BUCKET).remove(paths)
    const { error } = await supabase!.from('projects').delete().eq('id', r.id)
    if (error) setErr(error.message); else setRows((x) => x.filter((p) => p.id !== r.id))
  }

  return (
    <main id="main" className="admin">
      <div className="wrap">
        <div className="toolbar">
          <div><p className="mono">Admin dashboard</p><h1>Managed projects</h1></div>
          <div className="row-actions">
            <Link to="/admin/projects/new" className="btn btn-primary btn-sm"><Plus /> New project</Link>
            <button className="btn btn-sm" onClick={() => supabase!.auth.signOut()}><LogOut /> Sign out</button>
          </div>
        </div>
        <p className="lede" style={{ marginTop: 10 }}>Projects added here appear on the public site <b>in addition to</b> the designs already bundled with it. Only <b>published</b> projects are visible to visitors.</p>
        {err && <div className="notice err" style={{ marginTop: 16 }} role="alert">{err}</div>}
        <div className="panel" style={{ marginTop: 22, overflowX: 'auto' }}>
          {loading ? <p className="mono">Loading…</p> : rows.length === 0 ? <p className="empty">No managed projects yet. Click “New project”.</p> : (
            <table className="table">
              <thead><tr><th /><th>Title</th><th>Category</th><th>Images</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const imgs = [...(r.project_images ?? [])].sort((a, b) => a.position - b.position)
                  const cover = imgs.find((i) => i.is_cover) ?? imgs[0]
                  return (
                    <tr key={r.id}>
                      <td><div className="thumb">{cover && <img src={publicUrl(cover.path)} alt="" />}</div></td>
                      <td><b>{r.title}</b></td>
                      <td>{categoryById(r.category)?.label}</td>
                      <td>{imgs.length}</td>
                      <td><span className={`status ${r.status}`}>{r.status}</span></td>
                      <td><div className="row-actions">
                        <Link className="icon-btn" to={`/admin/projects/${r.id}`} aria-label={`Edit ${r.title}`} title="Edit"><Pencil size={15} /></Link>
                        <Link className="icon-btn" to={`/admin/preview/${r.id}`} aria-label={`Preview ${r.title}`} title="Preview"><Eye size={15} /></Link>
                        <button className="icon-btn" onClick={() => toggle(r)} aria-label={r.status === 'published' ? 'Unpublish' : 'Publish'} title={r.status === 'published' ? 'Unpublish' : 'Publish'}>{r.status === 'published' ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                        <button className="icon-btn" onClick={() => remove(r)} aria-label={`Delete ${r.title}`} title="Delete"><Trash2 size={15} /></button>
                      </div></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </main>
  )
}
