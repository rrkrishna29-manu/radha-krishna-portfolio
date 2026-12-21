import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** null when Supabase env vars are not set — the public site still works from the bundled projects. */
export const supabase = url && anon ? createClient(url, anon) : null
export const isSupabaseConfigured = Boolean(supabase)
export const BUCKET = 'portfolio'
