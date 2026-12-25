import {btn as b,row,grid,label,note,meter,clamp,range,clear,fail,block,cue,esc} from './kit.mjs'
const games=[],add=(id,name,icon,a,bg,intro,rules,create,render,step,route,art)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route,art}),dup=x=>structuredClone(x),sum=x=>x.reduce((a,b)=>a+b,0),idx=a=>+a.split(':')[1],adj=(i,w,h)=>[i%w?i-1:-1,i%w<w-1?i+1:-1,i>=w?i-w:-1,i<w*(h-1)?i+w:-1].filter(x=>x!==-1)
const board=(w,x)=>'<div class="board" style="--n:'+w+'">'+x.join('')+'</div>'
function path(s,step,actions,max=24){let seen=new Set();function f(s,p){if(s.won)return p;if(s.done||p.length>=max)return null;let k=JSON.stringify({...s,msg:undefined})+'|'+p.length;if(seen.has(k))return null;seen.add(k);for(let a of actions(s)){let t=dup(s),r=step(t,a);if(r==='blocked'&&!t.done)continue;let q=f(t,[...p,a]);if(q)return q}return null}let p=f(s,[]);if(!p)throw Error('No solution');return p}
const solve=(i,l,acts,max)=>path(games[i].create(l),games[i].step,acts,max)
function shortest(i,l,acts,max=20){let q=[[games[i].create(l),[]]],seen=new Set();for(let k=0;k<q.length;k++){let [s,p]=q[k];if(s.won)return p;if(s.done||p.length>=max)continue;let key=JSON.stringify({...s,msg:undefined});if(seen.has(key))continue;seen.add(key);for(let a of acts(s)){let t=dup(s),r=games[i].step(t,a);if(r!=='blocked'||t.done)q.push([t,[...p,a]])}}throw Error('No short path')}

// Rival resource placement: the owl chooses the best remaining site by
// resource yield plus a bonus for its least stocked resource. Denial matters.
const siteNames=['🪵 Wood','🧵 Fiber','🪨 Stone'],siteLevels=[
 [[3,2,2],[1,3,2],[2,2,3],[3,1,2],[2,3,1]],
 [[2,3,2],[3,1,2],[2,2,3],[1,3,2],[3,2,1]],
 [[3,2,1],[2,3,2],[1,2,3],[2,1,3],[3,3,1]]
],siteScore=(s,v,i)=>v[i]+(s.rival[i]===Math.min(...s.rival)?1:0)
add('alder-worker-duel','Alder Worker Duel','🦊','#c3d69d','#5a6e4f','Claim resource sites before the owl and build a balanced collection.',
 'Five days of shared worker placement. Choose one resource site and collect its shown yield. Owl then claims the highest remaining yield, with +1 priority for its least stocked resource; ties go left to right. Finish with at least two units of every resource and total resources at least the owl’s.',
 l=>({yields:siteLevels[l],you:[0,0,0],rival:[0,0,0],last:-1,day:0}),
 s=>grid(3,...s.you.map((v,i)=>label(siteNames[i],v+' / Owl '+s.rival[i])))+grid(3,...(s.yields[s.day]||[0,0,0]).map((v,i)=>b('site:'+i,siteNames[i].split(' ')[0]+' +'+v,s.day===5)))+row(label('Your total',sum(s.you)),label('Owl total',sum(s.rival)),label('Day',s.day+'/5'))+note(s.last<0?'Owl prefers yield plus least-stocked bonus.':'Owl last chose '+siteNames[s.last]),
 (s,a)=>{let i=idx(a),v=s.yields[s.day];s.you[i]+=v[i];let j=range(3).filter(x=>x!==i).sort((a,b)=>siteScore(s,v,b)-siteScore(s,v,a)||a-b)[0];s.rival[j]+=v[j];s.last=j;s.day++;if(s.day===5)return s.you.every(n=>n>=2)&&sum(s.you)>=sum(s.rival)?clear(s,'A balanced collection won the day!'):fail(s,'Balance the three resources while pacing owl.');return cue(s,'Two workers gathered supplies.')},
 l=>solve(0,l,s=>range(3).map(i=>'site:'+i),6),s=>[['🦊',sum(s.you)/15,'Your stock'],['🦉',sum(s.rival)/15,'Owl stock']])
// Rotating resource draft against a deterministic rival who removes one card
// per turn. The player must anticipate which cards will vanish.
const cards=['🌰','🍎','🌼'],draftLevels=[
 {deck:[[2,0,0],[0,2,0],[0,0,2],[1,1,0],[1,0,1],[0,1,1],[2,0,0],[0,2,0],[0,0,2],[1,1,0],[0,1,1],[1,0,1]],pref:0,goal:[2,2,2]},
 {deck:[[0,2,0],[0,0,2],[2,0,0],[0,1,1],[1,1,0],[1,0,1],[0,2,0],[2,0,0],[0,0,2],[1,0,1],[0,1,1],[1,1,0]],pref:2,goal:[2,2,2]},
 {deck:[[0,0,2],[2,0,0],[0,2,0],[1,0,1],[0,1,1],[1,1,0],[0,0,2],[2,0,0],[0,2,0],[0,1,1],[1,1,0],[1,0,1]],pref:1,goal:[2,2,2]}
]
const cardText=a=>a.map((v,i)=>v?cards[i]+v:'').filter(Boolean).join(' ')
add('hazelnut-shared-draft','Hazelnut Shared Draft','🌰','#e8c99a','#6b5f4b','Draft a balanced woodland basket before the squirrel claims a card.',
 'Choose one card from a three-card market. Squirrel immediately takes a remaining card with the most of its preferred resource (ties left first). Both are replaced by the next deck cards. You have four drafts to reach two or more of every resource.',
 l=>({...dup(draftLevels[l]),tray:dup(draftLevels[l].deck.slice(0,3)),rest:dup(draftLevels[l].deck.slice(3)),stock:[0,0,0],rival:[0,0,0],turn:0,last:null}),
 s=>grid(3,...s.stock.map((v,i)=>label(cards[i],v+'/'+s.goal[i])))+grid(3,...s.tray.map((c,i)=>b('pick:'+i,cardText(c))))+row(label('Drafts',s.turn+'/4'),label('Squirrel favors',cards[s.pref]),label('Rival last',s.last?cardText(s.last):'—'))+note('Next deck: '+s.rest.slice(0,2).map(cardText).join(' · ')),
 (s,a)=>{let i=idx(a),v=s.tray.splice(i,1)[0];s.stock=s.stock.map((n,j)=>n+v[j]);if(s.tray.length){let j=range(s.tray.length).sort((a,b)=>s.tray[b][s.pref]-s.tray[a][s.pref]||a-b)[0],r=s.tray.splice(j,1)[0];s.last=r;s.rival=s.rival.map((n,k)=>n+r[k])}while(s.tray.length<3&&s.rest.length)s.tray.push(s.rest.shift());s.turn++;if(s.turn===4)return s.goal.every((v,i)=>s.stock[i]>=v)?clear(s,'A lovely balanced basket!'):fail(s,'Some resource target remained short.');return cue(s,'Cards drafted and market refilled.')},
 l=>solve(1,l,s=>s.tray.map((_,i)=>'pick:'+i),5),s=>[['🌰',sum(s.stock)/8,'Basket'],['🐿️',sum(s.rival)/8,'Squirrel']])
// Area majority economy: rival responds to player placements, preferring
// immediate majority changes; territory point weights are different.
const majorityLevels=[{weights:[4,3,2],rivalStart:[0,1,0],youStart:[0,0,1],rounds:6},{weights:[3,5,2],rivalStart:[0,0,1],youStart:[1,0,0],rounds:6},{weights:[2,3,5],rivalStart:[1,0,0],youStart:[0,1,0],rounds:6}]
function majorScore(s,k){return sum(s.weights.map((w,i)=>s[k][i]>s[k==='you'?'rival':'you'][i]?w:0))}
function aiMajor(s){return range(3).sort((a,b)=>{let score=i=>(s.rival[i]+1>s.you[i]&&s.rival[i]<=s.you[i]?100:0)+(s.rival[i]+1===s.you[i]?30:0)+s.weights[i]*2-s.rival[i];return score(b)-score(a)||a-b})[0]}
add('bramble-meadow-majorities','Bramble Meadow Majorities','🌻','#dbe1a5','#63734e','Allocate six helpers to win weighted meadow majorities.',
 'Place one blue helper in a meadow every round. Red rival responds, preferring a move that creates a majority, then a tie, then higher value and fewer own helpers. At the end, each meadow scores its shown stars only for the side with more helpers. Tied meadows score zero. Beat the rival.',
 l=>({...dup(majorityLevels[l]),you:majorityLevels[l].youStart.slice(),rival:majorityLevels[l].rivalStart.slice(),turn:0,last:-1}),
 s=>grid(3,...s.weights.map((w,i)=>b('meadow:'+i,'🌼 '+w+'★ · 🔵'+s.you[i]+' 🔴'+s.rival[i])))+row(label('Blue score',majorScore(s,'you')),label('Red score',majorScore(s,'rival')),label('Round',s.turn+'/'+s.rounds))+note(s.last<0?'Rival prefers new majorities, ties, then value.':'Red last placed in meadow '+(s.last+1)),
 (s,a)=>{s.you[idx(a)]++;let i=aiMajor(s);s.rival[i]++;s.last=i;s.turn++;if(s.turn===s.rounds)return majorScore(s,'you')>majorScore(s,'rival')?clear(s,'Blue won the meadow majority!'):fail(s,'Red defended more meadow value.');return cue(s,'Both helpers placed.')},
 l=>solve(2,l,s=>range(3).map(i=>'meadow:'+i),7),s=>[['🔵',majorScore(s,'you')/sum(s.weights),'Blue'],['🔴',majorScore(s,'rival')/sum(s.weights),'Red']])
// Spatial borough economy: preexisting forest and pond, four buildings are
// added in sequence. Each placement triggers production and household demand.
const boroughs=[{pond:0,forest:8,order:['F','H','W','H'],food:0,wood:0,goal:[3,4,2]},{pond:2,forest:6,order:['W','F','H','H'],food:0,wood:0,goal:[2,5,2]},{pond:6,forest:2,order:['F','W','H','H'],food:0,wood:0,goal:[3,5,2]}],building={F:'🌾 Farm',H:'🏠 Home',W:'🪵 Shop',P:'💧 Pond',T:'🌳 Forest'}
function produceBorough(s){let farms=0,wood=0,homes=0;for(let i=0;i<9;i++){let x=s.tiles[i];if(x==='F')farms+=adj(i,3,3).some(j=>s.tiles[j]==='P')?3:1;if(x==='W')wood+=adj(i,3,3).some(j=>s.tiles[j]==='T')?3:1;if(x==='H')homes++}return [farms,wood,homes]}
add('dove-borough-builder','Dove Borough Builder','🏘️','#c0d9ba','#526858','Grow a tiny borough using spatially productive buildings.',
 'Place four buildings in the given order on empty squares. After every placement farms beside the pond make three food (otherwise one), shops beside forest make three wood (otherwise one), and each home consumes one food. End with the visible food and wood targets, without shortages.',
 l=>({...dup(boroughs[l]),tiles:range(9).map(i=>i===boroughs[l].pond?'P':i===boroughs[l].forest?'T':null),next:0}),
 s=>board(3,s.tiles.map((v,i)=>b('place:'+i,v?building[v].split(' ')[0]:'·',v!==null||s.next===4)))+grid(3,label('Food',s.food+'/'+s.goal[0]),label('Wood',s.wood+'/'+s.goal[1]),label('Homes',produceBorough(s)[2]+'/'+s.goal[2]))+row(label('Next',building[s.order[s.next]]??'Done'),label('Coming',s.order.slice(s.next+1).map(c=>building[c].split(' ')[0]).join(' ')||'—'))+note('Farms near 💧; shops near 🌳.'),
 (s,a)=>{let i=idx(a);if(s.tiles[i]!==null)return block(s,'Plot occupied.');s.tiles[i]=s.order[s.next++];let [f,w,h]=produceBorough(s);s.food+=f-h;s.wood+=w;if(s.food<0)return fail(s,'Homes ran out of food.');if(s.next===4)return s.food>=s.goal[0]&&s.wood>=s.goal[1]&&h>=s.goal[2]?clear(s,'The productive borough is thriving!'):fail(s,'Resource target missed.');return cue(s,'Building produced its resources.')},
 l=>solve(3,l,s=>s.tiles.flatMap((v,i)=>v===null?['place:'+i]:[]),5),s=>[['🏘️',s.next/4,'Built'],['🌾',Math.min(1,s.food/s.goal[0]),'Food']])
// Two couriers have asymmetric speed and package capacity. Assign released
// jobs independently, then advance concurrent travel toward deadlines.
const relayLevels=[
 [[0,3,2,1],[0,4,3,2],[2,6,2,1],[3,7,2,2]],
 [[0,4,3,2],[1,4,2,1],[2,6,3,2],[3,6,2,1]],
 [[0,3,2,1],[1,5,4,2],[2,5,2,1],[4,8,3,2]]
],messengers=['🚲 Swift','🛒 Cart']
const tripTime=(j,k)=>Math.ceil(j[2]/(k===0?2:1))
function relayOK(s,j,k){let v=s.jobs[j];return s.state[j]===0&&s.time>=v[0]&&v[3]<=(k===0?1:2)&&s.busy[k]===null&&s.time+tripTime(v,k)<=v[1]}
add('pigeon-post-relay','Pigeon Post Relay','🕊️','#c1d7e8','#586f80','Dispatch two messengers with different speed and carrying capacity.',
 'Swift carries size-one parcels at two distance units/hour. Cart carries size-one or size-two at one distance unit/hour. Jobs show release, deadline, distance and size. Assign available jobs to free messengers, then advance one concurrent travel hour. Finish all jobs on time.',
 l=>({jobs:relayLevels[l],state:[0,0,0,0],busy:[null,null],time:0,sel:0}),
 s=>grid(2,...s.busy.map((j,k)=>b('sel:'+k,messengers[k]+' '+(j?'Busy '+j.left+'h':'Free'),!!j,s.sel===k)))+grid(2,...s.jobs.map(([a,d,dist,size],i)=>b('job:'+i,'Parcel '+(i+1)+' '+(s.state[i]===2?'✓':s.state[i]===1?'Moving':'R'+a+' D'+d+' · '+dist+'/' +size),!relayOK(s,i,s.sel))))+row(label('Hour',s.time),b('hour','Advance hour'))+note('Parcel labels: release/deadline · distance/size'),
 (s,a)=>{if(a.startsWith('sel:')){let k=idx(a);if(s.busy[k])return block(s,'Messenger busy.');s.sel=k;return cue(s,'Messenger selected.','select')}if(a.startsWith('job:')){let i=idx(a),k=s.sel;if(!relayOK(s,i,k))return block(s,'Assignment unavailable.');s.state[i]=1;s.busy[k]={job:i,left:tripTime(s.jobs[i],k)};if(!s.busy[1-k])s.sel=1-k;return cue(s,'Messenger dispatched.')}s.time++;for(let k=0;k<2;k++)if(s.busy[k]&&!--s.busy[k].left){s.state[s.busy[k].job]=2;s.busy[k]=null;s.sel=k}if(s.state.every(n=>n===2))return clear(s,'Every parcel delivered on time!');if(s.jobs.some((j,i)=>s.state[i]!==2&&s.time>=j[1]))return fail(s,'A parcel missed its deadline.');return cue(s,'Both messengers advanced.')},
 l=>solve(4,l,s=>[...range(4).flatMap(i=>relayOK(s,i,s.sel)?['job:'+i]:[]),...range(2).flatMap(k=>k!==s.sel&&!s.busy[k]?['sel:'+k]:[]),'hour'],18),s=>[['🚲',s.busy[0]?0:1,'Swift free'],['📦',s.state.filter(n=>n===2).length/4,'Delivered']])
// Limited information wildlife survey. Sensors count animals in marked zones;
// use four of six queries to identify a hidden three-cell arrangement.
const surveyZones=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8],[0,2,4,6,8],[0,1,2,6,7,8],[0,3,6],[2,5,8]],surveyTargets=[[0,4,8],[1,3,7],[2,5,6]]
const surveyCount=(cells,zone)=>cells.filter(i=>zone.includes(i)).length
function allThree(){let v=[];for(let a=0;a<9;a++)for(let b0=a+1;b0<9;b0++)for(let c=b0+1;c<9;c++)v.push([a,b0,c]);return v}
function surveyPossible(s,qs=s.queries){return allThree().filter(t=>qs.every(i=>surveyCount(t,surveyZones[i])===surveyCount(s.target,surveyZones[i])))}
add('wren-survey-reserve','Wren Survey Reserve','🔭','#c4d8ab','#647454','Identify three nesting sites using only four wildlife counts.',
 'The hidden board has exactly three nests. Use up to four observation zones. Each zone lists numbered cells and reports how many nests lie inside. Deduce and mark exactly three cells, then submit your survey. The zone numbers use row-major cells 1–9.',
 l=>({target:surveyTargets[l],queries:[],marked:[],limit:4}),
 s=>board(3,range(9).map(i=>b('mark:'+i,(s.marked.includes(i)?'🪺 ':'')+(i+1),false,s.marked.includes(i))))+grid(4,...surveyZones.map((z,i)=>b('scan:'+i,z.map(x=>x+1).join('·')+(s.queries.includes(i)?' = '+surveyCount(s.target,z):' ?'),s.queries.includes(i)||s.queries.length===s.limit)))+row(label('Counts',s.queries.length+'/'+s.limit),b('submit','Submit survey'))+note('Zones use numbered board cells; counts only.'),
 (s,a)=>{if(a==='submit')return s.marked.length===3&&s.target.every(i=>s.marked.includes(i))?clear(s,'All three nests identified!'):block(s,'Survey does not match the hidden sites.');let i=idx(a);if(a.startsWith('scan:')){if(s.queries.includes(i)||s.queries.length===s.limit)return block(s,'Count unavailable.');s.queries.push(i);return cue(s,'Observation counted.')}s.marked=s.marked.includes(i)?s.marked.filter(x=>x!==i):s.marked.length<3?[...s.marked,i]:s.marked;return cue(s,'Tentative nest marked.','select')},
 l=>{let s=games[5].create(l);for(let n=0;n<256;n++){let qs=range(8).filter(i=>n>>i&1);if(qs.length<=4&&surveyPossible(s,qs).length===1)return [...qs.map(i=>'scan:'+i),...s.target.map(i=>'mark:'+i),'submit']}throw Error('Survey ambiguous')},s=>[['🔭',s.queries.length/4,'Counts'],['🪺',s.marked.length/3,'Marked']])
// Abstract compost process: batches must meet a carbon/green mix, then mature
// in one of two bins over time. New inputs and mature extraction share shifts.
const compostLevels=[{brown:4,green:2,goal:2,limit:10},{brown:6,green:3,goal:3,limit:15},{brown:4,green:2,goal:2,limit:11}]
function readyMix(v){return v.b===2&&v.g===1&&!v.cure}
add('mulberry-compost-cycle','Mulberry Compost Cycle','🍂','#c9d7a1','#5d6e50','Mix and mature two or three abstract compost batches.',
 'Fictional process model, not composting advice. Each bin batch needs exactly two brown units and one green unit. Starting cure matures after two shifts. Empty mature bins into stock to free them. Each add, cure, empty or wait action advances every curing batch. Complete the requested output.',
 l=>({...compostLevels[l],bins:[{b:0,g:0,cure:0},{b:0,g:0,cure:0}],doneB:0,turn:0,sel:0}),
 s=>grid(2,...s.bins.map((v,i)=>b('sel:'+i,'Bin '+(i+1)+' 🍂'+v.b+' 🌱'+v.g+' '+(v.cure?'Age '+v.cure:''),false,s.sel===i)))+grid(2,b('brown','Add brown',!s.brown||s.bins[s.sel].b===2||s.bins[s.sel].cure>0),b('green','Add green',!s.green||s.bins[s.sel].g===1||s.bins[s.sel].cure>0),b('cure','Start cure',!readyMix(s.bins[s.sel])),b('empty','Empty mature',s.bins[s.sel].cure<3))+row(label('Stock',s.doneB+'/'+s.goal),label('Shifts',s.turn+'/'+s.limit),b('wait','Wait'))+note('Cure starts at age 1; age 3 is ready. Raw 🍂'+s.brown+' 🌱'+s.green),
 (s,a)=>{if(a.startsWith('sel:')){s.sel=idx(a);return cue(s,'Bin selected.','select')}let v=s.bins[s.sel];if(a==='brown'||a==='green'){let k=a==='brown'?'b':'g',max=a==='brown'?2:1;if(!s[a]||v[k]===max||v.cure)return block(s,'Ingredient unavailable.');s[a]--;v[k]++}else if(a==='cure'){if(!readyMix(v))return block(s,'Mix incomplete.');v.cure=1;}else if(a==='empty'){if(v.cure<3)return block(s,'Not mature.');v.b=v.g=v.cure=0;s.doneB++}for(let x of s.bins)if(x.cure)x.cure=Math.min(3,x.cure+1);s.turn++;if(s.doneB>=s.goal)return clear(s,'All mature batches harvested!');if(s.turn>=s.limit)return fail(s,'Compost shifts ended.');return cue(s,'Maturation advanced.')},
 l=>solve(6,l,s=>{let v=s.bins[s.sel];return [...(s.brown&&v.b<2&&!v.cure?['brown']:[]),...(s.green&&v.g<1&&!v.cure?['green']:[]),...(readyMix(v)?['cure']:[]),...(v.cure>=3?['empty']:[]),'sel:'+(1-s.sel),'wait']},22),s=>[['🍂',s.doneB/s.goal,'Batches'],['🌱',s.turn/s.limit,'Shifts']])
// Shared energy microgrid: each household has an independent battery, local
// solar gain and mandatory demand. A transfer sends two units and delivers one.
const microLevels=[
 {energy:[3,0,3],sun:[[2,0,1],[0,2,0],[2,0,1]],load:[[2,1,1],[1,2,1],[2,1,1]],limit:3},
 {energy:[3,4,0],sun:[[1,1,0],[0,1,2],[2,0,0]],load:[[1,2,1],[1,2,1],[2,1,1]],limit:3},
 {energy:[4,0,4],sun:[[0,1,0],[2,0,1],[0,2,1]],load:[[2,2,1],[1,1,2],[1,2,1]],limit:3}
]
const microSun=s=>s.energy.map((n,i)=>Math.min(5,n+s.sun[s.day][i]))
function microInit(l){let s={...dup(microLevels[l]),day:0,moved:0,sel:0};s.energy=microSun(s);return s}
const sendOK=(s,i)=>i!==s.sel&&s.energy[s.sel]>=2&&s.energy[i]<5&&s.moved<2
add('sunrise-solar-cooperative','Sunrise Solar Cooperative','☀️','#f0d69b','#6e6d4d','Share energy between three households before each evening’s loads.',
 'Each day collects local solar energy into batteries (capacity five). Select a sending household and transfer two units to deliver one unit to another household. At most two transfers per day. Then pay mandatory house loads. Meet all three days without any battery becoming negative.',
 l=>microInit(l),
 s=>grid(3,...s.energy.map((v,i)=>b('sel:'+i,'🏠 '+(i+1)+' · '+v+'/5',false,s.sel===i)))+grid(3,...(s.load[s.day]||[0,0,0]).map((n,i)=>label('Load '+(i+1),n)))+grid(3,...range(3).map(i=>b('send:'+i,'Send → '+(i+1),!sendOK(s,i))))+row(label('Transfers',s.moved+'/2'),b('day','Pay loads'))+note('Send 2 → receive 1. Next sun: '+(s.sun[s.day+1]?.join('/')||'Last day')),
 (s,a)=>{if(a.startsWith('sel:')){s.sel=idx(a);return cue(s,'Sending home selected.','select')}if(a.startsWith('send:')){let i=idx(a);if(!sendOK(s,i))return block(s,'Transfer unavailable.');s.energy[s.sel]-=2;s.energy[i]++;s.moved++;return cue(s,'Energy shared.')}s.energy=s.energy.map((n,i)=>n-s.load[s.day][i]);s.day++;s.moved=0;if(s.energy.some(n=>n<0))return fail(s,'A household’s lights failed.');if(s.day===3)return clear(s,'Every home stayed powered!');s.energy=microSun(s);return cue(s,'Sun and evening loads advanced.')},
 l=>shortest(7,l,s=>['day',...range(3).flatMap(i=>sendOK(s,i)?['send:'+i]:[]),...range(3).flatMap(i=>i!==s.sel?['sel:'+i]:[])],14),s=>[['☀️',s.day/3,'Days'],['🔋',sum(s.energy)/15,'Stored energy']])

// Restore two disjoint habitat corridors with different plants. Existing nests
// count as habitat; choose which type each restored tile becomes. Budget and
// connectivity must fit simultaneously.
const corridorLevels=[
 {nests:[[0,3],[8,11]],ban:[5],budget:6},
 {nests:[[0,8],[3,11]],ban:[6],budget:6},
 {nests:[[1,10],[0,8]],ban:[7],budget:6}
]
function habitatConn(s,k){let start=s.nests[k][0],goal=s.nests[k][1],seen=new Set([start]),q=[start];for(let i of q)for(let j of adj(i,4,3))if(s.tiles[j]===k&&!seen.has(j)){seen.add(j);q.push(j)}return {connected:seen.has(goal),size:seen.size}}
const habitatCost=s=>s.tiles.filter((n,i)=>n>=0&&!s.nests.flat().includes(i)).length
add('chestnut-habitat-corridor','Chestnut Habitat Corridor','🌳','#b9d6a2','#577054','Restore two separate habitat corridors between marked nests.',
 'Two green nests need a continuous green corridor and two violet nests need a continuous violet corridor. Mark empty restoration plots green or violet, or remove them. Connections are orthogonal and the two habitats cannot share a square. Connect both pairs within budget, with each connected habitat at least four squares including its nests.',
 l=>({...dup(corridorLevels[l]),tiles:range(12).map(i=>corridorLevels[l].ban.includes(i)?-2:corridorLevels[l].nests.findIndex(a=>a.includes(i))),sel:0}),
 s=>board(4,s.tiles.map((v,i)=>b('tile:'+i,s.nests[0].includes(i)?'🟢★':s.nests[1].includes(i)?'🟣★':v===0?'🌿':v===1?'🪻':v===-2?'×':'·',v===-2||s.nests.flat().includes(i))))+row(b('kind:0','🌿 Green',false,s.sel===0),b('kind:1','🪻 Violet',false,s.sel===1))+grid(3,...range(2).map(k=>{let x=habitatConn(s,k);return label(k?'Violet':'Green',x.size+' '+(x.connected?'✓':'!'))}),label('Plots',habitatCost(s)+'/'+s.budget))+row(b('check','Open corridors')),
 (s,a)=>{if(a==='check'){let v=range(2).map(k=>habitatConn(s,k));return habitatCost(s)<=s.budget&&v.every(x=>x.connected&&x.size>=4)?clear(s,'Two thriving habitat corridors!'):block(s,'Check both connected areas and restoration budget.')}let i=idx(a);if(a.startsWith('kind:')){s.sel=i;return cue(s,'Habitat selected.','select')}if(s.nests.flat().includes(i)||s.tiles[i]===-2)return block(s,'Fixed plot.');s.tiles[i]=s.tiles[i]===s.sel?-1:s.sel;return cue(s,'Habitat plot adjusted.')},
 l=>{let s=games[8].create(l),free=range(12).filter(i=>s.tiles[i]===-1),result;function f(k){if(k===free.length){let a=range(2).map(i=>habitatConn(s,i));if(habitatCost(s)<=s.budget&&a.every(x=>x.connected&&x.size>=4))result=s.tiles.slice();return}for(let v of [-1,0,1]){s.tiles[free[k]]=v;f(k+1);if(result)return}}f(0);if(!result)throw Error('Corridor impossible');return [ ...range(2).flatMap(k=>['kind:'+k,...free.flatMap(i=>result[i]===k?['tile:'+i]:[])]),'check']},s=>[['🌿',Math.min(1,habitatConn(s,0).size/4),'Green'],['🪻',Math.min(1,habitatConn(s,1).size/4),'Violet']])
// Resource lock puzzle: jobs begin holding tools and request remaining tools;
// completing a job releases all held tools. Grant individual tokens; a poor
// grant can leave all jobs deadlocked despite enough total tools.
const locks=[
 {available:[1,1],held:[[1,0],[0,1],[1,1]],need:[[1,1],[2,0],[0,1]]},
 {available:[1,1],held:[[0,1],[1,0],[1,1]],need:[[2,0],[0,2],[1,0]]},
 {available:[2,0],held:[[1,0],[0,2],[1,1]],need:[[0,1],[1,0],[1,1]]}
]
function grantOK(s,j,k){return !s.doneJobs.includes(j)&&s.need[j][k]>0&&s.available[k]>0}
add('briar-resource-locks','Briar Resource Locks','🧰','#decea5','#676450','Allocate shared workshop tools without deadlocking the jobs.',
 'Each active job already holds some wood and thread tools. It needs the remaining quantities shown before finishing. Grant one available tool to a selected job. A completed job releases all tools it holds. Some grant orders strand unfinished jobs with no free tools. Complete every job.',
 l=>({...dup(locks[l]),doneJobs:[],sel:0}),
 s=>grid(3,...s.need.map((v,i)=>b('sel:'+i,'Job '+(i+1)+' '+(s.doneJobs.includes(i)?'✓':'Need '+v.join('/')),s.doneJobs.includes(i),s.sel===i)))+grid(2,label('Free 🪵',s.available[0]),label('Free 🧵',s.available[1]))+grid(2,b('grant:0','Grant 🪵',!grantOK(s,s.sel,0)),b('grant:1','Grant 🧵',!grantOK(s,s.sel,1)))+row(label('Holding for job',s.held[s.sel]?.join('/')??'—'),label('Completed',s.doneJobs.length+'/3'))+note('Completed job releases all held tools.'),
 (s,a)=>{let i=idx(a);if(a.startsWith('sel:')){if(s.doneJobs.includes(i))return block(s,'Job complete.');s.sel=i;return cue(s,'Job selected.','select')}let j=s.sel;if(!grantOK(s,j,i))return block(s,'Grant unavailable.');s.available[i]--;s.held[j][i]++;s.need[j][i]--;if(s.need[j].every(v=>!v)){s.doneJobs.push(j);s.available=s.available.map((v,k)=>v+s.held[j][k]);s.held[j]=[0,0];s.sel=range(3).find(k=>!s.doneJobs.includes(k))??j}if(s.doneJobs.length===3)return clear(s,'All jobs released their tools in a safe order!');if(!range(3).some(j=>range(2).some(k=>grantOK(s,j,k))))return fail(s,'Unfinished jobs are deadlocked.');return cue(s,'Resource granted.')},
 l=>shortest(9,l,s=>[...range(2).flatMap(k=>grantOK(s,s.sel,k)?['grant:'+k]:[]),...range(3).flatMap(i=>i!==s.sel&&!s.doneJobs.includes(i)?['sel:'+i]:[])],14),s=>[['🧰',s.doneJobs.length/3,'Completed'],['🪵',sum(s.available)/5,'Available']])
// Quadratic workstation assignment: moving any machine changes weighted
// travel between interacting pairs. Optimize total materials handling cost.
const benchSets=[
 {order:[3,0,1,2],flows:[[0,1,4],[0,2,3],[1,3,2],[2,3,4],[0,3,1]],layout:0,target:15},
 {order:[3,2,0,1],flows:[[0,1,3],[0,2,5],[1,3,4],[2,3,1],[1,2,1]],layout:0,target:15},
 {order:[2,0,3,1],flows:[[0,1,1],[0,2,4],[0,3,4],[1,2,2],[1,3,3]],layout:0,target:15}
],benchNames=['📦 Stock','🪚 Cutter','🧵 Loom','🎁 Pack']
const md=(a,b,w)=>Math.abs(a%w-b%w)+Math.abs(Math.floor(a/w)-Math.floor(b/w))
const benchCost=s=>sum(s.flows.map(([a,b,n])=>md(s.order.indexOf(a),s.order.indexOf(b),2)*n))
add('marigold-bench-layout','Marigold Bench Layout','🛠️','#dfc49d','#6c6151','Arrange four workshop stations to reduce material handling distance.',
 'Each pair of stations has a listed number of trips. A trip’s cost is the Manhattan distance between stations (row/column steps). Select two stations to swap positions in the 2×2 workshop. Reach the total weighted travel target.',
 l=>({...dup(benchSets[l]),sel:-1}),
 s=>board(2,s.order.map((v,i)=>b('slot:'+i,benchNames[v],false,s.sel===i)))+grid(3,...s.flows.map(([a,z,n])=>label(benchNames[a].split(' ')[0]+'→'+benchNames[z].split(' ')[0],n+' trips')))+row(label('Travel cost',benchCost(s)+' ≤'+s.target),b('check','Check layout'))+note('Distances 1 adjacent, 2 diagonal.'),
 (s,a)=>{if(a==='check')return benchCost(s)<=s.target?clear(s,'Materials flow efficiently through the workshop!'):block(s,'Travel cost still too high.');let i=idx(a);if(s.sel<0||s.sel===i){s.sel=i;return cue(s,'Station selected.','select')}[s.order[s.sel],s.order[i]]=[s.order[i],s.order[s.sel]];s.sel=-1;return cue(s,'Stations swapped.')},
 l=>shortest(10,l,s=>['check',...range(4).map(i=>'slot:'+i)],7),s=>[['🛠️',1-Math.min(benchCost(s),30)/30,'Efficiency'],['📦',Math.min(1,s.target/benchCost(s)),'Target']])
// Trail improvement network: choose two edge upgrades that change shortest
// paths for several real travelers. Goal minimizes total path cost, not just
// connectivity or capacity.
const trailSets=[
 {edges:[[0,1,4,2],[0,2,5,1],[1,2,3,1],[1,3,4,2],[2,4,3,1],[3,4,4,2]],trips:[[0,4],[0,3],[1,4]],target:14},
 {edges:[[0,1,5,1],[0,2,4,2],[1,2,2,1],[1,3,5,2],[2,4,5,1],[3,4,3,1]],trips:[[0,3],[0,4],[1,4]],target:13},
 {edges:[[0,1,3,1],[0,2,5,2],[1,2,4,1],[1,3,4,1],[2,4,4,2],[3,4,3,1]],trips:[[0,4],[0,3],[2,3]],target:13}
],spots=['🏡','🌳','🌾','🪺','🌉']
function distance(s,a,b){let d=Array(5).fill(99);d[a]=0;for(let i=0;i<4;i++)for(let [j,e] of s.edges.entries()){let [u,v,w,z]=e,c=s.up.includes(j)?z:w;if(d[u]+c<d[v])d[v]=d[u]+c;if(d[v]+c<d[u])d[u]=d[v]+c}return d[b]}
const trailCost=s=>sum(s.trips.map(([a,b])=>distance(s,a,b)))
add('hazel-trail-improvements','Hazel Trail Improvements','🥾','#c1d7a6','#506e58','Choose two trail upgrades to shorten the community’s walks.',
 'Each trail lists travel cost and its improved cost. Select at most two upgrades. Travelers always take the shortest available route between their endpoints, possibly via other stops. Reach the total shortest-path cost target for all three trips.',
 l=>({...dup(trailSets[l]),up:[]}),
 s=>grid(2,...s.edges.map(([a,z,w,v],i)=>b('edge:'+i,spots[a]+'—'+spots[z]+' '+w+'→'+v,false,s.up.includes(i))))+grid(3,...s.trips.map(([a,z])=>label(spots[a]+'→'+spots[z],distance(s,a,z))))+row(label('Total',trailCost(s)+' ≤'+s.target),label('Upgrades',s.up.length+'/2'),b('check','Check trails')),
 (s,a)=>{if(a==='check')return s.up.length<=2&&trailCost(s)<=s.target?clear(s,'Every community walk became shorter!'):block(s,'Total travel still too high.');let i=idx(a);if(s.up.includes(i))s.up=s.up.filter(x=>x!==i);else if(s.up.length<2)s.up.push(i);else return block(s,'Only two upgrades available.');return cue(s,'Trail plan adjusted.')},
 l=>{let s=games[11].create(l);for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){s.up=[i,j];if(trailCost(s)<=s.target)return ['edge:'+i,'edge:'+j,'check']}throw Error('Trails impossible')},s=>[['🥾',Math.min(1,s.target/trailCost(s)),'Travel'],['🌉',s.up.length/2,'Upgrades']])
// Transportation assignment: each whole visitor group chooses a shelter with
// limited capacity, and per-person route length determines combined cost.
const shelterSets=[
 {sizes:[3,2,3,2],cap:[4,4,3],dist:[[1,3,4],[3,1,2],[2,4,1],[1,2,3]],goal:16},
 {sizes:[2,3,2,3],cap:[4,3,4],dist:[[1,4,2],[2,1,3],[3,2,1],[1,3,2]],goal:15},
 {sizes:[3,3,2,2],cap:[3,4,4],dist:[[1,2,3],[2,1,4],[2,3,1],[3,1,2]],goal:15}
]
const shelterOK=(s,i)=>s.cap[i]>=s.sizes[s.next]
add('rainy-day-shelter-assignment','Rainy Day Shelter Assignment','☔','#b8d5e7','#50667a','Guide four groups into comfortable shelters with short walking distances.',
 'Each group has a size and three possible walking distances. Assign the whole group to one shelter with enough remaining space. Walking cost equals group size times its distance. Seat all groups and keep combined walking cost within the target.',
 l=>({...dup(shelterSets[l]),next:0,cost:0}),
 s=>grid(3,...s.cap.map((v,i)=>b('shelter:'+i,'🏠 '+(i+1)+' '+v+' free / '+(s.dist[s.next]?.[i]??0)+' steps',!shelterOK(s,i))))+row(label('Group '+Math.min(s.next+1,4),s.sizes[s.next]??'Done'),label('Cost',s.cost+'/'+s.goal))+note('Whole group × distance. Coming: '+s.sizes.slice(s.next+1).map((n,j)=>n+'g '+s.dist[s.next+j+1].join('/')).join(' · ')),
 (s,a)=>{let i=idx(a);if(!shelterOK(s,i))return block(s,'Not enough space.');s.cap[i]-=s.sizes[s.next];s.cost+=s.sizes[s.next]*s.dist[s.next][i];s.next++;if(s.cost>s.goal)return fail(s,'Walking cost exceeded.');if(s.next===4)return clear(s,'Everyone reached a shelter comfortably!');if(!range(3).some(i=>shelterOK(s,i)))return fail(s,'Next group fits no shelter.');return cue(s,'Group sheltered.')},
 l=>solve(12,l,s=>range(3).flatMap(i=>shelterOK(s,i)?['shelter:'+i]:[]),5),s=>[['☔',s.next/4,'Sheltered'],['🚶',s.cost/s.goal,'Walk cost']])
// Two-stage robust staffing: permanent hires fixed once, flexible helpers can
// move differently for each disclosed forecast day. Need explicit allocation
// on every forecast, unlike automatic reserve coverage.
const staffingLevels=[
 {cases:[[3,1],[1,3],[2,2]],budget:6},
 {cases:[[4,1],[2,3],[3,2]],budget:7},
 {cases:[[4,2],[2,4],[3,3]],budget:8}
],staffCost=s=>s.base[0]+s.base[1]+2*s.flex
add('golden-fair-adaptive-crew','Golden Fair Adaptive Crew','🎪','#ebcca3','#74634b','Hire a crew that adapts to three possible fairground forecasts.',
 'Permanent A/B helpers cost one fictional token; flexible helpers cost two. First hire within budget, then lock staffing. For each forecast, assign flexible helpers to A or B to meet both demand counts (unused helpers are allowed). Permanent hires stay fixed. All three forecasts must succeed.',
 l=>({...dup(staffingLevels[l]),base:[0,0],flex:0,phase:0,day:0,shift:[0,0]}),
 s=>s.phase===0?grid(3,label('A team',s.base[0]),label('B team',s.base[1]),label('Flexible',s.flex))+grid(3,b('plus:0','Hire A',staffCost(s)+1>s.budget),b('plus:1','Hire B',staffCost(s)+1>s.budget),b('plus:2','Hire flex',staffCost(s)+2>s.budget))+grid(3,b('minus:0','Undo A',!s.base[0]),b('minus:1','Undo B',!s.base[1]),b('minus:2','Undo flex',!s.flex))+grid(3,...s.cases.map((c,i)=>label('F'+(i+1),c.join('/'))))+row(label('Tokens',staffCost(s)+'/'+s.budget),b('lock','Lock crew')):grid(2,...range(2).map(i=>label(i?'B':'A',(s.base[i]+s.shift[i])+'/'+(s.cases[s.day]?.[i]??0))))+grid(2,...range(2).map(i=>b('assign:'+i,'Flex to '+(i?'B':'A'),sum(s.shift)>=s.flex)))+row(label('Flexible left',s.flex-sum(s.shift)),b('clear','Clear flex'),b('test','Test forecast'))+note('Forecast '+Math.min(s.day+1,3)+'/3'),
 (s,a)=>{if(a==='lock'){s.phase=1;return cue(s,'Staffing locked.')}if(s.phase===0){let i=idx(a),plus=a.startsWith('plus:');if(plus&&staffCost(s)+(i===2?2:1)>s.budget)return block(s,'Budget reached.');if(!plus&&(i===2?s.flex:s.base[i])===0)return block(s,'No helper to undo.');if(i===2)s.flex+=plus?1:-1;else s.base[i]+=plus?1:-1;return cue(s,'Hire plan adjusted.','select')}if(a==='clear'){s.shift=[0,0];return cue(s,'Flexible allocation reset.','select')}if(a==='test'){if(s.cases[s.day].some((n,i)=>s.base[i]+s.shift[i]<n))return block(s,'Forecast understaffed; adjust flexible crew.');s.day++;s.shift=[0,0];if(s.day===3)return clear(s,'Every forecast has a sufficient crew!');return cue(s,'Forecast staffed.')}let i=idx(a);if(sum(s.shift)>=s.flex)return block(s,'All flexible workers assigned.');s.shift[i]++;return cue(s,'Flexible helper assigned.')},
 l=>{let init=games[13].create(l);for(let a=0;a<=5;a++)for(let b0=0;b0<=5;b0++)for(let f=0;f<=4;f++){let s={...init,base:[a,b0],flex:f};if(staffCost(s)>s.budget)continue;let need=s.cases.map(c=>c.map((v,i)=>Math.max(0,v-s.base[i])));if(need.every(n=>sum(n)<=f))return [...Array(a).fill('plus:0'),...Array(b0).fill('plus:1'),...Array(f).fill('plus:2'),'lock',...need.flatMap(n=>[...Array(n[0]).fill('assign:0'),...Array(n[1]).fill('assign:1'),'test'])]}throw Error('Staffing impossible')},s=>[['🎪',s.phase?s.day/3:0,'Forecasts'],['🤝',staffCost(s)/s.budget,'Crew budget']])
// Consolidation: parcels have release slots, destination and due slot. One
// departure per day; choose small or large vehicle consuming trip credits,
// automatically serving earliest deadlines for that destination.
const consolidation=[
 {jobs:[[0,0,2],[0,1,3],[1,0,4],[1,1,3],[2,0,4],[2,1,5],[3,0,5]],credits:4},
 {jobs:[[0,1,2],[0,1,3],[1,0,3],[1,1,4],[2,0,4],[3,1,5],[3,0,5]],credits:4},
 {jobs:[[0,0,3],[0,1,2],[1,0,3],[1,1,4],[2,0,4],[2,1,5],[3,1,5]],credits:4}
]
const waiting=(s,d)=>s.jobs.flatMap((j,i)=>j[0]<=s.day&&j[1]===d&&!s.sent.includes(i)?[i]:[]).sort((i,j)=>s.jobs[i][2]-s.jobs[j][2]||i-j)
add('maple-parcel-consolidation','Maple Parcel Consolidation','🚚','#ddc2a3','#6c6052','Consolidate seven outgoing parcels into fewer well-timed trips.',
 'Each parcel has release day, destination A/B and due day. Choose a small trip (up to two parcels, one credit), a large trip (up to three, two credits), or wait. One departure per day, earliest due parcels for its destination ship first. Deliver all seven within the trip-credit budget.',
 l=>({...dup(consolidation[l]),sent:[],day:0}),
 s=>grid(2,...range(2).map(d=>label(d?'Address B':'Address A',waiting(s,d).map(i=>'D'+s.jobs[i][2]).join(' · ')||'None')))+grid(2,...range(2).flatMap(d=>range(2).map(k=>b('trip:'+d+':'+k,(d?'B':'A')+' '+(k?'Large 3':'Small 2'),!waiting(s,d).length||s.credits<k+1))))+row(label('Day',s.day),label('Credits',s.credits),b('wait','Wait'))+note('Unreleased: '+s.jobs.filter(j=>j[0]>s.day).map(j=>'R'+j[0]+' '+(j[1]?'B':'A')+' D'+j[2]).join(' · ')),
 (s,a)=>{if(a!=='wait'){let [,d,k]=a.split(':').map(Number);if(s.credits<k+1||!waiting(s,d).length)return block(s,'Trip unavailable.');s.credits-=k+1;s.sent.push(...waiting(s,d).slice(0,k?3:2))}s.day++;if(s.sent.length===s.jobs.length)return clear(s,'All parcels consolidated and shipped!');if(s.jobs.some((j,i)=>!s.sent.includes(i)&&j[2]<s.day))return fail(s,'A parcel missed its due day.');if(s.credits===0)return fail(s,'Trip credits used before completion.');return cue(s,'Departure day advanced.')},
 l=>solve(14,l,s=>[...range(2).flatMap(d=>range(2).flatMap(k=>s.credits>=k+1&&waiting(s,d).length?['trip:'+d+':'+k]:[])),'wait'],7),s=>[['🚚',s.sent.length/s.jobs.length,'Delivered'],['📦',s.credits/4,'Credits']])
// Research grant allocation: unlock linked improvement nodes and gain three
// separate capability types; some efficient downstream nodes have prerequisites.
const grants=[
 {b:7,n:[[2,[],[2,0,0]],[2,[],[0,2,0]],[1,[],[0,0,1]],[3,[0],[2,1,0]],[3,[1],[0,1,2]],[2,[2],[1,0,2]]],goal:[3,2,3]},
 {b:9,n:[[2,[],[2,0,0]],[2,[],[0,2,0]],[1,[],[0,0,1]],[2,[0],[2,0,1]],[3,[1],[1,2,0]],[2,[2],[0,1,2]]],goal:[3,3,3]},
 {b:7,n:[[2,[],[1,1,0]],[1,[],[0,1,0]],[2,[],[0,0,2]],[3,[0],[2,1,1]],[2,[1],[1,2,0]],[2,[2],[1,0,2]]],goal:[3,2,3]}
],grantNames=['📚 Basics','🪵 Materials','💡 Ideas','⚙️ Methods','🧩 Systems','🌱 Renewal']
const grantCap=s=>range(3).map(i=>sum(s.doneN.map(j=>s.n[j][2][i])))
const researchOK=(s,i)=>!s.doneN.includes(i)&&s.n[i][0]<=s.left&&s.n[i][1].every(j=>s.doneN.includes(j))
add('tansy-research-grants','Tansy Research Grants','📚','#d8d0e4','#675c76','Fund a connected research tree to unlock three capability goals.',
 'Each fictional research node has token cost, prerequisite node(s) and three capability gains. Unlock only available nodes within the shared budget. Complete all three capability targets, choosing efficient downstream nodes. No financial transactions.',
 l=>({...dup(grants[l]),left:grants[l].b,doneN:[]}),
 s=>grid(2,...s.n.map(([c,pre,g],i)=>b('fund:'+i,grantNames[i]+' '+(s.doneN.includes(i)?'✓':c+'T · '+g.join('/')+(pre.length?' after '+(pre[0]+1):'')),!researchOK(s,i))))+grid(3,...grantCap(s).map((v,i)=>label('Cap '+(i+1),v+'/'+s.goal[i])))+row(label('Tokens left',s.left),b('check','Complete research'))+note('Nodes numbered in reading order; prerequisite number shown.'),
 (s,a)=>{if(a==='check')return grantCap(s).every((v,i)=>v>=s.goal[i])?clear(s,'Every research capability unlocked!'):block(s,'Some capability goals are missing.');let i=idx(a);if(!researchOK(s,i))return block(s,'Missing tokens or prerequisite.');s.left-=s.n[i][0];s.doneN.push(i);if(!grantCap(s).every((v,i)=>v>=s.goal[i])&&!s.n.some((_,j)=>researchOK(s,j)))return fail(s,'No feasible research remains.');return cue(s,'Research node unlocked.')},
 l=>solve(15,l,s=>['check',...s.n.flatMap((_,i)=>researchOK(s,i)?['fund:'+i]:[])],8),s=>[['📚',s.doneN.length/6,'Research'],['🌱',grantCap(s).filter((v,i)=>v>=s.goal[i]).length/3,'Capabilities']])
export {games};export const byId=Object.fromEntries(games.map(x=>[x.id,x]))

