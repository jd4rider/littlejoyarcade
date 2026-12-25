import {btn as b,row,grid,label,note,meter,clamp,range,clear,fail,block,cue,esc} from './kit.mjs'
const games=[],add=(id,name,icon,a,bg,intro,rules,create,render,step,route,art)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route,art}),dup=x=>structuredClone(x),sum=x=>x.reduce((a,b)=>a+b,0),idx=a=>+a.split(':')[1],adj=(i,w,h)=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<w*(h-1)?i+w:-1].filter(x=>x!==-1)
const board=(w,x)=>'<div class="board" style="--n:'+w+'">'+x.join('')+'</div>'
function path(s,step,actions,max=24){let seen=new Set();function f(s,p){if(s.won)return p;if(s.done||p.length>=max)return null;let k=JSON.stringify({...s,msg:undefined})+'|'+p.length;if(seen.has(k))return null;seen.add(k);for(let a of actions(s)){let t=dup(s),r=step(t,a);if(r==='blocked'&&!t.done)continue;let q=f(t,[...p,a]);if(q)return q}return null}let p=f(s,[]);if(!p)throw Error('No solution');return p}
const solve=(i,l,acts,max)=>path(games[i].create(l),games[i].step,acts,max)
function bfs(s,step,actions,limit=20){let q=[[s,[]]],seen=new Set();for(let i=0;i<q.length;i++){let [s,p]=q[i];if(s.won)return p;if(s.done||p.length>=limit)continue;let k=JSON.stringify({...s,msg:undefined});if(seen.has(k))continue;seen.add(k);for(let a of actions(s)){let t=dup(s),r=step(t,a);if(r!=='blocked'||t.done)q.push([t,[...p,a]])}}throw Error('No BFS solution')}
// Furnishing with walkability: place two-cell pieces, preserving a connected
// free path from door to window. Rotation changes each piece's footprint.
const layouts=[{door:0,win:10,blocked:[6],pieces:['🛋️','🛏️','📚']},{door:3,win:9,blocked:[5],pieces:['🛋️','🛏️','📚']},{door:4,win:7,blocked:[1],pieces:['🛋️','🛏️','📚']}]
function occupied(s){return [...s.blocked,...s.placed.flat()]}
function footprint(s,p){let q=s.rot?p+4:p+1;return q<12&&(s.rot||p%4<3)?[p,q]:[]}
const fit=(s,p)=>footprint(s,p).length===2&&footprint(s,p).every(x=>!occupied(s).includes(x)&&![s.door,s.win].includes(x))
function walkable(s){let seen=new Set([s.door]),q=[s.door],occ=occupied(s);for(let i of q)for(let j of adj(i,4,3))if(!occ.includes(j)&&!seen.has(j)){seen.add(j);q.push(j)}return seen.has(s.win)}
add('chestnut-cottage-floorplan','Chestnut Cottage Floorplan','🛋️','#e4c69a','#645e52','Furnish a tiny cottage while keeping a walking route.',
 'Place the sofa, bed and bookcase in order; each occupies a two-square footprint. Rotate to horizontal or vertical, then choose an empty anchor. The marked door and window must remain connected through empty edge-neighbor squares. Undo the last piece if needed.',
 l=>({...dup(layouts[l]),placed:[],rot:0}),
 s=>board(4,range(12).map(i=>{let k=s.placed.findIndex(x=>x.includes(i));return b('place:'+i,i===s.door?'🚪':i===s.win?'🪟':s.blocked.includes(i)?'×':k>=0?s.pieces[k]:'·',s.placed.length===3||!fit(s,i))}))+row(label('Next',s.pieces[s.placed.length]??'Complete'),b('rotate',s.rot?'↕ Vertical':'↔ Horizontal',s.placed.length===3))+row(b('undo','Undo',!s.placed.length),b('check','Open cottage'))+note('Door → window route must stay open.'),
 (s,a)=>{if(a==='check')return s.placed.length===3&&walkable(s)?clear(s,'A cozy, walkable cottage!'):block(s,'Finish furnishing and keep a clear path.');if(a==='rotate'){s.rot=1-s.rot;return cue(s,'Piece rotated.','select')}if(a==='undo'){s.placed.pop();return cue(s,'Piece removed.','select')}let i=idx(a);if(s.placed.length===3||!fit(s,i))return block(s,'Piece will not fit.');s.placed.push(footprint(s,i));return cue(s,'Furniture placed.')},
 l=>solve(0,l,s=>s.placed.length===3?['check']:[...range(12).flatMap(i=>fit(s,i)?['place:'+i]:[]),'rotate'],8),s=>[['🛋️',s.placed.length/3,'Furniture'],['🚪',walkable(s)?1:0,'Walkability']])
// A small colony's production and consumption operate simultaneously each day.
// Building investments change renewable daily production and future population.
const colony=[{wood:4,food:3,farm:1,mill:1,homes:2,pop:2,target:4,days:5},{wood:3,food:4,farm:1,mill:1,homes:3,pop:2,target:5,days:6},{wood:5,food:2,farm:1,mill:1,homes:2,pop:2,target:5,days:6}]
const buildCost={farm:2,mill:2,home:3,wait:0}
add('clover-colony-commons','Clover Colony Commons','🏘️','#c1d89f','#4c6b50','Grow a tiny woodland neighborhood across a week.',
 'Build one farm, sawmill or home each day, or save wood. Farms produce two food per day, sawmills two wood, and each home provides two additional beds. Residents eat one food per day. If a bed and at least two food remain, one newcomer arrives, using two food. Reach the target population without running out of food.',
 l=>({...colony[l],day:0}),
 s=>grid(3,label('Residents',s.pop+'/'+s.target),label('Wood',s.wood),label('Food',s.food))+grid(3,label('Farms',s.farm),label('Mills',s.mill),label('Beds',s.homes))+grid(2,...['farm','mill','home','wait'].map(a=>b(a,({farm:'🌱 Farm −2',mill:'🪵 Mill −2',home:'🏠 Beds +2 −3',wait:'Rest / save'})[a],s.wood<buildCost[a])))+note('Day '+s.day+'/'+s.days+' · collect, feed, then grow.'),
 (s,a)=>{if(s.wood<buildCost[a])return block(s,'Not enough wood.');s.wood-=buildCost[a];if(a==='farm')s.farm++;if(a==='mill')s.mill++;if(a==='home')s.homes+=2;s.wood+=2*s.mill;s.food+=2*s.farm-s.pop;s.day++;if(s.food<0)return fail(s,'Food ran short.');if(s.homes>s.pop&&s.food>=2){s.food-=2;s.pop++}if(s.day===s.days)return s.pop>=s.target?clear(s,'The neighborhood is thriving!'):fail(s,'The colony did not reach its target.');return cue(s,'A new colony day.')},
 l=>solve(1,l,s=>['farm','mill','home','wait'].filter(a=>s.wood>=buildCost[a]),8),s=>[['🏘️',s.pop/s.target,'Residents'],['🌾',s.food/10,'Food']]
)
// Rearrange tops of three stacks to access a required dispatch sequence.
// Holding one selected stack is free; moving takes one shift action.
const depots=[{stacks:[['A','B','C'],['D','E'],['F']],order:['A','D','F','C','B','E'],limit:12},{stacks:[['B','F'],['A','E','C'],['D']],order:['A','B','D','E','F','C'],limit:13},{stacks:[['C','A'],['F','B','D'],['E']],order:['F','C','E','A','D','B'],limit:13}]
const canMove=(s,i)=>s.sel>=0&&i!==s.sel&&s.stacks[s.sel].length&&s.stacks[i].length<4
add('maple-crate-depot','Maple Crate Depot','📦','#e6bd8b','#795c49','Retrieve six parcels in the requested order from stacked crates.',
 'Only the top crate of a stack can move. Choose a nonempty stack, then another stack to transfer its top (capacity four). Dispatch the selected top only if it matches the next outgoing parcel. Complete within the shift action limit; selecting a stack is free.',
 l=>({...dup(depots[l]),sel:-1,next:0,turn:0}),
 s=>'<div class="crate-yard">'+s.stacks.map((p,i)=>'<button data-act="sel:'+i+'" '+(!p.length?'disabled':'')+' class="crate-stack '+(s.sel===i?'chosen':'')+'" aria-label="Stack '+(i+1)+', bottom to top '+esc(p.join(' '))+'"><small>Stack '+(i+1)+'</small><span class="crates">'+(p.length?p.map(c=>'<i class="crate crate-'+c+'">'+c+'</i>').join(''):'<i class="crate-empty">Empty</i>')+'</span></button>').join('')+'</div>'+grid(3,...range(3).map(i=>b('move:'+i,'Move → '+(i+1),!canMove(s,i))))+row(label('Out next',s.order[s.next]??'Done'),label('Queue',s.order.slice(s.next+1).join(' ')||'—'))+row(label('Shift',s.turn+'/'+s.limit),b('dispatch','Dispatch',s.sel<0||s.stacks[s.sel].at(-1)!==s.order[s.next]))+note('Stack display: bottom → top.'),
 (s,a)=>{if(a.startsWith('sel:')){let i=idx(a);if(!s.stacks[i].length)return block(s,'Empty stack.');s.sel=i;return cue(s,'Stack selected.','select')}if(a==='dispatch'){if(s.sel<0||s.stacks[s.sel].at(-1)!==s.order[s.next])return block(s,'Wrong outgoing crate.');s.stacks[s.sel].pop();s.next++;if(!s.stacks[s.sel].length)s.sel=-1;}else{let i=idx(a);if(!canMove(s,i))return block(s,'Cannot transfer here.');s.stacks[i].push(s.stacks[s.sel].pop());s.sel=i;}s.turn++;if(s.next===s.order.length)return clear(s,'All six parcels dispatched!');if(s.turn>=s.limit)return fail(s,'Shift ended before dispatch.');return cue(s,'Crate handled.')},
 l=>[["sel:0","move:2","sel:0","move:2","sel:0","dispatch","sel:1","move:0","sel:1","dispatch","sel:2","move:0","sel:2","move:0","sel:2","dispatch","sel:0","dispatch","sel:0","dispatch","sel:0","dispatch"],["sel:0","move:2","sel:0","move:2","sel:1","move:0","sel:1","move:0","sel:1","dispatch","sel:2","dispatch","sel:2","move:1","sel:2","dispatch","sel:0","dispatch","sel:1","dispatch","sel:0","dispatch"],["sel:1","move:0","sel:1","move:0","sel:1","dispatch","sel:0","move:1","sel:0","move:1","sel:0","move:1","sel:0","dispatch","sel:2","dispatch","sel:1","dispatch","sel:1","dispatch","sel:1","dispatch"]][l],s=>[['📦',s.next/6,'Dispatched'],['🕑',s.turn/s.limit,'Shift']])
// Two destinations share several limited link capacities. Select each parcel's
// route; a path consumes one unit on all traversed links. One wrong allocation
// can strand later parcels even if the individual route is available now.
const freightLinks=['AC','AD','BC','BD','CE','CF','DE','DF'],routes=[[[0,4],[1,6],[0,5,7,6]],[[2,5],[3,7],[2,4,6,7]],[[0,5],[1,7]],[[2,4],[3,6]]]
const freightLevels=[{cap:[2,2,2,2,2,2,1,2],order:[0,1,2,3,0,1]},{cap:[2,2,1,2,2,2,2,2],order:[2,3,0,1,2,3]},{cap:[2,1,1,2,1,2,2,1],order:[3,2,1,0,3,2]}]
const goods=['A → E','B → F','A → F','B → E'],routeName=p=>p.map(i=>freightLinks[i]).join(' · '),freightOK=(s,i)=>s.order[s.next]!==undefined&&routes[s.order[s.next]][i]?.every(j=>s.cap[j]>0)
add('fernfield-freight-network','Fernfield Freight Network','🚚','#b8d3a7','#4b675b','Route six deliveries through shared limited-capacity paths.',
 'Each shipment has an origin and destination (A/B to E/F). Choose one displayed path. Every used link loses one capacity unit, and zero-capacity links become unavailable. Route all deliveries in order; later shipments may need a scarce link.',
 l=>({...dup(freightLevels[l]),next:0}),
 s=>grid(4,...s.cap.map((n,i)=>label(freightLinks[i],n)))+row(label('Parcel '+Math.min(s.next+1,s.order.length)+'/'+s.order.length,goods[s.order[s.next]]??'Done'),label('Coming',s.order.slice(s.next+1).map(i=>goods[i]).join(' · ')||'—'))+row(...(routes[s.order[s.next]]||[]).map((p,i)=>b('route:'+i,routeName(p),!freightOK(s,i))))+note('Every link on chosen route spends one capacity.'),
 (s,a)=>{let i=idx(a);if(!freightOK(s,i))return block(s,'Path capacity exhausted.');for(let j of routes[s.order[s.next]][i])s.cap[j]--;s.next++;if(s.next===s.order.length)return clear(s,'Every freight parcel delivered!');if(!routes[s.order[s.next]].some((_,i)=>freightOK(s,i)))return fail(s,'A later delivery has no open path.');return cue(s,'Link capacity reserved.')},
 l=>solve(3,l,s=>routes[s.order[s.next]].flatMap((_,i)=>freightOK(s,i)?['route:'+i]:[]),8),s=>[['🚚',s.next/s.order.length,'Deliveries'],['🛤️',sum(s.cap)/14,'Capacity']])
// A resource conversion workshop: reusable mold does not get consumed; two
// recipes generate useful offcuts enabling a secondary assembly.
const recipeNames=['🪵 Wood','🧵 Fiber','🔩 Parts','🧩 Offcut','🎁 Parcel']
const recipes=[{n:'Cut parts',from:[2,0,0,0,0],to:[0,0,2,1,0]},{n:'Weave fiber',from:[0,2,0,0,0],to:[0,0,1,1,0]},{n:'Recycle offcut',from:[0,0,0,2,0],to:[1,1,0,0,0]},{n:'Assemble parcel',from:[0,1,2,0,0],to:[0,0,0,0,1]}]
const processSets=[{stock:[4,5,0,0,0],goal:3,limit:9},{stock:[3,5,0,1,0],goal:3,limit:9},{stock:[5,3,1,0,0],goal:3,limit:9}]
const processOK=(s,i)=>recipes[i].from.every((n,j)=>s.stock[j]>=n)
add('pecan-recipe-reactor','Pecan Recipe Reactor','🧩','#e9bb8e','#6e5b48','Reuse workshop offcuts to complete three crafted parcels.',
 'The fictional workshop has four recipes shown with inputs and outputs. Cut and weave produce parts plus offcuts; recycle two offcuts into wood and fiber; assembly consumes two parts and one fiber per parcel. The mold is reusable. Make three parcels before the action limit.',
 l=>({...dup(processSets[l]),turn:0}),
 s=>grid(5,...s.stock.map((n,i)=>label(recipeNames[i].split(' ')[0],n)))+grid(2,...recipes.map((r,i)=>b('make:'+i,({0:'Cut 2🪵→2🔩+🧩',1:'Weave 2🧵→🔩+🧩',2:'Recycle 2🧩→🪵+🧵',3:'Pack 2🔩+🧵→🎁'})[i],!processOK(s,i))))+row(label('Parcels',s.stock[4]+'/'+s.goal),label('Actions',s.turn+'/'+s.limit))+note('Offcuts can be reused.'),
 (s,a)=>{let i=idx(a),r=recipes[i];if(!processOK(s,i))return block(s,'Missing inputs.');s.stock=s.stock.map((n,j)=>n-r.from[j]+r.to[j]);s.turn++;if(s.stock[4]===s.goal)return clear(s,'Three crafted parcels ready!');if(s.turn>=s.limit)return fail(s,'Workshop shift ended.');return cue(s,'Recipe completed.')},
 l=>solve(4,l,s=>range(4).flatMap(i=>processOK(s,i)?['make:'+i]:[]),11),s=>[['🧩',s.stock[3]/4,'Offcuts'],['🎁',s.stock[4]/s.goal,'Parcels']])
// Copy pages while balancing fatigue, errors and remaining time.
const manuscripts=[{pages:5,limit:7,maxErr:0},{pages:6,limit:9,maxErr:0},{pages:7,limit:10,maxErr:1}]
add('owl-scriptorium','Owl Scriptorium','🦉','#d5c8a9','#57576d','Copy a manuscript neatly before the library closes.',
 'Writing makes one page and raises fatigue one. Writing at fatigue two or more also creates one error. Rest resets fatigue, proofreading removes one error. Each action costs an hour. Finish the required pages within the hour limit and the shown error allowance.',
 l=>({...manuscripts[l],written:0,fatigue:0,errors:0,time:0}),
 s=>grid(3,label('Pages',s.written+'/'+s.pages),label('Errors',s.errors+' ≤'+s.maxErr),label('Hour',s.time+'/'+s.limit))+meter('Fatigue',Math.min(4,s.fatigue),4)+grid(3,b('write','Write page',s.written===s.pages),b('rest','Rest'),b('proof','Proofread',!s.errors))+note('Writing tired (fatigue ≥2) makes an error.'),
 (s,a)=>{if(a==='write'){if(s.written===s.pages)return block(s,'No blank pages.');if(s.fatigue>=2)s.errors++;s.fatigue++;s.written++}else if(a==='rest')s.fatigue=0;else{if(!s.errors)return block(s,'No errors.');s.errors--}s.time++;if(s.written===s.pages&&s.errors<=s.maxErr)return clear(s,'The manuscript is beautifully copied!');if(s.time>=s.limit)return fail(s,'The library closed.');return cue(s,'A scribing hour.')},
 l=>solve(5,l,s=>['write','rest',...(s.errors?['proof']:[])],12),s=>[['📖',s.written/s.pages,'Pages'],['🦉',1-Math.min(s.errors,4)/4,'Accuracy']])
// Abstract spread containment on a tiny board, not firefighting advice.
// A wind front spreads orthogonally through open cells each turn; two breaks
// can contain it while protecting groves. The entire forecast is visible.
const fronts=[{fire:[0],groves:[3,7,11],stock:3,wind:[1,1,4]},{fire:[8],groves:[0,1,2],stock:3,wind:[-4,1,-4]},{fire:[1],groves:[8,9,11],stock:3,wind:[4,1,4]}]
const dirOK=(i,d)=>d===1?i%4<3:d===-1?i%4>0:d===4?i<8:i>=4
function spread(s){let d=s.wind[s.turn],next=new Set(s.fire);for(let i of s.fire){for(let x of [d,d===4||d===-4?1:4])if(dirOK(i,x)&&!s.breaks.includes(i+x))next.add(i+x)}return [...next].sort((a,b)=>a-b)}
add('mossfire-grove','Mossfire Grove','🌲','#d5d8a4','#52654f','Contain an abstract glowing front while protecting three groves.',
 'This is a fictional board simulation, not real wildfire guidance. The glowing front spreads one square in the forecast direction and one perpendicular direction (east for north/south wind, south for east/west wind). Place up to three marked barriers on empty cells before any turn. Protect all three groves through three turns.',
 l=>({...dup(fronts[l]),breaks:[],turn:0}),
 s=>board(4,range(12).map(i=>b('break:'+i,s.fire.includes(i)?'🔥':s.groves.includes(i)?'🌲':s.breaks.includes(i)?'🧱':'·',s.fire.includes(i)||s.groves.includes(i)||s.breaks.includes(i)||s.breaks.length>=s.stock)))+row(label('Wind forecast',s.wind.slice(s.turn).map(d=>({1:'→',[-1]:'←',4:'↓',[-4]:'↑'})[d]).join(' ')||'Done'),label('Barriers',s.breaks.length+'/'+s.stock))+row(b('advance','Advance wind'))+note('Front also spreads east/south perpendicular.'),
 (s,a)=>{if(a==='advance'){s.fire=spread(s);s.turn++;if(s.groves.some(x=>s.fire.includes(x)))return fail(s,'A grove was reached.');if(s.turn===3)return clear(s,'All groves protected!');return cue(s,'Wind advanced.')}let i=idx(a);if(s.breaks.length>=s.stock||s.fire.includes(i)||s.groves.includes(i)||s.breaks.includes(i))return block(s,'Barrier unavailable.');s.breaks.push(i);return cue(s,'Barrier placed.')},
 l=>solve(6,l,s=>['advance',...range(12).flatMap(i=>s.breaks.length<s.stock&&!s.fire.includes(i)&&!s.groves.includes(i)&&!s.breaks.includes(i)?['break:'+i]:[])],7),s=>[['🌲',s.groves.filter(x=>!s.fire.includes(x)).length/3,'Protected'],['🧱',s.breaks.length/s.stock,'Barriers']])
// Forestry age cohort simulation. Harvesting mature trees opens space; new
// seedlings require permits and mature after two yearly transitions.
const forests=[{ages:[1,2,3],space:8,permits:5,goal:5,remain:3},{ages:[2,1,3],space:8,permits:5,goal:5,remain:4},{ages:[0,3,3],space:8,permits:5,goal:5,remain:3}]
add('pineforest-agekeeper','Pineforest Agekeeper','🌲','#bcd49b','#506854','Harvest sustainably while growing replacement trees.',
 'Abstract forest stewardship. Each year harvest up to two mature trees, plant up to two seedlings using permits and available space, then advance. Existing young trees become mature; saplings become young. Reach the timber quota and finish four years with the mature-tree reserve intact.',
 l=>({...dup(forests[l]),year:0,cut:0,h:0,p:0}),
 s=>grid(3,label('Saplings',s.ages[0]),label('Young',s.ages[1]),label('Mature',s.ages[2]))+grid(3,label('Harvest',s.cut+'/'+s.goal),label('Permits',s.permits),label('Year',s.year+'/4'))+grid(3,b('cut','Harvest +1',s.h>=2||s.ages[2]===0),b('plant','Plant +1',s.p>=2||!s.permits||sum(s.ages)>=s.space),b('year','Next year'))+note('Final mature reserve ≥'+s.remain),
 (s,a)=>{if(a==='cut'){if(s.h>=2||!s.ages[2])return block(s,'Harvest unavailable.');s.h++;s.ages[2]--;s.cut++;return cue(s,'Mature tree harvested.')}if(a==='plant'){if(s.p>=2||!s.permits||sum(s.ages)>=s.space)return block(s,'No space or permit.');s.p++;s.permits--;s.ages[0]++;return cue(s,'Seedling planted.')}s.ages=[0,s.ages[0],s.ages[1]+s.ages[2]];s.year++;s.h=s.p=0;if(s.year===4)return s.cut>=s.goal&&s.ages[2]>=s.remain?clear(s,'A healthy forest and sustainable harvest!'):fail(s,'Harvest or reserve goal missed.');return cue(s,'A year of growth.')},
 l=>solve(7,l,s=>[...(s.h<2&&s.ages[2]?['cut']:[]),...(s.p<2&&s.permits&&sum(s.ages)<s.space?['plant']:[]),'year'],18),s=>[['🌲',s.ages[2]/s.space,'Mature'],['🪵',s.cut/s.goal,'Harvest']])

// Sequence-dependent setup costs: switching oven mode adds one hour before
// a batch, so the scheduler must trade deadline urgency against grouping.
const batches=[
 [['🍞 Loaf',0,2,4],['🥐 Roll',0,1,6],['🧁 Cake',1,2,7],['🍪 Cookie',1,1,8]],
 [['🍞 Loaf',0,2,7],['🥐 Roll',0,1,4],['🧁 Cake',1,2,4],['🍪 Cookie',1,1,9]],
 [['🍞 Loaf',0,1,3],['🥐 Roll',0,2,7],['🧁 Cake',1,1,4],['🍪 Cookie',1,2,9]]
]
const batchTime=(s,i)=>s.jobs[i][2]+(s.mode!==s.jobs[i][1]?1:0)
const batchOK=(s,i)=>!s.finished.includes(i)&&s.hour+batchTime(s,i)<=s.jobs[i][3]
add('saffron-setup-kitchen','Saffron Setup Kitchen','🥐','#f0ce9f','#7a5f45','Sequence kitchen batches to avoid costly oven changeovers.',
 'Abstract kitchen scheduling. Every batch has required oven mode A/B, processing hours and finish deadline. Switching modes costs one extra hour; same-mode batches avoid setup. The oven starts in mode A. Finish every batch before its deadline.',
 l=>({jobs:batches[l],finished:[],mode:0,hour:0}),
 s=>grid(2,...s.jobs.map(([n,m,t,d],i)=>b('batch:'+i,n+' '+(s.finished.includes(i)?'✓':(m?'B':'A')+' '+t+'h · due '+d),!batchOK(s,i))))+row(label('Mode',s.mode?'B':'A'),label('Hour',s.hour),label('Done',s.finished.length+'/4'))+note('Mode change: +1h. Each button runs whole batch.'),
 (s,a)=>{let i=idx(a);if(!batchOK(s,i))return block(s,'Cannot finish that batch in time.');s.hour+=batchTime(s,i);s.mode=s.jobs[i][1];s.finished.push(i);if(s.finished.length===4)return clear(s,'All kitchen batches finished on time!');if(s.jobs.some((_,j)=>!s.finished.includes(j)&&!batchOK(s,j)))return fail(s,'A remaining batch cannot meet its deadline.');return cue(s,'Batch complete.')},
 l=>solve(8,l,s=>range(4).flatMap(i=>batchOK(s,i)?['batch:'+i]:[]),6),s=>[['🥐',s.finished.length/4,'Batches'],['🕑',s.hour/9,'Time']])
// Cooperative work allocation: three jobs have nonlinear, diminishing returns.
// Four available workers can be redistributed every day using forecast bonuses.
const commons=[
 {goal:[5,5,4],weather:[[1,0,0],[0,1,0],[0,0,1]]},
 {goal:[6,5,3],weather:[[0,0,1],[1,0,0],[0,1,0]]},
 {goal:[4,6,5],weather:[[0,1,0],[0,0,1],[1,0,0]]}
]
const yieldTable=[0,2,3,3,4],station=['🌾 Field','🪵 Wood','🧵 Loom']
const allocationYield=s=>s.work.map((n,i)=>yieldTable[n]+(n?s.weather[s.day][i]:0))
add('bramble-worker-commons','Bramble Worker Commons','🤝','#cdcfa2','#656d53','Allocate four workers across three projects each day.',
 'Four helpers can be assigned to a field, woodpile and loom. One worker makes two units, two make three, three still three, four make four. A weather bonus adds one unit to a staffed station. Allocate all workers for three days and meet every project goal.',
 l=>({...dup(commons[l]),work:[0,0,0],stock:[0,0,0],day:0}),
 s=>grid(3,...station.map((n,i)=>label(n,s.stock[i]+'/'+s.goal[i])))+grid(3,...s.work.map((n,i)=>b('plus:'+i,station[i].split(' ')[0]+' '+n+' · +'+(s.weather[s.day]?.[i]??0),sum(s.work)>=4)))+grid(3,...s.work.map((n,i)=>b('minus:'+i,'− '+station[i].split(' ')[0],!n)))+row(label('Workers left',4-sum(s.work)),b('day','Work day',sum(s.work)!==4))+note('Day '+Math.min(s.day+1,3)+'/3 · next yields '+(s.day<3?allocationYield(s).join(' / '):'Done')),
 (s,a)=>{if(a==='day'){if(sum(s.work)!==4)return block(s,'Allocate all four workers.');let y=allocationYield(s);s.stock=s.stock.map((n,i)=>n+y[i]);s.day++;s.work.fill(0);if(s.day===3)return s.goal.every((n,i)=>s.stock[i]>=n)?clear(s,'Every project target reached!'):fail(s,'One project needs more work.');return cue(s,'A productive day.')}let i=idx(a);if(a.startsWith('plus:')){if(sum(s.work)>=4)return block(s,'No extra workers.');s.work[i]++}else{if(!s.work[i])return block(s,'No worker there.');s.work[i]--}return cue(s,'Worker allocation adjusted.','select')},
 l=>{let init=games[9].create(l);function f(s,p){if(s.won)return p;if(s.done)return null;for(let a=0;a<=4;a++)for(let b0=0;b0<=4-a;b0++){let c=4-a-b0,t=dup(s),acts=[...Array(a).fill('plus:0'),...Array(b0).fill('plus:1'),...Array(c).fill('plus:2'),'day'];for(let x of acts)games[9].step(t,x);let q=f(t,[...p,...acts]);if(q)return q}return null}let x=f(init,[]);if(!x)throw Error('Allocation impossible');return x},s=>[['🤝',s.day/3,'Days'],['🌾',sum(s.stock)/sum(s.goal),'Production']])
// Participatory project choice: each project gives different nonnegative
// satisfaction to neighborhoods; optimize equitable coverage with a budget.
const projects=['🌳 Park','📚 Library','🎪 Fair','🌉 Path','💡 Lights','🪑 Benches']
const shareLevels=[
 {cost:[3,4,3,2,2,1],benefit:[[2,0,2],[1,3,0],[0,2,2],[1,1,0],[0,1,2],[1,0,1]],budget:8,goal:[3,3,3]},
 {cost:[4,3,2,3,2,1],benefit:[[3,1,0],[0,2,2],[1,0,2],[2,2,0],[0,1,2],[1,0,1]],budget:8,goal:[3,3,3]},
 {cost:[2,4,3,2,3,1],benefit:[[1,1,1],[3,0,1],[0,3,1],[1,2,0],[0,1,3],[1,0,1]],budget:9,goal:[4,3,3]}
]
const benefit=s=>range(3).map(j=>sum(s.chosen.map(i=>s.benefit[i][j]))),budget=s=>sum(s.chosen.map(i=>s.cost[i])),shareOK=s=>budget(s)<=s.budget&&benefit(s).every((x,i)=>x>=s.goal[i])
add('bellflower-fair-share','Bellflower Fair Share','🌷','#e6bedc','#6c5972','Choose public projects that benefit all three neighborhoods.',
 'Each project lists timber cost and benefit to the three neighborhoods in order. Select projects within the shared budget and reach every neighborhood’s benefit target. Toggle projects to revise your plan. These are fictional resource points, not money.',
 l=>({...dup(shareLevels[l]),chosen:[]}),
 s=>grid(2,...projects.map((n,i)=>b('project:'+i,n+' · '+s.cost[i]+'🪵 : '+s.benefit[i].join('/'),false,s.chosen.includes(i))))+grid(3,...benefit(s).map((n,i)=>label('Area '+(i+1),n+'/'+s.goal[i])))+row(label('Timber',budget(s)+'/'+s.budget),b('check','Approve plan'))+note('Benefits listed in Area 1 / 2 / 3 order.'),
 (s,a)=>{if(a==='check')return shareOK(s)?clear(s,'A fair plan for every neighborhood!'):block(s,'Check every benefit and budget.');let i=idx(a);s.chosen=s.chosen.includes(i)?s.chosen.filter(x=>x!==i):[...s.chosen,i];return cue(s,'Project selections changed.','select')},
 l=>{let s=games[10].create(l);for(let n=0;n<64;n++){s.chosen=range(6).filter(i=>n>>i&1);if(shareOK(s))return [...s.chosen.map(i=>'project:'+i),'check']}throw Error('Share plan impossible')},s=>[['🌷',benefit(s).filter((x,i)=>x>=s.goal[i]).length/3,'Areas'],['🪵',budget(s)/s.budget,'Timber']])
// Crop rotation: legumes replenish soil, grain and root crops deplete it.
// Simultaneously choose a crop in each field per season, not a real agronomy
// model. Food quotas and soil reserve make rotation strategic.
const cropNames=['🫘 Beans','🌾 Grain','🥕 Roots'],cropDelta=[2,-1,-2],cropSets=[{soil:[1,2],goal:[2,3,1],reserve:1},{soil:[2,1],goal:[2,2,2],reserve:0},{soil:[1,1],goal:[3,2,1],reserve:1}]
const cropValid=(s,i,c)=>c>=0&&s.soil[i]+cropDelta[c]>=0
add('sage-crop-rotation','Sage Crop Rotation','🌾','#c9dc9d','#5f7150','Grow three crops across two fields without exhausting the soil.',
 'Fictional crop rotation. Beans add two soil units (max four), grain consumes one and roots two. Select one crop per field per season, then harvest both. Each crop yields one unit. Meet the three crop quotas over three seasons and finish with the soil reserve shown in each field.',
 l=>({...dup(cropSets[l]),plan:[-1,-1],stock:[0,0,0],season:0}),
 s=>grid(2,...s.soil.map((n,i)=>label('Field '+(i+1),n+' soil · '+(s.plan[i]>=0?cropNames[s.plan[i]]:'Choose'))))+grid(3,...range(3).map(c=>b('plant:0:'+c,cropNames[c],!cropValid(s,0,c),s.plan[0]===c)))+grid(3,...range(3).map(c=>b('plant:1:'+c,cropNames[c],!cropValid(s,1,c),s.plan[1]===c)))+grid(3,...s.stock.map((n,i)=>label(cropNames[i].split(' ')[0],n+'/'+s.goal[i])))+row(label('Season',s.season+'/3'),b('harvest','Harvest fields',s.plan.some(x=>x<0)))+note('Final soil ≥'+s.reserve+' each field. Beans +2; grain −1; roots −2.'),
 (s,a)=>{if(a==='harvest'){if(s.plan.some((c,i)=>!cropValid(s,i,c)))return block(s,'Choose viable crops.');for(let i=0;i<2;i++){let c=s.plan[i];s.stock[c]++;s.soil[i]=Math.min(4,s.soil[i]+cropDelta[c])}s.plan.fill(-1);s.season++;if(s.season===3)return s.goal.every((n,i)=>s.stock[i]>=n)&&s.soil.every(n=>n>=s.reserve)?clear(s,'All crops and soil targets met!'):fail(s,'Crop or soil target missed.');return cue(s,'Season harvested.')}let [,f,c]=a.split(':').map(Number);if(!cropValid(s,f,c))return block(s,'Soil too depleted.');s.plan[f]=c;return cue(s,'Crop planned.','select')},
 l=>{function f(s,p){if(s.won)return p;if(s.done)return null;for(let a=0;a<3;a++)for(let b0=0;b0<3;b0++)if(cropValid(s,0,a)&&cropValid(s,1,b0)){let t=dup(s),acts=['plant:0:'+a,'plant:1:'+b0,'harvest'];for(let x of acts)games[11].step(t,x);let q=f(t,[...p,...acts]);if(q)return q}return null}let p=f(games[11].create(l),[]);if(!p)throw Error('Rotation impossible');return p},s=>[['🌾',sum(s.stock)/6,'Harvest'],['🌱',sum(s.soil)/8,'Soil']])
// Reverse logistics: peel disassembly layers from three devices. Recover
// materials, with limited salvage bin space and varying tool-change costs.
const dismantle=[
 [['🪵','🔩','🧵'],['🧵','🪵','🔩'],['🔩','🧵','🪵']],
 [['🔩','🔩','🧵'],['🪵','🧵','🔩'],['🧵','🪵','🪵']],
 [['🧵','🔩','🔩'],['🔩','🪵','🧵'],['🪵','🧵','🪵']]
],mat=['🪵','🔩','🧵'],dGoals=[[2,2,1],[2,1,2],[1,2,2]]
add('dove-workshop-returns','Dove Workshop Returns','🕊️','#d6d7eb','#656578','Recover the requested materials from layered retired objects.',
 'Three old objects have removable material layers, shown outermost first. Remove one outer layer at a time, choosing recover or discard. The salvage bin holds exactly five usable pieces, so avoid unnecessary items. Meet the material order within seven removals.',
 l=>({objs:dup(dismantle[l]),goal:dGoals[l],bin:[0,0,0],turn:0,sel:0}),
 s=>grid(3,...s.objs.map((p,i)=>b('sel:'+i,'Object '+(i+1)+' · '+(p.join(' ')||'Empty'),!p.length,s.sel===i)))+grid(3,...mat.map((n,i)=>label(n,s.bin[i]+'/'+s.goal[i])))+row(b('save','Recover outer',!s.objs[s.sel].length||sum(s.bin)>=5),b('discard','Discard outer',!s.objs[s.sel].length))+row(label('Removals',s.turn+'/7'),label('Bin',sum(s.bin)+'/5'))+note('Outer layer shown first; choose object.'),
 (s,a)=>{if(a.startsWith('sel:')){let i=idx(a);if(!s.objs[i].length)return block(s,'Object empty.');s.sel=i;return cue(s,'Object selected.','select')}if(!s.objs[s.sel].length||a==='save'&&sum(s.bin)>=5)return block(s,'No space or material.');let c=s.objs[s.sel].shift();if(a==='save')s.bin[mat.indexOf(c)]++;s.turn++;if(s.goal.every((n,i)=>s.bin[i]===n))return clear(s,'All reusable materials salvaged!');if(s.turn===7||sum(s.bin)===5)return fail(s,'Salvage bin or removal allowance used.');return cue(s,'Outer layer removed.')},
 l=>{let init=games[12].create(l);function f(s,p){if(s.won)return p;if(s.done)return null;for(let i=0;i<3;i++)if(s.objs[i].length)for(let a of ['save','discard']){let t=dup(s),acts=['sel:'+i,a];for(let x of acts)games[12].step(t,x);let q=f(t,[...p,...acts]);if(q)return q}return null}let p=f(init,[]);if(!p)throw Error('Salvage impossible');return p},s=>[['🕊️',sum(s.bin)/5,'Recovered'],['🧩',s.turn/7,'Removals']])
// Charging club: charge devices with different rates and deadlines. One plug
// per slot, output cannot be split; when deadline arrives device must be ready.
const chargeLevels=[
 [[1,3,2,1],[0,3,4,2],[1,3,6,1]],
 [[0,4,3,2],[1,3,5,1],[2,4,6,2]],
 [[2,4,2,1],[0,4,5,2],[0,3,7,1]]
], devices=['🔦 Lamp','📻 Radio','🧭 Tracker']
add('lilac-charging-club','Lilac Charging Club','🔋','#d0bfeb','#5b5b78','Share one charging plug before three outings.',
 'Each device lists current charge, required charge, deadline slot and charging rate. Select one device for the next slot or wait. Charging increases by its rate, capped at target. When a device’s deadline arrives it must be ready. Finish all three.',
 l=>({dev:dup(chargeLevels[l]),time:0,doneDev:[]}),
 s=>s.dev.map(([n,g,d,r],i)=>row(label(devices[i],n+'/'+g+' · due '+d+' · +'+r),b('charge:'+i,s.doneDev.includes(i)?'Ready ✓':'Charge',s.doneDev.includes(i)||n===g))).join('')+row(label('Slot',s.time),b('wait','Wait slot'))+note('One plug per slot; deadline checks after charge.'),
 (s,a)=>{if(a!=='wait'){let i=idx(a),v=s.dev[i];if(s.doneDev.includes(i)||v[0]===v[1])return block(s,'Device already ready.');v[0]=Math.min(v[1],v[0]+v[3])}s.time++;for(let i=0;i<3;i++){let [n,g,d]=s.dev[i];if(s.time>=d&&!s.doneDev.includes(i)){if(n<g)return fail(s,'A device missed its deadline.');s.doneDev.push(i)}}if(s.doneDev.length===3)return clear(s,'Every outing has a charged device!');return cue(s,'Charging slot complete.')},
 l=>solve(13,l,s=>[...range(3).flatMap(i=>s.dev[i][0]<s.dev[i][1]&&!s.doneDev.includes(i)?['charge:'+i]:[]),'wait'],8),s=>[['🔋',s.doneDev.length/3,'Ready'],['🔦',s.time/6,'Slots']])
// Reservoir regulation: incoming water and mandatory minimum outflow vary
// over forecast days. Outflow above minimum trades storage against overflow.
const reservoirs=[
 {water:3,inflow:[2,4,1,0,3],min:[1,1,2,2,1],cap:6,end:2},
 {water:2,inflow:[3,3,0,1,3],min:[1,2,1,2,1],cap:6,end:2},
 {water:4,inflow:[1,4,0,2,1],min:[1,1,2,2,1],cap:6,end:2}
]
add('mistletoe-reservoir','Mistletoe Reservoir','💧','#a6daeb','#4b6d7a','Regulate a tiny reservoir through a five-day forecast.',
 'Abstract water-balance puzzle. Each day receive its inflow, then release 1–4 units. Release at least the mandatory downstream flow. After release, reservoir must stay between zero and its capacity. Finish five days with at least the reserve target.',
 l=>({...dup(reservoirs[l]),day:0}),
 s=>row(label('Reservoir',s.water+'/'+s.cap),label('Final reserve','≥'+s.end))+grid(5,...s.inflow.map((n,i)=>label('D'+(i+1),i<s.day?'✓':n+'↓/'+s.min[i]+'↑')))+grid(4,...range(4).map(i=>b('release:'+(i+1),'Release '+(i+1),s.day===5||i+1<s.min[s.day])))+note('Day '+Math.min(s.day+1,5)+' · inflow ↓ / minimum release ↑'),
 (s,a)=>{let n=idx(a);if(n<s.min[s.day])return block(s,'Must meet downstream minimum.');s.water+=s.inflow[s.day]-n;s.day++;if(s.water<0||s.water>s.cap)return fail(s,'Reservoir drained or overflowed.');if(s.day===5)return s.water>=s.end?clear(s,'Every downstream flow and reserve met!'):fail(s,'Final reserve too low.');return cue(s,'Water balance updated.')},
 l=>solve(14,l,s=>range(4).map(i=>i+1).filter(n=>n>=s.min[s.day]).map(n=>'release:'+n),6),s=>[['💧',s.water/s.cap,'Reservoir'],['🌧️',s.day/5,'Forecast']])
// Investment in apprentice skill changes the set of possible assignments.
// Every task requires a certain specialty and level; training uses one of the
// few available turns but enables future work. Workers can train repeatedly.
const apprenticeLevels=[
 {skill:[1,1,0],jobs:[[0,2],[1,1],[2,2],[0,2]],limit:8},
 {skill:[0,2,1],jobs:[[0,2],[2,2],[1,2],[0,2]],limit:8},
 {skill:[1,0,1],jobs:[[1,2],[0,2],[2,1],[1,2]],limit:8}
],craft=['🪵 Wood','🧵 Fiber','🏺 Clay']
add('willow-apprenticeship','Willow Apprenticeship','🧑‍🎨','#dfc4a1','#6c625a','Train apprentices and finish four specialist commissions.',
 'Three apprentices specialize in wood, fiber and clay. Training increases that specialty by one (max three). Every commission specifies required specialty and minimum skill; complete it when qualified. Any available commission may be done in any order. Training or completing one commission costs one shift. Finish all four within the allowance.',
 l=>({...dup(apprenticeLevels[l]),doneJobs:[],time:0}),
 s=>grid(3,...s.skill.map((n,i)=>label(craft[i],n+'/3')))+grid(3,...s.skill.map((n,i)=>b('train:'+i,'Train '+craft[i].split(' ')[0],n===3)))+grid(2,...s.jobs.map(([c,n],i)=>b('job:'+i,s.doneJobs.includes(i)?'Done ✓':craft[c]+' ≥'+n,s.doneJobs.includes(i)||s.skill[c]<n)))+row(label('Shift',s.time+'/'+s.limit),label('Done',s.doneJobs.length+'/4')),
 (s,a)=>{let i=idx(a);if(a.startsWith('train:')){if(s.skill[i]===3)return block(s,'Already fully trained.');s.skill[i]++}else{let [c,n]=s.jobs[i];if(s.doneJobs.includes(i)||s.skill[c]<n)return block(s,'Not qualified or completed.');s.doneJobs.push(i)}s.time++;if(s.doneJobs.length===4)return clear(s,'All apprentices delivered beautiful commissions!');if(s.time===s.limit)return fail(s,'Workshop shift allowance ended.');return cue(s,'Another productive shift.')},
 l=>solve(15,l,s=>[...s.jobs.flatMap(([c,n],i)=>s.doneJobs.includes(i)||s.skill[c]<n?[]:['job:'+i]),...s.skill.flatMap((n,i)=>n===3?[]:['train:'+i])],9),s=>[['🧑‍🎨',sum(s.skill)/9,'Skill'],['📦',s.doneJobs.length/4,'Commissions']])
export {games};export const byId=Object.fromEntries(games.map(x=>[x.id,x]))

