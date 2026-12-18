export const WORLD = { width: 360, height: 460, kiteX: 90, ceiling: 50, floor: 417 }
export const KITE_RADIUS = 10
export const GATE_WIDTH = 45
const GRAVITY = 700
const FLAP = -264

function rng(seed) {
  let state = 0
  for (const ch of String(seed)) state = (Math.imul(state, 31) + ch.charCodeAt(0)) | 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0
    return (state >>> 0) / 4294967296
  }
}
const clamp = (n, low, high) => Math.max(low, Math.min(high, n))
export const speedAt = (score) => 122 + Math.min(score * 3.1, 62)

export function routeGate(number, previous, random) {
  const gap = number <= 3 ? 172 - (number - 1) * 7 : Math.max(114, 157 - (number - 3) * 2.5)
  const maxShift = number <= 3 ? 32 : 55
  const center = number === 1
    ? 229
    : clamp(previous.center + (random() * 2 - 1) * maxShift, WORLD.ceiling + gap / 2 + 25, WORLD.floor - gap / 2 - 25)
  return {
    number, x: previous ? previous.x + Math.max(178, 211 - number * 1.2) : 313, center, gap, scored: false,
  }
}
export function createFlight(seed) {
  const random = rng(seed)
  const gates = []
  for (let i = 1; i <= 4; i++) gates.push(routeGate(i, gates.at(-1), random))
  return { y: 235, vy: 0, distance: 0, elapsed: 0, score: 0, done: false, reason: null, gates, random }
}
export function flap(flight) {
  if (flight.done) return false
  flight.vy = FLAP
  return true
}
export function step(flight, seconds) {
  if (flight.done || seconds <= 0) return []
  const dt = Math.min(seconds, 1 / 40)
  flight.elapsed += dt
  flight.vy = Math.min(420, flight.vy + GRAVITY * dt)
  flight.y += flight.vy * dt
  flight.distance += speedAt(flight.score) * dt

  const crash = (reason) => {
    flight.done = true
    flight.reason = reason
    return [{ kind: 'crash', reason }]
  }
  if (flight.y - KITE_RADIUS < WORLD.ceiling) return crash('roof')
  if (flight.y + KITE_RADIUS > WORLD.floor) return crash('street')

  const events = []
  for (const gate of flight.gates) {
    const x = gate.x - flight.distance
    if (x < WORLD.kiteX + KITE_RADIUS && x + GATE_WIDTH > WORLD.kiteX - KITE_RADIUS) {
      if (flight.y - KITE_RADIUS < gate.center - gate.gap / 2 || flight.y + KITE_RADIUS > gate.center + gate.gap / 2) {
        return crash('gate')
      }
    }
    if (!gate.scored && x + GATE_WIDTH <= WORLD.kiteX - KITE_RADIUS) {
      gate.scored = true
      flight.score++
      events.push({ kind: 'stamp', score: flight.score })
    }
  }
  while (flight.gates[0].x + GATE_WIDTH < flight.distance - 4) flight.gates.shift()
  while (flight.gates.at(-1).x < flight.distance + WORLD.width + 340) {
    const last = flight.gates.at(-1)
    flight.gates.push(routeGate(last.number + 1, last, flight.random))
  }
  return events
}
