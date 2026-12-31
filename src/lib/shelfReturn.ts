// A shelf visit is a particular browser-history entry, not a global "last
// games page". This keeps independent searches, filters and tabs independent.
export interface ShelfOrigin {
  path: string
  key: string
}

export interface ShelfPosition {
  path: string
  y: number
  anchor?: { id: string; top: number }
}

const STORAGE_KEY = 'lja:shelf-positions:v1'
const MAX_ENTRIES = 32
const memory = new Map<string, ShelfPosition>()
const validGameId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function isShelfPath(path: unknown): path is string {
  return typeof path === 'string' && (path === '/games' || (path.startsWith('/games?') && !path.includes('#')))
}

export function shelfOrigin(path: string, key: string): ShelfOrigin | null {
  if (!isShelfPath(path) || !key || key.length > 100) return null
  return { path, key }
}

export function readShelfOrigin(value: unknown): ShelfOrigin | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Partial<ShelfOrigin>
  if (typeof v.path !== 'string' || typeof v.key !== 'string') return null
  return shelfOrigin(v.path, v.key)
}

export function readShelfState(state: unknown, field: 'shelf' | 'restoreShelf' = 'shelf'): ShelfOrigin | null {
  if (!state || typeof state !== 'object') return null
  return readShelfOrigin((state as Record<string, unknown>)[field])
}

export function normalizeShelfPosition(value: unknown, path: string): ShelfPosition | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Partial<ShelfPosition>
  if (v.path !== path || !isShelfPath(v.path) || typeof v.y !== 'number' || !Number.isFinite(v.y) || v.y < 0) return null
  const anchor = v.anchor
  return {
    path,
    y: v.y,
    ...(anchor && typeof anchor.id === 'string' && validGameId.test(anchor.id) &&
      typeof anchor.top === 'number' && Number.isFinite(anchor.top)
      ? { anchor: { id: anchor.id, top: anchor.top } } : {}),
  }
}

function readStored(): Array<[string, ShelfPosition]> {
  try {
    const data: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.slice(-MAX_ENTRIES).flatMap((entry): Array<[string, ShelfPosition]> => {
      if (!Array.isArray(entry) || typeof entry[0] !== 'string' || entry[0].length > 100) return []
      const pos = normalizeShelfPosition(entry[1], entry[1]?.path)
      return pos ? [[entry[0], pos]] : []
    })
  } catch {
    return []
  }
}

export function getShelfPosition(origin: ShelfOrigin): ShelfPosition | null {
  const mem = normalizeShelfPosition(memory.get(origin.key), origin.path)
  if (mem) return mem
  const stored = readStored().find(([key]) => key === origin.key)?.[1]
  return normalizeShelfPosition(stored, origin.path)
}

function remember(origin: ShelfOrigin, position: ShelfPosition) {
  memory.delete(origin.key)
  memory.set(origin.key, position)
  while (memory.size > MAX_ENTRIES) memory.delete(memory.keys().next().value!)
}

export function flushShelfPositions() {
  try {
    const merged = new Map(readStored())
    for (const [key, value] of memory) {
      merged.delete(key)
      merged.set(key, value)
    }
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...merged].slice(-MAX_ENTRIES)))
  } catch {
    // Private browsing, storage limits and disabled storage still work in memory.
  }
}

export function rememberShelfScroll(origin: ShelfOrigin, y: number) {
  if (!Number.isFinite(y) || y < 0) return
  const previous = memory.get(origin.key)
  // Ignore the scroll event for an already captured click at the same position.
  if (previous?.path === origin.path && Math.abs(previous.y - y) < 1) return
  remember(origin, { path: origin.path, y })
}

// The shelf card has a four-pixel hover lift. That visual animation is
// temporary, so never include its transform in the saved layout coordinate.
function cardLayoutTop(card: Element): number {
  const top = card.getBoundingClientRect().top
  try {
    const transform = getComputedStyle(card).transform
    return transform === 'none' ? top : top - new DOMMatrixReadOnly(transform).m42
  } catch {
    return top
  }
}

export function captureShelfClick(origin: ShelfOrigin, card: Element | null) {
  const y = Math.max(0, window.scrollY)
  const id = card?.getAttribute('data-game-card-id')
  remember(origin, {
    path: origin.path, y,
    ...(id && validGameId.test(id) && card ? { anchor: { id, top: cardLayoutTop(card) } } : {}),
  })
  flushShelfPositions()
}

/** Reuse the actual card offset if layout/column count changed. If the item
 * disappeared (e.g. unfavorited), fall back to the old absolute scroll top. */
export function restoredShelfY(position: ShelfPosition, currentY: number, currentAnchorTop: number | null): number {
  const y = position.anchor && currentAnchorTop !== null && Number.isFinite(currentAnchorTop)
    ? currentY + currentAnchorTop - position.anchor.top : position.y
  return Math.max(0, y)
}

export function restoreShelfPosition(position: ShelfPosition) {
  const card = position.anchor
    ? document.querySelector(`[data-game-card-id="${position.anchor.id}"]`)
    : null
  const y = restoredShelfY(position, window.scrollY, card ? cardLayoutTop(card) : null)
  window.scrollTo({ top: y, left: 0, behavior: 'instant' })
}
