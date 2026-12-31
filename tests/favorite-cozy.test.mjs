import {describe,it,expect} from 'vitest';
import {games,byId} from '../public/games/_favorite-cozy-kit/models.mjs';
describe('Favorite cozy collection',()=>{
 it('20 distinct original mode IDs, 128 levels each',()=>{expect(games.length).toBe(20);expect(new Set(games.map(m=>m.id)).size).toBe(20);expect(games.every(m=>m.levels===128)).toBe(true)});
 for(const m of games)it(m.id+' solves every seeded level using only enabled actions',()=>{
  for(let l=0;l<m.levels;l++){let s=m.make(l);expect(s).toEqual(m.make(l));
   const route=m.solve(l,m);expect(route.length).toBeGreaterThan(0);
   for(const a of route){if(s.won)break;const v=m.view(s),valid=a.startsWith('c:')?v.cells[+a.slice(2)]&&!v.cells[+a.slice(2)].disabled:v.actions?.find(x=>x.id===a&&!x.disabled);expect(valid,`${m.id}/${l} ${a}`).toBeTruthy();expect(m.step(s,a),`${m.id}/${l} ${a} ${s.msg}`).not.toBe('blocked')}
   expect(s.won,`${m.id}/${l}`).toBe(true)
  }
 });
 it('rejects mismatched laundry, premature repair, uncovered recipe and insufficient lemonade stock',()=>{
  let m=byId['lantern-laundry-line'],s=m.make(0),i=s.items.findIndex(v=>v===1);m.step(s,'c:'+i);expect(m.step(s,'c:'+s.n*3)).toBe('blocked');
  m=byId['tideline-cottage-revival'];s=m.make(0);expect(m.step(s,'fix:4')).toBe('blocked');
  m=byId['willow-tea-tray'];s=m.make(0);expect(m.step(s,'serve')).toBe('blocked');
  m=byId['lemon-bower-stand'];s=m.make(0);expect(m.step(s,'open')).toBe('blocked')
 });
 it('rejects oversized honey delivery and non-neighbor scrub',()=>{
  let m=byId['honey-jar-exchange'],s=m.make(0);expect(m.step(s,'send')).toBe('blocked');
  m=byId['otter-curio-scrub'];s=m.make(0);expect(m.step(s,'c:'+s.at)).toBe('blocked');
 });
});
