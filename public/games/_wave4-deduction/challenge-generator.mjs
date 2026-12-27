// Original deterministic challenge construction. Seed IDs are pinned by the verified bank.
import {range,orth,neighbors,connected} from './runner.mjs?v=1.1.0';
const sum = a => a.reduce((n,x)=>n+x,0);
const rows = (s,w) => range(s.length/w).map(r=>s.slice(r*w,(r+1)*w));
const cols = (s,w) => range(w).map(c=>s.filter((_,i)=>i%w===c));
const groups = a => [...new Set(a)].map(k=>range(a.length).filter(i=>a[i]===k));
const adjPairs = w => range(w*w).flatMap(i=>orth(i,w,w).filter(j=>i<j).map(j=>[i,j]));
const diag = (i,w) => neighbors(i,w,w).filter(j=>!orth(i,w,w).includes(j));
const count = (s,a) => sum(a.map(i=>Number(s[i]===1)));
const components = (ids,adj) => {
 const left=new Set(ids),out=[];
 while(left.size){const first=left.values().next().value,g=[first];left.delete(first);
  for(let k=0;k<g.length;k++)for(const j of adj(g[k]))if(left.delete(j))g.push(j);
  out.push(g);
 }return out;
};
const directions=[[0,1],[1,0],[0,-1],[-1,0]];
const ray=(i,d,w)=>{let [r,c]=[Math.floor(i/w),i%w], [dr,dc]=directions[d],out=[];for(r+=dr,c+=dc;r>=0&&r<w&&c>=0&&c<w;r+=dr,c+=dc)out.push(r*w+c);return out};
const sight=(s,i,w)=>1+sum(directions.map((_,d)=>{const a=ray(i,d,w),j=a.findIndex(k=>s[k]);return j<0?a.length:j}));
const rect=(ids,w)=>{const r=ids.map(i=>Math.floor(i/w)),c=ids.map(i=>i%w);return ids.length===(Math.max(...r)-Math.min(...r)+1)*(Math.max(...c)-Math.min(...c)+1)};
const totals=(s,w)=>[...rows(s,w).map(sum),...cols(s,w).map(sum)];
const weighted=(s,w)=>[...rows(s,w),...cols(s,w)].map(a=>sum(a.map((v,i)=>v*(i+1))));
const signs=(s,w)=>[...rows(s,w),...cols(s,w)].map(a=>[a.filter(v=>v===1).length,a.filter(v=>v===-1).length]);
const RNG = seed => {
 let x=(seed^0xa7f32bb1)>>>0;
 const next=()=>{x=(x+0x6D2B79F5)>>>0;let t=x;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
 const int=n=>Math.floor(next()*n);
 const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=int(i+1);[b[i],b[j]]=[b[j],b[i]]}return b};
 return {next,int,shuffle,pick:a=>a[int(a.length)]};
};
const normalize=a=>{const ids=new Map();return a.map(v=>{if(!ids.has(v))ids.set(v,ids.size);return ids.get(v)})};
function partition(w,r,n,min=1,max=w*w){
 let cells=Array(w*w).fill(-1);const seeds=r.shuffle(range(w*w)).slice(0,n);seeds.forEach((p,i)=>cells[p]=i);
 let sizes=Array(n).fill(1),empty=w*w-n;
 while(empty){
  let options=range(n).filter(i=>sizes[i]<max).flatMap(i=>{
   const edge=[...new Set(range(cells.length).filter(j=>cells[j]===i).flatMap(j=>orth(j,w,w)).filter(j=>cells[j]===-1))];
   return edge.map(p=>[i,p]);
  });
  if(!options.length)return null;
  const small=options.filter(([i])=>sizes[i]<min);
  const [id,p]=r.pick(small.length?small:options);cells[p]=id;sizes[id]++;empty--;
 }
 return sizes.every(s=>s>=min&&s<=max)?normalize(cells):null;
}
const perms=a=>a.length===0?[[]]:a.flatMap((x,i)=>perms(a.filter((_,j)=>i!==j)).map(p=>[x,...p]));
const latinRows=perms([1,2,3,4]);
function latin(r){
 const a=[];
 const solve=()=>{if(a.length===4)return true;
 for(const row of r.shuffle(latinRows)){if(a.some(old=>row.some((v,i)=>old[i]===v)))continue;a.push(row);if(solve())return true;a.pop()}return false};
 return solve()?a.flat():null;
}
function latinLevel(id,r){
 const goal=latin(r),fixed=r.shuffle(range(16)).slice(0,2+r.int(4)).sort((a,b)=>a-b);
 const l={w:4,h:4,goal,fixed};
 if(id==='ribbon-ranks'){
  let regions=Array(16).fill(-1),next=0;
  for(const p of r.shuffle(range(16))){
   if(regions[p]>=0)continue;
   let g=[p],size=2+r.int(3);regions[p]=next;
   while(g.length<size){
    const choices=[...new Set(g.flatMap(i=>orth(i,4,4)))].filter(i=>regions[i]<0&&(!g.some(j=>goal[j]===goal[i]))&&(Math.min(...g.map(j=>goal[j]))-1===goal[i]||Math.max(...g.map(j=>goal[j]))+1===goal[i]));
    if(!choices.length)break;const j=r.pick(choices);regions[j]=next;g.push(j);
   }next++;
  }
  l.regions=normalize(regions);
  if(groups(l.regions).filter(g=>g.length>1).length<3)return null;
 }else{
  const edges=adjPairs(4).flatMap(([a,b])=>{
   const x=goal[a],y=goal[b],options=id==='pearl-dot-latin'?[...(Math.abs(x-y)===1?['○']:[]),...(x===2*y||y===2*x?['●']:[])]:x+y===5?['V']:x+y===7?['VII']:[];
   return options.length&&r.next()<.86?[[a,b,r.pick(options)]]:[];
  });if(edges.length<4)return null;l.edges=edges;
 }
 return l;
}
function independent(w,r,min=4,max=10){
 const goal=Array(w*w).fill(0),target=min+r.int(max-min+1);
 for(const i of r.shuffle(range(goal.length))){if(!orth(i,w,w).some(j=>goal[j]))goal[i]=1;if(sum(goal)>=target)break}
 return goal;
}
const randomBits=(w,r,p=.43)=>range(w*w).map(()=>Number(r.next()<p));
const clueSet=(g,r,p=.67)=>g.filter(()=>r.next()<p);
function tileDominoes(r){
 const rem=new Set(range(16)),pairs=[];
 const solve=()=>{if(!rem.size)return true;const i=rem.values().next().value;rem.delete(i);
  for(const j of r.shuffle(orth(i,4,4)).filter(j=>rem.has(j))){rem.delete(j);pairs.push([i,j]);if(solve())return true;pairs.pop();rem.add(j)}rem.add(i);return false};
 return solve()?pairs.map(p=>p.sort((a,b)=>a-b)).sort((a,b)=>a[0]-b[0]):null;
}
function magnetLevel(r){
 const pairs=tileDominoes(r),goal=Array(16).fill(0);
 for(const [a,b] of r.shuffle(pairs)){
  for(const v of r.shuffle([1,-1,0])){if(v&& (orth(a,4,4).some(j=>goal[j]===v)||orth(b,4,4).some(j=>goal[j]===-v)))continue;goal[a]=v;goal[b]=-v;break}
 }
 if(goal.filter(Boolean).length<8)return null;
 return {w:4,h:4,goal,pairs,totals:signs(goal,4)};
}
const combos4=a=>a.flatMap((v,i)=>a.slice(i+1).flatMap((w,j)=>a.slice(i+j+2).flatMap((x,k)=>a.slice(i+j+k+3).map(y=>[v,w,x,y]))));
function tetroLevel(r){
 const w=5,regions=partition(w,r,3+r.int(2),5,11);if(!regions)return null;
 const choices=groups(regions).map(g=>r.shuffle(combos4(g).filter(a=>connected(a,j=>orth(j,w,w))&&!(rect(a,w)&&new Set(a.map(i=>i%w)).size===2))));
 if(choices.some(c=>!c.length))return null;
 const goal=Array(w*w).fill(0),picks=[];
 // Build a connected non-square chain; model checks shape distinction as final witness.
 for(const list of choices){const has=picks.length>0,opts=list.filter(g=>!has||g.some(i=>orth(i,w,w).some(j=>goal[j])));const g=r.pick(opts.length?opts:list);picks.push(g);g.forEach(i=>goal[i]=1)}
 return {w,h:w,goal,regions};
}
function fillLevel(r){
 const w=4,regions=partition(w,r,4+r.int(3),1,5);if(!regions)return null;
 const gr=groups(regions),goal=regions.map(k=>gr[k].length);
 for(const [a,b] of adjPairs(w))if(regions[a]!==regions[b]&&goal[a]===goal[b])return null
 return {w,h:w,goal,fixed:gr.map(g=>r.pick(g))};
}
function rectangles(w,r,n,diagonal,min=1,max=4){
 const goal=Array(w*w).fill(0);let placed=0;
 for(let t=0;t<90&&placed<n;t++){
  const h=min+r.int(Math.min(max,w)-min+1),b=min+r.int(Math.min(max,w)-min+1);
  const row=r.int(w-h+1),col=r.int(w-b+1);
  const cells=range(h*b).map(i=>(row+Math.floor(i/b))*w+col+i%b);
  if(cells.some(i=>goal[i]||(diagonal?neighbors(i,w,w):orth(i,w,w)).some(j=>goal[j])))continue;
  cells.forEach(i=>goal[i]=1);placed++;
 }
 return placed>=Math.min(n,2)?goal:null;
}
function slashEdges(s,w){return s.flatMap((v,i)=>{if(!v)return[];const a=Math.floor(i/w)*(w+1)+i%w;return[v===1?[a,a+w+2]:[a+1,a+w+1]]})}
function acyclic(es,n){const p=range(n),find=i=>p[i]===i?i:p[i]=find(p[i]);for(const[a,b]of es){const x=find(a),y=find(b);if(x===y)return false;p[x]=y}return true}
function slashLevel(r){
 const w=5,goal=Array(w*w).fill(0);
 for(const i of r.shuffle(range(goal.length))){
  goal[i]=1+r.int(2);if(!acyclic(slashEdges(goal,w),(w+1)**2))goal[i]=3-goal[i];
  if(!acyclic(slashEdges(goal,w),(w+1)**2))return null;
 }
 const clues=Array((w+1)**2).fill(0);for(const [a,b]of slashEdges(goal,w)){clues[a]++;clues[b]++}
 return {w,h:w,goal,clues};
}
function windLevel(r){
 const w=4,centers=r.shuffle(range(w*w)).slice(0,3+r.int(4)).sort((a,b)=>a-b);
 const occupied=new Set(centers),rays=[],dirs=new Set();
 const candidates=[];
 for(const c of centers)for(let d=0;d<4;d++){
  let cells=[];for(const i of ray(c,d,w)){if(centers.includes(i))break;cells.push(i);candidates.push({c,d,cells:[...cells]})}
 }
 const at=range(w*w).map(i=>candidates.filter(a=>a.cells.includes(i)));
 let steps=0;
 const search=()=>{
  if(occupied.size===w*w)return centers.every(c=>rays.some(a=>a.c===c));
  if(++steps>2000)return false;
  let choices=null;
  for(const i of range(w*w).filter(i=>!occupied.has(i))){
   const opts=at[i].filter(a=>!dirs.has(a.c+':'+a.d)&&a.cells.every(j=>!occupied.has(j)));
   if(!opts.length)return false;if(!choices||opts.length<choices.length)choices=opts;
  }
  for(const a of r.shuffle(choices)){rays.push(a);dirs.add(a.c+':'+a.d);a.cells.forEach(i=>occupied.add(i));if(search())return true;rays.pop();dirs.delete(a.c+':'+a.d);a.cells.forEach(i=>occupied.delete(i))}
  return false;
 };
 if(!search())return null;
 return {w,h:w,centers,goal:rays,clues:Object.fromEntries(centers.map(c=>[c,sum(rays.filter(a=>a.c===c).map(a=>a.cells.length))]))};
}
export function generateChallenge(id,seed){
 const r=RNG(seed);
 if(['pearl-dot-latin','roman-sum-latin','ribbon-ranks'].includes(id))return latinLevel(id,r);
 if(id==='polar-domino-tray')return magnetLevel(r);
 if(id==='tetra-patch')return tetroLevel(r);
 if(id==='number-garden-beds')return fillLevel(r);
 if(id==='slant-constellations')return slashLevel(r);
 if(id==='four-wind-plazas')return windLevel(r);
 let w=4,goal,clues,fixed,regions,l;
 if(id==='cloud-bank-mosaic'){
  w=5+r.int(3);goal=rectangles(w,r,2+r.int(w-3),true,2,4);
  return goal?{w,h:w,goal,totals:totals(goal,w)}:null;
 }
 if(id==='weighted-weave'){goal=randomBits(w,r,.5);return sum(goal)>=5&&sum(goal)<=11?{w,h:w,goal,totals:weighted(goal,w)}:null}
 if(id==='crystal-cavern'){
  goal=randomBits(w,r,.26);if(sum(goal)<3||sum(goal)>8)return null;
  const clear=range(16).filter(i=>!goal[i]);fixed=clueSet(clear,r,.75);
  if(fixed.length<4)return null;clues=Object.fromEntries(fixed.map(i=>[i,sight(goal,i,w)]));
 }else if(id==='diagonal-archipelago'){
  w=5+r.int(2);goal=independent(w,r,Math.floor(w*w*.32),Math.ceil(w*w*.52));
  const islands=components(range(w*w).filter(i=>goal[i]),i=>diag(i,w));
  if(islands.length<2)return null;clues=Object.fromEntries(islands.map(g=>[r.pick(g),g.length]));
 }else if(id==='room-island-gardens'){
  regions=partition(w,r,4+r.int(3),2,6);if(!regions)return null;
  goal=Array(w*w).fill(0);
  for(const g of r.shuffle(groups(regions))){
   const available=g.filter(i=>orth(i,w,w).every(j=>!goal[j]||regions[j]===regions[i]));
   if(!available.length||r.next()<.15)continue;
   let picked=[r.pick(available)],target=1+r.int(available.length);
   while(picked.length<target){const a=available.filter(i=>!picked.includes(i)&&orth(i,w,w).some(j=>picked.includes(j)));if(!a.length)break;picked.push(r.pick(a))}
   picked.forEach(i=>goal[i]=1);
  }
  if(sum(goal)<4||groups(regions).filter(g=>count(goal,g)>0).length<3)return null;
  return {w,h:w,goal,regions,counts:groups(regions).map(g=>count(goal,g))};
 }else if(id==='reed-bar-rooms'){
  w=5+r.int(3);goal=Array(w*w).fill(0);
  // Start from straight separating bars, then insert independently valid partial bars.
  const n=1+r.int(Math.floor((w+1)/2)),axis=r.int(2),lines=[];
  for(const a of r.shuffle(range(w))){if(lines.some(b=>Math.abs(a-b)<2))continue;lines.push(a);if(lines.length>=n)break}
  for(const a of lines)for(let b=0;b<w;b++)goal[axis?a*w+b:b*w+a]=1;
  for(let t=0;t<3;t++){
   const i=r.int(w*w),d=r.int(4),cells=[i,...ray(i,d,w).slice(0,r.int(w))];
   const next=goal.map((v,j)=>v||Number(cells.includes(j)));
   if(components(range(w*w).filter(j=>next[j]),j=>orth(j,w,w)).every(g=>new Set(g.map(k=>Math.floor(k/w))).size===1||new Set(g.map(k=>k%w)).size===1)&&components(range(w*w).filter(j=>!next[j]),j=>orth(j,w,w)).every(g=>rect(g,w)))goal=next;
  }
  const clear=components(range(w*w).filter(i=>!goal[i]),i=>orth(i,w,w));if(clear.length<2)return null;
  fixed=clear.map(g=>r.pick(g));clues=Object.fromEntries(clear.map((g,j)=>[fixed[j],g.length]));
 }else if(id==='context-corners'){
  w=5;goal=independent(w,r,6,12);
  const opts=clueSet(range(w*w),r,.78);if(opts.length<12)return null;
  clues=Object.fromEntries(opts.map(i=>[i,count(goal,goal[i]?diag(i,w):orth(i,w,w))]));
 }else if(id==='honest-signposts'){
  w=5;goal=independent(w,r,5,9);const opts=clueSet(range(w*w),r,.8);if(opts.length<12)return null;
  clues=Object.fromEntries(opts.map(i=>{const d=r.pick(range(4).filter(k=>ray(i,k,w).length)),v=count(goal,ray(i,d,w));return [i,{d,v:goal[i]?((v+1)%(ray(i,d,w).length+1)):v}]}));
 }else if(id==='chocolate-room-box'){
  regions=partition(w,r,4+r.int(3),2,6);goal=rectangles(w,r,3+r.int(3),false,1,3);if(!regions||!goal||sum(goal)<5)return null;
  return {w,h:w,goal,regions,counts:groups(regions).map(g=>count(goal,g))};
 }else return null;
 l={w,h:w,goal,clues};if(fixed)l.fixed=fixed;return l;
}
// Canonical public puzzle signatures. Rotation/reflection and arbitrary room IDs
// are not counted as new boards. Weighted clues depend on absolute positions, so
// their displayed targets are canonicalized separately from the witness shape.
const transform=(i,w,k)=>{let row=Math.floor(i/w),col=i%w;if(k>=4)col=w-1-col;for(let t=0;t<(k%4);t++)[row,col]=[col,w-1-row];return row*w+col};
const mapGrid=(a,w,k)=>{let out=Array(a.length);for(let i=0;i<a.length;i++)out[transform(i,w,k)]=a[i];return out};
const keyPairs=o=>Object.entries(o).sort((a,b)=>Number(a[0])-Number(b[0]));
function signatureFor(id,l,k){
 const w=l.w,t=i=>transform(i,w,k);
 let result=[w];
 if(l.fixed)result.push(l.fixed.map(i=>[t(i),['number-garden-beds','pearl-dot-latin','roman-sum-latin','ribbon-ranks'].includes(id)?l.goal[i]:0]).sort((a,b)=>a[0]-b[0]));
 if(l.edges)result.push(l.edges.map(([a,b,c])=>[Math.min(t(a),t(b)),Math.max(t(a),t(b)),c]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));
 if(l.regions){
  const mapped=mapGrid(l.regions,w,k),norm=normalize(mapped);result.push(norm);
  if(l.counts)result.push([...new Set(mapped)].map(i=>l.counts[groups(l.regions).findIndex(g=>l.regions[g[0]]===i)]));
 }
 if(l.clues&&Array.isArray(l.clues))result.push(mapGrid(l.clues,w+1,k));
 else if(l.clues){
  const mapped={};
  for(const [i,c] of Object.entries(l.clues)){
   if(typeof c==='object'){const next=ray(Number(i),c.d,w)[0];const d=range(4).find(d=>ray(t(Number(i)),d,w)[0]===t(next));mapped[t(Number(i))]={d,v:c.v}}
   else mapped[t(Number(i))]=c;
  }result.push(keyPairs(mapped));
 }
 if(l.pairs)result.push(l.pairs.map(([a,b])=>[Math.min(t(a),t(b)),Math.max(t(a),t(b))]).sort((a,b)=>a[0]-b[0]));
 if(l.totals){
  if(id==='weighted-weave')result.push(weighted(mapGrid(l.goal,w,k),w));
  else if(id==='polar-domino-tray')result.push(signs(mapGrid(l.goal,w,k),w));
  else result.push(totals(mapGrid(l.goal,w,k),w));
 }
 return JSON.stringify(result);
}
export function puzzleSignature(id,level){return range(8).map(k=>signatureFor(id,level,k)).sort()[0]}
export function visibleSignature(id,level){return signatureFor(id,level,0)}
export function witnessSignature(id,l){if(!Array.isArray(l.goal)||typeof l.goal[0]!=='number')return null;return range(8).map(k=>JSON.stringify(mapGrid(l.goal,l.w,k))).sort()[0]}
