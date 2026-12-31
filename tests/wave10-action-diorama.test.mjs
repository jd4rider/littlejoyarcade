import {describe,it,expect} from 'vitest';
import {games,create,act,tick} from '../public/games/_wave10-action-kit/games.mjs';
import {actionDioramaIds,drawActionDiorama} from '../public/games/_wave10-action-kit/action-diorama.mjs';
function trace(id,s,time=1,extra=true){const calls=[],ctx=new Proxy({},{
 get(_,k){if(k==='createLinearGradient'||k==='createRadialGradient')return(...a)=>{calls.push([k,...a]);return {addColorStop(...v){calls.push(v)}}};return(...a)=>calls.push([k,...a])},
 set(t,k,v){if(typeof v!=='object')calls.push([k,v]);t[k]=v;return true}
 });drawActionDiorama(id,ctx,s,time,extra);expect(calls.flat(Infinity).filter(v=>typeof v==='number').every(Number.isFinite)).toBe(true);return JSON.stringify(calls)}
describe('Illustrated Wave 10 action dioramas',()=>{
 it('provides thirteen unique non-direct art scenes without intercepting original direct or water games',()=>{
  expect(actionDioramaIds).toHaveLength(13);expect(new Set(actionDioramaIds).size).toBe(13);expect(actionDioramaIds.every(id=>games[id]&&!games[id].direct)).toBe(true);
  for(let id of ['tidepool-ripple-ride','pocket-car-wash','sticker-squeegee'])expect(actionDioramaIds).not.toContain(id);
  expect(new Set(actionDioramaIds.map(id=>trace(id,create(games[id],42)))).size).toBe(13);
 });
 it('never mutates the simulation and disables optional art animations',()=>{
  for(let id of actionDioramaIds){let g=games[id],s=create(g,42),copy=structuredClone(s);trace(id,s,1,true);expect(s).toEqual(copy);expect(trace(id,s,1,false)).toBe(trace(id,s,17,false))}
 });
 it('does not reveal hidden maze walls during the memory phase',()=>{
  let a=create(games['lightstep-labyrinth'],1);a.flash=0;a.study=false;let b=structuredClone(a);b.walls=[[1,2],[2,2],[3,2]];
  expect(trace('lightstep-labyrinth',a,1,false)).toBe(trace('lightstep-labyrinth',b,1,false));
  a.flash=1;b.flash=1;expect(trace('lightstep-labyrinth',a,1,false)).not.toBe(trace('lightstep-labyrinth',b,1,false));
 });
 it('renders state changes in physical objects as the original model runs',()=>{
  for(let id of ['frisbee-fox','moss-minecart','wind-chute','wool-wind-up','clocktower-tumbler']){let g=games[id],s=create(g,42),before=trace(id,s,1,false),a=g.bot(s);if(a!==null&&a!==undefined)act(g,s,a);tick(g,s,.3);expect(trace(id,s,1,false)).not.toEqual(before)}
 });
});
