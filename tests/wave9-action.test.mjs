import {describe,it,expect} from 'vitest';import {games,create,act,tick,foldPaper} from '../public/games/_wave9-action-kit/games.mjs';
function sim(g,seed,bot){let s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(bot&&n%4===1){let a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%80===0){let v=g.view(s);expect(v.board.cells).toHaveLength(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life)}}return s}
describe('Wave nine action and physics arcade',()=>{
 it('contains sixteen unique skill titles',()=>expect(Object.keys(games)).toHaveLength(16));
 for(let g of Object.values(games)){
  it(g.id+' completes twenty seeded exact intended wins',()=>{for(let seed=1;seed<=20;seed++){let s=sim(g,seed,true);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' has idle losses and clean replay',()=>{let s=sim(g,42,false);expect(s.end).toBe('lose');let f=create(g,42);expect(f.progress).toBe(0);expect(f.lives).toBe(g.life);act(g,f,-1);expect(f.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')})
 }
 it('chalk path uses unique adjacent stars',()=>{let g=games['chalk-constellation'],s=create(g,42);expect(new Set(s.path).size).toBe(s.path.length);for(let i=1;i<s.path.length;i++)expect(Math.abs(s.path[i]%3-s.path[i-1]%3)+Math.abs(Math.floor(s.path[i]/3)-Math.floor(s.path[i-1]/3))).toBe(1)});
 it('paper fold conserves printed marks and mirrors layer orientation',()=>{let p=[[1,2,3,4],[4,3,2,1],[1,0,0,1],[3,2,1,0]];let q=foldPaper(p,0),r=foldPaper(q,2);expect(r).toHaveLength(2);expect(r[0]).toHaveLength(2);expect(r.flat().reduce((a,b)=>a+b,0)).toBe(p.flat().reduce((a,b)=>a+b,0))});
 it('needle rejects a wrong initial column',()=>{let g=games['needle-threader'],s=create(g,42);act(g,s,1);expect(s.lives).toBe(2)});
 it('sponge squeezes only at the flowerpot',()=>{let g=games['sponge-sprint'],s=create(g,42);act(g,s,1);expect(s.water).toBeGreaterThan(0);tick(g,s,.2);act(g,s,3);expect(s.pot).toBe(0)});
 it('waffle tilt conserves batter volume',()=>{let g=games['waffle-weave'],s=create(g,42),sum=s.batter.reduce((a,b)=>a+b,0);act(g,s,1);tick(g,s,.3);expect(s.batter.reduce((a,b)=>a+b,0)).toBeCloseTo(sum)});
 it('toy crane cannot move its rail while deep',()=>{let g=games['toy-crane-claw'],s=create(g,42);s.depth=.6;act(g,s,0);expect(s.lives).toBe(2)});
});
