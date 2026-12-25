import {btn as b,row,grid,label,note,meter,clamp,range,clear,fail,block,cue,esc} from './kit.mjs'
const games=[],add=(id,name,icon,a,bg,intro,rules,create,render,step,route,art)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route,art}),dup=x=>structuredClone(x),sum=x=>x.reduce((a,b)=>a+b,0),idx=a=>+a.split(':')[1],adj=(i,w,h)=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<w*(h-1)?i+w:-1].filter(x=>x!==-1)
const board=(w,x)=>'<div class="board" style="--n:'+w+'">'+x.join('')+'</div>'
function path(s,step,actions,max=24){let seen=new Set();function f(s,p){if(s.won)return p;if(s.done||p.length>=max)return null;let k=JSON.stringify({...s,msg:undefined})+'|'+p.length;if(seen.has(k))return null;seen.add(k);for(let a of actions(s)){let t=dup(s),r=step(t,a);if(r==='blocked'&&!t.done)continue;let q=f(t,[...p,a]);if(q)return q}return null}let p=f(s,[]);if(!p)throw Error('No solution');return p}
const solve=(i,l,acts,max)=>path(games[i].create(l),games[i].step,acts,max)
// Each period has simultaneous station arrivals and departures. Rebalance
// at most two bikes before demand, without violating station capacities.
const docks=[{bikes:[4,0,2],flows:[[-2,2,0],[1,-3,2],[1,1,-2]]},{bikes:[1,4,1],flows:[[2,-3,1],[-3,0,3],[1,2,-3]]},{bikes:[2,2,2],flows:[[-3,1,2],[2,-3,1],[0,2,-2]]}],station=['🌳 Park','🏡 Hill','🚉 Station']
const bikeOK=(s,i,j,n)=>i!==j&&s.bikes[i]>=n&&s.bikes[j]+n<=4&&s.moved+n<=2
add('mallow-bicycle-dock','Mallow Bicycle Dock','🚲','#a7d9c7','#476b67','Rebalance three bicycle stations before each rush.',
 'Each station holds four bikes. Forecast values show simultaneous arrivals (+) and departures (−). Before each of three rushes, move up to two bikes between stations. Advance the rush only when every station will remain between zero and four.',
 l=>({...dup(docks[l]),slot:0,moved:0,sel:0}),
 s=>grid(3,...s.bikes.map((v,i)=>b('sel:'+i,station[i]+' · '+v+'/4',false,s.sel===i)))+grid(3,...(s.flows[s.slot]||[0,0,0]).map((v,i)=>label(station[i].split(' ')[0]+' next',(v>=0?'+':'')+v)))+grid(3,...range(3).map(i=>b('to:'+i,'Move → '+(i+1),!bikeOK(s,s.sel,i,1))))+row(label('Moved',s.moved+'/2'),b('rush','Advance rush'))+note('Period '+Math.min(s.slot+1,3)+'/3 · bikes must stay 0–4'),
 (s,a)=>{if(a==='rush'){s.bikes=s.bikes.map((n,i)=>n+s.flows[s.slot][i]);s.slot++;s.moved=0;if(s.bikes.some(n=>n<0||n>4))return fail(s,'A station ran empty or overflowed.');if(s.slot===3)return clear(s,'Every rush had a bicycle available!');return cue(s,'Rush complete.')}let i=idx(a);if(a.startsWith('sel:')){s.sel=i;return cue(s,'Station selected.','select')}if(!bikeOK(s,s.sel,i,1))return block(s,'Transfer unavailable.');s.bikes[s.sel]--;s.bikes[i]++;s.moved++;return cue(s,'Bike moved.')},
 l=>{let q=[[games[0].create(l),[]]],seen=new Set();for(let i=0;i<q.length;i++){let [s,p]=q[i];if(s.won)return p;if(s.done)continue;let k=JSON.stringify([s.bikes,s.slot,s.moved,s.sel]);if(seen.has(k))continue;seen.add(k);for(let a of ['rush',...range(3).flatMap(i=>bikeOK(s,s.sel,i,1)?['to:'+i]:[]),...range(3).flatMap(i=>i!==s.sel?['sel:'+i]:[])]){let t=dup(s);games[0].step(t,a);q.push([t,[...p,a]])}}throw Error('Bike sequence impossible')},s=>[['🚲',s.slot/3,'Rushes'],['🚉',sum(s.bikes)/12,'Bikes']])
// Preemptive service scheduler. Jobs arrive later and can be paused and
// resumed, so earliest deadline service is meaningful unlike whole-job oven work.
const queueJobs=[
 [['📚 Files',0,3,6],['✉️ Letter',1,1,3],['🧾 Form',2,2,7]],
 [['📚 Files',0,3,7],['📦 Parcel',1,2,4],['🧾 Form',3,1,5]],
 [['📚 Files',0,4,8],['✉️ Letter',1,1,3],['🧾 Form',3,2,6]]
]
const serveOK=(s,i)=>s.left[i]>0&&s.jobs[i][1]<=s.time
add('belfry-priority-desk','Belfry Priority Desk','🧾','#e3ca9c','#695d4e','Handle urgent desk jobs one time slice at a time.',
 'Jobs have arrival hour, required work hours, and finish deadline. Work one hour on a released job; partially completed jobs remain available and can resume later. A later urgent job may interrupt longer work. Finish all jobs by their deadlines.',
 l=>({jobs:queueJobs[l],left:queueJobs[l].map(j=>j[2]),time:0}),
 s=>s.jobs.map(([n,a,w,d],i)=>row(label(n,s.left[i]?'Arr '+a+' · left '+s.left[i]+'h · due '+d:'Done ✓'),b('work:'+i,'Work 1h',!serveOK(s,i)))).join('')+row(label('Hour',s.time),b('wait','Wait 1h'))+note('Pause and resume any unfinished job.'),
 (s,a)=>{if(a!=='wait'){let i=idx(a);if(!serveOK(s,i))return block(s,'Job has not arrived or finished.');s.left[i]--}s.time++;if(s.left.every(n=>!n))return clear(s,'All desk jobs met their deadlines!');if(s.left.some((n,i)=>n&&s.time+n>s.jobs[i][3]))return fail(s,'A deadline can no longer be met.');return cue(s,'One work hour completed.')},
 l=>solve(1,l,s=>[...range(3).flatMap(i=>serveOK(s,i)?['work:'+i]:[]),'wait'],10),s=>[['🧾',s.left.filter(n=>n===0).length/3,'Completed'],['🕑',s.time/8,'Clock']])
// Recovery pasture model: chosen pasture loses forage, unused paddocks recover;
// day-specific weather modifies recovery and minimum final forage constraints.
const pasture=[{grass:[4,4,4],rain:[1,1,0,1,0],reserve:2},{grass:[4,4,4],rain:[0,1,1,0,1],reserve:2},{grass:[4,4,4],rain:[1,0,0,1,1],reserve:2}]
add('oatgrass-pasture-rest','Oatgrass Pasture Rest','🐑','#c9dba6','#587354','Rotate a little flock between recovering meadows.',
 'Fictional grazing management. Each day select one paddock with at least two grass units. The flock consumes two there; resting paddocks regrow by the forecast recovery (0 or 1, cap five). Rotate through five days and leave every paddock at or above the reserve. Not actual animal-care advice.',
 l=>({...dup(pasture[l]),day:0}),
 s=>grid(3,...s.grass.map((n,i)=>b('graze:'+i,'🌿 Field '+(i+1)+' · '+n+'/5',n<2)))+row(label('Recovery forecast',s.rain.slice(s.day).join(' · ')||'Done'),label('Day',s.day+'/5'))+note('Selected field −2 · others recover forecast · reserve ≥'+s.reserve),
 (s,a)=>{let i=idx(a);if(s.grass[i]<2)return block(s,'Not enough grass.');let n=s.rain[s.day];s.grass=s.grass.map((v,j)=>j===i?v-2:Math.min(5,v+n));s.day++;if(s.day===5)return s.grass.every(v=>v>=s.reserve)?clear(s,'Every meadow recovered for the next flock!'):fail(s,'A paddock finished below reserve.');if(s.grass.every(v=>v<2))return fail(s,'No paddock can feed the flock.');return cue(s,'A day of rest and grazing.')},
 l=>solve(2,l,s=>range(3).flatMap(i=>s.grass[i]>=2?['graze:'+i]:[]),6),s=>[['🐑',s.day/5,'Days'],['🌿',sum(s.grass)/15,'Forage']])
// Two-component pipeline with one fast machine and one two-pulse machine;
// shared power budget forces scheduling of paired assembly versus production.
const pipeLevels=[{a:0,b:0,progress:0,goal:3,limit:7},{a:1,b:0,progress:1,goal:4,limit:8},{a:0,b:1,progress:0,goal:4,limit:8}]
const modes=[[1,1,0],[1,0,1],[0,1,1],[1,0,0],[0,1,0],[0,0,1]],modeNames=['A + B','A + Assemble','B + Assemble','A only','B only','Assemble']
const canPower=(s,i)=>!modes[i][2]||s.a>0&&s.b>0
add('indigo-assembly-line','Indigo Assembly Line','🧵','#c0c8e8','#5f627c','Balance two component machines and one assembly station.',
 'Power up to two stations each shift. A makes one part per powered shift; B makes one part every two powered shifts (progress carries over). Assembly first consumes one existing A and B part to make one parcel. Each part buffer holds two; excess is lost. Reach the order before closing.',
 l=>({...pipeLevels[l],made:0,turn:0,waste:0}),
 s=>grid(3,label('A parts',s.a+'/2'),label('B parts',s.b+'/2'),label('B pulse',s.progress+'/2'))+grid(2,...modeNames.map((n,i)=>b('power:'+i,n,!canPower(s,i))))+row(label('Parcels',s.made+'/'+s.goal),label('Shift',s.turn+'/'+s.limit))+note('Assembly uses existing parts, then production adds new.'),
 (s,a)=>{let i=idx(a),[oa,ob,ass]=modes[i];if(!canPower(s,i))return block(s,'Assembly needs both existing parts.');if(ass){s.a--;s.b--;s.made++}s.a+=oa;if(ob){s.progress++;if(s.progress===2){s.progress=0;s.b++}}s.waste+=Math.max(0,s.a-2)+Math.max(0,s.b-2);s.a=Math.min(2,s.a);s.b=Math.min(2,s.b);s.turn++;if(s.made>=s.goal)return clear(s,'All parcels moved off the assembly line!');if(s.turn===s.limit)return fail(s,'Assembly line closed early.');return cue(s,'Power cycle completed.')},
 l=>solve(3,l,s=>range(6).flatMap(i=>canPower(s,i)?['power:'+i]:[]),10),s=>[['🧵',s.a/2,'A parts'],['📦',s.made/s.goal,'Parcels']])
// Sequence exhibits for two visitors, whose interest falls with fatigue.
// A single rest stop resets both groups, and exhibition placement matters.
const gallery=[{interest:[[5,1],[2,5],[4,2],[1,4]],goal:[9,9]},{interest:[[2,5],[5,1],[4,2],[2,4]],goal:[10,9]},{interest:[[5,2],[1,5],[4,1],[2,4]],goal:[10,9]}],exhibits=['🖼️ Art','🦴 Fossil','🧵 Textile','🔭 Science']
function galleryScore(s,i){return s.interest[i].map(n=>Math.max(0,n-s.fatigue))}
add('mothlight-gallery-sequence','Mothlight Gallery Sequence','🖼️','#e0bcce','#655977','Sequence four exhibits and a rest stop for two visitor groups.',
 'Each exhibit shows interest points for two visiting groups. On each exhibit, subtract current fatigue from both scores (minimum zero), then fatigue rises one. A single rest stop resets fatigue. Arrange all four exhibits and the rest stop to reach both satisfaction targets.',
 l=>({...dup(gallery[l]),used:[],fatigue:0,rest:false,score:[0,0]}),
 s=>grid(2,...s.interest.map((v,i)=>b('visit:'+i,exhibits[i]+' '+v.join('/'),s.used.includes(i))))+row(label('Group A',s.score[0]+'/'+s.goal[0]),label('Group B',s.score[1]+'/'+s.goal[1]),label('Fatigue',s.fatigue))+row(b('rest','Rest stop',s.rest))+note('Rest resets fatigue once; interest − fatigue'),
 (s,a)=>{if(a==='rest'){if(s.rest)return block(s,'Rest already used.');s.rest=true;s.fatigue=0;}else{let i=idx(a);if(s.used.includes(i))return block(s,'Exhibit already visited.');let v=galleryScore(s,i);s.score=s.score.map((n,j)=>n+v[j]);s.used.push(i);s.fatigue++}if(s.used.length===4&&s.rest)return s.score.every((n,i)=>n>=s.goal[i])?clear(s,'Both groups loved the gallery!'):fail(s,'One audience needs a better sequence.');return cue(s,'Tour sequence advanced.')},
 l=>solve(4,l,s=>[...range(4).flatMap(i=>s.used.includes(i)?[]:['visit:'+i]),...(s.rest?[]:['rest'])],6),s=>[['🖼️',s.used.length/4,'Exhibits'],['👥',sum(s.score)/sum(s.goal),'Interest']])
// Cold-chain route: individually labeled parcels have a warm-time limit.
// Loading is free at depot, road movement ages all parcels carried. Deliver
// matching parcels at stops. Global travel allowance and cart cap constrain.
const coldLevels=[
 {p:[['A',2],['B',2],['A',1],['B',3]],limit:5},
 {p:[['B',1],['A',3],['B',2],['A',1]],limit:5},
 {p:[['A',2],['B',1],['B',3],['A',2]],limit:5}
]
const depotNames=['🧊 Depot','🏡 A','🏠 B']
add('frosted-parcel-cold-chain','Frosted Parcel Cold Chain','🧊','#b3dce8','#496b7d','Deliver four chilled parcels without exceeding their warm-time limits.',
 'Abstract logistics game. Load parcels only at the depot; cart holds two. A journey to any different stop takes one travel turn and warms all carried parcels by one. Parcels matching the destination are delivered automatically. Each parcel has its own maximum warm turns. Return to depot for remaining stock and finish within the travel allowance.',
 l=>({parcels:coldLevels[l].p.map(([dest,limit])=>({dest,limit,age:0,where:'depot'})),at:0,turn:0,limit:coldLevels[l].limit}),
 s=>grid(2,...s.parcels.map((p,i)=>b('load:'+i,(p.dest==='A'?'🏡':'🏠')+' '+(i+1)+' '+(p.where==='done'?'✓':p.where==='cart'?'Cart '+p.age+'/'+p.limit:'Cold ≤'+p.limit),s.at!==0||p.where!=='depot'||s.parcels.filter(x=>x.where==='cart').length>=2)))+row(label('Stop',depotNames[s.at]),label('Travel',s.turn+'/'+s.limit))+grid(3,...depotNames.map((n,i)=>b('go:'+i,n,i===s.at)))+note('Cart holds two · every trip warms them.'),
 (s,a)=>{let i=idx(a);if(a.startsWith('load:')){let p=s.parcels[i];if(s.at!==0||p.where!=='depot'||s.parcels.filter(x=>x.where==='cart').length>=2)return block(s,'Cart load unavailable.');p.where='cart';return cue(s,'Chilled parcel loaded.')}if(i===s.at)return block(s,'Already here.');s.turn++;s.at=i;for(let p of s.parcels)if(p.where==='cart'){p.age++;if(p.age>p.limit)return fail(s,'A parcel exceeded its warm-time limit.');if(i!==0&&p.dest===(i===1?'A':'B'))p.where='done'}if(s.parcels.every(p=>p.where==='done'))return clear(s,'Every chilled parcel delivered!');if(s.turn>=s.limit)return fail(s,'Travel allowance used.');return cue(s,'Cart reached a stop.')},
 l=>solve(5,l,s=>[...s.parcels.flatMap((p,i)=>s.at===0&&p.where==='depot'&&s.parcels.filter(x=>x.where==='cart').length<2?['load:'+i]:[]),...range(3).flatMap(i=>i===s.at?[]:['go:'+i])],11),s=>[['🧊',s.parcels.filter(p=>p.where==='depot').length/4,'Cold storage'],['📦',s.parcels.filter(p=>p.where==='done').length/4,'Delivered']])
// Condition-dependent production: high condition yields two units, low
// condition only one; running to zero risks permanent loss of production.
const serviceLevels=[{condition:[3,3],goal:[4,4],limit:7,kits:2},{condition:[4,2],goal:[5,4],limit:8,kits:2},{condition:[2,4],goal:[4,5],limit:8,kits:2}]
const prod=n=>n>=3?2:1
add('dandelion-service-mill','Dandelion Service Mill','⚙️','#e1c99c','#6c6655','Balance production and preventive servicing of two mills.',
 'Each machine makes two units at condition 3–4 and one at condition 1–2. Running wears condition by one. At zero a machine cannot run; service restores four using a maintenance kit. One run or service per shift. Meet both production quotas within the allowance.',
 l=>({...dup(serviceLevels[l]),made:[0,0],turn:0}),
 s=>grid(2,...s.condition.map((n,i)=>label('Mill '+(i+1),n+'/4 · '+prod(n)+' units')))+grid(2,...s.condition.map((n,i)=>b('run:'+i,'Run '+(i+1),n===0)))+grid(2,...s.condition.map((n,i)=>b('service:'+i,'Service '+(i+1),!s.kits||n===4)))+row(label('Orders',s.made.map((n,i)=>n+'/'+s.goal[i]).join(' · ')),label('Shift',s.turn+'/'+s.limit),label('Kits',s.kits))+note('Condition 3–4 yields two; 1–2 yields one.'),
 (s,a)=>{let i=idx(a);if(a.startsWith('service:')){if(!s.kits||s.condition[i]===4)return block(s,'No useful service.');s.kits--;s.condition[i]=4;}else{if(s.condition[i]===0)return block(s,'Machine needs service.');s.made[i]+=prod(s.condition[i]);s.condition[i]--}s.turn++;if(s.goal.every((n,i)=>s.made[i]>=n))return clear(s,'Both orders completed and machines cared for!');if(s.turn>=s.limit)return fail(s,'The mill closed before targets.');return cue(s,'Service shift complete.')},
 l=>solve(6,l,s=>[...range(2).flatMap(i=>s.condition[i]?['run:'+i]:[]),...range(2).flatMap(i=>s.kits&&s.condition[i]<4?['service:'+i]:[])],10),s=>[['⚙️',sum(s.condition)/8,'Condition'],['📦',sum(s.made)/sum(s.goal),'Orders']])
// Cooperative simultaneous route planning: choose a direction for each
// worker independently, resolve both moves in a single tick; collision/swap
// disallowed, obstacles fixed. Both workers must reach own destinations.
const teamLevels=[{pos:[0,3],goal:[11,8],ban:[5],limit:6},{pos:[4,7],goal:[3,0],ban:[6],limit:6},{pos:[0,11],goal:[7,4],ban:[5,6],limit:7}],dirs=['·','←','→','↑','↓'],dirDelta=[0,-1,1,-4,4]
function destination(s,k,d){let p=s.pos[k],q=p+dirDelta[d];return d===0?p:adj(p,4,3).includes(q)&&!s.ban.includes(q)?q:null}
function teamOK(s){let a=destination(s,0,s.plan[0]),b=destination(s,1,s.plan[1]);return a!==null&&b!==null&&a!==b&&!(a===s.pos[1]&&b===s.pos[0])}
add('sparrow-dispatch-teams','Sparrow Dispatch Teams','🐦','#c6d4eb','#526781','Coordinate two workers so they arrive together without collision.',
 'Choose a direction for each worker, then move both simultaneously. Stay, left, right, up or down. No walls, collisions or swaps. Green worker reaches green goal; violet worker reaches violet goal. Complete before shift limit.',
 l=>({...dup(teamLevels[l]),plan:[0,0],turn:0}),
 s=>board(4,range(12).map(i=>'<button disabled>'+ (s.pos[0]===i?'🟢':s.pos[1]===i?'🟣':s.ban.includes(i)?'×':s.goal[0]===i?'🌿':s.goal[1]===i?'🪻':'·')+'</button>'))+grid(5,...dirs.map((d,i)=>b('dir:0:'+i,'🟢'+d,destination(s,0,i)===null,s.plan[0]===i)))+grid(5,...dirs.map((d,i)=>b('dir:1:'+i,'🟣'+d,destination(s,1,i)===null,s.plan[1]===i)))+row(label('Steps',s.turn+'/'+s.limit),b('move','Move both'))+note('No collision or swap; markers match goal colors.'),
 (s,a)=>{if(a==='move'){if(!teamOK(s))return block(s,'Moves collide or swap.');s.pos=s.pos.map((_,k)=>destination(s,k,s.plan[k]));s.plan=[0,0];s.turn++;if(s.pos.every((x,k)=>x===s.goal[k]))return clear(s,'Both workers reached their destinations!');if(s.turn>=s.limit)return fail(s,'Shift limit reached.');return cue(s,'Team moved together.')}let [,k,d]=a.split(':').map(Number);if(destination(s,k,d)===null)return block(s,'Wall or boundary.');s.plan[k]=d;return cue(s,'Direction planned.','select')},
 l=>{let q=[[games[7].create(l),[]]],seen=new Set();for(let i=0;i<q.length;i++){let [s,p]=q[i];if(s.won)return p;if(s.done)continue;let key=s.pos.join(',');if(seen.has(key))continue;seen.add(key);for(let a=0;a<5;a++)for(let b0=0;b0<5;b0++){let t=dup(s);t.plan=[a,b0];if(!teamOK(t))continue;games[7].step(t,'move');q.push([t,[...p,'dir:0:'+a,'dir:1:'+b0,'move']])}}throw Error('Team path impossible')},s=>[['🟢',s.pos[0]===s.goal[0]?1:0,'Green'],['🟣',s.pos[1]===s.goal[1]?1:0,'Violet']])

// Assign the next job to either worker; each has a particular skill and
// stamina. Idle worker recovers while active worker tires. Plan handoffs.
const crewLevels=[
 {skills:[[2,1],[1,2]],jobs:[[0,2],[1,2],[0,1],[1,1],[0,2],[1,2]],fatigue:[0,0]},
 {skills:[[2,1],[1,2]],jobs:[[1,2],[1,1],[0,2],[0,1],[1,2],[0,2]],fatigue:[1,0]},
 {skills:[[2,2],[1,2]],jobs:[[0,2],[0,1],[1,2],[0,2],[1,2],[0,1]],fatigue:[0,1]}
],jobIcons=['🪵 Wood','🧺 Care']
const crewOK=(s,i)=>s.next<s.jobs.length&&s.skills[i][s.jobs[s.next][0]]>=s.jobs[s.next][1]&&s.fatigue[i]+s.jobs[s.next][1]<=4
add('hearthwood-shift-handoff','Hearthwood Shift Handoff','🤝','#e2b98f','#6f5e4e','Share six tasks between two helpers without exhaustion.',
 'Each job lists specialty and effort 1 or 2. Each helper has skill ratings for wood and care. The active helper gains the job effort as fatigue; the resting helper removes one fatigue. A helper needs enough skill and cannot exceed fatigue four. Choose who handles each job; do all six.',
 l=>({...dup(crewLevels[l]),next:0}),
 s=>grid(2,...s.skills.map((p,i)=>label(i?'🐇 Hare':'🦊 Fox','🪵'+p[0]+' 🧺'+p[1]+' · tired '+s.fatigue[i]+'/4')))+row(label('Next task',s.jobs[s.next]?jobIcons[s.jobs[s.next][0]]+' '+s.jobs[s.next][1]:'Done'),label('Coming',s.jobs.slice(s.next+1).map(j=>jobIcons[j[0]].split(' ')[0]+j[1]).join(' ')||'—'))+grid(2,b('crew:0','Fox handles',!crewOK(s,0)),b('crew:1','Hare handles',!crewOK(s,1)))+note('Inactive helper recovers one fatigue.'),
 (s,a)=>{let i=idx(a);if(!crewOK(s,i))return block(s,'Skill or stamina too low.');s.fatigue[i]+=s.jobs[s.next][1];s.fatigue[1-i]=Math.max(0,s.fatigue[1-i]-1);s.next++;if(s.next===6)return clear(s,'Every task done with a fair handoff!');if(!crewOK(s,0)&&!crewOK(s,1))return fail(s,'No helper can handle the next task.');return cue(s,'Task handed off.')},
 l=>solve(8,l,s=>range(2).flatMap(i=>crewOK(s,i)?['crew:'+i]:[]),7),s=>[['🦊',1-s.fatigue[0]/4,'Fox energy'],['🐇',1-s.fatigue[1]/4,'Hare energy']])
// Pickup/drop-off precedence with capacity and travel time. Routes are
// tiny graphs with known loads; collect only at origin, deliver at destination.
const cartLevels=[
 {orders:[[1,4],[2,0],[3,5]],ban:[7],limit:12},
 {orders:[[3,0],[1,5],[4,2]],ban:[6],limit:12},
 {orders:[[2,4],[5,0],[1,3]],ban:[7],limit:13}
],cartIcon=['📕','📘','📗']
const cartLoad=s=>s.orders.filter(o=>o.where==='cart').length
add('cranberry-pickup-cart','Cranberry Pickup Cart','🛒','#edb5be','#735660','Collect and deliver three parcels with a two-slot cart.',
 'Move orthogonally around the eight-square village except blocked squares. Parcels mark their pickup and delivery squares. Pick up parcels at your current location (cart holds two), and matching destinations unload automatically. Every move costs one travel unit. Finish all deliveries within the allowance.',
 l=>({orders:cartLevels[l].orders.map(([a,z])=>({a,z,where:'source'})),ban:cartLevels[l].ban,limit:cartLevels[l].limit,pos:0,turn:0}),
 s=>board(4,range(8).map(i=>b('go:'+i,(i===s.pos?'🛒':s.ban.includes(i)?'×':s.orders.map((o,k)=>o.where==='source'&&o.a===i?cartIcon[k]+'↑':o.where!=='done'&&o.z===i?cartIcon[k]+'↓':'').join('')||'·'),!adj(s.pos,4,2).includes(i)||s.ban.includes(i))))+grid(3,...s.orders.map((o,i)=>b('pick:'+i,cartIcon[i]+' '+(o.where==='source'?'Pick up':o.where==='cart'?'On cart':'✓'),o.where!=='source'||o.a!==s.pos||cartLoad(s)>=2)))+row(label('Load',cartLoad(s)+'/2'),label('Moves',s.turn+'/'+s.limit))+note('↑ Pickup · ↓ delivery. Drop-off is automatic.'),
 (s,a)=>{let i=idx(a);if(a.startsWith('pick:')){let o=s.orders[i];if(o.where!=='source'||o.a!==s.pos||cartLoad(s)>=2)return block(s,'Pickup unavailable.');o.where='cart';return cue(s,'Parcel collected.')}if(!adj(s.pos,4,2).includes(i)||s.ban.includes(i))return block(s,'Road unavailable.');s.pos=i;s.turn++;for(let o of s.orders)if(o.where==='cart'&&o.z===i)o.where='done';if(s.orders.every(o=>o.where==='done'))return clear(s,'All three parcels delivered!');if(s.turn>=s.limit)return fail(s,'Travel allowance ended.');return cue(s,'Cart moved.')},
 l=>{let q=[[games[9].create(l),[]]],seen=new Set();for(let i=0;i<q.length;i++){let [s,p]=q[i];if(s.won)return p;if(s.done)continue;let k=JSON.stringify([s.pos,s.orders.map(x=>x.where),s.turn]);if(seen.has(k))continue;seen.add(k);for(let a of [...s.orders.flatMap((o,j)=>o.where==='source'&&o.a===s.pos&&cartLoad(s)<2?['pick:'+j]:[]),...adj(s.pos,4,2).filter(j=>!s.ban.includes(j)).map(j=>'go:'+j)]){let t=dup(s);games[9].step(t,a);q.push([t,[...p,a]])}}throw Error('Cart route impossible')},s=>[['🛒',cartLoad(s)/2,'Load'],['📦',s.orders.filter(o=>o.where==='done').length/3,'Delivered']])
// Fictional runoff network: water moves downhill through three basins after
// local drains discharge, overflow cascades. Clear clogged drains with two
// maintenance tokens; forecast makes timing and choice consequential.
const stormLevels=[
 {water:[1,1,2],rain:[[3,0,1],[0,3,1],[1,0,2]],clear:[false,true,false],tokens:1,goal:2},
 {water:[2,1,1],rain:[[2,1,1],[1,3,0],[0,1,3]],clear:[true,false,false],tokens:1,goal:2},
 {water:[1,2,1],rain:[[1,2,1],[3,0,0],[0,2,5]],clear:[false,false,true],tokens:1,goal:2}
]
function runoff(s){let n=s.water.map((v,i)=>v+s.rain[s.day][i]);for(let i=0;i<3;i++){if(s.clear[i])n[i]=Math.max(0,n[i]-2);if(n[i]>4){let over=n[i]-4;n[i]=4;if(i===2)return null;n[i+1]+=over}}return n}
add('sundrop-storm-drains','Sundrop Storm Drains','🌦️','#a8d7db','#496d79','Maintain a three-basin abstract runoff model through storms.',
 'Fictional water board, not drainage advice. Each storm adds its forecast rain to three downhill basins. A cleared drain removes two units locally. Overflow above four spills to the next basin; overflow at the final basin loses the round. Clear one clogged drain at any time. Finish three storms without overflow downstream.',
 l=>({...dup(stormLevels[l]),day:0}),
 s=>grid(3,...s.water.map((n,i)=>label('Basin '+(i+1),n+'/4 '+(s.clear[i]?'✓':'×'))))+grid(3,...(s.rain[s.day]||[0,0,0]).map((n,i)=>label('Rain '+(i+1),'+'+n)))+grid(3,...s.clear.map((v,i)=>b('clear:'+i,'Clear '+(i+1),v||!s.tokens)))+row(label('Storm',s.day+'/3'),b('rain','Advance storm'))+note('Cleared drains remove 2; spill flows 1 → 2 → 3.'),
 (s,a)=>{if(a.startsWith('clear:')){let i=idx(a);if(s.clear[i]||!s.tokens)return block(s,'Drain already clear or token used.');s.clear[i]=true;s.tokens--;return cue(s,'Drain cleared.')}let n=runoff(s);s.day++;if(!n)return fail(s,'Final basin overflowed.');s.water=n;if(s.day===3)return clear(s,'All storms passed within the model limits!');return cue(s,'Storm passed.')},
 l=>solve(10,l,s=>['rain',...s.clear.flatMap((v,i)=>!v&&s.tokens?['clear:'+i]:[])],5),s=>[['🌦️',s.day/3,'Storms'],['💧',sum(s.water)/12,'Stored water']])
// Shared nursery tray stages: sow seeds of either variety into two slots.
// Germination time advances after every action. Ready seedlings must transfer
// to the garden to free capacity; goal mix and deadline vary.
const seedLevels=[{goal:[2,1],duration:[2,3],limit:7},{goal:[1,2],duration:[2,3],limit:8},{goal:[2,2],duration:[2,2],limit:9}]
const seedNames=['🌼 Daisy','🌷 Tulip']
add('violet-seedling-trays','Violet Seedling Trays','🌱','#c8dca9','#5a6f52','Cycle two nursery trays to produce the right seedling mix.',
 'Sow one seed into an empty tray, transplant one ready seedling, or wait. Every action advances germination by one tick, including the new seed. Varieties have different growth lengths. Seedlings occupy trays until transplanted. Complete the requested mix within the action allowance.',
 l=>({...dup(seedLevels[l]),trays:[null,null],made:[0,0],tick:0}),
 s=>grid(2,...s.trays.map((v,i)=>label('Tray '+(i+1),v?seedNames[v.kind]+' '+v.age+'/'+s.duration[v.kind]:'Empty'))) +grid(2,...range(2).map(i=>b('transplant:'+i,'Transplant '+(i+1),!s.trays[i]||s.trays[i].age<s.duration[s.trays[i].kind])))+grid(2,...seedNames.map((n,i)=>b('sow:'+i,'Sow '+n,s.trays.every(Boolean))))+row(label('Seedlings',s.made.map((n,i)=>n+'/'+s.goal[i]).join(' · ')),label('Ticks',s.tick+'/'+s.limit),b('wait','Wait'))+note('All occupied trays grow after each action.'),
 (s,a)=>{if(a.startsWith('sow:')){let i=s.trays.indexOf(null);if(i<0)return block(s,'No empty tray.');s.trays[i]={kind:idx(a),age:0};}else if(a.startsWith('transplant:')){let i=idx(a),v=s.trays[i];if(!v||v.age<s.duration[v.kind])return block(s,'Not ready.');s.made[v.kind]++;s.trays[i]=null;}s.tick++;for(let v of s.trays)if(v)v.age=Math.min(s.duration[v.kind],v.age+1);if(s.goal.every((n,i)=>s.made[i]>=n))return clear(s,'The nursery delivered its seedling mix!');if(s.tick>=s.limit)return fail(s,'Nursery timer ended.');return cue(s,'One growing tick.')},
 l=>solve(11,l,s=>[...range(2).flatMap(i=>s.trays[i]&&s.trays[i].age>=s.duration[s.trays[i].kind]?['transplant:'+i]:[]),...(s.trays.includes(null)?['sow:0','sow:1']:[]),'wait'],11),s=>[['🌱',sum(s.made)/sum(s.goal),'Transplanted'],['🪴',s.trays.filter(Boolean).length/2,'Occupied']])
// Recipe substitutions jointly allocate finite resources. Standard and
// alternate recipes consume different combinations; satisfy every order.
const subNames=['🍎','🍐','🍓','🌾'],subLabels=['Apple tart','Fruit bowl','Berry loaf'],subs=[
 {stock:[3,2,2,3],options:[[[2,0,0,1],[0,2,0,1]],[[1,1,0,0],[0,1,1,0]],[[0,0,2,2],[1,0,1,2]]]},
 {stock:[2,3,1,4],options:[[[2,0,0,1],[0,2,0,2]],[[1,1,0,0],[0,1,1,0]],[[0,0,2,2],[1,0,1,2]]]},
 {stock:[1,3,3,2],options:[[[2,0,0,1],[0,2,0,1]],[[1,1,0,0],[0,1,1,0]],[[0,0,2,1],[1,0,1,2]]]}
],recipeText=v=>v.map((n,i)=>n?subNames[i]+n:'').filter(Boolean).join(' '),subOK=(s,o,k)=>!s.doneOrders.includes(o)&&s.options[o][k].every((v,i)=>s.stock[i]>=v)
add('nectar-recipe-substitutes','Nectar Recipe Substitutes','🍓','#e7c29c','#6d5e4a','Choose flexible recipe variants to fulfill three fictional orders.',
 'Each order can be produced with either shown ingredient combination. Making an order consumes its ingredients. Choose recipes carefully so enough stock remains for all three. This is a fictional resource puzzle, not real cooking instructions.',
 l=>({...dup(subs[l]),doneOrders:[]}),
 s=>grid(4,...s.stock.map((n,i)=>label(subNames[i],n)))+s.options.map((rs,o)=>row(label(subLabels[o],s.doneOrders.includes(o)?'Done ✓':'Choose variant'),...rs.map((r,k)=>b('cook:'+o+':'+k,recipeText(r),!subOK(s,o,k))))).join('')+note('Each order can use either recipe.'),
 (s,a)=>{let [,o,k]=a.split(':').map(Number);if(!subOK(s,o,k))return block(s,'Missing ingredients or completed.');s.stock=s.stock.map((n,i)=>n-s.options[o][k][i]);s.doneOrders.push(o);if(s.doneOrders.length===3)return clear(s,'All three creative orders completed!');if(!s.options.some((rs,o)=>rs.some((_,k)=>subOK(s,o,k))))return fail(s,'Remaining orders have no available recipe.');return cue(s,'Recipe completed.')},
 l=>solve(12,l,s=>s.options.flatMap((rs,o)=>rs.flatMap((_,k)=>subOK(s,o,k)?['cook:'+o+':'+k]:[])),4),s=>[['🍓',sum(s.stock)/10,'Ingredients'],['🍽️',s.doneOrders.length/3,'Orders']])
// Signs route three groups into two intermediate passages and then exits.
// Shared passage capacities constrain routing; assignment signs control whole
// groups at once, not individual visitors.
const signLevels=[{groups:[2,3,1],cap:[4,4],goal:[3,3]},{groups:[1,3,2],cap:[3,4],goal:[4,2]},{groups:[2,2,3],cap:[4,4],goal:[3,4]}]
function signFlow(s){let mid=[0,0],out=[0,0];s.groups.forEach((n,i)=>mid[s.first[i]]+=n);mid.forEach((n,i)=>out[s.second[i]]+=n);return {mid,out}}
add('rosewood-signpost-flow','Rosewood Signpost Flow','🪧','#b9d6c0','#536d60','Arrange shared signposts to direct visitor groups to two exits.',
 'Each entrance group follows its sign to passage X or Y. Both passages then follow their own sign to exit A or B. Toggle any sign. Each passage must stay within its capacity; exits need the exact requested group totals. All group members follow the same signs.',
 l=>({...dup(signLevels[l]),first:[0,0,0],second:[0,1]}),
 s=>grid(3,...s.first.map((v,i)=>b('first:'+i,'In '+(i+1)+' ('+s.groups[i]+') → '+(v?'Y':'X'))))+grid(2,...s.second.map((v,i)=>b('second:'+i,(i?'Y':'X')+' → '+(v?'B':'A'))))+grid(2,...signFlow(s).mid.map((n,i)=>label(i?'Passage Y':'Passage X',n+'/'+s.cap[i])))+grid(2,...signFlow(s).out.map((n,i)=>label(i?'Exit B':'Exit A',n+'/'+s.goal[i])))+row(b('open','Open the paths')),
 (s,a)=>{if(a==='open'){let f=signFlow(s);return f.mid.every((v,i)=>v<=s.cap[i])&&f.out.every((v,i)=>v===s.goal[i])?clear(s,'Every visitor group reached its planned exit!'):block(s,'Check passage capacity and exact exit totals.')}let i=idx(a);if(a.startsWith('first:'))s.first[i]=1-s.first[i];else s.second[i]=1-s.second[i];return cue(s,'Signpost switched.','select')},
 l=>{let s=games[13].create(l);for(let n=0;n<32;n++){let a=range(3).map(i=>n>>i&1),b0=range(2).map(i=>n>>(i+3)&1);let t={...s,first:a,second:b0},f=signFlow(t);if(f.mid.every((v,i)=>v<=s.cap[i])&&f.out.every((v,i)=>v===s.goal[i]))return [...a.flatMap((v,i)=>v!==s.first[i]?['first:'+i]:[]),...b0.flatMap((v,i)=>v!==s.second[i]?['second:'+i]:[]),'open']}throw Error('Signs impossible')},s=>[['🪧',signFlow(s).mid.filter((n,i)=>n<=s.cap[i]).length/2,'Passages'],['👥',signFlow(s).out.filter((n,i)=>n===s.goal[i]).length/2,'Exits']])
// Delayed climate controller: today's command affects next period only.
// Forecast disturbances, temperature bounds and finite actuator energy force
// anticipatory decisions (abstract model, not real engineering advice).
const climates=[{temp:4,drift:[1,2,-1,-2,1],budget:3},{temp:4,drift:[-1,-2,2,1,0],budget:3},{temp:3,drift:[1,2,1,-2,-1],budget:3}]
add('cedar-climate-vault','Cedar Climate Vault','🌡️','#a9d7e0','#4b6d75','Anticipate temperature changes using a delayed climate control.',
 'Abstract climate simulation. At each period, temperature changes by the forecast drift plus the previous command (heat +2, cool −2, hold 0). Choose today’s command for the following period. Every heating/cooling order uses one energy unit. Keep temperature between 2 and 6 and finish at 3–5.',
 l=>({...dup(climates[l]),pending:0,slot:0}),
 s=>row(label('Temperature',s.temp+' (2–6)'),label('Pending',s.pending>0?'+2':s.pending<0?'−2':'0'))+grid(5,...s.drift.map((v,i)=>label('P'+(i+1),i<s.slot?'✓':(v>=0?'+':'')+v)))+grid(3,b('heat','Heat next',!s.budget),b('hold','Hold'),b('cool','Cool next',!s.budget))+row(label('Energy',s.budget),label('Period',s.slot+'/5'))+note('Current drift + pending command happen before your new order.'),
 (s,a)=>{let cmd=a==='heat'?2:a==='cool'?-2:0;if(cmd&&!s.budget)return block(s,'No energy.');s.temp+=s.drift[s.slot]+s.pending;s.pending=cmd;if(cmd)s.budget--;s.slot++;if(s.temp<2||s.temp>6)return fail(s,'Temperature left the safe model range.');if(s.slot===5)return s.temp>=3&&s.temp<=5?clear(s,'Stable vault throughout the forecast!'):fail(s,'Final temperature target missed.');return cue(s,'Climate period advanced.')},
 l=>solve(14,l,s=>['hold',...(s.budget?['heat','cool']:[])],6),s=>[['🌡️',s.temp/6,'Temperature'],['⚡',s.budget/3,'Energy']])
// Quality control: clearly damaged or explicitly marked batches can be
// accepted/rejected without test. Uncertain hidden stamp requires inspection.
// Testing tokens limited; all decisions must match the visible rule.
const qualityLevels=[
 [{seal:true,stamp:true,known:true},{seal:false,stamp:true,known:false},{seal:true,stamp:false,known:false},{seal:true,stamp:true,known:false},{seal:false,stamp:false,known:true}],
 [{seal:false,stamp:true,known:false},{seal:true,stamp:true,known:false},{seal:true,stamp:false,known:true},{seal:true,stamp:false,known:false},{seal:true,stamp:true,known:true}],
 [{seal:true,stamp:false,known:false},{seal:false,stamp:false,known:false},{seal:true,stamp:true,known:true},{seal:true,stamp:true,known:false},{seal:false,stamp:true,known:true}]
]
add('fable-quality-sampling','Fable Quality Sampling','🔎','#e7d1b0','#6a6656','Sort five batches correctly using just two inspections.',
 'A good fictional parcel batch needs both an intact seal and a verified stamp. Some stamp results are hidden; inspect to reveal one, using a scarce token. Obvious damaged seals or known invalid stamps need no inspection. Accept good batches, reject defective batches, and classify all five correctly.',
 l=>({batches:dup(qualityLevels[l]),next:0,tokens:2,accepted:0,rejected:0}),
 s=>row(label('Batch '+Math.min(s.next+1,5)+'/5',s.batches[s.next]?(s.batches[s.next].seal?'Seal intact':'Seal damaged'):'Done'),label('Stamp',s.batches[s.next]?(s.batches[s.next].known?(s.batches[s.next].stamp?'Verified':'Invalid'):'Unknown'):'Done'))+row(label('Tests',s.tokens),label('Accepted',s.accepted),label('Rejected',s.rejected))+grid(3,b('inspect','Inspect',!s.tokens||s.batches[s.next]?.known),b('good','Accept'),b('bad','Reject'))+note('Accept only intact + verified. Reject otherwise.'),
 (s,a)=>{let v=s.batches[s.next];if(a==='inspect'){if(!s.tokens||v.known)return block(s,'No useful inspection.');s.tokens--;v.known=true;return cue(s,'Stamp result revealed.','select')}if(v.seal&&!v.known)return block(s,'Intact but unknown stamp: inspect before decision.');let good=v.seal&&v.stamp;if((a==='good')!==good)return fail(s,'A batch was classified incorrectly.');if(good)s.accepted++;else s.rejected++;s.next++;if(s.next===5)return clear(s,'Every batch classified correctly!');return cue(s,'Batch sorted.')},
 l=>{let s=games[15].create(l),p=[];for(let v of s.batches){if(v.seal&&!v.known)p.push('inspect');p.push(v.seal&&v.stamp?'good':'bad')}return p},s=>[['🔎',s.tokens/2,'Tests'],['📦',s.next/5,'Sorted']])
export {games};export const byId=Object.fromEntries(games.map(x=>[x.id,x]))

