import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowDown, ArrowLeft, ArrowUp, Eye, ImagePlus, Save, Star, Trash2, UploadCloud } from 'lucide-react'
import { supabase, BUCKET } from '../../lib/supabase'
import { CATEGORIES } from '../../lib/categories'
import { publicUrl, type DbProjectRow } from '../../lib/projects'
import { slugify } from '../../lib/slug'
import type { CategoryId } from '../../lib/types'

interface Img { key: string; id?: string; path?: string; url: string; width: number; height: number; file?: Blob; isCover: boolean }

/** Resize to max 2600px and re-encode as WebP, preserving the aspect ratio. */
async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number; url: string }> {
  const bmp = await createImageBitmap(file)
  const s = Math.min(1, 2600 / Math.max(bmp.width, bmp.height))
  const w = Math.round(bmp.width * s), h = Math.round(bmp.height * s)
  const c = document.createElement('canvas'); c.width = w; c.height = h
  c.getContext('2d')!.drawImage(bmp, 0, 0, w, h)
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Image conversion failed'))), 'image/webp', 0.86))
  return { blob, width: w, height: h, url: URL.createObjectURL(blob) }
}

export default function AdminEditor() {
  const { id } = useParams()
  const nav = useNavigate()
  const isNew = !id || id === 'new'
  const [projectId, setProjectId] = useState<string | null>(isNew ? null : id!)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<CategoryId>('conference-posters')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [slug, setSlug] = useState('')
  const [images, setImages] = useState<Img[]>([])
  const [removed, setRemoved] = useState<Img[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<{ t: 'ok' | 'err'; m: string } | null>(null)
  const [over, setOver] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isNew) return
    supabase!.from('projects').select('*, project_images(*)').eq('id', id).single().then(({ data, error }) => {
      if (error || !data) { setMsg({ t: 'err', m: error?.message ?? 'Project not found' }); setLoading(false); return }
      const r = data as DbProjectRow
      setTitle(r.title); setCategory(r.category); setDescription(r.description ?? ''); setStatus(r.status); setSlug(r.slug)
      setImages([...(r.project_images ?? [])].sort((a, b) => a.position - b.position).map((i) => ({ key: i.id, id: i.id, path: i.path, url: publicUrl(i.path), width: i.width, height: i.height, isCover: i.is_cover })))
      setLoading(false)
    })
  }, [id, isNew])

  async function addFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'))
    try {
      const prepared = await Promise.all(list.map(prepare))
      setImages((cur) => {
        const next = [...cur, ...prepared.map((p) => ({ key: crypto.randomUUID(), url: p.url, width: p.width, height: p.height, file: p.blob, isCover: false }))]
        if (!next.some((i) => i.isCover) && next.length) next[0].isCover = true
        return next
      })
    } catch (e) { setMsg({ t: 'err', m: (e as Error).message }) }
  }
  const move = (i: number, d: number) => setImages((cur) => { const n = [...cur]; const j = i + d; if (j < 0 || j >= n.length) return cur; [n[i], n[j]] = [n[j], n[i]]; return n })
  const setCover = (i: number) => setImages((cur) => cur.map((x, k) => ({ ...x, isCover: k === i })))
  const removeImg = (i: number) => setImages((cur) => {
    const gone = cur[i]; if (gone.id) setRemoved((r) => [...r, gone])
    const n = cur.filter((_, k) => k !== i)
    if (gone.isCover && n.length) n[0] = { ...n[0], isCover: true }
    return n
  })

  async function save(nextStatus: 'draft' | 'published', thenPreview = false) {
    if (!title.trim()) { setMsg({ t: 'err', m: 'Please enter a title.' }); return }
    if (nextStatus === 'published' && images.length === 0) { setMsg({ t: 'err', m: 'Add at least one image before publishing.' }); return }
    setSaving(true); setMsg(null)
    try {
      let pid = projectId
      const finalSlug = slug || `${slugify(title)}-${crypto.randomUUID().slice(0, 6)}`
      if (!pid) {
        const { data, error } = await supabase!.from('projects').insert({ title: title.trim(), slug: finalSlug, category, description: description.trim() || null, status: nextStatus }).select('id').single()
        if (error) throw error
        pid = data.id as string; setProjectId(pid); setSlug(finalSlug)
      } else {
        const { error } = await supabase!.from('projects').update({ title: title.trim(), category, description: description.trim() || null, status: nextStatus }).eq('id', pid)
        if (error) throw error
      }
      // removed images
      if (removed.length) {
        await supabase!.storage.from(BUCKET).remove(removed.map((r) => r.path!).filter(Boolean))
        const { error } = await supabase!.from('project_images').delete().in('id', removed.map((r) => r.id!))
        if (error) throw error
        setRemoved([])
      }
      // upload new + write positions/cover
      const saved: Img[] = []
      for (let i = 0; i < images.length; i++) {
        const im = images[i]
        if (im.file) {
          const path = `${pid}/${crypto.randomUUID()}.webp`
          const up = await supabase!.storage.from(BUCKET).upload(path, im.file, { contentType: 'image/webp', cacheControl: '31536000' })
          if (up.error) throw up.error
          const { data, error } = await supabase!.from('project_images').insert({ project_id: pid, path, width: im.width, height: im.height, position: i, is_cover: im.isCover }).select('id').single()
          if (error) throw error
          saved.push({ ...im, id: data.id as string, path, file: undefined, url: publicUrl(path) })
        } else {
          const { error } = await supabase!.from('project_images').update({ position: i, is_cover: im.isCover }).eq('id', im.id!)
          if (error) throw error
          saved.push(im)
        }
      }
      setImages(saved); setStatus(nextStatus)
      setMsg({ t: 'ok', m: nextStatus === 'published' ? 'Saved and published.' : 'Saved as draft.' })
      if (isNew) nav(`/admin/projects/${pid}`, { replace: true })
      if (thenPreview) nav(`/admin/preview/${pid}`)
    } catch (e) {
      setMsg({ t: 'err', m: (e as { message?: string }).message ?? 'Save failed' })
    } finally { setSaving(false) }
  }

  if (loading) return <main id="main" className="admin"><div className="wrap"><p className="mono">Loading…</p></div></main>

  return (
    <main id="main" className="admin">
      <div className="wrap">
        <Link to="/admin" className="back"><ArrowLeft size={16} /> All projects</Link>
        <div className="toolbar">
          <h1>{isNew && !projectId ? 'New project' : 'Edit project'} <span className={`status ${status}`} style={{ fontSize: 13, verticalAlign: 'middle' }}>{status}</span></h1>
          <div className="row-actions">
            <button className="btn btn-sm" disabled={saving} onClick={() => save(status === 'published' ? 'published' : 'draft')}><Save /> Save {status === 'published' ? '' : 'draft'}</button>
            <button className="btn btn-sm" disabled={saving} onClick={() => save(status, true)}><Eye /> Save &amp; preview</button>
            {status === 'published'
              ? <button className="btn btn-sm btn-danger" disabled={saving} onClick={() => save('draft')}>Unpublish</button>
              : <button className="btn btn-primary btn-sm" disabled={saving} onClick={() => save('published')}>Publish</button>}
          </div>
        </div>
        {msg && <div className={`notice ${msg.t === 'ok' ? 'ok' : 'err'}`} style={{ marginTop: 16 }} role="status">{msg.m}</div>}
        <div className="editor">
          <div className="panel form" style={{ alignContent: 'start' }}>
            <div className="field"><label htmlFor="e-title">Title</label><input id="e-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} /></div>
            <div className="field"><label htmlFor="e-cat">Category</label>
              <select id="e-cat" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></div>
            <div className="field"><label htmlFor="e-desc">Description (optional)</label><textarea id="e-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} /></div>
          </div>
          <div className="panel">
            <div className={`dropzone${over ? ' over' : ''}`} role="button" tabIndex={0}
              onClick={() => fileRef.current?.click()} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); void addFiles(e.dataTransfer.files) }}>
              <UploadCloud /> <b>Drop images here or click to upload</b>
              <span className="mono">Multiple images · converted to WebP · aspect ratio preserved</span>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) void addFiles(e.target.files); e.target.value = '' }} />
            </div>
            <div className="img-list">
              {images.length === 0 && <p className="empty" style={{ padding: 20 }}><ImagePlus /> No images yet.</p>}
              {images.map((im, i) => (
                <div className={`img-row${im.isCover ? ' cover' : ''}`} key={im.key}>
                  <div className="th"><img src={im.url} alt="" /></div>
                  <div><span className="mono">Image {i + 1}{im.isCover ? ' · cover' : ''}{im.file ? ' · not saved yet' : ''}</span><br /><span style={{ color: 'var(--muted)', fontSize: 13 }}>{im.width} × {im.height}px</span></div>
                  <div className="row-actions">
                    <button className="icon-btn" onClick={() => setCover(i)} aria-label="Set as cover" title="Set as cover" style={im.isCover ? { color: 'var(--accent)', borderColor: 'var(--accent)' } : undefined}><Star size={15} /></button>
                    <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={15} /></button>
                    <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label="Move down"><ArrowDown size={15} /></button>
                    <button className="icon-btn" onClick={() => removeImg(i)} aria-label="Remove image"><Trash2 size={15} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
