import {describe,it,expect} from 'vitest';
import {create,advance,spawn,submit,eligibleLane,makeEquation,travelTime,SPEEDS,OPS,CAPACITY,MAX_LEVEL,normalizeSettings,normalizeSave,scoreKey,liveEquations} from '../public/games/funnel-and-pail-math/engine.mjs';
const verify=d=>{
 expect(Number.isInteger(d.answer)).toBe(true);expect(d.answer).toBeGreaterThanOrEqual(0);expect(d.answer).toBeLessThan(1000);
 const expected=d.op==='add'?d.a+d.b:d.op==='subtract'?d.a-d.b:d.op==='multiply'?d.a*d.b:d.a/d.b;
 expect(d.answer).toBe(expected);if(d.op==='divide'){expect(d.b).toBeGreaterThanOrEqual(2);expect(d.a%d.b).toBe(0)}if(d.op==='subtract')expect(d.a).toBeGreaterThanOrEqual(d.b);
};
describe('Funnel & Pail Math',()=>{
 it('supports six progressively faster paces and five operation choices',()=>{
  expect(SPEEDS).toHaveLength(6);expect(OPS.map(x=>x.id)).toEqual(['mixed','add','subtract','multiply','divide']);
  for(let i=1;i<6;i++)expect(travelTime(create({speed:i}))).toBeLessThan(travelTime(create({speed:i-1})));
 });
 it('normalizes corrupt preferences and best scores without losing valid data',()=>{
  expect(normalizeSettings({speed:99,op:'invalid'})).toEqual({speed:5,op:'mixed'});
  const d=normalizeSave({settings:{speed:1,op:'divide'},bests:{'divide:1':243.8,'mixed:2':-5,'add:0':'oops',unexpected:999}});
  expect(d.settings).toEqual({speed:1,op:'divide'});expect(d.bests).toEqual({'divide:1':243});expect(scoreKey(d.settings)).toBe('divide:1')
 });
 for(const op of OPS){
  it(op.id+' equations are valid whole-number arithmetic across levels',()=>{
   for(let seed=1;seed<=20;seed++){let s=create({op:op.id,speed:2},seed);for(let l=1;l<=MAX_LEVEL;l++){s.level=l;for(let n=0;n<20;n++){let d=makeEquation(s);verify(d);if(op.id!=='mixed')expect(d.op).toBe(op.id)}}}
  })
 }
 it('spawns across all four lanes with readable spacing and no more than two cards per lane',()=>{
  let s=create({speed:0},42);advance(s,3.1);
  expect(new Set(s.drops.map(d=>d.lane)).size).toBe(4);
  for(let d of s.drops)expect(d.y).toBeLessThan(1);
  for(let i=0;i<100;i++){advance(s,.2);for(let lane=0;lane<4;lane++){const drops=s.drops.filter(d=>d.lane===lane);expect(drops.length).toBeLessThanOrEqual(2)}}
 });
 it('can safely configure one equation per lane for short portrait courts',()=>{
  let s=create({speed:5},42);s.maxPerLane=1;for(let n=0;n<300;n++){advance(s,.08);for(let lane=0;lane<4;lane++)expect(s.drops.filter(d=>d.lane===lane).length).toBeLessThanOrEqual(1)}
 });
 it('accepts the correct answer and scores; a nonmatching answer does not clear a drop or fill a pail',()=>{
  let s=create({},42);let d=spawn(s);const r=submit(s,String(d.answer));expect(r.kind).toBe('correct');expect(s.correct).toBe(1);expect(s.score).toBeGreaterThan(0);expect(s.drops).toHaveLength(0);
  d=spawn(s);let wrong=submit(s,d.answer+500);expect(wrong.kind).toBe('wrong');expect(s.drops).toHaveLength(1);expect(s.buckets).toEqual([0,0,0,0]);expect(s.streak).toBe(0);
 });
 it('chooses the equation due to hit its bucket first when answers match',()=>{
  let s=create({op:'add'},1);s.drops=[{id:1,lane:0,y:.5,travel:10,answer:6,text:'3 + 3'},{id:2,lane:1,y:.4,travel:5,answer:6,text:'4 + 2'}];
  let r=submit(s,6);expect(r.drop.id).toBe(2);expect(s.drops.map(d=>d.id)).toEqual([1]);
 });
 it('handles zero, leading zeroes, empty and invalid entries',()=>{
  let s=create({},1);s.drops=[{id:1,lane:0,y:.1,travel:10,answer:0,text:'5 − 5'}];
  expect(submit(s,'').kind).toBe('empty');expect(submit(s,'-1').kind).toBe('empty');expect(submit(s,'1000').kind).toBe('empty');expect(submit(s,'00').kind).toBe('correct')
 });
 it('adds a missed equation to its bucket, closes a full pail and never spawns into it again',()=>{
  let s=create({speed:5},1);s.spawnClock=999;
  for(let i=0;i<CAPACITY;i++){s.drops=[{id:i+1,lane:0,y:.999,travel:1,answer:5,text:'2 + 3'}];advance(s,.04)}
  expect(s.buckets[0]).toBe(CAPACITY);expect(s.fullCount).toBe(1);expect(eligibleLane(s,0)).toBe(false);expect(s.done).toBe(false);
  s.nextLane=0;expect(spawn(s).lane).not.toBe(0)
 });
 it('only ends once every bucket is full; idle round ends consistently',()=>{
  for(let speed=0;speed<6;speed++){
   let s=create({speed},42);
   for(let n=0;n<2000&&!s.done;n++){advance(s,.25);if(!s.done)expect(s.fullCount).toBeLessThan(4)}
   expect(s.done).toBe(true);expect(s.buckets).toEqual([4,4,4,4]);expect(s.missed).toBe(16);expect(s.score).toBe(0);expect(submit(s,1).kind).toBe('over')
  }
 });
 it('raises the skill level every eight correct answers and makes new drops faster',()=>{
  let s=create({speed:2,op:'multiply'},42),t=travelTime(s);
  for(let n=0;n<8;n++){let d=spawn(s);expect(submit(s,d.answer).kind).toBe('correct')}
  expect(s.level).toBe(2);expect(travelTime(s)).toBeLessThan(t);expect(s.streak).toBe(8);
  for(let n=0;n<100;n++){let d=spawn(s);submit(s,d.answer)}
  expect(s.level).toBe(MAX_LEVEL)
 });
 for(let speed=0;speed<6;speed++)it('all modes are playable to level cap at speed '+(speed+1),()=>{
  for(const op of OPS)for(let seed=1;seed<=5;seed++){
   let s=create({speed,op:op.id},seed);
   for(let n=0;n<40000&&s.correct<96&&!s.done;n++){advance(s,.1);if(n%3===0&&s.drops.length){let d=liveEquations(s).sort((a,b)=>b.y-a.y)[0];submit(s,d.answer)}}
   expect(s.done).toBe(false);expect(s.correct).toBe(96);expect(s.level).toBe(MAX_LEVEL);expect(s.buckets).toEqual([0,0,0,0]);expect(s.bestStreak).toBe(96)
  }
 });
});
