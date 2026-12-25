import {describe,it,expect} from 'vitest';
import {games,clone} from '../public/games/_logic-wave8-kit/engine.mjs';
describe('Wave 8 computational algorithm puzzles',()=>{
 it('contains sixteen distinct mechanics and stable identifiers',()=>{expect(Object.keys(games)).toHaveLength(16);expect(new Set(Object.values(games).map(g=>g.name)).size).toBe(16)});
 for(const [slug,g] of Object.entries(games))for(const [i,r] of g.rounds.entries())it(slug+' puzzle '+(i+1)+' has a playable route',()=>{
  let s=clone(r.initial);expect(r.win(s)).toBe(false);expect(r.solution.length).toBeGreaterThan(0);
  for(const a of r.solution){if(r.win(s))break;const controls=r.view(s).flatMap(v=>v.cells||v.groups?.flatMap(x=>x.cells)||[]);expect(controls.some(c=>c.a===a)).toBe(true);s=r.act(s,a)}
  expect(r.win(s)).toBe(true)
 });
});
describe('Algorithm constraints reject invalid moves',()=>{
 const first=id=>games[id].rounds[0];
 it('rejects a completed but non-optimal Huffman merge tree',()=>{const r=first('huffman-harvest');let s=r.initial;for(const a of ['i3','i2','i0','i1','i0','i1'])s=r.act(s,a);expect(s.nodes).toHaveLength(1);expect(r.win(s)).toBe(false)});
 it('only accepts the actual Hamming single-bit correction',()=>{const r=first('parity-patch');for(let i=0;i<7;i++)if('i'+i!==r.solution[0])expect(r.win(r.act(r.initial,'i'+i))).toBe(false)});
 it('rejects nonmaximal repeated-symbol runs',()=>{const r=first('run-length-relay');expect(r.act(r.initial,'c1')).toEqual(r.initial);expect(r.act(r.initial,'c3').runs).toHaveLength(1)});
 it('cannot pop operands from an empty postfix stack',()=>{const r=first('postfix-pantry');expect(r.act(r.initial,'i0')).toEqual(r.initial)});
 it('NAND output must actually match the requested truth table',()=>{const r=games['nand-nest'].rounds[1];let s=r.act(r.initial,'gate');expect(s.gates).toHaveLength(1);expect(r.win(s)).toBe(false)});
 it('Karnaugh cannot cover zero cells',()=>{const r=first('karnaugh-corner');let s=r.initial;for(const a of ['w','w','h','h'])s=r.act(s,a);expect(r.act(s,'add').groups).toEqual([])});
 it('automaton acceptance requires exact word length',()=>{const r=first('automaton-avenue');let s=r.act(r.act(r.initial,'A'),'B');expect(s.at).toBe(3);expect(r.win(s)).toBe(false)});
 it('rewrites only a matching selected substring',()=>{const r=first('rewrite-ribbon');expect(r.act(r.initial,'i0')).toEqual(r.initial)});
 it('outer delimiters cannot be removed while inner ones remain',()=>{const r=first('delimiter-den');let s=r.act(r.act(r.initial,'i0'),'i5');expect(s.active).toHaveLength(6)});
 it('binary search removes ruled-out positions from the domain',()=>{const r=first('binary-shelf-search');let s=r.act(r.initial,'i4');expect(s.lo).toBe(5);expect(r.act(s,'i0')).toEqual(s)});
 it('heap root cannot swap with a nonexistent parent',()=>{const r=first('heap-workbench');expect(r.act(r.initial,'i0')).toEqual(r.initial)});
 it('merging a smaller next head would break output ordering',()=>{const r=first('merge-queue-market');let s=r.act(r.initial,'i1');expect(s.out).toEqual([2]);expect(r.act(s,'i0')).toEqual(s)});
});
