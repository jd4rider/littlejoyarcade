// Fictional 2D arcade duels. All distances and velocities are screen/world units.
import {route,ground} from './engine.mjs?v=1';
export const DUEL_KEY='lja:banner-biplane-duel:v1';
export const DUEL_LIMIT=240;
export const DUELS=[
 {name:'Meadow Cadet',count:3,seed:15,pace:24,hearts:3},
 {name:'Coastal Ace',count:4,seed:78,pace:30,hearts:2},
 {name:'Ridge Rally',count:5,seed:109,pace:35,hearts:2}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const approach=(v,target,k,dt)=>v+(target-v)*Math.min(1,dt*k);
export function readDuelSave(x){const n=v=>Number.isFinite(v)?clamp(Math.floor(v),0,99999999):0;return {best:DUELS.map((_,i)=>n(x?.best?.[i])),challenge:clamp(n(x?.challenge)||1,1,DUEL_LIMIT),cleared:clamp(n(x?.cleared),0,DUEL_LIMIT),challengeBest:n(x?.challengeBest)}}
export function duelCourse(mission=0,seed=0){
 mission=clamp(Math.floor(mission)||0,0,2);seed=Number.isFinite(seed)?clamp(Math.floor(seed),0,DUEL_LIMIT):0;
 const spec=DUELS[mission],random=rand(seed?Math.imul(seed,2137)^0x4d209a:spec.seed),base=route(mission,seed?seed*37:0);
 const count=seed?3+Math.floor(random()*3):spec.count;
 const level={...base,name:seed?'Air challenge '+seed:spec.name,count,rings:[]};
 // Bounded, handcrafted-style patrols, staggered through the illustrated sky.
 const rivals=Array.from({length:count},(_,i)=>{
  const anchor=i===0?166:290+(i-1)*(level.len-405)/(Math.max(1,count-2));
  const y=i===0?92:55+Math.floor(random()*62),span=42+random()*42;
  return {id:i,x:anchor,y,baseY:y,left:Math.max(72,anchor-span),right:Math.min(level.len-38,anchor+span),dir:-1,vx:0,pitch:0,hp:seed?1+(i===count-1&&seed%3===0?1:0):spec.hearts>2?1:1+(i%2),phase:random()*Math.PI*2,pace:spec.pace+(seed?random()*10:random()*4),clock:1.2+i*.27+random()*.8,flash:0,active:true};
 });
 return {level,rivals};
}
export function createDuel(mission=0,seed=0){
 const {level,rivals}=duelCourse(mission,seed);
 return {level,rivals,mission,seed:level.seed?seed:0,x:58,y:92,vx:42,vy:0,dir:1,pitch:0,grounded:false,hearts:3,rings:0,flown:0,score:0,t:0,turnLatch:false,status:'live',events:[],shots:[],puffs:[],fireClock:0,fireFlash:0,immune:0,tagged:0};
}
function puff(s,x,y,color='#ffe0a5',size=7){s.puffs.push({x,y,color,size,age:0})}
function fire(s,x,y,dir,owner){s.shots.push({x:x+dir*22,y:y-2,dx:dir*(owner==='pilot'?220:112),owner,ttl:1.55});s.events.push({type:owner==='pilot'?'fire':'rival-fire',x,y});puff(s,x+dir*21,y-2,owner==='pilot'?'#fff5be':'#ffd1a4',3)}
function hurt(s,x,y){if(s.immune>0||s.status!=='live')return;s.hearts--;s.immune=1.55;puff(s,x,y,'#ffb58e',12);s.events.push({type:'hurt',x,y});if(s.hearts<=0){s.hearts=0;s.status='lost'}else{s.y=clamp(s.y,32,ground(s.level,s.x)-28);s.vy=-12}}
export function stepDuel(s,dt,input={}){
 if(s.status!=='live'||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(.05,dt);s.t+=dt;s.events=[];s.immune=Math.max(0,s.immune-dt);s.fireFlash=Math.max(0,s.fireFlash-dt);s.fireClock=Math.max(0,s.fireClock-dt);
 if(input.turn&&!s.turnLatch){s.dir*=-1;s.vx*=.28;s.events.push({type:'turn',x:s.x,y:s.y})}s.turnLatch=!!input.turn;
 const move=(input.up?1:0)-(input.down?1:0),speed=input.brake?38:input.boost?108:75;
 s.vx=approach(s.vx,s.dir*speed,3.9,dt);s.vy=approach(s.vy,-move*78,5,dt);
 s.x+=s.vx*dt;s.y+=s.vy*dt;s.y=Math.max(22,s.y);
 if(s.y<=22)s.vy=Math.max(0,s.vy);
 if(s.x<20||s.x>s.level.len-20){s.dir=s.x<20?1:-1;s.x=clamp(s.x,20,s.level.len-20);s.vx=s.dir*24}
 const floor=ground(s.level,s.x)-12;
 if(s.y>=floor){s.y=floor-19;s.vy=-20;hurt(s,s.x,floor)}
 s.pitch=approach(s.pitch,clamp(s.vy/130,-.58,.58),7,dt);s.flown+=Math.abs(s.vx*dt);
 if(input.fire&&s.fireClock<=0){s.fireClock=.23;s.fireFlash=.095;fire(s,s.x,s.y,s.dir,'pilot')}
 // Rival aircraft fly whimsical, predictable circuits; their shots are simply
 // slow, highly visible game tokens. A brief shield lets the pilot recover.
 for(const r of s.rivals){if(!r.active)continue;r.flash=Math.max(0,r.flash-dt);r.clock-=dt;
  r.x+=r.dir*r.pace*dt;
  if(r.x<r.left||r.x>r.right){r.dir=r.x<r.left?1:-1;r.x=clamp(r.x,r.left,r.right)}
  const newY=clamp(r.baseY+Math.sin(s.t*.9+r.phase)*8,32,ground(s.level,r.x)-29);r.pitch=clamp((newY-r.y)*.08,-.35,.35);r.y=newY;
  if(r.clock<=0&&Math.abs(s.x-r.x)<220){r.clock=2.3+.42*(r.id%3);r.flash=.12;fire(s,r.x,r.y,r.dir,'rival')}
  if(Math.hypot(s.x-r.x,s.y-r.y)<20)hurt(s,s.x,s.y)
 }
 for(const q of s.shots){q.x+=q.dx*dt;q.ttl-=dt;if(q.ttl<=0)continue;
  if(q.owner==='pilot'){const r=s.rivals.find(v=>v.active&&Math.abs(v.x-q.x)<17&&Math.abs(v.y-q.y)<12);if(r){q.ttl=0;r.hp--;r.flash=.16;puff(s,r.x,r.y,'#fff0ba',9);s.events.push({type:'tag',x:r.x,y:r.y});s.score+=50;if(r.hp===0){r.active=false;s.tagged++;s.score+=150;s.events.push({type:'rival-down',x:r.x,y:r.y});puff(s,r.x,r.y,'#e8c3a1',16)}}}
  else if(Math.abs(s.x-q.x)<14&&Math.abs(s.y-q.y)<10){q.ttl=0;hurt(s,s.x,s.y)}
 }
 s.shots=s.shots.filter(q=>q.ttl>0&&q.x>0&&q.x<s.level.len);
 for(const p of s.puffs)p.age+=dt;s.puffs=s.puffs.filter(p=>p.age<.43);
 if(s.status==='live'&&s.tagged===s.rivals.length){s.status='won';s.score+=s.hearts*100+Math.max(0,Math.floor(500-s.t*5));s.events.push({type:'win',x:s.x,y:s.y})}
}
