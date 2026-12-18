import { describe, expect, it } from 'vitest'
import { BOARD, CAPACITY, STOP_COUNT, createRun, dailySeed, step } from '../public/games/firefly-ferry/engine.js'

function drive(run, seconds, lift = false) {
  const results = []
  for (let i = 0; i < Math.round(seconds * 120); i++) {
    results.push(...step(run, 1 / 120, typeof lift === 'function' ? lift(run) : lift))
    if (run.done) break
  }
  return results
}

describe('Firefly Ferry', () => {
  it('uses a stable UTC daily route, varies seeds, and places exactly eight ordered docks', () => {
    const date = new Date('2026-12-18T01:00:00Z')
    expect(dailySeed(date)).toBe('2026-12-18')
    const today = createRun(dailySeed(date))
    expect(today).toEqual(createRun('2026-12-18'))
    expect(today).not.toEqual(createRun('2026-12-19'))
    const docks = today.objects.filter(({ kind }) => kind === 'dock')
    expect(docks.map(({ index }) => index)).toEqual(Array.from({ length: STOP_COUNT }, (_, i) => i + 1))
    expect(docks.every((dock, i) => i === 0 || dock.x > docks[i - 1].x + 250)).toBe(true)
  })

  it('lifts while held and glides down without crossing the river bounds', () => {
    const run = createRun('movement')
    drive(run, 3, true)
    expect(run.y).toBe(BOARD.top)
    drive(run, 3, false)
    expect(run.y).toBe(BOARD.bottom)
  })

  it('gives even a passive beginner a first pickup and delivery, then finishes the route', () => {
    const run = createRun('beginner')
    const events = drive(run, 55)
    expect(events.some(({ kind }) => kind === 'fly')).toBe(true)
    expect(events.some(({ kind }) => kind === 'dock')).toBe(true)
    expect(run.score).toBeGreaterThan(0)
    expect(run.done).toBe(true)
    expect(events.filter(({ kind }) => kind === 'finish')).toHaveLength(1)
    expect(step(run, .01, false)).toEqual([])
  })

  it('rewards a full boat and a streak, leaves passengers aboard on a miss, and cannot double score', () => {
    const run = createRun('streak')
    const [a, b, c] = run.objects.filter(({ kind }) => kind === 'dock')
    run.distance = a.x - BOARD.boatX
    run.y = BOARD.bottom
    run.cargo = CAPACITY
    expect(step(run, .01, false)).toContainEqual({ kind: 'dock', batch: CAPACITY, streak: 1 })
    expect(run.score).toBe(75)
    expect(run.cargo).toBe(0)
    expect(step(run, .01, false).some(({ kind }) => kind === 'dock')).toBe(false)

    run.distance = b.x - BOARD.boatX
    run.cargo = 1
    expect(step(run, .01, false)).toContainEqual({ kind: 'dock', batch: 1, streak: 2 })
    expect(run.score).toBe(90)
    run.distance = c.x - BOARD.boatX + 43
    run.cargo = 2
    run.y = BOARD.top
    expect(step(run, .01, false)).toContainEqual({ kind: 'miss', carrying: 2 })
    expect(run.score).toBe(90)
    expect(run.streak).toBe(0)
    expect(run.cargo).toBe(2)
  })

  it('does not load past capacity and a bramble costs only one passenger', () => {
    const run = createRun('brambles')
    const fly = run.objects[0]
    run.distance = fly.x - BOARD.boatX
    run.y = fly.y
    run.cargo = CAPACITY
    expect(step(run, .01, false)).toEqual([])
    expect(run.cargo).toBe(CAPACITY)

    const bramble = run.objects.find(({ kind }) => kind === 'bramble')
    run.distance = bramble.x - BOARD.boatX
    run.y = bramble.y
    expect(step(run, .01, true)).toContainEqual({ kind: 'bump' })
    expect(run.cargo).toBe(CAPACITY - 1)
    expect(step(run, .01, true).some(({ kind }) => kind === 'bump')).toBe(false)
    expect(run.cargo).toBe(CAPACITY - 1)
  })

  it('lets an active pilot deliver to multiple docks on different routes', () => {
    for (const seed of ['sample-a', 'sample-b', '2026-12-17']) {
      const run = createRun(seed)
      drive(run, 54, (now) => {
        const remaining = now.objects.filter((item) => !item.resolved && item.x >= now.distance + BOARD.boatX - 20)
        const delivery = remaining.find((item) => item.kind === 'dock')
        const lure = remaining.find((item) => item.kind === 'fly' && item.x < (delivery?.x ?? Infinity))
        const destination = lure && now.cargo < CAPACITY ? lure.y : 369
        return now.y > destination + 4
      })
      expect(run.stops).toBeGreaterThanOrEqual(3)
      expect(run.score).toBeGreaterThan(45)
    }
  })
})
