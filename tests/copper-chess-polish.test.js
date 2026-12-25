import { describe,it,expect } from 'vitest'
import * as chess from '../public/games/copper-chess/engine.mjs'
describe('Copper Chess difficulty and piece identity',()=>{
 it('distinguishes white and black pawns even before vector rendering',()=>{
  let v=chess.view(chess.initial()).cells;
  expect(v[8]).toMatchObject({text:'♟',piece:1,side:'black',label:'a7 Black pawn'})
  expect(v[48]).toMatchObject({text:'♙',piece:1,side:'white',label:'a2 White pawn'})
  expect(v.filter(c=>c.side==='white')).toHaveLength(16)
  expect(v.filter(c=>c.side==='black')).toHaveLength(16)
 });
 it('all four levels offer only legal moves and novice varies its opening',()=>{
  let state=chess.initial(),seen=new Set();
  for(let i=0;i<20;i++){
   let seq=[0,i/20],a=chess.ai(state,'novice',()=>seq.shift());
   expect(chess.apply(state,a)).toBeTruthy();seen.add(a.from+':'+a.to)
  }
  expect(seen.size).toBe(20)
  for(const d of chess.difficulties)expect(chess.apply(state,chess.ai(state,d,()=>.9))).toBeTruthy()
 });
 it('skilled and expert consider a reply, declining a tempting poisoned rook',()=>{
  let s=chess.initial();s.b=Array(64).fill(0);s.b[56]=6;s.b[7]=-6;s.b[35]=5;s.b[27]=-4;s.b[18]=-1;s.castles.fill(false);
  expect(chess.ai(s,'casual')).toMatchObject({from:35,to:27})
  for(const d of ['skilled','expert'])expect(chess.ai(s,d)).not.toMatchObject({from:35,to:27})
 });
 it('all deliberate levels identify an immediate mate',()=>{
  let s=chess.initial();for(const [from,to]of [[53,45],[12,28],[54,38]])s=chess.apply(s,{from,to})
  for(const d of ['casual','skilled','expert'])expect(chess.apply(s,chess.ai(s,d))).toMatchObject({end:true,winner:2,reason:'Checkmate'})
 });
 it('expert preserves legal moves after a mixed opening and handles a finished match',()=>{
  let s=chess.initial();for(let i=0;i<12&&!s.end;i++){const a=chess.ai(s,i%2?'expert':'novice',()=>.42);expect(chess.actions(s)).toContainEqual(a);s=chess.apply(s,a)}
  s.end=true;expect(chess.ai(s,'expert')).toBeUndefined()
 });
});
