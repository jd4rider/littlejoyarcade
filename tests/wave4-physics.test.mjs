import {describe,it,expect} from 'vitest';
import {games,configurations,evaluate} from '../public/games/_engineering-wave4-kit/models.mjs';
describe('Engineering lab models',()=>{
 it('provides seventeen distinct physics models and three experiments each',()=>{expect(games).toHaveLength(17);expect(new Set(games.map(g=>g.id)).size).toBe(17);expect(new Set(games.map(g=>g.drawing)).size).toBe(17);for(const g of games)expect(g.levels).toHaveLength(3)});
 for(const g of games)for(let l=0;l<3;l++)it(g.id+' — experiment '+(l+1)+' has legal solutions, informative misses and finite output',()=>{
  const answers=configurations(g).map(k=>({k,...evaluate(g,l,k)}));
  const wins=answers.filter(a=>a.win);expect(wins.length).toBeGreaterThan(0);
  expect(answers.some(a=>!a.win)).toBe(true);
  expect(answers.every(a=>a.result.length===2&&a.result.every(Number.isFinite))).toBe(true);
  expect(evaluate(g,l,g.levels[l].answer).win).toBe(true);
  for(const w of wins)w.result.forEach((m,i)=>expect(Math.abs(m-g.levels[l].target[i])).toBeLessThanOrEqual(g.metrics[i].tol));
 });
 it('series spring is softer than either spring, parallel is stiffer',()=>{let m=games.find(x=>x.id==='spring-nest');expect(m.model([100,200,'Series'],0)[0]).toBeLessThan(100);expect(m.model([100,200,'Parallel'],0)[0]).toBe(300)});
 it('hydraulic power exchange conserves work in ideal model',()=>{let m=games.find(x=>x.id==='hydraulic-harvest');let [f,h]=m.model([2,12,10],0);expect(f*h).toBeCloseTo(400)});
 it('fluid continuity respects inlet volume flow',()=>{let m=games.find(x=>x.id==='venturi-village');expect(m.model([12,4,.5],0)[0]*4).toBeCloseTo(12*.5)});
 it('parallel branch current equals sum',()=>{let m=games.find(x=>x.id==='ohm-orchard');expect(m.model([100,200,3],0)).toEqual([30,45])});
 it('flywheel energy-to-momentum ratio is angular speed /2',()=>{let m=games.find(x=>x.id==='flywheel-foundry');let [e,j]=m.model([2,.5,8],0);expect(e/j).toBe(4)});
 it('mixture temperature remains between constituents',()=>{let m=games.find(x=>x.id==='mixing-marsh');for(const a of configurations(m)){let [_,t]=evaluate(m,0,a).result;expect(t).toBeGreaterThan(12);expect(t).toBeLessThan(61)}});
});
