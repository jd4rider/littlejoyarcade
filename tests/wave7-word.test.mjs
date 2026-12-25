import {describe,it,expect} from 'vitest';import {GAMES,braille,shapeType} from '../public/games/_wave7-word-kit/content.mjs';import {init,move,judge,solution,addDate,baseValue,tableTotals,weighted,entail,keyQuestion,ceilGuarantee} from '../public/games/_wave7-word-kit/engine.mjs';
describe('Wordplay and reasoning pack',()=>{
 it('has 16 distinct mechanics and 120 authored rounds',()=>{expect(GAMES.length).toBe(16);expect(new Set(GAMES.map(g=>g.id)).size).toBe(16);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(16);expect(GAMES.reduce((n,g)=>n+g.rounds.length,0)).toBe(120)});
 for(const g of GAMES)for(const [i,r]of g.rounds.entries())it(g.name+' '+(i+1)+' is solvable and unsolved initially',()=>{const s=solution(r,g.kind);expect(judge(r,g.kind,init(r,g.kind)).ok).toBe(false);expect(judge(r,g.kind,s).ok).toBe(true);
  if(g.kind==='shapes'){expect(r.options.some(x=>[...x].map(shapeType).join()!==r.profile.join())).toBe(true);expect([...r.options[s.pick]].map(shapeType)).toEqual(r.profile)}
  if(g.kind==='pig'){expect(r.word.search(/[aeiou]/)).toBe(s.split);expect(s.suffix).toBe(s.split?'ay':'way')}
  if(g.kind==='braille')expect(s.dots).toEqual([...r.word].map(x=>braille[x]))
  if(g.kind==='keys'){expect(keyQuestion(s.path)).toBe('Identified: '+r.creature.name);expect(s.path[0]).toBe(Number(r.creature.wings));expect(s.path[1]).toBe(Number(r.creature.tail));expect(s.path[2]).toBe(Number(s.path[0]===s.path[1]?r.creature.crest:r.creature.spots))}
  if(g.kind==='base'){expect(s.values.every(v=>v>=0&&v<r.base)).toBe(true);expect(baseValue(r,s.values)).toBe(r.target)}
  if(g.kind==='checksum')expect((weighted(r)+s.pick)%10).toBe(0)
  if(g.kind==='holes'){expect(s.number).toBe(ceilGuarantee(r));expect(r.counts.some(x=>x>=r.goal)).toBe(true);expect(s.number).toBeLessThanOrEqual(r.counts.reduce((a,b)=>a+b,0))}
  if(g.kind==='table'){expect(tableTotals(s.values)).toEqual(tableTotals(r.answer));expect(s.values[r.fixed]).toBe(r.answer[r.fixed])}
 });
 it('leap days, month rollover and negative offsets are exact',()=>{expect(addDate('2028-02-27',3)).toBe('2028-03-01');expect(addDate('2027-12-29',5)).toBe('2028-01-03');expect(addDate('2029-01-04',-7)).toBe('2028-12-28');expect(addDate('2030-03-03',-6)).toBe('2030-02-25')});
 it('syllogisms include entailment, impossibility and independence with empty groups allowed',()=>{expect(GAMES.find(g=>g.kind==='syl').rounds.map(entail)).toEqual([0,0,2,1,1,2,2,0])});
 it('Braille A–J use standard six-dot patterns',()=>{expect(Object.values(braille).slice(0,10)).toEqual([[1],[1,2],[1,4],[1,4,5],[1,5],[1,2,4],[1,2,4,5],[1,2,5],[2,4],[2,4,5]])});
 it('changing role ownership clears previous assignment; fixed count cannot be changed',()=>{let g=GAMES.find(g=>g.kind==='syntax'),r=g.rounds[0],s=init(r,g.kind);s=move(r,g.kind,s,{type:'role',i:0});s=move(r,g.kind,s,{type:'token',i:1});s=move(r,g.kind,s,{type:'role',i:1});s=move(r,g.kind,s,{type:'token',i:1});expect(s.slots).toEqual([-1,1,-1]);g=GAMES.find(g=>g.kind==='table');r=g.rounds[0];s=init(r,g.kind);expect(move(r,g.kind,s,{type:'field',i:r.fixed})).toBe(s)});
});
