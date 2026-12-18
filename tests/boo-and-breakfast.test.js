import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it } from 'vitest'

const module = { exports: {} }
const source = readFileSync(new URL('../public/games/boo-and-breakfast/game.js', import.meta.url), 'utf8')
runInNewContext(source, { module }, { timeout: 1000 })
const { trace, levels } = module.exports

describe('Boo & Breakfast route rules', () => {
  it('has a warm route to the correct guest in every room', () => {
    const solutions = [[1, -1, -1], [4, 9, -1], [3, 8, -1], [2, 12, 1], [1, 1, 1]]
    expect(levels).toHaveLength(solutions.length)
    for (const [i, [lane, elbow, side]] of solutions.entries()) {
      const room = levels[i]
      const trip = trace(room, lane, elbow, side)
      expect(trip.result).toBe('guest')
      expect(trip.path.at(-1)).toBe(room.ghost)
      expect(trip.path.length).toBeLessThanOrEqual(room.heat)
    }
  })

  it('passes through ghost walls but stops before solid furniture', () => {
    expect(levels[0].walls).toContain(16)
    expect(trace(levels[0], 1, -1, -1).path).toContain(16)
    expect(trace(levels[0], 0, -1, -1)).toEqual({ path: [], result: 'block' })
  })

  it('can reach a guest after the warm route limit has run out', () => {
    const room = levels[3]
    const trip = trace(room, 1, 11, 1)
    expect(trip.result).toBe('guest')
    expect(trip.path.length).toBeGreaterThan(room.heat)
  })
})
