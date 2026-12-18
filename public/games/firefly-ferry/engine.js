export const BOARD = { width: 360, height: 470, boatX: 88, top: 105, bottom: 381, dockY: 338 }
export const CAPACITY = 6
export const STOP_COUNT = 8

export function dailySeed(date = new Date()) {
  return date.toISOString().slice(0, 10)
}
function randomFor(seed) {
  let state = 2166136261
  for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let n = Math.imul(state ^ (state >>> 15), state | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
}

export function createRun(seed) {
  const random = randomFor(seed)
  const objects = []
  let start = 0
  for (let stop = 0; stop < STOP_COUNT; stop++) {
    // The first run segment teaches lift on a gentle slope. Later routes
    // alternate between low and high swarms, with clear water before docks.
    const center = stop === 0 ? 363 : 173 + Math.floor(random() * 140)
    const slope = stop === 0 ? -12 : (random() - 0.5) * 27
    const first = stop === 0 ? 272 : start + 142
    const count = stop < 2 ? 4 : 5
    for (let i = 0; i < count; i++) {
      const x = first + i * 35
      const y = center + i * slope + (stop > 0 ? (random() - 0.5) * 15 : 0)
      objects.push({ kind: 'fly', x, y, resolved: false })
    }
    const last = first + (count - 1) * 35
    if (stop > 0 && stop < STOP_COUNT - 1) {
      objects.push({
        kind: 'bramble', x: last + 100 + random() * 29,
        y: center > 254 ? 193 + random() * 32 : 272 + random() * 26,
        resolved: false,
      })
    }
    start = last + 262
    objects.push({ kind: 'dock', x: start, y: 353, index: stop + 1, resolved: false })
  }
  return {
    objects, time: 0, distance: 0, y: 352, vy: 0, cargo: 0, delivered: 0, score: 0,
    stops: 0, streak: 0, guard: 0, done: false, finishAt: start - BOARD.boatX + 132,
  }
}

export function step(run, dt, lift) {
  if (run.done || dt <= 0) return []
  dt = Math.min(dt, 0.045)
  const events = []
  run.time += dt
  run.guard = Math.max(0, run.guard - dt)
  run.vy += ((lift ? -155 : 153) - run.vy) * (1 - Math.exp(-dt * 7))
  run.y += run.vy * dt
  if (run.y <= BOARD.top || run.y >= BOARD.bottom) {
    run.y = Math.max(BOARD.top, Math.min(BOARD.bottom, run.y))
    run.vy = 0
  }
  run.distance += (117 + Math.min(run.time * 1.05, 63)) * dt
  for (const item of run.objects) {
    if (item.resolved) continue
    const dx = item.x - run.distance - BOARD.boatX
    const dy = item.y - run.y
    if (item.kind === 'dock') {
      if (dx <= 39 && dx >= -41 && run.y >= BOARD.dockY && run.cargo) {
        const batch = run.cargo
        run.delivered += batch
        run.streak++
        run.score += batch * 10 + Math.max(0, run.streak - 1) * 5 + (batch === CAPACITY ? 15 : 0)
        run.cargo = 0
        run.stops++
        item.resolved = true
        events.push({ kind: 'dock', batch, streak: run.streak })
      } else if (dx < -41) {
        run.streak = 0
        item.resolved = true
        events.push({ kind: 'miss', carrying: run.cargo })
      }
    } else if (item.kind === 'fly' && Math.abs(dx) < 25 && Math.abs(dy) < 27 && run.cargo < CAPACITY) {
      item.resolved = true
      run.cargo++
      events.push({ kind: 'fly', cargo: run.cargo })
    } else if (item.kind === 'bramble' && Math.abs(dx) < 23 && Math.abs(dy) < 25 && run.guard === 0) {
      item.resolved = true
      run.guard = 0.75
      if (run.cargo > 0) {
        run.cargo--
        events.push({ kind: 'bump' })
      }
    } else if (dx < -45) {
      item.resolved = true
    }
  }
  if (run.distance >= run.finishAt) {
    run.done = true
    events.push({ kind: 'finish' })
  }
  return events
}
