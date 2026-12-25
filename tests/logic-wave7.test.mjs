import {describe,it,expect} from 'vitest';
import {games,clone} from '../public/games/_logic-wave7-kit/engine.mjs';
describe('Wave 7 deduction geometry puzzles',()=>{
 it('contains sixteen distinct mechanics and stable identifiers',()=>{expect(Object.keys(games)).toHaveLength(16);expect(new Set(Object.values(games).map(g=>g.name)).size).toBe(16)});
 for(const [slug,g] of Object.entries(games))for(const [i,r] of g.rounds.entries())it(slug+' puzzle '+(i+1)+' has a playable route',()=>{
  let s=clone(r.initial);expect(r.win(s)).toBe(false);expect(r.solution.length).toBeGreaterThan(0);
  for(const a of r.solution){if(r.win(s))break;const controls=r.view(s).flatMap(v=>v.cells||v.groups?.flatMap(x=>x.cells)||[]);expect(controls.some(c=>c.a===a)).toBe(true);s=r.act(s,a)}
  expect(r.win(s)).toBe(true)
 });
});
