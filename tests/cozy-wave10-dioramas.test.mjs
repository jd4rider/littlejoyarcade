import {describe,it,expect} from 'vitest';
import {byId} from '../public/games/_cozy-wave10/models.mjs';
import {renderDiorama,dioramaIds,spatialTile} from '../public/games/_cozy-wave10/dioramas.mjs';
describe('Nine original state-linked cozy dioramas',()=>{
 for(const id of dioramaIds)for(let l=0;l<byId[id].levels;l++)it(id+' round '+(l+1),()=>{
   let m=byId[id],s=m.create(l),art=renderDiorama(id,s),seen=new Set([art]),animated=0;
   expect(art).toContain('<svg');expect(art).not.toMatch(/undefined|NaN|Infinity/);
   for(const a of m.route(l)){let prev=structuredClone(s);m.step(s,a);let next=renderDiorama(id,s,prev);expect(next).not.toMatch(/undefined|NaN|Infinity/);seen.add(next);if(/diorama-(arrive|travel|spark|steam)/.test(next))animated++;}
   expect(s.won).toBe(true);expect(seen.size).toBeGreaterThan(2);expect(animated).toBeGreaterThan(0);
 });
 it('spatial artwork preserves numbered accessible controls and hides the survey target',()=>{
  const w=byId['wren-survey-reserve'],s=w.create(0),before=renderDiorama(w.id,s);
  const alt={...s,target:[2,3,7]};expect(renderDiorama(w.id,alt)).toBe(before);
  for(let i=0;i<9;i++){const tile=spatialTile(w.id,s,i);expect(tile.label).toBe('Cell '+(i+1));expect(tile.html).toBe(spatialTile(w.id,alt,i).html);}
  w.step(s,'mark:1');expect(spatialTile(w.id,s,1).label).toBe('Cell 2, nest marked');
  const b=byId['dove-borough-builder'],plot=b.create(0);expect(spatialTile(b.id,plot,0).label).toBe('Pond');
  expect(spatialTile(b.id,plot,1).label).toBe('Empty');b.step(plot,'place:1');expect(spatialTile(b.id,plot,1).label).toBe('Farm');
 });
 it('all scenes are distinct and unselected titles retain legacy illustration',()=>{
  expect(new Set(dioramaIds.map(id=>renderDiorama(id,byId[id].create(0)))).size).toBe(9);
  expect(renderDiorama('briar-resource-locks',{})).toBe('');
 });
});
