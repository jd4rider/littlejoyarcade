import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#73563d','#3c3028');box(c,7,7,326,426,'#c49b63',12,'#e8c388');box(c,12,12,316,416,'#9b7347',6);for(let i=0;i<20;i++)line(c,16,18+i*21,324,12+i*21,'#d6b68122',1);
 for (let [x,y,w,h] of s.l.walls){box(c,x+2,y+4,w,h,'#4d3a2c66',4);box(c,x,y,w,h,'#e0b985',3,'#886641')}
 const [gx,gy,gw,gh]=s.l.gate;if(!s.gear){box(c,gx,gy,gw,gh,'#6d5937',3,'#f1cb73');line(c,gx+4,gy+gh/2,gx+gw-4,gy+gh/2,'#f5db90',2)}
 const [ex,ey]=s.l.exit;glow(c,ex,ey,35,s.gear?'#f1d88d99':'#0004');circle(c,ex,ey,16,'#3f5138',s.gear?'#f7d876':'#87836a');text(c,s.gear?'EXIT':'LOCK',ex,ey,'#ffe9ad','bold 10px system-ui');
 if(!s.gear){let [x,y]=s.l.key;glow(c,x,y,30,'#ffdd8055');for(let i=0;i<8;i++){let a=i*Math.PI/4;box(c,x+Math.cos(a)*12-3,y+Math.sin(a)*12-3,6,6,'#f0d278',1)}circle(c,x,y,10,'#efd883','#9c783f');circle(c,x,y,4,'#8c6e44')}
 circle(c,s.x+2,s.y+4,10,'#0005');const g=c.createRadialGradient(s.x-4,s.y-5,1,s.x,s.y,R);g.addColorStop(0,'#f9ffe6');g.addColorStop(.4,'#94c7c0');g.addColorStop(1,'#265f67');circle(c,s.x,s.y,R,g,'#205b62');
 if(s.dx||s.dy){line(c,s.x,s.y,s.x+s.dx*25,s.y+s.dy*25,'#fff3b5',2);circle(c,s.x+s.dx*25,s.y+s.dy*25,3,'#fff3b5')}
}
export default {id:'marble-mill',levels,init,step,pointer,key,render,blur:s=>{s.keys.clear();s.held=null;tilt(s,0,0)},edge:'#392f28',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>s.gear?'Gear found':Math.floor(s.time)+' sec',hint:s=>s.gear?'Gate open! Tilt toward the exit':'Hold a direction or arrows · collect gear',result:s=>Math.ceil(s.time)+' seconds through the mill!'};
