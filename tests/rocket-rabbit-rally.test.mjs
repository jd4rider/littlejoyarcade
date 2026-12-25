import {describe,it,expect} from 'vitest';import{LEVELS,STEP,FLOOR,PLAYER_H,create,advance,readSave}from '../public/games/rocket-rabbit-rally/engine.mjs';
const steps=(s,n,input)=>{for(let i=0;i<n;i++)advance(s,STEP,input)};
function traverse(level){let s=create(level),jump=0;for(let t=0;t<120*45&&s.status==='live';t++){const p=s.player,l=s.l,b=l.solids.find(b=>b.h>20&&p.x+10>=b.x&&p.x+10<b.x+b.w);if(jump<=0&&p.grounded&&b&&b.x+b.w<l.len&&b.x+b.w-p.x<75)jump=100;advance(s,STEP,{right:true,jump:jump>0,pulse:true});jump--}return s}
describe('Rocket Rabbit Rally',()=>{
for(let i=0;i<3;i++)it('traverses handcrafted world '+i,()=>{let s=traverse(i);expect(s.status).toBe('won');expect(s.health).toBeGreaterThan(0);expect(s.checkpointLit).toBe(true);expect(s.score).toBeGreaterThan(500)});
it('accelerates to running speed and slows when released',()=>{let s=create();steps(s,20,{right:true});expect(s.player.vx).toBeGreaterThan(150);steps(s,40,{});expect(s.player.vx).toBeLessThan(10)});
it('high jump exceeds short hop',()=>{const high=create(),low=create();steps(high,45,{jump:true});steps(low,4,{jump:true});steps(low,41,{});expect(high.player.y).toBeLessThan(low.player.y-30)});
it('jump coyote grace allows late leap',()=>{let s=create();s.player.grounded=false;s.player.coyote=.08;s.player.y=100;advance(s,STEP,{jump:true});expect(s.player.vy).toBeLessThan(-390)});
it('pulse stuns a robot without damage',()=>{let s=create();s.player.x=180;s.robots[0].x=220;steps(s,28,{pulse:true});expect(s.robots[0].stun).toBeGreaterThan(0);expect(s.health).toBe(3);expect(s.score).toBeGreaterThanOrEqual(150)});
it('repeated stuns do not farm score',()=>{let s=create();s.player.x=180;s.robots[0].x=220;steps(s,28,{pulse:true});const score=s.score;steps(s,840,{pulse:true});expect(s.score).toBe(score)});
it('pit fall consumes a heart, resets safely, then ends at zero',()=>{let s=create();for(let i=2;i>=0;i--){s.player.y=270;advance(s,STEP,{});expect(s.health).toBe(i);if(i>0)expect(s.player.x).toBe(30)}expect(s.status).toBe('lost')});
it('checkpoint restores one heart and changes respawn',()=>{let s=create();s.player.x=s.l.checkpoint;s.player.y=FLOOR-PLAYER_H;s.health=1;steps(s,2,{});expect(s.health).toBe(2);expect(s.checkpointLit).toBe(true);s.player.y=270;advance(s,STEP,{});expect(s.player.x).toBe(s.l.checkpoint)});
it('spring launches without holding jump',()=>{let s=create();s.player.x=s.l.springs[0].x;s.player.y=FLOOR-PLAYER_H;steps(s,5,{});expect(s.player.vy).toBeLessThan(-440)});
it('stationary input does not score or win',()=>{let s=create();steps(s,2000,{});expect(s.status).toBe('live');expect(s.score).toBe(0)});
it('validates saves and level bounds',()=>{expect(readSave({unlocked:99,best:[-20,30]})).toEqual({unlocked:3,best:[0,30,0]})});
});
