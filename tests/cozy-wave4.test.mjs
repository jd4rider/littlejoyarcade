import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave4/models.mjs'
describe('Cozy wave 4 simulation mechanics',()=>{
 for(const m of games) for(let l=0;l<m.levels;l++){
  it(m.id+' completes round '+(l+1)+' using available controls',()=>{
   const s={...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro}
   for(const a of m.route(l)){
    const dom=m.render(s);
    expect(s.done).toBe(false)
    const re=new RegExp('data-act="'+a.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')+'"[^>]*>')
    const tag=dom.match(re)?.[0]
    expect(tag).toBeTruthy()
    expect(tag).not.toContain('disabled')
    m.step(s,a)
    expect(()=>JSON.stringify(s)).not.toThrow()
   }
   expect(s.done).toBe(true);expect(s.won).toBe(true)
  })
 }
 it('laundry shrink, kiln rapid cool and yarn snap fail with recoverable retries',()=>{
   let s=byId['dandelion-laundry'].create(0);expect(byId['dandelion-laundry'].step(s,'warm')).toBe('blocked');expect(s.done).toBe(true)
   s=byId['celadon-kiln'].create(0);for(const a of ['heat2','heat2','cool2'])byId['celadon-kiln'].step(s,a);expect(s.won).toBe(false);expect(s.done).toBe(true)
   s=byId['wool-and-whorl'].create(0);for(let i=0;i<3;i++)byId['wool-and-whorl'].step(s,'draft');expect(s.done).toBe(true);expect(s.won).toBe(false)
 })
 it('failed or premature proof is not a win',()=>{
   let s=byId['silverleaf-darkroom'].create(0);byId['silverleaf-darkroom'].step(s,'proof');expect(s.paper).toBe(2);expect(s.won).not.toBe(true)
   s=byId['rosehip-pantry'].create(0);expect(byId['rosehip-pantry'].step(s,'seal')).toBe('blocked');expect(s.seal.every(v=>!v)).toBe(true)
 })
 it('unique titles have distinct IDs and routes',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
