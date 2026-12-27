export const KEY='lja:banner-biplane:v1';
export const LIMIT=10000, W=320,H=200;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const MISSIONS=[
 {name:'Morning Meadow',color:'meadow',len:930,seed:83},
 {name:'Copper Coast',color:'coast',len:1100,seed:123},
 {name:'Violet Ridge',color:'ridge',len:1260,seed:202}
];
const rng=(seed)=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
export function route(mission=0,seed=0){
 const spec=MISSIONS[clamp(mission,0,2)],n=seed?clamp(Math.floor(seed),1,LIMIT):0,random=rng(n?Math.imul(n,2947853)^0xabbacafe:spec.seed);
 const len=n?930+Math.floor(random()*5)*80:spec.len;
 const count=n?6+Math.floor(random()*3):6+mission;
 const theme=n?['meadow','coast','ridge'][Math.floor(random()*3)]:spec.color;
 const runway=150, finish=len-runway, peaks=[],rings=[];
 for(let i=0;i<count;i++){
  const x=180+(finish-215)*(i/(count-1));
  peaks.push({x:x+(random()-.5)*45,height:14+random()*27});
  rings.push({x,y:57+Math.floor(random()*65),got:false,r:18});
 }
 const level={name:n?'Route '+n:spec.name,theme,len,runway,finish,count,rings,peaks,seed:n};
 for(const r of rings)r.y=Math.min(r.y,ground(level,r.x)-26);return level;
}
export function ground(level,x){
 if(x<=level.runway||x>=level.finish)return 181;
 const ease=Math.min(1,(x-level.runway)/35,(level.finish-x)/35);
 let a=0;for(const p of level.peaks){const d=(x-p.x)/72;a=Math.max(a,p.height*Math.exp(-d*d));}
 return 181-a*Math.max(0,ease);
}
export function create(mission=0,seed=0){
 const level=route(mission,seed);
 return {level,mission,seed:level.seed,x:42,y:172,vx:0,vy:0,dir:1,pitch:0,grounded:true,hearts:3,rings:0,flown:0,score:0,t:0,turnLatch:false,status:'live',events:[],safeX:42,safeY:172};
}
export function readSave(x){let safe=n=>Number.isFinite(n)?clamp(Math.floor(n),0,99999999):0;return {unlocked:clamp(safe(x?.unlocked)||1,1,3),best:MISSIONS.map((_,i)=>safe(x?.best?.[i])),route:clamp(safe(x?.route)||1,1,LIMIT),routesCleared:clamp(safe(x?.routesCleared),0,LIMIT),routeBest:safe(x?.routeBest)}}
export function checkpoint(s){
 s.safeX=clamp(s.x,60,s.level.finish-15);s.safeY=clamp(s.y,32,ground(s.level,s.safeX)-33);
}
export function step(s,dt,input={}){
 if(s.status!=='live'||dt<=0||!Number.isFinite(dt))return;
 dt=Math.min(.05,dt);s.t+=dt;s.events=[];
 if(input.turn&&!s.turnLatch){s.dir=-s.dir;s.vx*=.35;s.events.push({type:'turn',x:s.x,y:s.y})}s.turnLatch=!!input.turn;
 let steering=(input.up?1:0)-(input.down?1:0);
 let speed=input.brake?44:input.boost?120:85;
 const approach=(v,target,k)=>v+(target-v)*Math.min(1,dt*k);
 s.vx=approach(s.vx,s.dir*speed,2.7);
 if(s.grounded){
  if(steering>0&&Math.abs(s.vx)>18){s.grounded=false;s.vy=-52;s.events.push({type:'takeoff',x:s.x,y:s.y})}
  else{s.vy=0;if(s.x>130&&s.x<s.level.finish&&s.dir>0){s.grounded=false;s.vy=-38}}
 }
 if(!s.grounded){
  s.vy=approach(s.vy,steering<0?(input.brake?35:65):steering>0?-83:0,4);
 }
 let nextX=s.x+s.vx*dt,nextY=s.y+s.vy*dt;
 if(nextX<9||nextX>s.level.len-9){s.dir=nextX<9?1:-1;s.vx=s.dir*20;nextX=clamp(nextX,9,s.level.len-9)}
 nextY=Math.max(18,nextY);if(nextY===18)s.vy=Math.max(0,s.vy);
 s.x=nextX;s.y=nextY;s.pitch=approach(s.pitch,clamp(s.vy/115,-.65,.62),7);s.flown+=Math.abs(s.vx*dt);
 for(const ring of s.level.rings){
  if(!ring.got&&Math.hypot(s.x-ring.x,s.y-ring.y)<=ring.r+7){ring.got=true;s.rings++;s.score+=100;s.events.push({type:'ring',x:ring.x,y:ring.y});checkpoint(s)}
 }
 const floor=ground(s.level,s.x)-9;
 if(s.y>=floor){
  const runway=s.x<s.level.runway||s.x>s.level.finish;
  if(runway&&(s.vy<47||s.grounded)){
   const landed=!s.grounded;s.grounded=true;s.y=floor;s.vy=0;
   if(landed)s.events.push({type:'land',x:s.x,y:s.y});
   if(s.x>s.level.finish&&s.rings===s.level.count){s.score+=Math.max(0,Math.floor(1000-s.t*8))+s.hearts*50;s.status='won';s.events.push({type:'win',x:s.x,y:s.y})}
  }else{
   s.hearts--;s.events.push({type:'bump',x:s.x,y:s.y});s.grounded=false;s.vy=0;s.vx=0;
   if(s.hearts<=0){s.hearts=0;s.status='lost'}else{s.x=s.safeX;s.y=s.safeY;s.dir=1}
  }
 }
}
