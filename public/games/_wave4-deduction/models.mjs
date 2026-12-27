import {range,button,display,grid,orth,neighbors,connected,same,define} from './runner.mjs?v=1.1.0'
import {generateChallenge} from './challenge-generator.mjs?v=1.1.0';
import {challengeBank} from './challenge-bank.mjs?v=1.1.0';
const themes=[['#86dfc4','#14383d','#ffdc9d'],['#f5ae8f','#482e3c','#ffdc8e'],['#baa3fc','#302a56','#ffd58f'],['#a5dba4','#263e34','#f6cd8b'],['#e5b9ed','#432c56','#ffd2a4'],['#7fcaee','#213748','#fcd98b'],['#e7c87d','#3f352c','#fef4c2']]
const colors=['#68a8ba','#bf9172','#927db8','#6fa487','#cc8cac','#a4a06a','#6a91c4','#b98977']
const colored=(html,id)=>html.replace('class="tile','style="--tile:'+colors[id%colors.length]+'70" class="tile')
const coords=(i,w)=>[Math.floor(i/w),i%w]
const rows=(a,w)=>range(a.length/w).map(r=>a.slice(r*w,(r+1)*w))
const cols=(a,w)=>range(w).map(c=>a.filter((_,i)=>i%w===c))
const count=(s,a)=>a.reduce((z,i)=>z+(s[i]===1),0)
const num=(arr)=>arr.reduce((a,b)=>a+b,0)
const components=(ids,adj)=>{let left=new Set(ids),out=[];while(left.size){let first=left.values().next().value,group=[first];left.delete(first);for(let i=0;i<group.length;i++)for(let j of adj(group[i]))if(left.delete(j))group.push(j);out.push(group)}return out}
const diag=(i,w,h)=>neighbors(i,w,h).filter(j=>!orth(i,w,h).includes(j))
const groups=(g)=>[...new Set(g)].map(k=>range(g.length).filter(i=>g[i]===k))
const noOrth=(s,w,h)=>s.every((v,i)=>!v||orth(i,w,h).every(j=>!s[j]))
const noWhiteSquare=(s,w,h)=>range((w-1)*(h-1)).every(i=>{let r=Math.floor(i/(w-1)),c=i%(w-1),j=r*w+c;return s[j]||s[j+1]||s[j+w]||s[j+w+1]})
const isRect=(ids,w)=>{let rc=ids.map(i=>coords(i,w)),r=rc.map(v=>v[0]),c=rc.map(v=>v[1]);return ids.length===(Math.max(...r)-Math.min(...r)+1)*(Math.max(...c)-Math.min(...c)+1)}
const sides=[[0,1],[1,0],[0,-1],[-1,0]]
const ray=(i,d,w,h)=>{let [r,c]=coords(i,w),[dr,dc]=sides[d],a=[];for(r+=dr,c+=dc;r>=0&&r<h&&c>=0&&c<w;r+=dr,c+=dc)a.push(r*w+c);return a}
const sight=(s,i,w,h)=>1+num(sides.map((_,d)=>{let a=ray(i,d,w,h),j=a.findIndex(k=>s[k]);return j<0?a.length:j}))
const fixedClear=(s,l)=>Object.keys(l.clues||{}).every(k=>!s[k])
const theme=i=>themes[i%themes.length]
const binary=(meta,levels,rule,paint)=>define({...meta,theme:theme(meta.t),levels,init:l=>Array(l.w*l.h).fill(0),apply(s,a,l){if(!Number.isInteger(a)||a<0||a>=s.length||l.fixed?.includes(a))return;s[a]=1-s[a];return s},win:(s,l)=>Array.isArray(s)&&s.length===l.w*l.h&&rule(s,l),solution:l=>l.goal.flatMap((v,i)=>v?[i]:[]),status:(s)=>s.filter(Boolean).length+' marked squares',draw:paint})
const tiles=(s,l,clues=l.clues||{},regions=l.regions)=>grid(l.w,l.h,range(s.length).map(i=>{
 let val=clues[i],fixed=l.fixed?.includes(i),html=fixed?display(val??'○','hasclue'):button(i,(val!==undefined?'<span class="corner">'+val+'</span>':'')+(s[i]?'◆':'·'),s[i]?'dark':'','Cell '+(i+1)+(val!==undefined?' clue '+val:'')+(s[i]?' dark':' clear'))
 return regions?colored(html,regions[i]):html
}),'full rect')
const make=(id,name,tagline,rules,t)=>({id,name,tagline,rules,t})
const latin=(n,rs,cs,ds)=>range(n*n).map(i=>1+ds[(rs[Math.floor(i/n)]+cs[i%n])%n])
const perms=[[0,1,2,3],[2,0,3,1],[3,2,0,1],[1,3,0,2]]
const goals=perms.map((p,i)=>latin(4,p,perms[(i+1)%4],perms[(i+2)%4]))
const adjPairs=(w,h)=>range(w*h).flatMap(i=>orth(i,w,h).filter(j=>j>i).map(j=>[i,j]))
const legalLatin=(s,w)=>s.every(x=>x>=1&&x<=w)&&[...rows(s,w),...cols(s,w)].every(a=>new Set(a).size===w)
const latinModel=(meta,levels,extra,draw)=>define({...meta,theme:theme(meta.t),levels,init:l=>l.goal.map((v,i)=>l.fixed.includes(i)?v:0),apply(s,a,l){if(!Array.isArray(a)||a[0]<0||a[0]>=s.length||l.fixed.includes(a[0])||a[1]<0||a[1]>l.w)return;s[a[0]]=a[1];return s},win:(s,l)=>legalLatin(s,l.w)&&l.fixed.every(i=>s[i]===l.goal[i])&&extra(s,l),solution:l=>l.goal.flatMap((v,i)=>l.fixed.includes(i)?[]:[[i,v]]),draw:(s,l)=>draw(s,l),status:s=>s.filter(Boolean).length+' / '+s.length+' digits placed'})
const cycle=(s,a,l)=>{if(!Number.isInteger(a)||a<0||a>=s.length||l.fixed?.includes(a))return;s[a]=(s[a]+1)%(l.w+1);return s}
const digitModel=(meta,levels,extra,draw)=>{let m=latinModel(meta,levels,extra,draw);return {...m,apply:cycle,solution:l=>l.goal.flatMap((v,i)=>l.fixed.includes(i)?[]:Array(v).fill(i))}}
const latinClue=(s,l,labels,region)=>grid(4,4,range(16).map(i=>{
 let label=(labels?.[i]||[]).join(' ')+(region?' R'+(region[i]+1):'');let html=l.fixed.includes(i)?display(s[i]+'<small>'+label+'</small>','hasclue'):button(i,(s[i]||'·')+(label?'<small>'+label+'</small>':''),s[i]?'filled':'','Tile '+(i+1)+' digit '+s[i]+' '+label)
 return region?colored(html,region[i]):html
}),'full rect')
const edgeLabels=l=>{let m={};for(let [a,b,c] of l.edges){(m[a]??=[]).push((b===a+1?'→':'↓')+c)}return m}
const edgeLevels=kind=>goals.map((goal,n)=>({w:4,h:4,goal,fixed:[n,5+n,10+n].filter(i=>i<16),edges:adjPairs(4,4).flatMap(([a,b])=>{let x=goal[a],y=goal[b],c=kind==='dot'?(Math.abs(x-y)===1?'○':x===2*y||y===2*x?'●':''):x+y===5?'V':x+y===7?'VII':'';return c?[[a,b,c]]:[]}),name:'Pattern '+(n+1)}))
export const kropki=digitModel(make('pearl-dot-latin','Pearl Dot Latin','Read white and black pearl clues.','Tap a tile to cycle 1–4 (then blank). Every row and column uses 1–4 once. A white pearl ○ means consecutive digits; a black pearl ● means one digit is double the other. Arrows point to the neighbor. Unmarked edges are unrestricted.',0),edgeLevels('dot'),(s,l)=>l.edges.every(([a,b,v])=>v==='○'?Math.abs(s[a]-s[b])===1:s[a]===2*s[b]||s[b]===2*s[a]),(s,l)=>latinClue(s,l,edgeLabels(l)))
export const xv=digitModel(make('roman-sum-latin','Roman Sum Latin','Balance neighboring digits along Roman marks.','Tap each tile to cycle digits 1–4, then blank. Each row and column uses every digit exactly once. V arrows mean the pair sums to 5; VII arrows mean the pair sums to 7. Unmarked edges are free.',1),edgeLevels('sum'),(s,l)=>l.edges.every(([a,b,v])=>s[a]+s[b]===(v==='V'?5:7)),(s,l)=>latinClue(s,l,edgeLabels(l)))
// Renban rooms are arbitrary-length consecutive sequences, not arithmetic cages.
const renbanLevels=goals.map((goal,i)=>{let regions=Array(16).fill(-1),id=0;for(let x=0;x<16;x++){if(regions[x]>=0)continue;let js=orth(x,4,4).filter(j=>regions[j]<0&&Math.abs(goal[x]-goal[j])===1);regions[x]=id;if(js.length)regions[js[(i+x)%js.length]]=id;id++}return {w:4,h:4,goal,regions,fixed:[i,8+i,12+i],name:'Ribbon '+(i+1)}})
export const renban=digitModel(make('ribbon-ranks','Ribbon Ranks','Make every ribbon an unbroken sequence.','Tap tiles to cycle 1–4. Each row and column contains all four digits. Every colored ribbon contains distinct consecutive digits in any order; a one-square ribbon has no extra restriction.',2),renbanLevels,(s,l)=>groups(l.regions).every(g=>{let a=g.map(i=>s[i]);return new Set(a).size===a.length&&Math.max(...a)-Math.min(...a)===a.length-1}),(s,l)=>latinClue(s,l,null,l.regions))
const weighted=(s,w)=>[...rows(s,w).map(r=>num(r.map((v,i)=>v*(i+1)))),...cols(s,w).map(c=>num(c.map((v,i)=>v*(i+1))))]
const pats=['1011001010010110','0101110010101001','1100001011010010','0011101000011100'].map(s=>[...s].map(Number))
const weightedLevels=pats.map((goal,i)=>({w:4,h:4,goal,totals:weighted(goal,4),name:'Abacus '+(i+1)}))
export const kakurasu=binary(make('weighted-weave','Weighted Weave','Match weighted row and column totals.','A dark square adds its column number to its row total, and its row number to its column total. Rows and columns are numbered 1–4. Tap squares to match every target total; ordinary cell counts are not enough.',3),weightedLevels,(s,l)=>same(weighted(s,l.w),l.totals),(s,l)=>grid(5,5,[display('×','clue'),...l.totals.slice(4).map((v,i)=>display(v+'<small>weight '+(i+1)+'</small>','clue')),...range(4).flatMap(r=>[display(l.totals[r]+'<small>weight '+(r+1)+'</small>','clue'),...range(4).map(c=>{let i=4*r+c;return button(i,s[i]?'◆':'·',s[i]?'dark':'','Row '+(r+1)+' column '+(c+1))})])],'full rect'))
const caveGoals=['1001000000001100','0001000001001100','1000000000010011','1100000000011000'].map(s=>[...s].map(Number))
const caveLevels=caveGoals.map((goal,i)=>{let clues=Object.fromEntries(range(16).filter(j=>!goal[j]&&(j+i)%2!==0).map(j=>[j,sight(goal,j,4,4)]));return {w:4,h:4,goal,clues,fixed:Object.keys(clues).map(Number),name:'Cavern '+(i+1)}})
const boundary=(i,w,h)=>i<w||i>=w*(h-1)||i%w===0||i%w===w-1
export const cave=binary(make('crystal-cavern','Crystal Cavern','Carve a connected illuminated cave.','Numbered squares stay clear and count all clear squares visible in four straight directions, including themselves. Clear squares must form one connected cave. Every dark rock cluster must reach an outer edge (no isolated rock inside).',4),caveLevels,(s,l)=>fixedClear(s,l)&&Object.keys(l.clues).every(i=>sight(s,+i,4,4)===l.clues[i])&&connected(range(16).filter(i=>!s[i]),i=>orth(i,4,4))&&components(range(16).filter(i=>s[i]),i=>orth(i,4,4)).every(g=>g.some(i=>boundary(i,4,4))),tiles)
const aquaGoals=['1010010110100101','0101101001011010','1010010110100100','0101101001010010'].map(s=>[...s].map(Number))
const aquaLevels=aquaGoals.map((goal,i)=>{let p=components(range(16).filter(j=>goal[j]),j=>diag(j,4,4));let clues=Object.fromEntries(p.map(g=>[g[(i+1)%g.length],g.length]));return {w:4,h:4,goal,clues,name:'Archipelago '+(i+1)}})
export const aqua=binary(make('diagonal-archipelago','Diagonal Archipelago','Build islands that touch only at corners.','Dark islands cannot touch by a side; they connect only diagonally. Each numbered cell must be shaded and belong to a diagonal island of exactly its printed size. Every island holds exactly one number. No 2×2 group of clear water is allowed.',5),aquaLevels,(s,l)=>noOrth(s,l.w,l.h)&&noWhiteSquare(s,l.w,l.h)&&Object.keys(l.clues).every(i=>s[i])&&components(range(l.w*l.h).filter(i=>s[i]),i=>diag(i,l.w,l.h)).every(g=>{let c=g.filter(i=>l.clues[i]!==undefined);return c.length===1&&l.clues[c[0]]===g.length}),tiles)
const islandGoal=['1100100000110001','1100000011001000','1000001100000010','0011000100001000'].map(s=>[...s].map(Number))
const regTemplates=[
[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3],
[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3],
[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3],
[0,0,1,1,0,0,1,1,2,2,3,3,2,2,3,3]
]
const islandLevels=islandGoal.map((goal,i)=>({w:4,h:4,goal,regions:regTemplates[i],counts:groups(regTemplates[i]).map(g=>count(goal,g)),name:'Island '+(i+1)}))
// Independent region rule: any nonempty shaded region connects internally; across a border no black contact.
const regionIslandRule=(s,l)=>groups(l.regions).every((g,i)=>{let dark=g.filter(j=>s[j]);return dark.length===l.counts[i]&&connected(dark,j=>orth(j,4,4))})&&s.every((v,i)=>!v||orth(i,4,4).every(j=>!s[j]||l.regions[i]===l.regions[j]))
const islandLabels=l=>Object.fromEntries(groups(l.regions).map((g,i)=>[g[0],l.counts[i]]))
export const regionIsland=binary(make('room-island-gardens','Room Island Gardens','Grow one island inside each colored room.','Every colored room contains exactly the indicated number of dark cells. Its dark cells must form one side-connected island (zero means empty). Dark cells from different rooms must not touch by a side.',6),islandLevels,regionIslandRule,(s,l)=>tiles(s,l,islandLabels(l),l.regions))
const rotate=(a,w,k)=>{let b=Array(a.length);for(let i=0;i<a.length;i++){let [r,c]=coords(i,w);for(let j=0;j<k;j++)[r,c]=[c,w-1-r];b[r*w+c]=a[i]}return b}
const poles=[ [1,-1,1,-1,-1,1,-1,1,1,-1,0,0,0,0,-1,1], [1,-1,0,0,-1,1,-1,1,0,0,1,-1,-1,1,-1,1], [0,0,1,-1,-1,1,-1,1,1,-1,0,0,0,0,-1,1], [1,-1,1,-1,0,0,-1,1,-1,1,0,0,0,0,1,-1] ]
const signs=(s,w)=>[...rows(s,w),...cols(s,w)].map(a=>[a.filter(v=>v===1).length,a.filter(v=>v===-1).length])
const magnetLevels=poles.map((goal,n)=>{let pairs=range(8).map(i=>[Math.floor(i/2)*4+(i%2)*2,Math.floor(i/2)*4+(i%2)*2+1]);return {w:4,h:4,goal,pairs,totals:signs(goal,4),name:'Magnet tray '+(n+1)}})
export const magnets=define({...make('polar-domino-tray','Polar Domino Tray','Match positive and negative magnet totals.','Tap either half of each colored domino to cycle neutral → +/− → −/+ → neutral. Equal poles cannot touch by a side. Each margin gives the target number of plus and minus poles.',0),theme:theme(0),levels:magnetLevels,init:l=>Array(16).fill(0),apply(s,a,l){let p=l.pairs.find(p=>p.includes(a));if(!p)return;let [x,y]=p,v=s[x];s[x]=v===0?1:v===1?-1:0;s[y]=-s[x];return s},win:(s,l)=>same(signs(s,4),l.totals)&&s.every((v,i)=>!v||orth(i,4,4).every(j=>s[j]!==v)),solution:l=>l.pairs.flatMap(([i])=>Array(l.goal[i]===1?1:l.goal[i]===-1?2:0).fill(i)),draw:(s,l)=>grid(5,5,[display('±','clue'),...l.totals.slice(4).map(t=>display('+'+t[0]+'<small>−'+t[1]+'</small>','clue')),...range(4).flatMap(r=>[display('+'+l.totals[r][0]+'<small>−'+l.totals[r][1]+'</small>','clue'),...range(4).map(c=>{let i=r*4+c;return colored(button(i,s[i]===1?'+':s[i]===-1?'−':'·',s[i]===1?'gold':s[i]===-1?'purple':'','Magnet '+(i+1)),l.pairs.findIndex(p=>p.includes(i)))})])],'full rect'),status:s=>s.filter(Boolean).length+' polar cells'})
const noBlackSquare=(s,w,h)=>noWhiteSquare(s.map(v=>1-v),w,h)
function tetrominoClass(ids,w){
 if(ids.length!==4||!connected(ids,j=>orth(j,w,w)))return '';
 const forms=[];let a=ids.map(j=>coords(j,w));for(let rev=0;rev<2;rev++)for(let t=0;t<4;t++){let b=a.map(([x,y])=>{if(rev)y=-y;for(let k=0;k<t;k++)[x,y]=[y,-x];return [x,y]});let loX=Math.min(...b.map(i=>i[0])),loY=Math.min(...b.map(i=>i[1]));forms.push(b.map(([x,y])=>[x-loX,y-loY]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]).map(i=>i.join(',')).join(';'))}return forms.sort()[0]
}
const litsRule=(s,l)=>{let w=l.w,g=groups(l.regions),selected=g.map(a=>a.filter(i=>s[i])),types=selected.map(a=>tetrominoClass(a,w));return types.every(Boolean)&&noBlackSquare(s,w,w)&&connected(range(w*w).filter(i=>s[i]),i=>orth(i,w,w))&&s.every((v,i)=>!v||orth(i,w,w).every(j=>!s[j]||l.regions[i]===l.regions[j]||types[l.regions[i]]!==types[l.regions[j]]))}
const litsTemplates=[
[0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],
[0,0,1,1,0,0,1,1,0,0,1,1,0,0,1,1],
[0,0,0,1,0,0,1,1,0,0,1,1,0,1,1,1],
[0,0,0,0,0,1,1,0,0,1,1,1,0,1,1,1]
]
const litsGoals=['1110010011110000','0101111110010000','0001010111111000','1110101001110000'].map(s=>[...s].map(Number))
const litsLevels=litsTemplates.map((regions,i)=>({w:4,h:4,regions,name:'Patch '+(i+1),goal:litsGoals[i]}))
export const lits=binary(make('tetra-patch','Tetra Patch','Paint a connected chain of tetrominoes.','Shade exactly four squares in every colored room. Each group is a connected tetromino, not a 2×2 square. All shaded tiles form one connected shape. Adjacent rooms cannot use the same tetromino shape, even if rotated or reflected.',1),litsLevels,litsRule,(s,l)=>tiles(s,l,{},l.regions))
const fillPartitions=[
[0,0,0,0,1,1,1,2,3,3,4,4,4,4,4,5],
[0,0,1,1,2,0,1,1,2,3,3,4,2,3,3,4],
[0,0,0,1,0,2,2,1,3,2,4,4,3,3,3,4],
[0,0,1,1,2,2,2,1,2,3,3,1,4,4,3,5]
]
const fillRule=(s,l)=>s.every(v=>v>0)&&l.fixed.every(i=>s[i]===l.goal[i])&&components(range(16),i=>orth(i,4,4).filter(j=>s[i]===s[j])).every(g=>g.length===s[g[0]])
// Construct non-touching equally sized groups; if a draft partition merges, replace with uniquely sized valid template.
const fillLevels=fillPartitions.flatMap((p,i)=>{let goal=p.map(k=>p.filter(v=>v===k).length),fixed=groups(p).map(g=>g[Math.floor(g.length/2)]),l={w:4,h:4,goal,fixed,name:'Number garden '+(i+1)};return fillRule(goal,l)?[l]:[]})
const fallbackFill=[0,0,0,0,1,1,1,2,3,3,4,4,4,4,4,5]
while(fillLevels.length<4){let i=fillLevels.length,p=rotate(fallbackFill,4,i),goal=p.map(k=>p.filter(v=>v===k).length),fixed=groups(p).map(g=>g[(i+1)%g.length]);fillLevels.push({w:4,h:4,goal,fixed,name:'Number garden '+(i+1)})}
export const fillomino=define({...make('number-garden-beds','Number Garden Beds','Grow numbered areas of exactly their digit.','Tap a square to cycle 1–5 (and blank). Side-connected squares of equal digits must form groups whose sizes equal that digit. The outlined clue squares are fixed. Separate groups of the same number may not meet by a side.',2),theme:theme(2),levels:fillLevels,init:l=>l.goal.map((v,i)=>l.fixed.includes(i)?v:0),apply(s,a,l){if(l.fixed.includes(a)||!Number.isInteger(a)||a<0||a>=16)return;s[a]=(s[a]+1)%(Math.max(5,...l.goal)+1);return s},win:fillRule,solution:l=>l.goal.flatMap((v,i)=>l.fixed.includes(i)?[]:Array(v).fill(i)),status:s=>s.filter(Boolean).length+' numbered cells',draw:(s,l)=>grid(4,4,s.map((v,i)=>l.fixed.includes(i)?colored(display(v,'hasclue'),v):colored(button(i,v||'·',v?'filled':'','Square '+(i+1)+' digit '+v),v)),'full rect')})
const cloudsGoals=[
'1100011000000000001100011',
'1110011100000000001100011',
'0011000110000001100011000',
'1100011000110000001100011'
].map(s=>[...s].map(Number))
const totals=(s,w)=>[...rows(s,w).map(num),...cols(s,w).map(num)]
const cloudRule=(s,l)=>same(totals(s,l.w),l.totals)&&components(range(s.length).filter(i=>s[i]),i=>neighbors(i,l.w,l.h)).every(g=>{let rc=g.map(i=>coords(i,l.w));return isRect(g,l.w)&&new Set(rc.map(x=>x[0])).size>=2&&new Set(rc.map(x=>x[1])).size>=2})
const cloudLevels=cloudsGoals.map((goal,i)=>({w:5,h:5,goal,totals:totals(goal,5),name:'Cloud bank '+(i+1)}))
export const clouds=binary(make('cloud-bank-mosaic','Cloud Bank Mosaic','Find rectangular clouds behind the count clues.','Shade rectangles at least two cells wide and two cells tall. Clouds cannot touch each other even at corners. The margin numbers give dark-cell totals for each row and column.',3),cloudLevels,cloudRule,(s,l)=>grid(l.w+1,l.h+1,[display('☁','clue'),...l.totals.slice(l.h).map(v=>display(v,'clue')),...range(l.h).flatMap(r=>[display(l.totals[r],'clue'),...range(l.w).map(c=>{let i=r*l.w+c;return button(i,s[i]?'☁':'·',s[i]?'filled':'','Cloud cell '+(i+1))})])],'full rect'))
const nuribouRule=(s,l)=>fixedClear(s,l)&&components(range(l.w*l.h).filter(i=>s[i]),i=>orth(i,l.w,l.h)).every(g=>new Set(g.map(i=>Math.floor(i/l.w))).size===1||new Set(g.map(i=>i%l.w)).size===1)&&components(range(l.w*l.h).filter(i=>!s[i]),i=>orth(i,l.w,l.h)).every(g=>{let c=g.filter(i=>l.clues[i]!==undefined);return c.length===1&&l.clues[c[0]]===g.length&&isRect(g,l.w)})
const barPatterns=['0010001000100010','0000111100000000','0100010001000100','0000111100001111'].map(s=>[...s].map(Number))
const barLevels=barPatterns.map((goal,i)=>{let clear=components(range(16).filter(j=>!goal[j]),j=>orth(j,4,4)),clues=Object.fromEntries(clear.map(g=>[g[(i+1)%g.length],g.length]));return {w:4,h:4,goal,clues,fixed:Object.keys(clues).map(Number),name:'Bar garden '+(i+1)}})
export const nuribou=binary(make('reed-bar-rooms','Reed Bar Rooms','Separate clear rectangular rooms with straight reeds.','Dark squares form straight horizontal or vertical bars. Each side-connected clear region must be a rectangle, contain exactly one printed number, and have that many cells. Numbers cannot be shaded.',4),barLevels,nuribouRule,tiles)
const isolated=['1010010100101001','0101001010010100','1001001001000010','0010100000101001'].map(s=>[...s].map(Number))
const contextLevels=isolated.map((goal,i)=>{let clues=Object.fromEntries(range(16).filter(j=>(i+j)%4!==1).map(j=>[j,count(goal,goal[j]?diag(j,4,4):orth(j,4,4))]));return {w:4,h:4,goal,clues,name:'Context '+(i+1)}})
const contextRule=(s,l)=>noOrth(s,l.w,l.h)&&Object.keys(l.clues).every(i=>count(s,s[i]?diag(+i,l.w,l.h):orth(+i,l.w,l.h))===l.clues[i])
export const context=binary(make('context-corners','Context Corners','Read the same clue two different ways.','A number on a clear cell counts dark neighbors sharing a side. A number on a dark cell counts dark diagonal neighbors instead. Dark cells may never share a side. You may shade numbered cells as well as blank cells.',5),contextLevels,contextRule,tiles)
const arrows=['→','↓','←','↑']
const yajPatterns=['0100000000101000','1000001000000001','0010100001000001','0010100000101001'].map(s=>[...s].map(Number))
const yajLevels=yajPatterns.map((goal,i)=>{let clues=Object.fromEntries(range(16).filter(j=>(j+i)%3!==0).map(j=>{let options=range(4).filter(d=>ray(j,d,4,4).length),d=options[(j*3+i)%options.length],v=count(goal,ray(j,d,4,4));return [j,{d,v:goal[j]?v+1:v}]}));return {w:4,h:4,goal,clues,name:'Signpost '+(i+1)}})
const yajRule=(s,l)=>noOrth(s,l.w,l.h)&&connected(range(l.w*l.h).filter(i=>!s[i]),i=>orth(i,l.w,l.h))&&Object.keys(l.clues).every(i=>s[i]||count(s,ray(+i,l.clues[i].d,l.w,l.h))===l.clues[i].v)
export const yajisan=binary(make('honest-signposts','Honest Signposts','Shade unreliable signposts to leave truthful rays.','An unshaded signpost tells how many shaded cells lie in its arrow direction all the way to the edge. Shaded signposts may lie. No dark squares share a side, and all clear cells stay side-connected.',6),yajLevels,yajRule,(s,l)=>tiles(s,l,Object.fromEntries(Object.entries(l.clues).map(([i,{d,v}])=>[i,arrows[d]+v]))))
const choconaGoals=['1100110000000011','0000110011000011','0011001111001100','1110111000000011'].map(s=>[...s].map(Number))
const choconaLevels=choconaGoals.map((goal,i)=>{let regions=rotate([0,0,1,1,0,2,2,1,3,2,2,4,3,3,4,4],4,i);return {w:4,h:4,goal,regions,counts:groups(regions).map(g=>count(goal,g)),name:'Chocolate box '+(i+1)}})
const choconaRule=(s,l)=>groups(l.regions).every((g,i)=>count(s,g)===l.counts[i])&&components(range(16).filter(i=>s[i]),i=>orth(i,4,4)).every(g=>isRect(g,4))
export const chocona=binary(make('chocolate-room-box','Chocolate Room Box','Fit rectangular chocolates around room totals.','Shade squares so each colored room contains the given total. Every side-connected dark shape must be a full rectangle (a single square or a straight bar is allowed). Rectangles can cross colored room boundaries.',0),choconaLevels,choconaRule,(s,l)=>tiles(s,l,islandLabels(l),l.regions))
// Slash loops: each selected diagonal is an edge between lattice vertices.
function slashEdges(s,w){return s.flatMap((v,i)=>{if(!v)return[];let r=Math.floor(i/w),c=i%w,a=r*(w+1)+c;return [v===1?[a,a+w+2]:[a+1,a+w+1]]})}
function acyclic(es,n){let p=range(n),find=i=>p[i]===i?i:p[i]=find(p[i]);for(let[a,b]of es){let x=find(a),y=find(b);if(x===y)return false;p[x]=y}return true}
const degrees=(s,w)=>{let a=Array((w+1)**2).fill(0);for(let [x,y] of slashEdges(s,w)){a[x]++;a[y]++}return a}
const slashGoals=range(4).map(seed=>{let a=Array(16).fill(0);for(let i=0;i<16;i++){let first=(i*7+seed*3+Math.floor(i/4))%3===0?1:2;a[i]=first;if(!acyclic(slashEdges(a,4),25))a[i]=3-first;if(!acyclic(slashEdges(a,4),25))throw Error('construct slash')}return a})
const slashLevels=slashGoals.map((goal,i)=>({w:4,h:4,goal,clues:degrees(goal,4),name:'Slant '+(i+1)}))
export const slash=define({...make('slant-constellations','Slant Constellations','Draw diagonals without closing any loop.','Tap each square to cycle backslash, slash, empty. A small number at each grid vertex counts lines touching it. Match every number, fill all squares, and never form a closed loop of connected diagonals.',1),theme:theme(1),levels:slashLevels,init:l=>Array(l.w*l.h).fill(0),apply(s,a){if(!Number.isInteger(a)||a<0||a>=s.length)return;s[a]=(s[a]+1)%3;return s},win:(s,l)=>s.every(Boolean)&&same(degrees(s,l.w),l.clues)&&acyclic(slashEdges(s,l.w),(l.w+1)**2),solution:l=>l.goal.flatMap((v,i)=>Array(v).fill(i)),status:(s,l)=>degrees(s,l.w).filter((x,i)=>x===l.clues[i]).length+' / '+l.clues.length+' vertex clues match',draw:(s,l)=>'<div class="slant-wrap">'+grid(l.w,l.h,s.map((v,i)=>button(i,v===1?'╲':v===2?'╱':'·',v?'filled':'','Slash tile '+(i+1)+' '+v)),'slash-grid')+l.clues.map((v,i)=>'<span class="vertex" style="--x:'+((i%(l.w+1))*100/l.w)+'%;--y:'+(Math.floor(i/(l.w+1))*100/l.w)+'%">'+v+'</span>').join('')+'</div>'})
// Four exact-cover ray constructions; later plazas mix asymmetric row and column rays.
const windDesigns=[
 [[0,5,10,15],[[0,1,[4,8,12]],[5,1,[9,13]],[5,3,[1]],[10,1,[14]],[10,3,[6,2]],[15,3,[11,7,3]]]],
 [[0,1,2,7],[[0,1,[4,8,12]],[1,1,[5,9,13]],[2,0,[3]],[2,1,[6,10,14]],[7,1,[11,15]]]],
 [[0,1,2,15],[[0,1,[4,8]],[1,1,[5,9]],[2,0,[3]],[2,1,[6,10]],[15,2,[14,13,12]],[15,3,[11,7]]]],
 [[0,1,3,10],[[0,1,[4,8,12]],[1,0,[2]],[1,1,[5,9,13]],[3,1,[7,11,15]],[10,1,[14]],[10,3,[6]]]]
]
const windLevels=windDesigns.map(([centers,design],i)=>{let goal=design.map(([c,d,cells])=>({c,d,cells}));return {w:4,h:4,centers,goal,clues:Object.fromEntries(centers.map(x=>[x,goal.filter(r=>r.c===x).reduce((n,r)=>n+r.cells.length,0)])),name:'Wind plaza '+(i+1)}})
export const winds=define({...make('four-wind-plazas','Four Wind Plazas','Extend four straight rays from each plaza.','Tap a numbered plaza then tap the farthest square of a straight ray from it. Rays cannot cross or pass another plaza. Tap an occupied square to remove that ray. Cover every blank tile, giving every plaza exactly its printed number of cells.',2),theme:theme(2),levels:windLevels,init:l=>({selected:null,rays:[]}),apply(s,a,l){if(!Number.isInteger(a)||a<0||a>=16)return;if(l.centers.includes(a)){s.selected=a;return s}let old=s.rays.findIndex(r=>r.cells.includes(a));if(old>=0){s.rays.splice(old,1);s.selected=null;return s}if(s.selected===null)return;let c=s.selected,d=range(4).find(d=>ray(c,d,4,4).includes(a));if(d===undefined)return;let path=ray(c,d,4,4),cells=path.slice(0,path.indexOf(a)+1);if(cells.some(i=>l.centers.includes(i)||s.rays.some(r=>r.cells.includes(i))))return;if(s.rays.some(r=>r.c===c&&r.d===d))return;if(s.rays.filter(r=>r.c===c).reduce((n,r)=>n+r.cells.length,0)+cells.length>l.clues[c])return;s.rays.push({c,d,cells});s.selected=null;return s},win:(s,l)=>s.rays.flatMap(r=>r.cells).length===16-l.centers.length&&l.centers.every(c=>s.rays.filter(r=>r.c===c).reduce((n,r)=>n+r.cells.length,0)===l.clues[c]),solution:l=>l.goal.flatMap(r=>[r.c,r.cells.at(-1)]),status:(s,l)=>s.selected===null?s.rays.flatMap(r=>r.cells).length+' / '+(16-l.centers.length)+' rays covered':'Choose a straight endpoint.',draw:(s,l)=>grid(4,4,range(16).map(i=>{let c=l.centers.includes(i)?i:s.rays.find(r=>r.cells.includes(i))?.c;return c===undefined?button(i,'·','','Square '+(i+1)):colored(button(i,l.clues[i]??'➝',s.selected===i?'active':'filled',l.centers.includes(i)?'Plaza '+l.clues[i]:'Ray square '+(i+1)),l.centers.indexOf(c))}),'full rect')})
const allModels=[kropki,xv,renban,kakurasu,cave,aqua,regionIsland,magnets,lits,fillomino,clouds,nuribou,context,yajisan,chocona,slash,winds]
// Reject corrupt saved states rather than making the game unusable on reload.
export const models=allModels.map(m=>({...m,challengeCount:challengeBank[m.id].length,challenge(i){
 const seed=challengeBank[m.id][i];if(!Number.isInteger(i)||seed===undefined)return null;
 const l=generateChallenge(m.id,seed);if(!l)throw Error('Challenge bank mismatch');
 return {...l,name:'Challenge '+(i+1)};
},validate(s,l){
 if(m===winds){
  if(!s||!(s.selected===null||l.centers.includes(s.selected))||!Array.isArray(s.rays))return false;
  let used=new Set(),seen=new Set();
  for(const r of s.rays){if(!r||!l.centers.includes(r.c)||!Number.isInteger(r.d)||r.d<0||r.d>3||!Array.isArray(r.cells)||!r.cells.length||seen.has(r.c+':'+r.d)||!same(r.cells,ray(r.c,r.d,4,4).slice(0,r.cells.length)))return false;
   seen.add(r.c+':'+r.d);for(let i of r.cells){if(l.centers.includes(i)||used.has(i))return false;used.add(i)}
  }
  return l.centers.every(c=>s.rays.filter(r=>r.c===c).reduce((n,r)=>n+r.cells.length,0)<=l.clues[c])
 }
 let min=m===magnets?-1:0,max=[kropki,xv,renban].includes(m)?4:m===fillomino?5:m===slash?2:1;
 if(!Array.isArray(s)||s.length!==l.w*l.h||!s.every(v=>Number.isInteger(v)&&v>=min&&v<=max))return false;
 if(m===magnets)return l.pairs.every(([a,b])=>s[a]===-s[b]);
 if(l.fixed)return l.fixed.every(i=>s[i]===l.goal[i]);
 return true;
}}))
