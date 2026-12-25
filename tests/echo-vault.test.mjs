import {describe,it,expect} from 'vitest';
import {LEVELS,fresh,wall,cast,clearAt,path,visible,step,fire,next,angleDiff,restore} from '../public/games/echo-vault/engine.mjs';
const dt=.025;
function simulate(s){
 for(let i=0;i<18000&&s.phase==='play';i++){
  const target=s.enemies.find(e=>e.hp)||s.exit;
  const dx=target.x-s.x,dy=target.y-s.y,d=Math.hypot(dx,dy);
  let face=Math.atan2(dy,dx),forward=0,wantsFire=false;
  if(target.hp&&d<5&&visible(s.level,s.x,s.y,target.x,target.y)){wantsFire=true;}
  else{
    const p=path(s.level,s.x,s.y,target.x,target.y);
    expect(p.length).toBeGreaterThan(0);
    // reach the center of the current tile before turning to the adjacent tile.
    const center=[p[0][0]+.5,p[0][1]+.5],dc=Math.hypot(center[0]-s.x,center[1]-s.y);
    const n=p[1]||p[0];
    let xx=n[0]+.5,yy=n[1]+.5;
    if(p.length>1&&dc>.10&&Math.abs(xx-s.x)>.12&&Math.abs(yy-s.y)>.12){[xx,yy]=center}
    face=Math.atan2(yy-s.y,xx-s.x);forward=1;
  }
  const a=angleDiff(face,s.a),turn=Math.max(-1,Math.min(1,a/(2.25*dt)));
  step(s,dt,{turn,forward:Math.abs(a)<.18?forward:0,fire:wantsFire&&Math.abs(a)<.06});
 }
 return s;
}
describe('Echo Vault',()=>{
for(let i=0;i<LEVELS.length;i++)it('valid connected maze '+i,()=>{
 const l=LEVELS[i],s=fresh(i);expect(l.map.every(r=>r.length===l.map[0].length)).toBe(true);
 for(let x=0;x<l.map[0].length;x++){expect(wall(i,x,0)).toBe(true);expect(wall(i,x,l.map.length-1)).toBe(true)}
 for(const o of [...s.enemies,...s.cells,s.exit]){expect(clearAt(i,o.x,o.y)).toBe(true);expect(path(i,s.x,s.y,o.x,o.y).length).toBeGreaterThan(1)}
});
it('ray DDA hits wall and preserves distance and side',()=>{let r=cast(0,1.5,1.5,1,0);expect(r.distance).toBeCloseTo(3.5);expect(r.mx).toBe(5);expect(r.side).toBe(0);expect(cast(0,1.5,1.5,0,-1).distance).toBeCloseTo(.5)});
it('player does not cross walls',()=>{let s=fresh();for(let i=0;i<160;i++)step(s,.025,{forward:1});expect(s.x).toBeLessThan(4.82);expect(clearAt(s.level,s.x,s.y)).toBe(true)});
it('pulse requires alignment and cannot go through walls',()=>{let s=fresh(),e=s.enemies[0];expect(fire(s)).toBe('select');expect(e.hp).toBe(2);s.x=4.5;s.y=3.5;s.a=0;s.cool=0;expect(fire(s)).toBe('match');expect(e.hp).toBe(1);expect(fire(s)).toBe(null);s.cool=0;expect(fire(s)).toBe('match');expect(e.hp).toBe(0);expect(s.score).toBe(100)});
it('walls occlude enemies even when aligned',()=>{let s=fresh();s.x=4.5;s.y=1.5;s.a=0;s.enemies[0].x=6.5;s.enemies[0].y=1.5;expect(visible(0,s.x,s.y,6.5,1.5)).toBe(false);expect(fire(s)).toBe('select');expect(s.enemies[0].hp).toBe(2)});
it('enemy telegraph gives time to dodge and damage requires visible range',()=>{let s=fresh(),e=s.enemies[0];s.x=e.x-1.5;s.y=e.y;e.cool=0;step(s,.025);expect(e.charge).toBeGreaterThan(0);expect(s.health).toBe(100);for(let i=0;i<33;i++)step(s,.025);expect(s.health).toBe(92)});
it('health cell restores and never reuses',()=>{let s=fresh(),c=s.cells[0];s.health=50;s.x=c.x;s.y=c.y;step(s,.025);expect(s.health).toBe(84);expect(c.used).toBe(true);step(s,.025);expect(s.health).toBe(84)});
it('locked exit does not advance',()=>{let s=fresh();s.x=s.exit.x;s.y=s.exit.y;step(s,.025);expect(s.phase).toBe('play')});
it('save restores valid, rejects malformed or wall placement',()=>{let s=fresh();expect(restore(JSON.stringify(s))).toEqual(s);s.x=0;expect(restore(JSON.stringify(s))).toBe(null);expect(restore('broken')).toBe(null)});
it('full legal run: all 3 authored sectors using ordinary moves and pulse',()=>{let s=fresh();for(let i=0;i<3;i++){simulate(s);console.log('sector',i,s.phase,'hp',s.health,'score',s.score,'time',s.time,'pos',s.x,s.y);expect(s.phase).toBe(i===2?'won':'cleared');expect(s.enemies.every(e=>e.hp===0)).toBe(true);if(i<2)s=next(s)}expect(s.score).toBeGreaterThan(1500)});
});
