import { describe, expect, it } from 'vitest'
import { DESIGNS, STAGES, NODES, STEP, WATER, TIRE, cost, placement, createTrial, tick } from '../public/games/creek-crossing/engine.js'

function blueprint(level) {
  const members=level.initial.map(m=>({...m}))
  for(const item of level.hint) {
    const result=placement(members,item.a,item.b,item.material,level.budget)
    expect(result.member).toEqual(item)
    members.push(result.member)
  }
  return members
}
function drive(level,members) {
  const trial=createTrial(level,members)
  for(let i=0;i<Math.ceil(18/STEP)&&!trial.result;i++)tick(trial)
  expect(trial.result).not.toBeNull()
  return trial
}

describe('Creek Crossing', ()=>{
  it('passes every legal player-buildable blueprint under its own budget',()=>{
    for(const level of STAGES){
      const members=blueprint(level)
      expect(cost(members)).toBeLessThanOrEqual(level.budget)
      const trial=drive(level,members)
      expect(trial.result).toBe('pass')
      expect(trial.cart.x).toBeGreaterThan(370)
      expect(trial.breaks).toBe(0)
      expect(trial.cart.ground).toBe(true)
      expect(trial.members.some(m=>m.peak>.45)).toBe(true)
    }
  })

  it('sags and physically breaks an unbraced but continuous chain',()=>{
    const trial=drive(STAGES[1],DESIGNS.starter.filter(m=>m.material==='road'))
    expect(trial.result).toBe('fail')
    expect(trial.breaks).toBeGreaterThan(0)
    expect(trial.members.some(m=>m.broken&&m.peak>1)).toBe(true)
    expect(trial.cart.y+TIRE).toBeGreaterThan(WATER)
  })

  it('falls through the missing starter road even with stable support beams',()=>{
    const trial=drive(STAGES[0],STAGES[0].initial)
    expect(trial.result).toBe('fail')
    expect(trial.breaks).toBe(0)
    expect(trial.cart.x).toBeGreaterThan(187)
    expect(trial.cart.x).toBeLessThan(227)
  })

  it('handles the heavy cart differently from light carts on exactly the same topology',()=>{
    const light=drive(STAGES[0],DESIGNS.starter)
    const heavy=drive(STAGES[2],DESIGNS.starter)
    expect(light.result).toBe('pass')
    expect(heavy.result).toBe('fail')
    expect(heavy.breaks).toBeGreaterThan(0)
  })

  it('replays precisely without editing original pieces or moving bank anchors',()=>{
    const placed=blueprint(STAGES[1]), fresh=structuredClone(placed)
    const reverse=[...placed].reverse().map(m=>({...m,a:m.b,b:m.a}))
    const a=drive(STAGES[1],placed),b=drive(STAGES[1],reverse)
    expect(a.cart).toEqual(b.cart)
    expect(a.members.map(m=>m.peak)).toEqual(b.members.map(m=>m.peak))
    expect(placed).toEqual(fresh)
    const banks=a.points.filter(n=>n.fixed)
    expect(banks.every(n=>n.x===NODES[n.id].x&&n.y===NODES[n.id].y)).toBe(true)
  })

  it('accepts a different bracing layout instead of matching a blueprint',()=>{
    const flip=id=>(5-Math.floor(id/4))*4+id%4
    const mirror=DESIGNS.starter.map(m=>({...m,a:flip(m.a),b:flip(m.b)}))
    expect(mirror.some(m=>!DESIGNS.starter.some(p=>p.material===m.material&&(p.a===m.a&&p.b===m.b||p.a===m.b&&p.b===m.a)))).toBe(true)
    const legal=[]
    for(const m of mirror)legal.push(placement(legal,m.a,m.b,m.material,STAGES[1].budget).member)
    expect(drive(STAGES[1],legal).result).toBe('pass')
  })

  it('validates adjacency, budget, duplicate pieces and material names',()=>{
    const level=STAGES[0], parts=blueprint(level)
    expect(placement(parts,9,13,'road',level.budget)).toHaveProperty('existing')
    expect(placement(parts,13,9,'road',level.budget)).toHaveProperty('existing')
    expect(placement(parts,1,21,'road',level.budget)).toHaveProperty('error')
    expect(placement(parts,1,21,'beam',level.budget)).toHaveProperty('error')
    expect(placement([],1,4,'road',1)).toHaveProperty('error')
    expect(placement([],1,4,'constructor',100)).toHaveProperty('error')
  })
})
