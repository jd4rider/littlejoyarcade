import {describe,expect,it} from 'vitest'
import * as s from '../public/games/shadow-stamp/engine.js'
import * as r from '../public/games/rain-relay/engine.js'
describe('Shadow Stamp',()=>{
 it('generates twelve distinct unsolved stencils with unique solutions',()=>{
  const all=new Set()
  for(let i=0;i<s.COUNT;i++){
   const m=s.make(i), needed=s.mask(m.target)
   expect(s.mask(s.cast(m.turns))).not.toBe(needed)
   const options=Array.from({length:4**m.count},(_,x)=>Array.from({length:m.count},(_,k)=>Math.floor(x/4**k)%4))
   expect(options.filter(turns=>s.mask(s.cast(turns))===needed)).toHaveLength(1)
   all.add(needed)
  }
  expect(all.size).toBe(s.COUNT)
 })
 it('hints solve every exhibit and reports the turn count without mutating the stencil',()=>{
  for(let i=0;i<s.COUNT;i++){
   const m=s.make(i),before=[...m.target], turns=s.hint(m).cost
   for(let n=0;n<turns;n++)s.stamp(m,s.hint(m).artifact)
   expect(m.solved).toBe(true);expect(m.moves).toBe(turns);expect(m.target).toEqual(before)
  }
 })
 it('undos the last turn and ignores unavailable artifact actions',()=>{
  const m=s.make(0)
  expect(s.stamp(m,2)).toBe(false)
  s.stamp(m,0);expect(m.moves).toBe(1)
  expect(s.undo(m)).toBe(true);expect(m.turns).toEqual([0,0]);expect(s.undo(m)).toBe(false)
 })
})
describe('Rain Relay',()=>{
 it('advances successfully for exact on-beat catches on every generated chart',()=>{
  for(let i=0;i<3;i++){
   const m=r.create(i)
   while(!m.result){
    for(const n of m.notes)if(!n.hail&&!n.done&&Math.abs(n.t-m.time)<.01)r.tap(m,n.lane)
    r.tick(m)
   }
   expect(m.result).toBe('pass');expect(m.caught).toBe(m.total);expect(m.bestCombo).toBe(m.total)
  }
 })
 it('penalizes hitting hail and reduces chains for empty taps',()=>{
  const m=r.create(0),n=m.notes.find(x=>x.hail)
  m.score=40;m.combo=4;m.time=n.t
  r.tap(m,n.lane);expect(m.event.kind).toBe('hail');expect(m.score).toBe(25);expect(m.combo).toBe(0)
  r.tap(m,n.lane);expect(m.event.kind).toBe('early');expect(m.mistaps).toBe(1)
 })
 it('fails a dry run and offers a wider practice timing window',()=>{
  const m=r.create(0);while(!m.result)r.tick(m)
  expect(m.result).toBe('fail')
  const p=r.create(0,true),n=p.notes[0];p.time=n.t-.21
  expect(r.tap(p,n.lane)).toBe(true)
  while(!p.result)r.tick(p)
  expect(p.result).toBe('practice')
 })
})
