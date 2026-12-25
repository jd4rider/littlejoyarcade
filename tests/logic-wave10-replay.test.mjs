import {describe,it,expect} from 'vitest';
import {games,clone,makeChallenge,challengeIds,MAX_CHALLENGE} from '../public/games/_logic-wave10-kit/engine.mjs';
const key=r=>JSON.stringify([r.goal,r.view(r.initial),r.solution]);
function testRoute(r){
 let s=clone(r.initial);
 expect(r.win(s)).toBe(false);
 for(const a of r.solution){if(r.win(s))break;let controls=r.view(s).flatMap(v=>v.cells||v.groups?.flatMap(x=>x.cells)||[]);expect(controls.some(c=>c.a===a)).toBe(true);let next=r.act(s,a); // a selection can be redundant
  s=next;
 }
 expect(r.win(s)).toBe(true);
}
describe('Logic Wave 10 deterministic replay mode',()=>{
 it('leaves all original campaigns in place and excludes two finite mechanics',()=>{
  expect(challengeIds.length).toBe(14);
  for(const g of Object.values(games))expect(g.rounds.length).toBe(3);
  expect(makeChallenge('sorting-network-studio',0)).toBeNull();
  expect(makeChallenge('eratosthenes-garden',0)).toBeNull();
  for(let i of [-1,MAX_CHALLENGE,1.1,NaN])expect(makeChallenge(challengeIds[0],i)).toBeNull();
 });
 for(const id of challengeIds)it(id+' yields deterministic, varied, genuinely solvable puzzles across tiers',()=>{
  const keys=new Set();
  for(let i=0;i<200;i++){let r=makeChallenge(id,i);keys.add(key(r));testRoute(r)}
  expect(keys.size).toBeGreaterThan(188);
  for(const i of [0,7,8,29,30,999,123456,MAX_CHALLENGE-1]){let r=makeChallenge(id,i);expect(key(makeChallenge(id,i))).toBe(key(r));testRoute(r)}
 });
 it('generated convex geometry remains strictly convex',()=>{
  for(let i=0;i<300;i++){const r=makeChallenge('triangulation-terrace',i);let svg=r.view(r.initial).find(v=>v.type==='svg').t;
   let pts=Array.from(svg.matchAll(/<circle cx="(\d+)" cy="(\d+)"/g),m=>[+m[1],+m[2]]);
   expect(pts.length).toBeGreaterThanOrEqual(5);
   expect(pts.every((a,j)=>{let b=pts[(j+1)%pts.length],c=pts[(j+2)%pts.length];return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>0})).toBe(true)
  }
 });
});
