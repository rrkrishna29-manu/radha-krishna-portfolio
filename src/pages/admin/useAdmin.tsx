import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'

export type AdminState = { loading: boolean; session: Session | null; isAdmin: boolean }

export function useAdmin(): AdminState {
  const [state, setState] = useState<AdminState>({ loading: true, session: null, isAdmin: false })
  useEffect(() => {
    if (!supabase) { setState({ loading: false, session: null, isAdmin: false }); return }
    let alive = true
    const check = async (session: Session | null) => {
      if (!session) { if (alive) setState({ loading: false, session: null, isAdmin: false }); return }
      const { data } = await supabase!.rpc('is_admin')
      if (alive) setState({ loading: false, session, isAdmin: data === true })
    }
    supabase.auth.getSession().then(({ data }) => check(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { void check(s) })
    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])
  return state
}
