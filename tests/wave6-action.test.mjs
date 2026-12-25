import {describe,it,expect} from 'vitest';
import {games,create,act,tick,rectCells,rotMask,stencilNow} from '../public/games/_wave6-action-kit/games.mjs';
const sim=(g,seed,bot)=>{const s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(bot&&n%4===1){const a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%80===0){const v=g.view(s);expect(v.board.cells.length).toBe(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life)}}return s}
describe('Wave six original skill arcade',()=>{
 it('has seventeen unique titles and controllable rules',()=>{expect(Object.keys(games)).toHaveLength(17);for(let g of Object.values(games))expect(new Set(g.controls.map(c=>c.id)).size).toBe(g.controls.length)});
 for(let g of Object.values(games)){
  it(g.id+' has twenty deterministic full wins',()=>{for(let seed=1;seed<=20;seed++){let s=sim(g,seed,true);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' has idle failure and fresh restart',()=>{let s=sim(g,42,false);expect(s.end).toBe('lose');let f=create(g,42);expect(f.progress).toBe(0);expect(f.lives).toBe(g.life);act(g,f,-1);expect(f.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')})
 }
 it('lasso encloses the entire rectangle, not just the corners',()=>expect(rectCells(0,4)).toEqual([0,1,3,4]));
 it('each stencil rotates exactly once per command, four turns restore',()=>expect(rotMask(0b101011000,4)).toBe(0b101011000));
 it('overstretching taffy snaps the strand',()=>{let g=games['taffy-stretch'],s=create(g,42);act(g,s,1);for(let n=0;n<80&&s.lives===3;n++)tick(g,s,.04);expect(s.lives).toBe(2)});
 it('lock forbids low-water inner gate',()=>{let g=games['ginkgo-gatehouse'],s=create(g,42);act(g,s,2);expect(s.lives).toBe(2);expect(s.inner).toBe(false)});
 it('feather needs a sustained hold and release',()=>{let g=games['feather-fanfare'],s=create(g,42);act(g,s,0);tick(g,s,s.target);act(g,s,1);expect(s.progress).toBe(1);expect(s.holding).toBe(false)});
 it('foam rejects an unripe pop',()=>{let g=games['foam-frenzy'],s=create(g,42);act(g,s,0);expect(s.progress).toBe(0);expect(s.lives).toBe(2)});
});
