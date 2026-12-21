import { Route, Routes } from 'react-router-dom'
import { useAdmin } from './useAdmin'
import AdminLogin from './AdminLogin'
import AdminDashboard from './AdminDashboard'
import AdminEditor from './AdminEditor'
import AdminPreview from './AdminPreview'
import { usePageMeta } from '../../lib/usePageMeta'

export default function AdminApp() {
  usePageMeta('Admin — Radha Krishna Reddi')
  const { loading, session, isAdmin } = useAdmin()
  if (loading) return <main className="admin"><div className="wrap"><p className="mono">Loading…</p></div></main>
  if (!session) return <AdminLogin />
  if (!isAdmin) return <AdminLogin notAdmin />
  return (
    <Routes>
      <Route index element={<AdminDashboard />} />
      <Route path="projects/:id" element={<AdminEditor />} />
      <Route path="preview/:id" element={<AdminPreview />} />
    </Routes>
  )
}
