import {describe,it,expect} from 'vitest';import{GAMES}from '../public/games/_wave10-word-kit/content.mjs';import{init,move,judge,solution,rotate,ruleAnswer,movePoint,fiveNumber,readyPaths,reduceAt,evalTree,windowValid}from '../public/games/_wave10-word-kit/engine.mjs';
describe('Final wave creative practical puzzles',()=>{
 it('contains 16 distinct mechanics and 127 original rounds',()=>{expect(GAMES.length).toBe(16);expect(new Set(GAMES.map(g=>g.id)).size).toBe(16);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(16);expect(GAMES.reduce((n,g)=>n+g.rounds.length,0)).toBe(127)});
 for(const g of GAMES)for(const [i,r]of g.rounds.entries())it(g.name+' '+(i+1)+' is solvable and not initially solved',()=>{
  const s=solution(r,g.kind);expect(judge(r,g.kind,init(r,g.kind)).ok).toBe(false);expect(judge(r,g.kind,s).ok).toBe(true);
  if(g.kind==='rotation'){expect(rotate(rotate(rotate(rotate(r.pattern))))).toEqual(r.pattern.slice().sort((a,b)=>a-b));expect(s.pick.length).toBe(r.pattern.length)}
  if(g.kind==='rules'){let x=init(r,g.kind);for(const c of r.cards){expect(c.left[0]).not.toBe(c.right[0]);expect(c.left[1]).not.toBe(c.right[1]);x=move(r,g.kind,x,{type:'side',i:ruleAnswer(c)})}expect(judge(r,g.kind,x).ok).toBe(true)}
  if(g.kind==='spanish'){let p=r.start;for(const v of r.commands){p=movePoint(p,v);expect(p).toBeGreaterThanOrEqual(0);expect(p).toBeLessThan(25)}expect(p).toBe(s.point)}
  if(g.kind==='haiku')expect(s.slots.map((x,j)=>r.groups[j][x].count)).toEqual([5,7,5]);
  if(g.kind==='pie'){expect(r.parts.reduce((n,[a,b])=>n+a/b,0)).toBeCloseTo(1);expect(r.answer.reduce((a,b)=>a+b,0)).toBe(r.total);expect(r.answer.every(Number.isInteger)).toBe(true)}
  if(g.kind==='box'){expect(fiveNumber(r.values)).toEqual(s.fields.map(Number));expect(r.values.length%2).toBe(1);expect(r.values.every((v,i)=>i===0||v>=r.values[i-1])).toBe(true)}
  if(g.kind==='operations'){let e=r.expr;while(typeof e!=='number')e=reduceAt(e,readyPaths(e)[0]);expect(e).toBe(evalTree(r.expr))}
  if(g.kind==='notation'){expect(r.coeffs[s.slots[0]]*10**(s.slots[1]-6)).toBeCloseTo(Number(r.text),9);expect(r.coeffs[s.slots[0]]).toBeGreaterThanOrEqual(1);expect(r.coeffs[s.slots[0]]).toBeLessThan(10)}
  if(g.kind==='window')expect(windowValid(r,s.value)).toBe(true);
  if(g.kind==='forms')expect(new Set(s.slots).size).toBe(r.fields.length)
 });
 it('quarter-turn mapping is clockwise, not a reflection',()=>{expect(rotate([0])).toEqual([2]);expect(rotate([2])).toEqual([8]);expect(rotate([8])).toEqual([6]);expect(rotate([6])).toEqual([0])});
 it('expression tree blocks a compound parent until its children are reduced',()=>{const r={expr:['×',['+',2,3],4]},s=init(r,'operations');expect(readyPaths(s.expr)).toEqual(['L']);expect(move(r,'operations',s,{type:'op',value:'root'})).toBe(s);let n=move(r,'operations',s,{type:'op',value:'L'});expect(n.expr).toEqual(['×',5,4]);n=move(r,'operations',n,{type:'op',value:'root'});expect(n.expr).toBe(20)});
 it('median-of-halves and negative interval bounds are exact',()=>{expect(fiveNumber([1,3,4,6,8,9,12])).toEqual([1,3,6,9,12]);for(const r of GAMES.find(g=>g.kind==='interval').rounds){const corners=r.a.flatMap(a=>r.b.map(b=>r.op==='+'?a+b:a-b));expect(r.answer).toEqual([Math.min(...corners),Math.max(...corners)])}});
 it('fictional meeting must fit every half-hour slot, not only starting time',()=>{let r={cal:[[[0,2]],[[0,2]],[[0,1]]],duration:2};expect(windowValid(r,0)).toBe(false);r.cal[2]=[[0,2]];expect(windowValid(r,0)).toBe(true)});
});
