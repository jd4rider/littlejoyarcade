import {describe,it,expect} from 'vitest'
import * as e from '../public/games/petal-parade/engine.js'
import {LEVELS} from '../public/games/petal-parade/levels.js'
describe('Petal Parade',()=>{
 it('only moves free-end contiguous groups to matching or empty strands that have room',()=>{
 const b=[[0,1,1],[1],[],[2,2,2]];expect(e.legal(b,0,1,3)).toBe(true);expect(e.legal(b,0,3,3)).toBe(false);expect(e.legal(b,0,0,3)).toBe(false)
 const r=e.move(b,0,1,3);expect(r.board).toEqual([[0],[],[],[]]);expect(r.collected).toEqual([1,2]);expect(b[0]).toEqual([0,1,1])
 expect(e.legal([[0,1,1],[1,1]],0,1,3)).toBe(false)
 })
 it('moves the exact top-to-bottom tail without rearranging it',()=>{
 const b=[[0,1,2],[1],[],[2]]
 expect(e.move(b,0,2,3,0).board).toEqual([[],[1],[0,1,2],[2]])
 expect(e.move(b,0,1,3,1)).toMatchObject({board:[[0],[1,1,2],[],[2]],count:2})
 expect(e.move(b,0,3,3,1)).toBeNull()
 expect(e.move(b,0,1,3,0)).toBeNull()
 expect(e.move(b,0,2,3,3)).toBeNull()
 })
 it('all sixteen fixed boards have exact flower counts and a valid complete solution',()=>{
 for(const l of LEVELS){
 const totals=new Map();for(const c of l.board.flat())totals.set(c,(totals.get(c)||0)+1)
 expect([...totals.values()].every(v=>v===l.cap)).toBe(true);expect(l.board.some(a=>e.full(a,l.cap))).toBe(false)
 let b=e.copy(l.board),col=[];const path=e.solve(b,l.cap);expect(path).toBeTruthy()
 for(const [i,j] of path){const m=e.move(b,i,j,l.cap);expect(m).toBeTruthy();b=m.board;col.push(...m.collected)}
 expect(b.every(a=>a.length===0)).toBe(true);expect(new Set(col).size).toBe(totals.size)
 }
 })
 it('first garden is deliberately easy',()=>expect(e.solve(LEVELS[0].board,3).length).toBe(3))
 it('collects complete matching strands and leaves the strand available for reuse',()=>{const r=e.move([[1,1],[1],[]],1,0,3);expect(r.collected).toEqual([1]);expect(r.board).toEqual([[],[],[]])})
 it('persists progression, safely clamps invalid levels and works without storage',()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};e.saveProgress(s,{unlocked:99,selected:2,best:{1:3}});expect(e.readProgress(s,16)).toEqual({unlocked:16,selected:2,best:{1:3}});expect(e.readProgress({getItem(){throw Error()}},16).unlocked).toBe(1)})
})
