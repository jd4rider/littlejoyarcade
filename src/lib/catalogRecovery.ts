// Public discovery records and the portal are built from the same catalogue.
// An older app (cached HTML or a long-lived tab) can be missing a new game.
export function missingGameId(pathname: string): string | null {
  return /^\/(?:play|game)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/.exec(pathname)?.[1] ?? null
}

export function recoveryUrl(href: string, id: string, manifest: unknown): string | null {
  if (typeof manifest !== 'object' || !manifest) return null
  const { revision, ids } = manifest as { revision?: unknown; ids?: unknown }
  if (typeof revision !== 'string' || !/^[a-f0-9]{16}$/.test(revision) || !Array.isArray(ids) || !ids.includes(id)) return null
  const url = new URL(href)
  // One automatic reload per missing game/revision, even with storage blocked.
  const marker = id + ':' + revision
  if (url.searchParams.get('lja-retry') === marker) return null
  url.searchParams.set('catalog', revision)
  url.searchParams.set('lja-retry', marker)
  return url.href
}

export function manualRefreshUrl(href: string, now = Date.now()): string {
  const url = new URL(href)
  url.searchParams.delete('lja-retry')
  url.searchParams.set('catalog', String(now))
  return url.href
}
