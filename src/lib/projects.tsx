import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import staticData from '../data/projects.generated.json'
import { supabase, BUCKET } from './supabase'
import type { CategoryId, Project } from './types'

const STATIC = staticData as unknown as Project[]

export interface DbImageRow { id: string; project_id: string; path: string; width: number; height: number; position: number; is_cover: boolean }
export interface DbProjectRow { id: string; slug: string; title: string; category: CategoryId; description: string | null; status: 'draft' | 'published'; created_at: string; project_images?: DbImageRow[] }

export const publicUrl = (path: string) => supabase!.storage.from(BUCKET).getPublicUrl(path).data.publicUrl

export function dbToProject(r: DbProjectRow): Project | null {
  const imgs = [...(r.project_images ?? [])].sort((a, b) => a.position - b.position)
  if (!imgs.length) return null
  const cover = imgs.find((i) => i.is_cover) ?? imgs[0]
  const toPage = (i: DbImageRow) => ({ src: publicUrl(i.path), w: i.width, h: i.height })
  return { id: 'db__' + r.id, slug: r.slug, title: r.title, code: '', category: r.category, kind: 'image', variant: null,
    cover: toPage(cover), pages: imgs.map(toPage), description: r.description ?? undefined, source: 'db' }
}

const Ctx = createContext<{ projects: Project[]; loading: boolean }>({ projects: STATIC, loading: false })

export function ProjectsProvider({ children }: { children: ReactNode }) {
  const [managed, setManaged] = useState<Project[]>([])
  const [loading, setLoading] = useState(Boolean(supabase))

  useEffect(() => {
    if (!supabase) return
    let alive = true
    supabase.from('projects').select('*, project_images(*)').eq('status', 'published').order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!alive) return
        if (!error && data) setManaged((data as DbProjectRow[]).map(dbToProject).filter(Boolean) as Project[])
        setLoading(false)
      })
    return () => { alive = false }
  }, [])

  const value = useMemo(() => ({ projects: [...managed, ...STATIC], loading }), [managed, loading])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useProjects = () => useContext(Ctx)
