import {btn as b,row,grid,label,card,note,meter,clamp,range,clear,fail,block,cue,esc} from './kit.mjs'
const games=[];
const add=(id,name,icon,a,bg,intro,rules,create,render,step,route,art)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route,art})
const seq=(a,n)=>Array(n).fill(a),same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),sum=a=>a.reduce((a,b)=>a+b,0),cnt=(a,x)=>a.filter(v=>v===x).length,dup=x=>structuredClone(x)
const neighbors=(i,n)=>[i%n?i-1:-1,i%n<n-1?i+1:-1,i>=n?i-n:-1,i<n*(n-1)?i+n:-1].filter(i=>i!==-1)
const board=(n,cells)=>'<div class="board" style="--n:'+n+'">'+cells.join('')+'</div>'
const rack=(...buttons)=>'<div class="rack">'+buttons.flat().join('')+'</div>'
// Build a pollinator garden: three bloom seasons and migration requirements.
// Each pot can hold one of three species. Blooming spans two months.
const bloom=[[1,1,0],[0,1,1],[1,0,1]], flowers=['🌼 Daisy','🌸 Clover','🌻 Aster']
const migration=[[2,1,2],[1,3,2],[3,2,1]]
add('butterfly-stopover','Butterfly Stopover','🦋','#f7de9e','#3f6856','Plant a nectar garden for three butterfly flights.',
 'Four plots. Daisy blooms in spring and summer, clover in summer and fall, aster in spring and fall. Choose any flowers (tap a plot to cycle). Each season must meet its nectar target. Flower stock limits each species to two. Release the migration when ready.',
 l=>({plots:[-1,-1,-1,-1],target:migration[l],release:false}),
 s=>grid(2,...s.plots.map((x,i)=>b('pot:'+i,x<0?'🪴 Empty':flowers[x])))+grid(3,...s.target.map((v,i)=>label(['Spring','Summer','Fall'][i],s.plots.reduce((n,x)=>n+(x<0?0:bloom[x][i]),0)+'/'+v)))+note('At most two of each flower.')+row(b('fly','Release butterflies')),
 (s,a)=>{if(a==='fly'){let actual=range(3).map(i=>s.plots.reduce((n,x)=>n+(x<0?0:bloom[x][i]),0));return s.plots.every(x=>x>=0)&&range(3).every(i=>actual[i]>=s.target[i]&&cnt(s.plots,i)<=2)?clear(s,'All three butterfly flights found nectar!'):block(s,'Fill all plots and meet all seasons; at most two per species.')}let i=+a.split(':')[1];s.plots[i]=(s.plots[i]+2)%4-1;return cue(s,'Bloom plan updated.','select')},
 l=>{const target=[[0,0,1,2],[0,1,1,2],[0,0,1,2]][l];return [...target.flatMap((x,i)=>seq('pot:'+i,x+1)),'fly']},
 s=>[['🦋',s.plots.filter(x=>x>=0).length/4,'Nectar garden'],['🌸',1,'Flower season']])
// Layout: three homes need adjacent green space; one workshop must meet road.
const zoneLayouts=[[0,8],[2,6],[1,7]], zoneNames=['▫️ Empty','🏡 Home','🌳 Park','🏪 Shop']
function zoneOK(s){return cnt(s.tiles,1)===3&&cnt(s.tiles,2)===2&&cnt(s.tiles,3)===1&&s.tiles.every((x,i)=>x===1?neighbors(i,3).some(j=>s.tiles[j]===2):x===3?neighbors(i,3).some(j=>s.roads.includes(j)):true)}
add('cobble-commons','Cobble Commons','🏡','#b9e0c8','#515c64','Plan a walkable tiny village.',
 'Two fixed road tiles border the commons. Cycle other plots through home, park, shop and empty. Place exactly three homes, two parks and one shop. Every home must border a park, and the shop must border a road. Orthogonal neighbors only.',
 l=>({tiles:range(9).map(i=>zoneLayouts[l].includes(i)?4:0),roads:zoneLayouts[l]}),
 s=>board(3,s.tiles.map((x,i)=>b('zone:'+i,x===4?'🛤️ Road':zoneNames[x],x===4)))+grid(3,label('Homes',cnt(s.tiles,1)+'/3'),label('Parks',cnt(s.tiles,2)+'/2'),label('Shop',cnt(s.tiles,3)+'/1'))+row(b('check','Open commons')),
 (s,a)=>{if(a==='check')return zoneOK(s)?clear(s,'Neighbors moved into a cheerful village!'):block(s,'Check counts, park neighbors and road access.');let i=+a.split(':')[1];if(s.tiles[i]===4)return block(s,'Road stays.');s.tiles[i]=(s.tiles[i]+1)%4;return cue(s,'Plot planned.','select')},
 l=>{let roads=zoneLayouts[l],t=range(9).map(i=>roads.includes(i)?4:0),res;function f(i){if(i===9){if(zoneOK({tiles:t,roads}))res=t.slice();return}if(t[i]===4)return f(i+1);for(let x=0;x<4&&!res;x++){t[i]=x;f(i+1)}t[i]=0}f(0);return [...res.flatMap((x,i)=>x===4?[]:seq('zone:'+i,x)),'check']},
 s=>[['🏡',cnt(s.tiles,1)/3,'Homes'],['🌳',cnt(s.tiles,2)/2,'Parks']])
// Barter planning through different one-use exchange edges.
const tradeLevels=[
 {stock:[2,0,0,0],goal:[0,0,1,1],trades:[[0,1,1,2],[1,1,2,1],[1,1,3,1],[0,1,3,1],[2,1,0,1]]},
 {stock:[1,1,0,0],goal:[0,0,1,2],trades:[[0,1,2,2],[2,1,3,1],[1,1,3,1],[1,1,0,1],[0,1,3,1]]},
 {stock:[0,2,0,0],goal:[1,0,1,1],trades:[[1,1,0,1],[1,1,2,2],[2,1,3,1],[0,1,3,1],[3,1,2,1]]}
], items=['🪵 Wood','🧶 Yarn','🍎 Fruit','🫙 Jar']
const trtext=t=>t[1]+' '+items[t[0]].split(' ')[0]+' → '+t[3]+' '+items[t[2]].split(' ')[0]
add('juniper-exchange','Juniper Exchange','🧺','#eed29e','#63574d','Trade gifts to fill the community basket.',
 'Each stall offers one trade. Spend the left items to receive the right items. Each offer can be used once. Collect at least the target amounts; surplus is fine. There is no money or betting.',
 l=>({...dup(tradeLevels[l]),used:[]}),
 s=>grid(4,...items.map((x,i)=>label(x,s.stock[i]+' / '+s.goal[i])))+grid(2,...s.trades.map((t,i)=>b('trade:'+i,trtext(t),s.used.includes(i)||s.stock[t[0]]<t[1])))+row(b('deliver','Deliver basket')),
 (s,a)=>{if(a==='deliver')return s.goal.every((v,i)=>s.stock[i]>=v)?clear(s,'A wonderful basket for the neighbors!'):block(s,'More goods needed.');let i=+a.split(':')[1],t=s.trades[i];if(s.used.includes(i)||s.stock[t[0]]<t[1])return block(s,'That offer is not available.');s.stock[t[0]]-=t[1];s.stock[t[2]]+=t[3];s.used.push(i);return cue(s,'Trade completed.')},
 l=>[['trade:0','trade:1','trade:2','deliver'],['trade:0','trade:1','trade:2','deliver'],['trade:0','trade:1','trade:2','deliver']][l],
 s=>[['🧺',s.goal.reduce((n,v,i)=>n+Math.min(v,s.stock[i]),0)/sum(s.goal),'Basket'],['🤝',s.used.length/s.trades.length,'Trades']])
// Fungus spreads only from occupied logs to adjacent logs with moisture.
const fungal=[[0,2,5],[1,3,5],[0,3,6]]
add('mushroom-circle','Mushroom Circle','🍄','#edb69e','#546151','Let friendly mushroom spores spread across the woodland.',
 'A numbered ring of seven logs (1 neighbors 7) starts with a single colony. Water a dry log, then advance a dawn. Colonies spread into moist neighboring logs, which then dry. Grow mushrooms on each of the three marked logs in at most four dawns, with six water drops. Other logs can act as bridges.',
 l=>({logs:range(7).map(i=>i===0?2:0),targets:fungal[l],water:6,day:0}),
 s=>grid(4,...s.logs.map((v,i)=>b('water:'+i,(s.targets.includes(i)?'★ ':'')+(v===2?'🍄':v===1?'💧':'🪵')+' '+(i+1),v!==0||!s.water)))+row(label('Water',s.water),label('Dawns',s.day+'/4'))+row(b('dawn','Advance dawn'))+note('Wet logs only grow next to existing mushrooms.'),
 (s,a)=>{if(a.startsWith('water:')){let i=+a.split(':')[1];if(!s.water||s.logs[i]!==0)return block(s,'Choose dry uncolonized log.');s.water--;s.logs[i]=1;return cue(s,'Log watered.','select')}const before=s.logs.slice();s.logs=s.logs.map((v,i)=>v===1&&(before[(i+1)%7]===2||before[(i+6)%7]===2)?2:v);s.day++;if(s.targets.every(i=>s.logs[i]===2))return clear(s,'Mushrooms reached every star log!');if(s.day>=4)return fail(s,'Some logs still need spores.');return cue(s,'A new woodland dawn.')},
 l=>['water:1','water:6','dawn','water:2','water:5','dawn',...(l===0?[]:['water:3','dawn'])],
 s=>[['🍄',s.logs.filter(v=>v===2).length/7,'Colony'],['💧',s.water/6,'Moisture']])
// Bracelet crafting: pair mirror beads, center color and no pair adjacent.
const beadGoals=[[3,2,2],[2,3,2],[2,2,3]], beadIcons=['🔵','🟡','🟣']
add('silver-beadworks','Silver Beadworks','📿','#d9c5f3','#564d71','Thread a seven-bead keepsake with perfect symmetry.',
 'Use the exact seven-bead inventory. The necklace must be symmetrical from left and right, and no two neighboring beads may match. Add beads in order; undo the last bead any time. Test the clasp when complete.',
 l=>({beads:[],stock:beadGoals[l].slice(),goal:beadGoals[l]}),
 s=>row(label('Necklace',s.beads.map(x=>beadIcons[x]).join(' ')||'Empty'),label('Length',s.beads.length+'/7'))+grid(3,...beadIcons.map((v,i)=>b('bead:'+i,v+' '+s.stock[i]+' left',!s.stock[i]||s.beads.length===7)))+row(b('undo','Undo bead',!s.beads.length),b('clasp','Close clasp'))+note('Mirror symmetry; no identical neighbors.'),
 (s,a)=>{if(a==='undo'){let x=s.beads.pop();s.stock[x]++;return cue(s,'Bead returned.','select')}if(a==='clasp')return s.beads.length===7&&same(s.beads,s.beads.slice().reverse())&&s.beads.every((x,i)=>!i||x!==s.beads[i-1])?clear(s,'A lovely balanced necklace!'):block(s,'Check mirror symmetry and adjacent colors.');let i=+a.split(':')[1];if(!s.stock[i]||s.beads.length>=7)return block(s,'No space or stock.');s.stock[i]--;s.beads.push(i);return cue(s,'Bead threaded.')},
 l=>{let p=[(l+1)%3,(l+2)%3,l,(l+1)%3,l,(l+2)%3,(l+1)%3]; // center must be odd-count bead; use two pairs of odd color? need 3 odd beads
 p=[l,(l+1)%3,(l+2)%3,l,(l+2)%3,(l+1)%3,l];return [...p.map(x=>'bead:'+x),'clasp']},
 s=>[['📿',s.beads.length/7,'Necklace'],['✨',1,'Clasp']])
// Edge-matching tiles. Four fixed tiles, rotate each; every interior edge
// matches and the frame is cream. Icons are printed on four edges.
const tileSymbols=['·','🌊','🌿','🌙','☀']
const tileSets=[[[0,1,2,0],[0,0,3,1],[2,4,0,0],[3,0,0,4]],[[0,3,1,0],[0,0,2,3],[1,4,0,0],[2,0,0,4]],[[0,4,2,0],[0,0,1,4],[2,3,0,0],[1,0,0,3]]]
const rot=(t,r)=>range(4).map(i=>t[(i-r+4)%4])
const tileHTML=(i,e)=>'<button class="edge-tile" aria-label="Tile '+(i+1)+' top '+tileSymbols[e[0]]+' right '+tileSymbols[e[1]]+' bottom '+tileSymbols[e[2]]+' left '+tileSymbols[e[3]]+'" data-act="turn:'+i+'"><span class="edge-top">'+tileSymbols[e[0]]+'</span><span class="edge-left">'+tileSymbols[e[3]]+'</span><span class="edge-center">'+(i+1)+'</span><span class="edge-right">'+tileSymbols[e[1]]+'</span><span class="edge-bottom">'+tileSymbols[e[2]]+'</span></button>'
add('aspen-tilewright','Aspen Tilewright','🧩','#9fe0dc','#395a62','Rotate four ceramic tiles to assemble a little fountain panel.',
 'Every tile has four symbols, one per edge. Tap to rotate clockwise. Match all edges touching another tile; all outer edges must show the blank dot. Once aligned, fire the panel.',
 l=>({tiles:tileSets[l],r:[[1,2,3,1],[2,3,1,2],[3,1,2,3]][l].slice()}),
 s=>'<div class="edgeboard">'+s.tiles.map((t,i)=>tileHTML(i,rot(t,s.r[i]))).join('')+'</div>'+row(b('fire','Finish panel'))+note('Inner symbols match · blank dot outside'),
 (s,a)=>{if(a==='fire'){let [x,y,z,w]=s.tiles.map((t,i)=>rot(t,s.r[i]));return x[0]===0&&x[3]===0&&y[0]===0&&y[1]===0&&z[2]===0&&z[3]===0&&w[1]===0&&w[2]===0&&x[1]===y[3]&&x[2]===z[0]&&y[2]===w[0]&&z[1]===w[3]?clear(s,'A beautiful ceramic panel!'):block(s,'Match all internal edges and frame.')}let i=+a.split(':')[1];s.r[i]=(s.r[i]+1)%4;return cue(s,'Tile rotated.','select')},
 l=>[...[[1,2,3,1],[2,3,1,2],[3,1,2,3]][l].flatMap((r,i)=>seq('turn:'+i,4-r)),'fire'],
 s=>[['🧩',s.r.filter(x=>x===0).length/4,'Tiles'],['💠',1,'Panel']])
// Parallel workbench with DAG prerequisites and exclusive worker skill.
const workJobs=[
 [{n:'Cut',d:2,w:0,p:[]},{n:'Polish',d:1,w:1,p:[0]},{n:'Paint',d:2,w:1,p:[]},{n:'Assemble',d:1,w:0,p:[1,2]}],
 [{n:'Measure',d:1,w:0,p:[]},{n:'Carve',d:2,w:0,p:[0]},{n:'Dye',d:2,w:1,p:[]},{n:'Finish',d:1,w:1,p:[1,2]}],
 [{n:'Sand',d:2,w:0,p:[]},{n:'Stencil',d:1,w:1,p:[0]},{n:'Mix',d:2,w:1,p:[]},{n:'Seal',d:1,w:0,p:[1,2]}]]
add('foxglove-workshop','Foxglove Workshop','🛠️','#e3bd89','#63514d','Coordinate two craftspeople to complete a commission.',
 'Fox works at bench A; owl at bench B. Each job takes marked hours and can start only after its listed dependencies. Assign any available job to its free worker, then advance one hour. Complete all four jobs in four hours.',
 l=>({jobs:workJobs[l],remaining:[-1,-1,-1,-1],hour:0}),
 s=>grid(2,...s.jobs.map((j,i)=>b('job:'+i,j.n+' '+(s.remaining[i]===0?'✓':s.remaining[i]>0?s.remaining[i]+'h left':j.d+'h '+(j.w?'B':'A')+(j.p.length?' after '+j.p.map(p=>s.jobs[p].n).join('+'):'')),s.remaining[i]!==-1||j.p.some(p=>s.remaining[p]!==0)||s.jobs.some((k,x)=>k.w===j.w&&s.remaining[x]>0))))+row(label('Hour',s.hour+'/4'),label('Finished',cnt(s.remaining,0)+'/4'))+row(b('hour','Advance hour'))+note('A: Fox · B: Owl. Locked tasks need earlier tasks.'),
 (s,a)=>{if(a==='hour'){s.hour++;s.remaining=s.remaining.map(x=>x>0?x-1:x);if(s.remaining.every(x=>x===0))return clear(s,'The commission is ready!');if(s.hour===4)return fail(s,'The workshop closed before delivery.');return cue(s,'An hour of craftwork.')}let i=+a.split(':')[1],j=s.jobs[i];if(s.remaining[i]!==-1||j.p.some(p=>s.remaining[p]!==0)||s.jobs.some((k,x)=>k.w===j.w&&s.remaining[x]>0))return block(s,'Bench occupied or prerequisite unfinished.');s.remaining[i]=j.d;return cue(s,j.n+' started.')},
 l=>[['job:0','job:2','hour','hour','job:1','hour','job:3','hour'],['job:0','job:2','hour','job:1','hour','hour','job:3','hour'],['job:0','job:2','hour','hour','job:1','hour','job:3','hour']][l],
 s=>[['🦊',s.jobs.reduce((n,j,i)=>n+(j.w===0&&s.remaining[i]===0?1:0),0)/2,'Bench A'],['🦉',s.jobs.reduce((n,j,i)=>n+(j.w===1&&s.remaining[i]===0?1:0),0)/2,'Bench B']])
// Cold-room seed archive: different aging, storage constraints, ordered pickup.
const seeds=[['🌾 Rye','🌻 Sunflower','🌱 Pea'],['🌷 Tulip','🌾 Oat','🌱 Bean'],['🌼 Daisy','🌿 Basil','🌽 Corn']], pickup=[[1,3,2],[3,2,1],[2,1,3]]
add('cedar-seed-archive','Cedar Seed Archive','🌱','#bed29b','#4c6456','Safely store fresh seeds until the planting dates.',
 'Each seed has a pickup day and starts fresh. Cold storage has only one slot. Warm seeds lose one freshness per dawn; chilled seeds never decay. Move a packet into the cooler (previous returns to shelf), then advance. Seeds are delivered automatically on their day and must have freshness at least one.',
 l=>({names:seeds[l],pickup:pickup[l],fresh:pickup[l].map(d=>d===1?1:l===1?(d===3?1:2):(d===2?1:2)),cool:-1,day:0,delivered:[false,false,false]}),
 s=>grid(3,...s.names.map((n,i)=>b('cool:'+i,n+' · '+(s.delivered[i]?'✓':(s.cool===i?'❄️ ':'')+s.fresh[i]+' · D'+s.pickup[i]),s.delivered[i],s.cool===i)))+row(label('Day',s.day+'/3'),label('Delivered',cnt(s.delivered,true)+'/3'))+row(b('dawn','Advance dawn'))+note('Pickup happens before decay; one cooler slot.'),
 (s,a)=>{if(a==='dawn'){s.day++;for(let i=0;i<3;i++)if(s.pickup[i]===s.day){if(s.fresh[i]<1)return fail(s,'A seed packet lost viability before pickup.');s.delivered[i]=true;if(s.cool===i)s.cool=-1;}if(s.delivered.every(Boolean))return clear(s,'All planting packets stayed fresh!');for(let i=0;i<3;i++)if(!s.delivered[i]&&s.cool!==i)s.fresh[i]--;return cue(s,'One day closer to planting.')}let i=+a.split(':')[1];if(s.delivered[i])return block(s,'Already picked up.');s.cool=i;return cue(s,'Packet placed in cooler.','select')},
 l=>{let p=pickup[l],a=p.indexOf(2),z=p.indexOf(3);return l===1?['cool:'+z,'dawn','dawn','dawn']:['cool:'+a,'dawn','cool:'+z,'dawn','dawn']},
 s=>[['🌱',cnt(s.delivered,true)/3,'Delivered'],['❄️',s.cool<0?0:1,'Cooler']])
// A gift exchange: each person chooses a gift they can give, own gift not allowed;
// unique paths are drawn in a circular directed permutation.
const giftPref=[[[1,2],[2,3],[3],[0]],[[2,1],[0,3],[3,1],[0,2]],[[3,2],[0,2],[1,3],[0,1]]]
const diners=['🦊 Fox','🦉 Owl','🐇 Hare','🦔 Hedgehog']
function giftOK(s){let seen=new Set([0]),p=s.gifts[0];while(p>=0&&!seen.has(p)){seen.add(p);p=s.gifts[p]}return seen.size===4&&p===0&&s.gifts.every((x,i)=>s.pref[i].includes(x))}
add('wildflower-gift-circle','Wildflower Gift Circle','🎁','#f0c2ce','#65556d','Arrange one friendly circle of gift-giving.',
 'Each animal has a short list of friends it can give to. Cycle each giver through its choices. Every animal must receive exactly one gift, and all four must be in one continuous circle (not separate pairs).',
 l=>({pref:giftPref[l],gifts:[-1,-1,-1,-1]}),
 s=>grid(2,...diners.map((d,i)=>b('gift:'+i,d+' → '+(s.gifts[i]<0?'?':diners[s.gifts[i]].split(' ')[0]))))+note('Each animal gives and receives once. One large circle.')+row(b('exchange','Exchange gifts')),
 (s,a)=>{if(a==='exchange')return giftOK(s)?clear(s,'Everyone received a thoughtful gift!'):block(s,'Make one loop through all four friends.');let i=+a.split(':')[1],p=s.pref[i],n=(p.indexOf(s.gifts[i])+1)%p.length;s.gifts[i]=p[n];return cue(s,'Gift route planned.','select')},
 l=>{let pref=giftPref[l],arr=[-1,-1,-1,-1],res;function f(i){if(i===4){if(giftOK({pref,gifts:arr}))res=arr.slice();return}for(let x of pref[i]){arr[i]=x;f(i+1);if(res)return}}f(0);return [...res.flatMap((v,i)=>seq('gift:'+i,pref[i].indexOf(v)+1)),'exchange']},
 s=>[['🎁',s.gifts.filter(x=>x>=0).length/4,'Gifts'],['🌷',1,'Friends']])
// A one-dimensional number placement challenge where cards must be inserted
// in sequence without a gap for the next known draw. Unlike ascending
// solitaire stacks, each card is placed between already positioned ranks.
const ladderCards=[[4,9,2,7,5,1],[7,1,9,3,6,8],[5,8,2,4,7,9]]
add('maple-card-ladders','Maple Card Ladders','🃏','#f7c58c','#65584c','Leave room to place six maple cards in order.',
 'Cards arrive one at a time from the visible deck. Place the next card into any empty slot. The values left to right must always increase, ignoring empty slots. All six must fit. Plan gaps carefully; you cannot move placed cards.',
 l=>({deck:ladderCards[l],slots:Array(6).fill(null),next:0}),
 s=>grid(3,...s.slots.map((x,i)=>b('slot:'+i,x===null?'□ Slot '+(i+1):'🍁 '+x,x!==null)))+row(label('Next card',s.deck[s.next]??'✓'),label('Coming',s.deck.slice(s.next+1).join(' · ')||'—'))+note('Increasing from slot 1 through 6.'),
 (s,a)=>{let i=+a.split(':')[1],v=s.deck[s.next];if(s.slots[i]!==null)return block(s,'Slot already occupied.');if(s.slots.slice(0,i).some(x=>x!==null&&x>=v)||s.slots.slice(i+1).some(x=>x!==null&&x<=v))return block(s,'That would break the ascending sequence.');s.slots[i]=v;s.next++;if(s.next===6)return clear(s,'All six cards fit the maple ladder!');if(!s.slots.some((x,j)=>x===null&&s.slots.slice(0,j).every(y=>y===null||y<s.deck[s.next])&&s.slots.slice(j+1).every(y=>y===null||y>s.deck[s.next])))return fail(s,'No gap remains for the next card.');return cue(s,'Card placed.')},
 l=>{let sorted=ladderCards[l].slice().sort((a,b)=>a-b);return ladderCards[l].map(x=>'slot:'+sorted.indexOf(x))},
 s=>[['🃏',s.next/6,'Cards'],['🍁',1,'Ladder']])
// Build a tiny Pylos-style stepped pyramid. Four supports are required under
// every upper pinecone, and only a free top cone may be moved back to inventory.
// Optimizing inventory with a resource transfer is the core decision.
const pyramidStart=[[1,1,0,1,1,0,0,0,0],[0,1,1,0,1,1,0,0,0],[0,0,0,1,1,0,1,1,0]]
const supports=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8]]
add('pinecone-pyramid','Pinecone Pyramid','🌰','#e3be92','#5b543e','Build a four-corner pinecone pyramid with a limited basket.',
 'Fill the four middle spaces, then the crown. Every middle cone requires its four base supports. Crown requires all four middle cones. Tap empty spaces to place from basket. Tap an occupied cone to return it, but only if nothing rests on it. Four base cones already lie in place.',
 l=>({base:pyramidStart[l].slice(),mid:[0,0,0,0],top:0,stock:10}),
 s=>'<div class="pyramid"><div>'+b('top',s.top?'🌰 Crown':'□ Crown')+'</div>'+grid(2,...s.mid.map((v,i)=>b('mid:'+i,v?'🌰':'□')))+grid(3,...s.base.map((v,i)=>b('base:'+i,v?'🌰':'□')) )+'</div>'+row(label('Basket',s.stock),label('Layers',sum(s.mid)+'/4 middle'))+note('Upper cones need all four supports.'),
 (s,a)=>{if(a==='top'){if(s.top){s.top=0;s.stock++;return cue(s,'Crown returned.')}if(!s.mid.every(Boolean)||!s.stock)return block(s,'Finish all four middle supports first.');s.top=1;s.stock--;return clear(s,'A beautiful pinecone pyramid!')}let [r,n]=a.split(':'),i=+n,arr=s[r];if(arr[i]){if(r==='base'&&supports.some((ss,j)=>s.mid[j]&&ss.includes(i))||r==='mid'&&s.top)return block(s,'That cone supports another.');arr[i]=0;s.stock++;return cue(s,'Cone returned.','select')}if(!s.stock)return block(s,'Basket empty.');if(r==='mid'&&!supports[i].every(j=>s.base[j]))return block(s,'Needs four supporting cones.');arr[i]=1;s.stock--;return cue(s,'Cone placed.')},
 l=>[...pyramidStart[l].flatMap((v,i)=>v?[]:['base:'+i]),...range(4).map(i=>'mid:'+i),'top'],
 s=>[['🌰',(sum(s.base)+sum(s.mid)+s.top)/14,'Pyramid'],['🧺',s.stock/10,'Basket']])
// Three small fans. Free top cards go to ascending suit foundations. One
// reshuffle/redeal turns the blocked fans into a single face-up stock.
const fanPlans=[
 [['A3','B1','A1'],['B3','A2'],['A4','B4','B2']],
 [['B3','A1','B1'],['A4','B2'],['B4','A3','A2']],
 [['A4','B2','A2'],['B4','B1'],['A3','B3','A1']]
]
const fanIcon=c=>c[0]==='A'?'🌼 '+c[1]:'🌸 '+c[1]
const fanNames=['Daisy','Blossom']
add('daisy-fan-patience','Daisy Fan Patience','🌼','#eedc9f','#5a6b59','Build two little flower foundations from three fans.',
 'Only each fan’s top (rightmost) card can be moved. Send daisy and blossom cards to their own foundations in ascending rank 1–4. If blocked, a single redeal gathers and returns remaining cards in a new layout. All eight cards must reach the foundations.',
 l=>({fans:dup(fanPlans[l]),found:[0,0],redeal:1}),
 s=>row(...s.found.map((x,i)=>label(fanNames[i],x+'/4')))+s.fans.map((f,i)=>row(label('Fan '+(i+1),f.length?f.map(fanIcon).join(' · '):'Empty'),b('pick:'+i,f.length?'Play '+fanIcon(f.at(-1)):'Empty',!f.length))).join('')+row(b('redeal','Redeal '+s.redeal,s.redeal===0)) ,
 (s,a)=>{if(a==='redeal'){if(!s.redeal)return block(s,'Already redealt.');s.redeal=0;let cards=s.fans.flat().sort((a,b)=>Number(b[1])-Number(a[1])||a.localeCompare(b));s.fans=[[],[],[]];cards.forEach((x,i)=>s.fans[i%3].push(x));return cue(s,'Fans reshuffled.','select')}let i=+a.split(':')[1],c=s.fans[i].at(-1);if(!c)return block(s,'Fan empty.');let suit=c[0]==='A'?0:1;if(+c[1]!==s.found[suit]+1)return block(s,'Foundation needs the next rank.');s.fans[i].pop();s.found[suit]++;if(s.found.every(x=>x===4))return clear(s,'All flower cards in bloom!');return cue(s,'Foundation grew.')},
 l=>{let p=[],s={fans:dup(fanPlans[l]),found:[0,0],redeal:1};while(sum(s.found)<8){let i=s.fans.findIndex(f=>{let c=f.at(-1);return c&&+c[1]===s.found[c[0]==='A'?0:1]+1});if(i<0){if(!s.redeal)throw Error('unsolvable');p.push('redeal');s.redeal=0;let cards=s.fans.flat().sort((a,b)=>Number(b[1])-Number(a[1])||a.localeCompare(b));s.fans=[[],[],[]];cards.forEach((x,i)=>s.fans[i%3].push(x));continue;}p.push('pick:'+i);let c=s.fans[i].pop();s.found[c[0]==='A'?0:1]++}return p},
 s=>[['🌼',s.found[0]/4,'Daisy'],['🌸',s.found[1]/4,'Blossom']])
// Print stencil combine spot inks via bitwise layer coverage. Choosing a layer
// is irreversible; choose a combination that exactly makes the pictured design.
const stencilLayers=[
 [[1,[0,1,4]],[2,[1,2,4]],[1,[3,4,5]],[2,[3,6,7]],[1,[2,7,8]]],
 [[1,[0,3,6]],[2,[2,5,8]],[1,[1,4,7]],[2,[0,4,8]],[1,[2,4,6]]],
 [[1,[1,3,5,7]],[2,[0,2,4,6,8]],[1,[0,4,8]],[2,[1,4,7]],[1,[2,6]]]
], stencilSol=[[0,1,3],[0,2,3],[1,2,3]], ink=['⬜','🟡','🔵','🟢']
const printTarget=(layers,chosen)=>{let a=Array(9).fill(0);for(const j of chosen){let [c,is]=layers[j];for(let i of is)a[i]|=c;}return a}
add('canopy-printmaker','Canopy Printmaker','🎨','#b7d5b0','#59605b','Layer transparent ink stencils to recreate a color print.',
 'A yellow ink stencil adds yellow to marked cells; blue adds blue. Overlap makes green. Stencil numbers mark cells 1–9, row by row from top left. Select exactly the stencils that recreate the target panel. Each stencil can apply once; reset to remove ink.',
 l=>({layers:stencilLayers[l],used:[],current:Array(9).fill(0),target:printTarget(stencilLayers[l],stencilSol[l])}),
 s=>'<div class="printpanels">'+[s.target,s.current].map((a,i)=>'<div><small>'+(i?'Your print':'Target print')+'</small><div class="minigrid">'+a.map(x=>'<i class="ink'+x+'" aria-label="'+['Blank','Yellow','Blue','Green'][x]+'"></i>').join('')+'</div></div>').join('')+'</div>'+grid(3,...s.layers.map(([c,is],i)=>b('stencil:'+i,ink[c]+' '+is.map(x=>x+1).join('·'),s.used.includes(i))))+row(b('finish','Check print'),b('wash','Wash paper'))+note('Stencil cells numbered 1–9, row by row.'),
 (s,a)=>{if(a==='finish')return same(s.current,s.target)?clear(s,'The canopy print is exact!'):block(s,'The layers do not match the target yet.');if(a==='wash'){s.used=[];s.current.fill(0);return cue(s,'Clean paper.','select')}let i=+a.split(':')[1];if(s.used.includes(i))return block(s,'Stencil already applied.');s.used.push(i);s.current=printTarget(s.layers,s.used);return cue(s,'Ink layer printed.')},
 l=>[...stencilSol[l].map(i=>'stencil:'+i),'finish'],
 s=>[['🎨',s.current.filter(x=>x!==0).length/9,'Coverage'],['🖼️',s.used.length/5,'Layers']])
// Finish six art canvases in three cycles, allowing one dry rack between
// operations and avoiding wet-color bleed on neighboring canvases.
const easels=[[0,2,4,1,3,5],[1,3,5,0,2,4],[0,3,4,1,2,5]]
const easelAdj=(a,b)=>Math.abs(a-b)===1&&Math.floor(a/3)===Math.floor(b/3)||Math.abs(a-b)===3
add('meadow-easels','Meadow Easels','🖼️','#e8bfc7','#59676a','Paint all six small canvases without smudging their neighbors.',
 'The easels form two rows of three. Paint a blank canvas; it becomes wet. Wet canvases must not touch orthogonally or they smear. Wait one drying cycle to dry all current paintings. Finish all six in three drying cycles.',
 l=>({canvas:[[0,0,0,0,0,0],[1,0,0,0,0,0],[0,0,1,0,0,0]][l].slice(),cycles:0,order:easels[l]}),
 s=>grid(3,...s.canvas.map((x,i)=>b('paint:'+i,(x===0?'□ Blank':x===1?'🎨 Wet':'🖼️ Dry')+' '+(i+1),x!==0)))+row(label('Drying cycles',s.cycles+'/3'),label('Painted',s.canvas.filter(x=>x!==0).length+'/6'))+row(b('dry','Dry all canvases'),b('show','Open gallery'))+note('Wet canvases may not share an edge.'),
 (s,a)=>{if(a==='show')return s.canvas.every(x=>x===2)?clear(s,'The meadow gallery is ready!'):block(s,'Every painting needs to be dry.');if(a==='dry'){if(!s.canvas.includes(1))return block(s,'Nothing wet to dry.');if(s.cycles>=3)return fail(s,'No drying cycles remain.');s.cycles++;s.canvas=s.canvas.map(x=>x===1?2:x);return cue(s,'Paint dried.')}let i=+a.split(':')[1];if(s.canvas[i])return block(s,'Already painted.');if(s.canvas.some((x,j)=>x===1&&easelAdj(i,j)))return block(s,'A neighboring painting is wet.');s.canvas[i]=1;return cue(s,'Canvas painted.')},
 l=>[...(l===1?[]:['paint:0']),...(l===2?[]:['paint:2']),'paint:4','dry','paint:1','paint:3','paint:5','dry','show'],
 s=>[['🎨',s.canvas.filter(x=>x>=1).length/6,'Painted'],['🖼️',cnt(s.canvas,2)/6,'Dry']])
// Shelter plants from straight incoming winds. Rotate panel rows until both
// marked shrubs are shielded; limited screen stock, distinct maps each level.
const screens=[{p:[4,8],w:[0,1]},{p:[5,7],w:[0,1]},{p:[0,4],w:[2,3]}], dirNames=['North','West','South','East']
function windRisk(s,i,d){let r=Math.floor(i/3),c=i%3,[dr,dc]=[[-1,0],[0,-1],[1,0],[0,1]][d];for(r+=dr,c+=dc;r>=0&&r<3&&c>=0&&c<3;r+=dr,c+=dc)if(s.panels.includes(r*3+c))return false;return true}
add('windbreak-walk','Windbreak Walk','🌾','#d3dfa3','#586f63','Place screens to shield a tiny garden from two wind directions.',
 'Two precious plants are marked 🌱. Place at most four wind screens (tap empty spaces to toggle). A plant is sheltered in a wind direction if any screen is directly upwind in its row or column. Test against both forecast winds; no screen can replace a plant.',
 l=>({plants:screens[l].p,winds:screens[l].w,panels:[]}),
 s=>board(3,range(9).map(i=>b('place:'+i,s.plants.includes(i)?'🌱 '+(s.winds.every(d=>!windRisk(s,i,d))?'✓':'!'):s.panels.includes(i)?'🧱':'▫️',s.plants.includes(i))))+row(label('Wind forecast',s.winds.map(d=>dirNames[d]).join(' / ')),label('Screens',s.panels.length+'/4'))+row(b('test','Test shelter')),
 (s,a)=>{if(a==='test')return s.plants.every(i=>s.winds.every(d=>!windRisk(s,i,d)))?clear(s,'Both plants sheltered from all winds!'):block(s,'Check the exposed plant and wind direction.');let i=+a.split(':')[1];if(s.plants.includes(i))return block(s,'A plant lives here.');if(s.panels.includes(i)){s.panels=s.panels.filter(x=>x!==i);return cue(s,'Screen removed.','select')}if(s.panels.length>=4)return block(s,'Four screens only.');s.panels.push(i);return cue(s,'Screen placed.')},
 l=>{let plants=screens[l].p,winds=screens[l].w,choices=range(9).filter(i=>!plants.includes(i));for(let n=0;n<1<<choices.length;n++){let panels=choices.filter((_,i)=>n>>i&1);if(panels.length<=4&&plants.every(i=>winds.every(d=>!windRisk({panels},i,d))))return [...panels.map(i=>'place:'+i),'test']}throw Error('Wind puzzle impossible')},
 s=>[['🌱',s.plants.filter(i=>s.winds.every(d=>!windRisk(s,i,d))).length/2,'Sheltered'],['🧱',s.panels.length/4,'Screens']])
// Race against a deterministic trail runner, choose cards to advance over
// stepping-stones. Springboards give extra steps; mud stops movement.
// Cards are selected from a hand and replenished with a fixed draw queue.
const raceBoards=[{mud:[4,9],spr:[3,7],hand:[1,2,3],deck:[2,1,3,2,2,3]}, {mud:[5,10],spr:[2,8],hand:[2,1,3],deck:[1,3,2,3,1,2]}, {mud:[3,9],spr:[4,8],hand:[1,3,2],deck:[3,2,1,3,2,1]}]
const moveRace=(s,v)=>{let n=s.pos;for(let i=0;i<v;i++){n++;if(s.mud.includes(n))break}if(s.spr.includes(n))n+=2;return Math.min(13,n)}
add('ginkgo-trail-race','Ginkgo Trail Race','🍂','#f1ce83','#6a644d','Choose stepping cards to race a friendly forest runner.',
 'Your hand holds three step cards. Play one to move forward, then draw the next card. Entering mud ends your move early; landing on a springstone gives two bonus steps. Your rival runs two spaces each turn. Reach the finish at space 13 before the rival.',
 l=>({...dup(raceBoards[l]),pos:0,op:0,turn:0}),
 s=>'<div class="track">'+range(14).map(i=>'<div class="'+(s.mud.includes(i)?'mud':s.spr.includes(i)?'spring':'')+'">'+(i===s.pos?'🦊':i===s.op?'🐇':i===13?'🏁':s.mud.includes(i)?'◉':s.spr.includes(i)?'✦':i)+'</div>').join('')+'</div>'+row(label('Fox',s.pos+'/13'),label('Hare',s.op+'/13'))+rack(...s.hand.map((v,i)=>b('move:'+i,'Step '+v)))+note('Mud stops you · springstones grant +2.'),
 (s,a)=>{let i=+a.split(':')[1];if(i>=s.hand.length)return block(s,'Card unavailable.');let v=s.hand[i];s.pos=moveRace(s,v);s.turn++;s.hand.splice(i,1);if(s.deck.length)s.hand.push(s.deck.shift());if(s.pos===13)return clear(s,'Fox reached the finish first!');s.op=Math.min(13,s.op+2);if(s.op>=13||!s.hand.length)return fail(s,'Hare reached the finish. Try another card order.');return cue(s,'The race continues.')},
 l=>{const initial={...dup(raceBoards[l]),pos:0,op:0,turn:0};let result;function f(s,p){if(s.pos===13){result=p;return true}if(s.op>=13||!s.hand.length)return false;for(let i=0;i<s.hand.length;i++){let t=dup(s),v=t.hand.splice(i,1)[0];t.pos=moveRace(t,v);t.op+=2;if(t.deck.length)t.hand.push(t.deck.shift());if(f(t,[...p,'move:'+i]))return true;}return false;}if(!f(initial,[]))throw Error('Race impossible');return result},
 s=>[['🦊',s.pos/13,'Fox'],['🐇',s.op/13,'Hare']])
export {games}
export const byId=Object.fromEntries(games.map(x=>[x.id,x]))
