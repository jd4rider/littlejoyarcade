import {describe,it,expect} from 'vitest';import {games,create,act,tick,switchesOut,dialDiff,bubblePath} from '../public/games/_wave10-action-kit/games.mjs';
function sim(g,seed,bot){let s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(bot&&n%4===1){let a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%80===0){let v=g.view(s);expect(v.board.cells).toHaveLength(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life)}}return s}
describe('Final wave ten sport and tactile arcade',()=>{
 it('contains sixteen distinct game entries',()=>expect(Object.keys(games)).toHaveLength(16));
 for(let g of Object.values(games)){
  it(g.id+' completes twenty exact seeded wins',()=>{for(let seed=1;seed<=20;seed++){let s=sim(g,seed,true);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' has an idle loss and clean retry',()=>{let s=sim(g,42,false);expect(s.end).toBe('lose');let f=create(g,42);expect(f.progress).toBe(0);expect(f.lives).toBe(g.life);act(g,f,-1);expect(f.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')})
 }
 it('penalties require a real power window',()=>{let g=games['petal-penalties'],s=create(g,42);act(g,s,3);expect(s.lives).toBe(2)});
 it('minecart junction cannot switch under crossing cart',()=>{let g=games['moss-minecart'],s=create(g,42);s.carts[0].state='cross';act(g,s,1);expect(s.lives).toBe(2);expect(s.route).toBe(0)});
 it('car wash soap must dwell before rinsing',()=>{let g=games['pocket-car-wash'],s=create(g,42),i=s.panels.findIndex(p=>p.state===0);act(g,s,i);act(g,s,i);expect(s.panels[i].state).toBe(1);tick(g,s,.30);act(g,s,i);expect(s.panels[i].state).toBe(2)});
 it('bubble paths reach an actual vent',()=>{let g=games['sticker-squeegee'],s=create(g,42);expect([...s.bubbles].some(i=>bubblePath(s,i))).toBe(true)});
 it('switchboard is actual AND OR XOR',()=>{expect(switchesOut([1,0,1])).toEqual([0,1,0]);expect(switchesOut([1,1,0])).toEqual([1,1,1])});
 it('clock dial offset wraps correctly',()=>expect(dialDiff({target:0,angle:7.9})).toBeCloseTo(.1))
})
