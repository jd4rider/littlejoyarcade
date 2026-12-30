export const SAVE='lja:kindred-clinic:v1',W=360,H=480,COUNT=120;
export const RECEPTION={x:180,y:429},TONIC={x:73,y:380},EXPAND={x:286,y:375},PACK={x:286,y:433};
export const SPOTS=[{x:65,y:101,sx:113},{x:295,y:101,sx:247},{x:65,y:194,sx:113},{x:295,y:194,sx:247},{x:65,y:287,sx:113},{x:295,y:287,sx:247}];
export const ROOM_NAMES=['Candlewick Ward','Willow Hall','Amber Infirmary','Rose Lantern','Silverleaf Room','Bluebell House','Morningstar Ward','Juniper Hall'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rng=seed=>{let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const empty=()=>({patient:null,left:0,phase:'empty',progress:0,coins:0});
export const bagCapacity=s=>4+s.pack*3;
export const speed=s=>158+s.pack*13;
export const expandCost=s=>s.open>=6?null:8+Math.max(0,s.open-2)*3;
export const packCost=s=>s.pack>=3?null:8+s.pack*7;
export const complete=s=>s.discharged===s.patients.length;
export const dailyIndex=date=>((Math.floor(date.getTime()/86400000)%COUNT)+COUNT)%COUNT;
export function newShift(index){
 if(!Number.isInteger(index)||index<0||index>=COUNT)throw RangeError('Invalid shift');
 const r=rng(73931+index*56113),tier=Math.min(4,Math.floor(index/24)),target=6+tier*3+(index===0?0:index%3);
 const patients=Array.from({length:target},(_,i)=>({need:index===0?(i<2?1:2):1+Math.floor(r()*(2+Math.min(tier,2))),reward:4+Math.floor(r()*2),color:Math.floor(r()*6)}));
 return {index,patients,next:0,discharged:0,treated:0,coins:0,earned:0,open:2+Math.min(2,Math.floor(index/40)),pack:0,bag:0,player:{x:180,y:445},beds:SPOTS.map(empty),time:0,action:0,pad:null,steps:0};
}
function collision(s,x,y){
 const r=7;if(x<17+r||x>W-17-r||y<28+r||y>H-13-r)return true;
 // Active beds are solid furniture; service points are in the open aisles.
 for(let i=0;i<s.open;i++){const b=SPOTS[i];const cx=clamp(x,b.x-28,b.x+28),cy=clamp(y,b.y-29,b.y+31);if(Math.hypot(x-cx,y-cy)<r)return true}
 return false;
}
export function move(s,dx,dy,dt){
 const mag=Math.hypot(dx,dy);if(!Number.isFinite(mag)||mag<.001||!Number.isFinite(dt)||dt<=0)return;
 const f=Math.min(1,mag)/mag,amount=speed(s)*Math.min(dt,.1),n=Math.max(1,Math.ceil(amount/4));
 for(let j=0;j<n;j++){let x=s.player.x+dx*f*amount/n,y=s.player.y+dy*f*amount/n;
 if(!collision(s,x,s.player.y)){s.steps+=Math.abs(x-s.player.x);s.player.x=x}if(!collision(s,s.player.x,y)){s.steps+=Math.abs(y-s.player.y);s.player.y=y}}
}
function onBed(b,i){const spot=SPOTS[i];return dist(b,{x:spot.sx,y:spot.y})<26}
export function step(s,dx,dy,dt){
 if(complete(s))return [];
 dt=clamp(Number.isFinite(dt)?dt:0,0,.1);if(!dt)return [];s.time+=dt;s.action=Math.max(0,s.action-dt);
 move(s,dx,dy,dt);const ev=[];const p=s.player;
 for(let i=0;i<s.open;i++){const b=s.beds[i];if(b.phase==='recover'){b.progress=Math.max(0,b.progress-dt);if(b.progress<=0){b.phase='reward';b.coins=s.patients[b.patient].reward;s.treated++;ev.push({kind:'heal',bed:i,text:'Patient recovered! Collect their coins.'})}}}
 // Only one new station interaction per short cooldown. Coin payouts and
 // medical effects are intentionally fictional arcade resources.
 const currentPad=dist(p,EXPAND)<28?'expand':dist(p,PACK)<28?'pack':null;
 if(!currentPad)s.pad=null;
 else if(s.pad!==currentPad){
  s.pad=currentPad;
  const price=currentPad==='expand'?expandCost(s):packCost(s);
  if(price!==null&&s.coins>=price){s.coins-=price;if(currentPad==='expand')s.open++;else s.pack++;ev.push({kind:'upgrade',text:currentPad==='expand'?'New bed opened!':'Bigger remedy backpack!'})}
  else if(price!==null)ev.push({kind:'need',text:'Earn '+price+' coins for this upgrade.'})
 }
 if(s.action>0)return ev;
 // Take coin piles before accepting a treatment interaction at a bed.
 for(let i=0;i<s.open;i++){const b=s.beds[i];if(!onBed(p,i))continue;
  if(b.phase==='reward'){const coins=b.coins;s.coins+=coins;s.earned+=coins;s.discharged++;s.beds[i]=empty();s.action=.14;ev.push({kind:'coin',bed:i,value:coins,text:'+'+coins+' coins'});if(complete(s))ev.push({kind:'win',text:'All patients cared for!'});return ev}
  if(b.phase==='waiting'&&s.bag>0){s.bag--;b.left--;s.action=.19;ev.push({kind:'treat',bed:i,text:'Remedy delivered!'});if(b.left===0){b.phase='recover';b.progress=.65;}return ev}
 }
 if(dist(p,TONIC)<32&&s.bag<bagCapacity(s)){s.bag++;s.action=.12;ev.push({kind:'pick',text:'Remedy collected'});return ev}
 if(dist(p,RECEPTION)<30&&s.next<s.patients.length){
  const i=s.beds.findIndex((b,j)=>j<s.open&&b.phase==='empty');
  if(i>=0){const patient=s.next++;s.beds[i]={patient,left:s.patients[patient].need,phase:'waiting',progress:0,coins:0};s.action=.24;ev.push({kind:'admit',bed:i,text:'Patient admitted to bed '+(i+1)});return ev}
 }
 return ev;
}
export function record(s){return {seconds:Math.round(s.time),coins:s.earned,open:s.open,pack:s.pack}}
export function restore(index,raw){
 const base=newShift(index);if(!raw||typeof raw!=='object')return base;
 const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max;
 if(!int(raw.open,6,base.open)||!int(raw.pack,3)||!int(raw.next,base.patients.length)||!int(raw.discharged,raw.next)||!int(raw.treated,raw.next,raw.discharged)||!Array.isArray(raw.beds)||raw.beds.length!==6||!int(raw.coins,10000)||!int(raw.earned,10000)||raw.coins>raw.earned)return base;
 const active=new Set();let rewards=0;
 for(let i=0;i<6;i++){const b=raw.beds[i];if(!b||!['empty','waiting','recover','reward'].includes(b.phase))return newShift(index);if(b.phase==='empty')continue;if(i>=raw.open||!int(b.patient,raw.next-1)||active.has(b.patient))return newShift(index);active.add(b.patient);const need=base.patients[b.patient].need;
  if(b.phase==='waiting'&&!int(b.left,need,1))return newShift(index);
  if(b.phase!=='waiting'&&b.left!==0)return newShift(index);
  if(b.phase==='reward'&&b.coins!==base.patients[b.patient].reward)return newShift(index);
  if(b.phase==='reward')rewards++;
  base.beds[i]={patient:b.patient,left:b.left,phase:b.phase,progress:b.phase==='recover'?clamp(Number.isFinite(b.progress)?b.progress:0,0,.65):0,coins:b.phase==='reward'?b.coins:0};
 }
 if(active.size+raw.discharged!==raw.next||raw.treated!==raw.discharged+rewards)return newShift(index);
 base.open=raw.open;base.pack=raw.pack;base.next=raw.next;base.discharged=raw.discharged;base.treated=raw.treated;base.coins=raw.coins;base.earned=raw.earned;base.bag=int(raw.bag,bagCapacity(base))?raw.bag:0;
 if(Number.isFinite(raw.player?.x)&&Number.isFinite(raw.player?.y)&&!collision(base,raw.player.x,raw.player.y))base.player={x:raw.player.x,y:raw.player.y};
 base.time=Number.isFinite(raw.time)&&raw.time>=0?Math.min(raw.time,1e7):0;base.steps=Number.isFinite(raw.steps)&&raw.steps>=0?raw.steps:0;base.action=Number.isFinite(raw.action)?clamp(raw.action,0,.24):0;
 base.pad=raw.pad==='expand'||raw.pad==='pack'?raw.pad:null;return base;
}
