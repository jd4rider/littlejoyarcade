// Deterministic, frame-rate-independent scrolling rescue model. World objects become active
// when their distance marker enters the portrait field; the tug has no weapons.
export const W=420,H=560,CARGO=2,SHIP_R=12;
const pod=(at,x)=>({type:'pod',at,x,r:14});
const dock=(at,x)=>({type:'dock',at,x,r:42});
const rock=(at,x,r=24,amp=0,phase=0)=>({type:'rock',at,x,r,amp,phase});
const gate=(at,x,gap=160,amp=0)=>({type:'gate',at,x,gap,amp,r:17});
export const RESCUE_STAGES=[
 {name:'Signal Drift',subtitle:'Quiet outpost • learn the pickup and delivery loop',speed:92,goal:3,shield:4,colors:['#0f243e','#163f57','#9af3d6'],events:[pod(0,95),rock(76,340,23,18),pod(160,286),rock(252,58,26,20),dock(330,210),gate(460,210,180),pod(550,100),rock(612,350,28,18),pod(714,290),dock(910,210)]},
 {name:'Violet Passage',subtitle:'Moving rock belts • three hospital fly-bys',speed:109,goal:5,shield:4,colors:['#211d45','#43265f','#cfb7ff'],events:[pod(0,298),rock(65,72,22,26),pod(145,115),dock(320,205),gate(413,211,160,24),pod(505,285),rock(565,95,27,27),pod(650,130),dock(825,210),gate(920,196,153,30),pod(1010,110),rock(1080,348,27,26),pod(1160,300),dock(1340,212)]},
 {name:'Aurora Lifeline',subtitle:'Fast rescue corridor • narrow drifting gates',speed:123,goal:6,shield:4,colors:['#101e3a','#25405e','#ffe4a0'],events:[pod(0,115),rock(66,340,28,22),pod(142,295),dock(315,214),gate(400,210,145,37),pod(496,300),rock(560,64,26,34),pod(644,110),dock(817,208),gate(900,190,143,32),pod(990,120),rock(1056,330,28,32),pod(1138,290),dock(1317,216),gate(1410,218,138,34),pod(1505,285),rock(1562,79,29,36),pod(1655,120),dock(1838,211)]}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function makeRescue(stage=0){let l=RESCUE_STAGES[stage];return {stage,status:'ready',x:W/2,y:425,tx:W/2,ty:425,distance:0,cargo:0,rescued:0,shield:l.shield,score:0,bestChain:0,chain:0,pulse:0,cooldown:0,invuln:0,t:0,lastInputPulse:false,events:l.events.map((e,i)=>({...e,id:i,done:false,hit:false})),feedback:[]};}
export function eventPoint(s,e){let y=s.distance-e.at,x=e.x+(e.amp||0)*Math.sin(y*.009+(e.phase||0));return {x,y};}
export function startRescue(s){if(s.status==='ready')s.status='playing';return s}
function cue(s,kind,x,y,text){s.feedback.push({kind,x,y,text})}
function damage(s,e,p){if(s.invuln>0||e.hit)return;e.hit=true;s.shield--;s.chain=0;s.invuln=1.15;s.score=Math.max(0,s.score-25);cue(s,'blocked',p.x,p.y,'Shield hit');if(s.shield<=0){s.status='lost';cue(s,'blocked',s.x,s.y,'Tug disabled')}}
export function stepRescue(s,input={},dt=1/60){s.feedback=[];if(s.status!=='playing')return s;dt=clamp(dt,0,.045);let l=RESCUE_STAGES[s.stage];s.t+=dt;s.distance+=l.speed*dt;s.invuln=Math.max(0,s.invuln-dt);s.cooldown=Math.max(0,s.cooldown-dt);s.pulse=Math.max(0,s.pulse-dt);
 if(Number.isFinite(input.x)&&Number.isFinite(input.y)){s.tx=clamp(input.x,27,W-27);s.ty=clamp(input.y,74,H-35)}
 else if(input.dx||input.dy){let dx=input.dx||0,dy=input.dy||0,len=Math.hypot(dx,dy)||1;s.tx=clamp(s.x+dx/len*290*dt,27,W-27);s.ty=clamp(s.y+dy/len*290*dt,74,H-35)}
 let dx=s.tx-s.x,dy=s.ty-s.y,dist=Math.hypot(dx,dy),move=Math.min(dist,340*dt);if(dist>.01){s.x+=dx/dist*move;s.y+=dy/dist*move}
 if(input.pulse&&!s.lastInputPulse&&s.cooldown<=0){s.pulse=.5;s.cooldown=3.4;cue(s,'select',s.x,s.y,'Rescue pulse')};s.lastInputPulse=!!input.pulse;
 for(let e of s.events){if(e.done)continue;let p=eventPoint(s,e);if(p.y<-70||p.y>H+70)continue;let near=Math.hypot(p.x-s.x,p.y-s.y);
  if(e.type==='pod'&&s.cargo<CARGO&&near<e.r+SHIP_R+(s.pulse>0?49:0)){e.done=true;s.cargo++;s.score+=30;cue(s,'match',p.x,p.y,'Pod aboard')}
  else if(e.type==='dock'&&s.cargo>0&&near<e.r+SHIP_R+7){let n=s.cargo;s.cargo=0;s.rescued+=n;s.chain++;s.bestChain=Math.max(s.bestChain,s.chain);s.score+=n*120+s.chain*15;e.done=true;cue(s,'match',p.x,p.y,'Delivered '+n);if(s.rescued>=l.goal){s.status='won';s.score+=s.shield*40;cue(s,'complete',p.x,p.y,'Rescue complete');break}}
  else if(e.type==='rock'&&near<e.r+SHIP_R-2)damage(s,e,p);
  else if(e.type==='gate'&&Math.abs(p.y-s.y)<e.r+SHIP_R-3&&Math.abs(p.x-s.x)>e.gap/2-SHIP_R+2)damage(s,e,{x:s.x,y:p.y});
  if(s.status==='lost')break
 }
 if(s.status==='playing'&&s.distance>l.events.at(-1).at+H+85){s.status='lost';cue(s,'blocked',s.x,s.y,'Missed the last hospital')}
 return s
}
export function rescueSummary(s){return {stage:s.stage,status:s.status,rescued:s.rescued,score:s.score,shield:s.shield,cargo:s.cargo}}
