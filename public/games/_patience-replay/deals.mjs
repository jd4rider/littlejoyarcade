// Each numbered deal starts from an independent deterministic construction.
// The real card rules replay a complete witness before any generated deal is returned.
export const EXTRA_DEALS=1024, DEAL_COUNT=3+EXTRA_DEALS;
export const modes=['aceskings','bristol','nestor','crescent','dial','simon','labyrinth','seasons'];
export const hasDeals=mode=>modes.includes(mode);
const suits=['C','D','H','S'],rank=c=>Number(c.slice(1).split('#')[0]),suit=c=>c[0],cycle=n=>Array.from({length:6},(_,i)=>(n+i-1)%6+1),zero=()=>Object.fromEntries(suits.map(s=>[s,0]));
const state=(mode,level,extra)=>({mode,turn:1,winner:0,ply:0,level,...extra});
function rng(mode,level,attempt){let n=2166136261;for(let c of mode+':'+level+':'+attempt)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return ()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296}}
const pick=(xs,r)=>xs[Math.floor(r()*xs.length)],shuffle=(xs,r)=>{let a=[...xs];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function weave(tracks,r){let a=tracks.map(t=>[...t]),result=[];while(a.some(t=>t.length)){let t=pick(a.filter(t=>t.length),r);result.push(t.shift())}return result}
function distribute(plan,cols,depth,stockCount,r){let slots=shuffle([...Array.from({length:cols},(_,i)=>Array(depth).fill(i)).flat(),...Array(stockCount).fill(-1)],r);let c=Array.from({length:cols},()=>[]),stock=[];plan.forEach((p,i)=>slots[i]===-1?stock.push(p.c):c[slots[i]].unshift(p.c));return{cols:c,stock}}
function buildFoundations(mode,level,r){
 let tracks,extra,shape;
 if(mode==='aceskings'){tracks=suits.flatMap((s,i)=>[[1,2,3,4,5,6].map(n=>({c:s+n,to:'up'+i})),[6,5,4,3,2,1].map(n=>({c:s+n+'#2',to:'down'+i}))]);shape=[4,6,24];extra={waste:[],up:[0,0,0,0],down:[7,7,7,7]}}
 if(mode==='bristol'){tracks=suits.map((s,i)=>[1,2,3,4,5,6].map(n=>({c:s+n,to:'up'+i})));shape=[6,3,6];extra={wastes:[[],[],[]],up:[0,0,0,0]}}
 if(mode==='crescent'){tracks=suits.flatMap(s=>[[2,3,4,5,6].map(n=>({c:s+n,to:'up'+s})),[5,4,3,2,1].map(n=>({c:s+n+'#2',to:'down'+s}))]);shape=[8,5,0];extra={up:Object.fromEntries(suits.map(s=>[s,1])),down:Object.fromEntries(suits.map(s=>[s,6])),rotates:3}}
 if(mode==='dial'){let bases=Object.fromEntries(suits.map(s=>[s,1+Math.floor(r()*6)]));tracks=suits.map(s=>cycle(bases[s]).map(n=>({c:s+n,to:'f'+s})));shape=[4,6,0];extra={bases,found:zero()}}
 if(mode==='seasons'){let start=1+Math.floor(r()*6);tracks=suits.map(s=>cycle(start).map(n=>({c:s+n,to:'f'+s})));shape=[4,3,12];extra={start,waste:[],found:zero(),recycles:2}}
 let plan=weave(tracks,r),{cols,stock}=distribute(plan,...shape,r);
 if(mode==='seasons')cols.push([]);
 let s=state(mode,level,{cols,...(shape[2]?{stock}:{}),...extra});
 return {s,solve(legal,step){let moves=[],q=s;for(let p of plan){let a=legal(q).find(a=>a.c===p.c&&a.to===p.to);for(let limit=0;!a&&limit<2&&q.stock?.includes(p.c);limit++){const draw=legal(q).find(a=>['draw','deal'].includes(a.kind));if(!draw)return null;moves.push(draw.id);q=step(q,draw);a=legal(q).find(a=>a.c===p.c&&a.to===p.to)}if(!a)return null;moves.push(a.id);q=step(q,a);if(!q)return null}return q.winner===1?moves:null}}
}
function buildNestor(level,r){
 let pairs=shuffle(Array.from({length:6},(_,i)=>{let a=shuffle(suits,r).map(s=>s+(i+1));return[a.slice(0,2),a.slice(2)]}).flat(),r);
 let cols=Array.from({length:5},()=>[]),reserve=Array(4).fill(null);
 for(let pair of [...pairs].reverse()){let slots=[...cols.flatMap((c,i)=>c.length<4?[{i}]:[]),...reserve.flatMap((c,i)=>c===null?[{j:i}]:[])];if(slots.length<2)return null;
  let a=pick(slots,r),b=pick(slots.filter(x=>x!==a),r);for(let [k,x] of [a,b].entries())if(x.i!==undefined)cols[x.i].push(pair[k]);else reserve[x.j]=pair[k]}
 if(cols.some(c=>c.length!==4)||reserve.some(c=>!c))return null;
 let s=state('nestor',level,{cols,reserve});
 return {s,solve(legal,step){let q=s,moves=[];for(let p of pairs){let a=legal(q).find(a=>a.kind==='pair'&&a.x.c===p[0]&&a.y.c===p[1]);if(!a)return null;moves.push(a.id);q=step(q,a);if(!q)return null}return q.winner===1?moves:null}}
}
function buildLabyrinth(level,r,attempt){
 let tracks=suits.map(s=>[2,3,4,5,6].map(n=>s+n)),stock=attempt<12?shuffle(tracks.flat(),r):weave(tracks,r);
 let s=state('labyrinth',level,{cols:Array.from({length:4},()=>[]),stock,found:Object.fromEntries(suits.map(s=>[s,1]))});
 return {s,solve(legal,step){let q=s,moves=[];while(!q.winner&&moves.length<30){let options=legal(q),a=options.find(a=>a.kind==='found')??options.find(a=>a.kind==='deal');if(!a)return null;moves.push(a.id);q=step(q,a);if(!q)return null}return q.winner===1?moves:null}}
}
const suitedRun=tail=>tail.every((c,i)=>suit(c)===suit(tail[0])&&rank(c)===rank(tail[0])-i);
const fullRun=cols=>cols.some(c=>c.length>=6&&rank(c.at(-6))===6&&suitedRun(c.slice(-6)));
function buildSimon(level,r){
 const segments=suits.flatMap(s=>{let n=1+Math.floor(r()*5),a=[6,5,4,3,2,1].map(x=>s+x);return[a.slice(0,n),a.slice(n)]});
 let cols=shuffle(segments,r).map(a=>[...a]),backs=[];
 for(let turn=0;turn<10;turn++){let candidates=[];for(let i=0;i<cols.length;i++)for(let k=0;k<cols[i].length;k++){let tail=cols[i].slice(k);if(!suitedRun(tail)||k&&rank(cols[i][k-1])!==rank(tail[0])+1)continue;
  for(let j=0;j<cols.length;j++)if(j!==i&&cols[j].length&&cols[j].length+tail.length<=6){let newCols=cols.map(c=>[...c]);newCols[j].push(...newCols[i].splice(k));if(fullRun(newCols))continue;candidates.push({cols:newCols,from:j,to:i,at:cols[j].length})}}
  if(!candidates.length)break;let x=pick(candidates,r);cols=x.cols;backs.unshift({from:x.from,to:x.to,at:x.at})
 }
 let s=state('simon',level,{cols,cleared:[]});
 return {s,solve(legal,step){let q=s,moves=[];for(let b of backs){let a=legal(q).find(a=>a.ci===b.from&&a.i===b.at&&a.j===b.to);if(!a)return null;moves.push(a.id);q=step(q,a);if(!q)return null}
 while(!q.winner&&moves.length<25){let a=legal(q).find(a=>step(q,a)?.cleared.length>q.cleared.length);if(!a)return null;moves.push(a.id);q=step(q,a)}
 return q.winner===1?moves:null}}
}
export function generatedDeal(mode,level,legal,step){
 if(!hasDeals(mode)||!Number.isInteger(level)||level<3||level>=DEAL_COUNT)throw RangeError('Unknown practice deal');
 for(let attempt=0;attempt<48;attempt++){let r=rng(mode,level,attempt),d=mode==='nestor'?buildNestor(level,r):mode==='labyrinth'?buildLabyrinth(level,r,attempt):mode==='simon'?buildSimon(level,r):buildFoundations(mode,level,r);
  if(!d)continue;let witness=d.solve(legal,step);if(witness)return {...d.s,witness,route:true}}
 throw Error('No verified deal constructed for '+mode+' '+level)
}
export function routeHint(s,legal){return s.route&&Array.isArray(s.witness)?legal(s).find(a=>a.id===s.witness[s.ply])??null:null}
