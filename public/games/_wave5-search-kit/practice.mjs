// Original seeded board generation; no external dictionary or network.
// Vocabulary and allowed bonus words derive exclusively from the game's shipped words
// and the already attributed Fern bonus lists (MIT; fern-word-hunt/WORD-LIST-LICENSE.txt).
import {games} from './data.mjs?v=1.2.0';
import {BONUS_WORDS} from '../fern-word-hunt/bonus.mjs?v=1.2.0';
export const MAX_SEED=1000000;
export function normalizeSeed(value){const n=Number(value);return Number.isFinite(n)?Math.max(1,Math.min(MAX_SEED,Math.trunc(n))):1}
function rng(id,seed){
 let h=2166136261;for(const c of id+':'+seed){h=Math.imul(h^c.charCodeAt(0),16777619)}
 let state=h>>>0;const n=()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296};
 const int=k=>Math.floor(n()*k),shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=int(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 return {int,shuffle,pick:a=>a[int(a.length)]};
}
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ',weighted='AAAAABBCCCDDDDEEEEEEEEEFFGGGHHHHIIIIIJKLLLMMMNNNNNOOOOOOPPQRRRRRSSSSSTTTTTUUUVWWXYZ';
const rawWords=games.flatMap(g=>g.levels.flatMap(l=>[...(l.words||[]),...(g.mode==='maze'?[]:(l.targets||[]).map(t=>t.word))]));
const vocabulary=[...new Set(rawWords.filter(w=>/^[A-Z]{3,10}$/.test(w)))].sort();
const lexicon=new Set([...vocabulary,...Object.values(BONUS_WORDS).flat()].filter(w=>/^[A-Z]{3,10}$/.test(w)));
const tiers=['Gentle','Classic','Tricky'];
export const seedTier=seed=>(normalizeSeed(seed)-1)%3;
const dirs=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]],orth=[[1,0],[-1,0],[0,1],[0,-1]],jumps=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const direction=(dx,dy)=>(dy<0?'N':dy>0?'S':'')+(dx<0?'W':dx>0?'E':'');
const cell=(i)=>({kind:'cell',i}),check={kind:'check'};
const all=n=>Array.from({length:n},(_,i)=>i);
const fit=(x,y,w,h)=>x>=0&&x<w&&y>=0&&y<h;
function linePositions(w,h,length,allowed=()=>true){let out=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(const [dx,dy] of dirs){const ex=x+dx*(length-1),ey=y+dy*(length-1);if(!fit(ex,ey,w,h))continue;const p=all(length).map(i=>(y+i*dy)*w+x+i*dx);if(p.every(allowed))out.push({p,dx,dy})}return out}
function fill(board,r,letters=weighted){return board.map(c=>c||letters[r.int(letters.length)])}
const chooseWords=(r,min,max,n)=>r.shuffle(vocabulary.filter(w=>w.length>=min&&w.length<=max)).slice(0,n);
function placeStraight(g,r,tier){
 const mirror=g.mode==='mirror',compass=g.mode==='compass',w=mirror?10+2*(tier===2):compass?7+tier:8+tier,h=mirror?6+tier:w;
 let targets=[],cells;
 for(let attempt=0;attempt<30;attempt++){
  cells=Array(w*h).fill('');targets=[];const words=chooseWords(r,3,mirror?w/2:Math.min(7,w),mirror?4+tier:compass?4+tier:6+tier);
  for(let word of words.sort((a,b)=>b.length-a.length)){
   const candidates=r.shuffle(linePositions(w,h,word.length,i=>!mirror||i%w<w/2));
   let match=candidates.find(({p})=>p.every((i,j)=>!cells[i]||cells[i]===word[j])&&(!mirror||p.every((i,j)=>{let k=Math.floor(i/w)*w+w-1-i%w;return !cells[k]||cells[k]===word[j]})));
   if(!match)break;
   let {p,dx,dy}=match;p.forEach((i,j)=>cells[i]=word[j]);
   const t={word,path:p,label:compass?String.fromCharCode(65+Math.floor(p[0]/w))+(p[0]%w+1)+' · '+direction(dx,dy)+' · '+word.length+' letters':word};
   if(mirror){t.pair=p.map(i=>Math.floor(i/w)*w+w-1-i%w);t.pair.forEach((i,j)=>cells[i]=word[j])}
   targets.push(t);
  }
  if(targets.length===words.length)break;
 }
 cells=fill(cells,r);if(targets.length<3)throw Error('Board placement failed');
 let l={w,h,cells,targets};
 if(g.mode==='search'){const blocked=new Set(targets.flatMap(t=>[t.word,[...t.word].reverse().join('')])),bonus=new Set();for(let n=3;n<=Math.min(w,h);n++)for(let {p} of linePositions(w,h,n)){const word=p.map(i=>cells[i]).join('');if(lexicon.has(word)&&!blocked.has(word))bonus.add(word)}l.practiceBonus=[...bonus].sort()}
 return l;
}
function pathFind(r,w,h,n,steps,allowed=()=>true){
 for(let attempt=0;attempt<100;attempt++){
  const start=r.pick(all(w*h).filter(allowed));if(start===undefined)break;let p=[start];
  let budget=2000;function dfs(){if(p.length===n)return true;if(--budget<0)return false;const a=p.at(-1),x=a%w,y=Math.floor(a/w);let candidates=r.shuffle(steps).map(([dx,dy])=>[x+dx,y+dy]).filter(([u,v])=>fit(u,v,w,h)).map(([u,v])=>v*w+u).filter(i=>allowed(i)&&!p.includes(i));for(let i of candidates){p.push(i);if(dfs())return true;p.pop()}return false}
  if(dfs())return p;
 }return null;
}
function maze(g,r,tier){const w=6+(tier===2),h=w,source=r.pick(g.levels).targets[0],word=source.word,p=pathFind(r,w,h,word.length,orth);if(!p)throw Error('Maze route');let cells=all(w*h).map(()=>r.int(3)===0?'#':weighted[r.int(weighted.length)]);p.forEach((i,j)=>cells[i]=word[j]);return {w,h,cells,targets:[{word,label:source.label,path:p}],start:p[0],end:p.at(-1)}}
function knight(g,r,tier){const w=6+tier%2,h=w;let cells=Array(w*h).fill(''),targets=[];for(const word of chooseWords(r,3,6,3+tier)){let p=pathFind(r,w,h,word.length,jumps,i=>!cells[i]);if(!p)break;p.forEach((i,j)=>cells[i]=word[j]);targets.push({word,path:p,label:word})}if(targets.length<3)throw Error('Knight placement');return {w,h,cells:fill(cells,r),targets}}
// A trie bounds the work to authorized dictionary words reachable by a non-repeating neighbor path.
let trie;function dictionaryTrie(){if(trie)return trie;trie={};for(let w of lexicon){if(w.length>8)continue;let node=trie;for(let c of w)node=node[c]??=(Object.create(null));node.word=w}return trie}
function discoverBoggle(cells,w,h){const found=new Map(),root=dictionaryTrie();function dfs(i,node,path){let child=node[cells[i]];if(!child)return;path.push(i);if(child.word&&!found.has(child.word))found.set(child.word,path.slice());if(path.length<8){let x=i%w,y=Math.floor(i/w);for(let [dx,dy] of dirs){let u=x+dx,v=y+dy,j=v*w+u;if(fit(u,v,w,h)&&!path.includes(j))dfs(j,child,path)}}path.pop()}for(let i=0;i<cells.length;i++)dfs(i,root,[]);return [...found].sort(([a],[b])=>a.localeCompare(b)).map(([word,path])=>({word,path,label:word}))}
function boggle(g,r,tier){let cells,targets,goal=6+2*tier;for(let attempt=0;attempt<60;attempt++){let rows=chooseWords(r,4,4,4);cells=rows.flatMap(w=>[...(r.int(2)?w:[...w].reverse().join(''))]);targets=discoverBoggle(cells,4,4);if(targets.length>=goal+3)return {w:4,h:4,cells,targets,goal}}throw Error('Boggle dictionary placement')}
function quilt(g,r,tier){
 const w=5+(tier===2),h=4,area=w*h;let template;for(let k=0;k<50;k++){let sizes=[],left=area;while(left>5){let n=3+r.int(3);if(left-n<3)n=left-3;sizes.push(n);left-=n}if(left>=3)sizes.push(left);if(sizes.reduce((a,b)=>a+b,0)===area){template=sizes;break}}
 // Hamiltonian snake with random orientation; tile partitions vary by length and selected words.
 const rows=r.int(2),flip=r.int(2),rev=r.int(2);let p=[];if(rows){for(let y=0;y<h;y++)for(let x=0;x<w;x++)p.push(y*w+((y%2)^flip?w-1-x:x))}else{for(let x=0;x<w;x++)for(let y=0;y<h;y++)p.push(((x%2)^flip?h-1-y:y)*w+x)}if(rev)p.reverse();
 let cells=Array(area).fill(''),targets=[],off=0;for(const n of template){let word=r.pick(vocabulary.filter(w=>w.length===n&&!targets.some(t=>t.word===w))),path=p.slice(off,off+n);off+=n;if(r.int(2))path.reverse();path.forEach((i,j)=>cells[i]=word[j]);targets.push({word,path,label:word})}return {w,h,cells,targets:r.shuffle(targets)}
}
function arrangements(g,r,tier){
 const w=4+(tier===2),h=3,words=chooseWords(r,w,w,h),goal=words.flatMap(w=>[...w]);if(g.mode==='slide')goal[goal.length-1]='';let cells=goal.slice(),inverse=[];
 const neighbors=i=>orth.map(([dx,dy])=>[i%w+dx,Math.floor(i/w)+dy]).filter(([x,y])=>fit(x,y,w,h)).map(([x,y])=>y*w+x);
 if(g.mode==='slide'){let gap=cells.length-1,prev=-1;for(let k=0;k<15+8*tier;k++){let j=r.pick(neighbors(gap).filter(i=>i!==prev));[cells[gap],cells[j]]=[cells[j],cells[gap]];inverse.unshift(cell(gap));prev=gap;gap=j}}
 if(g.mode==='columns'){for(let x=0;x<w;x++){let n=r.int(h);for(let k=0;k<n;k++){let col=all(h).map(y=>cells[y*w+x]);for(let y=0;y<h;y++)cells[y*w+x]=col[(y+h-1)%h]}for(let k=0;k<(h-n)%h;k++)inverse.push(cell(x))}}
 if(g.mode==='swap'){for(let k=0;k<10+5*tier;k++){let i=r.int(w*h),j=r.pick(neighbors(i));[cells[i],cells[j]]=[cells[j],cells[i]];inverse.unshift(cell(j),cell(i))}}
 if(g.mode==='turn'){for(let k=0;k<6+3*tier;k++){let i=r.int(h-1)*w+r.int(w-1),a=[i,i+1,i+w+1,i+w],old=a.map(j=>cells[j]);for(let x=0;x<4;x++)cells[a[x]]=old[(x+3)%4];inverse.unshift(cell(i),cell(i),cell(i))}}
 // If a scramble happens to return to its goal, generate a new legal scramble.
 if(cells.every((c,i)=>c===goal[i]))return arrangements(g,r,tier);
 return {w,h,words,goal,cells,solution:inverse}
}
function chunks(g,r,tier){const w=4+(tier===2),h=3,words=chooseWords(r,w,w,h),order=[];for(let word of words){let i=0;while(i<word.length){let len=Math.min(word.length-i,1+r.int(3));order.push({word:word.slice(i,i+len),id:order.length});i+=len}}const tokens=r.shuffle(order),chunks=tokens.map(t=>t.word);return {w,h,cells:[],words,chunks,solution:order.map(t=>({kind:'token',i:tokens.indexOf(t)}))}}
function stack(g,r,tier){let w=3+(tier===2),words=chooseWords(r,4,4,3),goal=words.join(''),stacks=all(w).map(()=>[]),solution=[];for(let c of goal){let i=r.pick(all(w).filter(i=>stacks[i].length<6));stacks[i].push(c);solution.push({kind:'stack',i})}return {w,h:Math.max(...stacks.map(s=>s.length)),cells:[],stacks,words,goal,solution}}
function beacon(g,r,tier){let source=r.pick(g.levels),goal=source.goal,w=5+tier,h=goal.length,cells=fill(Array(w*h).fill(''),r),counts=Array(w).fill(0),solution=[];for(let y=0;y<h;y++){let x=r.int(w);counts[x]++;cells[y*w+x]=goal[y];solution.push(cell(y*w+x))}return {w,h,cells,goal,clue:source.clue,counts,solution:[...solution,check]}}
function sieve(g,r,tier){let source=r.pick(g.levels),goal=source.goal,phrase=source.phrase,w=8,h=3,cells=[],solution=[];let remaining=Math.min(w*h-goal.length,6+3*tier);for(let c of goal){let n=remaining?r.int(Math.min(3,remaining+1)):0;for(let k=0;k<n;k++){solution.push(cell(cells.length));cells.push(alpha[r.int(alpha.length)]);remaining--}cells.push(c)}while(remaining--){solution.push(cell(cells.length));cells.push(alpha[r.int(alpha.length)])}while(cells.length<w*h)cells.push('#');return {w,h,cells,goal,phrase,solution:[...solution,check]}}
function stencil(g,r,tier){let source=r.pick(g.levels),goal=source.goal,w=6+tier,h=w,offsets=r.shuffle(all(9)).slice(0,goal.length).map(i=>[i%3,Math.floor(i/3)]),turn=r.int(4),anchor=r.int(h-2)*w+r.int(w-2),cells=fill(Array(w*h).fill(''),r),d=offsets.map(a=>a.slice());for(let j=0;j<turn;j++)d=d.map(([u,v])=>[2-v,u]);d.forEach(([x,y],j)=>cells[anchor+y*w+x]=goal[j]);return {w,h,cells,goal,clue:source.clue,offsets,solution:[...all(turn).map(()=>({kind:'rotate'})),cell(anchor),check]}}
function rails(g,r,tier){let clue=r.pick(vocabulary.filter(w=>w.length===4+tier&&[...new Set(w)].length===w.length&&[...w].every(c=>vocabulary.some(v=>v[0]===c&&v.length<=6)))),words=[...clue].map(c=>r.pick(vocabulary.filter(v=>v[0]===c&&v.length<=6))),w=Math.max(...words.map(v=>v.length)),h=words.length,goal=words.flatMap(v=>[...v.padEnd(w,'·')]),order=r.shuffle(all(h));if(order.every((v,i)=>v===i))order.push(order.shift());let cells=order.flatMap(i=>goal.slice(i*w,(i+1)*w)),solution=[];for(let i=0;i<h;i++){let j=order.indexOf(i);if(i!==j){solution.push({kind:'row',i},{kind:'row',i:j});[order[i],order[j]]=[order[j],order[i]]}}return {w,h,cells,goal,words,clue,solution}}
export function practiceBoard(g,input){
 const seed=normalizeSeed(input),tier=seedTier(seed),r=rng(g.id,seed);let l;
 switch(g.mode){
 case 'search':case 'compass':case 'mirror':l=placeStraight(g,r,tier);break;
 case 'maze':l=maze(g,r,tier);break;case 'knight':l=knight(g,r,tier);break;case 'boggle':l=boggle(g,r,tier);break;case 'quilt':l=quilt(g,r,tier);break;
 case 'slide':case 'columns':case 'swap':case 'turn':l=arrangements(g,r,tier);break;
 case 'chunks':l=chunks(g,r,tier);break;case 'stack':l=stack(g,r,tier);break;case 'beacon':l=beacon(g,r,tier);break;case 'sieve':l=sieve(g,r,tier);break;case 'stencil':l=stencil(g,r,tier);break;case 'rails':l=rails(g,r,tier);break;
 default:throw Error('No replay generator for '+g.mode)
 }
 return {name:'Replay '+seed+' · '+tiers[tier],seed,tier,...l};
}
