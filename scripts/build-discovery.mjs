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

async function page({ path, title, description, body, schema, type = 'website', lastmod }) {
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
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="${relative}favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${relative}discovery.css">
  ${schema ? `<script type="application/ld+json">${json(schema)}</script>` : ''}
</head>
<body>
  <a class="skip" href="#content">Skip to content</a>
  <header class="masthead"><nav aria-label="Main">
    <a class="brand" href="${relative}">Little Joy Arcade</a>
    <a href="${relative}discover/">Browse games</a>
    <a href="${relative}blog/">Devlog</a>
  </nav></header>
  <main id="content">${body}</main>
  <footer>Little Joy Arcade · Small games, big smiles.</footer>
  ${metricsScript(relative)}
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

const article = {
  path: '/blog/keeping-the-arcade-ready-to-play/',
  title: 'Keeping Little Joy Arcade ready to play',
  description: 'How Little Joy Arcade fixed a bug in its nightly game-link check, and what we’re building next for our free browser arcade.',
  date: '2026-12-17',
}
const articleBody = await readFile(new URL('../content/devlog/keeping-the-arcade-ready-to-play.html', import.meta.url), 'utf8')
const breadcrumb = (href, title) => `<p class="eyebrow"><a href="${href}">${title}</a></p>`

await page({
  path: '/blog/',
  title: 'Devlog | Little Joy Arcade',
  description: 'Updates from Little Joy Arcade on browser games, the work behind the scenes, and what we’re building next.',
  body: `<p class="eyebrow">Behind the games</p><h1>Little Joy Arcade devlog</h1>
  <p class="lede">What we’re building, what we’ve fixed, and what we’re learning along the way.</p>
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

await page({
  path: '/discover/',
  title: 'Free Browser Puzzle & Arcade Games | Little Joy Arcade',
  description: 'Find free browser games at Little Joy Arcade: puzzle, logic, sorting, physics and more. Read how to play and jump into a game.',
  body: `<p class="eyebrow">The game catalogue</p><h1>Free browser games</h1>
  <p class="lede">Browse handcrafted puzzle, logic and arcade games. Find something you like and play without installing anything.</p>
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
