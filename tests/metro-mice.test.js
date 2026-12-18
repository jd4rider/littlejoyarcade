import { describe,expect,it } from 'vitest';
import {plans,start,step,SAVE_KEY} from '../public/games/metro-mice/traffic.mjs';
describe('Metro Mice railway',()=>{
 it('routes matching shapes through training and unlocks the rush',()=>{
   const r=start();
   for(let i=0;i<60&&r.phase==='play';i++){
    const d=r.trains[0]?.d??r.queue.flat()[0]?.d;
    r.s1=d===0;r.s2=d===2;r.open=[true,true];
    step(r);
   }
   expect(r.phase).toBe('cleared');expect(r.delivered).toBe(3);expect(r.total).toBe(3);
   expect(start(1,r.total).plan.real).toBe(true);expect(SAVE_KEY).toBe('lja-metro-mice-best');
 });
 it('clears every timetable with two ticks of spacing and timed junctions',()=>{
   let total=0;
   for(let level=0;level<plans.length;level++){
     const r=start(level,total);
     for(let beat=0;beat<180&&r.phase==='play';beat++){
       const first=r.trains.find(t=>t.pos===6);
       const second=r.trains.find(t=>t.pos===8&&t.branch===null);
       if(first)r.s1=first.d===0;
       if(second)r.s2=second.d===2;
       const clear=!r.trains.some(t=>t.pos===0);
       const line=r.queue[0][0]?.id < (r.queue[1][0]?.id??Infinity) ? 0 : (r.queue[1].length?1:0);
       r.open=[clear&&line===0,clear&&line===1];
       step(r);
     }
     expect(r.phase).toBe('cleared');expect(r.delivered).toBe(plans[level].service.length);
     expect(r.strikes).toBe(0);total=r.total;
   }
   expect(total).toBe(30);
 });
 it('locks a branch when the tram passes its switch',()=>{
   const r=start();r.s1=true;
   while(!r.trains[0]?.branch)step(r);
   r.s1=false;
   while(!r.delivered)step(r);
   expect(r.delivered).toBe(1);expect(r.strikes).toBe(0);
 });
 it('reports a wrong cheese platform and permits reset',()=>{
   const r=start();for(let i=0;i<16;i++)step(r);
   expect(r.phase).toBe('failed');expect(r.strikes).toBe(1);expect(start().strikes).toBe(0);
 });
 it('detects a simultaneous shared-track entry and can avoid it by holding B',()=>{
   const both=start(1); both.queue=[[{d:0,id:98}],[{d:2,id:99}]]; both.open=[true,true];
   for(let i=0;i<5;i++)step(both);
   expect(both.events).toContain('collision');
   const safe=start(1);safe.queue=[[{d:0,id:98}],[{d:2,id:99}]];safe.open=[true,false];safe.s1=true;
   for(let i=0;i<6;i++)step(safe);
   expect(safe.phase).toBe('play'); expect(safe.queue[1]).toHaveLength(1);
 });
});
