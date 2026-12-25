import {describe,it,expect} from 'vitest';
import {games,clone} from '../public/games/_logic-wave9-kit/engine.mjs';
describe('Wave 9 traditional deduction puzzles',()=>{
 it('contains sixteen distinct mechanics and stable identifiers',()=>{expect(Object.keys(games)).toHaveLength(16);expect(new Set(Object.values(games).map(g=>g.name)).size).toBe(16)});
 for(const [slug,g] of Object.entries(games))for(const [i,r] of g.rounds.entries())it(slug+' puzzle '+(i+1)+' has a playable route',()=>{
  let s=clone(r.initial);expect(r.win(s)).toBe(false);expect(r.solution.length).toBeGreaterThan(0);
  for(const a of r.solution){if(r.win(s))break;const controls=r.view(s).flatMap(v=>v.cells||v.groups?.flatMap(x=>x.cells)||[]);expect(controls.some(c=>c.a===a)).toBe(true);s=r.act(s,a)}
  expect(r.win(s)).toBe(true)
 });
});
describe('Deduction constraints are substantive',()=>{
 const first=id=>games[id].rounds[0];
 const solved=r=>r.solution.reduce((s,a)=>r.win(s)?s:r.act(s,a),clone(r.initial));
 it('galaxy requires symmetry and connectivity, not just assigned cells',()=>{let r=first('spiral-galaxy-garden'),s=solved(r);s.owner[0]=1;expect(r.win(s)).toBe(false)});
 it('an L-region cannot become an arbitrary connected shape',()=>{let r=first('bent-room-mosaic'),s=solved(r);let i=s.owner.findIndex(v=>v===0);s.owner[i]=1;expect(r.win(s)).toBe(false)});
 it('Double Chocolate requires both congruent halves',()=>{let r=first('double-chocolate-halves'),s=solved(r);s.owner[0]=1;expect(r.win(s)).toBe(false)});
 it('Nawabari rejects a rectangle without a clue',()=>{let r=first('border-count-rooms');let s=r.act(r.act(r.initial,'i1'),'i1');expect(s.owner.every(i=>i<0)).toBe(true)});
 it('celestial loop cannot omit a selected edge',()=>{let r=first('celestial-room-loop'),s=solved(r);s=r.act(s,r.solution[0]);expect(r.win(s)).toBe(false)});
 it('snake rejects additional fork cells',()=>{let r=first('counted-snake-path'),s=solved(r);s=r.act(s,'i6');expect(r.win(s)).toBe(false)});
 it('gold Sudoku-like clues cannot be overwritten',()=>{let r=first('straight-compartments');let s=r.act(r.initial,'v4');expect(r.act(s,'i0')).toEqual(s)});
 it('gate trail cannot skip an earlier checkpoint or jump',()=>{let r=first('ordered-gate-trail');expect(r.act(r.initial,'i12')).toEqual(r.initial)});
 it('triangle cells must leave rectangular whites and correct clue counts',()=>{let r=first('triangle-white-rooms'),s=solved(r);expect(r.win(r.act(s,'i0'))).toBe(false)});
 it('Creek corner clues reject a wrong count even while whites connect',()=>{let r=first('creek-corner-tally'),s=solved(r);expect(r.win(r.act(s,'i0'))).toBe(false)});
});
