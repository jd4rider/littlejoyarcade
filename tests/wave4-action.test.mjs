import { describe,it,expect } from 'vitest';
import {games,create,tick,act} from '../public/games/_wave4-action-kit/games.mjs';
const run=(g,seed,useBot=true)=>{let s=create(g,seed);let n=0;while(!s.end&&n++<20000){if(useBot&&n%4===1){let a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%100===0){let v=g.view(s);expect(v.board.cells).toHaveLength(v.board.w*v.board.h);expect(s.points).toBeGreaterThanOrEqual(0)}}return s};
describe('Wave four skill arcade',()=>{
 it('contains exactly seventeen independent games and unique controls metadata',()=>{
  expect(Object.keys(games)).toHaveLength(17);
  for(let g of Object.values(games)){expect(g.controls.length).toBeGreaterThan(0);expect(new Set(g.controls.map(c=>c.id)).size).toBe(g.controls.length)}
 });
 for(let g of Object.values(games)){
  it(g.id+' clears twenty deterministic rounds through its own rules',()=>{
   for(let seed=1;seed<=20;seed++){const s=run(g,seed);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('match');expect(s.events).toContain('complete')}
  });
  it(g.id+' ends inactive runs and allows a clean restart',()=>{
   const s=run(g,42,false);
   expect(s.end).toBe('lose');
   const fresh=create(g,42);expect(fresh.end).toBeNull();expect(fresh.progress).toBe(0);expect(fresh.lives).toBe(g.life);
   act(g,s,g.controls[0].id);expect(s.end).toBe('lose');
   for(let k of [-1,999]){act(g,fresh,k);expect(fresh.lives).toBe(g.life);}
  })
 }
 it('saffron sprint rejects false starts',()=>{let g=games['saffron-sprint'],s=create(g,1);act(g,s,0);expect(s.lives).toBe(g.life-1);expect(s.progress).toBe(0)});
 it('pinpoint needs two correct axis locks and rejects wrong scan',()=>{let g=games['daffodil-pinpoint'],s=create(g,1);while(g.bot(s)==null)tick(g,s,.01);act(g,s,0);expect(s.axis).toBe(1);expect(s.progress).toBe(0);while(g.bot(s)==null)tick(g,s,.01);act(g,s,0);expect(s.progress).toBe(1);});
 it('marmot morse requires whole telegraph',()=>{let g=games['marmot-morse'],s=create(g,1);act(g,s,0);expect(s.progress).toBe(0);act(g,s,1);expect(s.progress).toBe(1)});
 it('mirrored fireflies target each other and keep within the board',()=>{let g=games['twin-fireflies'],s=create(g,1);act(g,s,0);act(g,s,0);act(g,s,3);expect(s.progress).toBe(1);expect(s.p).toEqual([0,0]);expect(g.view(s).board.cells).toHaveLength(16)});
});
