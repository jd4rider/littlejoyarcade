import {btn as b,row,grid,label,note,meter,clamp,range,clear,fail,block,cue,esc} from './kit.mjs'
const games=[],add=(id,name,icon,a,bg,intro,rules,create,render,step,route,art)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route,art}),dup=x=>structuredClone(x),sum=x=>x.reduce((a,b)=>a+b,0),idx=a=>+a.split(':')[1],adj=(i,w,h)=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<w*(h-1)?i+w:-1].filter(x=>x!==-1)
const board=(w,x)=>'<div class="board" style="--n:'+w+'">'+x.join('')+'</div>'
function path(s,step,actions,max=24){let seen=new Set();function f(s,p){if(s.won)return p;if(s.done||p.length>=max)return null;let k=JSON.stringify({...s,msg:undefined})+'|'+p.length;if(seen.has(k))return null;seen.add(k);for(let a of actions(s)){let t=dup(s),r=step(t,a);if(r==='blocked'&&!t.done)continue;let q=f(t,[...p,a]);if(q)return q}return null}let p=f(s,[]);if(!p)throw Error('No solution');return p}
const solve=(i,l,acts,max)=>path(games[i].create(l),games[i].step,acts,max)
// Route whole arriving groups to independently serving counters. Both counters
// process at the end of each slot, and queued persons add wait-cost.
const queueSets=[{arr:[4,2,5,1,3,0,0],rate:[2,3],maxWait:6},{arr:[3,5,2,4,2,0,0],rate:[3,2],maxWait:7},{arr:[5,1,4,3,3,0,0],rate:[2,3],maxWait:7}]
add('hazel-ticket-queues','Hazel Ticket Queues','🎫','#e9d09e','#6b6651','Guide festival groups to two busy ticket counters.',
 'Each slot a whole group arrives. Choose counter A or B. Then both counters serve their fixed number of guests; people left waiting add one wait point each. A group of zero means no arrivals. Finish all service within seven slots and keep total wait points within the limit.',
 l=>({...dup(queueSets[l]),q:[0,0],wait:0,slot:0}),
 s=>grid(2,...s.q.map((n,i)=>label('Counter '+(i?'B':'A'),n+' waiting · '+s.rate[i]+'/slot')))+row(label('Arriving group',s.arr[s.slot]??'Done'),label('Coming',s.arr.slice(s.slot+1).join(' · ')||'—'))+row(...range(2).map(i=>b('route:'+i,'Send to '+(i?'B':'A'),s.arr[s.slot]===0)),b('wait','No arrivals',s.arr[s.slot]!==0))+row(label('Wait points',s.wait+'/'+s.maxWait),label('Slots',s.slot+'/7')),
 (s,a)=>{if(a==='wait'&&s.arr[s.slot]!==0)return block(s,'Group needs a counter.');if(a!=='wait'){if(!s.arr[s.slot])return block(s,'No group this slot.');s.q[idx(a)]+=s.arr[s.slot]}s.q=s.q.map((n,i)=>Math.max(0,n-s.rate[i]));s.wait+=sum(s.q);s.slot++;if(s.wait>s.maxWait)return fail(s,'Guests waited too long.');if(s.slot===7)return s.q.every(n=>!n)?clear(s,'Every festival guest received a ticket!'):fail(s,'Queue remained at closing.');return cue(s,'Service slot complete.')},
 l=>solve(0,l,s=>s.arr[s.slot]?['route:0','route:1']:['wait'],8),s=>[['🎫',s.slot/7,'Slots'],['👥',1-Math.min(s.wait,s.maxWait)/s.maxWait,'Wait budget']])
// A tool library gets competing requests with different durations and value.
// Loans return on specific days; accepting all early requests may prevent a
// later valuable one. Choose a high-value feasible subset.
const loanSets=[
 {requests:[[0,3,2],[1,2,3],[0,2,5],[1,3,2],[1,1,4],[0,1,3]],target:12},
 {requests:[[1,3,2],[0,3,3],[1,2,5],[0,1,4],[1,2,3],[0,1,4]],target:13},
 {requests:[[0,2,4],[0,3,2],[1,3,3],[0,2,5],[1,1,5],[0,1,4]],target:15}
],tools=['🪚 Saw','🧰 Kit']
add('wren-tool-loan-club','Wren Tool Loan Club','🧰','#dbd2a6','#606a55','Lend two shared tools while prioritizing useful community requests.',
 'Only one saw and one kit are available. Each day offers a request with loan duration and community points. Accept if the requested tool is available, or decline to preserve it for later. Loaned tools return after their full duration. Reach the target community score over six days.',
 l=>({...dup(loanSets[l]),returns:[0,0],day:0,score:0,served:0}),
 s=>grid(2,...s.returns.map((d,i)=>label(tools[i],d<=s.day?'Available':'Returns D'+(d+1))))+row(label('Request',s.requests[s.day]?tools[s.requests[s.day][0]]+' '+s.requests[s.day][1]+'d / '+s.requests[s.day][2]+'★':'Done'),label('Score',s.score+'/'+s.target))+row(b('lend','Lend tool',!s.requests[s.day]||s.returns[s.requests[s.day][0]]>s.day),b('skip','Decline'))+note('Day '+Math.min(s.day+1,6)+' · coming '+s.requests.slice(s.day+1).map(j=>tools[j[0]].split(' ')[0]+j[1]+'d/'+j[2]+'★').join(' · ')),
 (s,a)=>{let [t,d,v]=s.requests[s.day];if(a==='lend'){if(s.returns[t]>s.day)return block(s,'Tool still loaned.');s.returns[t]=s.day+d;s.score+=v;s.served++}s.day++;if(s.day===6)return s.score>=s.target?clear(s,'The tool club supported its neighbors!'):fail(s,'Community score below the target.');return cue(s,'Loan day advanced.')},
 l=>solve(1,l,s=>[...(s.returns[s.requests[s.day][0]]<=s.day?['lend']:[]),'skip'],7),s=>[['🧰',s.served/6,'Loans'],['⭐',s.score/s.target,'Community']])
// Robust stock allocation: fixed resources and flexible substitutions. Each
// distinct forecast scenario must be covered, not a guessed future outcome.
const forecasts=[
 {cases:[[4,1],[2,3],[3,2]],budget:7,maxWaste:2},
 {cases:[[1,5],[3,3],[4,2]],budget:9,maxWaste:2},
 {cases:[[5,2],[3,4],[2,5]],budget:10,maxWaste:2}
],stockCost=s=>s.stock[0]+s.stock[1]+2*s.stock[2]
function scenario(s,c){let lack=Math.max(0,c[0]-s.stock[0])+Math.max(0,c[1]-s.stock[1]);return {ok:lack<=s.stock[2],waste:Math.max(0,s.stock[0]-c[0])+Math.max(0,s.stock[1]-c[1])+Math.max(0,s.stock[2]-lack)}}
const robust=s=>stockCost(s)<=s.budget&&s.cases.every(c=>{let x=scenario(s,c);return x.ok&&x.waste<=s.maxWaste})
add('oakwood-pantry-forecast','Oakwood Pantry Forecast','🧺','#d7c29b','#655b4a','Plan enough pantry stock for every possible demand forecast.',
 'Stock apple units and bread units cost one token each. Flexible reserve costs two and may cover either shortage after demand becomes known. For every possible forecast, cover all shortages and leave at most two unused units. Keep within the fictional stock budget; no purchases.',
 l=>({...dup(forecasts[l]),stock:[0,0,0]}),
 s=>grid(3,...s.stock.map((n,i)=>label(['🍎 Apple','🍞 Bread','🔄 Reserve'][i],n)))+grid(3,...range(3).map(i=>b('plus:'+i,'+ '+['🍎','🍞','🔄'][i],stockCost(s)+(i===2?2:1)>s.budget)))+grid(3,...range(3).map(i=>b('minus:'+i,'− '+['🍎','🍞','🔄'][i],!s.stock[i])))+grid(3,...s.cases.map((c,i)=>{let o=scenario(s,c);return label('Forecast '+(i+1),c.join('/')+' '+(o.ok&&o.waste<=s.maxWaste?'✓':'!'))}))+row(label('Tokens',stockCost(s)+'/'+s.budget),b('check','Test all')),
 (s,a)=>{if(a==='check')return robust(s)?clear(s,'Every forecast is covered without waste!'):block(s,'Check all shortages, waste and budget.');let i=idx(a);if(a.startsWith('plus:')){if(stockCost(s)+(i===2?2:1)>s.budget)return block(s,'Budget reached.');s.stock[i]++}else{if(!s.stock[i])return block(s,'Empty.');s.stock[i]--}return cue(s,'Stock plan adjusted.','select')},
 l=>{let s=games[2].create(l);for(let a=0;a<=7;a++)for(let b0=0;b0<=7;b0++)for(let c=0;c<=4;c++){s.stock=[a,b0,c];if(robust(s))return [...Array(a).fill('plus:0'),...Array(b0).fill('plus:1'),...Array(c).fill('plus:2'),'check']}throw Error('Forecast impossible')},s=>[['🧺',stockCost(s)/s.budget,'Stock budget'],['🔄',s.cases.filter(c=>scenario(s,c).ok).length/3,'Covered']]
)
// Investment economy: choose wood gathering, cutter upgrade, press upgrade
// or production. Upgrades irreversibly change output rates and cost turns.
const upgradeLevels=[{wood:3,goal:5,limit:7},{wood:3,goal:6,limit:8},{wood:1,goal:6,limit:8}]
add('celandine-workshop-upgrades','Celandine Workshop Upgrades','🛠️','#dccea3','#676650','Invest in workshop improvements to increase parcel production.',
 'Gather two wood per shift (four with improved cutter). Craft two wood into one parcel (two with improved press). Cutter upgrade costs three wood; press upgrade costs two wood and needs improved cutter. Each action takes a shift. Decide when investing saves enough time to reach the parcel order.',
 l=>({...upgradeLevels[l],cutter:false,press:false,made:0,time:0}),
 s=>grid(3,label('Wood',s.wood),label('Parcels',s.made+'/'+s.goal),label('Shift',s.time+'/'+s.limit))+grid(2,b('gather','Gather +'+(s.cutter?4:2)),b('craft','Craft '+(s.press?2:1)+' parcel',s.wood<2),b('cutter',s.cutter?'Cutter ✓':'Upgrade cutter −3',s.cutter||s.wood<3),b('press',s.press?'Press ✓':'Upgrade press −2',s.press||!s.cutter||s.wood<2))+note('Upgrades cost wood + a shift but change output rates.'),
 (s,a)=>{if(a==='gather')s.wood+=s.cutter?4:2;else if(a==='craft'){if(s.wood<2)return block(s,'Need wood.');s.wood-=2;s.made+=s.press?2:1;}else if(a==='cutter'){if(s.cutter||s.wood<3)return block(s,'Cutter upgrade unavailable.');s.wood-=3;s.cutter=true;}else{if(s.press||!s.cutter||s.wood<2)return block(s,'Press upgrade unavailable.');s.wood-=2;s.press=true;}s.time++;if(s.made>=s.goal)return clear(s,'Investment paid off in beautiful parcels!');if(s.time>=s.limit)return fail(s,'Workshop shift ended.');return cue(s,'Workshop progressed.')},
 l=>solve(3,l,s=>['gather','craft','cutter','press'],10),s=>[['🛠️',(Number(s.cutter)+Number(s.press))/2,'Upgrades'],['📦',s.made/s.goal,'Parcels']])
// Transit timetable: scheduled departures with fixed travel headway and
// seat capacity, accumulated waiting cost and limited trip count.
const tramSets=[{arr:[2,1,1,2,1,0],cap:3,departures:3,maxWait:6},{arr:[1,2,2,0,2,1],cap:3,departures:3,maxWait:7},{arr:[3,0,2,1,1,1],cap:3,departures:3,maxWait:7}]
const tramReady=s=>s.departures>0&&s.time-s.last>=2&&s.waiting+s.arr[s.time]>0
add('foxtail-tram-timetable','Foxtail Tram Timetable','🚋','#e5c49a','#6b654e','Plan three tram departures with short passenger waits.',
 'Arrivals appear at the start of each slot. A departure carries up to three waiting passengers and requires at least two slots since the previous departure. Only three departures are allowed. Everyone still waiting at the end of a slot adds one wait point. Clear all riders in six slots under the wait budget.',
 l=>({...dup(tramSets[l]),waiting:0,time:0,last:-2,waitScore:0}),
 s=>grid(3,label('Waiting',s.waiting),label('Arriving',s.arr[s.time]??0),label('Trips left',s.departures))+row(label('Coming arrivals',s.arr.slice(s.time+1).join(' · ')||'—'),label('Wait score',s.waitScore+'/'+s.maxWait))+row(b('depart','Depart tram',!tramReady(s)),b('hold','Hold slot'))+note('Slot '+Math.min(s.time+1,6)+'/6 · two-slot minimum headway'),
 (s,a)=>{if(a==='depart'&&!tramReady(s))return block(s,'Tram unavailable.');s.waiting+=s.arr[s.time];if(a==='depart'){s.waiting=Math.max(0,s.waiting-s.cap);s.departures--;s.last=s.time;}s.waitScore+=s.waiting;s.time++;if(s.waitScore>s.maxWait)return fail(s,'Wait budget exceeded.');if(s.time===6)return s.waiting===0?clear(s,'Everyone rode the tram!'):fail(s,'Riders left waiting.');return cue(s,'Timetable slot complete.')},
 l=>solve(4,l,s=>[...(tramReady(s)?['depart']:[]),'hold'],7),s=>[['🚋',(3-s.departures)/3,'Trips'],['👥',1-s.waitScore/s.maxWait,'Wait budget']])
// Six plots receive three-period sunlight patterns, four different plants
// have min total exposure and midday intolerance. Assignment is spatial.
const sunPlots=[
 [[2,2,0],[0,2,2],[1,1,1],[2,0,1],[0,1,2],[2,2,2]],
 [[0,1,2],[2,2,0],[1,0,2],[2,1,1],[0,2,1],[2,2,2]],
 [[2,0,2],[1,1,0],[0,2,2],[2,1,1],[1,0,1],[2,2,2]]
],sunPlants=[
 [['🌻 Sunflower',5,2],['🌿 Fern',2,0],['🌸 Clover',3,1],['🌷 Tulip',4,2]],
 [['🌻 Sunflower',5,2],['🌿 Fern',3,0],['🌸 Clover',3,1],['🌷 Tulip',4,2]],
 [['🌻 Sunflower',5,2],['🌿 Fern',2,0],['🌸 Clover',3,1],['🌷 Tulip',4,2]]
]
const plantOK=(s,k,i)=>s.plots[i][1]<=s.plants[k][2]&&sum(s.plots[i])>=s.plants[k][1]
add('bluebell-sun-court','Bluebell Sun Court','🌻','#d9e1a0','#61754e','Match four plants to the courtyard’s changing sunlight.',
 'Each plot shows morning/noon/evening sun units. Each plant has a minimum total and maximum noon exposure. Place one plant per suitable plot. Select a plant, then a plot; placing it again moves it. All four must be planted.',
 l=>({plots:sunPlots[l],plants:sunPlants[l],loc:[-1,-1,-1,-1],sel:0}),
 s=>grid(2,...s.plants.map(([n,min,noon],i)=>b('sel:'+i,n+' ≥'+min+' noon≤'+noon+(s.loc[i]>=0?' ✓':''),false,s.sel===i)))+grid(3,...s.plots.map((p,i)=>b('plot:'+i,p.join('/')+' '+(s.loc.includes(i)?s.plants[s.loc.indexOf(i)][0].split(' ')[0]:'·'),s.loc.some((v,k)=>k!==s.sel&&v===i)||!plantOK(s,s.sel,i))))+row(b('check','Open courtyard'))+note('Sun numbers: morning / noon / evening.'),
 (s,a)=>{if(a==='check')return s.loc.every((i,k)=>i>=0&&plantOK(s,k,i))?clear(s,'Every plant found the right sunlight!'):block(s,'Plant all four in suitable plots.');let i=idx(a);if(a.startsWith('sel:')){s.sel=i;return cue(s,'Plant selected.','select')}if(s.loc.some((v,k)=>k!==s.sel&&v===i)||!plantOK(s,s.sel,i))return block(s,'Plot occupied or unsuitable.');s.loc[s.sel]=i;return cue(s,'Plant assigned.')},
 l=>{let s=games[5].create(l),p=[];function f(k){if(k===4)return true;for(let i=0;i<6;i++)if(!s.loc.includes(i)&&plantOK(s,k,i)){s.loc[k]=i;if(f(k+1))return true;s.loc[k]=-1}return false}if(!f(0))throw Error('Sun court impossible');return [...s.loc.flatMap((i,k)=>['sel:'+k,'plot:'+i]),'check']},s=>[['🌻',s.loc.filter(i=>i>=0).length/4,'Planted'],['☀️',1,'Sun forecast']])
// Weighted optional commissions: duration, material use, deadline and reward
// determine which subset out of five can be completed; not all jobs fit.
const artisanJobs=[
 [['🧺 Basket',2,2,4,4],['🧣 Scarf',1,1,2,3],['🏺 Cup',2,2,5,5],['📜 Card',1,1,4,2],['🖼️ Frame',3,3,7,7]],
 [['🧺 Basket',2,2,3,4],['🧣 Scarf',1,2,3,3],['🏺 Cup',2,1,6,5],['📜 Card',1,1,5,2],['🖼️ Frame',3,3,7,7]],
 [['🧺 Basket',3,2,5,6],['🧣 Scarf',1,1,2,3],['🏺 Cup',2,3,6,6],['📜 Card',1,1,4,2],['🖼️ Frame',2,2,6,5]]
]
const artisanOK=(s,i)=>!s.doneJobs.includes(i)&&s.hour+s.jobs[i][1]<=s.jobs[i][3]&&s.material>=s.jobs[i][2]
add('acorn-artisan-contracts','Acorn Artisan Contracts','🎨','#e6c69f','#705b4e','Choose the most useful contracts before workshop closing.',
 'Every optional contract lists processing hours, material cost, finish deadline and community reward stars. Complete any feasible subset, spending time and materials, and reach the reward target. You do not need to accept every contract. Fictional resource scores, no money.',
 l=>({jobs:artisanJobs[l],hour:0,material:[5,5,5][l],score:0,target:[12,12,11][l],doneJobs:[]}),
 s=>grid(2,...s.jobs.map(([n,t,c,d,v],i)=>b('job:'+i,n+' '+(s.doneJobs.includes(i)?'✓':t+'h/'+c+'m · D'+d+' · '+v+'★'),!artisanOK(s,i))))+grid(3,label('Hour',s.hour),label('Materials',s.material),label('Reward',s.score+'/'+s.target))+note('Choose feasible contracts; not all are required.'),
 (s,a)=>{let i=idx(a);if(!artisanOK(s,i))return block(s,'Contract unavailable.');let [,t,c,d,v]=s.jobs[i];s.hour+=t;s.material-=c;s.score+=v;s.doneJobs.push(i);if(s.score>=s.target)return clear(s,'A productive workshop season!');if(!s.jobs.some((_,j)=>artisanOK(s,j)))return fail(s,'No remaining contract can reach target.');return cue(s,'Contract fulfilled.')},
 l=>solve(6,l,s=>range(5).flatMap(i=>artisanOK(s,i)?['job:'+i]:[]),6),s=>[['🎨',s.score/s.target,'Reward'],['🪵',s.material/5,'Materials']])
// Pair rehearsal scheduling: a required pair can use one room during a slot
// only if both members are available. Different overlaps across time create
// a matching of obligations to times.
const rehearsal=[
 {avail:[[0,1,2],[0,2,3],[1,2],[0,1,3],[1,3]],pairs:[[0,1],[2,3],[1,2],[0,3]]},
 {avail:[[0,2],[0,1,3],[1,2,3],[0,1,2],[0,3]],pairs:[[0,2],[1,3],[0,1],[2,3]]},
 {avail:[[1,2,3],[0,1],[0,2,3],[0,1,3],[2,3]],pairs:[[1,2],[0,1],[0,3],[2,3]]}
],crew=['🦊','🦉','🐇','🦔']
const pairReady=(s,i)=>!s.donePair.includes(i)&&s.pairs[i].every(j=>s.avail[s.slot].includes(j))
add('iris-rehearsal-pairs','Iris Rehearsal Pairs','🎭','#d6c2e8','#665777','Schedule four required practice pairs using one rehearsal room.',
 'Each time slot shows which performers are available. Every listed pair must practice together exactly once. One pair per slot, or skip. Choose an eligible pair and advance. Read the whole availability forecast to schedule all four within five slots.',
 l=>({...dup(rehearsal[l]),slot:0,donePair:[]}),
 s=>grid(5,...s.avail.map((a,i)=>label('S'+(i+1),a.map(j=>crew[j]).join('')+(i===s.slot?'←':''))))+grid(2,...s.pairs.map((p,i)=>b('pair:'+i,p.map(j=>crew[j]).join(' + ')+(s.donePair.includes(i)?' ✓':''),!pairReady(s,i))))+row(label('Pairs',s.donePair.length+'/4'),b('skip','Skip slot'))+note('Both performers must be available.'),
 (s,a)=>{if(a!=='skip'){let i=idx(a);if(!pairReady(s,i))return block(s,'Pair not both available.');s.donePair.push(i)}s.slot++;if(s.donePair.length===4)return clear(s,'Every pair rehearsed!');if(s.slot===5)return fail(s,'Rehearsal slots ended.');return cue(s,'Rehearsal slot complete.')},
 l=>solve(7,l,s=>[...range(4).flatMap(i=>pairReady(s,i)?['pair:'+i]:[]),'skip'],6),s=>[['🎭',s.donePair.length/4,'Pairs'],['🗓️',s.slot/5,'Slots']])

// Multi-dimensional parcel packing: each bin has weight and volume ceilings,
// fragile items cannot share bin with heavy items. Sequential item queue.
const packing=[
 [['🫙 Jar',1,3,'F'],['🧱 Brick',3,2,'H'],['🧣 Scarf',1,2,'N'],['📚 Books',2,2,'N'],['🏺 Pot',2,2,'F'],['🪵 Block',2,1,'H']],
 [['🫙 Jar',2,2,'F'],['🧱 Brick',3,2,'H'],['🧣 Scarf',1,3,'N'],['📚 Books',2,2,'N'],['🏺 Pot',1,3,'F'],['🪵 Block',3,1,'H']],
 [['🫙 Jar',1,3,'F'],['🧱 Brick',3,2,'H'],['🧣 Scarf',1,2,'N'],['📚 Books',2,2,'N'],['🏺 Pot',2,2,'F'],['🪵 Block',2,2,'H']]
]
const binCaps=[[5,5],[5,5],[5,5]],binStats=(s,i)=>{let p=s.bins[i].map(j=>s.items[j]);return [sum(p.map(x=>x[1])),sum(p.map(x=>x[2])),p.map(x=>x[3])]}
function parcelOK(s,i){let x=s.items[s.next];if(!x)return false;let [w,v,c]=binStats(s,i);return w+x[1]<=binCaps[i][0]&&v+x[2]<=binCaps[i][1]&&!(x[3]==='F'&&c.includes('H')||x[3]==='H'&&c.includes('F'))}
add('fernhill-parcel-packing','Fernhill Parcel Packing','📦','#e5c39c','#6b5d51','Pack six parcels under weight, volume and fragility constraints.',
 'Each incoming item has weight, volume and category (fragile F, heavy H or neutral N). Every bin holds weight five and volume five. Fragile and heavy items cannot share a bin. Assign all six incoming items to three bins; placements are permanent until retry.',
 l=>({items:packing[l],bins:[[],[],[]],next:0}),
 s=>grid(3,...s.bins.map((p,i)=>{let [w,v,c]=binStats(s,i);return label('Bin '+(i+1),w+'w/'+v+'v '+c.join(''))}))+grid(3,...range(3).map(i=>b('bin:'+i,'Pack bin '+(i+1),!parcelOK(s,i))))+row(label('Incoming',s.items[s.next]?s.items[s.next].slice(0,4).join(' '):'Done'),label('Coming',s.items.slice(s.next+1).map(j=>j[0].split(' ')[0]+' '+j[1]+'w'+j[2]+'v'+j[3]).join(' · ')||'—'))+note('Each bin ≤5w and ≤5v; no fragile with heavy.'),
 (s,a)=>{let i=idx(a);if(!parcelOK(s,i))return block(s,'Item does not fit safely.');s.bins[i].push(s.next++);if(s.next===6)return clear(s,'Every parcel packed safely!');if(!range(3).some(i=>parcelOK(s,i)))return fail(s,'Next parcel fits no bin.');return cue(s,'Parcel packed.')},
 l=>solve(8,l,s=>range(3).flatMap(i=>parcelOK(s,i)?['bin:'+i]:[]),7),s=>[['📦',s.next/6,'Packed'],['🧺',s.bins.filter(p=>p.length).length/3,'Bins']])
// Work-in-progress limit and independent deadlines. Every task consumes a
// slot from start until finishing. First start, then work steps, then review.
const workSets=[
 [['🖼️ Card',1,4,3],['🎁 Parcel',2,7,5],['📚 Book',1,10,8]],
 [['🖼️ Card',2,7,5],['🎁 Parcel',1,4,3],['📚 Book',1,10,8]],
 [['🖼️ Card',1,5,3],['🎁 Parcel',2,10,8],['📚 Book',1,6,5]]
]
function kanbanActs(s){let a=[];for(let i=0;i<3;i++){if(s.stage[i]===0&&s.stage.filter(n=>n===1||n===2).length<2)a.push('start:'+i);if(s.stage[i]===1)a.push('work:'+i);if(s.stage[i]===2&&s.hour>=s.jobs[i][3])a.push('review:'+i)}return [...a,'wait']}
add('oriole-workboard','Oriole Workboard','🗂️','#c7d9b0','#526b5c','Manage a small workboard with only two active project slots.',
 'Each project needs a start action, its indicated work steps, then a review action once its review opens. Started or waiting-review projects both occupy one of two active slots. Every action advances the clock. Finish every project by its deadline. Avoid opening too much work at once.',
 l=>({jobs:workSets[l],stage:[0,0,0],left:workSets[l].map(j=>j[1]),hour:0}),
 s=>s.jobs.map(([n,w,d,r],i)=>row(label(n,s.stage[i]===3?'Done ✓':['Backlog','Work '+s.left[i]+'h','Review'][s.stage[i]]+' · review '+r+'+ · due '+d),b(['start','work','review','done'][s.stage[i]]+':'+i,['Start','Work','Review','Done'][s.stage[i]],!kanbanActs(s).includes(['start','work','review','done'][s.stage[i]]+':'+i)))).join('')+row(label('Active slots',s.stage.filter(n=>n===1||n===2).length+'/2'),label('Hour',s.hour),b('wait','Wait'))+note('Start → work → review; all active work uses a slot.'),
 (s,a)=>{if(!kanbanActs(s).includes(a))return block(s,'Action unavailable.');let i=idx(a);if(a.startsWith('start:'))s.stage[i]=1;else if(a.startsWith('work:')){s.left[i]--;if(!s.left[i])s.stage[i]=2;}else if(a!=='wait')s.stage[i]=3;s.hour++;if(s.stage.every(n=>n===3))return clear(s,'All projects reviewed!');if(s.jobs.some((j,i)=>s.stage[i]!==3&&s.hour+(s.stage[i]===0?2+s.left[i]:s.stage[i]===1?1+s.left[i]:1)>j[2]))return fail(s,'A project can no longer meet its deadline.');return cue(s,'Workboard advanced.')},
 l=>solve(9,l,kanbanActs,12),s=>[['🗂️',s.stage.filter(n=>n===3).length/3,'Done'],['🕑',s.hour/10,'Hours']])
// Pollinator patrol: collect nectar only in each blossom's specific open
// time window. Movement costs one energy, wait advances time without energy.
const patrol=[
 {flower:[[2,1,3],[7,3,5],[9,5,8]],ban:[5],limit:9,energy:8},
 {flower:[[4,1,3],[10,3,6],[3,5,8]],ban:[6],limit:9,energy:8},
 {flower:[[1,1,2],[6,3,6],[8,5,9]],ban:[5],limit:10,energy:8}
]
function collectPatrol(s){for(let i=0;i<s.flower.length;i++){let [p,a,b0]=s.flower[i];if(p===s.pos&&s.time>=a&&s.time<=b0&&!s.got.includes(i))s.got.push(i)}}
add('juniper-pollinator-patrol','Juniper Pollinator Patrol','🐝','#ecd797','#6a704e','Visit three blossoms only while their nectar windows are open.',
 'Move one square orthogonally around blocked garden plots, costing one energy and one time slot. Waiting costs time but no energy. Collect nectar automatically when standing on a flower during its marked open window. Visit all three before the day ends, using the energy allowance.',
 l=>({...dup(patrol[l]),pos:0,time:0,got:[]}),
 s=>board(4,range(12).map(i=>{let j=s.flower.findIndex(x=>x[0]===i);return b('go:'+i,i===s.pos?'🐝':s.ban.includes(i)?'×':j>=0?(s.got.includes(j)?'✓':'🌼'+(j+1)):'·',!s.energy||!adj(s.pos,4,3).includes(i)||s.ban.includes(i))}))+grid(3,...s.flower.map(([,a,z],i)=>label('Flower '+(i+1),s.got.includes(i)?'✓':a+'–'+z)))+row(label('Time',s.time+'/'+s.limit),label('Energy',s.energy),b('wait','Wait'))+note('Collect only while window is open.'),
 (s,a)=>{if(a!=='wait'){let i=idx(a);if(!s.energy||!adj(s.pos,4,3).includes(i)||s.ban.includes(i))return block(s,'Cannot fly there.');s.energy--;s.pos=i;}s.time++;collectPatrol(s);if(s.got.length===3)return clear(s,'All three blossoms visited in time!');if(s.time>=s.limit||s.flower.some(([,a,b0],i)=>!s.got.includes(i)&&s.time>b0))return fail(s,'A nectar window closed.');return cue(s,'Pollinator patrol advanced.')},
 l=>{let q=[[games[10].create(l),[]]],seen=new Set();for(let i=0;i<q.length;i++){let [s,p]=q[i];if(s.won)return p;if(s.done)continue;let k=JSON.stringify([s.pos,s.time,s.energy,[...s.got].sort()]);if(seen.has(k))continue;seen.add(k);for(let a of ['wait',...(s.energy?adj(s.pos,4,3).filter(j=>!s.ban.includes(j)).map(j=>'go:'+j):[])]){let t=dup(s);games[10].step(t,a);q.push([t,[...p,a]])}}throw Error('Patrol impossible')},s=>[['🐝',s.got.length/3,'Blossoms'],['🌼',s.time/s.limit,'Time']])
// Proportional fairness: serving trays are indivisible; group size different,
// every group must get between 1.5 and 2 units/person. No equal total targets.
const portions=[{groups:[2,3,4],trays:[3,2,4,2,3,2]},{groups:[3,2,4],trays:[2,3,2,3,4,2]},{groups:[4,3,2],trays:[4,2,3,3,2,2]}]
const portionOK=(s,i)=>s.amount[i]+s.trays[s.next]<=2*s.groups[i]
add('golden-portion-table','Golden Portion Table','🍲','#e8ca9c','#6d6551','Share indivisible serving trays fairly among different-sized groups.',
 'Three groups have different numbers of guests. Each incoming tray contains a fixed amount and cannot be divided. Every guest needs between one-and-a-half and two units on average within their group. Assign every tray without exceeding two units per guest. All three groups must finish in range.',
 l=>({...dup(portions[l]),amount:[0,0,0],next:0}),
 s=>grid(3,...s.groups.map((n,i)=>label('Group '+(i+1)+' · '+n+' guests',s.amount[i]+' / '+Math.ceil(1.5*n)+'–'+2*n)))+grid(3,...range(3).map(i=>b('give:'+i,'Serve '+(i+1),s.next>=s.trays.length||!portionOK(s,i))))+row(label('Tray',s.trays[s.next]??'Done'),label('Coming',s.trays.slice(s.next+1).join(' · ')||'—'))+note('Fair range: 1.5–2 units per person; whole trays.'),
 (s,a)=>{let i=idx(a);if(!portionOK(s,i))return block(s,'Too many portions for this group.');s.amount[i]+=s.trays[s.next++];if(s.next===s.trays.length)return s.amount.every((n,j)=>n>=Math.ceil(1.5*s.groups[j]))?clear(s,'All guests received fair portions!'):fail(s,'One group received too little.');if(!range(3).some(i=>portionOK(s,i)))return fail(s,'Next whole tray no longer fits.');return cue(s,'Tray shared.')},
 l=>solve(11,l,s=>range(3).flatMap(i=>portionOK(s,i)?['give:'+i]:[]),7),s=>[['🍲',s.next/s.trays.length,'Trays'],['👥',s.amount.filter((n,i)=>n>=Math.ceil(1.5*s.groups[i])).length/3,'Groups']])
// Access-frequency resource model: rearrange queue with at most two adjacent
// swaps, then serve a fixed request sequence using move-to-front retrieval.
const archive=[
 {shelf:['A','B','C','D'],requests:['D','D','C','D','B','D'],budget:15},
 {shelf:['C','A','D','B'],requests:['B','D','B','A','B','D'],budget:17},
 {shelf:['B','D','A','C'],requests:['C','A','C','D','C','A'],budget:17}
]
function archiveCost(s){let a=s.shelf.slice(),n=0;for(let c of s.requests.slice(s.next)){let i=a.indexOf(c);n+=i+1;a.splice(i,1);a.unshift(c)}return n}
add('pearl-archive-access','Pearl Archive Access','📚','#d1c7ea','#61597b','Minimize archive retrieval time with a smart initial shelf order.',
 'Rearrange adjacent books at most twice before retrieval begins. Each request costs its current one-based position; the retrieved book then moves to the front. The request sequence is known. Serve all requests under the retrieval-cost budget. Swaps are unavailable once you start.',
 l=>({...dup(archive[l]),swaps:2,cost:0,next:0}),
 s=>grid(4,...s.shelf.map((c,i)=>label('Position '+(i+1),'📕 '+c)))+grid(3,...range(3).map(i=>b('swap:'+i,'Swap '+(i+1)+'↔'+(i+2),s.next>0||!s.swaps)))+row(label('Next',s.requests[s.next]??'Done'),label('Coming',s.requests.slice(s.next+1).join(' · ')||'—'))+row(label('Cost',s.cost+'/'+s.budget),label('Swaps',s.swaps),b('serve','Retrieve'))+note('Retrieved book moves to front.'),
 (s,a)=>{if(a.startsWith('swap:')){if(s.next||!s.swaps)return block(s,'Swap unavailable.');let i=idx(a);[s.shelf[i],s.shelf[i+1]]=[s.shelf[i+1],s.shelf[i]];s.swaps--;return cue(s,'Shelf order adjusted.','select')}let c=s.requests[s.next++],i=s.shelf.indexOf(c);s.cost+=i+1;s.shelf.splice(i,1);s.shelf.unshift(c);if(s.cost>s.budget)return fail(s,'Retrieval budget exceeded.');if(s.next===s.requests.length)return clear(s,'Requests served efficiently!');return cue(s,'Book moved to front.')},
 l=>{let s=games[12].create(l),ops=[[],...range(3).map(i=>['swap:'+i]),...range(3).flatMap(i=>range(3).map(j=>['swap:'+i,'swap:'+j]))];for(let p of ops){let t=dup(s);for(let a of p)games[12].step(t,a);if(archiveCost(t)<=t.budget)return [...p,...Array(t.requests.length).fill('serve')]}throw Error('Archive budget impossible')},s=>[['📚',s.next/s.requests.length,'Retrieved'],['🕑',s.cost/s.budget,'Cost']])
// Dirt propagation on a fictional cleaning board. Sweeping sends one dust
// unit down a directed duct; damp cleaning avoids spill but tokens limited.
const cleanSets=[
 {dust:[2,2,1,1,0,0],to:[2,0,1,5,3,-1],mops:1,limit:7},
 {dust:[2,1,2,0,1,0],to:[3,2,4,0,5,-1],mops:1,limit:7},
 {dust:[1,2,2,1,0,0],to:[4,3,5,2,0,-1],mops:1,limit:7}
]
add('mallow-cleanroom-routes','Mallow Cleanroom Routes','🧹','#b5d8d4','#4f7171','Clean six connected work surfaces in a sensible order.',
 'Fictional cleaning puzzle. Sweep a dusty surface to clear it, but a little dust moves along its marked arrow to the next surface. Damp-clean clears without spreading, but only one damp token is available. Clean every surface within seven actions. Not real cleaning or safety guidance.',
 l=>({...dup(cleanSets[l]),turn:0}),
 s=>grid(3,...s.dust.map((n,i)=>label('Surface '+(i+1),n?'Dust '+n+' → '+(s.to[i]>=0?s.to[i]+1:'—'):'Clean ✓')))+grid(3,...s.dust.map((n,i)=>b('sweep:'+i,'Sweep '+(i+1),!n)))+grid(3,...s.dust.map((n,i)=>b('mop:'+i,'Damp '+(i+1),!n||!s.mops)))+row(label('Actions',s.turn+'/'+s.limit),label('Damp token',s.mops))+note('Sweep moves a little dust down its arrow.'),
 (s,a)=>{let i=idx(a);if(!s.dust[i])return block(s,'Surface already clean.');if(a.startsWith('mop:')){if(!s.mops)return block(s,'No damp token.');s.mops--}else if(s.to[i]>=0)s.dust[s.to[i]]++;s.dust[i]=0;s.turn++;if(s.dust.every(n=>!n))return clear(s,'Every surface sparkling clean!');if(s.turn>=s.limit)return fail(s,'Cleaning allowance ended.');return cue(s,'Surface cleaned.')},
 l=>solve(13,l,s=>s.dust.flatMap((n,i)=>n?['sweep:'+i,...(s.mops?['mop:'+i]:[])]:[]),8),s=>[['🧹',s.dust.filter(n=>!n).length/6,'Clean surfaces'],['💧',s.mops,'Damp token']])
// Train seats have geometry: a pair requires two adjacent seats in a row,
// single visitors occupy one, and riders disembark at their destination.
const rides=[
 [[1,0,2],[2,0,3],[1,1,2],[2,2,4],[1,3,4]],
 [[2,0,2],[1,0,3],[1,1,4],[2,2,3],[2,3,4]],
 [[1,0,2],[1,0,2],[2,1,3],[2,2,4],[1,3,4]]
]
function currentRide(s){return s.rides[s.next]}
function freeSeats(s){let r=currentRide(s),d=r?.[1]??5;return s.seats.map(x=>x===null||x.end<=d)}
function seatOK(s,i){let r=currentRide(s);if(!r)return false;let f=freeSeats(s);return f[i]&&(r[0]===1||i%2===0&&f[i+1])}
add('larkspur-carriage-seats','Larkspur Carriage Seats','🚃','#e1c5a6','#6b6050','Seat every traveler while others board and leave along the route.',
 'Four seats form two adjacent pairs. A two-person party needs an entire free pair; a single needs any one free seat. Each party has boarding and departure stops; seats automatically free at their departure. Seat travelers in boarding order. No moving already-seated riders.',
 l=>({rides:rides[l],seats:[null,null,null,null],next:0}),
 s=>board(2,range(4).map(i=>b('seat:'+i,freeSeats(s)[i]?'□ Seat '+(i+1):'👤 → S'+s.seats[i].end,!seatOK(s,i))))+row(label('Party',currentRide(s)?currentRide(s)[0]+' rider(s) S'+currentRide(s)[1]+'→'+currentRide(s)[2]:'Done'),label('Boarded',s.next+'/'+s.rides.length))+note('A paired party needs one complete adjacent row.'),
 (s,a)=>{let i=idx(a),r=currentRide(s);if(!seatOK(s,i))return block(s,'Party needs free appropriate seats.');s.seats=s.seats.map(x=>x===null||x.end<=r[1]?null:x);s.seats[i]={end:r[2],party:s.next};if(r[0]===2)s.seats[i+1]={end:r[2],party:s.next};s.next++;if(s.next===s.rides.length)return clear(s,'Every traveler was seated for the ride!');if(!range(4).some(i=>seatOK(s,i)))return fail(s,'Next party has no suitable seats.');return cue(s,'Travelers boarded.')},
 l=>solve(14,l,s=>range(4).flatMap(i=>seatOK(s,i)?['seat:'+i]:[]),7),s=>[['🚃',s.next/s.rides.length,'Boarded'],['💺',freeSeats(s).filter(Boolean).length/4,'Free seats']])
// Negotiation choices have signed effects on three fictional neighbors.
// Choose one option per issue, maintaining minimum trust and final totals.
const council=[
 {issues:[[[2,-1,0],[0,1,1]],[[1,1,-1],[-1,1,2]],[[2,0,-1],[0,1,1]],[[0,2,0],[1,0,1]]],target:[4,4,4]},
 {issues:[[[1,2,-1],[0,0,2]],[[-1,2,0],[2,0,0]],[[0,1,2],[2,-1,0]],[[1,1,0],[0,0,2]]],target:[4,4,4]},
 {issues:[[[2,-1,1],[0,2,0]],[[1,1,0],[-1,1,2]],[[0,2,-1],[1,0,1]],[[2,0,0],[0,1,2]]],target:[4,4,4]}
],issues=['🌳 Park','📚 Library','🪴 Garden','🎪 Fair']
const signed=n=>n>0?'+'+n:String(n)
add('cloudberry-common-ground','Cloudberry Common Ground','🤝','#e0c6df','#66576e','Find compromises across four community topics.',
 'Three fictional neighbors begin with trust two. Every topic offers two compromises, showing signed trust changes for A, B and C. Choose one per topic. Never let any neighbor trust fall below one, and reach every final target. This is an abstract resource negotiation game.',
 l=>({...dup(council[l]),trust:[2,2,2],next:0}),
 s=>grid(3,...s.trust.map((n,i)=>label('Neighbor '+['A','B','C'][i],n+'/'+s.target[i])))+row(label('Topic',issues[s.next]??'Done'))+grid(2,...(s.issues[s.next]||[]).map((p,i)=>b('choose:'+i,'Option '+(i+1)+' · '+p.map(signed).join(' / '))))+note('Keep every trust ≥1; finish at the three targets.'),
 (s,a)=>{let p=s.issues[s.next][idx(a)];s.trust=s.trust.map((n,i)=>n+p[i]);s.next++;if(s.trust.some(n=>n<1))return fail(s,'A neighbor lost trust.');if(s.next===4)return s.trust.every((n,i)=>n>=s.target[i])?clear(s,'Every neighbor found common ground!'):fail(s,'A final trust target was missed.');return cue(s,'Compromise agreed.')},
 l=>solve(15,l,s=>['choose:0','choose:1'],5),s=>[['🤝',s.next/4,'Topics'],['🌷',s.trust.filter((n,i)=>n>=s.target[i]).length/3,'Trust goals']])
export {games};export const byId=Object.fromEntries(games.map(x=>[x.id,x]))

