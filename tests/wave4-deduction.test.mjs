import {describe,it,expect} from 'vitest'
import {models} from '../public/games/_wave4-deduction/models.mjs'
describe('wave4 deduction puzzles',()=>{
 it('has seventeen distinct titles and 68 rule-verified boards',()=>{
  expect(models).toHaveLength(17);expect(new Set(models.map(m=>m.id)).size).toBe(17);expect(models.reduce((n,m)=>n+m.levels.length,0)).toBe(68)
 })
 for(const m of models)for(const l of m.levels)it(m.name+' — '+l.name+' has a playable solution',()=>{
  let s=m.init(l);expect(m.win(s,l)).toBe(false)
  for(let a of m.solution(l)){let old=JSON.stringify(s);s=m.apply(structuredClone(s),a,l);expect(s).toBeDefined();expect(JSON.stringify(s)).not.toBe(old);if(m.win(s,l))break}
  expect(m.win(s,l)).toBe(true);expect(m.draw(s,l)).toContain('tile')
 })
})
describe('persisted states',()=>{
 for(const m of models)it(m.name+' validates starting and finished saves, rejects corruption',()=>{
  const l=m.levels[0];let s=m.init(l);expect(m.validate(s,l)).toBe(true);expect(m.validate({bogus:true},l)).toBe(false);expect(m.validate([],l)).toBe(false)
  for(let a of m.solution(l)){s=m.apply(structuredClone(s),a,l);expect(m.validate(s,l)).toBe(true)}
  expect(m.win(s,l)).toBe(true)
 })
})
describe('invalid moves and deceptive boards',()=>{
 for(const m of models)it(m.name+' rejects off-board input and a uniform board',()=>{
  const l=m.levels[0],s=m.init(l)
  expect(m.apply(structuredClone(s),-1,l)).toBeUndefined()
  expect(m.apply(structuredClone(s),999,l)).toBeUndefined()
  if(Array.isArray(s))expect(m.win(s.map(()=>1),l)).toBe(false)
  else expect(m.win({selected:null,rays:[]},l)).toBe(false)
 })
})
