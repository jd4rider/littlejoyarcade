import {describe,it,expect} from 'vitest';
import {games,byId} from '../public/games/_favorite-cozy-kit/models.mjs';
import {objectArt,sceneBackdrop} from '../public/games/_favorite-cozy-kit/art.mjs';
describe('Cozy collection bespoke vector scenes',()=>{
 it('all twenty backgrounds differ and every seeded board renders local object art',()=>{
  const scenes=new Set();for(const game of games){scenes.add(sceneBackdrop(game,game.make(0)));for(let l=0;l<game.levels;l++){const state=game.make(l),v=game.view(state);let rendered=0;
  for(let i=0;i<v.cells.length;i++){const art=objectArt(game,v.cells[i],i,state);if(art){expect(art.startsWith('<svg')).toBe(true);expect(art).not.toMatch(/(?:src|href)="https?:/);rendered++}}
  expect(rendered).toBeGreaterThan(0);for(let i=0;i<(v.art?.length||0);i++)objectArt(game,v.art[i],i,state,true)
  }}expect(scenes.size).toBe(20)
 });
 it('harbor boats have a real illustrated sail, hull, wake and pier number',()=>{
  const m=byId['paper-boat-postroom'],s=m.make(0),v=m.view(s),i=s.board.findIndex(p=>p?.t==='b');const art=objectArt(m,v.cells[i],i,s);expect(art).toContain('boat-object');expect(art).toContain('M6 42');expect(art).toContain('M46 12');expect(art).toContain('>'+ (s.board[i].v+1) +'</text>');expect(sceneBackdrop(m,s)).toContain('#5ca8bc')
 });
 it('tea fills and steams after a real recipe action',()=>{
  const m=byId['willow-tea-tray'],s=m.make(0);const a=objectArt(m,m.view(s).art[0],0,s,true);m.step(s,'c:0');const b=objectArt(m,m.view(s).art[0],0,s,true);expect(a).not.toContain('steam');expect(b).toContain('steam');expect(a).not.toEqual(b)
 });
 it('occupying a bed and loading an oven visibly change their custom art',()=>{
  let m=byId['moonbeam-pet-motel'],s=m.make(0),route=m.solve(0,m),i=+route[1].slice(2);const before=objectArt(m,m.view(s).cells[i],i,s);route.slice(0,2).forEach(a=>m.step(s,a));const after=objectArt(m,m.view(s).cells[i],i,s);expect(before).not.toEqual(after);expect(after).toContain('pet-bed')
  m=byId['dusk-bakery-oven'];s=m.make(0);let a=objectArt(m,m.view(s).art[0],0,s,true);m.step(s,m.solve(0,m)[0]);let b=objectArt(m,m.view(s).art[0],0,s,true);expect(a).toContain('oven-empty');expect(b).toContain('oven-baking')
 });
});
