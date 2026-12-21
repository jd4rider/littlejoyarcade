import {describe,it,expect} from 'vitest'
import {fresh,move,choose,pits} from '../public/games/moss-and-marbles/engine.mjs'
describe('Moss & Marbles',()=>{
 it('protects the board and awards another move when the last marble lands in store',()=>{
  const a=fresh(),b=move(a,2)
  expect(a.board[2]).toBe(4)
  expect(b.board[6]).toBe(1)
  expect(b.turn).toBe(0)
  expect(move(a,12)).toBe(a)
 })
 it('captures opposite stones and skips the other store',()=>{
  const a={...fresh(),board:[1,0,2,4,4,4,0,4,4,4,4,3,4,0]}
  const b=move(a,0)
  expect(b.board[6]).toBe(4)
  expect(b.board[11]).toBe(0)
  const c={...a,board:[17,...a.board.slice(1)]}
  expect(move(c,0).board[13]).toBe(0)
 })
 it('finishes an entire valid match and preserves all 48 marbles',()=>{
  let state=fresh()
  for(let j=0;j<400&&!state.done;j++){
   const pit=choose(state,2)
   expect(pits(state.turn)).toContain(pit)
   state=move(state,pit)
   expect(state.board.reduce((x,y)=>x+y,0)).toBe(48)
  }
  expect(state.done).toBe(true)
  expect(state.board[6]+state.board[13]).toBe(48)
 })
})
