import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#527e9f','#21435c');for(let i=0;i<5;i++){let x=(i*93+70)%340,y=40+i*52;for(let j=0;j<3;j++)circle(c,x+j*13,y,(j===1?20:14),'#e4f6ff14')}
 const [tx,tw,lift]=s.l.thermal;for(let i=0;i<tw*2;i+=10){let x=tx-tw+i;line(c,x,355,x,65,'#f7e7b122',1);for(let y=100;y<350;y+=58){line(c,x,y+8,x,y-4,'#fbe3a455',2);line(c,x,y-4,x-3,y,'#fbe3a455',1);line(c,x,y-4,x+3,y,'#fbe3a455',1)}}
 box(c,0,floor,340,60,'#5d876b',0);box(c,0,floor,340,8,'#c2d2a1',2);
 const [x,w]=s.l.target;box(c,x-w/2,floor-1,w,9,'#f8d083',3);for(let j=x-w/2;j<x+w/2;j+=12)line(c,j,floor+7,j+7,floor+14,'#f7e0a9',2);text(c,'RUNWAY',x,floor+28,'#f7e3b2','bold 10px system-ui');
 for(let i=1;i<s.trail.length;i++)line(c,...s.trail[i-1],...s.trail[i],'#dbf4ff66',1.4);
 if(s.aim){line(c,s.x,s.y,s.x-s.aim.dx,s.y-s.aim.dy,'#ffdf8d',2);circle(c,s.x-s.aim.dx,s.y-s.aim.dy,8,'#ffe7af33','#ffdf8d');let q={...s,trail:[]};if(launch(q,s.aim.dx,s.aim.dy))for(let i=0;i<186&&!q.won&&!q.miss;i++){step(q,1/120);if(i%12===0)circle(c,q.x,q.y,2,'#e9f3ffc0')}}
 c.save();c.translate(s.x,s.y);c.rotate(s.rest?-.2:Math.atan2(s.vy*.45,s.vx||1));c.beginPath();c.moveTo(15,0);c.lineTo(-16,-10);c.lineTo(-8,0);c.lineTo(-16,10);c.closePath();c.fillStyle='#f9edce';c.fill();c.strokeStyle='#b7d9e7';c.stroke();line(c,-8,0,15,0,'#c9bb8c',1);c.restore();
 text(c,'WIND '+(s.l.wind>=0?'→ ':'← ')+Math.abs(s.l.wind),170,22,'#dbedfa','bold 12px system-ui');
 if(s.miss>0)text(c,'TRY ANOTHER LAUNCH ANGLE',170,48,'#ffdd9f','bold 11px system-ui');
}
export default {id:'paper-glider-lab',levels,init,step,pointer,key,render,edge:'#233f58',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' flights',hint:s=>s.rest?'Drag glider back · arrows + Space':'Use the runway and warm air columns',result:s=>'Landed in '+s.attempts+' flights!'};
