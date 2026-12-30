export const SAVE='lja:havenlight-sanctuary:v1';
export const SIZE=11, COUNT=96, HOME={x:2,y:2};
export const TYPES=['wood','stone','food','herb'];
export const BUILDINGS=['clinic','shelter','garden','workshop'];
export const REGIONS=['Willow Creek','Mistwood','Amber Vale','Pine Hollow','Silver Fen','Sunset Ridge','Briar Glen','Frostbank'];
const key=(x,y)=>y*SIZE+x;
const pos=k=>({x:k%SIZE,y:Math.floor(k/SIZE)});
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const stock=(n=0)=>Object.fromEntries(TYPES.map(t=>[t,n]));
export const total=bag=>TYPES.reduce((sum,t)=>sum+bag[t],0);
export const capacity=s=>6+s.buildings.workshop*3;
export const beds=s=>3+s.buildings.shelter*2;
export const carried=s=>s.people.filter(p=>p.status==='escort').length;
export const waiting=s=>s.people.filter(p=>p.status==='waiting').length;
export const healed=s=>s.people.filter(p=>p.status==='healed').length;
export const atHome=s=>same(s.player,HOME);
export const completed=s=>healed(s)>=s.goal.people&&s.buildings.clinic>=s.goal.clinic&&s.buildings.shelter>=s.goal.shelter;
export const stars=s=>completed(s)?(s.day<=2?3:s.day<=4?2:1):0;
export const dailyIndex=date=>((Math.floor(date.getTime()/86400000)%COUNT)+COUNT)%COUNT;
function rngFor(seed){let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function findPath(s,start,end){
 if(!Number.isInteger(end?.x)||!Number.isInteger(end?.y)||end.x<0||end.y<0||end.x>=SIZE||end.y>=SIZE)return null;
 const a=key(start.x,start.y),b=key(end.x,end.y),blocked=new Set(s.blocked);
 if(blocked.has(b))return null;if(a===b)return [];
 const q=[a],prev=new Map([[a,-1]]);
 for(let i=0;i<q.length;i++){const p=q[i],{x,y}=pos(p);for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){let nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=SIZE||ny>=SIZE)continue;const n=key(nx,ny);if(blocked.has(n)||prev.has(n))continue;prev.set(n,p);q.push(n);if(n===b){const path=[];let k=b;while(k!==a){path.unshift(pos(k));k=prev.get(k)}return path}}}
 return null;
}
function connected(blocked){const b=new Set(blocked),todo=[key(HOME.x,HOME.y)],seen=new Set(todo);for(let i=0;i<todo.length;i++){const {x,y}=pos(todo[i]);for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(nx>=0&&ny>=0&&nx<SIZE&&ny<SIZE&&!b.has(k)&&!seen.has(k)){seen.add(k);todo.push(k)}}}return seen.size===SIZE*SIZE-b.size}
export function makeChapter(index){
 if(!Number.isInteger(index)||index<0||index>=COUNT)throw new RangeError('Invalid district');
 const r=rngFor(70103+index*16127),tier=Math.min(3,1+Math.floor(index/24));
 const count=3+Math.min(3,Math.floor(index/20));const baseCells=new Set([key(2,2),key(1,2),key(2,1),key(3,2),key(2,3),key(1,1),key(1,3),key(3,1),key(3,3)]);
 const all=[];for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(!baseCells.has(key(x,y)))all.push({x,y});
 const terrain=shuffle(all,r),blocked=[];
 // Keep the camp's four approach squares open. Add natural terrain only when
 // every remaining walkable square stays connected to the camp.
 for(const c of terrain){if(blocked.length>=10+tier*3)break;if(Math.abs(c.x-2)+Math.abs(c.y-2)<3)continue;const next=[...blocked,key(c.x,c.y)];if(connected(next))blocked.push(key(c.x,c.y))}
 const walk=shuffle(all.filter(c=>!blocked.includes(key(c.x,c.y))),r);
 const nodes=[],people=[];
 for(let i=0;i<TYPES.length;i++)for(let j=0;j<5;j++){const p=walk.pop();nodes.push({...p,id:'n'+i+'-'+j,type:TYPES[i],max:2+(j%3===2?1:0),amount:2+(j%3===2?1:0)})}
 for(let i=0;i<count;i++){const p=walk.pop();people.push({...p,id:'p'+i,status:'lost'})}
 // First mission starts with clear nearby teaching targets, not a distant expedition.
 if(index===0){
 const fixed=[{x:4,y:2},{x:2,y:4},{x:4,y:3},{x:3,y:4},{x:4,y:4}];
 const occupied=new Set([...nodes,...people].map(p=>key(p.x,p.y)));
 for(let i=0;i<fixed.length;i++){const p=fixed[i];if(blocked.includes(key(p.x,p.y))||occupied.has(key(p.x,p.y)))continue;
 const item=i===4?people[0]:nodes[i*5];occupied.delete(key(item.x,item.y));Object.assign(item,p);occupied.add(key(p.x,p.y))}
 }
 return {index,region:REGIONS[index%REGIONS.length],blocked,nodes,people,player:{...HOME},bag:stock(),stores:{wood:1,stone:1,food:1,herb:1},buildings:{clinic:0,shelter:0,garden:0,workshop:0},goal:{people:count,clinic:tier,shelter:tier},day:1,trips:0,steps:0};
}
export function arrive(s,x,y){
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=SIZE||y<0||y>=SIZE)return {kind:'blocked',message:'Find a walkable path.'};
 if(Math.abs(s.player.x-x)+Math.abs(s.player.y-y)>1||s.blocked.includes(key(x,y)))return {kind:'blocked',message:'Find a walkable path.'};
 if(!same(s.player,{x,y})){s.steps++;s.player={x,y}}
 if(atHome(s)){
 const n=total(s.bag),p=carried(s);for(const t of TYPES){s.stores[t]+=s.bag[t];s.bag[t]=0}for(const person of s.people)if(person.status==='escort')person.status='waiting';
 if(n||p){s.trips++;return {kind:'camp',message:'Delivered '+n+' supplies'+(p?' and '+p+' survivor'+(p===1?'':'s'):'')+'.'}}return {kind:'none',message:'Back at the sanctuary.'}
 }
 const p=s.people.find(p=>p.status==='lost'&&p.x===x&&p.y===y);
 if(p){if(carried(s)>=2||waiting(s)+carried(s)>=beds(s))return {kind:'blocked',message:'Return to camp or expand the shelter.'};p.status='escort';return {kind:'rescue',message:'Survivor rescued! Bring them to camp.'}}
 const n=s.nodes.find(n=>n.amount>0&&n.x===x&&n.y===y);
 if(n){const num=Math.min(n.amount,capacity(s)-total(s.bag));if(num<=0)return {kind:'blocked',message:'Bag full. Return to camp.'};n.amount-=num;s.bag[n.type]+=num;return {kind:'gather',message:'Gathered '+num+' '+n.type+'.'}}
 return {kind:'none',message:''}
}
export function price(s,b){
 if(!BUILDINGS.includes(b)||s.buildings[b]>=3)return null;const l=s.buildings[b]+1;
 return b==='clinic'?{wood:2*l,stone:l}:b==='shelter'?{wood:3*l,stone:l}:b==='garden'?{wood:2*l,stone:l,food:1}: {wood:2*l,stone:2*l};
}
export const canBuild=(s,b)=>atHome(s)&&!!price(s,b)&&Object.entries(price(s,b)).every(([t,v])=>s.stores[t]>=v);
export function build(s,b){if(!canBuild(s,b))return false;for(const [t,v]of Object.entries(price(s,b)))s.stores[t]-=v;s.buildings[b]++;return true}
export function treat(s){if(!atHome(s))return 0;let n=0;const max=1+s.buildings.clinic;for(const p of s.people){if(n>=max||s.stores.food<1||s.stores.herb<1)break;if(p.status!=='waiting')continue;s.stores.food--;s.stores.herb--;p.status='healed';n++}return n}
export function rest(s){if(!atHome(s))return false;s.day++;for(const n of s.nodes)n.amount=n.max;s.stores.food+=s.buildings.garden*2;return true}
export function nearest(s,type){let options=type==='rescue'?s.people.filter(p=>p.status==='lost'):s.nodes.filter(n=>n.type===type&&n.amount>0);let best=null,dist=Infinity;for(const item of options){const path=findPath(s,s.player,item);if(path&&path.length<dist){dist=path.length;best=item}}return best}
export function restore(index,raw){
 const s=makeChapter(index);if(!raw||typeof raw!=='object')return s;
 const int=(v,max,def=0)=>Number.isInteger(v)&&v>=0&&v<=max?v:def;
 if(raw.player&&Number.isInteger(raw.player.x)&&Number.isInteger(raw.player.y)&&findPath(s,HOME,raw.player)!==null)s.player={x:raw.player.x,y:raw.player.y};
 for(const t of TYPES)s.stores[t]=int(raw.stores?.[t],100000,s.stores[t]);
 for(const b of BUILDINGS)s.buildings[b]=int(raw.buildings?.[b],3);
 for(const t of TYPES)s.bag[t]=Math.min(int(raw.bag?.[t],capacity(s)),capacity(s)-total(s.bag));
 for(const n of s.nodes){const v=Array.isArray(raw.nodes)?raw.nodes.find(p=>p?.id===n.id):null;n.amount=int(v?.amount,n.max,n.max)}
 let esc=0,wait=0;for(const p of s.people){const v=Array.isArray(raw.people)?raw.people.find(v=>v?.id===p.id)?.status:null;if(v==='healed')p.status=v;else if(v==='waiting'&&wait<beds(s)){p.status=v;wait++}else if(v==='escort'&&esc<2){p.status=v;esc++}}
 // Inconsistent storage should never trap a rescued person or overfill a bed.
 for(const p of s.people.filter(p=>p.status==='escort'))if(wait+esc>beds(s)){p.status='lost';esc--}
 s.day=int(raw.day,100000,1)||1;s.trips=int(raw.trips,100000);s.steps=int(raw.steps,10000000);
 return s;
}
