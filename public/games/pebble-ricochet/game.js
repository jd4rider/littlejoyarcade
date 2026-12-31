import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'Blue Lagoon',start:[170,360],targets:[[170,103],[294,253]]},{name:'Moon Pool',start:[170,356],targets:[[61,106],[281,142],[170,224]]},{name:'Crystal Bay',start:[170,364],targets:[[52,83],[291,93],[291,319],[75,240]]}];
const R=9,TL=20,TR=320,TT=50,TB=405,fric=-1.25;
export function init(i){const l=levels[i];return {l,i,x:l.start[0],y:l.start[1],vx:0,vy:0,targets:l.targets.map(([x,y])=>({x,y,hit:false})),strokes:0,rest:true,won:false,aim:null,drag:false}}
export function launch(s,dx,dy){if(!s.rest||s.won||Math.hypot(dx,dy)<7)return false;let k=Math.min(6,550/Math.hypot(dx,dy));s.vx=dx*k;s.vy=dy*k;s.rest=false;s.strokes++;s.aim=null;s.drag=false;return true}
export function step(s,dt){if(s.rest||s.won)return;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.x<TL+R){s.x=TL+R;s.vx=Math.abs(s.vx)*.86}if(s.x>TR-R){s.x=TR-R;s.vx=-Math.abs(s.vx)*.86}
 if(s.y<TT+R){s.y=TT+R;s.vy=Math.abs(s.vy)*.86}if(s.y>TB-R){s.y=TB-R;s.vy=-Math.abs(s.vy)*.86}
 s.vx*=Math.exp(fric*dt);s.vy*=Math.exp(fric*dt);
 for(let t of s.targets)if(!t.hit&&dist(s.x,s.y,t.x,t.y)<21)t.hit=true;
 if(s.targets.every(t=>t.hit)){s.won=true;s.rest=true}
 if(Math.hypot(s.vx,s.vy)<10){s.vx=s.vy=0;s.rest=true}
}
function cap(dx,dy){const m=Math.hypot(dx,dy),k=m>92?92/m:1;return {dx:dx*k,dy:dy*k}}
function pointer(s,t,p){if(!s.rest)return;if(t==='down'&&dist(s.x,s.y,p.x,p.y)<35){s.drag=true;s.aim={dx:0,dy:0}}if(s.drag&&t==='move')s.aim=cap(s.x-p.x,s.y-p.y);if(s.drag&&t==='up'){const a=cap(s.x-p.x,s.y-p.y);launch(s,a.dx,a.dy);s.drag=false;s.aim=null}if(t==='cancel'){s.drag=false;s.aim=null}}
function key(s,k,d){if(!d||!s.rest)return;if(k===' '||k==='Enter'){if(s.aim)launch(s,s.aim.dx,s.aim.dy);return}if(k==='Escape'){s.aim=null;return}let a=s.aim||{dx:0,dy:-50};a.dx+=(+(k==='ArrowRight')-+(k==='ArrowLeft'))*6;a.dy+=(+(k==='ArrowDown')-+(k==='ArrowUp'))*6;s.aim=cap(a.dx,a.dy)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#416f83','#294155');p.bevel(11,41,314,375,5,'#d0dbe0','#7997a4','#4f7188','#2f4c65');p.box(20,50,300,355,10,'#244e69','#b9e0dd',2);p.water(20,50,300,355,v.decor?v.t:0,'#225b77');p.c.save();p.c.beginPath();p.c.roundRect(20,50,300,355,8);p.c.clip();for(let j=0;j<13;j++){let x=27+(j*71)%285,y=60+(j*47)%338;p.ell(x,y,5+j%4,2+j%3,'#9ed9c62a');}
 for(let t of s.targets){p.shadow(t.x,t.y+4,19,8);if(t.hit){p.ell(t.x,t.y,16,13,'#377e8380','#92d4bf',1.7);p.text('✓',t.x,t.y,14,'#d0f7d8')}else{p.ell(t.x,t.y,17,13,p.grad(t.x-14,t.y-10,t.x+15,t.y+12,[[0,'#fff0ae'],[.44,'#d6b76e'],[1,'#805c3b']]),'#ffe5ab',1.6);p.ell(t.x,t.y,10,7,'#4c9c9c','#d3e4b0',1.7);p.ell(t.x-5,t.y-5,3,1.2,'#fff3c7')}}
 if(s.aim){p.line([[s.x,s.y],[s.x-s.aim.dx,s.y-s.aim.dy]],'#fff5bb',2);p.ell(s.x-s.aim.dx,s.y-s.aim.dy,8,8,'#fff8bd35','#eddea1');let q={...s,targets:s.targets.map(t=>({...t})),aim:null};if(launch(q,s.aim.dx,s.aim.dy)){for(let n=0;n<160&&!q.rest;n++){step(q,1/120);if(n%12===0)p.ell(q.x,q.y,2.6,2.6,'#e3ffefbb')}}}
 if(v.decor&&!s.rest){let speed=Math.hypot(s.vx,s.vy);for(let j=1;j<4;j++){let x=s.x-s.vx/(speed||1)*j*8,y=s.y-s.vy/(speed||1)*j*8;p.ell(x,y,9+j*2,4+j,null,'#daf7e75e',1)}}
 p.sphere(s.x,s.y,R+1,'#f0fff1','#9bbdb7','#456d7b','#dce7c9');p.ell(s.x-3,s.y-4,1.8,1.2,'#ffffff9c');p.c.restore();p.badge(s.targets.filter(t=>t.hit).length+'/'+s.targets.length+' RINGS COLLECTED',170,22,199,'#d7eede');
}
export default {id:'pebble-ricochet',levels,init,step,pointer,key,render,edge:'#272e56',lowerScore:true,score:s=>s.strokes,metric:s=>s.strokes+' strokes',hint:s=>s.rest?'Pull pebble back · arrows + Space':'Rolling…',result:s=>s.strokes+' strokes to collect the rings!'};
