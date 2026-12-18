import {describe,it,expect} from 'vitest'
import {campaign,daily,counters,partners,solve,complete} from '../public/games/glow-quilt/engine.mjs'
describe('Glow Quilt',()=>{
 it('produces complete mirror, fold, half-turn, diagonal and quarter-turn groups',()=>{
  expect(partners(4,'mirror',0)).toEqual([0,3])
  expect(partners(4,'fold',1)).toEqual([1,13])
  expect(partners(4,'turn',1)).toEqual([1,14])
  expect(partners(4,'diagonal',2)).toEqual([2,8])
  expect(partners(5,'pinwheel',0)).toEqual([0,4,20,24])
  expect(partners(5,'pinwheel',12)).toEqual([12])
 })
 it('makes row and column color clues from actual patches',()=>{
  expect(counters(2,[0,0,1,2])).toEqual([[2,0,0],[0,1,1],[1,1,0],[1,0,1]])
 })
 it('has a unique, valid color solution for every handcrafted design',()=>{
  for(const b of campaign){expect(solve(b)).toEqual([b.goal]);expect(complete(b,b.goal)).toBe(true)}
 })
 it('includes authentic number deductions beyond symmetry matches',()=>{
  for(const b of campaign.slice(1)){
   expect(b.clues.findIndex((v,i)=>v<0&&partners(b.n,b.mode,i).every(j=>b.clues[j]<0))).toBeGreaterThanOrEqual(0)
  }
 })
 it('rejects wrong assignments instead of returning an invalid quilt',()=>{
  const b=campaign[0], a=b.clues.slice()
  a[3]=1
  expect(solve(b,a)).toEqual([])
 })
 it('offers uniquely solvable UTC dailies across layout and palette cycles',()=>{
  for(let i=0;i<64;i++){
   const b=daily(new Date(Date.UTC(2026,11,i)))
   expect(solve(b)).toEqual([b.goal])
  }
  expect(daily(new Date('2026-12-18T04:00+02:00'))).toEqual(daily(new Date('2026-12-18T02:00Z')))
 })
})
