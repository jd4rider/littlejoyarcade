// Every level is generated from a legal witness, rather than hoping a random
// board happens to be soluble. The same numbered garden is always replayable.
export const COUNT=512;
export const ids=['cider-domino-garden','silk-pairways','moonbeam-lamp-lab','teacup-stack-salon','mossy-gate-sliders','opal-glass-compass','foxglove-burrow','rain-barrel-balance','pebble-pond-pegs','cottage-crate-trails','honeycomb-number-merge','meadow-ribbon-routes','picnic-pixel-clues','four-winds-towers','gem-junction-trios','little-lantern-pipelines','birdsong-number-nest','lattice-knot-garden','acorn-knight-relay','woven-mosaic-shifts'];
export const seedRng=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
const range=n=>Array.from({length:n},(_,i)=>i);
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const cp=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function neighbors(i,w,h){return [i%w>0?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<w*(h-1)?i+w:-1].filter(i=>i>=0)}
const dir=(a,b,w)=>b===a-w?0:b===a+1?1:b===a+w?2:3;
const index=(x,y,w,h)=>x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
const adjacent=(a,b,w,h)=>neighbors(a,w,h).includes(b);
const xy=(i,w)=>[i%w,Math.floor(i/w)];
const set=(a,i,v)=>{a[i]=v;return a};
const rotateMask=(v,n=1)=>{for(let i=0;i<n;i++)v=((v<<1)&15)|(v>>3);return v};
const rowCol=(i,w,h)=>[range(w).map(j=>Math.floor(i/w)*w+j),range(h).map(j=>j*w+i%w)];
function hill(r,n){return Math.floor(r()*n)}
function mk(mode,w,h,board,goal,solution,extra={}){return {mode,w,h,board,goal,solution,...extra}}
function snake(w,h){return range(h).flatMap(y=>range(w).map(x=>y*w+(y%2?w-1-x:x)))}
function knight(i,w,h){let[x,y]=xy(i,w);return [[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]].map(([dx,dy])=>index(x+dx,y+dy,w,h)).filter(x=>x>=0)}
function jumps(w,h){return range(w*h).flatMap(a=>{let[x,y]=xy(a,w);return [[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[a,index(x+dx,y+dy,w,h),index(x+2*dx,y+2*dy,w,h)]).filter(([,b,c])=>b>=0&&c>=0)})}
function lines(board,w,h){let result=new Set();for(let i=0;i<board.length;i++){let value=board[i];if(!value)continue;for(let d of [1,w]){let arr=[i],j=i;while(true){const k=j+d;if(k>=w*h||(d===1&&k%w===0)||board[k]!==value)break;arr.push(k);j=k}if(arr.length>=3)for(let q of arr)result.add(q)}}return [...result]}
function visible(a){let max=0,n=0;for(let v of a)if(v>max){n++;max=v}return n}
function runs(a){let out=[],n=0;for(let v of [...a,0]){if(v)n++;else if(n){out.push(n);n=0}}return out.length?out:[0]}
function overlap(a,b,w){let[x,y]=xy(a,w),[X,Y]=xy(b,w);return Math.abs(x-X)<=1&&Math.abs(y-Y)<=1}
function pairPath(board,w,h,a,b){let q=[[a,-1,0]],seen=new Set();while(q.length){let[i,d,t]=q.shift();if(i===b)return true;for(let j of neighbors(i,w,h)){if(j!==b&&board[j])continue;let nd=dir(i,j,w),nt=t+(d>=0&&d!==nd?1:0),key=j+':'+nd+':'+nt;if(nt>2||seen.has(key))continue;seen.add(key);q.push([j,nd,nt])}}return false}
function rowShift(board,w,h,axis,idx,amount){let out=[...board],n=axis==='row'?w:h;for(let i=0;i<n;i++){let a=axis==='row'?idx*w+i:i*w+idx,j=(i+amount+n)%n,b=axis==='row'?idx*w+j:j*w+idx;out[b]=board[a]}return out}
function pathTrack(board,w,h,start,end){let seen=new Set([start]),q=[start];while(q.length){let i=q.shift();if(i===end)return true;for(let j of neighbors(i,w,h)){let d=dir(i,j,w);if(board[i]&(1<<d)&&board[j]&(1<<((d+2)%4))&&!seen.has(j)){seen.add(j);q.push(j)}}}return false}
function crossings(board,edges,w){let cross=0;const orient=(a,b,c)=>{let[x,y]=xy(a,w),[X,Y]=xy(b,w),[u,v]=xy(c,w);return (X-x)*(v-y)-(Y-y)*(u-x)};for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++){let [a,b]=edges[i],[c,d]=edges[j];if(new Set([a,b,c,d]).size<4)continue;let A=board.indexOf(a),B=board.indexOf(b),C=board.indexOf(c),D=board.indexOf(d);if(orient(A,B,C)*orient(A,B,D)<0&&orient(C,D,A)*orient(C,D,B)<0)cross++}return cross}
function queens(r,w){const rec=(p)=>{if(p.length===w)return p;for(let x of shuffle(r,range(w))){if(p.includes(x)||p.length&&Math.abs(p.at(-1)-x)<=1)continue;let z=rec([...p,x]);if(z)return z}return null};return rec([])}
function latin(r,n,block=0){let nums=shuffle(r,range(n).map(x=>x+1)),a=range(n*n).map(i=>{let y=Math.floor(i/n),x=i%n;return nums[(x+(block?y*block+Math.floor(y/block):y))%n]});return a}
function candidate(mode,n=1){if(!Number.isInteger(n)||n<1||n>100000)throw Error('invalid puzzle');let m=typeof mode==='string'?ids.indexOf(mode):mode;if(m<0||m>=ids.length)throw Error('unknown mode');let r=seedRng((Math.imul(n,2654435761)+Math.imul(m+1,9233123))>>>0),w=4,h=4,b,s=[],g,a;
switch(m){
case 0:{// Domino sum matching.
 w=4;h=n>256?6:4;b=Array(w*h).fill(0);g=7+hill(r,5);
 let pairs=[];for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){let i=y*w+x;if(r()<.5)pairs.push([i,i+1],[i+w,i+w+1]);else pairs.push([i,i+w],[i+1,i+w+1])}
 for(let[i,j]of pairs){let k=1+hill(r,g-1);b[i]=k;b[j]=g-k;s.push({a:i,b:j})}return mk(m,w,h,b,g,s)}
case 1:{// Link matching symbols through lanes with at most two turns.
 w=6;h=4;b=Array(w*h).fill(0);
 // Remove pairs in insertion order reversed; each pair's endpoints were
 // connected against previous placements. Border lanes intentionally empty.
 let c=1;
 for(let k=0;k<26&&c<=8;k++){let free=b.flatMap((v,i)=>v===0?[i]:[]);if(free.length<2)break;let i=pick(r,free),j=pick(r,free.filter(x=>x!==i));if(pairPath(b,w,h,i,j)){b[i]=c;b[j]=c++;s.unshift({a:i,b:j})}}
 if(c<6)return candidate(m,n+1);
 return mk(m,w,h,b,null,s)}
case 2:{// Lights out inverse scramble.
 w=h=n>256?5:4;b=Array(w*h).fill(0);let ix=shuffle(r,range(w*h)).slice(0,5+hill(r,6));for(let i of ix){for(let j of [i,...neighbors(i,w,h)])b[j]^=1;s.push({a:i})}return mk(m,w,h,b,null,s)}
case 3:{// Reverse color sort moves: one piece only; all forward transfers
 // must land on equal top color or empty. Each reverse move checked.
 w=5;h=4;g=3+Number(n>256);let tubes=range(g).map(c=>Array(h).fill(c+1));while(tubes.length<w+1)tubes.push([]);w=tubes.length;
 for(let step=0;step<35;step++){let choices=[];for(let i=0;i<w;i++)if(tubes[i].length)for(let j=0;j<w;j++){if(i===j||tubes[j].length>=h)continue;let top=tubes[i].at(-1);if(tubes[i].length>1&&tubes[i].at(-2)!==top)continue;choices.push([i,j])}if(!choices.length)break;let[i,j]=pick(r,choices);tubes[j].push(tubes[i].pop());s.unshift({a:j,b:i})}
 if(tubes.every(t=>!t.length||t.length===h&&t.every(v=>v===t[0])))return candidate(m,n+1);
 return mk(m,w,h,tubes,g,s)}
case 4:{// Sliding numbers: scramble by actual adjacent empty moves.
 w=h=n>256?4:3;b=range(w*h).map(i=>(i+1)%(w*h));g=[...b];let pos=b.indexOf(0),prev=-1;for(let k=0;k<18+hill(r,15);k++){let j=pick(r,neighbors(pos,w,h).filter(x=>x!==prev));[b[pos],b[j]]=[b[j],b[pos]];s.unshift({a:pos});prev=pos;pos=j}if(same(b,g))return candidate(m,n+1);return mk(m,w,h,b,g,s)}
case 5:{// Rotating compass mosaic.
 w=h=4;g=range(w*h).map(()=>hill(r,4));b=g.map((v,i)=>{let d=hill(r,4);for(let j=0;j<(4-d)%4;j++)s.push({a:i});return(v+d)%4});return mk(m,w,h,b,g,s)}
case 6:{// One non-touching fox in each row/column and color zone.
 w=h=n>256?7:6;let q=queens(r,w),spots=q.map((x,y)=>y*w+x);g=range(w*h).map(i=>{let[x,y]=xy(i,w);let distances=spots.map(j=>{let[u,v]=xy(j,w);return Math.abs(u-x)+Math.abs(v-y)});let min=Math.min(...distances);return pick(r,range(w).filter(j=>distances[j]===min))});
 b=Array(w*h).fill(0);s=spots.map(i=>({a:i}));return mk(m,w,h,b,g,s,{spots})}
case 7:{// Transfer one droplet to a neighboring barrel.
 w=4;h=3;g=range(w*h).map(()=>2+hill(r,4));b=[...g];for(let k=0;k<22;k++){let i=pick(r,range(w*h).filter(i=>b[i]>0)),j=pick(r,neighbors(i,w,h));if(b[j]>=8)continue;b[i]--;b[j]++;s.unshift({a:j,b:i})}return mk(m,w,h,b,g,s)}
case 8:{// Peg solitaire by reverse hops from a single peg.
 w=h=5;b=Array(w*h).fill(0);b[hill(r,b.length)]=1;for(let k=0;k<11+hill(r,6);k++){let a=jumps(w,h).filter(([i,j,l])=>!b[i]&&!b[j]&&b[l]);if(!a.length)break;let[i,j,l]=pick(r,a);b[i]=b[j]=1;b[l]=0;s.unshift({a:i,b:l})}return mk(m,w,h,b,null,s)}
case 9:{// Sokoban starts solved, reverse player walk/pull creates real puzzle.
 w=6;h=5;let interior=range(w*h).filter(i=>i%w>0&&i%w<w-1&&i>=w&&i<w*(h-1));g=shuffle(r,interior).slice(0,2);b=range(w*h).map(i=>interior.includes(i)?0:-1);for(let j of g)b[j]=2;let p=pick(r,interior.filter(i=>!b[i]));b[p]=1;
 for(let k=0;k<100;k++){let moves=[];for(let j of neighbors(p,w,h)){if(b[j]!==0)continue;moves.push([j,-1]);let d=p-j,[X,Y]=xy(p,w),[x,y]=xy(j,w),l=index(X+(X-x),Y+(Y-y),w,h);if(l>=0&&b[l]===2){moves.push([j,l],[j,l],[j,l])}}
 if(!moves.length)break;let[j,l]=pick(r,moves);b[j]=1;b[p]=l<0?0:2;if(l>=0)b[l]=0;s.unshift({a:p});p=j}
 if(g.every(i=>b[i]===2))return candidate(m,n+1);return mk(m,w,h,b,g,s)}
case 10:{// Number merge into one honey tile; each split reversed is a merge.
 w=h=4;b=Array(w*h).fill(0);let target=n>256?128:64;b[hill(r,b.length)]=target;
 for(let k=0;k<12;k++){let opts=[];for(let i=0;i<b.length;i++)if(b[i]>1)for(let j of neighbors(i,w,h))if(!b[j])opts.push([i,j]);if(!opts.length)break;let[i,j]=pick(r,opts);b[i]/=2;b[j]=b[i];s.unshift({a:j,b:i})}return mk(m,w,h,b,target,s)}
case 11:{// Connected ribbon paths between numbered endpoints.
 w=h=n>256?6:5;let route=snake(w,h);if(r()<.5)route.reverse();if(r()<.5)route=route.map(i=>Math.floor(i/w)*w+w-1-i%w);if(r()<.5)route=route.map(i=>(i%w)*w+Math.floor(i/w));let paths=[],labels=Array(w*h).fill(0),i=0,c=1;
 while(i<route.length){let left=route.length-i,len=left<=5?left:3+hill(r,Math.min(4,left-5));if(left-len===1)len++;let p=route.slice(i,i+len);i+=len;paths.push(p);labels[p[0]]=labels[p.at(-1)]=c++;s.push(...p.map(a=>({a})))}
 return mk(m,w,h,Array(w*h).fill(0),labels,s,{paths})}
case 12:{// Picross row and column runs.
 w=h=n>256?6:5;g=range(w*h).map(()=>r()<.48?1:0);b=Array(w*h).fill(0);s=g.flatMap((v,i)=>v?[{a:i}]:[]);return mk(m,w,h,b,g,s,{rows:range(h).map(y=>runs(g.slice(y*w,(y+1)*w))),cols:range(w).map(x=>runs(range(h).map(y=>g[y*w+x])))})}
case 13:{// Skyscraper visibility along rows and columns.
 w=h=4;g=latin(r,w);let rowOrder=shuffle(r,range(h)),colOrder=shuffle(r,range(w));g=rowOrder.flatMap(y=>colOrder.map(x=>g[y*w+x]));
 let rows=range(h).map(y=>g.slice(y*w,(y+1)*w)),cols=range(w).map(x=>range(h).map(y=>g[y*w+x]));b=g.map(v=>r()<.25?v:0);s=g.flatMap((v,i)=>b[i]?[]:[{a:i,v}]);return mk(m,w,h,b,g,s,{rows:rows.map(a=>[visible(a),visible([...a].reverse())]),cols:cols.map(a=>[visible(a),visible([...a].reverse())])})}
case 14:{// Reverse-construct interlocking horizontal and vertical gem trios.
 w=6;h=n>256?6:5;b=Array(w*h).fill(0);
 let trios=range(w*h).flatMap(i=>[i%w<=w-3?[i,i+1,i+2]:[],i<(h-2)*w?[i,i+w,i+2*w]:[]]).filter(a=>a.length);
 for(let turn=0;turn<6;turn++){
 let options=[],free=trios.filter(a=>a.every(i=>!b[i]));for(let A of free)for(let B of free){if(A.some(i=>B.includes(i)))continue;for(let i of A)for(let j of B)if(adjacent(i,j,w,h))options.push([A,B,i,j])}
 if(!options.length)break;let ok=false;for(let trial=0;trial<60;trial++){let[A,B,i,j]=pick(r,options),c=1+hill(r,8),d=1+hill(r,8);if(c===d)continue;let next=[...b];for(let a of A)next[a]=c;for(let a of B)next[a]=d;let hit=lines(next,w,h);if(hit.length!==6||hit.some(k=>!A.includes(k)&&!B.includes(k)))continue;[next[i],next[j]]=[next[j],next[i]];if(lines(next,w,h).length)continue;b=next;s.unshift({a:i,b:j});ok=true;break}if(!ok)break}
 if(s.length<3)return candidate(m,n+1);
 return mk(m,w,h,b,null,s)}
case 15:{// A pipe path twisted from a connected route. Decoys no free turns.
 w=h=n>256?6:5;let route=snake(w,h);if(r()<.5)route.reverse();if(r()<.5)route=route.map(i=>(i%w)*w+Math.floor(i/w));let start=route[0],end=route.at(-1);g=Array(w*h).fill(0);for(let i=1;i<route.length;i++){let a=route[i-1],j=route[i],d=dir(a,j,w);g[a]|=1<<d;g[j]|=1<<((d+2)%4)}
 b=g.map((v,i)=>{let d=hill(r,4);for(let j=0;j<(4-d)%4;j++)s.push({a:i});return rotateMask(v,d)});return mk(m,w,h,b,g,s,{start,end})}
case 16:{// 4x4 sudoku with legal boxes.
 w=h=4;g=latin(r,4,2);let rows=shuffle(r,[0,1]),rows2=shuffle(r,[2,3]),cols=shuffle(r,[0,1]),cols2=shuffle(r,[2,3]);if(r()<.5)[rows,rows2]=[rows2,rows];if(r()<.5)[cols,cols2]=[cols2,cols];g=[...rows,...rows2].flatMap(y=>[...cols,...cols2].map(x=>g[y*w+x]));
 let clues=shuffle(r,range(w*h)).slice(0,n>256?6:8);b=g.map((v,i)=>clues.includes(i)?v:0);s=g.flatMap((v,i)=>b[i]?[]:[{a:i,v}]);return mk(m,w,h,b,g,s,{block:2})}
case 17:{// Untangle a knot by swapping nodes around a convex octagon.
 w=h=5;let p=[2,9,14,23,22,15,10,1],edges=range(8).map(i=>[i+1,(i+1)%8+1]);b=Array(w*h).fill(0);p.forEach((v,i)=>b[v]=i+1);
 for(let k=0;k<5+hill(r,6);k++){let i=pick(r,p),j=pick(r,p.filter(v=>v!==i));[b[i],b[j]]=[b[j],b[i]];s.unshift({a:i,b:j})}if(!crossings(b,edges,w))return candidate(m,n+1);return mk(m,w,h,b,null,s,{edges})}
case 18:{// Knight relay: collect numbered acorns in order using L-steps.
 w=h=6;let start=hill(r,w*h),path=[start];for(let k=0;k<16;k++){let cand=knight(path.at(-1),w,h).filter(i=>!path.includes(i));if(!cand.length)break;path.push(pick(r,cand))}if(path.length<9)return candidate(m,n+1);g=path.filter((_,i)=>i>0&&(i%3===0||i===path.length-1));b=Array(w*h).fill(0);b[start]=1;s=path.slice(1).map(a=>({a}));return mk(m,w,h,b,g,s,{start})}
case 19:{// Rotating rows/columns from a patterned quilt.
 w=h=4;g=shuffle(r,range(w*h).map(i=>1+Math.floor(i/4)));b=[...g];for(let k=0;k<10+hill(r,7);k++){let axis=r()<.5?'row':'col',idx=hill(r,4),amount=3;b=rowShift(b,w,h,axis,idx,amount);s.unshift({axis,idx,amount:4-amount})}if(same(b,g))return candidate(m,n+1);return mk(m,w,h,b,g,s)}
}}
export function puzzleSignature(l){return JSON.stringify([l.board,[12,13,15,16].includes(l.mode)?null:l.goal,l.rows,l.cols,l.start,l.end,l.edges,l.block])}
const packs=new Map();
export function generate(mode,n=1){if(!Number.isInteger(n)||n<1||n>COUNT)throw Error('invalid puzzle');let m=typeof mode==='string'?ids.indexOf(mode):mode;if(m<0||m>=ids.length)throw Error('unknown mode');if(!packs.has(m))packs.set(m,{levels:[],seen:new Set(),cursor:0});let pack=packs.get(m);
 while(pack.levels.length<n){let l=candidate(m,++pack.cursor);let signature=puzzleSignature(l);if(pack.seen.has(signature)||won(l,start(l)))continue;pack.seen.add(signature);pack.levels.push(l)}
 return cp(pack.levels[n-1])}
export function start(level){return {board:cp(level.board),moves:0,won:false,paths:{},active:0,collected:0}}
function isLatin(b,w,h,block){if(b.some(v=>!v))return false;for(let y=0;y<h;y++)if(new Set(b.slice(y*w,(y+1)*w)).size!==w)return false;for(let x=0;x<w;x++)if(new Set(range(h).map(y=>b[y*w+x])).size!==h)return false;if(block)for(let y=0;y<h;y+=block)for(let x=0;x<w;x+=block)if(new Set(range(block).flatMap(dy=>range(block).map(dx=>b[(y+dy)*w+x+dx]))).size!==block*block)return false;return true}
export function won(l,s){let b=s.board,{w,h,mode:m,goal:g}=l;switch(m){
case 0:case 1:case 2:case 14:return b.every(v=>!v);
case 3:return b.every(t=>!t.length||t.length===h&&t.every(v=>v===t[0]));
case 4:case 5:case 7:case 19:return same(b,g);
case 6:{let ix=b.flatMap((v,i)=>v===1?[i]:[]);return ix.length===w&&new Set(ix.map(i=>i%w)).size===w&&new Set(ix.map(i=>Math.floor(i/w))).size===w&&new Set(ix.map(i=>g[i])).size===w&&!ix.some((i,k)=>ix.slice(k+1).some(j=>overlap(i,j,w)))}
case 8:return b.reduce((x,y)=>x+y,0)===1;
case 9:return g.every(i=>b[i]===2);
case 10:return b.filter(Boolean).length===1&&b.includes(g);
case 11:return l.paths.every((p,i)=>{let a=s.paths[i+1]??[];return a.length>=2&&a[0]===p[0]&&a.at(-1)===p.at(-1)||a.length>=2&&a[0]===p.at(-1)&&a.at(-1)===p[0]})&&new Set(Object.values(s.paths).flat()).size===w*h;
case 12:return l.rows.every((r,y)=>same(r,runs(b.slice(y*w,(y+1)*w).map(v=>v===1?1:0))))&&l.cols.every((r,x)=>same(r,runs(range(h).map(y=>b[y*w+x]===1?1:0))));
case 13:return isLatin(b,w,h,0)&&l.rows.every((r,y)=>{let a=b.slice(y*w,(y+1)*w);return visible(a)===r[0]&&visible(a.reverse())===r[1]})&&l.cols.every((r,x)=>{let a=range(h).map(y=>b[y*w+x]);return visible(a)===r[0]&&visible(a.reverse())===r[1]});
case 15:return pathTrack(b,w,h,l.start,l.end);
case 16:return isLatin(b,w,h,l.block);
case 17:return crossings(b,l.edges,w)===0;
case 18:return s.collected===g.length;
}}
export function step(l,state,action){if(state.won)return null;let {mode:m,w,h,goal:g}=l,s=cp(state),b=s.board,{a:i,b:j,v}=action,inside=i=>Number.isInteger(i)&&i>=0&&i<w*h; if(m!==19&&m!==3&&!inside(i))return null;
const swap=()=>{[b[i],b[j]]=[b[j],b[i]]};
switch(m){
case 0:if(!inside(j)||!b[i]||!b[j]||!adjacent(i,j,w,h)||b[i]+b[j]!==g)return null;b[i]=b[j]=0;break;
case 1:if(!inside(j)||i===j||!b[i]||b[i]!==b[j]||!pairPath(b,w,h,i,j))return null;b[i]=b[j]=0;break;
case 2:for(let k of[i,...neighbors(i,w,h)])b[k]^=1;break;
case 3:if(!Number.isInteger(i)||!Number.isInteger(j)||!b[i]?.length||!b[j]||i===j||b[j].length>=h||b[j].length&&b[i].at(-1)!==b[j].at(-1))return null;b[j].push(b[i].pop());break;
case 4:{let k=b.indexOf(0);if(!adjacent(i,k,w,h))return null;[b[i],b[k]]=[b[k],b[i]];break}
case 5:b[i]=(b[i]+1)%4;break;
case 6:b[i]=(b[i]+1)%3;break;
case 7:if(!inside(j)||!adjacent(i,j,w,h)||b[i]<=0||b[j]>=8)return null;b[i]--;b[j]++;break;
case 8:{if(!inside(j)||!jumps(w,h).some(([a,k,c])=>i===a&&j===c&&b[k]===1)||!b[i]||b[j])return null;b[i]=b[(i+j)/2]=0;b[j]=1;break}
case 9:{let p=b.indexOf(1);if(!adjacent(i,p,w,h)||b[i]<0)return null;if(b[i]===2){let[x,y]=xy(i,w),[X,Y]=xy(p,w),j=index(x+x-X,y+y-Y,w,h);if(j<0||b[j]!==0)return null;b[j]=2}else if(b[i]!==0)return null;b[p]=0;b[i]=1;break}
case 10:if(!inside(j)||!adjacent(i,j,w,h)||!b[i]||b[i]!==b[j])return null;b[j]*=2;b[i]=0;break;
case 11:{let end=g[i],path=s.paths[s.active]??[];if(end&&(!s.active||end!==s.active||path.length>1&&[path[0],path.at(-1)].includes(i))){s.active=end;s.paths[end]=[i];break}
 if(!s.active||!path.length||!adjacent(path.at(-1),i,w,h))return null;if(path.length>1&&path.at(-2)===i){path.pop();break}if(path.includes(i)||Object.entries(s.paths).some(([k,p])=>Number(k)!==s.active&&p.includes(i))||end&&end!==s.active)return null;path.push(i);if(end===s.active){s.active=0}break}
case 12:b[i]=(b[i]+1)%3;break;
case 13:case 16:if(l.board[i]||!Number.isInteger(v)||v<0||v>w)return null;b[i]=v;break;
case 14:if(!inside(j)||!adjacent(i,j,w,h)||!b[i]||!b[j]||b[i]===b[j])return null;swap();{let hit=lines(b,w,h);if(!hit.length)return null;for(let k of hit)b[k]=0}break;
case 15:b[i]=rotateMask(b[i]);break;
case 17:if(!inside(j)||i===j||!b[i]||!b[j])return null;swap();break;
case 18:{let p=b.indexOf(1);if(!knight(p,w,h).includes(i))return null;if(g.includes(i)&&g.indexOf(i)>s.collected)return null;b[p]=0;b[i]=1;if(g[s.collected]===i)s.collected++;break}
case 19:if(!['row','col'].includes(action.axis)||!Number.isInteger(action.idx)||action.idx<0||action.idx>=4||![1,2,3].includes(action.amount))return null;s.board=rowShift(b,w,h,action.axis,action.idx,action.amount);break;
}
s.moves++;s.won=won(l,s);return s}
export function solve(l){let s=start(l);for(let a of l.solution){if(s.won)break;let next=step(l,s,a);if(!next)throw Error('bad witness mode '+l.mode+' move '+JSON.stringify(a));s=next}return s}
export const helpers={neighbors,knight,visible,runs,crossings,rotateMask,lines,pairPath,rowShift};
