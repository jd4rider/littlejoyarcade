import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave5/models.mjs'
describe('Cozy wave 5 simulation mechanics',()=>{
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
 it('prevents unsafe moves and premature completions',()=>{
 let m=byId['pinecone-pyramid'],s=m.create(0);expect(m.step(s,'top')).toBe('blocked');expect(s.won).not.toBe(true)
 m=byId['foxglove-workshop'];s=m.create(0);expect(m.step(s,'job:1')).toBe('blocked');for(let i=0;i<4;i++)m.step(s,'hour');expect(s.done).toBe(true);expect(s.won).toBe(false)
 m=byId['meadow-easels'];s=m.create(0);m.step(s,'paint:0');expect(m.step(s,'paint:1')).toBe('blocked');expect(s.canvas[1]).toBe(0);expect(m.step(s,'show')).toBe('blocked')
 m=byId['maple-card-ladders'];s=m.create(0);m.step(s,'slot:5');expect(s.done).toBe(true);expect(s.won).toBe(false)
 })
 it('an incorrect seed plan and flower plan cannot win',()=>{
 let m=byId['cedar-seed-archive'],s=m.create(0);m.step(s,'dawn');m.step(s,'dawn');expect(s.done).toBe(true);expect(s.won).toBe(false)
 m=byId['butterfly-stopover'];s=m.create(0);expect(m.step(s,'fly')).toBe('blocked')
 m=byId['aspen-tilewright'];s=m.create(0);expect(m.step(s,'fire')).toBe('blocked')
 })
 it('unique titles have distinct IDs and routes',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
