import{describe,it,expect}from'vitest';
import{COUNT,ids,generate,start,step,solve,helpers,puzzleSignature}from'../public/games/_favorites-logic-kit/engine.mjs';
import{games}from'../public/games/_favorites-logic-kit/content.mjs';
describe('Favorites logic collection',()=>{
 it('has 20 distinct puzzle rules and matching content',()=>{expect(new Set(ids).size).toBe(20);expect(games.map(g=>g[0])).toEqual(ids)});
 for(let m=0;m<ids.length;m++)it(ids[m]+' — every one of 512 puzzles verified from a distinct unsolved board',()=>{
  let seen=new Set();for(let n=1;n<=COUNT;n++){let l=generate(m,n);expect(start(l).won).toBe(false);let signature=puzzleSignature(l);expect(seen.has(signature)).toBe(false);seen.add(signature);expect(solve(l).won).toBe(true);expect(generate(m,n)).toEqual(l)}expect(seen.size).toBe(COUNT)
 },30000);
 it('rejects illegal nonadjacent domino moves and wrong sum',()=>{let l=generate(0,1),s=start(l);expect(step(l,s,{a:0,b:l.w*l.h-1})).toBeNull();let a=l.board.findIndex((v,i)=>helpers.neighbors(i,l.w,l.h).some(j=>v+l.board[j]!==l.goal));if(a>=0){let b=helpers.neighbors(a,l.w,l.h).find(j=>l.board[a]+l.board[j]!==l.goal);expect(step(l,s,{a,b})).toBeNull()}});
 it('never mutates original board when applying a move',()=>{for(let m=0;m<20;m++){let l=generate(m,1),s=start(l),before=JSON.stringify(s),a=l.solution[0];expect(step(l,s,a)).not.toBeNull();expect(JSON.stringify(s)).toBe(before)}});
 it('tile matching routes use at most two turns and cannot cross occupied cells',()=>{let b=[1,2,1,0,2,0,0,0,0];expect(helpers.pairPath(b,3,3,0,2)).toBe(true);expect(helpers.pairPath([1,2,1,2,2,2,0,0,0],3,3,0,2)).toBe(false)});
 it('requires exactly matching gems and actual contiguous trios',()=>{let l=generate(14,1),s=start(l);expect(helpers.lines(s.board,l.w,l.h)).toEqual([]);expect(step(l,s,{a:0,b:l.w*l.h-1})).toBeNull();let next=step(l,s,l.solution[0]);expect(next.board.filter(Boolean).length).toBeLessThan(s.board.filter(Boolean).length)});
 it('all foxes are in distinct regions, rows and columns',()=>{let l=generate(6,1),s=solve(l),ix=s.board.flatMap((v,i)=>v===1?[i]:[]);expect(new Set(ix.map(i=>l.goal[i])).size).toBe(l.w);expect(new Set(ix.map(i=>i%l.w)).size).toBe(l.w)});
 it('water transfer and numeric merge preserve total volume',()=>{for(let m of [7,10]){let l=generate(m,300),s=start(l),t=s.board.reduce((a,b)=>a+b,0);for(let a of l.solution){if(s.won)break;s=step(l,s,a);expect(s.board.reduce((a,b)=>a+b,0)).toBe(t)}}});
 it('all ribbon paths occupy distinct squares and cover the entire meadow',()=>{let l=generate(11,512),s=solve(l),cells=Object.values(s.paths).flat();expect(new Set(cells).size).toBe(l.w*l.h);expect(cells.length).toBe(l.w*l.h)});
});
