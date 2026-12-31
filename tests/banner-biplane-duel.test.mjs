import {describe,it,expect} from 'vitest';
import {createDuel,stepDuel,duelCourse,readDuelSave,DUEL_LIMIT,DUELS,DUEL_KEY} from '../public/games/banner-biplane/duel.mjs';
import {KEY,create,step} from '../public/games/banner-biplane/engine.mjs';

function play(s,limit=16000){
 for(let i=0;i<limit&&s.status==='live';i++){
  const r=s.rivals.find(x=>x.active);
  if(!r)break;
  const dx=r.x-s.x,dy=r.y-s.y;
  stepDuel(s,1/120,{turn:dx*s.dir< -25,up:dy<-6,down:dy>6,fire:true,brake:Math.abs(dx)<45,boost:Math.abs(dx)>300});
 }
 return s;
}
describe('Banner Biplane — separate fictional arcade duel mode',()=>{
 it('three fixed duels and all 240 distinct deterministic challenges complete using real game controls',()=>{
  const signatures=new Set();
  for(let mission=0;mission<DUELS.length;mission++){const s=play(createDuel(mission));expect(s.status).toBe('won');expect(s.tagged).toBe(s.level.count);expect(s.score).toBeGreaterThan(500)}
  for(let i=1;i<=DUEL_LIMIT;i++){const course=duelCourse(0,i);signatures.add(JSON.stringify([course.level.len,course.rivals.map(r=>[r.x,r.y,r.left,r.right,r.phase])]));const s=play(createDuel(0,i));expect(s.status).toBe('won');expect(s.tagged).toBe(s.level.count)}
  expect(signatures.size).toBe(DUEL_LIMIT);expect(duelCourse(1,33)).toEqual(duelCourse(1,33));
 });
 it('holding Fire produces visible game shots, tags a flying rival, and awards points',()=>{
  const s=createDuel();stepDuel(s,.01,{fire:true});expect(s.shots.some(q=>q.owner==='pilot')).toBe(true);expect(s.fireFlash).toBeGreaterThan(0);
  for(let i=0;i<200;i++)stepDuel(s,1/120,{fire:true});expect(s.tagged).toBeGreaterThan(0);expect(s.score).toBeGreaterThan(0);expect(s.rivals.some(r=>!r.active)).toBe(true);
 });
 it('releasing Fire stops producing new tokens, and turns are edge-triggered',()=>{
  const s=createDuel();stepDuel(s,.01,{fire:true,turn:true});expect(s.dir).toBe(-1);stepDuel(s,.01,{turn:true});expect(s.dir).toBe(-1);
  for(let i=0;i<30;i++){stepDuel(s,.01,{turn:true});expect(s.events.some(e=>e.type==='fire')).toBe(false)}
  stepDuel(s,.01,{});stepDuel(s,.01,{turn:true});expect(s.dir).toBe(1);
 });
 it('rivals move and emit avoidable orange tokens, and contact consumes hearts with recovery time',()=>{
  const s=createDuel();const first=s.rivals[0],x=first.x;first.clock=0;stepDuel(s,.02);expect(first.x).not.toBe(x);expect(s.shots.some(q=>q.owner==='rival')).toBe(true);
  s.shots.push({x:s.x,y:s.y,dx:0,owner:'rival',ttl:1});stepDuel(s,.01);expect(s.hearts).toBe(2);expect(s.immune).toBeGreaterThan(0);
  s.shots.push({x:s.x,y:s.y,dx:0,owner:'rival',ttl:1});stepDuel(s,.01);expect(s.hearts).toBe(2);
  for(let i=0;i<2;i++){s.immune=0;s.shots.push({x:s.x,y:s.y,dx:0,owner:'rival',ttl:1});stepDuel(s,.01)}
  expect(s.status).toBe('lost');expect(s.hearts).toBe(0);
 });
 it('uses an independent save and leaves original rally simulation unchanged',()=>{
  expect(DUEL_KEY).not.toBe(KEY);expect(readDuelSave({best:[-1,30,Infinity],challenge:999,cleared:-2,challengeBest:11})).toEqual({best:[0,30,0],challenge:DUEL_LIMIT,cleared:0,challengeBest:11});
  const s=create();step(s,.03,{fire:true,up:true});expect(s.rings).toBe(0);expect(s.shots).toBeUndefined();
 });
});
