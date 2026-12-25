import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#49487d','#22284e');box(c,11,40,318,376,'#8583b7',13);box(c,20,50,300,355,'#243d65',10,'#c8d5f6');for(let i=0;i<12;i++)for(let j=0;j<14;j++)circle(c,28+i*25,60+j*25,.7,'#b8dafa35');
 for(let t of s.targets){if(t.hit){circle(c,t.x,t.y,16,'#243d65','#7ca8a855');text(c,'✓',t.x,t.y,'#8fcec7','bold 13px system-ui')}else{glow(c,t.x,t.y,36,'#d5c4ff55');circle(c,t.x,t.y,16,'#bba8ed33','#dcd1ff');circle(c,t.x,t.y,10,'#a0d9f4aa','#def6fe');circle(c,t.x-3,t.y-3,2,'#fff')}}
 if(s.aim){line(c,s.x,s.y,s.x-s.aim.dx,s.y-s.aim.dy,'#fff5bb',2);circle(c,s.x-s.aim.dx,s.y-s.aim.dy,8,'#fff8bd35','#eddea1');let q={...s,targets:s.targets.map(t=>({...t})),aim:null};if(launch(q,s.aim.dx,s.aim.dy)){for(let n=0;n<160&&!q.rest;n++){step(q,1/120);if(n%12===0)circle(c,q.x,q.y,2.6,'#ceecffbb')}}}
 const g=c.createRadialGradient(s.x-4,s.y-4,1,s.x,s.y,R);g.addColorStop(0,'#fff9df');g.addColorStop(.55,'#a8cfbd');g.addColorStop(1,'#487e93');circle(c,s.x,s.y,R,g,'#dce9d4');
 text(c,s.targets.filter(t=>t.hit).length+'/'+s.targets.length+' RINGS COLLECTED',170,22,'#d1e7fa','bold 12px system-ui');
}
export default {id:'pebble-ricochet',levels,init,step,pointer,key,render,edge:'#272e56',lowerScore:true,score:s=>s.strokes,metric:s=>s.strokes+' strokes',hint:s=>s.rest?'Pull pebble back · arrows + Space':'Rolling…',result:s=>s.strokes+' strokes to collect the rings!'};
