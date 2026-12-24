import {describe,it,expect} from 'vitest'
import {deal,dailySeed,group,isFree,layouts,masks,rules} from '../public/games/jade-mahjong/engine.mjs'
function verify(kind,d){
 const board=d.tiles.slice(),mask=masks[kind]
 for(const [a,b] of d.plan){
  if(!isFree(mask,board,a)||!isFree(mask,board,b)||group(board[a])!==group(board[b]))throw Error('Deal is not solvable')
  board[a]=board[b]=-1
 }
 expect(board.every(v=>v<0)).toBe(true)
}
describe('Jade Mahjong',()=>{
 it('ships a five-layer 144-tile Turtle and a 48-tile Pocket board',()=>{
  expect(layouts.classic.length).toBe(144);expect(Math.max(...layouts.classic.map(p=>p.z))).toBe(4)
  expect(layouts.pocket.length).toBe(48)
  const d=deal('classic',99)
  for(let i=0;i<42;i++)expect(d.tiles.filter(x=>x===i).length).toBe(i<34?4:1)
  expect(group(34)).toBe(group(37));expect(group(38)).toBe(group(41));expect(group(34)).not.toBe(group(38))
 })
 it('blocks overlapping lower tiles and tiles with both sides occupied',()=>{
  const m=rules([{x:1,y:0,z:0},{x:0,y:0,z:0},{x:2,y:0,z:0},{x:1.5,y:.5,z:1}])
  expect(isFree(m,[0,0,0,0],0)).toBe(false);expect(isFree(m,[0,-1,0,0],0)).toBe(false)
  expect(isFree(m,[0,0,0,-1],0)).toBe(false);expect(isFree(m,[0,-1,0,-1],0)).toBe(true)
 })
 it('starts solvable across 200 deals and uses UTC for the daily seed',()=>{
  for(const kind of ['classic','pocket'])for(let i=0;i<100;i++)verify(kind,deal(kind,i))
  expect(dailySeed(new Date('2026-12-21T23:59:00Z'))).toBe(20261221)
  expect(deal('classic',123)).toEqual(deal('classic',123))
 })
 it('shuffles only remaining tiles and preserves their exact inventory',()=>{
  const d=deal('classic',42)
  for(const [a,b] of d.plan.slice(0,20))d.tiles[a]=d.tiles[b]=-1
  const s=deal('classic',120,d.tiles)
  expect(s.tiles.slice().sort((a,b)=>a-b)).toEqual(d.tiles.slice().sort((a,b)=>a-b))
  expect(s.tiles.flatMap((t,i)=>t<0?[i]:[])).toEqual(d.tiles.flatMap((t,i)=>t<0?[i]:[]))
  verify('classic',s)
 })
})

import {SETTINGS_KEY,readPreferences,storePreferences,particlesAllowed} from '../public/games/jade-mahjong/preferences.mjs'
describe('Jade Mahjong table preferences',()=>{
 const makeStorage=()=>{const entries=new Map();return {getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)}}
 it('defaults to effects on and treats OS reduced motion as an immediate override',()=>{
  const prefs=readPreferences(makeStorage());expect(prefs).toEqual({particles:true,sound:true})
  expect(particlesAllowed(prefs,false)).toBe(true);expect(particlesAllowed(prefs,true)).toBe(false)
  expect(particlesAllowed({particles:false,sound:true},false)).toBe(false)
 })
 it('persists both preferences separately without touching saved progress',()=>{
  const storage=makeStorage();storage.setItem('lja:jade-mahjong:v1','saved table')
  storePreferences(storage,{particles:false,sound:false})
  expect(readPreferences(storage)).toEqual({particles:false,sound:false})
  expect(storage.getItem('lja:jade-mahjong:v1')).toBe('saved table')
  expect(storage.getItem(SETTINGS_KEY)).toContain('"particles":false')
 })
 it('handles malformed or blocked storage',()=>{
  const storage=makeStorage();storage.setItem(SETTINGS_KEY,'bad')
  expect(readPreferences(storage)).toEqual({particles:true,sound:true})
  expect(readPreferences({getItem(){throw Error('denied')}})).toEqual({particles:true,sound:true})
  expect(()=>storePreferences({setItem(){throw Error('denied')}},{particles:false,sound:true})).not.toThrow()
 })
})

import {readFileSync} from 'node:fs'
import {sounds} from '../public/games/jade-mahjong/sound-assets.mjs'
it('ships four valid local WAV effects rather than remote or generated audio',()=>{
 expect(Object.keys(sounds).sort()).toEqual(['blocked','complete','match','select'])
 for(const path of Object.values(sounds)){
  expect(path.startsWith('./sounds/')).toBe(true)
  const file=new URL(path,'file:///unused/').pathname.split('/').at(-1)
  const bytes=readFileSync(new URL('../public/games/jade-mahjong/sounds/'+file,import.meta.url))
  expect(bytes.toString('ascii',0,4)).toBe('RIFF')
  expect(bytes.toString('ascii',8,12)).toBe('WAVE')
  expect(bytes.readUInt16LE(20)).toBe(1) // PCM
  expect(bytes.readUInt32LE(24)).toBe(22050)
  expect(bytes.length).toBeGreaterThan(44)
  expect(bytes.length).toBeLessThan(22050*2*3+44)
 }
})
