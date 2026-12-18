import { describe, expect, it } from 'vitest'
import { GATE_WIDTH, KITE_RADIUS, WORLD, createFlight, flap, routeGate, speedAt, step } from '../public/games/kite-mail/engine.js'

describe('Kite Mail', () => {
  it('starts with a centered, generous opening and never rolls an extreme jump', () => {
    const first = routeGate(1, null, () => .99999)
    expect(first).toMatchObject({ x: 313, center: 229, gap: 172 })
    let prior = first
    for (let i = 2; i <= 120; i++) {
      const gate = routeGate(i, prior, () => i % 2 ? 0 : .99999)
      expect(gate.x - prior.x).toBeGreaterThanOrEqual(178 - 1e-9)
      expect(Math.abs(gate.center - prior.center)).toBeLessThanOrEqual(i <= 3 ? 32 : 55)
      expect(gate.gap).toBeGreaterThanOrEqual(114)
      expect(gate.center - gate.gap/2).toBeGreaterThan(WORLD.ceiling + KITE_RADIUS)
      expect(gate.center + gate.gap/2).toBeLessThan(WORLD.floor - KITE_RADIUS)
      prior = gate
    }
    expect(speedAt(0)).toBeLessThan(speedAt(10))
    expect(speedAt(100)).toBe(speedAt(120))
  })

  it('flaps briskly, then coasts downward without any extra input', () => {
    const f = createFlight('tap')
    expect(flap(f)).toBe(true)
    for (let i=0;i<36;i++) step(f,1/120)
    expect(f.y).toBeLessThan(195)
    const peak = f.y
    for (let i=0;i<100;i++) step(f,1/120)
    expect(f.y).toBeGreaterThan(peak + 60)
  })

  it('only stamps after the whole collision box leaves the opening', () => {
    const f=createFlight('stamp'), gate=f.gates[0]
    f.y=gate.center
    f.distance=gate.x + GATE_WIDTH - WORLD.kiteX + KITE_RADIUS - 2
    expect(step(f, .001)).toEqual([])
    expect(step(f, .02)).toEqual([{kind:'stamp',score:1}])
    expect(step(f, .001)).toEqual([])
    expect(f.score).toBe(1)
  })

  it('does not score a gate collision and does not advance or flap after crashing', () => {
    const f=createFlight('crash'), gate=f.gates[0]
    f.y=gate.center-gate.gap/2-1
    f.distance=gate.x-WORLD.kiteX+1
    expect(step(f,.01)).toEqual([{kind:'crash',reason:'gate'}])
    expect(f.score).toBe(0)
    const prior=f.distance
    expect(flap(f)).toBe(false)
    expect(step(f,100)).toEqual([])
    expect(f.distance).toBe(prior)
  })

  it('flags rooftop and upper-border collisions', () => {
    for(const [edge,reason] of [[WORLD.floor-1,'street'],[WORLD.ceiling+1,'roof']]) {
      const f=createFlight(reason); f.y=edge
      expect(step(f,.01)).toEqual([{kind:'crash',reason}])
    }
  })

  it('is flyable for a full minute across independently seeded routes and all districts', () => {
    for(const seed of ['straight','merry','postcard']) {
      const f=createFlight(seed); flap(f)
      for(let i=0;i<7200&&!f.done;i++) {
        const gate=f.gates.find(g=>g.x+GATE_WIDTH-f.distance>WORLD.kiteX-KITE_RADIUS)
        const allowance=gate.number<=6?32:43
        if(f.vy>=0&&f.y+f.vy*.12>gate.center+allowance)flap(f)
        step(f,1/120)
      }
      expect(f.done).toBe(false)
      expect(f.elapsed).toBeCloseTo(60)
      expect(f.score).toBeGreaterThan(48)
      expect(f.gates.length).toBeLessThan(8)
    }
  })
})
