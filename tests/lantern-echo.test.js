import {describe,it,expect} from 'vitest'
import {answer,dateSeed,tune,roundLength} from '../public/games/lantern-echo/engine.mjs'
describe('Lantern Echo',()=>{
 it('produces repeatable notes and only uses four lanterns',()=>{
  expect(tune(273)).toEqual(tune(273))
  expect(new Set(tune(273))).toEqual(new Set([0,1,2,3]))
  expect(tune(273,5)).toEqual(tune(273,10).slice(0,5))
  expect(roundLength(1)).toBe(3)
 })
 it('checks notes without changing earlier input and only completes exact matches',()=>{
  const input=[0],sequence=[0,3,0]
  expect(answer(sequence,input,1)).toEqual({ok:false,complete:false,input})
  expect(answer(sequence,input,3)).toMatchObject({complete:false,input:[0,3]})
  expect(answer(sequence,[0,3],0)).toMatchObject({complete:true,input:sequence})
 })
 it('rolls over the shared daily pattern in UTC',()=>{
  const a=dateSeed(new Date('2026-12-21T23:00:00Z'))
  expect(a).toEqual(dateSeed(new Date('2026-12-22T01:00:00+02:00')))
  expect(a.seed).not.toEqual(dateSeed(new Date('2026-12-22T00:00:00Z')).seed)
 })
})
