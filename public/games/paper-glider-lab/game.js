import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'Morning Air',wind:8,thermal:[168,47,31],target:[238,70]},{name:'Crosswind',wind:-28,thermal:[180,53,48],target:[275,60]},{name:'Golden Drift',wind:24,thermal:[150,44,55],target:[283,48]}];
const floor=380;
export function init(i){return {i,l:levels[i],x:70,y:300,vx:0,vy:0,rest:true,attempts:0,won:false,drag:false,aim:null,trail:[],miss:0,t:0}}
export function launch(s,dx,dy){if(!s.rest||s.won||Math.hypot(dx,dy)<8)return false;let k=Math.min(3.2,260/Math.hypot(dx,dy));s.vx=dx*k;s.vy=dy*k;s.attempts++;s.rest=false;s.aim=null;s.drag=false;s.trail=[];s.t=0;return true}
const start=(s)=>{s.x=70;s.y=300;s.vx=s.vy=0;s.rest=true;s.trail=[];s.miss=0};
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0)start(s);return}if(s.rest)return;
 s.t+=dt;const [tx,tw,lift]=s.l.thermal,thermal=Math.max(0,1-Math.abs(s.x-tx)/tw)*lift;
 // A level glider carries forward momentum; airspeed generates lift against gravity.
 const air=s.vx-s.l.wind;
 s.vx+=(s.l.wind-s.vx)*.44*dt;
 s.vy+=(145-Math.min(102,Math.abs(air)*.58)-thermal-s.vy*.42)*dt;
 s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.floor(s.t*22)!==Math.floor((s.t-dt)*22))s.trail.push([s.x,s.y]);if(s.trail.length>80)s.trail.shift();
 if(s.y>=floor-6&&s.vy>=0){s.y=floor-6;let [x,w]=s.l.target;if(Math.abs(s.x-x)<w/2-3&&Math.abs(s.vy)<135){s.won=true;s.rest=true}else s.miss=.7}
 if(s.x<0||s.x>W||s.y<0||s.t>10)s.miss=.7;
}
function cap(dx,dy){let m=Math.hypot(dx,dy);const k=m>80?80/m:1;return {dx:dx*k,dy:dy*k}}
function pointer(s,t,p){if(!s.rest)return;if(t==='down'&&dist(s.x,s.y,p.x,p.y)<33){s.drag=true;s.aim={dx:0,dy:0}}if(s.drag&&t==='move')s.aim=cap(s.x-p.x,s.y-p.y);if(s.drag&&t==='up'){let a=cap(s.x-p.x,s.y-p.y);launch(s,a.dx,a.dy);s.drag=false;s.aim=null}if(t==='cancel'){s.drag=false;s.aim=null}}
function key(s,k,d){if(!d||!s.rest)return;if(k===' '||k==='Enter'){if(s.aim)launch(s,s.aim.dx,s.aim.dy);return}if(k==='Escape'){s.aim=null;return}let a=s.aim||{dx:45,dy:-35};a.dx+=(+(k==='ArrowRight')-+(k==='ArrowLeft'))*5;a.dy+=(+(k==='ArrowDown')-+(k==='ArrowUp'))*5;s.aim=cap(a.dx,a.dy)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#96c7e0','#5e9a97');p.ell(284,52,29,29,'#ffebae');for(let j=0;j<5;j++)p.cloud(((j*88+24+(v.decor?v.t*8:0))%390)-20,52+j*47,.72+j*.08);p.mountains();p.hills(['#a3bea2','#76a384','#5b9676'],[267,326,367]);for(let j=0;j<8;j++)p.pine(18+j*45,383,32+(j*17)%35,'#507c61');
 const [tx,tw,lift]=s.l.thermal;p.c.save();p.c.fillStyle=p.grad(tx-tw,0,tx+tw,0,[[0,'#fff7c000'],[.5,'#fdf1b73a'],[1,'#fff4bc00']]);p.c.fillRect(tx-tw,64,tw*2,291);for(let i=0;i<tw*2;i+=13){let x=tx-tw+i;for(let y=100;y<350;y+=58){let yy=y-(v.decor?(v.t*17)%20:0);p.line([[x,yy+8],[x,yy-4],[x-3,yy]],'#fff3a5a9',1.6);p.line([[x,yy-4],[x+3,yy]],'#fff3a5a9',1)}}p.c.restore();
 p.bevel(0,floor,334,60,6,'#b6d386','#619578','#4f735d');const [x,w]=s.l.target;p.box(x-w/2,floor-1,w,10,3,'#b5b5a2','#f9d083',2);p.line([[x-w/2+3,floor+3],[x+w/2-3,floor+3]],'#fff0bc',2,[7,7]);p.text('RUNWAY',x,floor+25,10,'#f7e4b6');
 for(let i=1;i<s.trail.length;i++)p.line([s.trail[i-1],s.trail[i]],'#e7f8ef9c',1.4,[2,3]);
 if(s.aim){p.line([[s.x,s.y],[s.x-s.aim.dx,s.y-s.aim.dy]],'#ffe09b',2);p.ell(s.x-s.aim.dx,s.y-s.aim.dy,8,8,'#ffe7af33','#ffdf8d');let q={...s,trail:[]};if(launch(q,s.aim.dx,s.aim.dy))for(let i=0;i<186&&!q.won&&!q.miss;i++){step(q,1/120);if(i%12===0)p.ell(q.x,q.y,2,2,'#f5ffefc0')}}
 c.save();c.translate(s.x,s.y);c.rotate(s.rest?-.2:Math.atan2(s.vy*.45,s.vx||1));p.poly([[-23,-12],[23,0],[-21,15],[-7,1]],'#eaf4dd','#a4c1b7',1.2);p.poly([[-23,-12],[23,0],[-6,0]],'#fff9e3');p.poly([[-6,0],[23,0],[-21,15]],'#a4c3bc');p.poly([[-6,0],[-6,6],[-21,15]],'#d9e8d7');p.line([[-6,0],[23,0]],'#789ca3',1);c.restore();
 p.badge('WIND '+(s.l.wind>=0?'→ ':'← ')+Math.abs(s.l.wind),170,22,128,'#e6f6fc');if(s.miss>0)p.badge('TRY ANOTHER LAUNCH ANGLE',170,49,236,'#ffdfad');
}
export default {id:'paper-glider-lab',levels,init,step,pointer,key,render,edge:'#233f58',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' flights',hint:s=>s.rest?'Drag glider back · arrows + Space':'Use the runway and warm air columns',result:s=>'Landed in '+s.attempts+' flights!'};
