import {describe,it,expect} from 'vitest';
import {games,create,act,tick} from '../public/games/_retro-joy-kit/model.mjs';
import {depthGameIds,projectWaterVertex,drawMesh,drawWaterDepth} from '../public/games/_retro-joy-kit/water-depth.mjs';
function trace(g,s,time=0,animate=true){
 const calls=[];const c=new Proxy({},{
  get(t,k){if(k==='createLinearGradient'||k==='createRadialGradient')return(...a)=>{calls.push([k,...a]);return{addColorStop(...args){calls.push(args)}}};return(...a)=>calls.push([k,...a])},
  set(t,k,v){if(typeof v!=='object')calls.push([k,v]);t[k]=v;return true}
 });drawWaterDepth(g,c,s,time,animate);
 expect(calls.flat(Infinity).filter(v=>typeof v==='number').every(Number.isFinite)).toBe(true);
 return JSON.stringify(calls)
}
describe('Retro Joy water dioramas',()=>{
 it('projects XYZ geometry with grounded screen coordinates and elevation',()=>{
  expect(projectWaterVertex([0,0,0],160,160)).toEqual([160,160]);
  let p=projectWaterVertex([0,0,20],160,160);expect(p[0]).toBe(160);expect(p[1]).toBeLessThan(145);
  let q=projectWaterVertex([0,20,0],160,160);expect(q[0]).toBeGreaterThan(160);expect(q[1]).toBeGreaterThan(160);
  expect(depthGameIds).toEqual(['reeds-and-rafts','koi-lily-net','pearlpool-dive','amber-boomerang-bay']);
 });
 it('four separate renderers remain non-mutating, deterministic and respect reduced motion',()=>{
  const signatures=[];
  for(let id of depthGameIds){let g=games[id],s=create(g,42),before=structuredClone(s);signatures.push(trace(g,s,1,true));expect(s).toEqual(before);expect(trace(g,s,1,true)).not.toEqual(trace(g,s,2,true));expect(trace(g,s,1,false)).toEqual(trace(g,s,90,false));}
  expect(new Set(signatures).size).toBe(4);
 });
 it('updates visual state when the original deterministic engine takes legal input',()=>{
  for(let id of depthGameIds){let g=games[id],s=create(g,1),before=trace(g,s,0,false),a=g.bot(s);if(a)act(g,s,a);tick(g,s,.1);expect(trace(g,s,0,false)).not.toEqual(before)}
 });
});
