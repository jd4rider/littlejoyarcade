import {describe,it,expect} from 'vitest'
import {models} from '../public/games/cozy-wave3-kit/models.mjs'
describe('cozy and strategy wave three',()=>{
 it('has 33 unique complete mechanics',()=>expect(Object.keys(models)).toHaveLength(33))
 for(const m of Object.values(models))it(m.name+' wins every advertised round using legal gameplay',()=>{
  expect(m.levels).toBeGreaterThan(0)
  for(let n=0;n<m.levels;n++){
   const s={...m.create(n),level:n,done:false,won:false}
   expect(m.solution(n)?.length).toBeGreaterThan(0)
   for(const a of m.solution(n)){
    const rendered=m.render(s)
    const button=rendered.match(new RegExp('<button data-act="'+a.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'"[^>]*>'))
    expect(button,m.name+' round '+n+' action '+a).toBeTruthy()
    expect(button[0],m.name+' round '+n+' action '+a).not.toContain('disabled')
    m.step(s,a)
    if(s.done)break
   }
   expect(s.won,m.name+' round '+n).toBe(true)
  }
 })
})
describe('invalid moves and losses',()=>{
 it('rejects a non-adjacent Golf card',()=>{let m=models['willow-golf-cards'],s=m.create(0),old=JSON.stringify(s);m.step(s,'take:2');expect(JSON.stringify(s)).toBe(old)})
 it('overbaking a loaf loses rather than serving it',()=>{let m=models['hearth-bakery'],s=m.create(0);for(const a of ['load:0','tick','tick','tick'])m.step(s,a);expect(s.done).toBe(true);expect(s.won).toBe(false)})
 it('rejects a circuit allocation beyond its capacity',()=>{let m=models['glasshouse-scheduler'],s=m.create(0);for(const a of ['sel:0','day:0','sel:1','day:0','sel:2','day:0'])m.step(s,a);expect(s.assign).toEqual([0,0,-1,-1,-1,-1])})
 it('rejects a nonmatching domino placement',()=>{let m=models['misty-tile-line'],s=m.create(0);m.step(s,'pick:4');m.step(s,'left');expect(s.used).toHaveLength(0)})
 it('rejects a room that cannot hold a party',()=>{let m=models['riverside-inn'],s=m.create(1);m.step(s,'room:0');expect(s.used).toHaveLength(0)})
 it('does not allow the library to lend unavailable titles',()=>{let m=models['lantern-library'],s=m.create(0);m.step(s,'lend:S');m.step(s,'lend:M');m.step(s,'lend:S');expect(s.i).toBe(2)})
 it('ends when a pond falls outside its safe range',()=>{let m=models['marsh-reserve'],s=m.create(0);m.step(s,'gate:1');m.step(s,'week');expect(s.done).toBe(true);expect(s.won).toBe(false)})
})
