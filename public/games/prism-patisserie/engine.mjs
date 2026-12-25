export const KEY='lja:prism-patisserie:v1';
export const NAMES=['Berry','Lemon','Mint','Bluebell','Grape','Peach'];
export const COLORS=['#f77699','#ffe17b','#8ae0ad','#75c8f3','#be9af4','#ffad79'];
// Five confectionery cases, each with three carefully seeded recipes.
const templates=[
 ['Berry Boutique',6,5,15,{score:600},101],
 ['Lemon Drizzle',6,5,17,{color:1,count:14},102],
 ['Mint Frosting',6,5,18,{frost:8},103],
 ['Bluebell Bites',6,5,18,{color:3,count:18},104],
 ['Grape Glaze',7,5,20,{score:1350},105],
 ['Peach Pantry',7,6,25,{color:5,count:20},106],
 ['Marzipan Snow',7,5,22,{frost:12},107],
 ['Raspberry Ripple',7,6,23,{color:0,count:22,score:1000},108],
 ['Lemon Lantern',7,6,28,{color:1,count:24},109],
 ['Crystal Bonbons',7,6,24,{frost:14,score:1300},110],
 ['Mint Medley',7,6,32,{color:2,count:25},111],
 ['Sugar Snowfall',8,6,37,{frost:16},112],
 ['Grape Galaxy',8,6,26,{color:4,count:28,score:1800},113],
 ['Peach Sparkles',8,6,28,{frost:18,score:2000},114],
 ['Prism Showcase',8,6,30,{frost:20,color:3,count:27,score:2500},115],
];
export const LEVELS=templates.map(([name,n,k,moves,goal,seed],i)=>({name,n,k,moves,goal,seed,i}));
const random=s=>{s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296};
const gem=(s,c)=>({c:c??Math.floor(random(s)*s.level.k),sp:null,id:++s.uid});
const row=(i,n)=>Math.floor(i/n),col=(i,n)=>i%n;
export const adjacent=(a,b,n)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<n*n&&b<n*n&&Math.abs(row(a,n)-row(b,n))+Math.abs(col(a,n)-col(b,n))===1;
export function runs(board,n){
 let out=[];for(let axis of ['h','v'])for(let line=0;line<n;line++){let i=0;while(i<n){const at=x=>axis==='h'?line*n+x:x*n+line;let c=board[at(i)]?.c,j=i+1;while(c!==undefined&&j<n&&board[at(j)]?.c===c)j++;if(c!==undefined&&j-i>=3)out.push({axis,c,ids:Array.from({length:j-i},(_,x)=>at(i+x))});i=j}}
 return out;
}
function hasSpecialPair(a,b){return !!(a?.sp||b?.sp)}
export function legalMoves(board,n){const out=[];for(let i=0;i<board.length;i++)for(const j of [i+1,i+n]){if(!adjacent(i,j,n))continue;if(hasSpecialPair(board[i],board[j])){out.push([i,j]);continue}const x=board.slice();[x[i],x[j]]=[x[j],x[i]];if(runs(x,n).some(r=>r.ids.includes(i)||r.ids.includes(j)))out.push([i,j])}return out}
function newBoard(s){
 const n=s.level.n;
 for(let iter=0;iter<100;iter++){const arr=[];for(let i=0;i<n*n;i++){let allowed=Array.from({length:s.level.k},(_,c)=>c);if(col(i,n)>=2&&arr[i-1].c===arr[i-2].c)allowed=allowed.filter(c=>c!==arr[i-1].c);if(row(i,n)>=2&&arr[i-n].c===arr[i-2*n].c)allowed=allowed.filter(c=>c!==arr[i-n].c);arr.push(gem(s,allowed[Math.floor(random(s)*allowed.length)]))}if(legalMoves(arr,n).length)return arr}
 throw Error('Unable to generate a playable board');
}
export function create(i=0){
 const level=LEVELS[i],s={level,rng:level.seed,uid:0,board:[],frost:Array(level.n**2).fill(0),score:0,moves:level.moves,counts:Array(6).fill(0),status:'live',cascade:0,reshuffles:0};
 s.board=newBoard(s);
 // Frost recipe targets form a fixed, balanced pattern across the board.
 if(level.goal.frost){let n=level.n;const inds=Array.from({length:n*n},(_,j)=>j).sort((a,b)=>((a*17+level.seed)% (n*n))-((b*17+level.seed)%(n*n)));for(let j of inds.slice(0,level.goal.frost))s.frost[j]=1}
 return s;
}
export function goalLeft(s){
 let g=s.level.goal;return {score:g.score?Math.max(0,g.score-s.score):0,color:g.count?Math.max(0,g.count-s.counts[g.color]):0,frost:s.frost.reduce((a,b)=>a+b,0)};
}
export function won(s){return Object.values(goalLeft(s)).every(v=>v===0)}
const snapshot=(s,type,extra={})=>({type,board:s.board.map(g=>g?{...g}:null),frost:s.frost.slice(),score:s.score,moves:s.moves,counts:s.counts.slice(),cascade:s.cascade,...extra});
function groups(rs){const out=[];for(const r of rs){let same=out.filter(g=>r.ids.some(x=>g.ids.has(x)));const group={ids:new Set(r.ids),runs:[r]};for(const g of same){for(let id of g.ids)group.ids.add(id);group.runs.push(...g.runs);out.splice(out.indexOf(g),1)}out.push(group)}return out}
function blast(board,n,i){const type=board[i]?.sp;if(type==='h')return Array.from({length:n},(_,c)=>row(i,n)*n+c);if(type==='v')return Array.from({length:n},(_,r)=>r*n+col(i,n));if(type==='bomb'){const a=[];for(let r=Math.max(0,row(i,n)-1);r<=Math.min(n-1,row(i,n)+1);r++)for(let c=Math.max(0,col(i,n)-1);c<=Math.min(n-1,col(i,n)+1);c++)a.push(r*n+c);return a}return[]}
export function resolve(s,rs,trigger=[],preferred=[],frames=[]){
 const n=s.level.n;let casc=0,summary={cleared:0,specials:0,chains:0,shuffled:false};
 while(rs.length||trigger.length){
 if(++casc>60){s.board=newBoard(s);summary.shuffled=true;break}
 s.cascade=casc;summary.chains=casc;const clearing=new Set(trigger),created=new Map();
 for(const g of groups(rs)){
 for(let i of g.ids)clearing.add(i);
 const long=g.runs.find(r=>r.ids.length>=4),cross=g.runs.some(r=>r.axis==='h')&&g.runs.some(r=>r.axis==='v');
 if(cross||long){const sp=cross||long.ids.length>=5?'bomb':long.axis;const options=[...preferred,...g.ids].filter((x,i,ar)=>g.ids.has(x)&&!s.board[x]?.sp&&!trigger.includes(x)&&ar.indexOf(x)===i);let p=options[0];if(p!==undefined)created.set(p,sp)}
 }
 // Existing specials chain when matched, swapped, or hit by another blast.
 const queue=[...clearing],seen=new Set();for(let q=0;q<queue.length;q++){let i=queue[q];if(seen.has(i))continue;seen.add(i);if(s.board[i]?.sp){for(let j of blast(s.board,n,i)){if(!clearing.has(j)){clearing.add(j);queue.push(j)}}}}
 for(let i of trigger)created.delete(i);
 const removed=[...clearing].filter(i=>!created.has(i));
 if(!removed.length)break;
 for(let i of removed){let g=s.board[i];if(g){s.counts[g.c]++;summary.cleared++;s.score+=10*casc;s.board[i]=null}s.frost[i]=0}
 for(const [i,sp]of created){s.board[i]={...s.board[i],sp};s.frost[i]=0;s.score+=40;summary.specials++}
 frames.push(snapshot(s,'clear',{removed,created:[...created],blasted:[...seen].filter(i=>!created.has(i))}));
 // Gravity compresses each column and generates new candies above the board.
 const drops={};for(let c=0;c<n;c++){let write=n-1;for(let r=n-1;r>=0;r--){let i=r*n+c,g=s.board[i];if(g){let j=write*n+c;s.board[j]=g;if(j!==i)drops[j]=write-r;write--}}const amount=write+1;while(write>=0){let j=write*n+c;s.board[j]=gem(s);drops[j]=amount;write--}}
 frames.push(snapshot(s,'fall',{drops}));rs=runs(s.board,n);trigger=[];preferred=[];
 }
 if(!legalMoves(s.board,n).length){s.board=newBoard(s);s.reshuffles++;summary.shuffled=true;frames.push(snapshot(s,'shuffle'))}
 return summary;
}
export function play(s,a,b){
 if(s.status!=='live'||!adjacent(a,b,s.level.n))return {valid:false,frames:[]};
 const n=s.level.n,swap=()=>{[s.board[a],s.board[b]]=[s.board[b],s.board[a]]};
 swap();const frames=[snapshot(s,'swap',{a,b})];const rs=runs(s.board,n),trigger=[a,b].filter(i=>s.board[i].sp);
 if(!trigger.length&&!rs.some(r=>r.ids.includes(a)||r.ids.includes(b))){swap();frames.push(snapshot(s,'invalid',{a,b}));return{valid:false,frames}}
 s.moves--;const summary=resolve(s,rs,trigger,[b,a],frames);
 s.status=won(s)?'won':s.moves<=0?'lost':'live';return{valid:true,frames,summary,status:s.status};
}
export function restoreSave(raw){return {unlocked:Math.max(1,Math.min(LEVELS.length,Math.floor(Number(raw?.unlocked)||1))),best:LEVELS.map((_,i)=>Math.max(0,Math.floor(Number(raw?.best?.[i])||0))),stars:LEVELS.map((_,i)=>Math.max(0,Math.min(3,Math.floor(Number(raw?.stars?.[i])||0))))}}
export function clone(s){return {...s,board:s.board.map(g=>({...g})),frost:s.frost.slice(),counts:s.counts.slice()}}
export function hint(s){
 let moves=legalMoves(s.board,s.level.n);if(!moves.length)return null;
 let best=null,rank=-Infinity;const before=goalLeft(s);
 for(let [a,b] of moves){let q=clone(s),r=play(q,a,b),after=goalLeft(q);const value=(q.status==='won'?100000:0)+(before.frost-after.frost)*150+(before.color-after.color)*35+(before.score-after.score)*.15+(q.score-s.score)*.4+(r.summary?.specials||0)*30;
 if(value>rank){best=[a,b];rank=value}}
 return best;
}
