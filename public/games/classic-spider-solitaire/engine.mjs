// Classic two-deck Spider Solitaire. IDs are unique even in one-suit mode.
export const SAVE_KEY='lja:classic-spider-solitaire:v1';
export const SUITS=[1,2,4],GLYPHS=['♠','♥','♣','♦'],RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const bounded=(x,low,high,fallback)=>Number.isFinite(x)?Math.max(low,Math.min(high,Math.floor(x))):fallback;
export const rank=id=>id%13+1;
export const suit=(id,count)=>Math.floor(id/13)%count;
export const label=(id,count)=>RANKS[rank(id)]+GLYPHS[suit(id,count)];
const clone=s=>JSON.parse(JSON.stringify(s));
const idOk=id=>Number.isInteger(id)&&id>=0&&id<104;
const rnd=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function shuffle(a,seed){a=a.slice();let r=rnd(seed);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[j],a[i]]=[a[i],a[j]]}return a}
const size=i=>i<4?6:5;
export function create(seed=Date.now(),count=1){
 const suits=SUITS.includes(count)?count:1,number=bounded(seed,1,4294967295,1),deck=shuffle(Array.from({length:104},(_,i)=>i),number),tableau=[];
 for(let i=0;i<10;i++){const n=size(i),p=deck.splice(0,n);tableau.push(p.map((id,j)=>({id,up:j===n-1})))}
 return {seed:number,suits,tableau,stock:deck,foundations:[],moves:0};
}
export function tail(s,col,index){
 const p=s.tableau[col];if(!p||!Number.isInteger(index)||index<0||index>=p.length||!p[index].up)return null;
 const a=p.slice(index);for(let i=1;i<a.length;i++)if(!a[i].up||rank(a[i-1].id)!==rank(a[i].id)+1||suit(a[i-1].id,s.suits)!==suit(a[i].id,s.suits))return null;return a;
}
export function canMove(s,from,index,to){
 if(!Number.isInteger(to)||to===from||to<0||to>=10)return false;const run=tail(s,from,index),p=s.tableau[to];if(!run||!p)return false;
 const top=p.at(-1);return !top||top.up&&rank(top.id)===rank(run[0].id)+1;
}
function clean(s){
 let changed=true;
 while(changed){changed=false;for(const p of s.tableau){
  if(p.length&&!p.at(-1).up)p.at(-1).up=true;
  if(p.length<13)continue;
  const a=p.slice(-13),color=suit(a[0].id,s.suits);
  if(a.every((c,i)=>c.up&&rank(c.id)===13-i&&suit(c.id,s.suits)===color)){s.foundations.push(a.map(c=>c.id));p.splice(-13);changed=true;}
 }}
 return s;
}
export function move(s,from,index,to){
 if(!canMove(s,from,index,to))return null;
 const n=clone(s);n.tableau[to].push(...n.tableau[from].splice(index));n.moves++;return clean(n);
}
export const canDeal=s=>s.stock.length>=10&&s.tableau.every(p=>p.length>0);
export function deal(s){
 if(!canDeal(s))return null;const n=clone(s);
 for(let i=0;i<10;i++)n.tableau[i].push({id:n.stock.shift(),up:true});
 n.moves++;return clean(n);
}
export const won=s=>s.foundations.length===8;
export function legal(s){const out=[];for(let from=0;from<10;from++)for(let index=0;index<s.tableau[from].length;index++)if(tail(s,from,index))for(let to=0;to<10;to++)if(canMove(s,from,index,to))out.push({from,index,to});return out}
export function hint(s){
 if(won(s))return null;
 const choices=legal(s).map(a=>{const p=s.tableau[a.from],q=s.tableau[a.to],r=tail(s,a.from,a.index),top=q.at(-1);const n=move(s,a.from,a.index,a.to);
  let score=(n.foundations.length-s.foundations.length)*200+(p[a.index-1]&&!p[a.index-1].up?45:0)+(top&&suit(top.id,s.suits)===suit(r[0].id,s.suits)?25:0)+(a.index===0?10:0)+r.length;
  if(!q.length&&a.index===0)score-=100;return {...a,score};
 }).sort((a,b)=>b.score-a.score);
 if(choices[0]&&choices[0].score>10)return {kind:'move',...choices[0]};
 if(canDeal(s))return {kind:'deal'};
 return choices[0]?{kind:'move',...choices[0]}:null;
}
export function validate(s){
 if(!s||!SUITS.includes(s.suits)||!Number.isSafeInteger(s.seed)||s.seed<1||s.seed>4294967295||!Number.isSafeInteger(s.moves)||s.moves<0||!Array.isArray(s.tableau)||s.tableau.length!==10||!Array.isArray(s.stock)||s.stock.length%10!==0||s.stock.length>50||!Array.isArray(s.foundations)||s.foundations.length>8)return false;
 const ids=[];
 for(const p of s.tableau){if(!Array.isArray(p))return false;let up=false;for(const c of p){if(!c||!idOk(c.id)||typeof c.up!=='boolean'||up&&!c.up)return false;up=up||c.up;ids.push(c.id)}if(p.length&&!p.at(-1).up)return false}
 for(const id of s.stock){if(!idOk(id))return false;ids.push(id)}
 for(const p of s.foundations){if(!Array.isArray(p)||p.length!==13||p.some((c,i)=>!idOk(c)||rank(c)!==13-i||suit(c,s.suits)!==suit(p[0],s.suits)))return false;ids.push(...p)}
 return ids.length===104&&new Set(ids).size===104;
}
export function restore(raw){
 if(!raw||!validate(raw.state))return null;
 return {state:raw.state,history:Array.isArray(raw.history)?raw.history.slice(-100).filter(validate):[],wide:!!raw.wide};
}
