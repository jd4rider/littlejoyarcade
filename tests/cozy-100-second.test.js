import {describe,it,expect} from 'vitest'
import m0 from '../public/games/seed-swap/model.mjs'
import m1 from '../public/games/market-morning/model.mjs'
import m2 from '../public/games/clay-cottage/model.mjs'
import m3 from '../public/games/folded-post/model.mjs'
import m4 from '../public/games/fin-friends/model.mjs'
import m5 from '../public/games/window-wish/model.mjs'
import m6 from '../public/games/birdhouse-bench/model.mjs'
import m7 from '../public/games/candle-cove/model.mjs'
import m8 from '../public/games/rainbarrel-garden/model.mjs'
import m9 from '../public/games/field-note-friends/model.mjs'
const models=[m0,m1,m2,m3,m4,m5,m6,m7,m8,m9]
const state=(m,l=0)=>({...m.create(l),level:l,score:0,moves:0,done:false,message:m.intro})
describe('Cozy collection: second',()=>{
 for(const m of models){
  it(m.name+' renders and has a complete winning path for every level',()=>{
   for(let l=0;l<m.levels;l++){
    const s=state(m,l)
    expect(m.render(s).length).toBeGreaterThan(50)
    for(const a of m.solution(l)){
     if(s.done)break
     const old=JSON.stringify(s);m.step(s,a);if(JSON.stringify(s)!==old)s.moves++
     expect(m.render(s).length).toBeGreaterThan(50)
    }
    expect(s.done).toBe(true);expect(s.score).toBeGreaterThan(0)
   }
  })
 }

 it('rejects an incorrect genetic crossing',()=>{const s=state(m0);m0.step(s,'p0');m0.step(s,'p1');m0.step(s,'cross');expect(s.done).toBe(false)})
 it('rejects a below-target market, excessive clay, and incorrect fold',()=>{const m=state(m1);m1.step(m,'open');expect(m.done).toBe(false);const c=state(m2);m2.step(c,'widen');m2.step(c,'fire');expect(c.done).toBe(false);const p=state(m3);m3.step(p,'L');m3.step(p,'check');expect(p.done).toBe(false);m3.step(p,'undo');expect(p.paper).toEqual(m3.create(0).paper)})
 it('rejects unassigned fish and unavailable irrigation water',()=>{const s=state(m4);m4.step(s,'check');expect(s.done).toBe(false);const r=state(m8);r.barrel=0;r.open[0]=true;m8.step(r,'water');expect(r.watered[0]).toBe(0)})
 it('requires structural supports and cooling before more wax',()=>{const s=state(m6);m6.step(s,'part3');expect(s.built).toEqual([]);const c=state(m7);m7.step(c,'pour');m7.step(c,'pour');expect(c.layers.length).toBe(1)})
 it('does not advance on a wrong bird answer',()=>{const s=state(m9);m9.step(s,'bird1');expect(s.index).toBe(0);expect(s.mistakes).toBe(1)})
})
