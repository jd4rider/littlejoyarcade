import { describe, test, expect } from 'vitest'
import {model as ink} from '../public/games/ink-paths/game.mjs'
import {model as lighthouse} from '../public/games/lighthouse-lines/game.mjs'
for(const model of [ink,lighthouse])describe(model.name,()=>{
 for(const l of model.levels)test('real solution for '+l.name,()=>{
  let s=model.init(l);expect(model.isWin(s,l)).toBe(false)
  for(const a of model.solutionMoves(l)){const n=model.apply(JSON.parse(JSON.stringify(s)),a,l);if(n)s=n}
  expect(model.isWin(s,l)).toBe(true)
 })
})
