import {describe,it,expect} from 'vitest'
import m0 from '../public/games/teacup-timing/model.mjs'
import m1 from '../public/games/terrarium-tender/model.mjs'
import m2 from '../public/games/pigment-parlor/model.mjs'
import m3 from '../public/games/bun-balance/model.mjs'
import m4 from '../public/games/shelf-story/model.mjs'
import m5 from '../public/games/knit-nook/model.mjs'
const models=[m0,m1,m2,m3,m4,m5]
const state=(m,l=0)=>({...m.create(l),level:l,score:0,moves:0,done:false,message:m.intro})
describe('Cozy collection: first',()=>{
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

 it('rejects a tea served before its requested steep',()=>{const s=state(m0);m0.step(s,'brew0');m0.step(s,'serve');expect(s.served).toEqual([]);expect(s.misses).toBe(1)})
 it('does not grow a fern outside its healthy range',()=>{const s=state(m1);for(let i=0;i<5;i++)m1.step(s,'dry');m1.step(s,'advance');expect(s.growth).toBe(0)})
 it('rejects a wrong pigment or bakery batch',()=>{const s=state(m2);for(let i=0;i<4;i++)m2.step(s,'add0');m2.step(s,'submit');expect(s.done).toBe(false);const b=state(m3);m3.step(b,'bake');expect(b.done).toBe(false)})
 it('permits undoing an incorrect stitch',()=>{const s=state(m5);m5.step(s,'P');expect(s.stitches).toEqual(['P']);m5.step(s,'undo');expect(s.stitches).toEqual([]);expect(s.mistakes).toBe(1)})
})
