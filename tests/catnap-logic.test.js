import {describe,expect,it} from 'vitest'
import {CAT,CROSS,analyze,contiguous,solve} from '../public/games/catnap-logic/engine.mjs'
import {campaign,daily} from '../public/games/catnap-logic/levels.mjs'
const marked=(b,cats)=>b.regions.map((_,i)=>cats.includes(i)?CAT:0)
describe('Catnap Logic',()=>{
 it('includes twenty unique, connected games from 4×4 up to 10×10',()=>{
  expect(campaign).toHaveLength(20)
  expect(campaign[0].n).toBe(4)
  expect(campaign.filter(b=>b.n===10)).toHaveLength(4)
  expect(new Set(campaign.map(b=>b.regions.join(''))).size).toBe(20)
  for(const b of campaign){
   expect(contiguous(b)).toBe(true)
   const answers=solve(b)
   expect(answers).toHaveLength(1)
   expect(analyze(b,marked(b,answers[0]))).toMatchObject({won:true,count:b.n})
  }
 })
 it('flags all conflicting cats sharing a row, column, or room, and diagonal touch',()=>{
  const b={n:4,regions:[0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3]}
  expect(analyze(b,marked(b,[0,3])).conflicts).toEqual(new Set([0,3]))
  expect(analyze(b,marked(b,[0,12])).conflicts).toEqual(new Set([0,12]))
  expect(analyze(b,marked(b,[0,5])).conflicts).toEqual(new Set([0,5]))
  const oneRoom={n:4,regions:[0,1,1,1,0,0,2,2,3,0,2,2,3,3,3,2]}
  expect(analyze(oneRoom,marked(oneRoom,[0,9])).conflicts).toEqual(new Set([0,9]))
 })
 it('does not count cross marks as cats',()=>{
  const b=campaign[0], answer=solve(b)[0]
  const m=b.regions.map((_,i)=>answer.includes(i)?CAT:CROSS)
  expect(analyze(b,m).won).toBe(true)
  m[answer[0]]=CROSS
  expect(analyze(b,m).won).toBe(false)
 })
 it('daily rotations and flips preserve uniqueness and follow UTC dates',()=>{
  for(let i=0;i<100;i++){
   const d=daily(new Date(Date.UTC(2026,11,i)))
   expect(solve(d)).toHaveLength(1)
   expect(contiguous(d)).toBe(true)
  }
  expect(daily(new Date('2026-12-20T23:00Z'))).toEqual(daily(new Date('2026-12-21T01:00+02:00')))
 })
})
