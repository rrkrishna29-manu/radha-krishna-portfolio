import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Loader } from './components/Loader'
import Home from './pages/Home'
import Works from './pages/Works'
import WorkDetail from './pages/WorkDetail'
import NotFound from './pages/NotFound'
import { usePrefersReducedMotion } from './lib/useReducedMotion'

const AdminApp = lazy(() => import('./pages/admin/AdminApp'))

const seen = () => { try { return sessionStorage.getItem('rk-intro') === '1' } catch { return false } }

export default function App() {
  const reduced = usePrefersReducedMotion()
  const loc = useLocation()
  const isAdmin = loc.pathname.startsWith('/admin')
  const [showLoader, setShowLoader] = useState(() => !seen() && !reduced && loc.pathname === '/' && !isAdmin)
  const done = useCallback(() => { try { sessionStorage.setItem('rk-intro', '1') } catch { /* ignore */ } setShowLoader(false) }, [])

  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0) }, [loc.pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.body.style.overflow = showLoader ? 'hidden' : '' }, [showLoader])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <AnimatePresence>{showLoader && <Loader onDone={done} />}</AnimatePresence>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={isAdmin ? 'admin' : loc.pathname} initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? undefined : { opacity: 0 }} transition={{ duration: 0.35 }}>
          <Routes location={loc}>
            <Route path="/" element={<Home ready={!showLoader} />} />
            <Route path="/works" element={<Works />} />
            <Route path="/work/:category/:slug" element={<WorkDetail />} />
            <Route path="/admin/*" element={<Suspense fallback={<main className="admin"><div className="wrap"><p className="mono">Loading…</p></div></main>}><AdminApp /></Suspense>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {!isAdmin && <Footer />}
    </>
  )
}
