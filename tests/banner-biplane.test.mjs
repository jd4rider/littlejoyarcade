import {describe,it,expect} from 'vitest';
import {create,route,ground,step,readSave,LIMIT} from '../public/games/banner-biplane/engine.mjs';
function pilot(s){const r=s.level.rings.find(r=>!r.got);if(r){const err=r.y-s.y;return {up:err<-6||s.grounded,down:err>6&&!s.grounded,brake:true,turn:Math.abs(r.x-s.x)>18&&(r.x-s.x)*s.dir<0}}const target=s.level.finish+30;return {up:s.x<s.level.finish&&s.y>115,down:s.x>=s.level.finish,brake:true,turn:(s.x<target-20&&s.dir<0)||(s.x>target+85&&s.dir>0)}}
function finish(m,seed){const s=create(m,seed);for(let i=0;i<24000&&s.status==='live';i++)step(s,1/120,pilot(s));return s}
describe('Banner Biplane',()=>{
 it('uses deterministic seeded layouts, all 10,000 have distinct pennant signatures',()=>{const keys=new Set();for(let n=1;n<=LIMIT;n++){const l=route(0,n);keys.add(JSON.stringify([l.len,l.peaks,l.rings]));expect(l.rings.every(r=>r.y<ground(l,r.x)-25)).toBe(true)}expect(keys.size).toBe(LIMIT);expect(route(0,51)).toEqual(route(0,51))});
 it('three fixed missions are fully completable with flight controls',()=>{for(let n=0;n<3;n++){const s=finish(n,0);expect(s.status).toBe('won');expect(s.rings).toBe(s.level.count);expect(s.score).toBeGreaterThan(1000)}});
 it('500 generated routes and 1,000, 5,000, 10,000 clear with an actual input sequence',()=>{for(const n of [...Array.from({length:500},(_,n)=>n+1),1000,5000,10000])expect(finish(0,n).status).toBe('won')});
 it('starts parked, climbs on input, banks and descends',()=>{const s=create();for(let i=0;i<120;i++)step(s,1/120,{up:true});expect(s.grounded).toBe(false);expect(s.y).toBeLessThan(130);const y=s.y;for(let i=0;i<135;i++)step(s,1/120,{down:true,brake:true});expect(s.y).toBeGreaterThan(y)});
 it('turn is edge-triggered rather than repeating while held',()=>{const s=create();step(s,.02,{turn:true});expect(s.dir).toBe(-1);step(s,.02,{turn:true});expect(s.dir).toBe(-1);step(s,.02,{});step(s,.02,{turn:true});expect(s.dir).toBe(1)});
 it('does not award win until both all pennants and landing are true',()=>{const s=create();s.x=s.level.finish+10;s.y=171;s.vy=20;s.grounded=false;step(s,.05,{down:true,brake:true});expect(s.status).toBe('live');expect(s.rings).toBe(0)});
 it('bump loses heart and returns to saved checkpoint; third bump ends flight',()=>{const s=create();s.safeX=100;s.safeY=100;for(let i=1;i<=3;i++){s.x=250;s.y=ground(s.level,s.x);s.vy=60;s.grounded=false;step(s,.02,{down:true});expect(s.hearts).toBe(3-i);if(i<3){expect(s.x).toBe(100);expect(s.y).toBe(100)}}expect(s.status).toBe('lost')});
 it('save normalizes malformed values and bounds selection',()=>{expect(readSave({unlocked:999,route:-2,routesCleared:Infinity,best:[-1,30]})).toEqual({unlocked:3,best:[0,30,0],route:1,routesCleared:0,routeBest:0})});
})
