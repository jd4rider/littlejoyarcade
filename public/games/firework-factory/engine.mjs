import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,rngRange,star,dist} from '../_action-kit/helpers.mjs'
const base={x:180,y:425}
export function create(seed){return {...basic(seed),angle:-Math.PI/2,targets:[],shots:[],next:0,misses:0,combo:0,cool:0,drag:false}}
function fire(s){if(s.cool>0)return;s.shots.push({x:base.x,y:base.y,vx:Math.cos(s.angle)*420,vy:Math.sin(s.angle)*420,life:1.45});s.cool=.24}
export function step(s,i,dt){if(s.done)return;tick(s,dt);s.cool=Math.max(0,s.cool-dt);if(i.hold||i.released){s.angle=clamp(Math.atan2(Math.min(i.y-base.y,-10),i.x-base.x),-Math.PI+.18,-.18)}s.angle=clamp(s.angle+(Number(i.right)-Number(i.left))*2.4*dt,-Math.PI+.18,-.18);if(i.pressed&&i.action)fire(s);if(i.released&&!i.action)fire(s)
 s.next-=dt;if(s.next<=0){s.targets.push({x:rngRange(s,44,316),y:rngRange(s,80,270),life:Math.max(2,4.3-s.score*.06),v:rngRange(s,-16,16),k:Math.floor(s.rng()*4)});s.next=Math.max(.7,1.3-s.score*.018)}
 for(const o of s.targets){o.life-=dt;o.x=clamp(o.x+o.v*dt,25,335);if(o.life<=0&&!o.hit){o.hit=true;s.misses++;s.combo=0;burst(s,o.x,o.y,'#b9a6e1',6)}}
 for(const p of s.shots){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;for(const o of s.targets){if(!o.hit&&!p.hit&&dist(p,o)<24){p.hit=o.hit=true;s.score++;s.combo++;burst(s,o.x,o.y,['#ffadba','#ffe29a','#8ef6d3','#ada8ff'][o.k],36)}}}
 s.targets=s.targets.filter(o=>!o.hit);s.shots=s.shots.filter(p=>!p.hit&&p.life>0&&p.x>-20&&p.x<380&&p.y>12);if(s.score>=20)finish(s,true,'The town is glowing');else if(s.misses>=8)finish(s,false,'Too many lights faded')
}
export function draw(c,s){gradient(c,'#172b58','#643865');dotField(c,0,s.time,'#e8e6fe8b');circle(c,288,71,28,'#f9eabf77');for(let j=0;j<9;j++){let x=j*44-10,h=38+j*21%64;rect(c,x,H-h,38,h,3,j%2?'#3e416f':'#333553');for(let a=0;a<2;a++)for(let b=0;b<3;b++)rect(c,x+8+a*15,H-h+9+b*13,5,7,2,'#ffe7a37f')}
 const cols=['#ffadba','#ffe29a','#8ef6d3','#ada8ff'];for(const o of s.targets){let r=13+3*Math.sin(s.time*6);circle(c,o.x,o.y,25,null,cols[o.k]+'67',2);circle(c,o.x,o.y,r,cols[o.k]+'36');star(c,o.x,o.y,r,cols[o.k],s.time);c.beginPath();c.arc(o.x,o.y,29,-Math.PI/2,-Math.PI/2+TAU*clamp(o.life/4.3,0,1));c.strokeStyle=cols[o.k];c.lineWidth=2;c.stroke()}
 for(let i=1;i<12;i++){let d=i*24;circle(c,base.x+Math.cos(s.angle)*d,base.y+Math.sin(s.angle)*d,2,'#f6dcaa8c')}
 for(const p of s.shots){line(c,p.x,p.y,p.x-p.vx*.055,p.y-p.vy*.055,'#ffcba6',4);circle(c,p.x,p.y,4,'#fff5d4')}
 c.save();c.translate(base.x,base.y);c.rotate(s.angle+Math.PI/2);rect(c,-9,-32,18,38,5,'#c99ad6','#fce5ff');rect(c,-12,-30,24,8,4,'#f7c4d4');c.restore();circle(c,base.x,base.y,18,'#9274b8','#d9c6fe',2);meter(c,'FIREWORKS HIT',s.score,20,'#e9b4f5');text(c,'Faded '+s.misses+'/8',345,23,12,'#f6d4e5','right')
}
