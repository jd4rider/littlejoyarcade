import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

const origin = 'https://littlejoyarcade.site'
const dist = new URL('../dist/', import.meta.url)
const entries = []
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char])
const json = (value) => JSON.stringify(value).replace(/</g, '\\u003c')

async function output(path, content) {
  const url = new URL(path, dist)
  await mkdir(new URL('./', url), { recursive: true })
  await writeFile(url, content)
}

const analyticsUrl = process.env.VITE_SUPABASE_URL
const analyticsKey = process.env.VITE_SUPABASE_ANON_KEY
const metricsScript = (relative) => {
  if (!analyticsUrl || !analyticsKey) return ''
  const endpoint = new URL('/functions/v1/record-pageview', analyticsUrl)
  if (endpoint.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(endpoint.hostname)) return ''
  // Accept only browser-safe public keys. Never emit a service role or secret key.
  const jwt = analyticsKey.split('.')
  let legacyAnon = false
  if (jwt.length === 3) {
    try { legacyAnon = JSON.parse(Buffer.from(jwt[1], 'base64url').toString()).role === 'anon' } catch { /* Invalid key. */ }
  }
  if (!legacyAnon && !analyticsKey.startsWith('sb_publishable_')) return ''
  return `<script defer src="${relative}pageviews.js" data-endpoint="${escape(endpoint.href)}" data-key="${escape(analyticsKey)}"></script>`
}

const home = await readFile(new URL('index.html', dist), 'utf8')
const homeMetrics = metricsScript('./')
if (homeMetrics) await output('index.html', home.replace('</body>', () => `${homeMetrics}\n</body>`))

async function page({ path, title, description, body, schema, type = 'website', lastmod, measure = true, image = '/showcase/arcade-social.jpg' }) {
  const url = new URL(path, origin).href
  const relative = '../'.repeat(path.split('/').filter(Boolean).length)
  entries.push({ url, lastmod })
  await output(`.${path}index.html`, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b1026">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${escape(url)}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${escape(url)}">
  <meta property="og:site_name" content="Little Joy Arcade">
  <meta property="og:image" content="${origin}${escape(image)}">
  <meta name="twitter:card" content="${image.endsWith('arcade-social.jpg') ? 'summary_large_image' : 'summary'}">
  <link rel="icon" href="${relative}favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${relative}discovery.css">
  ${schema ? `<script type="application/ld+json">${json(schema)}</script>` : ''}
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="masthead"><nav aria-label="Main">
    <a class="brand" href="${relative}">Little Joy Arcade</a>
    <a href="${relative}discover/">Browse games</a>
    <a href="${relative}discover/start-here/">Start here</a>
    <a href="${relative}blog/">Devlog</a>
    <a href="${relative}about/">About</a>
  </nav></header>
  <main id="content">${body}</main>
  <footer><p>Little Joy Arcade · Small games, big smiles.</p>
    <nav class="footer-nav" aria-label="Site information">
      <a href="${relative}about/">About</a>
      <a href="${relative}privacy/">Privacy</a>
      <a href="${relative}terms/">Terms</a>
      <a href="${relative}support/">Support</a>
      <a href="https://github.com/jd4rider/littlejoyarcade">Source on GitHub</a>
    </nav>
  </footer>
  ${measure ? metricsScript(relative) : ''}
</body>
</html>
`)
}

// Read the same checked-in catalogue used by the portal without booting the app or querying Supabase.
const source = new URL('../src/data/games.ts', import.meta.url)
const catalogueSource = await readFile(source, 'utf8')
const compiled = ts.transpileModule(catalogueSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText
const exports = {}
runInNewContext(compiled, { exports, require: createRequire(source) }, { filename: fileURLToPath(source), timeout: 1000 })
const games = exports.GAMES.filter((game) => game.status === 'live' && game.playUrl)
const ids = new Set()
for (const game of games) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.id) || ids.has(game.id)) {
    throw new Error(`Invalid or duplicate discovery page name: ${game.id}`)
  }
  ids.add(game.id)
}
if (!games.length) throw new Error('The discovery catalogue is empty')
// Keep a fresh entry URL when a new catalogue ships, and let old tabs
// identify newly published game IDs without depending on the database.
const revision = createHash('sha256').update(catalogueSource).digest('hex').slice(0, 16)
await output('catalogue-revision.json', JSON.stringify({ revision, ids: [...ids] }) + '\n')

// The same owner-provided information is shared with the hash-routed portal.
// Static pages work without JavaScript or an account and do not collect extra analytics.
const siteInfo = JSON.parse(await readFile(new URL('../src/data/site-info.json', import.meta.url), 'utf8'))
for (const [slug, info] of Object.entries(siteInfo)) {
  const sections = info.sections.map(({ heading, body }) => `<section><h2>${escape(heading)}</h2>${body.map(p => `<p>${escape(p)}</p>`).join('')}</section>`).join('')
  const extra = slug === 'privacy' ? `<p><a href="https://policies.google.com/technologies/partner-sites">How Google uses data from partner sites</a> · <a href="https://myadcenter.google.com/">Google advertising choices</a></p>`
    : slug === 'support' ? `<section class="card"><h2>Help keep the arcade online</h2><p>Every game is free to play. If you would like to help with domain and development costs, you can make an optional contribution through the creator's existing Buy Me a Coffee page.</p><p><a class="button" href="https://www.buymeacoffee.com/jd4rider">Buy a coffee</a></p></section>
    <p><a href="https://github.com/jd4rider/littlejoyarcade/issues">Report a game or site issue</a> · <a href="https://github.com/jd4rider">Contact the owner</a></p>` : ''
  await page({
    path: `/${slug}/`, title: `${info.title} | Little Joy Arcade`, description: info.intro,
    lastmod: '2026-12-24', measure: false,
    body: `<article><h1>${escape(info.title)}</h1><p class="lede">${escape(info.intro)}</p>${sections}${extra}<p class="byline">Last updated December 24, 2026</p></article>`
  })
}
await page({
  path: '/about/', title: 'About Little Joy Arcade | Free Browser Games',
  description: 'Meet the independent developer of Little Joy Arcade and discover its free, mobile-friendly games.',
  measure: false,
  body: `<article><p class="eyebrow">An independent arcade</p><h1>Small games. Big little joys.</h1>
  <p class="lede">Little Joy Arcade is Jonathan Forrider’s collection of free browser games, built for a few quiet minutes of fun on a phone or computer.</p>
  <p>The catalogue lists ${games.length.toLocaleString('en-US')} playable browser games, with puzzle, logic, strategy, skill and physics challenges. No account is required for a bundled browser game. Many bundled games save progress locally; some standalone games also support cloud progress or desktop downloads.</p>
  <h2>How we choose and test games</h2><p>We develop distinct ideas, test gameplay with touch and keyboard controls, and improve them when players report a bug. The current collection includes a classic tile-matching game, a manual-aim basketball challenge, a bridge-building puzzle, and a side-view golf platformer.</p>
  <p><a href="../discover/jade-mahjong/">Jade Mahjong</a> · <a href="../discover/skyline-shots/">Skyline Shots</a> · <a href="../discover/creek-crossing/">Creek Crossing</a> · <a href="../discover/pocket-puttworks/">Pocket Puttworks</a></p>
  <h2>Meet the developer</h2><p>Jonathan Forrider develops Little Joy Arcade independently. You can see the project source and report suggestions on <a href="https://github.com/jd4rider/littlejoyarcade">GitHub</a>, read the <a href="../blog/">devlog</a>, or visit <a href="../support/">Support</a>. Optional contributions help cover the domain and development costs. Thank you for playing.</p>
  <p><a class="button" href="../discover/">Browse the arcade</a></p></article>`
})

const article = {
  path: '/blog/keeping-the-arcade-ready-to-play/',
  title: 'Keeping Little Joy Arcade ready to play',
  description: 'How Little Joy Arcade fixed a bug in its nightly game-link check, and what we’re building next for our free browser arcade.',
  date: '2026-12-17',
}
const milestone = {
  path: '/blog/114-games-no-ad-breaks/',
  title: '114 games, and no Arcade ad breaks',
  description: 'Fifty newly released games bring Little Joy Arcade past its first 100-title goal. Find a few new favorites and see what free play means for the arcade.',
  date: '2026-12-24',
}
const thousand = {
  path: '/blog/1000-games-no-ad-breaks/',
  title: '1,000 games, still no Arcade ad breaks',
  description: 'Little Joy Arcade reaches 1,000 free browser games. Discover new favorites, word puzzles, classic tabletop games and more.',
  date: '2026-12-25',
}
const articleBody = await readFile(new URL('../content/devlog/keeping-the-arcade-ready-to-play.html', import.meta.url), 'utf8')
const breadcrumb = (href, title) => `<p class="eyebrow"><a href="${href}">${title}</a></p>`

await page({
  path: '/blog/',
  title: 'Devlog | Little Joy Arcade',
  description: 'Updates from Little Joy Arcade on browser games, the work behind the scenes, and what we’re building next.',
  body: `<p class="eyebrow">Behind the games</p><h1>Little Joy Arcade devlog</h1>
  <p class="lede">What we’re building, what we’ve fixed, and what we’re learning along the way.</p>
  ${games.length >= 1000 ? `<div class="card"><time datetime="${thousand.date}">December 25, 2026</time>
  <h2><a href="./1000-games-no-ad-breaks/">${escape(thousand.title)}</a></h2><p>${escape(thousand.description)}</p></div>` : ''}
  <div class="card"><time datetime="${milestone.date}">December 24, 2026</time>
  <h2><a href="./114-games-no-ad-breaks/">${escape(milestone.title)}</a></h2>
  <p>${escape(milestone.description)}</p></div>
  <div class="card"><time datetime="${article.date}">December 17, 2026</time>
  <h2><a href="./keeping-the-arcade-ready-to-play/">${escape(article.title)}</a></h2>
  <p>${escape(article.description)}</p></div>`,
})
await page({
  ...article, title: `${article.title} | Little Joy Arcade Devlog`, type: 'article', lastmod: article.date,
  schema: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title, description: article.description,
    datePublished: article.date, author: { '@type': 'Organization', name: 'Little Joy Arcade', url: origin },
    mainEntityOfPage: origin + article.path },
  body: `<article>${breadcrumb('../', 'Devlog')}<h1>${escape(article.title)}</h1>
  <p class="byline"><time datetime="${article.date}">December 17, 2026</time> · Little Joy Arcade</p>${articleBody}</article>`,
})

const milestoneBody = await readFile(new URL('../content/devlog/114-games-no-ad-breaks.html', import.meta.url), 'utf8')
await page({
  ...milestone, title: `${milestone.title} | Little Joy Arcade Devlog`, type: 'article', lastmod: milestone.date,
  schema: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: milestone.title, description: milestone.description,
    datePublished: milestone.date, author: { '@type': 'Organization', name: 'Little Joy Arcade', url: origin }, mainEntityOfPage: origin + milestone.path, image: origin + '/showcase/arcade-social.jpg' },
  body: `<article>${breadcrumb('../', 'Devlog')}<h1>${escape(milestone.title)}</h1><p class="byline"><time datetime="${milestone.date}">December 24, 2026</time> · Little Joy Arcade</p>${milestoneBody}</article>`,
})
if (games.length >= 1000) {
  const thousandBody = await readFile(new URL('../content/devlog/1000-games-no-ad-breaks.html', import.meta.url), 'utf8')
  await page({
    ...thousand, title: `${thousand.title} | Little Joy Arcade Devlog`, type: 'article', lastmod: thousand.date,
    schema: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: thousand.title, description: thousand.description,
      datePublished: thousand.date, author: { '@type': 'Organization', name: 'Little Joy Arcade', url: origin }, mainEntityOfPage: origin + thousand.path, image: origin + '/showcase/arcade-social.jpg' },
    body: `<article>${breadcrumb('../', 'Devlog')}<h1>${escape(thousand.title)}</h1><p class="byline"><time datetime="${thousand.date}">December 25, 2026</time> · Little Joy Arcade</p>${thousandBody}</article>`,
  })
}
const picks = [
  ['jade-mahjong','Relax with a classic'],
  ['pocket-puttworks','Try some physics'],
  ['skyline-shots','Practice manual aim'],
  ['catnap-logic','Think through a puzzle'],
  ['petal-parade','Sort hanging flowers'],
  ['reef-rescue','Try a skill game'],
  ['shadow-stamp','Match a shadow'],
  ['orchard-islands','Solve a number island'],
  ['word-grove','Guess a daily word'],
  ['fern-word-hunt','Hunt words and bonus points'],
  ['letter-ladle','Stir up a crossword'],
]
await page({
  path: '/discover/start-here/', title: 'Start Here: Free Games Without Arcade Ad Breaks | Little Joy Arcade',
  description: 'New to Little Joy Arcade? Try these hand-picked browser games. No Arcade-imposed ad breaks, no installation, and no account required to try the bundled games.',
  body: `<p class="eyebrow">Start here</p><h1>Pick your next little joy.</h1><p class="lede">Play free, and stay in the game. These ${picks.length} bundled browser games work without an account; progress is stored on your device.</p>
  <ul class="grid starter-grid">${picks.map(([slug, mood]) => {
    const g = games.find(x => x.id === slug)
    if (!g) return ''
    return `<li class="card starter-card"><a href="../${slug}/"><img src="../../showcase/${slug}.jpg" width="390" height="640" loading="lazy" alt="Actual ${escape(g.name)} gameplay"></a><p class="eyebrow">${escape(mood)}</p><h2><a href="../${slug}/">${escape(g.name)}</a></h2><p>${escape(g.tagline)}</p><p><a class="button" href="../../?catalog=${revision}#/play/${slug}">Play free ▶</a></p></li>`
  }).join('')}</ul><p><a href="../">Browse all ${games.length.toLocaleString('en-US')} games</a></p>`,
})

const categories = [...new Set(games.flatMap(game=>game.categories))].sort()
const categorySlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const categoryLinks = categories.map(category => {
  const count = games.filter(g=>g.categories.includes(category)).length
  return `<a class="button" href="./category/${categorySlug(category)}/">${escape(category)} · ${count.toLocaleString('en-US')}</a>`
}).join(' ')
for (const category of categories) {
  const group = games.filter(game=>game.categories.includes(category))
  await page({
    path: `/discover/category/${categorySlug(category)}/`,
    title: `Free ${category} Browser Games | Little Joy Arcade`,
    description: `Explore ${group.length} free ${category.toLowerCase()} browser games. Find a favorite, read how to play, and jump into the game without Arcade ad breaks.`,
    body: `${breadcrumb('../../', 'Browse games')}<h1>Free ${escape(category)} games</h1><p class="lede">${group.length.toLocaleString('en-US')} games to explore. No Arcade-imposed ad breaks.</p><p><a class="button" href="../../../?catalog=${revision}#/games?category=${encodeURIComponent(category)}">Browse in the arcade</a></p><ul class="grid">${group.map(game=>`<li class="card"><h2><a href="../../${game.id}/">${escape(game.name)}</a></h2><p>${escape(game.tagline)}</p></li>`).join('')}</ul>`,
  })
}
await page({
  path: '/discover/',
  title: 'Free Browser Puzzle & Arcade Games | Little Joy Arcade',
  description: 'Find free browser games at Little Joy Arcade: puzzle, logic, sorting, physics and more. Read how to play and jump into a game.',
  body: `<p class="eyebrow">The game catalogue</p><h1>Free browser games</h1>
  <p class="lede">Browse puzzle, logic and arcade games. Find something you like and play without installing anything. No Arcade-imposed ad breaks. Browse ${games.length.toLocaleString('en-US')} games.</p>
  <p>${categoryLinks}</p>
  <p><a class="button" href="./start-here/">Not sure where to start? Try our hand-picked games.</a></p>
  <ul class="grid">${games.map((game) => `<li class="card">
    <h2><a href="./${game.id}/">${escape(game.name)}</a></h2><p>${escape(game.tagline)}</p>
    <p class="tags">${game.categories.map(escape).join(' · ')}</p>
  </li>`).join('')}</ul>`,
})

for (const game of games) {
  const description = `Play ${game.name} free in your browser. ${game.tagline}`.trim()
  await page({
    path: `/discover/${game.id}/`,
    title: `Play ${game.name} Free | Little Joy Arcade`,
    description,
    image: picks.some(([slug]) => slug === game.id) ? `/showcase/${game.id}.jpg` : '/showcase/arcade-social.jpg',
    body: `${breadcrumb('../', 'Browse games')}<p class="tags">${game.categories.map(escape).join(' · ')}</p>
    <h1>${escape(game.name)}</h1><p class="lede">${escape(game.tagline)}</p>
    <p><a class="button" href="../../?catalog=${revision}#/play/${game.id}">Play ${escape(game.name)}</a></p>
    ${game.description ? `<p>${escape(game.description)}</p>` : ''}
    ${game.howToPlay.length ? `<h2>How to play</h2><ol>${game.howToPlay.map((tip) => `<li>${escape(tip)}</li>`).join('')}</ol>` : ''}
    ${game.highlights.length ? `<h2>What’s inside</h2><ul>${game.highlights.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}
    <p><a href="../">Back to all browser games</a></p>`,
  })
}

await output('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${origin}/</loc></url>
${entries.map(({ url, lastmod }) => `  <url><loc>${escape(url)}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`)
console.log(`Built ${games.length} game discovery pages, devlog, and sitemap`)
