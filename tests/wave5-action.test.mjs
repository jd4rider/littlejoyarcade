import {describe,it,expect} from 'vitest';
import {games,create,tick,act,axes,passLanes,rpm,path} from '../public/games/_wave5-action-kit/games.mjs';
function run(g,seed,useBot=true){const s=create(g,seed);for(let n=0;n<15000&&!s.end;n++){if(useBot&&n%4===1){const a=g.bot(s);if(a!=null)act(g,s,a)}tick(g,s,.04);if(n%75===0){const v=g.view(s);expect(v.board.cells.length).toBe(v.board.w*v.board.h);expect(s.lives).toBeLessThanOrEqual(g.life);expect(s.points).toBeGreaterThanOrEqual(0)}}return s}
describe('Wave 5 original skill games',()=>{
 it('has exactly sixteen unique titles and controls',()=>{expect(Object.keys(games)).toHaveLength(16);for(const g of Object.values(games)){expect(new Set(g.controls.map(x=>x.id)).size).toBe(g.controls.length);expect(g.controls.length).toBeGreaterThan(0)}});
 for(const g of Object.values(games)){
  it(g.id+' clears twenty seeded rounds through playable controls',()=>{for(let seed=1;seed<=20;seed++){let s=run(g,seed);expect(s.end).toBe('win');expect(s.progress).toBe(g.goal);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete')}});
  it(g.id+' genuinely fails while idle and restarts',()=>{const s=run(g,42,false);expect(s.end).toBe('lose');const fresh=create(g,42);expect(fresh.progress).toBe(0);expect(fresh.lives).toBe(g.life);for(let a of [-1,100])act(g,fresh,a);expect(fresh.lives).toBe(g.life);act(g,s,0);expect(s.end).toBe('lose')});
 }
 it('cup permutation moves the marked acorn only if involved in the swap',()=>{let g=games['clover-cups'],s=create(g,5);tick(g,s,1.2);let [a,b]=s.pair,j=s.jewel;expect(s.stage).toBe('swap');tick(g,s,.8);expect(s.jewel).toBe(j===a?b:j===b?a:j)});
 it('citrus does not award twice for revisiting the same fruit',()=>{let g=games['citrus-sweep'],s=create(g,1),a=g.bot(s);act(g,s,a);act(g,s,a);expect(s.progress).toBe(1);let leaf=s.tiles.indexOf('🍃');act(g,s,leaf);expect(s.lives).toBe(2)});
 it('penguin passes into a blocked lane lose a heart',()=>{let g=games['penguin-pass'],s=create(g,1);const [,b]=passLanes(s);act(g,s,b);expect(s.lives).toBe(2);expect(s.progress).toBe(0)});
 it('wrong aperture can both jam and leak',()=>{let g=games['apricot-aperture'],s=create(g,1);s.size=2;act(g,s,0);tick(g,s,3);expect(s.note).toMatch(/jam/);s.size=0;act(g,s,2);tick(g,s,3);expect(s.note).toMatch(/Leaves/)});
 it('cardinal shortest path cannot cross walls or forbidden pursuer',()=>{expect(path([0,0],[2,0],[1,0]).len).toBeGreaterThan(2);expect(path([0,0],[1,1])).toBeNull()});
 it('meringue detects overmixing',()=>{let g=games['meringue-mixer'],s=create(g,1);s.lumps[0]=1;act(g,s,1);expect(s.lumps[0]).toBe(0);act(g,s,1);expect(s.lives).toBe(2)});
 it('wave cancellation requires a genuine zero net displacement',()=>{let g=games['dewdrop-duel'],s=create(g,1);s.net=4;act(g,s,0);expect(s.progress).toBe(0);expect(s.net).toBe(2);act(g,s,0);expect(s.progress).toBe(1)});
 it('gear ratio changes RPM at equal speed',()=>{let g=games['gearshift-grove'],s=create(g,42);s.speed=9;let before=rpm(s);act(g,s,1);expect(rpm(s)).toBeLessThan(before)});
 it('classifies both reflection axes exactly',()=>{let c=Array(25).fill(0);c[12]=1;expect(axes(c)).toBe(2);c[0]=c[4]=1;expect(axes(c)).toBe(0);c[4]=0;expect(axes(c)).toBe(3)});
});
