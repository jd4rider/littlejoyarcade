export const STEP=1/120, FLOOR=190, PLAYER_W=20,PLAYER_H=29, KEY='lja:rocket-rabbit-rally:v1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ground=(a,b)=>({x:a,y:FLOOR,w:b-a,h:34}), ledge=(x,y,w)=>({x,y,w,h:13});
function mk(name,theme,len,islands,platforms,springs,robots,checkpoint,crystals){
 const solids=[...islands.map(([a,b])=>ground(a,b)),...platforms.map(p=>ledge(...p))];
 return {name,theme,len,solids,springs:springs.map(x=>({x,y:FLOOR,w:28})),robots:robots.map(([x,min,max,y=FLOOR])=>({x,min,max,y:y-22,dir:1,stun:0})),checkpoint,crystals:crystals.map(([x,y])=>({x,y})),exit:len-55};
}
export const LEVELS=[
 mk('Clover Coast','coast',2100,[[0,390],[480,920],[1030,1510],[1620,2100]],[[230,135,100],[580,124,108],[760,100,100],[1170,130,110],[1360,107,80],[1750,133,150]],[680],[ [290,210,350],[620,530,815],[1300,1080,1435],[1830,1690,1980] ],1100,[[130,156],[270,106],[337,156],[435,99],[528,155],[620,96],[799,73],[875,156],[975,95],[1095,156],[1212,102],[1400,79],[1560,100],[1670,155],[1820,105],[2000,155]]),
 mk('Amber Canopy','canopy',2390,[[0,300],[420,720],[835,1220],[1350,1630],[1740,2070],[2190,2390]],[[130,128,92],[320,145,70],[495,118,130],[755,136,58],[1015,120,140],[1242,144,80],[1445,112,110],[1650,143,65],[1875,128,105],[2090,142,75]],[570,1480],[[220,140,255],[540,455,680],[1080,890,1160],[1520,1395,1580],[1960,1800,2030],[2290,2225,2350]],890,[[105,153],[179,100],[252,155],[355,118],[455,155],[551,90],[665,154],[784,108],[882,156],[1080,92],[1190,154],[1280,117],[1410,156],[1500,83],[1680,115],[1795,155],[1930,100],[2118,114],[2320,155]]),
 mk('Aurora Works','works',2800,[[0,340],[460,790],[925,1280],[1425,1700],[1820,2160],[2310,2800]],[[105,124,100],[362,145,75],[535,116,130],[815,140,86],[1050,119,130],[1300,144,100],[1500,112,125],[1721,141,78],[1910,108,130],[2180,142,100],[2395,120,150],[2610,89,112]],[510,1545,2465],[[270,160,310],[610,500,730],[1100,980,1230],[1610,1475,1665],[1990,1875,2110],[2445,2350,2550],[2680,2590,2740]],980,[[140,96],[260,154],[398,118],[500,155],[590,87],[735,156],[852,113],[965,155],[1100,90],[1240,155],[1350,116],[1470,155],[1560,83],[1760,113],[1860,155],[1970,79],[2110,155],[2230,114],[2350,155],[2470,92],[2670,61],[2740,155]])
];
// Deliberately bounded, seed-indexed routes; no campaign levels or save keys change.
export const ROUTE_LIMIT=10000, ROUTE_KEY='lja:rocket-rabbit-rally:routes:v1';
export function readRoutes(v){return {route:clamp(Math.floor(Number(v?.route)||1),1,ROUTE_LIMIT),record:Math.max(0,Math.floor(Number(v?.record)||0)),cleared:clamp(Math.floor(Number(v?.cleared)||0),0,ROUTE_LIMIT)}}
export function routeLevel(n){
 n=clamp(Math.floor(Number(n)||1),1,ROUTE_LIMIT);
 let seed=(Math.imul(n,0x9e3779b1)^0x291ad70c)>>>0;
 const pick=(a,b)=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return a+((seed>>>0)%(b-a+1))};
 const tier=Math.min(4,Math.floor((n-1)/20)),islands=[],platforms=[],robots=[],crystals=[];
 const count=4+Math.min(3,tier),theme=['coast','canopy','works'][pick(0,2)];
 let x=0,checkpoint=0;
 for(let i=0;i<count;i++){
  const w=pick(340,470),a=x,b=x+w;islands.push([a,b]);
  if(i===Math.floor(count/2))checkpoint=a+65;
  // Elevated optional crystal ledges do not obstruct the ground route.
  const px=a+pick(95,155),py=pick(104,136),pw=pick(70,95);
  platforms.push([px,py,pw]);crystals.push([px+pw/2,py-24],[a+60,155],[b-65,155]);
  if(i>0&&i<count-1&&pick(0,4)<2+tier)robots.push([a+200,a+145,b-85]);
  x=b;
  if(i<count-1){let gap=pick(68+tier*8,95+tier*7);crystals.push([b+gap/2,pick(96,116)]);x+=gap}
 }
 return mk('Route '+n,theme,x,islands,platforms,[],robots,checkpoint,crystals);
}
export function readSave(v){return {unlocked:clamp(Number(v?.unlocked)||1,1,LEVELS.length),best:Array.from({length:LEVELS.length},(_,i)=>Math.max(0,Math.floor(Number(v?.best?.[i])||0)))}}
export function create(level=0,route=0){
 const l=route?routeLevel(route):LEVELS[level];return {level,route,l,player:{x:30,y:FLOOR-PLAYER_H,vx:0,vy:0,dir:1,grounded:true,coyote:.10,buffer:0,invuln:0,variableJump:false},health:3,score:0,crystals:l.crystals.map(c=>({...c,got:false})),robots:l.robots.map(r=>({...r})),pulses:[],cool:0,t:0,checkpoint:30,checkpointLit:false,status:'live',events:[],wasJump:false};
}
const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const rect=p=>({x:p.x,y:p.y,w:PLAYER_W,h:PLAYER_H});
function event(s,type,x=s.player.x,y=s.player.y){s.events.push({type,x,y})}
function hurt(s,pit=false){
 const p=s.player;if(!pit&&p.invuln>0)return;
 s.health--;event(s,'hurt');if(s.health<=0){s.status='lost';return}
 p.invuln=1.3;
 if(pit){p.x=s.checkpoint;p.y=FLOOR-PLAYER_H;p.vx=p.vy=0;p.grounded=true;p.coyote=.10;event(s,'respawn')}
 else{p.vx=-p.dir*120;p.vy=-180;p.grounded=false}
}
export function advance(s,dt,input={}){
 if(s.status!=='live')return;s.events=[];dt=clamp(dt,0,0.05);
 const p=s.player,l=s.l;s.t+=dt;p.invuln=Math.max(0,p.invuln-dt);s.cool=Math.max(0,s.cool-dt);
 const dir=(input.right?1:0)-(input.left?1:0);
 if(dir){p.dir=dir;let target=dir*205;p.vx+=(target-p.vx)*Math.min(1,(p.grounded?11:6)*dt)}
 else p.vx*=Math.max(0,1-(p.grounded?12:2.8)*dt);
 if(Math.abs(p.vx)<.2)p.vx=0;
 if(input.jump&&!s.wasJump)p.buffer=.13;s.wasJump=!!input.jump;
 p.buffer=Math.max(0,p.buffer-dt);p.coyote=p.grounded?.105:Math.max(0,p.coyote-dt);
 if(p.buffer>0&&p.coyote>0){p.vy=-420;p.grounded=false;p.coyote=0;p.buffer=0;p.variableJump=true;event(s,'jump')}
 if(!input.jump&&p.variableJump&&p.vy<-180){p.vy=-180;p.variableJump=false};
 if(input.pulse&&s.cool===0){s.cool=.27;s.pulses.push({x:p.x+10+p.dir*12,y:p.y+14,vx:p.dir*420,life:.85});event(s,'pulse')}
 p.vy=Math.min(610,p.vy+820*dt);
 const oldX=p.x,oldY=p.y;
 p.x=clamp(p.x+p.vx*dt,0,l.len-PLAYER_W);
 for(const b of l.solids){if(b.h<20||!overlap(rect(p),b))continue;
 if(oldX+PLAYER_W<=b.x+.001){p.x=b.x-PLAYER_W;p.vx=0}else if(oldX>=b.x+b.w-.001){p.x=b.x+b.w;p.vx=0}}
 p.y+=p.vy*dt;p.grounded=false;
 if(p.vy>=0){
 let top=Infinity;for(const b of l.solids)if(p.x+PLAYER_W>b.x&&p.x<b.x+b.w&&oldY+PLAYER_H<=b.y+.01&&p.y+PLAYER_H>=b.y) top=Math.min(top,b.y);
 if(top<Infinity){p.y=top-PLAYER_H;p.vy=0;p.grounded=true;p.variableJump=false;
 const spring=l.springs.find(b=>top===b.y&&p.x+PLAYER_W>b.x&&p.x<b.x+b.w);
 if(spring){p.vy=-490;p.grounded=false;event(s,'spring',spring.x,spring.y)}}
 }
 if(p.y>255){hurt(s,true);return}
 for(const c of s.crystals){if(!c.got&&Math.hypot(p.x+10-c.x,p.y+14-c.y)<21){c.got=true;s.score+=100;event(s,'collect',c.x,c.y)}}
 for(const r of s.robots){
 if(r.stun>0){r.stun-=dt;continue}
 r.x+=r.dir*42*dt;if(r.x<=r.min||r.x>=r.max){r.x=clamp(r.x,r.min,r.max);r.dir*=-1}
 if(overlap(rect(p),{x:r.x,y:r.y,w:24,h:22})){
 if(p.vy>0&&oldY+PLAYER_H<=r.y+10){r.stun=5;p.vy=-285;p.variableJump=false;if(!r.rewarded){s.score+=150;r.rewarded=true}event(s,'stun',r.x,r.y)}
 else hurt(s);
 }}
 for(const q of s.pulses){q.x+=q.vx*dt;q.life-=dt;
 for(const r of s.robots){if(q.life>0&&r.stun<=0&&q.x>=r.x-5&&q.x<=r.x+29&&q.y>=r.y-5&&q.y<=r.y+27){r.stun=5;q.life=0;if(!r.rewarded){s.score+=150;r.rewarded=true}event(s,'stun',r.x,r.y);break}}
 }s.pulses=s.pulses.filter(q=>q.life>0&&q.x>=0&&q.x<l.len);
 if(!s.checkpointLit&&p.x>=l.checkpoint&&p.grounded){s.checkpoint=l.checkpoint;s.checkpointLit=true;s.health=Math.min(3,s.health+1);s.score+=250;event(s,'checkpoint',l.checkpoint,150)}
 if(p.x>=l.exit&&p.y+PLAYER_H>100){s.status='won';s.score+=500+s.health*100;event(s,'win')}
}
