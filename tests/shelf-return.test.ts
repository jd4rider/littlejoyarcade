import { describe, expect, it } from 'vitest'
import { isShelfPath, normalizeShelfPosition, readShelfOrigin, readShelfState, restoredShelfY, shelfOrigin } from '../src/lib/shelfReturn'

describe('game shelf return', () => {
  it('preserves the complete filtered and expanded shelf address', () => {
    const path = '/games?category=Puzzle&sort=alphabetical&q=flower&favorites=1&shown=252'
    const origin = shelfOrigin(path, 'abc')!
    expect(origin).toEqual({ path, key: 'abc' })
    expect(readShelfState({ shelf: origin })).toEqual(origin)
    expect(readShelfState({ restoreShelf: origin }, 'restoreShelf')).toEqual(origin)
  })

  it('rejects unrelated routes and unsafe return paths', () => {
    for (const path of ['/game/foo', '/play/foo', 'https://elsewhere.test/games', '//elsewhere.test/games', '/games-other', '/games?shown=36#/play/foo', null]) {
      expect(isShelfPath(path)).toBe(false)
    }
    expect(readShelfOrigin({ path: '/games', key: '' })).toBeNull()
    expect(readShelfState({ shelf: { path: 'https://example.test', key: 'x', index: 3 } })).toBeNull()
  })

  it('keeps separate visits to identical shelves distinct', () => {
    const path = '/games?shown=108'
    expect(shelfOrigin(path, 'first')).not.toEqual(shelfOrigin(path, 'second'))
    expect(readShelfState({ restoreShelf: shelfOrigin(path, 'first') }, 'restoreShelf')).toEqual({ path, key: 'first' })
  })

  it('does not restore a different shelf query or invalid scroll values', () => {
    const path = '/games?shown=108'
    expect(normalizeShelfPosition({ path, y: 8921 }, path)).toEqual({ path, y: 8921 })
    expect(normalizeShelfPosition({ path, y: 8921 }, '/games?shown=36')).toBeNull()
    for (const y of [-1, NaN, Infinity, '5']) expect(normalizeShelfPosition({ path, y }, path)).toBeNull()
    expect(normalizeShelfPosition({ path, y: 10, anchor: { id: 'invalid"selector', top: 4 } }, path)).toEqual({ path, y: 10 })
  })

  it('holds the clicked card in the same viewport position across layout changes', () => {
    const snapshot = { path: '/games?shown=108', y: 12000, anchor: { id: 'sandglass-symphony', top: 100 } }
    expect(restoredShelfY(snapshot, 0, 12100)).toBe(12000)
    expect(restoredShelfY(snapshot, 300, 797)).toBe(997)
    expect(restoredShelfY(snapshot, 0, null)).toBe(12000)
    expect(restoredShelfY(snapshot, 0, 50)).toBe(0)
  })
})
