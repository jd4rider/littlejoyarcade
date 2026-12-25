import {describe,it,expect} from 'vitest';
import {LEVELS,fresh,wall,cast,clearAt,path,visible,step,fire,next,angleDiff,restore,levelFor,EXPEDITION_LIMIT} from '../public/games/echo-vault/engine.mjs';
const dt=.025;
function simulate(s,shieldThreshold=0){
 for(let i=0;i<18000&&s.phase==='play';i++){
  const shield=s.health<shieldThreshold?s.cells.filter(c=>!c.used).sort((a,b)=>path(s.level,s.x,s.y,a.x,a.y).length-path(s.level,s.x,s.y,b.x,b.y).length)[0]:null;
  const target=shield||s.enemies.find(e=>e.hp)||s.exit;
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

describe('Echo Vault expeditions',()=>{
it('deterministic connected distinct layouts for 300 expedition seeds',()=>{
const layouts=new Set();
for(let n=0;n<300;n++){let i=LEVELS.length+n,l=levelFor(i),s=fresh(i);layouts.add(l.map.join('/'));expect(levelFor(i)).toEqual(l);
for(let o of [...s.enemies,...s.cells,s.exit]){expect(clearAt(i,o.x,o.y)).toBe(true);expect(path(i,s.x,s.y,o.x,o.y).length).toBeGreaterThan(1)}}
expect(layouts.size).toBe(300);
});
it('ordinary input can clear early and late generated sectors',()=>{
for(let n of [0,1,2,3,4,5,7,10,19,20,21,30,39,40,50,59,60,70,100,1000,2222,5000,8888,9999]){
let s=fresh(LEVELS.length+n);simulate(s);expect(s.phase,'expedition '+(n+1)+' health '+s.health+' x '+s.x+' y '+s.y).toBe(n===EXPEDITION_LIMIT-1?'won':'cleared');expect(s.enemies.every(e=>!e.hp)).toBe(true);
expect(restore(JSON.stringify(s))).toEqual(s);
}
});
it('a demanding later route clears with ordinary movement to shield cells',()=>{let s=fresh(LEVELS.length+8910);simulate(s,80);expect(s.phase).toBe('cleared');expect(s.health).toBeGreaterThan(0);expect(s.cells.some(c=>c.used)).toBe(true)});
it('advances to another generated sector and keeps campaign endpoint',()=>{expect(next(fresh(2)).level).toBe(2);expect(next(fresh(3)).level).toBe(4);expect(next(fresh(LEVELS.length+EXPEDITION_LIMIT-1)).level).toBe(LEVELS.length+EXPEDITION_LIMIT-1);expect(levelFor(LEVELS.length+EXPEDITION_LIMIT)).toBeUndefined()});
});
