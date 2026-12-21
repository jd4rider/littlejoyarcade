import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { manualRefreshUrl, missingGameId, recoveryUrl } from '../lib/catalogRecovery'

export default function NotFound() {
  const { pathname } = useLocation()
  const gameId = missingGameId(pathname)
  const [checkingId, setCheckingId] = useState<string | null>(null)

  useEffect(() => {
    if (!gameId) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 1800)
    let cancelled = false
    setCheckingId(gameId)
    const manifest = new URL('./catalogue-revision.json', document.baseURI)
    // Use an independent request URL, since Pages may cache static responses.
    manifest.searchParams.set('t', String(Date.now()))
    void fetch(manifest, {
      signal: controller.signal,
      cache: 'no-store',
      credentials: 'omit',
    }).then(async (response) => {
      if (!response.ok || cancelled) return
      const target = recoveryUrl(window.location.href, gameId, await response.json())
      if (target && !cancelled) window.location.replace(target)
    }).catch(() => {
      // The game may genuinely be missing, the user may be offline, or this
      // may be a cached version before the manifest existed. Keep manual retry.
    }).finally(() => {
      window.clearTimeout(timeout)
      if (!cancelled) setCheckingId(null)
    })
    return () => {
      cancelled = true
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [gameId])

  const checking = gameId && checkingId === gameId
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-5xl" aria-hidden="true">
        🎈
      </p>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-cream">
        {checking ? 'Checking for that game…' : 'That game floated away'}
      </h1>
      <p className="mt-2 text-white/55" role="status">
        {checking
          ? 'Looking for an updated Arcade catalogue.'
          : gameId
            ? 'This game may be new or no longer available. Try refreshing the Arcade before browsing.'
            : 'The page or game you were looking for is not here.'}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {gameId && (
          <a href={manualRefreshUrl(window.location.href)} className="btn btn-primary">
            Refresh Arcade
          </a>
        )}
        <Link to="/games" className={gameId ? 'btn btn-ghost' : 'btn btn-primary'}>
          Browse the shelf
        </Link>
        <Link to="/" className="btn btn-ghost">
          Go home
        </Link>
      </div>
    </div>
  )
}
