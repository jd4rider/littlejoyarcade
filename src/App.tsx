import { useLayoutEffect, useRef } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { flushShelfPositions, getShelfPosition, readShelfState, rememberShelfScroll, restoreShelfPosition, shelfOrigin } from './lib/shelfReturn'
import Layout from './components/Layout'
import Admin from './pages/Admin'
import Dashboard from './pages/Dashboard'
import GameDetail from './pages/GameDetail'
import Games from './pages/Games'
import Home from './pages/Home'
import Legal from './pages/Legal'
import Login from './pages/Login'
import NotFound from './pages/NotFound'
import Play from './pages/Play'

function RouteScroll() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const previous = useRef<{ key: string; pathname: string } | null>(null)

  useLayoutEffect(() => {
    const restoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => { window.history.scrollRestoration = restoration }
  }, [])

  useLayoutEffect(() => {
    const last = previous.current
    const here = shelfOrigin(location.pathname + location.search, location.key)
    const explicit = readShelfState(location.state, 'restoreShelf')
    const saved = (here && navigationType === 'POP' ? getShelfPosition(here) : null) ??
      (here && explicit?.path === here.path ? getShelfPosition(explicit) : null)
    // Query replacements (Show more, sorting and filters) keep their current
    // scroll. A fresh navigation starts at the top, but a return to an exact
    // shelf entry restores its position after its loaded cards have rendered.
    if (last?.key !== location.key) {
      if (saved) restoreShelfPosition(saved)
      else if (!last || last.pathname !== location.pathname || navigationType !== 'REPLACE') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    }
    previous.current = { key: location.key, pathname: location.pathname }
    if (!here) return

    // Safari can delay layout until the fixed play surface is removed. Give
    // the first paint one more chance, without smooth-scrolling the list.
    const onScroll = () => rememberShelfScroll(here, window.scrollY)
    const frame = saved ? requestAnimationFrame(() => { restoreShelfPosition(saved); onScroll() }) : 0
    onScroll()
    const onPageHide = () => { onScroll(); flushShelfPositions() }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pagehide', onPageHide)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pagehide', onPageHide)
      flushShelfPositions()
    }
  }, [location, navigationType])

  return null
}

export default function App() {
  return (
    <>
      <RouteScroll />
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="games" element={<Games />} />
          <Route path="game/:id" element={<GameDetail />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="login" element={<Login />} />
          <Route path="admin" element={<Admin />} />
          <Route path="privacy" element={<Legal kind="privacy" />} />
          <Route path="terms" element={<Legal kind="terms" />} />
          <Route path="support" element={<Legal kind="support" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="play/:id" element={<Play />} />
      </Routes>
    </>
  )
}
