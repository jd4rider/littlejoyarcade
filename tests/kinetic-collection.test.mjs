import {describe,it,expect} from 'vitest'
import {games,COUNT,trial,grade,levelFor,dailyIndex} from '../public/games/_kinetic-joy-kit/models.mjs'
describe('Kinetic Workshop',()=>{
 it('has 20 distinct IDs and mechanics',()=>{expect(games).toHaveLength(20);expect(new Set(games.map(g=>g.id)).size).toBe(20);expect(new Set(games.map(g=>g.draw)).size).toBe(20)})
 for(const g of games)it(g.name+' has 512 distinct attainable targets and genuine misses',()=>{
  const unique=new Set();let misses=0
  for(let i=0;i<COUNT;i++){
   const l=levelFor(g,i),result=trial(g,l,...l.witness)
   expect(grade(l,result).stars).toBe(3)
   expect(result.paths.every(p=>p.length===81&&p.every(q=>q.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))).toBe(true)
   const key=JSON.stringify(l.targets.map(p=>p.map(x=>Math.round(x*1e5))));expect(unique.has(key)).toBe(false);unique.add(key)
   if(!grade(l,trial(g,l,0,0)).won)misses++
  }
  expect(unique.size).toBe(COUNT);expect(misses).toBeGreaterThan(250)
 })
 it('dates choose stable bounded daily puzzle',()=>{let d=new Date('2026-12-30T19:00:00Z');expect(dailyIndex(d)).toBe(dailyIndex(new Date('2026-12-30T01:00:00Z')));expect(dailyIndex(d)).toBeLessThan(COUNT)})
 it('every multi-body puzzle grades both objects',()=>{for(let g of games){let l=levelFor(g,0),r=trial(g,l,...l.witness);if(r.ends.length<2)continue;let bad={...r,ends:r.ends.map((p,i)=>i===0?p:[p[0]+.2,p[1]])};expect(grade(l,bad).won).toBe(false)}})
})
