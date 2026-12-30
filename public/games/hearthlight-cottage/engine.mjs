export const SAVE='lja:hearthlight-cottage:v1',COUNT=96,SIZE=25;
export const TYPES=['brick','wood','fabric','kindling'];
export const REPAIRS=['wall','window','hearth','bed'];
export const NAMES=['Snowdrop Cottage','Pinecone Lodge','Willow Nook','Frostberry House','Holly Hearth','Silver Birch','Maple Cabin','Little Lantern'];
export const INFO={wall:{name:'Patch the wall',type:'brick',icon:'🧱',reward:22},window:{name:'Seal the window',type:'wood',icon:'🪟',reward:23},hearth:{name:'Light the hearth',type:'kindling',icon:'🔥',reward:30},bed:{name:'Make a cozy bed',type:'fabric',icon:'🛏️',reward:15}};
export const MATERIAL={brick:['Brick','Brick stack','Masonry kit','Stonework crate','Master masonry'],wood:['Wood','Wood bundle','Carpentry kit','Frame crate','Master carpentry'],fabric:['Cloth','Folded cloth','Bedding kit','Quilt chest','Master tailoring'],kindling:['Twig','Kindling bundle','Firewood kit','Hearth crate','Master hearth']};
const rng=seed=>{let a=seed>>>0;return()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296}};
const tile=(type,tier=1)=>({type,tier});
export function roomAt(index){
 if(!Number.isInteger(index)||index<0||index>=COUNT)throw new RangeError('Invalid cottage');
 const r=rng(19766+index*39119),tier=Math.min(3,Math.floor(index/24)),repairs={};
 for(const key of REPAIRS){const base=2+(index===0?0:Math.min(2,Math.floor(r()*(tier+1))));const orderTier=Math.min(4,base),reward=4*2**(orderTier-1);repairs[key]={cost:reward+(index===0?0:Math.floor(r()*3)*4+tier*2),orderTier,type:INFO[key].type}}
 const board=Array(SIZE).fill(null),spots=Array.from({length:SIZE},(_,i)=>i);for(let i=spots.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[spots[i],spots[j]]=[spots[j],spots[i]]}
 for(let i=0;i<TYPES.length;i++)for(let j=0;j<2;j++)board[spots[i*2+j]]=tile(TYPES[i]);
 return {index,name:NAMES[index%NAMES.length],repairs,board,done:Object.fromEntries(REPAIRS.map(k=>[k,false])),coins:0,earned:0,moves:0,deliveries:0,selected:'wall'};
}
export const completed=s=>REPAIRS.every(k=>s.done[k]);
export const warmth=s=>10+REPAIRS.reduce((n,k)=>n+(s.done[k]?INFO[k].reward:0),0);
export const dailyIndex=date=>((Math.floor(date.getTime()/86400000)%COUNT)+COUNT)%COUNT;
export function order(s,key=s.selected){const r=s.repairs[key];return {type:r.type,tier:r.orderTier,reward:4*2**(r.orderTier-1)}}
export function selectRepair(s,key){if(!REPAIRS.includes(key)||s.done[key])return false;s.selected=key;return true}
const valid=i=>Number.isInteger(i)&&i>=0&&i<SIZE;
export function make(s,type){if(!TYPES.includes(type))return -1;const i=s.board.indexOf(null);if(i<0)return -1;s.board[i]=tile(type);s.moves++;return i}
export function transfer(s,a,b){
 if(!valid(a)||!valid(b)||a===b||!s.board[a])return 'invalid';const x=s.board[a],y=s.board[b];
 if(!y){s.board[b]=x;s.board[a]=null;s.moves++;return 'move'}
 if(x.type!==y.type||x.tier!==y.tier||x.tier>=5)return 'invalid';
 s.board[b]=tile(x.type,x.tier+1);s.board[a]=null;s.moves++;return 'merge';
}
export function recycle(s,i){if(!valid(i)||!s.board[i])return false;s.board[i]=null;s.moves++;return true}
export const matching=(s,i,key=s.selected)=>valid(i)&&!!s.board[i]&&s.board[i].type===order(s,key).type&&s.board[i].tier>=order(s,key).tier;
export function deliver(s,i,key=s.selected){if(!matching(s,i,key)||s.done[key])return 0;const reward=4*2**(s.board[i].tier-1);s.board[i]=null;s.coins+=reward;s.earned+=reward;s.deliveries++;s.moves++;return reward}
export function canRepair(s,key=s.selected){return REPAIRS.includes(key)&&!s.done[key]&&s.coins>=s.repairs[key].cost}
export function repair(s,key=s.selected){if(!canRepair(s,key))return false;s.coins-=s.repairs[key].cost;s.done[key]=true;s.moves++;return true}
export function restore(index,raw){
 const s=roomAt(index);if(!raw||typeof raw!=='object')return s;
 const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 if(!int(raw.coins,1e6)||!int(raw.earned,1e6)||raw.coins>raw.earned||!Array.isArray(raw.board)||raw.board.length!==SIZE)return s;
 const board=[];for(const p of raw.board){if(p===null){board.push(null);continue}if(!p||!TYPES.includes(p.type)||!int(p.tier,5)||p.tier<1)return s;board.push(tile(p.type,p.tier))}
 const done=Object.fromEntries(REPAIRS.map(k=>[k,raw.done?.[k]===true]));
 const spent=REPAIRS.reduce((v,k)=>v+(done[k]?s.repairs[k].cost:0),0);if(raw.earned-raw.coins!==spent)return s;
 s.board=board;s.done=done;s.coins=raw.coins;s.earned=raw.earned;s.selected=REPAIRS.includes(raw.selected)?raw.selected:REPAIRS.find(k=>!done[k])||'wall';s.moves=int(raw.moves,1e7)?raw.moves:0;s.deliveries=int(raw.deliveries,1e7)?raw.deliveries:0;return s
}
