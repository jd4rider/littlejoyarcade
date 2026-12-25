import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Cover, SectionHeading } from '../components/ui'
import { CATEGORIES, GAMES, gamesById, featuredGames } from '../data/games'
import type { Game } from '../data/games'

const VALUES = [
  {
    emoji: '🧩',
    title: 'Made for a little joy',
    body: 'Choose a short arcade challenge, a classic board game, or a puzzle campaign. New games are tested with touch and keyboard controls.',
  },
  {
    emoji: '🌙',
    title: 'Kind to your evening',
    body: 'No energy timers, no streaks to protect. Play a level, close the tab, come back when you feel like it.',
  },
  {
    emoji: '💾',
    title: 'Your progress stays yours',
    body: 'Bundled web games keep progress on your device. Games that support cloud saves can sync when you sign in. No account needed to play.',
  },
]

const SHOWCASE = [
  { id: 'jade-mahjong', mood: 'Classic calm' },
  { id: 'pocket-puttworks', mood: 'Physics fun' },
  { id: 'reef-rescue', mood: 'One-thumb action' },
]
const PICKS = ['jade-mahjong', 'skyline-shots', 'petal-parade', 'orchard-islands', 'shadow-stamp', 'catnap-logic']
const WORD_CORNER = [
  { id: 'word-grove', mood: 'One new word every day' },
  { id: 'fern-word-hunt', mood: '66 themed word searches' },
  { id: 'letter-ladle', mood: 'Swipe-to-connect crosswords' },
]

export default function Home() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const playable = GAMES.filter(game => game.status === 'live')
  const liveCount = playable.length.toLocaleString('en-US')
  const hero = gamesById.get('jade-mahjong') ?? featuredGames[0] ?? playable[0]
  if (!hero) return null
  const shelf = PICKS.map(id => gamesById.get(id)).filter((game): game is Game => Boolean(game && game.status === 'live'))
  const latest = [...playable].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 6)
  function surprise() {
    const game = playable[Math.floor(Math.random() * playable.length)]
    if (game) navigate(`/play/${game.id}`)
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10 sm:px-6">
      <section className="grid gap-6 py-7 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-16">
        <div className="space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/75">
            <span className="h-1.5 w-1.5 rounded-full bg-joy-mint" aria-hidden="true" />
            {liveCount} games · free to play · no install needed
          </p>
          {playable.length >= 1000 && <a href="./blog/1000-games-no-ad-breaks/" className="inline-flex ml-2 items-center gap-1 text-xs font-semibold text-joy-amber hover:underline">🎉 1,000-game milestone</a>}
          <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-5xl lg:text-6xl">
            Play, don’t wait.
            <br />
            <span className="bg-gradient-to-r from-joy-amber via-joy-coral to-joy-sky bg-clip-text text-transparent">
              Zero ad breaks.
            </span>
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
            Free puzzles, classics, physics and arcade games. Jump right in and play at your pace.
            No download or Arcade ad breaks. No account needed for bundled games.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/play/${hero.id}`} className="btn btn-primary px-6 py-3 text-base">
              Play {hero.name} ▶
            </Link>
            <Link to="/games" className="btn btn-ghost px-5 py-3 text-base">
              Browse all {liveCount} games
            </Link>
            <button type="button" onClick={surprise} className="btn btn-ghost px-4 py-3 text-sm">🎲 Surprise me</button>
          </div>
          <nav aria-label="Quick game categories" className="flex flex-wrap gap-2">
            {([
              ['Action', '⚡ Action'],
              ['Adventure', '🧭 Adventure'],
              ['Learning', '🌱 Learning'],
            ] as const).map(([category, label]) => (
              <Link key={category} to={`/games?category=${encodeURIComponent(category)}`} className="pill hover:bg-white/10 text-white/80">
                {label}
              </Link>
            ))}
          </nav>
          <form onSubmit={e => { e.preventDefault(); navigate(query.trim() ? `/games?q=${encodeURIComponent(query.trim())}` : '/games') }} className="flex max-w-lg items-center gap-2">
            <label className="sr-only" htmlFor="home-game-search">Find a game</label>
            <input id="home-game-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Find mahjong, golf, Sudoku…" className="min-w-0 flex-1 rounded-full border border-white/15 bg-ink-900/60 px-4 py-3 text-sm text-cream placeholder:text-white/35 focus:border-joy-amber/60 focus:outline-none" />
            <button type="submit" className="btn btn-ghost px-4 py-3">Search</button>
          </form>
          <dl className="grid max-w-lg grid-cols-3 gap-3 pt-2">
            {[
              { label: 'Cost to play', value: '$0' },
              { label: 'Games listed', value: liveCount },
              { label: 'Arcade ad breaks', value: '0' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-3">
                <dt className="text-[0.68rem] uppercase tracking-wide text-white/45">{stat.label}</dt>
                <dd className="text-xl font-bold text-cream">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="rounded-[1.75rem] border border-joy-amber/25 bg-ink-900/75 p-3 shadow-[0_20px_70px_-30px_#ffc46b50] sm:p-4">
            <div className="mb-3 flex items-center justify-between gap-3 px-1">
              <div><p className="text-xs font-semibold uppercase tracking-[.16em] text-joy-amber">Actual gameplay</p><p className="text-xs text-white/55">Tap a game to jump in.</p></div>
              <span className="pill border-joy-mint/30 text-joy-mint">Free to play</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {SHOWCASE.map((item, i) => {
                const game = gamesById.get(item.id)
                if (!game) return null
                return <Link to={`/play/${game.id}`} key={game.id} className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-950 focus-visible:outline-2 focus-visible:outline-joy-amber ${i === 0 ? 'row-span-2' : ''}`}>
                  <img src={`./showcase/${game.id}.jpg`} alt={`Actual ${game.name} gameplay screenshot`} width={390} height={640} className={`w-full object-cover object-top transition-transform group-hover:scale-[1.03] ${i === 0 ? 'h-60 sm:h-[23rem] lg:h-[25rem]' : 'h-[7.15rem] sm:h-[11.1rem] lg:h-[12.1rem]'}`} />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/85 to-black/0 px-2 pb-2 pt-8 sm:px-3 sm:pb-3">
                    <p className="text-[.6rem] font-semibold uppercase tracking-wide text-joy-amber">{item.mood}</p>
                    <p className="truncate text-sm font-bold text-white sm:text-base">{game.name} <span aria-hidden="true">▶</span></p>
                  </div>
                </Link>
              })}
            </div>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute -inset-2 -z-10 rounded-[2.5rem] bg-gradient-to-br from-joy-amber/15 via-joy-coral/10 to-joy-sky/20 blur-2xl" />
        </div>
      </section>

      <section aria-labelledby="featured-heading" className="pt-4">
        <SectionHeading
          eyebrow="Start here"
          title="Hand-picked games to try"
          action={{ label: 'See every game', to: '/games' }}
        />
        <h2 id="featured-heading" className="sr-only">
          Featured games
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shelf.map(game => <Link to={`/play/${game.id}`} key={game.id} className="card card-hover group flex min-w-0 items-center gap-3 p-3">
            <img src={`./showcase/${game.id}.jpg`} alt={`${game.name} gameplay`} width={390} height={640} loading="lazy" className="h-24 w-20 shrink-0 rounded-xl border border-white/10 object-cover object-top" />
            <div className="min-w-0"><div className="font-semibold text-cream">{game.name}</div><p className="mt-1 text-xs leading-relaxed text-white/55">{game.tagline}</p><span className="mt-2 inline-block text-xs font-semibold text-joy-amber">Play free ▶</span></div>
          </Link>)}
        </div>
      </section>

      <section aria-labelledby="word-corner-heading" className="pt-12">
        <SectionHeading eyebrow="Cozy word puzzles" title="A little word time" action={{ label: 'Find word games', to: '/games?q=word' }} />
        <h2 id="word-corner-heading" className="sr-only">Word game favorites</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {WORD_CORNER.map(({ id, mood }) => {
            const game = gamesById.get(id)
            if (!game || game.status !== 'live') return null
            return <Link to={`/play/${id}`} key={id} className="card card-hover flex items-center gap-3 p-3 sm:flex-col sm:items-start">
              <img src={`./showcase/${id}.jpg`} width={390} height={640} alt={`Actual ${game.name} gameplay`} loading="lazy" className="h-28 w-20 shrink-0 rounded-xl border border-white/10 object-cover object-top sm:h-40 sm:w-full" />
              <div className="min-w-0"><p className="text-xs font-semibold text-joy-amber">{mood}</p><p className="mt-1 font-semibold text-cream">{game.name}</p><p className="mt-1 text-xs leading-relaxed text-white/55">{game.tagline}</p><span className="mt-2 inline-block text-xs font-semibold text-joy-mint">Play free ▶</span></div>
            </Link>
          })}
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="pt-12">
        <SectionHeading eyebrow="Find your mood" title="Browse by category" />
        <h2 id="categories-heading" className="sr-only">
          Categories
        </h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => {
            const count = playable.filter((game) => game.categories.includes(category)).length
            return (
              <Link
                key={category}
                to={`/games?category=${encodeURIComponent(category)}`}
                className="card card-hover flex items-center gap-2 px-4 py-2 text-sm text-white/75 hover:text-cream"
              >
                {category}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[0.65rem] text-white/60">{count.toLocaleString('en-US')}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="mt-12 overflow-hidden rounded-3xl border border-joy-amber/25 bg-gradient-to-br from-joy-amber/12 via-ink-900 to-joy-sky/8 p-5 sm:p-7" aria-labelledby="community-heading">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-widest text-joy-amber">Built with care</p><h2 id="community-heading" className="mt-2 text-2xl font-bold text-cream">Free games. Help us keep them that way.</h2><p className="mt-2 text-sm leading-relaxed text-white/65">Little Joy Arcade is an independent project. Optional support helps with the domain and development. It never unlocks a required extra level or interrupts gameplay.</p></div>
          <div className="flex flex-wrap gap-2"><a href="./support/" className="btn btn-primary px-5 py-3">Support the arcade ☕</a><a href="./about/" className="btn btn-ghost px-4 py-3">About us</a></div>
        </div>
      </section>
      <section aria-labelledby="values-heading" className="pt-12">
        <SectionHeading eyebrow="Why this exists" title="A calmer kind of arcade" />
        <h2 id="values-heading" className="sr-only">
          Why Little Joy Arcade
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title} className="card p-5">
              <span aria-hidden="true" className="text-2xl">
                {value.emoji}
              </span>
              <h3 className="mt-3 text-lg font-semibold text-cream">{value.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">{value.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="latest-heading" className="pt-12">
        <SectionHeading eyebrow="Freshly polished" title="Latest updates" action={{ label: 'All games', to: '/games' }} />
        <h2 id="latest-heading" className="sr-only">
          Latest updates
        </h2>
        <ul className="card divide-y divide-white/10">
          {latest.map((game) => (
            <li key={game.id}>
              <Link to={`/game/${game.id}`} className="group flex items-center gap-4 p-4 hover:bg-white/[0.03]">
                <Cover game={game} className="h-14 w-14 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-cream">{game.name}</p>
                  <p className="truncate text-sm text-white/50">{game.tagline}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-semibold text-joy-mint">v{game.version}</p>
                  <p className="text-[0.7rem] text-white/40">{game.updated}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
