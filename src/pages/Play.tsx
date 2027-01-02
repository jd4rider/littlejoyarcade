import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import ShelfBackLink from '../components/ShelfBackLink'
import { readShelfState } from '../lib/shelfReturn'
import { gamesById } from '../data/games'
import { recordLaunch } from '../lib/arcade'
import { resolvePlayUrl, type PlayRoute } from '../lib/playUrl'
import { supabase } from '../lib/supabase'
import NotFound from './NotFound'

// New mobile-first games opt in to the same fixed touch surface as swipe titles.
const favoriteCollectionIds = new Set([
  'pocket-payday',
  'boulder-stampede',
  'prism-pulse-run',
  'mint-vault',
  'cairn-balance',
  'counterweight-cottage',
  'domino-garden',
  'marble-mill',
  'paper-glider-lab',
  'parcel-pendulum',
  'pebble-ricochet',
  'pocket-puttworks',
  'rope-ladder',
  'trolley-teeter',
  'classic-spider-solitaire',
  'postcard-solitaire',
  'silver-spiderette',
  'banner-biplane',
  'drift-dock',
  'canoe-cadence',
  'rowboat-regatta',
  'tidepool-ripple-ride',
  'buoyancy-barge',
  'tidy-nook-kitchen',
  'sandglass-symphony',
  'honeyed-letter-trails',
  'cedar-compass-words',
  'wildflower-word-wreath',
  'moonlit-crossfill',
  'letter-stepping-stones',
  'rhyme-river-baskets',
  'firefly-compounds',
  'opposite-orchard',
  'synonym-switchyard',
  'syllable-sundial',
  'vowel-lanterns',
  'tangle-type',
  'starlight-secret-code',
  'cabin-story-order',
  'alphabet-picnic',
  'word-tile-mosaic',
  'cloudpost-dominoes',
  'one-letter-leaf',
  'extra-letter-lagoon',
  'meadow-letter-loom',
  'acorn-ramp-rally',
  'sugar-drop-bounce',
  'moonlit-fountain-jet',
  'marshmallow-spring-cradle',
  'copper-orbit-swing',
  'sunbeam-mirror-pool',
  'velvet-magnet-waltz',
  'plum-plank-seesaw',
  'rainbow-pulley-parcel',
  'lotus-dock-floats',
  'ginger-slick-skate',
  'wildflower-paper-glide',
  'toffee-pinball-pocket',
  'amber-cable-journey',
  'bluebell-drip-funnel',
  'maple-counterweight-lift',
  'minty-marble-spiral',
  'apricot-balloon-lift',
  'cocoa-rotary-sifter',
  'starlit-rail-switch',
  'cider-domino-garden',
  'silk-pairways',
  'moonbeam-lamp-lab',
  'teacup-stack-salon',
  'mossy-gate-sliders',
  'opal-glass-compass',
  'foxglove-burrow',
  'rain-barrel-balance',
  'pebble-pond-pegs',
  'cottage-crate-trails',
  'honeycomb-number-merge',
  'meadow-ribbon-routes',
  'picnic-pixel-clues',
  'four-winds-towers',
  'gem-junction-trios',
  'little-lantern-pipelines',
  'birdsong-number-nest',
  'lattice-knot-garden',
  'acorn-knight-relay',
  'woven-mosaic-shifts',
  'alpine-parcel-porter',
  'lantern-laundry-line',
  'acorn-attic-renewal',
  'willow-tea-tray',
  'mossy-window-irrigation',
  'waffle-wagon-orders',
  'moonbeam-pet-motel',
  'lemon-bower-stand',
  'paper-boat-postroom',
  'winter-loom-studio',
  'sunny-slope-sorter',
  'tideline-cottage-revival',
  'mushroom-stall-rush',
  'sparrow-blossom-pollinator',
  'pebble-florist-bouquet',
  'clover-railway-shunter',
  'dusk-bakery-oven',
  'honey-jar-exchange',
  'feather-fair-balance',
  'otter-curio-scrub',
  'sparrow-skyway',
  'alpine-ribbon-race',
  'peachside-free-throws',
  'glacier-stone-curling',
  'sunset-glass-breaker',
  'lantern-rooftop-rush',
  'copper-rail-dispatch',
  'moonlet-meteor-shield',
  'koi-lily-net',
  'pearl-orbit-docking',
  'starlamp-bastion',
  'opal-rune-serpent',
  'reeds-and-rafts',
  'honeycrate-hoist',
  'pearlpool-dive',
  'prism-beat-lanterns',
  'goldfinch-mail-flight',
  'amber-boomerang-bay',
  'copper-court-pong',
  'clover-bank-putt',
])

export default function Play() {
  const { id } = useParams()
  const shelf = readShelfState(useLocation().state)
  const game = id ? gamesById.get(id) : undefined
  const shell = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [immersive, setImmersive] = useState(false)
  const [route, setRoute] = useState<PlayRoute | null>(null)
  const popup = useRef<Window | null>(null)
  const lockSwipeGame = game?.id === 'letter-ladle' || game?.id === 'nectar-hex' || game?.id === 'orchard-chute' || game?.id === 'meadow-wheel' || game?.id === 'havenlight-sanctuary' || game?.id === 'kindred-clinic' || game?.id === 'hearthlight-cottage' || (game !== undefined && favoriteCollectionIds.has(game.id))

  // Opt-in to a fixed outer document for the swipe-driven games.
  // Prevent mobile Safari from chaining a touch past the iframe into the
  // portal document, and restore ordinary page scrolling on route exit.
  useLayoutEffect(() => {
    if (!lockSwipeGame) return
    document.documentElement.dataset.ljaLockPlay = 'true'
    return () => { delete document.documentElement.dataset.ljaLockPlay }
  }, [lockSwipeGame])

  useEffect(() => {
    if (!game) return
    recordLaunch(game.id)
  }, [game])

  // Prefer the game's subdomain, but never leave the player pointed at a host
  // that cannot complete a TLS handshake: resolvePlayUrl probes it once and
  // returns the github.io build when the probe fails.
  useEffect(() => {
    if (!game) return
    let cancelled = false
    setRoute(null)
    void resolvePlayUrl(game).then((next) => {
      if (!cancelled) setRoute(next)
    })
    return () => {
      cancelled = true
    }
  }, [game])

  // The portal and the games do not share an origin, so the only way a player
  // who signed in here is also signed in inside a game is a targeted
  // postMessage. The game's arcade client checks our origin before trusting it.
  const postSessionTo = useCallback(async (target: Window | null, origin: string) => {
    if (!target || !supabase) return
    const { data } = await supabase.auth.getSession()
    target.postMessage({ type: 'lja:session', session: data.session ?? null }, origin)
  }, [])

  const postSession = useCallback(async () => {
    if (!route || !supabase || game?.bundled) return
    let origin: string
    try {
      origin = new URL(route.url).origin
    } catch {
      return
    }
    await postSessionTo(frame.current?.contentWindow ?? null, origin)
    // A tab opened from here has no iframe; the session goes to its window so
    // the game can keep it in its own origin's storage.
    if (popup.current && !popup.current.closed) await postSessionTo(popup.current, origin)
  }, [game?.bundled, postSessionTo, route])

  useEffect(() => {
    if (!route || !supabase || game?.bundled) return
    const client = supabase
    let origin: string
    try {
      origin = new URL(route.url).origin
    } catch {
      return
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return
      const payload = event.data as
        | { type?: string; session?: { access_token?: string; refresh_token?: string } | null }
        | null
      if (!payload) return
      if (payload.type === 'lja:ready') {
        void postSession()
        return
      }
      if (payload.type !== 'lja:auth') return
      // The game signed in or out on its own; mirror it here so the header and
      // every other game agree on who is playing.
      const session = payload.session
      if (session?.access_token && session.refresh_token) {
        void client.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        })
      } else {
        void client.auth.signOut()
      }
    }
    window.addEventListener('message', onMessage)
    const { data } = client.auth.onAuthStateChange(() => {
      void postSession()
    })
    return () => {
      window.removeEventListener('message', onMessage)
      data.subscription.unsubscribe()
    }
  }, [game?.bundled, postSession, route])

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  if (!game) return <NotFound />

  const currentUrl = route?.url ?? game.playUrl
  // Version-stamped so a shipped fix is fetched instead of a cached game shell
  // (GitHub Pages serves HTML with a ten minute cache).
  const framedUrl = `${currentUrl}${currentUrl.includes('?') ? '&' : '?'}v=${encodeURIComponent(game.version)}`

  // A normal target="_blank" link leaves the new tab with no account, because
  // localStorage cannot cross origins. Open it ourselves and repeat the same
  // postMessage handshake the iframe uses until the game has the session.
  const openInNewTab = () => {
    if (!route) return
    if (game.bundled) {
      window.open(framedUrl, '_blank', 'noopener')
      return
    }
    let origin: string
    try {
      origin = new URL(route.url).origin
    } catch {
      return
    }
    const opened = window.open(framedUrl, '_blank')
    if (!opened) return
    popup.current = opened
    void postSessionTo(opened, origin)
    window.setTimeout(() => void postSessionTo(opened, origin), 1200)
    window.setTimeout(() => void postSessionTo(opened, origin), 3500)
  }

  const fallBack = () => {
    if (route?.source === 'subdomain') setRoute({ url: game.playUrl, source: 'canonical' })
  }

  const toggleFullscreen = async () => {
    if (immersive) {
      setImmersive(false)
      return
    }
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
        return
      }
      if (shell.current?.requestFullscreen) {
        await shell.current.requestFullscreen()
        return
      }
    } catch {
      // Mobile Safari and some embedded browsers refuse element fullscreen.
    }
    // Fall back to a viewport-filling shell and hide the portal chrome.
    setImmersive(true)
  }

  const chromeHidden = immersive || fullscreen

  return (
    <div
      ref={shell}
      className={`flex h-dvh flex-col overflow-hidden bg-ink-950 ${immersive ? 'fixed inset-0 z-[100]' : ''} ${lockSwipeGame ? 'fixed inset-0 overscroll-none' : ''}`}
    >
      {!chromeHidden && (
      <header className="flex items-center justify-between gap-3 border-b border-white/10 bg-ink-900/90 px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <ShelfBackLink origin={shelf} fallback={`/game/${game.id}`} className="btn btn-ghost px-3 py-1.5 text-xs">
            ← Back
          </ShelfBackLink>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-cream">{game.name}</p>
            <p className="truncate text-[0.7rem] text-white/40">
              {game.runtime} · v{game.version}
              {route?.source === 'subdomain' ? ' · littlejoyarcade.site' : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={framedUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Open in new tab"
            onClick={(event) => {
              event.preventDefault()
              openInNewTab()
            }}
            className="btn btn-ghost px-3 py-1.5 text-xs"
          >
            <span className="hidden sm:inline">Open in new tab</span>
            <span className="sm:hidden" aria-hidden="true">
              ↗
            </span>
          </a>
          <button type="button" onClick={toggleFullscreen} className="btn btn-ghost px-3 py-1.5 text-xs">
            {chromeHidden ? 'Exit full screen' : 'Full screen'}
          </button>
        </div>
      </header>
      )}

      {chromeHidden && game.bundled && (
        <div className="flex justify-end border-b border-white/10 bg-ink-950 px-2 py-1">
          <button type="button" onClick={toggleFullscreen} className="btn btn-ghost px-3 py-1.5 text-xs">
            Exit full screen
          </button>
        </div>
      )}
      <div className={`relative min-h-0 flex-1 overflow-hidden bg-black ${lockSwipeGame ? 'touch-none overscroll-none' : ''}`}>
        {chromeHidden && !game.bundled && (
          <button
            type="button"
            onClick={toggleFullscreen}
            className="absolute right-2 top-2 z-20 rounded-full border border-white/25 bg-ink-950/75 px-3 py-2 text-xs font-semibold text-cream backdrop-blur"
          >
            Exit full screen
          </button>
        )}
        {route ? (
          <iframe
            ref={frame}
            key={framedUrl}
            src={framedUrl}
            title={`${game.name} game`}
            onLoad={() => void postSession()}
            className={`h-full w-full border-0 ${lockSwipeGame ? 'touch-none overscroll-none' : ''}`}
            scrolling={lockSwipeGame ? 'no' : undefined}
            allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope"
            allowFullScreen
            // Same trusted publisher, so scripts and storage are allowed; no
            // top-level navigation and no popups beyond the game's own links.
            sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-orientation-lock"
            referrerPolicy="strict-origin-when-cross-origin"
            onError={fallBack}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/50">Loading {game.name}…</div>
        )}
      </div>

      {!chromeHidden && (
      <p className="border-t border-white/10 bg-ink-900/90 px-4 py-2 text-center text-[0.7rem] text-white/35">
        If the game does not load, use “Open in new tab”. Your progress saves on this device.
        {!game.bundled && (
          <>
            {' '}<Link to="/login" className="font-semibold text-white/70 underline underline-offset-2 hover:text-cream">
              Sign in
            </Link>{' '}to save it to the cloud and pick it up on any device.
          </>
        )}{' '}
        <Link to={`/game/${game.id}`} state={shelf ? { shelf } : undefined} className="font-semibold text-white/55 underline underline-offset-2 hover:text-cream">
          Rate this game
        </Link>
      </p>
      )}
    </div>
  )
}
