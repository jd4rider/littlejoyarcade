import { describe, expect, it } from 'vitest'
import { createDrive, dimensions, DURATION, getBump, place, ROUTES, STEP, tick } from '../public/games/moon-movers/engine.js'

function load(seq){
  const cargo=[]
  for(const args of seq){
    const p=place(cargo,...args)
    expect(p.item).toBeDefined()
    cargo.push(p.item)
  }
  return cargo
}
const example=()=>load([['couch',0],['fridge',4,true],['plant',1]])
function run(cargo,straps,route){
  const d=createDrive(cargo,straps,route)
  for(let i=0;i<Math.ceil((DURATION+1)/STEP)&&!d.done;i++)tick(d)
  expect(d.done).toBe(true)
  return d
}

describe('Moon Movers',()=>{
  it('rotates real cargo dimensions, checks bed edges, and drops to a stack instead of overlapping',()=>{
    const [couch,fridge,plant]=example()
    expect(dimensions('fridge')).toEqual({w:1,h:2})
    expect(dimensions('fridge',true)).toEqual({w:2,h:1})
    expect(dimensions('constructor')).toBeNull()
    expect(fridge.x+fridge.w).toBe(6)
    expect(plant.y+plant.h).toBe(couch.y)
    expect(place([], 'couch', 5)).toHaveProperty('error')
    const tall=load([['fridge',2]])
    expect(place(tall,'couch',2,true)).toHaveProperty('error')
  })

  it('has physically different lunar bumps for the three routes',()=>{
    expect(getBump(ROUTES[0],0)).toEqual({depth:0,vertical:0,side:0,crest:0})
    expect(getBump(ROUTES[0],2.2).depth).toBeGreaterThan(.2)
    expect(getBump(ROUTES[2],1.5).vertical).not.toBe(0)
    expect(getBump(ROUTES[0],1.5).vertical).toBe(0)
  })

  it('delivers all three with two properly placed straps on every route',()=>{
    for(let route=0;route<3;route++){
      const d=run(example(),[1,4],route)
      expect(d.delivered).toBe(3)
      expect(d.straps[0].attached.map(b=>b.id)).toEqual(['couch','plant'])
      expect(d.straps.every(s=>s.peak>0&&!s.snapped)).toBe(true)
    }
  })

  it('loses cargo without straps, and moving a strap onto empty bed changes the outcome',()=>{
    for(let route=0;route<3;route++)expect(run(example(),[],route).delivered).toBeLessThan(3)
    const rough=run(example(),[1,3],2)
    expect(rough.delivered).toBe(2)
    expect(rough.events).toContainEqual(expect.objectContaining({kind:'lost',id:'fridge'}))
    expect(rough.straps[1].attached).toHaveLength(0)
  })

  it('can snap an overloaded strap from measured force rather than a fixed route trigger',()=>{
    const tall=load([['couch',0],['fridge',0,true],['plant',0]])
    const d=run(tall,[0],2)
    expect(d.straps[0].snapped).toBe(true)
    expect(d.straps[0].peak).toBeGreaterThan(1)
    expect(d.events).toContainEqual(expect.objectContaining({kind:'snap',col:0}))
  })

  it('is deterministic for retries and never mutates the editor cargo',()=>{
    const cargo=example(), before=structuredClone(cargo)
    const a=run(cargo,[],2), b=run(cargo,[],2)
    expect(a.events).toEqual(b.events)
    expect(a.cargo.map(m=>[m.x,m.y,m.lost])).toEqual(b.cargo.map(m=>[m.x,m.y,m.lost]))
    expect(cargo).toEqual(before)
  })
})
