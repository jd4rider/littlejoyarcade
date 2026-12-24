import { describe, test, expect } from 'vitest'
import {model as orchard} from '../public/games/orchard-islands/game.mjs'
import {model as ink} from '../public/games/ink-paths/game.mjs'
import {model as moon} from '../public/games/moon-numbers/game.mjs'
import {model as lighthouse} from '../public/games/lighthouse-lines/game.mjs'
import {model as tangle} from '../public/games/tangle-loom/game.mjs'
import {model as coral} from '../public/games/coral-camps/game.mjs'
import {model as towers} from '../public/games/tiny-towers/game.mjs'
import {model as frost} from '../public/games/frost-fences/game.mjs'
import {model as mirror} from '../public/games/mirror-mosaic/game.mjs'
import {model as clock} from '../public/games/clockwork-tiles/game.mjs'
const models=[orchard,ink,moon,lighthouse,tangle,coral,towers,frost,mirror,clock]
for(const model of models)describe(model.name,()=>{
 for(const l of model.levels)test('real solution for '+l.name,()=>{
  let s=model.init(l);expect(model.isWin(s,l)).toBe(false)
  for(const a of model.solutionMoves(l)){const n=model.apply(JSON.parse(JSON.stringify(s)),a,l);if(n)s=n}
  expect(model.isWin(s,l)).toBe(true)
 })
})
test('ink rejects an already used line and a disconnected joint',()=>{
 const l=ink.levels[0];let s=ink.init(l);s=ink.apply(s,0,l);s=ink.apply(s,1,l);expect(ink.apply({...s},0,l)).toBeUndefined()
 expect(ink.apply({...s},1,l)).toBeUndefined()
})
test('moon sums reject repeated digits even when numbers match sum',()=>{
 const l=moon.levels[0],s=moon.init(l);s.v[4]=4;s.v[5]=3;s.v[7]=5;s.v[8]=3;expect(moon.isWin(s,l)).toBe(false)
})
test('lighthouse walls cannot be occupied',()=>{
 const l=lighthouse.levels[0];expect(lighthouse.apply(lighthouse.init(l),l.walls[0],l)).toBeUndefined()
})
test('clockwork tile cannot jump across the board',()=>{
 const l=clock.levels[0],s=clock.init(l);const blank=s.indexOf(0);const far=s.findIndex((v,i)=>v&&Math.abs(Math.floor(i/l.n)-Math.floor(blank/l.n))+Math.abs(i%l.n-blank%l.n)>1)
 expect(clock.apply(s,far,l)).toBeUndefined()
})
test('frost loops need one connected path',()=>{
 const l=frost.levels[0];expect(frost.isWin(l.edges.map(()=>1),l)).toBe(false)
})
test('coral tents cannot touch or occupy palm trees',()=>{
 for(const l of coral.levels){
  expect(coral.apply(coral.init(l),l.trees[0],l)).toBeUndefined()
  expect(coral.isWin(Array(l.n*l.n).fill(1),l)).toBe(false)
 }
})
test('orchard seeds cannot be changed and an all-water lake is forbidden',()=>{
 for(const l of orchard.levels){expect(orchard.apply(orchard.init(l),Number(Object.keys(l.clues)[0]),l)).toBeUndefined();expect(orchard.isWin(l.target.map((_,i)=>l.clues[i]?2:1),l)).toBe(false)}
})
test('orchard island clues uniquely determine each fixed board',()=>{
 for(const l of orchard.levels){
  const seed=orchard.init(l).map(x=>x||1),open=seed.flatMap((_,i)=>l.clues[i]?[]:[i])
  const extra=Object.values(l.clues).reduce((a,b)=>a+b,0)-Object.keys(l.clues).length
  let count=0
  function search(at,left){
   if(count>1)return
   if(!left){if(orchard.isWin(seed,l))count++;return}
   for(let j=at;j<=open.length-left;j++){seed[open[j]]=2;search(j+1,left-1);seed[open[j]]=1}
  }
  search(0,extra)
  expect(count).toBe(1)
 }
})
