import {describe,it,expect} from 'vitest';
import {GAMES} from '../public/games/_wave6-brain-kit/content.mjs';
import {init,move,judge,solution,addition,remaining,totalDuration,climb,gate,stats,posIndex,inputRows} from '../public/games/_wave6-brain-kit/engine.mjs';
describe('Education puzzle suite',()=>{
 it('has 16 distinct titles and mechanics',()=>{expect(GAMES.length).toBe(16);expect(new Set(GAMES.map(g=>g.id)).size).toBe(16);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(16)});
 for(const g of GAMES)for(const [i,r]of g.rounds.entries())it(g.name+' '+(i+1)+' is solvable and not initially solved',()=>{
  const s=solution(r,g.kind);expect(judge(r,g.kind,init(r,g.kind)).ok).toBe(false);expect(judge(r,g.kind,s).ok).toBe(true);
  if(g.kind==='memory')expect(new Set(s.slots).size).toBe(r.icons.length);
  if(g.kind==='carry'){const a=addition(r);expect(Number(s.sum.join(''))).toBe(r.a+r.b);expect(a.carries.every(x=>x===0||x===1)).toBe(true)}
  if(g.kind==='factor')expect(s.factors.reduce((a,b)=>a*b,1)).toBe(r.n);
  if(g.kind==='divide')expect(s.values[0]*r.capacity+s.values[1]).toBe(r.total);
  if(g.kind==='coords')expect(r.points.every(([x,y])=>Math.abs(x)<=(r.size-1)/2&&Math.abs(y)<=(r.size-1)/2)).toBe(true);
  if(g.kind==='hist')expect(r.values.every(v=>r.bins.filter(([lo,hi])=>v>=lo&&v<=hi).length===1)).toBe(true);
  if(g.kind==='contour'){expect(r.routes.every(a=>a[0]===r.routes[0][0]&&a.at(-1)===r.routes[0].at(-1))).toBe(true);expect(r.routes.map(climb).filter(x=>x===climb(r.routes[s.pick[0]])).length).toBe(1)}
 });

 it('function rules are uniquely identified by displayed examples',()=>{
  const calc=(rule,x)=>({'x + 4':x+4,'2x + 3':2*x+3,'3x + 2':3*x+2,'3x':3*x,'2x + 2':2*x+2,'x + 2':x+2,'4x + 2':4*x+2,'2x':2*x,'x²':x*x,'x + 0':x,'2x − 2':2*x-2,'x − 2':x-2,'11 − x':11-x,'x + 9':x+9,'2x + 8':2*x+8}[rule]);
  for(const r of GAMES.find(g=>g.kind==='function').rounds){const fits=r.rules.map((q,i)=>r.examples.every(([x,y])=>calc(q,x)===y)?i:-1).filter(i=>i>=0);expect(fits).toEqual([r.answer[0]]);expect(calc(r.rules[r.answer[0]],r.input)).toBe(r.answer[1])}
 });
 it('time signatures and equal-width histogram intervals are accurate',()=>{
  for(const r of GAMES.find(g=>g.kind==='measure').rounds){const [a,b]=r.signature.split('/').map(Number);expect(r.units).toBe(a*8/b)}
  for(const r of GAMES.find(g=>g.kind==='hist').rounds){expect(new Set(r.bins.map(([a,b])=>b-a)).size).toBe(1);expect(r.bins.slice(1).every(([a,b],i)=>a===r.bins[i][1]+1)).toBe(true)}
 });
 it('displayed subscripts match atom count data',()=>{
  const digits='₀₁₂₃₄₅₆₇₈₉';for(const r of GAMES.find(g=>g.kind==='atoms').rounds){let found={};for(const m of r.formula.matchAll(/([A-Z][a-z]?)([₀-₉]*)/g)){found[m[1]]=m[2]?Number([...m[2]].map(c=>digits.indexOf(c)).join('')):1}expect(found).toEqual(r.atoms)}
 });
 it('rejects non-divisors and undo restores factors',()=>{let r={n:36},s=init(r,'factor');expect(move(r,'factor',s,{type:'factor',i:5})).toBe(s);s=move(r,'factor',s,{type:'factor',i:2});expect(remaining(r,s)).toBe(18);expect(remaining(r,move(r,'factor',s,{type:'undo'}))).toBe(36)});
 it('checks standard Boolean gate tables',()=>{expect(inputRows.map(([a,b])=>gate('xor',a,b))).toEqual([0,1,1,0]);expect(inputRows.map(([a,b])=>gate('nand',a,b))).toEqual([1,1,1,0]);expect(inputRows.map(([a,b])=>gate('andnot',a,b))).toEqual([0,0,1,0])});
 it('addition carries are right-to-left and handle leading overflow',()=>{expect(addition({a:47,b:38}).carries).toEqual([0,1]);expect(addition({a:698,b:304}).carries).toEqual([1,1,1]);expect(addition({a:698,b:304}).sum).toEqual([1,0,0,2])});
 it('statistic, coordinate and profile calculations are exact',()=>{expect(stats([2,5,6,8,10])).toEqual({mean:6.2,median:6});expect(posIndex([-2,2],5)).toBe(0);expect(posIndex([2,-2],5)).toBe(24);expect(climb([3,1,4,2,5])).toBe(6)});
});
