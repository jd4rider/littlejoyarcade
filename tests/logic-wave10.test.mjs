import {describe,it,expect} from 'vitest';
import {games,clone} from '../public/games/_logic-wave10-kit/engine.mjs';
describe('Wave 10 mathematical science and algorithm puzzles',()=>{
 it('contains sixteen distinct mechanics and stable identifiers',()=>{expect(Object.keys(games)).toHaveLength(16);expect(new Set(Object.values(games).map(g=>g.name)).size).toBe(16)});
 for(const [slug,g] of Object.entries(games))for(const [i,r] of g.rounds.entries())it(slug+' puzzle '+(i+1)+' has a playable route',()=>{
  let s=clone(r.initial);expect(r.win(s)).toBe(false);expect(r.solution.length).toBeGreaterThan(0);
  for(const a of r.solution){if(r.win(s))break;const controls=r.view(s).flatMap(v=>v.cells||v.groups?.flatMap(x=>x.cells)||[]);expect(controls.some(c=>c.a===a)).toBe(true);s=r.act(s,a)}
  expect(r.win(s)).toBe(true)
 });
});
describe('Actual rule constraints',()=>{
 const first=id=>games[id].rounds[0],solve=r=>r.solution.reduce((s,a)=>r.win(s)?s:r.act(s,a),clone(r.initial));
 it('hash insertion cannot skip its home slot or first probe',()=>{const r=first('hash-probe-harbor');expect(r.act(r.initial,'i0')).toEqual(r.initial);let s=r.act(r.initial,'i3');expect(r.act(s,'i0')).toEqual(s);expect(r.act(s,'i4').table[4]).toBe(3)});
 it('Bloom filter must contain all required bits even with classified queries',()=>{const r=first('bloom-filter-grove'),s=solve(r);expect(r.win(r.act(s,'i0'))).toBe(false)});
 it('cache rejects eviction of recently accessed entries',()=>{const r=first('recency-cache-cottage');let s=r.initial;for(let a of ['i0','i1','i0'])s=r.act(s,a);expect(r.act(s,'i0')).toEqual(s);expect(r.act(s,'i1').slots[1].key).toBe('C')});
 it('interval products cannot use only two same-endpoint products',()=>{const r=games['interval-window'].rounds[2];expect(r.win([12,10])).toBe(false);expect(r.win([-20,12])).toBe(true)});
 it('XOR recovery detects a single wrong restored bit',()=>{const r=first('xor-stripe-repair'),s=solve(r);expect(r.win(r.act(s,'i0'))).toBe(false)});
 it('sorting networks must sort every binary input',()=>{const r=first('sorting-network-studio');let s=r.act(r.initial,'i0');expect(r.win(s)).toBe(false)});
 it('increasing subsequence rejects decreasing or backward choices',()=>{const r=first('increasing-trail');let s=r.act(r.initial,'i0');expect(r.act(s,'i1')).toEqual(s);expect(r.act(s,'i0')).toEqual(s)});
 it('bridge classification rejects an extra noncritical edge',()=>{const r=first('critical-bridge-watch'),s=solve(r);expect(r.win(r.act(r.act(s,'i0'),'mark'))).toBe(false)});
 it('directed cycle repair cannot win by removing redundant edges',()=>{const r=first('cycle-cut-studio'),s=solve(r);expect(r.win(r.act(s,'i3'))).toBe(false)});
 it('sieve cannot erase the current prime or advance early',()=>{const r=first('eratosthenes-garden');expect(r.act(r.initial,'i0')).toEqual(r.initial);expect(r.act(r.initial,'next')).toEqual(r.initial)});
 it('Markov transitions preserve total mass while wrong sequence fails',()=>{const r=first('markov-meadow');let s=r.act(r.act(r.initial,'i2'),'i2');expect(s.mass.reduce((a,b)=>a+b,0)).toBe(r.initial.mass.reduce((a,b)=>a+b,0));expect(r.win(s)).toBe(false)});
});
