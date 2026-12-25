export const LEVELS=[
 {name:'Comet Relay',subtitle:'Recover the relay core',palette:['#152e40','#2a7180','#7cfee2','#ffc76b'],map:[
 '###########','#S...#...E#','#.##.#.##.#','#....R....#','###.###.#.#','#...#...#.#','#.#.#.#.#.#','#.H...R...#','###########']},
 {name:'Prism Foundry',subtitle:'Quiet the rogue assembly line',palette:['#36203f','#814a85','#ffade8','#aee8ff'],map:[
 '#############','#S...#.....E#','#.##.#.###..#','#..R...#..T.#','##.###.#.#..#','#....#...#..#','#.##.###.##.#','#..H..R.....#','#############']},
 {name:'Aurora Vault',subtitle:'Restore the last beacon',palette:['#23394e','#6865a0','#c8b6ff','#80fff0'],map:[
 '#############','#S..#......E#','#.#.#.#####.#','#.#...R...#.#','#.###.#.#.#.#','#....T#.#...#','###.#.#.###.#','#H..#...R.T.#','#############']}
];
export const SAVE='lja:echo-vault:v1';
export const EXPEDITION_SAVE='lja:echo-vault:expedition:v1', EXPEDITION_LIMIT=10000;
export const isExpedition=level=>Number.isInteger(level)&&level>=LEVELS.length&&level<LEVELS.length+EXPEDITION_LIMIT;
export const expeditionNumber=level=>level-LEVELS.length+1;
let cachedId=-1,cachedLevel=null;
// Backtracking carves a connected spanning tree, then independent loop doors alter routes.
// Every drone, cell and beacon occupies a reachable center.
function expedition(level){
 const n=expeditionNumber(level),tier=Math.min(3,Math.floor((n-1)/20));
 let seed=(Math.imul(n,0x9e3779b1)^0x67a77a23)>>>0;
 const pick=max=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)%max};
 const w=9+tier*2,h=9+(tier>0?2:0),map=Array.from({length:h},()=>Array(w).fill('#'));
 const stack=[[1,1]];map[1][1]='.';
 while(stack.length){let [x,y]=stack.at(-1),options=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[x+dx,y+dy,dx,dy]).filter(([a,b])=>a>0&&a<w-1&&b>0&&b<h-1&&map[b][a]==='#');
 if(!options.length){stack.pop();continue}
 let [a,b,dx,dy]=options[pick(options.length)];map[y+dy/2][x+dx/2]=map[b][a]='.';stack.push([a,b]);}
 // Cut extra connecting passages; preserve a solid exterior.
 let doors=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){if(map[y][x]==='#'&&((map[y][x-1]==='.'&&map[y][x+1]==='.')||(map[y-1][x]==='.'&&map[y+1][x]==='.')))doors.push([x,y])}
 for(let i=0;i<2+tier&&doors.length;i++){let [x,y]=doors.splice(pick(doors.length),1)[0];map[y][x]='.'}
 const q=[[1,1,0]],seen=new Set(['1,1']);for(let i=0;i<q.length;i++){let [x,y,d]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=[a,b].join();if(map[b]?.[a]==='.'&&!seen.has(k)){seen.add(k);q.push([a,b,d+1])}}}
 let [ex,ey]=q.at(-1);map[1][1]='S';map[ey][ex]='E';
 // Keep starting cells clear and avoid clustering drones in adjacent cells.
 let options=q.filter(([x,y,d])=>d>=4&&map[y][x]==='.');let drones=[];
 for(let i=0;i<2+tier&&options.length;i++){let [x,y]=options.splice(pick(options.length),1)[0];map[y][x]=tier&&i%2===1?'T':'R';drones.push([x,y]);options=options.filter(([a,b])=>Math.abs(a-x)+Math.abs(b-y)>=3)}
 for(let i=0;i<1+tier;i++){let places=q.filter(([x,y,d])=>d>=2&&map[y][x]==='.');if(!places.length)break;let [x,y]=places[pick(places.length)];map[y][x]='H'}
 return {name:'Expedition '+n,subtitle:'Quiet the wandering relay drones',palette:LEVELS[pick(LEVELS.length)].palette,map:map.map(r=>r.join(''))};
}
export function levelFor(level){if(LEVELS[level])return LEVELS[level];if(!isExpedition(level))return undefined;if(cachedId!==level){cachedId=level;cachedLevel=expedition(level)}return cachedLevel}

const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
export const angleDiff=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function fresh(level=0,score=0,health=100){
 const l=levelFor(level),enemies=[],cells=[];let x,y,exit;
 l.map.forEach((row,j)=>[...row].forEach((v,i)=>{
 if(v==='S'){x=i+.5;y=j+.5}
 if(v==='E')exit={x:i+.5,y:j+.5};
 if(v==='R'||v==='T'){enemies.push({id:enemies.length,x:i+.5,y:j+.5,hp:v==='T'?3:2,type:v==='T'?'sentry':'skitter',cool:1.7,charge:0,flash:0})}
 if(v==='H')cells.push({x:i+.5,y:j+.5,used:false});
 }));
 return {level,x,y,a:0,health,score,exit,enemies,cells,phase:'play',time:0,cool:0,flash:0,hurt:0,message:'Find the relay drones',msgTime:3};
}
export function wall(level,x,y){const v=levelFor(level)?.map[Math.floor(y)]?.[Math.floor(x)];return v===undefined||v==='#'}
export function clearAt(level,x,y,r=.19){return ![-r,r].some(i=>[-r,r].some(j=>wall(level,x+i,y+j)))}
export function cast(level,x,y,dx,dy){
 let mx=Math.floor(x),my=Math.floor(y),sx=dx<0?-1:1,sy=dy<0?-1:1;
 const vx=Math.abs(1/(dx||1e-12)),vy=Math.abs(1/(dy||1e-12));
 let ax=(dx<0?x-mx:mx+1-x)*vx,ay=(dy<0?y-my:my+1-y)*vy,side=0,d;
 for(let i=0;i<80;i++){
 if(ax<ay){d=ax;ax+=vx;mx+=sx;side=0}else{d=ay;ay+=vy;my+=sy;side=1}
 if(wall(level,mx,my))return {distance:Math.max(.001,d),side,mx,my,u:((side?x+dx*d:y+dy*d)%1+1)%1};
 }
 return {distance:40,side,mx,my,u:0};
}
export function visible(level,x,y,tx,ty){
 let dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy);
 return d<.01||cast(level,x,y,dx/d,dy/d).distance>d-.03;
}
export function path(level,x,y,tx,ty){
 let a=[Math.floor(x),Math.floor(y)],b=[Math.floor(tx),Math.floor(ty)],q=[a],seen=new Set([a.join()]),prev=new Map();
 for(let i=0;i<q.length;i++){
 let c=q[i];if(c.join()===b.join()){
 let out=[c];while(out.at(-1).join()!==a.join())out.push(prev.get(out.at(-1).join()));return out.reverse();
 }
 for(const [dx,dy] of dirs){let n=[c[0]+dx,c[1]+dy],k=n.join();if(!wall(level,...n)&&!seen.has(k)){seen.add(k);prev.set(k,c);q.push(n)}}
 }return [];
}
function move(s,o,dx,dy,r=.19){if(clearAt(s.level,o.x+dx,o.y,r))o.x+=dx;if(clearAt(s.level,o.x,o.y+dy,r))o.y+=dy}
function msg(s,message){s.message=message;s.msgTime=2.5}
export function fire(s){
 if(s.phase!=='play'||s.cool>0)return null;
 s.cool=.33;s.flash=.14;
 let candidates=s.enemies.filter(e=>e.hp>0).map(e=>({e,d:Math.hypot(e.x-s.x,e.y-s.y),a:Math.abs(angleDiff(Math.atan2(e.y-s.y,e.x-s.x),s.a))})).filter(({e,d,a})=>d<8&&a<Math.max(.075,Math.atan2(.28,d))&&visible(s.level,s.x,s.y,e.x,e.y)).sort((a,b)=>a.d-b.d);
 let hit=candidates[0]?.e;
 if(!hit)return 'select';
 hit.hp--;hit.flash=.22;
 if(!hit.hp){s.score+=100;msg(s,s.enemies.every(e=>!e.hp)?'Relay open! Follow the cyan beacon.':'Drone quieted');return 'match'}
 return 'match';
}
export function step(s,dt,input={}){
 if(s.phase!=='play')return [];
 dt=Math.max(0,Math.min(.045,dt));s.time+=dt;
 for(const k of ['cool','flash','hurt','msgTime'])s[k]=Math.max(0,s[k]-dt);
 let events=[];
 s.a=angleDiff(s.a+(input.turn||0)*2.25*dt+(input.look||0),0);
 let f=input.forward||0,strafe=input.strafe||0,scale=2.6*dt/Math.max(1,Math.hypot(f,strafe));
 move(s,s,scale*(Math.cos(s.a)*f-Math.sin(s.a)*strafe),scale*(Math.sin(s.a)*f+Math.cos(s.a)*strafe));
 if(input.fire){let e=fire(s);if(e)events.push(e)}
 for(const c of s.cells){if(!c.used&&Math.hypot(c.x-s.x,c.y-s.y)<.48){c.used=true;s.health=Math.min(100,s.health+34);msg(s,'Shield restored +34');events.push('complete')}}
 for(const e of s.enemies){
 if(e.hp<=0)continue;
 e.flash=Math.max(0,e.flash-dt);e.cool=Math.max(0,e.cool-dt);
 const d=Math.hypot(e.x-s.x,e.y-s.y),sees=d<5.3&&visible(s.level,e.x,e.y,s.x,s.y);
 if(e.charge>0){
 e.charge-=dt;
 if(e.charge<=0){e.charge=0;e.cool=e.type==='sentry'?1.6:2.1;if(d<3.4&&visible(s.level,e.x,e.y,s.x,s.y)){s.health=Math.max(0,s.health-(e.type==='sentry'?12:8));s.hurt=.32;events.push('blocked');msg(s,'Shield hit — keep moving')}}
 }else if(sees&&d<2.9&&e.cool<=0)e.charge=.75;
 else if(sees&&d>1.45&&e.type!=='sentry'){
 let dx=s.x-e.x,dy=s.y-e.y;move(s,e,dx/d*.68*dt,dy/d*.68*dt,.2);
 }
 }
 if(s.health<=0){s.phase='lost';events.push('blocked')}
 else if(Math.hypot(s.exit.x-s.x,s.exit.y-s.y)<.53){
 if(s.enemies.some(e=>e.hp)){if(!s.msgTime)msg(s,'Quiet every drone to open the beacon')}
 else{s.score+=250+Math.round(s.health);s.phase=s.level===LEVELS.length-1||s.level===LEVELS.length+EXPEDITION_LIMIT-1?'won':'cleared';events.push('complete')}
 }
 return events;
}
export function next(s){return fresh(Math.min(s.level+1,isExpedition(s.level)?LEVELS.length+EXPEDITION_LIMIT-1:LEVELS.length-1),s.score,Math.min(100,s.health+40))}
export function restore(raw){
 try{let s=JSON.parse(raw),l=levelFor(s?.level),base=l&&fresh(s.level);
 if(!base||!Number.isFinite(s.x)||!Number.isFinite(s.y)||!clearAt(s.level,s.x,s.y)||!Number.isFinite(s.a)||!Number.isFinite(s.score)||!Number.isFinite(s.health)||s.health<0||s.health>100||!['play','lost','cleared','won'].includes(s.phase)||!Array.isArray(s.enemies)||s.enemies.length!==base.enemies.length||!Array.isArray(s.cells)||s.cells.length!==base.cells.length)return null;
 if(s.enemies.some((e,i)=>!Number.isFinite(e.x)||!Number.isFinite(e.y)||!clearAt(s.level,e.x,e.y,.17)||e.id!==i||e.type!==base.enemies[i].type||!Number.isInteger(e.hp)||e.hp<0||e.hp>base.enemies[i].hp||!['cool','charge','flash'].every(k=>Number.isFinite(e[k]))))return null;
 for(let k of ['time','cool','flash','hurt','msgTime'])if(!Number.isFinite(s[k]))return null;
 s.exit=base.exit;s.cells=base.cells.map((c,i)=>({...c,used:!!s.cells[i].used}));s.message=typeof s.message==='string'?s.message:base.message;return s;
 }catch{return null}
}
