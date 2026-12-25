import { useEffect, useState } from 'react'
import type { Game } from '../data/games'

export default function ShareGame({game}: {game: Game}) {
  const url = `https://littlejoyarcade.site/discover/${game.id}/`
  const [status, setStatus] = useState('')
  const [fallback, setFallback] = useState(false)
  useEffect(() => { setStatus(''); setFallback(false) }, [game.id])
  async function share() {
    setStatus('')
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${game.name} | Little Joy Arcade`, text: `Try ${game.name}, free on Little Joy Arcade.`, url })
        setStatus('Shared!')
        return
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link copied!')
    } catch {
      setFallback(true)
      setStatus('Your shareable link is ready.')
    }
  }
  return (
    <div className="min-w-0">
      <button type="button" className="btn btn-ghost px-4 py-3" onClick={() => void share()} aria-label={`Share ${game.name}`}>Share game ↗</button>
      <p className="text-xs text-joy-mint" role="status">{status}</p>
      {fallback && <label className="mt-2 block text-xs text-white/70">Copy this link
        <input readOnly value={url} onFocus={e=>e.currentTarget.select()} className="mt-1 block w-full max-w-full rounded border border-white/15 bg-ink-900 p-2 text-xs" />
      </label>}
    </div>
  )
}
