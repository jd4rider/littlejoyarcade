export const COLS=16, ROWS=12, LEVELS=10000, GOAL=9;
export const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export const SPEEDS={gentle:265,classic:190,swift:145};
export const id=(x,y)=>y*COLS+x;
export const xy=n=>[n%COLS,Math.floor(n/COLS)];
const startBody=()=>[id(3,2),id(2,2),id(1,2)];
const protectedCells=new Set(Array.from({length:7},(_,i)=>id(i,2)).concat([id(3,1),id(3,3),id(4,1),id(4,3)]));
function rng(seed){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
export const clampLevel=n=>Number.isFinite(Number(n))?Math.max(1,Math.min(LEVELS,Math.floor(Number(n)))):1;
export function neighbor(cell,dir){
 let [x,y]=xy(cell);let [dx,dy]=DIRS[dir];x+=dx;y+=dy;
 return x<0||y<0||x>=COLS||y>=ROWS?-1:id(x,y);
}
export function reachable(origin,blocked){
 const found=new Set([origin]),queue=[origin];
 for(let i=0;i<queue.length;i++){const c=queue[i];for(const d of Object.keys(DIRS)){const n=neighbor(c,d);if(n>=0&&!found.has(n)&&!blocked.has(n)){found.add(n);queue.push(n)}}}
 return found;
}
function validWalls(walls){
 if(reachable(id(3,2),walls).size!==COLS*ROWS-walls.size)return false;
 for(let i=0;i<COLS*ROWS;i++)if(!walls.has(i)&&Object.keys(DIRS).filter(d=>{const n=neighbor(i,d);return n>=0&&!walls.has(n)}).length<2)return false;
 return true;
}
// Compact maze motifs, then seeded low-density stone placements. Every board
// retains a connected, dead-end-free floor and clear starting runway.
export function maze(level=1){
 level=clampLevel(level);
 if(level===1)return [];
 const rand=rng(Math.imul(level,0x85ebca6b)^0x4c4a2026),walls=new Set();
 const patterns=[
  [[5,4,5,8],[10,3,10,7]],[[5,4,10,4],[5,8,10,8]],
  [[4,5,8,5],[9,7,13,7]],[[5,4,5,7],[9,3,12,3],[10,6,10,9]],
  [[3,5,6,5],[4,8,8,8],[10,4,10,7]],[[7,4,7,8],[11,4,11,8]]
 ];
 const motif=patterns[Math.floor(rand()*patterns.length)];
 const add=(x,y)=>{const n=id(x,y);if(x<=1||x>=COLS-2||y<=1||y>=ROWS-2||protectedCells.has(n)||walls.has(n))return;walls.add(n);if(!validWalls(walls))walls.delete(n)};
 for(const [ax,ay,bx,by] of motif){
  for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++)add(x,y);
 }
 const extras=Math.min(16,Math.floor((level-2)/3)+3);
 for(let i=0;i<extras;i++)add(2+Math.floor(rand()*(COLS-4)),2+Math.floor(rand()*(ROWS-4)));
 return [...walls].sort((a,b)=>a-b);
}
export function spawnFood(s){
 if(s.number===1&&!s.walls.includes(id(6,2))&&!s.body.includes(id(6,2)))return id(6,2);
 const blocked=new Set([...s.walls,...s.body.slice(1,-1)]),available=[...reachable(s.body[0],blocked)].filter(c=>!s.body.includes(c)&&!blocked.has(c));
 if(!available.length)return -1;
 // Favor targets at least a few steps away, avoiding cheap spawn-under-head.
 const [x,y]=xy(s.body[0]);
 const distant=available.filter(c=>{const [a,b]=xy(c);return Math.abs(a-x)+Math.abs(b-y)>=3});
 const open=distant.filter(c=>Object.keys(DIRS).filter(d=>{const n=neighbor(c,d);return n>=0&&!s.walls.includes(n)}).length>=3);
 const pool=open.length?open:distant.length?distant:available;
 const rand=rng(Math.imul(s.level,0x27d4eb2d)^Math.imul(s.number,0x9e3779b9)^Math.imul(s.attempt,0x239b961b));
 return pool[Math.floor(rand()*pool.length)];
}
export function create(level=1,mode='journey',speed='classic',score=0,lives=3){
 level=clampLevel(level);mode=mode==='practice'?'practice':'journey';speed=Object.hasOwn(SPEEDS,speed)?speed:'classic';
 const s={level,mode,speed,score,stageScore:score,lives,body:startBody(),walls:maze(level),dir:'right',queue:[],number:1,food:-1,attempt:0,status:'ready',ticks:0};
 s.food=spawnFood(s);return s;
}
export function interval(s){return Math.max(s.speed==='gentle'?190:s.speed==='swift'?95:125,SPEEDS[s.speed]-Math.min(75,(s.level-1)*2)-Math.min(18,(s.number-1)*2))}
export function steer(s,dir){
 if(!Object.hasOwn(DIRS,dir)||!['ready','playing'].includes(s.status)||s.queue.length>=2)return false;
 const last=s.queue.at(-1)??s.dir,a=DIRS[last],b=DIRS[dir];
 if(last===dir||a[0]+b[0]===0&&a[1]+b[1]===0)return false;
 s.queue.push(dir);return true;
}
export function step(s){
 if(s.status!=='playing')return 'idle';
 if(s.queue.length)s.dir=s.queue.shift();
 const n=neighbor(s.body[0],s.dir),eat=n===s.food;
 const occupied=eat?s.body:s.body.slice(0,-1);
 if(n<0||s.walls.includes(n)||occupied.includes(n))return crash(s);
 s.body.unshift(n);s.ticks++;
 if(!eat){s.body.pop();return 'move'}
 s.score+=s.number*10;
 if(s.number===GOAL){s.score+=100;s.status='clear';s.food=-1;return 'clear'}
 s.number++;s.food=spawnFood(s);
 if(s.food<0)return crash(s);
 return 'eat';
}
function crash(s){
 if(s.mode==='journey')s.lives--;
 s.status=s.lives<=0?'over':'crashed';return s.status;
}
export function retry(s){
 const n=create(s.level,s.mode,s.speed,s.stageScore,s.mode==='practice'?3:s.lives);
 n.attempt=s.attempt+1;n.food=spawnFood(n);return n;
}
export function next(s){
 const n=create(s.level===LEVELS?1:s.level+1,s.mode,s.speed,s.score,s.lives);
 return n;
}
export function loadSave(storage){
 try{const x=JSON.parse(storage.getItem('lja:nibble-circuit:v1'));return {best:Number.isSafeInteger(x?.best)&&x.best>=0?x.best:0,furthest:clampLevel(x?.furthest??1),mode:x?.mode==='practice'?'practice':'journey',speed:Object.hasOwn(SPEEDS,x?.speed)?x.speed:'classic',level:clampLevel(x?.level??1)}}catch{return {best:0,furthest:1,mode:'journey',speed:'classic',level:1}}
}
