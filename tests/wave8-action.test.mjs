import {describe,it,expect} from 'vitest';import {games,create,act,tick,sliceSide,validSlice,gearDiff} from '../public/games/_wave8-action-kit/games.mjs';
function sim(g,seed,bot){let s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(bot&&n%4===1){let a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%80===0){let v=g.view(s);expect(v.board.cells).toHaveLength(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life)}}return s}
describe('Wave eight physics-and-action arcade',()=>{
 it('contains sixteen unique skill games',()=>expect(Object.keys(games)).toHaveLength(16));
 for(let g of Object.values(games)){
  it(g.id+' completes twenty seeded full wins',()=>{for(let seed=1;seed<=20;seed++){let s=sim(g,seed,true);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' fails without player actions and starts fresh',()=>{let s=sim(g,42,false);expect(s.end).toBe('lose');let f=create(g,42);expect(f.progress).toBe(0);expect(f.lives).toBe(g.life);act(g,f,-1);expect(f.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')})
 }
 it('mochi straight slice classifies both sides and boundary',()=>{expect(sliceSide(1,7,4)).toBe(0);expect(sliceSide(1,7,0)).toBe(-sliceSide(1,7,2));let g=games['mochi-slice'],s=create(g,42),a=g.bot(s);act(g,s,a);expect(validSlice(s,a,g.bot(s))).toBe(true)});
 it('unsafe coaster coupling fails while too far apart',()=>{let g=games['coaster-coupler'],s=create(g,42);act(g,s,2);expect(s.lives).toBe(2)});
 it('moving an open dispenser valve loses a heart',()=>{let g=games['dewdrop-dispenser'],s=create(g,42);act(g,s,3);act(g,s,1);expect(s.lives).toBe(2);expect(s.open).toBe(false)});
 it('coasting field is neutral; opposite charges move differently',()=>{let g=games['magnet-mood'],s=create(g,42);s.charge=1;act(g,s,2);tick(g,s,.3);expect(s.x).toBeGreaterThan(0);let z=create(g,42);z.charge=-1;act(g,z,2);tick(g,z,.3);expect(z.x).toBeLessThan(0)});
 it('gear phase wraps across zero',()=>expect(gearDiff({phase:.98,ref:.02})).toBeCloseTo(-.04));
 it('wrong leap into missing landing costs a heart',()=>{let g=games['frog-leapfrog'],s=create(g,42);let a=g.bot(s);if(!s.stones.has(2+(1-a)))act(g,s,1-a);else{ s.stones.delete(2+(1-a));act(g,s,1-a)}expect(s.lives).toBe(2)});
});
