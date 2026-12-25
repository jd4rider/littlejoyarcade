import {define,range,button,display,grid,row,note,card,ring,orth,neighbors,connected,same} from './runner.mjs';
const themes=[['#83dac4','#14383d','#ffd9a0'],['#eead84','#502d3a','#ffe19b'],['#b9a3fc','#302a56','#ffd58f'],['#a5dba4','#263e34','#f6cd8b'],['#e5b9ed','#432c56','#ffd2a4'],['#7fcaee','#213748','#fcd98b'],['#e7c87d','#3f352c','#fef4c2']];
const pick=(a,i)=>a[i%a.length];
const color=['#9dd9c780','#f5b78d80','#c9b4f980','#f4d48080','#8ccbed80','#f0acd380','#bde08b80','#efb9c580'];
const styled=(html,i)=>html.replace('class="tile','style="--tile:'+pick(color,i)+'" class="tile');
const rows=(arr,w)=>range(arr.length/w).map(r=>arr.slice(r*w,r*w+w));
const cells=(w,h)=>range(w*h);
const sums=(a,w,h)=>[...rows(a,w).map(r=>r.reduce((s,v)=>s+v,0)),...range(w).map(c=>range(h).reduce((s,r)=>s+a[r*w+c],0))];
const countBlack=(a,indices)=>indices.reduce((s,i)=>s+(a[i]===1),0);
const hints=(a,l)=>note('Row: '+sums(a,l.w,l.h).slice(0,l.h).join(' · ')+' Col: '+sums(a,l.w,l.h).slice(l.h).join(' · '));
const panels=(w,h,regions,goal,name)=>({name,w,h,regions,goal});
const transform=(a,n,k)=>{let out=Array(a.length);a.forEach((v,i)=>{let r=Math.floor(i/n),c=i%n;for(let t=0;t<k;t++)[r,c]=[c,n-r-1];out[r*n+c]=v});return out};
const b=(s,a,l)=>{if(typeof a!=='number'||l.fixed?.includes(a))return;s[a]=1-s[a];return s};
const black=i=>i?'■':'·';
const baseBinary=(data,rule,draw,levels,info)=>define({...data,theme:themes[data.themeIndex||0],levels,init:l=>Array(l.w*l.h).fill(0),apply:b,win:rule,solution:l=>l.goal.flatMap((v,i)=>v?[i]:[]),draw,status:info||((s,l)=>countBlack(s,cells(l.w,l.h))+' shaded cells'),tip:'Tap to shade or unshade squares.'});
const drawCells=(s,l,labels={},groups=null)=>grid(l.w,l.h,cells(l.w,l.h).map(i=>{
 let cls=s[i]?'dark':'', label=labels[i];
 let html=l.fixed?.includes(i)?display(label||'○','hasclue'):button(i,(label!==undefined?'<span class="corner">'+label+'</span>':'')+black(s[i]),cls,'Cell '+(i+1)+(s[i]?' shaded':' clear')+(label!==undefined?' clue '+label:''));
 return groups?styled(html,groups[i]):html;
}),'full');
export const shikaku=define({id:'sunroom-plots',name:'Sunroom Plots',emoji:'▥',theme:themes[0],tagline:'Divide the greenhouse into numbered rectangles.',rules:'Each clue needs a rectangular plot of exactly its area, containing only that clue. Tap one corner, then the opposite corner. Tap a completed plot to remove it. Cover the entire greenhouse, with no overlap.',levels:[
 [[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3],4],
 [[0,1,1,1,0,2,2,2,3,3,4,4,3,3,4,4],4],
 [[0,0,1,1,0,0,2,2,3,3,2,2,3,3,4,4],4],
 [[0,0,1,1,1,0,0,1,1,1,2,2,2,3,3,2,2,2,3,3,4,4,4,4,4],5]
 ].map(([groups,w],i)=>{let ids=[...new Set(groups)],plots=ids.map(g=>{let cells=range(groups.length).filter(i=>groups[i]===g);return {clue:cells[Math.floor(cells.length/2)],size:cells.length,cells}});return {name:['Four plots','Narrow beds','Corner beds','Glasshouse'][i],w,h:w,plots}}),
 effect:(s,l,prev)=>s.plots.length>prev.plots.length?'match':'select',init:l=>({plots:[],first:null}),apply(s,a,l){let old=s.plots.findIndex(p=>p.includes(a));if(old>=0){s.plots.splice(old,1);s.first=null;return s}if(s.first===null){s.first=a;return s}let r=[Math.floor(s.first/l.w),Math.floor(a/l.w)].sort((a,b)=>a-b),c=[s.first%l.w,a%l.w].sort((a,b)=>a-b),p=[];for(let y=r[0];y<=r[1];y++)for(let x=c[0];x<=c[1];x++)p.push(y*l.w+x);let clues=l.plots.filter(x=>p.includes(x.clue));if(clues.length!==1||clues[0].size!==p.length||s.plots.some(h=>h.some(i=>p.includes(i))))return;s.first=null;s.plots.push(p);return s},
 win:(s,l)=>s.plots.flat().length===l.w*l.h&&s.plots.length===l.plots.length,solution:l=>l.plots.flatMap(p=>[Math.min(...p.cells),Math.max(...p.cells)]),
 status:(s,l)=>s.first===null?s.plots.length+' / '+l.plots.length+' plots completed':'Choose the opposite corner.',
 draw:(s,l)=>grid(l.w,l.h,cells(l.w,l.h).map(i=>{let p=s.plots.findIndex(a=>a.includes(i)),clue=l.plots.find(p=>p.clue===i),html=button(i,clue?.size??'·',(s.first===i?'active ':'')+(p>=0?'filled ':''),'Plot square '+(i+1)+(clue?', area '+clue.size:''));return p>=0?styled(html,p):html}),'full rect')});
export const aquarium=define({id:'aquarium-angles',name:'Aquarium Angles',emoji:'🐟',theme:themes[5],tagline:'Fill tanks to match water-level clues.',rules:'Tap a tank cell to fill it and every cell below it in that connected tank. Tap a wet cell to drain that row and all rows above it. Water rests at a single horizontal level within each tank. Match every row and column total.',levels:[
 [[0,0,1,1,0,2,2,1,0,2,3,3,4,4,3,3],4,[2,1,3,3,5]],
 [[0,0,0,1,2,2,0,1,2,3,3,1,2,3,4,4],4,[2,3,3,2,4]],
 [[0,1,1,1,0,1,2,2,0,3,3,2,0,3,3,2],4,[1,1,3,4]],
 [[0,0,1,1,2,0,3,3,1,2,0,3,4,4,2,5,5,4,4,2,5,5,6,6,6],5,[2,1,2,1,4,3,5]]
 ].map(([regions,w,heights],i)=>{let goal=regions.map((r,j)=>+(Math.floor(j/w)>=heights[r]));return {name:'Tank bank '+(i+1),w,h:w,regions,goal,totals:sums(goal,w,w),heights}}),
 effect:()=> 'match',init:l=>Array(l.w*l.h).fill(0),apply(s,a,l){let r=l.regions[a],y=Math.floor(a/l.w),v=s[a];for(let i=0;i<s.length;i++)if(l.regions[i]===r&&(v?Math.floor(i/l.w)<=y:Math.floor(i/l.w)>=y))s[i]=1-v;return s},
 win:(s,l)=>same(sums(s,l.w,l.h),l.totals),solution:l=>l.heights.flatMap((h,r)=>{let a=l.regions.findIndex((x,i)=>x===r&&Math.floor(i/l.w)>=h);return a<0?[]:[a]}),
 status:(s,l)=>same(sums(s,l.w,l.h),l.totals)?'Filled!':'Water counts: '+sums(s,l.w,l.h).filter((v,i)=>v===l.totals[i]).length+' / '+(l.w+l.h)+' clues match',
 draw:(s,l)=>grid(l.w+1,l.h+1,[display('↘','clue'),...l.totals.slice(l.h).map(v=>display(v,'clue')),...range(l.h).flatMap(r=>[display(l.totals[r],'clue'),...range(l.w).map(c=>{let i=r*l.w+c;return styled(button(i,s[i]?'≈':'·',s[i]?'filled':'','Tank '+(l.regions[i]+1)+', '+(s[i]?'water':'air')),l.regions[i])})])],'full rect')});
const patterns=[[0,1,0,0,0,0,0,1,1,0,0,0,0,0,1,0],[0,0,1,0,1,0,0,0,0,0,0,1,0,1,0,0],[1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1],[0,0,0,1,0,1,0,0,0,0,1,0,1,0,0,0]];
const whiteConnected=(s,l)=>connected(cells(l.w,l.h).filter(i=>!s[i]),i=>orth(i,l.w,l.h));
const blackConnected=(s,l)=>connected(cells(l.w,l.h).filter(i=>s[i]),i=>orth(i,l.w,l.h));
const noAdj=(s,l)=>s.every((v,i)=>!v||orth(i,l.w,l.h).every(j=>!s[j]));
const visible=(s,i,w,h)=>{let r=Math.floor(i/w),c=i%w,n=1;for(const[dr,dc]of [[0,1],[0,-1],[1,0],[-1,0]])for(let y=r+dr,x=c+dc;y>=0&&y<h&&x>=0&&x<w&&!s[y*w+x];y+=dr,x+=dc)n++;return n};
const kuLevels=patterns.map((goal,n)=>{let w=4,fixed=goal.flatMap((v,i)=>!v&&(i+n)%3!==0?[i]:[]),clues=Object.fromEntries(fixed.map(i=>[i,visible(goal,i,w,w)]));return{w,h:w,goal,fixed,clues,name:'Lantern alley '+(n+1)}});
export const kuromasu=baseBinary({id:'lantern-sight',name:'Lantern Sight',emoji:'🏮',themeIndex:2,tagline:'Shade hidden tiles until every lantern sees its count.',rules:'The numbered lantern sees its own square plus every unshaded square visible horizontally or vertically before a black tile. Shade only blank tiles. Black squares cannot touch by a side, and all clear squares remain connected.'},(s,l)=>l.fixed.every(i=>!s[i]&&visible(s,i,l.w,l.h)===l.clues[i])&&noAdj(s,l)&&whiteConnected(s,l),(s,l)=>drawCells(s,l,l.clues),kuLevels);
const heyLevels=patterns.map((goal,i)=>{let w=4,regions=transform([0,0,1,1,2,2,1,1,3,3,4,4,3,3,4,4],w,i),clues=Object.fromEntries([...new Set(regions)].map(r=>[r,countBlack(goal,range(16).filter(i=>regions[i]===r))]));return {w,h:w,regions,goal,clues,name:'Paper rooms '+(i+1)}});
function runs3(s,l){for(let y=0;y<l.h;y++)for(let x=0;x<l.w;x++){for(let [dr,dc]of [[0,1],[1,0]]){let rooms=new Set;for(let r=y,c=x;r<l.h&&c<l.w&&!s[r*l.w+c];r+=dr,c+=dc){rooms.add(l.regions[r*l.w+c]);if(rooms.size>=3)return true}}}return false}
export const heyawake=baseBinary({id:'paper-partitions',name:'Paper Partitions',emoji:'▧',themeIndex:4,tagline:'Shade numbered rooms without a long corridor.',rules:'Each colored room must contain exactly its printed number of shaded tiles. Shaded cells may not touch by a side. All clear cells must connect, and no straight unbroken run of clear cells may cross into three different rooms.'},
 (s,l)=>noAdj(s,l)&&whiteConnected(s,l)&&!runs3(s,l)&&Object.keys(l.clues).every(r=>countBlack(s,range(s.length).filter(i=>l.regions[i]===+r))===l.clues[r]),
 (s,l)=>{let clues={};for(const r of Object.keys(l.clues))clues[l.regions.indexOf(+r)]=l.clues[r];return drawCells(s,l,clues,l.regions)},heyLevels.filter(l=>!runs3(l.goal,l)));
const connectedPatterns=[[1,1,0,0,0,1,0,0,0,1,1,0,0,0,1,0],[0,1,1,0,0,1,0,0,0,1,0,0,1,1,1,0],[0,0,1,0,1,1,1,0,0,0,1,0,0,0,1,1],[0,0,0,0,1,1,1,0,0,1,0,0,0,1,1,1]];
function ringGroups(s,i,w,h){let a=ring(i,w,h).map(j=>j<0?0:s[j]);if(a.every(Boolean))return [8];let start=a.indexOf(0);let seq=[...a.slice(start),...a.slice(0,start)];let runs=[],n=0;for(let v of [...seq,0]){if(v)n++;else if(n){runs.push(n);n=0}}return runs.sort((a,b)=>a-b)}
const tapaLevels=connectedPatterns.map((goal,n)=>{let w=4,fixed=goal.flatMap((v,i)=>!v&&(i+n)%2===0?[i]:[]),counts=Object.fromEntries(fixed.map(i=>[i,ringGroups(goal,i,w,w)]));return {name:'Ink pattern '+(n+1),w,h:w,goal,fixed,counts}});
const noBox=(s,l)=>s.every((v,i)=>!v||i%l.w===l.w-1||i>=s.length-l.w||!(s[i+1]&&s[i+l.w]&&s[i+l.w+1]));
export const tapa=baseBinary({id:'ink-islets',name:'Ink Islets',emoji:'🖋️',themeIndex:1,tagline:'Join one shaded stream around ring clues.',rules:'Numbers in each clue list the lengths of separate shaded runs in the eight surrounding squares, read around the ring. A dash means none. Shade blank tiles only. All shaded squares must connect, and no shaded 2×2 block is allowed.'},
 (s,l)=>blackConnected(s,l)&&noBox(s,l)&&l.fixed.every(i=>!s[i]&&same(ringGroups(s,i,l.w,l.h),l.counts[i])),
 (s,l)=>drawCells(s,l,Object.fromEntries(l.fixed.map(i=>[i,l.counts[i].join('·')||'–']))),tapaLevels);
function blackComponent(s,start,l){let seen=new Set([start]),q=[start];while(q.length)for(let j of orth(q.shift(),l.w,l.h))if(s[j]&&!seen.has(j)){seen.add(j);q.push(j)}return [...seen]}
function clusterCount(s,i,l){let seen=new Set;for(let j of orth(i,l.w,l.h))if(s[j])for(let k of blackComponent(s,j,l))seen.add(k);return seen.size}
const kuroLevels=connectedPatterns.map((goal,n)=>{let w=4,fixed=goal.flatMap((v,i)=>!v&&(n+i)%2===0?[i]:[]),l={w,h:w,goal,fixed,name:'Pebble bank '+(n+1)};l.clues=Object.fromEntries(fixed.map(i=>[i,clusterCount(goal,i,l)]));return l});
export const kurotto=baseBinary({id:'pebble-circles',name:'Pebble Circles',emoji:'⚫',themeIndex:6,tagline:'Make clusters of stones around the numbered circles.',rules:'Shade blanks so each numbered white circle touches black groups whose combined size equals its number. A black group connects by sides; count any group touching that circle only once. Circles stay white.'},
 (s,l)=>l.fixed.every(i=>!s[i]&&clusterCount(s,i,l)===l.clues[i]),(s,l)=>drawCells(s,l,l.clues),kuroLevels);
const noriBase=[1,1,0,0,0,0,1,1,0,0,0,0,1,1,0,0];
const noriRegions=[0,0,0,1,0,2,1,1,2,2,2,1,3,3,3,3];
// Each region contains exactly two shaded cells.
const noriLevels=[
 {goal:[1,1,0,0,0,0,1,1,0,0,0,0,1,1,1,1],regions:[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3]},
 {goal:[1,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0],regions:[0,0,1,1,0,0,1,1,2,2,2,2,2,2,2,2]},
 {goal:[0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1],regions:[0,0,0,0,0,0,0,0,1,1,2,2,1,1,2,2]},
 {goal:[1,1,0,0,0,0,0,0,0,0,1,1,1,1,0,0],regions:[0,0,0,0,0,0,0,0,1,1,2,2,1,1,2,2]}
].map((l,i)=>({...l,w:4,h:4,name:'Moss mat '+(i+1)}));
const noriRule=(s,l)=>s.every((v,i)=>!v||countBlack(s,orth(i,l.w,l.h))===1)&&[...new Set(l.regions)].every(r=>countBlack(s,range(s.length).filter(i=>l.regions[i]===r))===2);
export const norinori=baseBinary({id:'moss-mats',name:'Moss Mats',emoji:'🌿',themeIndex:3,tagline:'Plant moss in pairs across little garden beds.',rules:'Shade exactly two cells in each colored garden bed. Every shaded cell must touch exactly one other shaded cell by a side. Pairs may cross the boundary between two beds, but pairs must never touch by a side.'},noriRule,(s,l)=>drawCells(s,l,{},l.regions),noriLevels.filter(l=>noriRule(l.goal,l)));
const fillLevels=connectedPatterns.map((goal,i)=>{let w=4,clues=Object.fromEntries(range(16).map(j=>[j,countBlack(goal,[j,...neighbors(j,w,w)])]));return {w,h:w,goal,clues,name:'Ceramic mural '+(i+1)}});
export const fillpix=baseBinary({id:'mural-numbers',name:'Mural Numbers',emoji:'🎨',themeIndex:5,tagline:'Reveal a mosaic using local nine-square counts.',rules:'Each number describes how many shaded squares appear in its own square plus its neighbors, including diagonals. Tap any square to shade or clear it. All counts must be satisfied at once.'},(s,l)=>Object.keys(l.clues).every(i=>countBlack(s,[+i,...neighbors(+i,l.w,l.h)])===l.clues[i]),(s,l)=>drawCells(s,l,l.clues),fillLevels);
const regions4=[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3];
const regionRule=(s,l)=>[...new Set(l.regions)].every(r=>{let a=s.filter((_,i)=>l.regions[i]===r);return a.every(v=>v>=1&&v<=a.length)&&new Set(a).size===a.length});
function solveNumbers(regions,w,h,kind){let s=Array(w*h).fill(0),n=i=>regions.filter(r=>r===regions[i]).length;function ok(i,v){for(let j=0;j<i;j++)if(s[j]===v){if(regions[j]===regions[i])return false;let dr=Math.abs(Math.floor(j/w)-Math.floor(i/w)),dc=Math.abs(j%w-i%w);if(kind==='ripple'?(!dr&&dc<=v||!dc&&dr<=v):(dr<=1&&dc<=1))return false}return true}function rec(i){if(i===s.length)return true;for(let v=1;v<=n(i);v++)if(ok(i,v)){s[i]=v;if(rec(i+1))return true}s[i]=0;return false}return rec(0)?s:null}
const numRegions=[regions4,[0,0,1,1,2,0,1,3,2,2,3,3,4,4,4,4],[0,1,1,1,0,0,2,1,3,2,2,2,3,3,3,4],[0,0,0,1,2,2,0,1,2,3,1,1,2,3,3,3]];
function makeNum(id,name,emoji,kind,tagline,rules,themeIndex){
 let levels=[...numRegions,...range(3).map(k=>transform(regions4,4,k+1))].flatMap((regions,i)=>{let goal=solveNumbers(regions,4,4,kind);if(!goal)return [];let fixed=range(16).filter(j=>(i+j)%3===0);return [{name:'Number field '+(i+1),regions,w:4,h:4,goal,fixed}]});
 return define({id,name,emoji,theme:themes[themeIndex],tagline,rules,levels,init:l=>l.goal.map((v,i)=>l.fixed.includes(i)?v:0),apply(s,a,l){if(l.fixed.includes(a))return;let max=l.regions.filter(r=>r===l.regions[a]).length;s[a]=(s[a]+1)%(max+1);return s},win(s,l){return regionRule(s,l)&&s.every((v,i)=>range(i).every(j=>{if(s[j]!==v)return true;let dy=Math.abs(Math.floor(i/l.w)-Math.floor(j/l.w)),dx=Math.abs(i%l.w-j%l.w);return kind==='ripple'? !(!dy&&dx<=v||!dx&&dy<=v) : !(dy<=1&&dx<=1)}))},solution:l=>l.goal.flatMap((v,i)=>l.fixed.includes(i)?[]:Array(v).fill(i)),status:(s,l)=>s.filter(Boolean).length+' / '+s.length+' filled',draw:(s,l)=>grid(l.w,l.h,s.map((v,i)=>styled(l.fixed.includes(i)?display(v,'hasclue'):button(i,v||'·',v?'filled':'','Number cell '+(i+1)+' value '+v),l.regions[i])),'full rect')});
}
export const ripple=makeNum('ripple-reeds','Ripple Reeds','〰','ripple','Space matching digits far enough apart.','Fill each colored region with digits from 1 up to its size, once each. Matching digits in a row or column must have at least that many intervening squares between them. Tap a square to cycle its digit; printed clues stay fixed.',0);
export const suguru=makeNum('suguru-sprigs','Suguru Sprigs','🌱','suguru','Fill regions with digits that never touch their twin.','Fill each colored region with digits 1 through its size, once each. Two equal digits may never touch, even diagonally. Tap a free cell to cycle its number. Printed clues stay fixed.',3);
const thermoBase=[1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1];
const thermoLevels=range(4).map(k=>{let goal=transform(thermoBase,4,k),fixed=range(16).filter(i=>(i+k)%4===0),thermos=[];for(let a of range(16)){let b=orth(a,4,4).find(j=>goal[j]===goal[a]+1);if(b!==undefined&&goal[a]===1){let c=orth(b,4,4).find(j=>goal[j]===3);thermos.push(c===undefined?[a,b]:[a,b,c]);if(thermos.length===4)break}}return {name:'Warm glass '+(k+1),w:4,h:4,goal,fixed,thermos}});
export const thermo=define({id:'thermo-tiles',name:'Thermo Tiles',emoji:'🌡️',theme:themes[1],tagline:'Fill number grids with rising thermometer paths.',rules:'Each row, column and 2×2 square contains 1 through 4 once each. On each listed thermometer, digits must strictly increase from the bulb to the tip. Coordinates use rows A–D and columns 1–4. Tap an empty cell to cycle its value.',levels:thermoLevels,init:l=>l.goal.map((v,i)=>l.fixed.includes(i)?v:0),apply(s,a,l){if(l.fixed.includes(a))return;s[a]=(s[a]+1)%5;return s},win(s,l){return s.every(Boolean)&&rows(s,4).every(r=>new Set(r).size===4)&&range(4).every(c=>new Set(range(4).map(r=>s[4*r+c])).size===4)&&regionRule(s,{regions:regions4})&&l.thermos.every(t=>t.slice(1).every((v,i)=>s[v]>s[t[i]]))},solution:l=>l.goal.flatMap((v,i)=>l.fixed.includes(i)?[]:Array(v).fill(i)),status:s=>s.filter(Boolean).length+' / 16 filled',draw:(s,l)=>note(l.thermos.map(t=>t.map(i=>'ABCD'[Math.floor(i/4)]+(i%4+1)).join('→')).join(' ・ '))+grid(5,5,[display('🌡'),...range(4).map(i=>display(i+1,'clue')),...range(4).flatMap(r=>[display('ABCD'[r],'clue'),...range(4).map(c=>{let i=r*4+c;return styled(l.fixed.includes(i)?display(s[i],'hasclue'):button(i,s[i]||'·',s[i]?'filled':'','Cell '+('ABCD'[r])+(c+1)),regions4[i])})])],'full rect')});
export const gridModels=[shikaku,aquarium,kuromasu,heyawake,tapa,kurotto,norinori,fillpix,ripple,suguru,thermo];
