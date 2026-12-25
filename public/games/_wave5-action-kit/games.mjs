const dirs=[[0,-1],[1,0],[0,1],[-1,0]],arrow=['↑','→','↓','←'];
export const direction=arrow;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),each=(n,f)=>Array.from({length:n},(_,i)=>f(i)),eq=(p,q)=>p[0]===q[0]&&p[1]===q[1],inside=(p,w,h)=>p[0]>=0&&p[0]<w&&p[1]>=0&&p[1]<h,move=(p,d)=>[p[0]+dirs[d][0],p[1]+dirs[d][1]];
const rng=s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296};
const roll=(s,n)=>Math.floor(rng(s)*n);
const pick=(s,items)=>items[roll(s,items.length)];
function shuffle(s,arr){arr=[...arr];for(let i=arr.length-1;i>0;i--){let j=roll(s,i+1);[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const hit=(s,msg='Lovely!')=>{if(s.end)return;s.progress++;s.points+=100+Math.ceil(s.left);s.note=msg;s.events.push('match');if(s.progress>=s.goal){s.end='win';s.note='Round cleared!';s.events.push('complete')}};
const miss=(s,msg)=>{if(s.end)return;s.note=msg;s.lives--;s.events.push('blocked');if(s.lives<=0){s.end='lose';s.note='Out of hearts. Try a fresh round.'}};
const select=(s,msg)=>{if(msg)s.note=msg;s.events.push('select')};
const card=(label,sub='',cl='')=>({label,sub,cl});
const grid=(w,h,f)=>({w,h,cells:each(w*h,k=>f([k%w,Math.floor(k/w)],k))});
const strip=c=>({w:c.length,h:1,cells:c});
const buttons=ls=>ls.map((label,id)=>({id,label}));
const four=buttons(arrow);
const gamesList=[],add=x=>gamesList.push(x);
const game=(id,name,kicker,help,accent,icon,goal,limit,life,controls,init,act,step,view,bot,direct=false)=>({id,name,kicker,help,accent,icon,goal,limit,life,controls,init,act,step,view,bot,direct});
const countdown=(s,dt,fn)=>{s.phase-=dt;if(s.phase<=0){miss(s,'Time slipped away.');if(!s.end)fn(s)}};

// Track the marked cup through a visible permutation, not through a hidden random choice.
function cupsNext(s){s.jewel=roll(s,4);s.phase=1.15;s.stage='show';s.swaps=2+Math.min(3,Math.floor(s.progress/2));s.pair=[]}
function cupsSwap(s){s.pair=shuffle(s,[0,1,2,3]).slice(0,2);s.stage='swap';s.phase=.78}
add(game('clover-cups','Clover Cups','Follow the acorn through the cup swaps.','Remember which cup holds the acorn. Two cups flash and swap positions each time. Follow the acorn through every swap, then choose its final cup. No peeking until the cups stop!','#ebc887','🥤',6,55,3,buttons(['Cup 1','Cup 2','Cup 3','Cup 4']),
cupsNext,(s,a)=>{if(s.stage!=='choose')return;if(a===s.jewel)hit(s,'Found the acorn!');else miss(s,'The acorn was in cup '+(s.jewel+1)+'.');if(!s.end)cupsNext(s)},
(s,dt)=>{s.phase-=dt;if(s.phase>0)return;if(s.stage==='show')cupsSwap(s);else if(s.stage==='swap'){let [a,b]=s.pair;if(s.jewel===a)s.jewel=b;else if(s.jewel===b)s.jewel=a;s.swaps--;if(s.swaps>0){s.stage='settle';s.phase=.16}else{s.stage='choose';s.phase=4}}else if(s.stage==='settle')cupsSwap(s);else{miss(s,'Choose before the cups leave.');if(!s.end)cupsNext(s)}},
s=>({title:s.stage==='show'?'Remember the acorn':s.stage==='swap'?'Swap cups '+(s.pair[0]+1)+' and '+(s.pair[1]+1):s.stage==='settle'?'Cups have swapped':'Where is the acorn?',detail:s.stage==='choose'?'Choose the final cup':'Track the marked cup through each highlighted swap',board:strip(each(4,i=>card(s.stage==='show'&&i===s.jewel?'🌰':'🥤',s.stage==='swap'&&s.pair.includes(i)?'⇆':'Cup '+(i+1),s.stage==='show'&&i===s.jewel?'gold fill':s.stage==='swap'&&s.pair.includes(i)?'mint fill':''))),meter:s.stage==='choose'?s.phase/4:null}),
s=>s.stage==='choose'?s.jewel:null));

// Direct-swipe clearing, with no double scoring on revisiting a tile.
function citrusNext(s){let n=3+roll(s,3),ids=shuffle(s,each(9,i=>i)),set=new Set(ids.slice(0,n));s.tiles=each(9,i=>set.has(i)?pick(s,['🍊','🍋','🍈']):'🍃');s.remaining=n;s.phase=4.8;s.wait=0}
add(game('citrus-sweep','Citrus Sweep','Sweep ripe fruit, leave the little leaves.','Swipe your finger across ripe citrus to collect it. You can tap individual fruit too. Leaves cost a heart, so plan a careful route. New trays arrive as soon as all ripe fruit is collected.','#f9b764','🍋',24,52,3,buttons(each(9,i=>String(i+1))),
citrusNext,(s,a)=>{if(s.wait||s.tiles[a]==='✓'||!s.tiles[a])return;if(s.tiles[a]==='🍃'){s.tiles[a]='·';miss(s,'Leave the leaves!');return}s.tiles[a]='✓';s.remaining--;hit(s,'Fresh fruit collected.');if(!s.remaining&&!s.end){s.wait=.45;s.note='Tray cleared!'}},
(s,dt)=>{if(s.wait){s.wait-=dt;if(s.wait<=0)citrusNext(s);return}s.phase-=dt;if(s.phase<=0){miss(s,'Fruit tray drifted away.');if(!s.end)citrusNext(s)}},
s=>({title:'Gather the ripe citrus',detail:'Swipe fruit only • leaves are off limits',board:grid(3,3,(p,k)=>card(s.tiles[k],String(k+1),s.tiles[k]==='✓'?'mint fill':s.tiles[k]==='🍃'?'danger':s.tiles[k]==='·'?'':'gold')),meter:s.phase/4.8}),
s=>s.wait?null:s.tiles.findIndex(x=>['🍊','🍋','🍈'].includes(x)),true));

// Pass to an actual receiver; a moving defender intercepts passes in its lane.
function passLanes(s){const r=Math.floor(s.age*1.05+s.offset)%3,b=Math.floor(s.age*1.60+1+s.offset)%3;return [r,b]}
add(game('penguin-pass','Penguin Pass','Thread the pass past the drifting defender.','Your penguin teammate slides across three lanes while a seal blocks different lanes. Pass only toward the teammate’s lane when the seal is elsewhere. Wait for a clear opening; every bad pass costs a heart.','#9de6ef','🐧',10,45,3,buttons(['Pass left','Pass middle','Pass right']),
s=>{s.age=0;s.offset=roll(s,3);s.cool=0;s.last=-1;s.phase=6},(s,a)=>{if(s.cool)return;let [r,b]=passLanes(s);s.last=a;s.cool=.5;if(a===r&&a!==b){hit(s,'Beautiful pass!');s.phase=6}else miss(s,a===b?'Intercepted by the seal!':'No teammate in that lane!')},
(s,dt)=>{s.age+=dt;s.cool=Math.max(0,s.cool-dt);s.phase-=dt;if(s.phase<=0){miss(s,'The teammate moved on.');s.phase=6}},
s=>{let [r,b]=passLanes(s);return {title:'Find a clear passing lane',detail:'Teammate above • seal in the middle',board:grid(3,3,([x,y])=>card(y===0&&x===r?'🐧':y===1&&x===b?'🦭':y===2&&x===1?'⚪':y===1&&x===r&&r!==b?'↑':'·','',y===0&&x===r?'gold fill':y===1&&x===b?'danger':y===1&&x===r&&r!==b?'mint':'')),meter:s.phase/6}},
s=>{let [r,b]=passLanes(s);return s.cool||r===b?null:r}));

// Plate speeds decay independently; limited recovery rate rewards triage.
add(game('porcelain-spin','Porcelain Spin','Keep all three fragile plates spinning.','Three plates slow at different rates. Tap a plate to spin it up, but the spinning hand needs a moment to recover. Keep all three off the floor long enough to complete the show.','#f7d9a9','🍽',10,36,3,buttons(['Spin 1','Spin 2','Spin 3']),
s=>{s.plates=[.92,.82,.72];s.rates=[.19,.23,.29];s.cool=0;s.show=0},(s,a)=>{if(s.cool)return;s.plates[a]=Math.min(1,s.plates[a]+.55);s.cool=.3;select(s,'Plate '+(a+1)+' spinning.')},
(s,dt)=>{s.cool=Math.max(0,s.cool-dt);for(let i=0;i<3;i++){s.plates[i]-=dt*s.rates[i];if(s.plates[i]<=0&&!s.end){miss(s,'A plate fell!');s.plates[i]=.8;s.show=0}}s.show+=dt;if(s.show>=2.5&&!s.end){s.show-=2.5;hit(s,'Still spinning!')}},
s=>({title:'Keep the plate speeds up',detail:'Spin the lowest plate first • brief recovery after each spin',board:strip(s.plates.map((p,i)=>card(p>.65?'◎':p>.3?'◉':'◌',Math.round(Math.max(0,p)*100)+'%',p<.25?'danger':p>.7?'mint fill':'gold'))),meter:s.show/2.5}),
s=>s.cool>0?null:(()=>{let i=s.plates.reduce((a,v,i)=>v<s.plates[a]?i:a,0);return s.plates[i]<.52?i:null})()));

// Actual three-size aperture: leaves leak through wider apertures and fruit jams in smaller ones.
const sizeNames=['small','medium','large'],sizeIcons=['●','⬤','🟠'];
function apertureNext(s){let prev=s.size;s.size=prev===undefined?roll(s,3):(prev+1+roll(s,2))%3;s.duration=2.25-Math.min(s.progress,8)*.04;s.phase=s.duration}
add(game('apricot-aperture','Apricot Aperture','Fit the gate to the approaching fruit.','Fruit rolls toward a sorting gate. Set the smallest opening that will let the fruit through. A too-small opening jams; a too-large opening admits unwanted leaves. Set the gate before the fruit reaches it.','#ffc384','🍑',12,44,3,buttons(['Small','Medium','Large']),
s=>{s.gap=1;apertureNext(s)},(s,a)=>{s.gap=a;select(s,'Gate: '+sizeNames[a])},
(s,dt)=>{s.phase-=dt;if(s.phase<=0){if(s.gap===s.size)hit(s,'Fruit sorted cleanly!');else miss(s,s.gap<s.size?'Fruit jammed the gate.':'Leaves slipped through the gate.');if(!s.end)apertureNext(s)}},
s=>({title:'Incoming '+sizeNames[s.size]+' apricot',detail:'Match the gate size before the fruit arrives',board:strip(each(7,i=>card(i===Math.min(5,Math.floor((1-s.phase/s.duration)*6))?sizeIcons[s.size]:i===6?['│·│','│○│','│⬤│'][s.gap]:'·',i===6?sizeNames[s.gap]:'',i===6?'mint fill':i===Math.min(5,Math.floor((1-s.phase/s.duration)*6))?'gold fill':''))),meter:1-s.phase/s.duration}),
s=>s.gap!==s.size?s.size:null));

// Maze pursuit. The crow takes real shortest steps toward the player; the player has faster moves.
const mazeWalls=[[1,1],[3,2],[1,3]];
const walkable=p=>inside(p,5,5)&&!mazeWalls.some(w=>eq(p,w));
function path(start,target,forbid=null){let q=[{p:start,first:null,len:0}],seen=new Set;while(q.length){let t=q.shift(),k=t.p.join(',');if(seen.has(k))continue;seen.add(k);if(eq(t.p,target))return t;for(let d=0;d<4;d++){let p=move(t.p,d);if(walkable(p)&&(!forbid||!eq(p,forbid)))q.push({p,first:t.first??d,len:t.len+1})}}return null}
function newBerry(s){let opts=each(25,k=>[k%5,Math.floor(k/5)]).filter(p=>walkable(p)&&!eq(p,s.p)&&!eq(p,s.crow)&&path(s.p,p,s.crow));let safer=opts.filter(p=>Math.abs(p[0]-s.crow[0])+Math.abs(p[1]-s.crow[1])>=3);s.berry=pick(s,safer.length?safer:opts)}
function chaseReset(s){s.p=[0,4];s.crow=[4,0];s.crowClock=1.55;s.cool=0;newBerry(s)}
add(game('cardinal-chase','Cardinal Chase','Gather berries before the crow catches up.','Guide the cardinal through the winding shrub maze. Gather berries while a clever crow follows the shortest path to you. You are quicker than the crow; never run onto it or let it corner you.','#ec938e','🐦',10,55,3,four,
chaseReset,(s,a)=>{if(s.cool)return;let p=move(s.p,a);if(!walkable(p))return;if(eq(p,s.crow)){miss(s,'The crow caught you!');if(!s.end)chaseReset(s);return}s.p=p;s.cool=.09;if(eq(s.p,s.berry)){hit(s,'Berry tucked away!');if(!s.end)newBerry(s)}},
(s,dt)=>{s.cool=Math.max(0,s.cool-dt);s.crowClock-=dt;if(s.crowClock<=0){s.crowClock+=1.35;let q=path(s.crow,s.p);if(q?.first!=null)s.crow=move(s.crow,q.first);if(eq(s.crow,s.p)){miss(s,'The crow caught up!');if(!s.end)chaseReset(s)}}},
s=>({title:'Stay ahead of the crow',detail:'Collect berries in the shrub maze • use the four arrows',board:grid(5,5,p=>card(eq(p,s.p)?'🐦':eq(p,s.crow)?'🐦‍⬛':eq(p,s.berry)?'🫐':!walkable(p)?'🌳':'·','',eq(p,s.p)?'mint fill':eq(p,s.crow)?'danger':eq(p,s.berry)?'gold fill':''))}),
s=>{if(s.cool)return null;let choices=each(4,d=>({d,p:move(s.p,d)})).filter(x=>walkable(x.p)&&!eq(x.p,s.crow));if(s.crowClock<.24)choices=choices.filter(x=>Math.abs(x.p[0]-s.crow[0])+Math.abs(x.p[1]-s.crow[1])>1);for(let x of choices)x.len=path(x.p,s.berry,s.crow)?.len??100;choices.sort((a,b)=>a.len-b.len);return choices[0]?.d??null}));

// Extinguish a spreading candle pattern. A lit candle relights a neighbor after each tick.
function candleNext(s){s.lit=Array(9).fill(false);for(let i of shuffle(s,each(9,i=>i)).slice(0,3+Math.min(2,Math.floor(s.progress/3))))s.lit[i]=true;s.spread=1.1;s.cool=0;s.wait=0}
const neighbors=i=>each(4,d=>move([i%3,Math.floor(i/3)],d)).filter(p=>inside(p,3,3)).map(p=>p[0]+p[1]*3);
function candleSpread(s){let possible=s.lit.flatMap((l,i)=>l?neighbors(i).filter(j=>!s.lit[j]):[]);if(possible.length)s.lit[pick(s,possible)]=true;if(s.lit.filter(Boolean).length>=8){miss(s,'Too many candles relit.');if(!s.end)candleNext(s)}}
add(game('candle-quencher','Candle Quencher','Cool the birthday candles before they relight.','Tap each glowing candle to put it out. Neighboring candles relight at regular intervals while any flame remains. Clear the whole cake before eight are lit at once!','#f5bba5','🎂',8,50,3,buttons(each(9,i=>String(i+1))),
candleNext,(s,a)=>{if(s.wait||s.cool||!s.lit[a])return;s.lit[a]=false;s.cool=.13;select(s,'Candle out.');if(s.lit.every(v=>!v)){hit(s,'Make a wish!');if(!s.end)s.wait=.4}},
(s,dt)=>{if(s.wait){s.wait-=dt;if(s.wait<=0)candleNext(s);return}s.cool=Math.max(0,s.cool-dt);s.spread-=dt;if(s.spread<=0){s.spread+=1;candleSpread(s)}},
s=>({title:'Blow out the glowing candles',detail:'Tap flames; do not let their neighbors relight',board:grid(3,3,(p,i)=>card(s.lit[i]?'🕯':'♨',String(i+1),s.lit[i]?'gold fill':'mint')),meter:s.spread/1.1}),
s=>s.wait||s.cool?null:s.lit.findIndex(Boolean),true));

// Compete against a pace runner. Speed is a tradeoff instead of an automatic boost.
const paceNames=['Walk','Jog','Sprint'];
function raceNext(s){s.p=0;s.rival=0;s.stamina=1;s.pace=1;s.wait=0}
add(game('frosted-footrace','Frosted Footrace','Pace your snowy run against a rival.','Change your pace at any time. Sprinting is fastest but drains stamina; walking restores it and jogging slowly rebuilds it. Beat the rival to the flag without exhausting yourself.','#b8dcef','🏃',4,65,3,buttons(paceNames),
raceNext,(s,a)=>{s.pace=a;select(s,paceNames[a]+' pace')},
(s,dt)=>{if(s.wait){s.wait-=dt;if(s.wait<=0)raceNext(s);return}let pace=s.pace;if(s.stamina<.015&&pace===2){pace=0;s.pace=0;miss(s,'Too tired! Walk to recover.')}s.stamina=clamp(s.stamina+[.42,.18,-.39][pace]*dt,0,1);s.p+=[3.2,5.6,10.8][pace]*dt;s.rival+=(6.05+.13*s.progress)*dt;if(s.p>=52){hit(s,'You reached the flag first!');if(!s.end)s.wait=.5}else if(s.rival>=52){miss(s,'The rival reached the flag first.');if(!s.end)s.wait=.5}},
s=>({title:'Pace: '+paceNames[s.pace],detail:'You are mint • sprint uses stamina, jog restores it',board:grid(10,2,([x,y])=>card(x===Math.min(9,Math.floor((y?s.rival:s.p)/52*10))?(y?'🦌':'🏃'):x===9?'⚑':'·','',x===9?'gold':x===Math.min(9,Math.floor((y?s.rival:s.p)/52*10))?(y?'danger':'mint fill'):'')),meter:s.stamina,caption:'STAMINA '+Math.round(s.stamina*100)+'%'}),
s=>s.wait?null:s.pace!==2&&s.stamina>.50?2:s.pace===2&&s.stamina<.23?1:null));

// A short perceptual memory trial: only one object changes identity, not location.
const panoramaSymbols=['🌺','🍄','🪻','🌷','🦋','🌻','🌿','🍓','🍀','🌼'];
function panoNext(s){s.before=shuffle(s,panoramaSymbols).slice(0,6);s.changed=roll(s,6);s.after=[...s.before];s.after[s.changed]=pick(s,panoramaSymbols.filter(x=>!s.before.includes(x)));s.stage='study';s.phase=1.6}
add(game('petal-panorama','Petal Panorama','Spot the one flower that changed.','Study six little garden objects. A short curtain hides them, then one changes. Tap the changed square before the time runs out. The other five stay exactly where they were.','#eeb9dd','🌷',8,54,3,buttons(each(6,i=>String(i+1))),
panoNext,(s,a)=>{if(s.stage!=='choose')return;if(a===s.changed)hit(s,'You spotted the change!');else miss(s,'The change was square '+(s.changed+1)+'.');if(!s.end)panoNext(s)},
(s,dt)=>{s.phase-=dt;if(s.phase<=0){if(s.stage==='study'){s.stage='curtain';s.phase=.35}else if(s.stage==='curtain'){s.stage='choose';s.phase=3.7}else{miss(s,'The new scene drifted away.');if(!s.end)panoNext(s)}}},
s=>({title:s.stage==='study'?'Study the six objects':s.stage==='curtain'?'A petal curtain…':'Which square changed?',detail:'Exactly one object changes • tap its square',board:grid(3,2,(p,k)=>card(s.stage==='study'?s.before[k]:s.stage==='choose'?s.after[k]:'🌿',String(k+1),s.stage==='curtain'?'':'mint')),meter:s.stage==='choose'?s.phase/3.7:null}),
s=>s.stage==='choose'?s.changed:null,true));

// Cancel the net displacement of a traveling wave through a finite number of pulses.
const waveSteps=[-2,-1,1,2];
function waveNext(s){s.net=pick(s,[-4,-3,-2,-1,1,2,3,4]);s.pulses=0;s.phase=3.6}
add(game('dewdrop-duel','Dewdrop Duel','Cancel the ripple before it reaches the bank.','An incoming ripple displaces the center of the pond up or down. Add a positive or negative counterpulse of one or two units. Bring the net wave exactly to zero within three pulses before it reaches the bank.','#a7def0','💧',12,54,3,buttons(['−2','−1','+1','+2']),
waveNext,(s,a)=>{s.net+=waveSteps[a];s.pulses++;select(s,'Net ripple: '+s.net);if(s.net===0){hit(s,'Ripples canceled!');if(!s.end)waveNext(s)}else if(s.pulses>=3){miss(s,'The ripples did not cancel.');if(!s.end)waveNext(s)}},
(s,dt)=>countdown(s,dt,waveNext),
s=>({title:'Net wave: '+(s.net>0?'+':'')+s.net,detail:'Bring it to zero in '+(3-s.pulses)+' pulse'+(3-s.pulses===1?'':'s'),board:grid(9,3,([x,y])=>card(x===clamp(s.net+4,0,8)&&y===1?'💧':x===4&&y===1?'◉':x===4?'│':y===1?'·':'','',x===4?'mint':x===clamp(s.net+4,0,8)&&y===1?'gold fill':'')),meter:s.phase/3.6}),
s=>s.net>1?0:s.net===1?1:s.net===-1?2:3));

// Whisk each sector individually. Overworking already smooth batter ruins a batch.
function mixNext(s){s.lumps=each(6,()=>1+roll(s,2));s.pos=0;s.phase=9.4}
add(game('meringue-mixer','Meringue Mixer','Move the whisk and smooth each section.','Rotate your whisk left or right around the mixing bowl. Whisk a rough section to remove one lump. Do not whisk a smooth section again; the batter will overmix. Smooth every section before the timer runs out.','#f0d8b9','🥣',5,65,3,buttons(['↶ Rotate','Whisk','Rotate ↷']),
mixNext,(s,a)=>{if(a!==1){s.pos=(s.pos+(a===0?5:1))%6;select(s);return}if(!s.lumps[s.pos]){miss(s,'That section was already smooth.');if(!s.end)mixNext(s);return}s.lumps[s.pos]--;select(s,'Whisked!');if(s.lumps.every(v=>v===0)){hit(s,'Perfect meringue!');if(!s.end)mixNext(s)}},
(s,dt)=>countdown(s,dt,mixNext),
s=>({title:'Whisk the lumpy sections',detail:'Rotate around the bowl • whisk only where lumps remain',board:grid(3,3,(p,k)=>{let j=[0,1,2,5,8,7].indexOf(k);return j<0?card(k===4?'🥣':'·'):card(s.lumps[j]?'●'.repeat(s.lumps[j]):'✓',j===s.pos?'WHISK':'',j===s.pos?'gold fill':s.lumps[j]?'gold':'mint')}),meter:s.phase/9.4}),
s=>{if(s.lumps[s.pos])return 1;for(let d=1;d<=3;d++){if(s.lumps[(s.pos+d)%6])return 2;if(s.lumps[(s.pos+6-d)%6])return 0}return null}));

// Simultaneous monitoring of two independent streams, not a single target rhythm.
const daisyShapes=['✦','◆','●','▲','✿'];
function daisyNext(s){s.target=roll(s,5);s.phase=5;s.cards=[roll(s,5),roll(s,5)];s.clocks=[.75,1.2]}
add(game('daisy-doubletake','Daisy Doubletake','Watch two flower streams at once.','Look for the target symbol in either of the two changing streams. Tap its side while that exact symbol is visible. Both streams change at different speeds, so keep an eye on both.','#f5c78a','🌼',10,52,3,buttons(['Left stream','Right stream']),
daisyNext,(s,a)=>{if(s.cards[a]===s.target)hit(s,'Matching flower!');else miss(s,'That symbol was not the target.');if(!s.end)daisyNext(s)},
(s,dt)=>{for(let i=0;i<2;i++){s.clocks[i]-=dt;if(s.clocks[i]<=0){s.cards[i]=(s.cards[i]+1+roll(s,4))%5;s.clocks[i]+=i?1.05:.73}}s.phase-=dt;if(s.phase<=0){miss(s,'That match drifted away.');if(!s.end)daisyNext(s)}},
s=>({title:'Find '+daisyShapes[s.target],detail:'Tap the matching stream when you see it',board:strip(s.cards.map((x,i)=>card(daisyShapes[x],i?'RIGHT':'LEFT',x===s.target?'gold fill':'mint'))),meter:s.phase/5}),
s=>s.cards.includes(s.target)?s.cards.indexOf(s.target):null));

// Four-ratio gearbox. RPM depends on speed/gear; over-revving builds heat, early shifts bog down.
const ratios=[13,23,36,51];
function gearReset(s){s.speed=0;s.gear=0;s.heat=0;s.cool=0}
const rpm=s=>(s.speed+3)/ratios[s.gear];
add(game('gearshift-grove','Gearshift Grove','Shift at the right moment as the little cart speeds up.','The cart accelerates automatically. Shift up just before the RPM marker reaches the red zone. Shift down if you bog down in a high gear. A hot motor stalls, so watch both RPM and temperature.','#c8db9e','🚙',8,50,3,buttons(['Shift down','Shift up']),
s=>{gearReset(s);s.distance=0},(s,a)=>{if(s.cool)return;s.gear=clamp(s.gear+(a?1:-1),0,3);s.cool=.3;select(s,'Gear '+(s.gear+1))},
(s,dt)=>{s.cool=Math.max(0,s.cool-dt);let r=rpm(s);let acc=r<.3?1.4:r>.94?-.2:4.6-1.4*s.gear/3;s.speed=clamp(s.speed+acc*dt,0,s.gear===3?ratios[3]*.87-3:ratios[s.gear]*1.05);s.heat=clamp(s.heat+(r>.92?.50:-.22)*dt,0,1);if(s.heat>=1){miss(s,'Motor overheated!');if(!s.end)gearReset(s)}s.distance+=s.speed*dt;if(s.distance>=100){s.distance-=100;hit(s,'Trail checkpoint!')}},
s=>({title:'Gear '+(s.gear+1)+' · '+Math.round(s.speed)+' km/h',detail:'Shift around 75–85% RPM; red is too hot',board:grid(10,2,([x,y])=>card(x===Math.min(9,Math.floor((y?s.heat:rpm(s))*10))?(y?'🌡':'▲'):'·',x===0?(y?'HEAT':'RPM'):'',x>=9?'danger':!y&&x>=6?'gold':x===Math.min(9,Math.floor((y?s.heat:rpm(s))*10))?'mint fill':'')),meter:s.heat,caption:'HEAT '+Math.round(s.heat*100)+'%'}),
s=>s.cool?null:rpm(s)>.76&&s.gear<3?1:rpm(s)<.30&&s.gear>0?0:null));

// Inertial top stabilization, with outward tipping torque and wind. Small counter nudges.
function topReset(s){s.x=.1;s.y=-.1;s.vx=0;s.vy=0;s.wind=roll(s,4);s.windClock=1.2;s.cool=0;s.sec=0}
add(game('willow-whirl','Willow Whirl','Nudge a spinning top back to balance.','The spinning top drifts and tips as a changing breeze pushes it. Give short nudges opposite its motion to bring it back toward the center. Momentum matters: large tilts topple the top.','#cfb5f4','🌀',9,38,3,four,
topReset,(s,a)=>{if(s.cool)return;s.vx+=dirs[a][0]*.42;s.vy+=dirs[a][1]*.42;s.cool=.22;select(s)},
(s,dt)=>{s.windClock-=dt;if(s.windClock<=0){s.wind=roll(s,4);s.windClock+=1.45}s.cool=Math.max(0,s.cool-dt);let [wx,wy]=dirs[s.wind];s.vx+=(s.x*.7+wx*.32-s.vx*.66)*dt;s.vy+=(s.y*.7+wy*.32-s.vy*.66)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(Math.hypot(s.x,s.y)>1){miss(s,'The top toppled.');if(!s.end)topReset(s);return}s.sec+=dt;if(s.sec>=2.6){s.sec-=2.6;hit(s,'Top still spinning!')}},
s=>({title:'Breeze '+arrow[s.wind],detail:'Drift '+(Math.abs(s.vx)+Math.abs(s.vy)<.08?'still':Math.abs(s.vx)>=Math.abs(s.vy)?(s.vx>0?'→':'←'):(s.vy>0?'↓':'↑'))+' • counter and stay centered',board:grid(5,5,([x,y])=>card(x===clamp(Math.round(2+s.x*2),0,4)&&y===clamp(Math.round(2+s.y*2),0,4)?'🌀':x===2&&y===2?'◎':'·','',x===clamp(Math.round(2+s.x*2),0,4)&&y===clamp(Math.round(2+s.y*2),0,4)?(Math.hypot(s.x,s.y)>.65?'danger':'mint fill'):x===2&&y===2?'gold':'')),meter:1-clamp(Math.hypot(s.x,s.y),0,1),caption:'BALANCE'}),
s=>{if(s.cool)return null;let x=s.x*1.9+s.vx,y=s.y*1.9+s.vy;if(Math.max(Math.abs(x),Math.abs(y))<.2)return null;return Math.abs(x)>Math.abs(y)?(x>0?3:1):(y>0?0:2)}));

// Count the passengers as each signed boarding event appears. Total stays hidden.
function craneNext(s){s.total=2+roll(s,5);s.start=s.total;s.eventsList=[];let n=3+Math.min(3,Math.floor(s.progress/2));for(let i=0;i<n;i++){let choices=[-2,-1,1,2].filter(x=>s.total+x>=1&&s.total+x<=9);let x=pick(s,choices);s.eventsList.push(x);s.total+=x}s.answers=shuffle(s,[s.total,...shuffle(s,each(9,i=>i+1).filter(x=>x!==s.total)).slice(0,3)]);s.stage='show';s.index=-1;s.phase=1.1}
add(game('crane-counter','Crane Counter','Keep a running count of cranes boarding the tram.','Remember the starting passenger count. Cranes board and leave one group at a time, but the total is hidden. When the tram departs, pick the correct number of passengers still aboard.','#d5c8fa','🚋',7,63,3,buttons(['Answer 1','Answer 2','Answer 3','Answer 4']),
craneNext,(s,a)=>{if(s.stage!=='choose')return;if(s.answers[a]===s.total)hit(s,'Correct passenger count!');else miss(s,'There were '+s.total+' cranes aboard.');if(!s.end)craneNext(s)},
(s,dt)=>{s.phase-=dt;if(s.phase>0)return;if(s.stage==='show'||s.stage==='events'){s.index++;if(s.index>=s.eventsList.length){s.stage='choose';s.phase=3.5}else{s.stage='events';s.phase=.78}}else{miss(s,'The tram left.');if(!s.end)craneNext(s)}},
s=>({title:s.stage==='show'?'Starting count: '+s.start:s.stage==='events'?Math.abs(s.eventsList[s.index])+(s.eventsList[s.index]>0?' crane(s) board':' crane(s) leave'):'How many are still aboard?',detail:s.stage==='choose'?'Pick the final count':s.stage==='events'?'Group '+(s.index+1)+' / '+s.eventsList.length+' • keep a running total':'Remember the starting count',board:strip(s.stage==='choose'?s.answers.map((n,i)=>card(String(n),'Answer '+(i+1),'gold')):[card(s.stage==='show'?String(s.start):(s.eventsList[s.index]>0?'+':'')+s.eventsList[s.index],'','giant mint')]),meter:s.stage==='choose'?s.phase/3.5:s.stage==='events'?s.phase/.78:s.phase/1.1}),
s=>s.stage==='choose'?s.answers.indexOf(s.total):null));

// Actual mirror-axis classification using random binary grids; validate computed symmetry.
function axes(c){let v=true,h=true;for(let y=0;y<5;y++)for(let x=0;x<5;x++){if(c[y*5+x]!==c[y*5+4-x])v=false;if(c[y*5+x]!==c[(4-y)*5+x])h=false}return v&&h?2:v?0:h?1:3}
function flakeNext(s){let kind=roll(s,4),c;for(let tries=0;tries<100;tries++){c=each(25,()=>roll(s,2));for(let y=0;y<5;y++)for(let x=0;x<5;x++){if(kind===0||kind===2)c[y*5+x]=c[y*5+Math.min(x,4-x)];if(kind===1||kind===2)c[y*5+x]=c[Math.min(y,4-y)*5+x]}if(axes(c)===kind)break}s.flake=c;s.kind=axes(c);s.phase=3.5}
add(game('snowflake-sifter','Snowflake Sifter','Classify a real mirror-symmetric snowflake.','Each snowflake forms a five-by-five tile pattern. Decide if its left and right halves mirror, its top and bottom halves mirror, both, or neither. Choose the true reflection rule before the timer ends.','#b1e3ff','❄',12,54,3,buttons(['Vertical','Horizontal','Both','Neither']),
flakeNext,(s,a)=>{if(a===s.kind)hit(s,'Symmetry spotted!');else miss(s,'That reflection rule was not true.');if(!s.end)flakeNext(s)},
(s,dt)=>countdown(s,dt,flakeNext),
s=>({title:'Which mirror axis works?',detail:'Reflect left/right (vertical) or top/bottom (horizontal)',board:grid(5,5,(p,k)=>card(s.flake[k]?'✦':'·','',s.flake[k]?'mint fill':'')),meter:s.phase/3.5}),
s=>s.kind));

export const games=Object.fromEntries(gamesList.map(g=>[g.id,g]));
export function create(g,seed=42){const s={seed:seed>>>0,left:g.limit,goal:g.goal,lives:g.life,progress:0,points:0,events:[],end:null,note:g.kicker};g.init(s);return s}
export function tick(g,s,dt){if(s.end||!Number.isFinite(dt)||dt<=0)return;s.left=Math.max(0,s.left-dt);g.step(s,dt);if(!s.end&&s.left<=0){s.end='lose';s.note='Time finished. Try another run.';s.events.push('blocked')}}
export function act(g,s,a){if(!s.end&&g.controls.some(x=>x.id===a))g.act(s,a)}
export {axes,passLanes,rpm,path};
