export const SAVE_KEY='lja:mint-vault:v1';
export const LEVELS=1536,TRAYS=20,CAP=5;
export const NOTES=[
 {value:3,name:'Aqua',face:'#31d2f4',edge:'#1689b9',deep:'#10547e'},
 {value:4,name:'Gold',face:'#ffd441',edge:'#e3a323',deep:'#a7670e'},
 {value:5,name:'Amber',face:'#ff9c47',edge:'#df621f',deep:'#ac381e'},
 {value:7,name:'Berry',face:'#ff8bc8',edge:'#cf4e98',deep:'#852f75'},
 {value:12,name:'Violet',face:'#a66af5',edge:'#7644cf',deep:'#472879'},
 {value:20,name:'Mint',face:'#65dfb2',edge:'#2aa77e',deep:'#1c685a'}
];
export const THEMES=['Daylight Vault','Seafoam Bank','Rose Treasury','Indigo Reserve','Sunlit Mint','Pearl Counting Room','Lavender Vault','Astral Mint'];
export const rng=seed=>()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const int=(random,n)=>Math.floor(random()*n);
const shuffle=(a,r)=>{for(let i=a.length-1;i;i--){let j=int(r,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const top=a=>a.at(-1);
export function runLength(a){let n=0;while(n<a.length&&a[a.length-n-1]===top(a))n++;return n}
export const mergeable=a=>a.length===CAP&&runLength(a)===CAP;
export function moveCount(trays,from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from===to||!trays[from]||!trays[to])return 0;
 const a=trays[from],b=trays[to];if(!a.length||b.length===CAP||b.length&&top(a)!==top(b))return 0;
 return Math.min(runLength(a),CAP-b.length)
}
export const clone=s=>({trays:s.trays.map(a=>[...a]),reserve:s.reserve.map(a=>[...a]),merged:[...s.merged],moves:s.moves});
export function action(state,act){
 const s=clone(state);let event;
 if(act.kind==='move'){
  const n=moveCount(s.trays,act.from,act.to);if(!n)return null;
  const from=s.trays[act.from],notes=from.splice(from.length-n,n),start=s.trays[act.to].length;s.trays[act.to].push(...notes);
  event={kind:'move',from:act.from,to:act.to,notes,start}
 }else if(act.kind==='deal'){
  if(!s.reserve.length)return null;let i=act.to??s.trays.findIndex(a=>!a.length);
  if(!Number.isInteger(i)||!s.trays[i]||s.trays[i].length)return null;
  const notes=s.reserve.shift();s.trays[i]=notes.slice();event={kind:'deal',to:i,notes,start:0}
 }else if(act.kind==='merge'){
  const groups=[];for(let i=0;i<TRAYS;i++){if(mergeable(s.trays[i])&&(act.from===undefined||act.from===i)){const notes=s.trays[i].splice(0,CAP);s.merged[notes[0]]++;groups.push({from:i,notes})}}
  if(!groups.length)return null;event={kind:'merge',groups}
 }else return null;
 s.moves++;return {state:s,event}
}
export function signature(s){return s.trays.map(a=>a.join('')).join('|')+';'+s.reserve.map(a=>a.join('')).join('|')+';'+s.merged.join(',')}
export function totalNotes(s){return s.trays.reduce((n,a)=>n+a.length,0)+s.reserve.reduce((n,a)=>n+a.length,0)+s.merged.reduce((n,a)=>n+a*CAP,0)}
export function countGroups(s){return s.merged.reduce((n,a)=>n+a,0)}
export function complete(s){return s.trays.every(a=>!a.length)&&!s.reserve.length}
export function stageFor(id){
 id=Math.max(1,Math.min(LEVELS,Math.trunc(id)||1));let r=rng((id*2654435761)>>>0);
 const difficulty=Math.min(5,Math.floor((id-1)/12)),colors=Math.min(NOTES.length,5+Math.floor(difficulty/3)),groups=15+Math.min(2,Math.floor(difficulty*.45)),reserveCount=3+Math.floor(difficulty/3);
 const order=shuffle(Array.from({length:TRAYS},(_,i)=>i),r),trays=Array.from({length:TRAYS},()=>[]),palette=shuffle(Array.from({length:colors},(_,i)=>i),r);
 for(let i=0;i<groups;i++)trays[order[i]]=Array(CAP).fill(palette[i%colors]);
 // Inverse scrambling: each reverse move is accepted only when the public
 // forward move rule restores the exact prior board. Witness is legal.
 let reverse=[],recent=new Set([trays.map(a=>a.join('')).join('|')]),goal=26+difficulty*10+(id%7);
 for(let attempts=0;attempts<goal*42&&reverse.length<goal;attempts++){
  let s=int(r,TRAYS),d=int(r,TRAYS);if(s===d||!trays[s].length||trays[d].length===CAP)continue;
  let src=trays[s],dst=trays[d],c=top(src),max=Math.min(runLength(src),CAP-dst.length);if(!max)continue;
  let k=1+int(r,max),old=src.length;
  if(old>k&&src[old-k-1]!==c)continue;
  let moved=src.splice(old-k,k);dst.push(...moved);
  let key=trays.map(a=>a.join('')).join('|');
  if(moveCount(trays,d,s)!==k||recent.has(key)){
   src.push(...dst.splice(dst.length-k,k));continue
  }
  reverse.push({kind:'move',from:d,to:s});recent.add(key)
 }
 // Put several actual scrambled trays into the reserve. Dealing these exact
 // bundles into their original empty locations reconstructs the witness.
 const occupied=shuffle(order.filter(i=>trays[i].length>0),r).sort((a,b)=>trays[b].length-trays[a].length);
 const selected=occupied.slice(0,reserveCount),reserve=[],deals=[];
 for(const i of selected){reserve.push(trays[i].splice(0));deals.push({kind:'deal',to:i})}
 const initial={trays,reserve,merged:NOTES.map(()=>0),moves:0};
 const witness=[...deals,...reverse.reverse(),{kind:'merge'}];
 const counts=NOTES.map(()=>0);for(const a of initial.trays)for(const n of a)counts[n]++;for(const a of initial.reserve)for(const n of a)counts[n]++;
 return {id,theme:THEMES[Math.floor((id-1)/8)%THEMES.length],themeIndex:Math.floor((id-1)/8)%THEMES.length,groups,counts,initial,witness}
}
export function hint(s,stage){
 if(complete(s))return null;
 // Follow a fully verified route whenever our position matches it.
 let p=stage.initial;
 for(const act of stage.witness){if(signature(p)===signature(s))return act;const next=action(p,act);if(!next)break;p=next.state}
 if(s.trays.some(mergeable))return {kind:'merge'};
 // A short deterministic search prioritizes completing a new homogeneous tray.
 const root=signature(s),seen=new Set([root]),queue=[{s,first:null,depth:0}];let best=null,bestScore=-Infinity;
 for(let n=0;n<queue.length&&n<900;n++){
  const q=queue[n];if(q.depth>=4)continue;
  const candidates=[];
  for(let a=0;a<TRAYS;a++)if(q.s.trays[a].length)for(let b=0;b<TRAYS;b++){
   let count=moveCount(q.s.trays,a,b);if(!count)continue;
   if(!q.s.trays[b].length&&count===q.s.trays[a].length)continue;
   candidates.push({kind:'move',from:a,to:b})
  }
  const empty=q.s.trays.findIndex(a=>!a.length);if(empty>=0&&q.s.reserve.length)candidates.push({kind:'deal',to:empty});
  for(const a of candidates){const p=action(q.s,a)?.state;if(!p)continue;const key=signature(p);if(seen.has(key))continue;seen.add(key);
   const first=q.first||a;if(p.trays.some(mergeable))return first;
   let score=p.trays.reduce((t,x)=>t+runLength(x)**2,0)+p.trays.filter(x=>!x.length).length*2-p.reserve.length*3-q.depth;
   if(score>bestScore){bestScore=score;best=first}
   if(queue.length<900)queue.push({s:p,first,depth:q.depth+1})
  }
 }
 return best
}
export function fresh(){return {level:1,best:0,state:clone(stageFor(1).initial),history:[]}}
export function sanitizedState(raw,stage){
 if(!raw||!Array.isArray(raw.trays)||raw.trays.length!==TRAYS||!raw.trays.every(a=>Array.isArray(a)&&a.length<=CAP&&a.every(n=>Number.isInteger(n)&&n>=0&&n<NOTES.length))||
 !Array.isArray(raw.reserve)||raw.reserve.length>stage.initial.reserve.length||!raw.reserve.every(a=>Array.isArray(a)&&a.length>0&&a.length<=CAP&&a.every(n=>Number.isInteger(n)&&n>=0&&n<NOTES.length))||
 !Array.isArray(raw.merged)||raw.merged.length!==NOTES.length||!raw.merged.every(n=>Number.isInteger(n)&&n>=0&&n<=stage.groups)||!Number.isInteger(raw.moves)||raw.moves<0||raw.moves>1000000)return null;
 const counts=raw.merged.map(n=>n*CAP);for(const a of raw.trays)for(const n of a)counts[n]++;for(const a of raw.reserve)for(const n of a)counts[n]++;
 if(counts.some((n,i)=>n!==stage.counts[i]))return null;
 return clone(raw)
}
export function restore(raw){
 const level=Math.min(LEVELS,Math.max(1,Math.trunc(Number(raw?.level))||1)),stage=stageFor(level),state=sanitizedState(raw?.state,stage)||clone(stage.initial);
 const history=Array.isArray(raw?.history)?raw.history.slice(-30).map(x=>sanitizedState(x,stage)).filter(Boolean):[];
 return {level,best:Math.max(0,Math.min(LEVELS,Math.trunc(Number(raw?.best))||0)),state,history}
}
