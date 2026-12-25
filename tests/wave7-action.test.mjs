import {describe,it,expect} from 'vitest';import {games,create,act,tick,turnMask,pipeOrient,pyramid} from '../public/games/_wave7-action-kit/games.mjs';
function sim(g,seed,bot){let s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(bot&&n%4===1){let a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%80===0){let v=g.view(s);expect(v.board.cells).toHaveLength(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life)}}return s}
describe('Wave seven original sport and skill arcade',()=>{
 it('contains sixteen unique games',()=>expect(Object.keys(games)).toHaveLength(16));
 for(let g of Object.values(games)){
  it(g.id+' clears twenty complete seeded rounds',()=>{for(let seed=1;seed<=20;seed++){let s=sim(g,seed,true);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' fails inactive and has clean retry',()=>{let s=sim(g,42,false);expect(s.end).toBe('lose');let f=create(g,42);expect(f.progress).toBe(0);expect(f.lives).toBe(g.life);act(g,f,-1);expect(f.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')})
 }
 it('cricket rejects a swing before the bounce',()=>{let g=games['cricket-crease'],s=create(g,42);act(g,s,1);expect(s.lives).toBe(2);expect(s.progress).toBe(0)});
 it('volleyball requires two valid contacts',()=>{let g=games['volleyball-veranda'],s=create(g,42);s.age=.75;act(g,s,s.arc);expect(s.stage).toBe(1);expect(s.progress).toBe(0);s.age=.75;act(g,s,3);expect(s.progress).toBe(1)});
 it('pipe elbow turns change the port directions',()=>expect(pipeOrient(0,1)).toEqual([1,2]));
 it('pottery restores a shape after four rotations',()=>{let m=0b010011000,x=m;for(let n=0;n<4;n++)x=turnMask(x);expect(x).toBe(m)});
 it('cup pyramid rejects missing supports',()=>{let g=games['spruce-speed-stack'],s=create(g,42);act(g,s,1);expect(s.lives).toBe(2);expect(s.cups[5]).toBe(false)});
 it('topiary initially preserves border land and not interior',()=>{let g=games['topiary-territory'],s=create(g,42);expect(s.land.size).toBe(16);expect(s.land.has(s.slug)).toBe(false)});
});
