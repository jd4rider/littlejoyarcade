import {describe,it,expect} from 'vitest';
import {entries,create,act,tick} from '../public/games/_retro-joy-kit/model.mjs';
import {illustratedIds,drawScene} from '../public/games/_retro-joy-kit/scene-art.mjs';
function trace(game,state,time=0,animate=true){
 const calls=[];let c=new Proxy({},{
  get(t,key){if(key==='createLinearGradient'||key==='createRadialGradient')return(...a)=>{calls.push([key,...a]);return {addColorStop(...stops){calls.push(stops)}}};return(...a)=>calls.push([key,...a])},
  set(t,key,v){if(typeof v!=='object')calls.push([key,v]);t[key]=v;return true}
 });drawScene(game,c,state,time,animate);return JSON.stringify(calls);
}
describe('Retro Joy illustration layer',()=>{
 it('has a dedicated original vector scene per model',()=>{
  expect(new Set(illustratedIds)).toEqual(new Set(entries.map(g=>g.id)));
  expect(new Set(entries.map(g=>trace(g,create(g,1)))).size).toBe(20);
 });
 it('renders without mutating any game state and respects reduced optional motion',()=>{
  for(let g of entries){let s=create(g,42),before=structuredClone(s);trace(g,s,2,true);expect(s).toEqual(before);expect(trace(g,s,1,false)).toBe(trace(g,s,50,false))}
 });
 it('water, flight and moving lantern scenes animate without affecting model state',()=>{
  for(let id of ['reeds-and-rafts','koi-lily-net','pearlpool-dive','goldfinch-mail-flight','prism-beat-lanterns']){let g=entries.find(g=>g.id===id),s=create(g,1);expect(trace(g,s,0,true)).not.toBe(trace(g,s,1,true));let a=g.bot(s);if(a)act(g,s,a);tick(g,s,.1);expect(trace(g,s,1,true)).not.toBe(trace(g,create(g,1),1,true))}
 });
});
