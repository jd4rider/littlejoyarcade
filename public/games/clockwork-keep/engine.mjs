// Clockwork Keep: original deterministic side-view stealth platformer.
// Units are logical screen pixels and fixed 60 Hz ticks. No combat.
export const VIEW_W=320, VIEW_H=180, FLOOR=156, PLAYER_W=12, PLAYER_H=19;
const pad=(x1,x2,y,id='')=>({x:x1,w:x2-x1,y,id});
const ladder=(x,top,bottom)=>({x,top,bottom});
const key=(x,y)=>({x,y});
const alcove=(x1,x2,y)=>({x:x1,w:x2-x1,y});
const guard=(lo,hi,y,speed=.75,offset=0)=>({lo,hi,y,speed,offset});
export const LEVELS=[
 {name:'Bell Gate',subtitle:'Find the brass keys in the entrance hall.',width:758,palette:['#202d42','#303d53','#b79764'],spawn:[24,FLOOR],
 platforms:[pad(0,758,FLOOR),pad(134,283,108)],ladders:[ladder(159,108,FLOOR)],moving:[],
 keys:[key(225,108),key(511,FLOOR)],exit:key(724,FLOOR),alcoves:[alcove(96,130,FLOOR),alcove(295,324,FLOOR),alcove(447,478,FLOOR),alcove(680,706,FLOOR)],
 guards:[guard(330,438,FLOOR,.72,24)]},
 {name:'Lift Gallery',subtitle:'Jump the gaps and ride the old lift.',width:934,palette:['#283342','#3a4c51','#bd8c60'],spawn:[24,FLOOR],
 platforms:[pad(0,250,FLOOR),pad(310,510,FLOOR),pad(580,934,FLOOR),pad(100,219,108),pad(709,834,76)],
 ladders:[ladder(127,108,FLOOR)],moving:[{id:'lift',axis:'y',x:658,w:53,lo:76,hi:FLOOR,period:240,dwell:30,startHigh:true}],
 keys:[key(190,108),key(788,76)],exit:key(907,FLOOR),
 alcoves:[alcove(55,90,FLOOR),alcove(323,354,FLOOR),alcove(470,500,FLOOR),alcove(600,632,FLOOR),alcove(807,830,76)],
 guards:[guard(363,465,FLOOR,.78,0),guard(735,790,76,.55,27)]},
 {name:'Library Spires',subtitle:'Climb the book towers and elude the lookouts.',width:916,palette:['#2a2a43','#453e58','#82a69b'],spawn:[22,FLOOR],
 platforms:[pad(0,916,FLOOR),pad(105,310,117),pad(177,322,60),pad(544,724,112)],
 ladders:[ladder(125,117,FLOOR),ladder(195,60,117),ladder(564,112,FLOOR)],moving:[],
 keys:[key(280,60),key(666,112),key(818,FLOOR)],exit:key(886,FLOOR),
 alcoves:[alcove(51,80,FLOOR),alcove(185,212,60),alcove(322,354,FLOOR),alcove(529,554,FLOOR),alcove(596,630,112),alcove(757,787,FLOOR)],
 guards:[guard(233,304,60,.58,15),guard(369,505,FLOOR,.83,34),guard(637,702,112,.6,5)]},
 {name:'Moon Observatory',subtitle:'Ride the bridge over the silent chasm.',width:1080,palette:['#192e43','#33495b','#b5a276'],spawn:[24,FLOOR],
 platforms:[pad(0,370,FLOOR),pad(560,1080,FLOOR),pad(100,225,105),pad(634,744,89)],
 ladders:[ladder(128,105,FLOOR),ladder(650,89,FLOOR)],
 moving:[{id:'bridge',axis:'x',y:145,w:59,lo:342,hi:535,period:318,dwell:45,startHigh:false}],
 keys:[key(190,105),key(711,89),key(968,FLOOR)],exit:key(1047,FLOOR),
 alcoves:[alcove(62,90,FLOOR),alcove(230,258,FLOOR),alcove(343,362,FLOOR),alcove(590,621,FLOOR),alcove(647,673,89),alcove(740,764,FLOOR),alcove(915,946,FLOOR)],
 guards:[guard(259,330,FLOOR,.67,9),guard(682,725,89,.51,20),guard(783,897,FLOOR,.82,42)]}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mod=(v,n)=>((v%n)+n)%n;
// Moving platforms stop briefly at each end so both a touch player and a
// deterministic solver have a reliable boarding window.
export function movingAt(m,t){const phase=mod(t,m.period),travel=(m.period-2*m.dwell)/2;
 let f=phase<m.dwell?0:phase<m.dwell+travel?(phase-m.dwell)/travel:phase<2*m.dwell+travel?1:1-(phase-2*m.dwell-travel)/travel;
 if(m.startHigh)f=1-f;const value=m.lo+(m.hi-m.lo)*clamp(f,0,1);
 return {id:m.id,x:m.axis==='x'?value:m.x,y:m.axis==='y'?value:m.y,w:m.w,moving:true};
}
export function guardAt(g,t){const span=g.hi-g.lo,q=mod(t*g.speed+g.offset,2*span),right=q<span;return {x:g.lo+(right?q:2*span-q),y:g.y,facing:right?1:-1}}
export function createState(level=0){const l=LEVELS[level];if(!l)throw Error('invalid level');return {level,x:l.spawn[0],y:l.spawn[1],vy:0,facing:1,grounded:true,on:null,jumpHeld:false,climbing:false,hidden:false,keys:l.keys.map(()=>false),tick:0,alert:0,status:'playing',seen:false};}
export function surfaces(l,t){return [...l.moving.map(m=>movingAt(m,t)),...l.platforms.map((p,i)=>({...p,id:'floor'+i,moving:false}))]}
export function inAlcove(s){return LEVELS[s.level].alcoves.some(a=>s.x>=a.x+3&&s.x<=a.x+a.w-3&&Math.abs(s.y-a.y)<6)}
export function step(s,raw={}){
 if(s.status!=='playing')return [];
 const l=LEVELS[s.level],events=[],input={left:!!raw.left,right:!!raw.right,up:!!raw.up,down:!!raw.down,jump:!!raw.jump,hide:!!raw.hide},prevTick=s.tick;
 s.tick++;s.climbing=false;
 // Carry a grounded rider by a moving platform's exact frame delta.
 if(s.grounded&&s.on){const m=l.moving.find(x=>x.id===s.on);if(m){const p=movingAt(m,prevTick),q=movingAt(m,s.tick);if(s.x>=p.x-1&&s.x<=p.x+p.w+1&&Math.abs(s.y-p.y)<2){s.x+=q.x-p.x;s.y+=q.y-p.y}else{s.grounded=false;s.on=null}}}
 const horiz=(input.right?1:0)-(input.left?1:0);
 if(horiz)s.facing=horiz;
 const speed=input.hide?1.05:2.2;
 s.x=clamp(s.x+horiz*speed,PLAYER_W/2,l.width-PLAYER_W/2);
 let climbDir=(input.down?1:0)-(input.up?1:0);
 const ladder=l.ladders.find(a=>Math.abs(s.x-a.x)<9&&s.y>=a.top-3&&s.y<=a.bottom+3);
 if(climbDir&&ladder&&!input.jump){
  s.x=ladder.x;s.y=clamp(s.y+climbDir*2.0,ladder.top,ladder.bottom);s.vy=0;s.on=null;s.grounded=s.y===ladder.top||s.y===ladder.bottom;s.climbing=true;
 }else {
  const jumped=input.jump&&!s.jumpHeld&&s.grounded;
  if(jumped){s.vy=-7.0;s.grounded=false;s.on=null;events.push('jump')}
  const prevY=s.y;s.vy+=.36;s.y+=s.vy;s.grounded=false;s.on=null;
  if(s.vy>=0){const candidates=surfaces(l,s.tick).filter(p=>s.x>p.x-3&&s.x<p.x+p.w+3&&prevY<=p.y+1.8&&s.y>=p.y-.05);
   if(candidates.length){candidates.sort((a,b)=>a.y-b.y||Number(b.moving)-Number(a.moving));const p=candidates[0];s.y=p.y;s.vy=0;s.grounded=true;s.on=p.id}
  }
 }
 s.jumpHeld=input.jump;
 // Alcove concealment is deliberate: the button slows movement outside
 // alcoves; holding it in a marked recess makes the sentry lose sight.
 s.hidden=input.hide&&inAlcove(s);
 for(let i=0;i<l.keys.length;i++){const k=l.keys[i];if(!s.keys[i]&&Math.abs(s.x-k.x)<13&&Math.abs(s.y-k.y)<17){s.keys[i]=true;events.push('key')}}
 let visible=false,close=false;
 if(!s.hidden)for(const g of l.guards){const p=guardAt(g,s.tick),dx=s.x-p.x,dy=Math.abs(s.y-p.y);if(dy<18&&Math.abs(dx)<12){visible=true;close=true}if(dy<23&&dx*p.facing>=0&&Math.abs(dx)<65)visible=true}
 s.seen=visible;
 s.alert=clamp(s.alert+(visible?(close?3.1:1.65):s.hidden?-3.4:-1.0),0,100);
 if(s.y>VIEW_H+24){s.status='lost';events.push('lost');return events}
 if(s.alert>=100){s.status='alarm';events.push('alarm');return events}
 if(s.keys.every(Boolean)&&Math.abs(s.x-l.exit.x)<14&&Math.abs(s.y-l.exit.y)<9){s.status='won';events.push('won')}
 return events;
}
export function keyCount(s){return s.keys.filter(Boolean).length}
export const saveKey='lja:clockwork-keep:v1';
export function readProgress(storage){try{const raw=JSON.parse(storage.getItem(saveKey));return {unlocked:clamp(Math.trunc(Number(raw?.unlocked)||1),1,LEVELS.length),best:raw?.best&&typeof raw.best==='object'?raw.best:{}}}catch{return {unlocked:1,best:{}}}}
export function writeProgress(storage,progress){try{storage.setItem(saveKey,JSON.stringify(progress))}catch{}}
