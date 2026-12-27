import {describe,it,expect} from 'vitest';
import {COLS,ROWS,LEVELS,DIRS,id,neighbor,maze,reachable,create,step,steer,retry,next,interval,loadSave} from '../public/games/nibble-circuit/engine.mjs';
const dirs=Object.keys(DIRS);
function route(s){
 const q=[[s.body[0],[]]],seen=new Set([s.body[0]]),blocked=new Set([...s.walls,...s.body.slice(1,-1)]);
 for(let i=0;i<q.length;i++){const[c,p]=q[i];if(c===s.food)return p;for(const d of dirs){const n=neighbor(c,d);if(n>=0&&!seen.has(n)&&!blocked.has(n)){seen.add(n);q.push([n,[...p,d]])}}}
 return null;
}
describe('Nibble Circuit',()=>{
 it('keeps the opening runway and first numbered pellet free',()=>{
  const s=create(1);expect(s.body).toEqual([id(3,2),id(2,2),id(1,2)]);expect(s.food).toBe(id(6,2));expect(s.walls).toEqual([]);
 });
 it('grows exactly once per collected numbered pellet and awards the displayed value',()=>{
  const s=create();s.status='playing';expect(step(s)).toBe('move');expect(step(s)).toBe('move');expect(step(s)).toBe('eat');expect(s.body).toHaveLength(4);expect(s.number).toBe(2);expect(s.score).toBe(10);expect(s.body).not.toContain(s.food);
 });
 it('rejects same or reverse direction and caps queued corners',()=>{
  const s=create();expect(steer(s,'left')).toBe(false);expect(steer(s,'right')).toBe(false);expect(steer(s,'up')).toBe(true);expect(steer(s,'down')).toBe(false);expect(steer(s,'left')).toBe(true);expect(steer(s,'down')).toBe(false);s.status='playing';step(s);expect(s.dir).toBe('up');step(s);expect(s.dir).toBe('left');
 });
 it('loses a heart on boundary, obstacle and body collisions; practice does not',()=>{
  for(const mode of ['journey','practice']){
   const s=create(1,mode);s.status='playing';s.body=[id(0,2),id(1,2),id(2,2)];s.dir='left';expect(step(s)).toBe('crashed');expect(s.lives).toBe(mode==='journey'?2:3);expect(retry(s).status).toBe('ready');expect(retry(s).body).toHaveLength(3);
  }
  const s=create();s.status='playing';s.walls=[id(4,2)];expect(step(s)).toBe('crashed');
  const t=create();t.status='playing';t.body=[id(4,4),id(4,3),id(3,3),id(3,4),id(3,5)];t.dir='left';expect(step(t)).toBe('crashed');
 });
 it('ends the run on the last heart; moving into the departing tail is legal',()=>{
  const s=create(1,'journey','classic',0,1);s.status='playing';s.body=[id(0,2),id(1,2),id(2,2)];s.dir='left';expect(step(s)).toBe('over');expect(s.lives).toBe(0);
  const t=create();t.status='playing';t.body=[id(4,4),id(4,3),id(3,3),id(3,4)];t.dir='left';expect(step(t)).toBe('move');
 });
 it('has repeatable connected dead-end-free stage layouts and different stage shapes',()=>{
  let sigs=new Set();for(let j=0;j<300;j++){const level=1+Math.floor(j*(LEVELS-1)/299),w=maze(level),set=new Set(w);expect(w).toEqual(maze(level));expect(reachable(id(3,2),set).size).toBe(COLS*ROWS-set.size);expect(w).not.toContain(id(6,2));for(let c=0;c<COLS*ROWS;c++)if(!set.has(c))expect(dirs.filter(d=>{const n=neighbor(c,d);return n>=0&&!set.has(n)}).length).toBeGreaterThanOrEqual(2);sigs.add(w.join(','))}
  expect(sigs.size).toBeGreaterThan(250);
 });
 it('completes 250 representative numbered stages through legal engine inputs',()=>{
  for(let j=0;j<250;j++){const level=1+Math.floor(j*(LEVELS-1)/249);let s=create(level,'practice'),tries=0;
   while(s.status!=='clear'&&tries++<12){
    if(s.status!=='ready')s=retry(s);s.status='playing';let attempts=0;
    while(s.status==='playing'&&attempts++<20){const p=route(s);if(!p?.length)break;for(const d of p){steer(s,d);const e=step(s);if(e==='crashed'||e==='over')break}}
   }
   expect(s.status,'stage '+level).toBe('clear');expect(s.body).toHaveLength(12);expect(s.score).toBe(550);expect(next(s).level).toBe(level===LEVELS?1:level+1);expect(next(s).score).toBe(550);
  }
 });
 it('has bounded difficulty, pause no-op, and reliable preferences',()=>{
  expect(interval(create(10000,'journey','swift'))).toBeLessThan(interval(create(1,'journey','gentle')));expect(interval(create(10000,'journey','swift'))).toBeGreaterThanOrEqual(95);
  const s=create();expect(step(s)).toBe('idle');expect(loadSave({getItem:()=>'{bad'}).best).toBe(0);expect(loadSave({getItem:()=>JSON.stringify({best:123,level:99999,mode:'practice',speed:'gentle'})})).toMatchObject({best:123,level:10000,mode:'practice',speed:'gentle'});
 });
});
