import {describe,expect,it} from 'vitest'
import {makeBoard,solved,solution,tilt,transform} from '../public/games/pocket-post/engine.js'
import {campaign,dailyBoard} from '../public/games/pocket-post/levels.js'

describe('Pocket Post',()=>{
 it('sends both parcels in one tilt and preserves the previous snapshot for undo',()=>{
  const level=campaign[1], start=[...level.start]
  const result=tilt(level,level.start,'right')
  expect(result.delivered).toEqual([0,1])
  expect(solved(result.state)).toBe(true)
  expect(level.start).toEqual(start)
 })
 it('moves the leading parcel first and stops a parcel at a wrong postbox',()=>{
  const b=makeBoard(['ABb.a','.....','.....','.....','.....'])
  expect(tilt(b,b.start,'right').state).toEqual([1,-1])
  expect(tilt(b,[1,-1],'right').state).toBeDefined()
  expect(tilt(b,[1,-1],'right').delivered).toEqual([])
  expect(tilt(b,[1,-1],'right').state).toEqual([1,-1])
 })
 it('does not count blocked tilts and can detect a dead-end',()=>{
  const b=makeBoard(['.A#a.','#####','.....','.....','.....'])
  expect(tilt(b,b.start,'right').state).toBe(b.start)
  expect(solution(b)).toBeNull()
 })
 it('verifies every published par on the campaign',()=>{
  for(const b of campaign){
   const route=solution(b)
   expect(route?.length).toBe(b.par)
   expect(solved(route.reduce((state,dir)=>tilt(b,state,dir).state,b.start))).toBe(true)
  }
 })
 it('preserves solutions under board rotations and mirrors',()=>{
  const rows=['....c','b.a..','.C#..','...#.','.BA##']
  for(let turn=0;turn<4;turn++)for(const flip of [true,false])
   expect(solution(makeBoard(transform(rows,turn,flip)))?.length).toBe(9)
 })
 it('produces a common UTC daily tray and advances at UTC midnight',()=>{
  const a=dailyBoard(new Date('2026-12-18T01:00:00Z'))
  const b=dailyBoard(new Date('2026-12-18T12:00:00Z'))
  const c=dailyBoard(new Date('2026-12-19T00:00:00Z'))
  expect(a).toEqual(b);expect(c.key).not.toBe(a.key)
  expect(solution(a)?.length).toBe(a.par)
  expect(solution(c)?.length).toBe(c.par)
 })
})
