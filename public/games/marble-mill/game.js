import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[
{name:'Birch Mill',start:[42,63],key:[285,127],exit:[292,394],walls:[[12,154,220,14],[108,295,220,14]],gate:[232,154,96,14],route:[[280,70],[285,127],[285,220],[58,220],[58,354],[292,394]]},
{name:'Spiral Works',start:[43,49],key:[291,207],exit:[46,393],walls:[[99,12,15,294],[217,130,15,220],[114,130,103,15]],gate:[12,350,87,14],route:[[47,335],[160,377],[285,377],[291,207],[291,377],[160,377],[46,393]]},
{name:'Copper Gates',start:[42,59],key:[45,377],exit:[292,381],walls:[[12,141,230,14],[95,276,233,14],[12,212,75,13]],gate:[167,337,14,91],route:[[285,60],[285,212],[47,250],[47,377],[292,381]]}
];
const R=9, K=210;
export function init(i){const l=levels[i];return {l,i,x:l.start[0],y:l.start[1],vx:0,vy:0,dx:0,dy:0,keys:new Set(),held:null,gear:false,won:false,time:0,started:false}}
export function tilt(s,x,y){const m=Math.hypot(x,y);s.dx=x/Math.max(1,m);s.dy=y/Math.max(1,m);if(m>.02)s.started=true}
function coll(s,w,axis,prev){let [x,y,a,b]=w;if(s.x+R<=x||s.x-R>=x+a||s.y+R<=y||s.y-R>=y+b)return;if(axis==='x'){s.x=prev<=x?x-R:x+a+R;s.vx*= -.13}else{s.y=prev<=y?y-R:y+b+R;s.vy*= -.13}}
export function step(s,dt){if(s.won)return;if(s.started)s.time+=dt;if(s.held){let dx=s.held.x-s.x,dy=s.held.y-s.y;tilt(s,dx/30,dy/30)}
 s.vx=(s.vx+s.dx*K*dt)*Math.pow(.2,dt);s.vy=(s.vy+s.dy*K*dt)*Math.pow(.2,dt);
 const walls=[...s.l.walls,...(s.gear?[]:[s.l.gate])];
 let old=s.x;s.x=clamp(s.x+s.vx*dt,12+R,W-12-R);for(let w of walls)coll(s,w,'x',old);
 old=s.y;s.y=clamp(s.y+s.vy*dt,12+R,H-12-R);for(let w of walls)coll(s,w,'y',old);
 if(!s.gear&&dist(s.x,s.y,...s.l.key)<20)s.gear=true;
 if(s.gear&&dist(s.x,s.y,...s.l.exit)<19)s.won=true;
}
function pointer(s,type,p){if(type==='down'||type==='move'){s.held=p;tilt(s,(p.x-s.x)/30,(p.y-s.y)/30)}else{s.held=null;tilt(s,0,0)}}
function key(s,k,d){if(d)s.keys.add(k);else s.keys.delete(k);tilt(s,+s.keys.has('ArrowRight')-s.keys.has('ArrowLeft'),+s.keys.has('ArrowDown')-s.keys.has('ArrowUp'))}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#6e513b','#332d30');p.bevel(7,7,320,426,6,'#e7c38b','#b58b5d','#6a4c3a');p.box(12,12,316,416,7,p.grad(12,20,328,420,[[0,'#b68f62'],[.55,'#d4ad78'],[1,'#876344']]),'#6c513b',2);for(let i=0;i<27;i++)p.line(Array.from({length:15},(_,j)=>[16+j*22,17+i*15+Math.sin(j*.67+i)*2]),'#674a361d',1);
 for(let [x,y,w,h] of s.l.walls){p.shadow(x+w/2,y+h/2+3,w*.57,h*.6);p.box(x,y,w,h,3,p.grad(x,y,x,y+h,[[0,'#f5d6a2'],[.35,'#d9ab72'],[1,'#936943']]),'#7d583d');p.line([[x+3,y+2],[x+w-3,y+2]],'#fff4d2',2);p.line([[x+3,y+h-2],[x+w-3,y+h-2]],'#634b3a',2)}
 const [gx,gy,gw,gh]=s.l.gate;if(!s.gear){p.box(gx,gy,gw,gh,3,p.grad(gx,gy,gx+gw,gy+gh,[[0,'#fae4a0'],[.45,'#b78d47'],[1,'#694d35']]),'#624a35');for(let i=0;i<Math.max(gw,gh);i+=9)p.line(gw>gh?[[gx+i,gy+2],[gx+i,gy+gh-2]]:[[gx+2,gy+i],[gx+gw-2,gy+i]],'#fff1a04c',1)}
 const [ex,ey]=s.l.exit;p.ell(ex,ey,19,19,p.rad(ex-5,ey-6,1,ex,ey,21,[[0,'#f6e2ab'],[.4,'#b69a5c'],[1,'#634d36']]),'#f8daa0');p.ell(ex,ey,13,13,s.gear?'#264f49':'#494444','#c5ab68');p.text(s.gear?'EXIT':'LOCK',ex,ey,9,'#ffe9ad');
 if(!s.gear){let [x,y]=s.l.key,spin=v.decor?v.t*1.6:0;p.shadow(x,y+4,18,7);c.save();c.translate(x,y);c.rotate(spin);const teeth=[];for(let j=0;j<32;j++){let a=j*Math.PI/16,r=j%4===0||j%4===3?10:15;teeth.push([r*Math.cos(a),r*Math.sin(a)])}p.poly(teeth,p.grad(-15,-15,15,15,[[0,'#fff2b5'],[.45,'#d5a94c'],[1,'#8f682e']]),'#6b4b30');p.ell(0,0,6,6,'#6b5138','#f7d88e');p.ell(0,0,3,3,'#bd9659');c.restore()}
 p.sphere(s.x,s.y,R,'#effff5','#70d2be','#21566c','#b4f1dc');if(s.dx||s.dy){p.line([[s.x,s.y],[s.x+s.dx*25,s.y+s.dy*25]],'#ffefb5',2);p.ell(s.x+s.dx*25,s.y+s.dy*25,3,3,'#fff5be')}
}
export default {id:'marble-mill',levels,init,step,pointer,key,render,blur:s=>{s.keys.clear();s.held=null;tilt(s,0,0)},edge:'#392f28',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>s.gear?'Gear found':Math.floor(s.time)+' sec',hint:s=>s.gear?'Gate open! Tilt toward the exit':'Hold a direction or arrows · collect gear',result:s=>Math.ceil(s.time)+' seconds through the mill!'};
