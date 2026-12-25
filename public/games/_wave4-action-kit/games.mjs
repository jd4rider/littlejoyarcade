const dirs=[[0,-1],[1,0],[0,1],[-1,0]],arrow=['↑','→','↓','←'];
export const direction=arrow;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],inside=(p,w,h)=>p[0]>=0&&p[0]<w&&p[1]>=0&&p[1]<h;
const move=(p,d)=>[p[0]+dirs[d][0],p[1]+dirs[d][1]];
const rng=s=>{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;};
const roll=(s,n)=>Math.floor(rng(s)*n);
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const hit=(s,msg='Lovely!')=>{s.points+=100+Math.max(0,Math.ceil(s.left));s.progress++;s.note=msg;s.events.push('match');if(s.progress>=s.goal){s.end='win';s.events.push('complete');s.note='Round cleared!'}};
const miss=(s,msg='Try again!')=>{s.lives--;s.note=msg;s.events.push('blocked');if(s.lives<=0){s.end='lose';s.note='Round over. Try a fresh run.'}};
const card=(label,sub='',cl='')=>({label,sub,cl});
const buttons=(labels)=>labels.map((label,id)=>({id,label}));
const four=buttons(arrow);
const grid=(w,h,paint)=>({w,h,cells:each(w*h,k=>paint([k%w,Math.floor(k/w)],k))});
const strip=(cells)=>({w:cells.length,h:1,cells});
const game=(id,name,kicker,help,accent,icon,goal,limit,life,controls,init,act,step,view,bot)=>({id,name,kicker,help,accent,icon,goal,limit,life,controls,init,act,step,view,bot});
const standard=(s,dt)=>{};
const rounds=(s,dt,fn)=>{s.phase-=dt;if(s.phase<=0){miss(s,'Time slipped by.');if(!s.end)fn(s)}};
const gamesList=[];
function add(g){gamesList.push(g)}

// Opposed motion: both actors must simultaneously occupy paired moon gates.
const twinTargets=[[0,0],[3,1],[1,3],[2,0],[0,2],[3,3],[1,0],[2,3]];
add(game('twin-fireflies','Twin Fireflies','Two lanterns, one mirrored dance.','Move the gold firefly with arrows. Its mint twin moves in the opposite direction. Line both up with their matching rings; eight pairs to clear.','#f7ca76','✨',8,55,3,four,
s=>{s.p=[1,1];s.target=twinTargets[0]},
(s,a)=>{let p=move(s.p,a);if(!inside(p,4,4))return;s.p=p;if(eq(p,s.target)){hit(s,'Both lights found their rings!');s.target=twinTargets[Math.min(s.progress,twinTargets.length-1)]}},standard,
s=>({title:'Mirrored meadow',detail:'Gold and mint move together',board:grid(4,4,p=>card(eq(p,s.p)?'✦':eq(p,[3-s.p[0],3-s.p[1]])?'✧':eq(p,s.target)?'◎':eq(p,[3-s.target[0],3-s.target[1]])?'◉':'·','',eq(p,s.target)?'gold':eq(p,[3-s.target[0],3-s.target[1]])?'mint':eq(p,s.p)?'gold fill':eq(p,[3-s.p[0],3-s.p[1]])?'mint fill':''))}),
s=>s.p[0]!==s.target[0]?(s.p[0]<s.target[0]?1:3):(s.p[1]<s.target[1]?2:0)));

// Your old positions remain briefly unsafe; winding targets force careful turns.
const echoTargets=[[0,1],[0,3],[2,3],[3,1],[3,0],[1,0],[1,2],[3,3]];
function echoBot(s){let todo=[{p:s.p,h:s.trail,first:null}],seen=new Set;while(todo.length){let q=todo.shift(),key=JSON.stringify([q.p,q.h]);if(seen.has(key))continue;seen.add(key);if(eq(q.p,s.target)&&q.first!=null)return q.first;for(let a=0;a<4;a++){let p=move(q.p,a);if(inside(p,4,4)&&!q.h.some(v=>eq(v,p)))todo.push({p,h:[q.p,...q.h].slice(0,2),first:q.first??a})}}return 0}
add(game('echo-steps','Echo Steps','Outrun your own shadow.','Move through the meadow in four directions. Your previous two footprints become ghost traps. Collect each moonstone without stepping backward onto a ghost.','#9eb4ff','👣',8,60,3,four,
s=>{s.p=[1,1];s.trail=[];s.target=echoTargets[0]},
(s,a)=>{let p=move(s.p,a);if(!inside(p,4,4))return;if(s.trail.some(v=>eq(v,p))){miss(s,'Ghost footprint!');s.trail=[];return}s.trail=[s.p,...s.trail].slice(0,2);s.p=p;if(eq(p,s.target)){hit(s,'Moonstone collected!');s.target=echoTargets[Math.min(s.progress,echoTargets.length-1)]}},standard,
s=>({title:'The shadow trail',detail:'Previous two squares are forbidden',board:grid(4,4,p=>card(eq(p,s.p)?'🐾':s.trail.some(v=>eq(v,p))?'👻':eq(p,s.target)?'☾':'·','',eq(p,s.target)?'gold':s.trail.some(v=>eq(v,p))?'danger':eq(p,s.p)?'mint':''))}),echoBot));

// Timing with alternating rope speed and genuine collision at center.
add(game('double-dutch-daisies','Double Dutch Daisies','Jump the crossing ropes.','Wait until the rope reaches the highlighted jump band, then tap Jump. The two ropes alternate their speed. Air time is short, so jumping too early can miss.','#f3acda','🌼',10,45,3,buttons(['Jump']),
s=>{s.rope=0;s.air=0;s.speed=.48;s.cycle=0},
(s,a)=>{if(s.air<=0){s.air=.72;s.events.push('select');s.note='Up!'}},
(s,dt)=>{s.air=Math.max(0,s.air-dt);let old=s.rope;s.rope+=s.speed*dt;if(old<.84&&s.rope>=.84){if(s.air>0)hit(s,'Clean jump!');else miss(s,'Rope caught your toes.')}if(s.rope>=1){s.rope-=1;s.cycle++;s.speed=.48+(s.cycle%3)*.08}},
s=>({title:s.cycle%2?'Mint rope':'Rose rope',detail:'Jump when the rope enters the gold band',board:strip(each(12,i=>card(i===10?(s.air>0?'🌼':'🧍'):i===Math.floor(s.rope*12)?'━':'·','',i>=6&&i<=10?'gold':i===Math.floor(s.rope*12)?'mint fill':''))),meter:s.rope,caption:s.air>0?'AIRBORNE':'READY'}),s=>s.rope>=.60&&s.rope<.84&&s.air===0?0:null));

// Stealth braking: repeated advance while shade, blocked by spotted phases.
add(game('hush-hops','Hush Hops','Dash in shade, freeze in light.','Cross the stage one hop at a time. Hop whenever the curtain is dark. The watchful lantern lights at changing intervals; a hop in the light loses a heart.','#ad9ae7','🐇',18,48,3,buttons(['Hop']),
s=>{s.light=false;s.phase=2.2},
(s,a)=>{if(s.light)miss(s,'Spotted! Freeze in the light.');else if(!s.cool){hit(s,'Quiet hop.');s.cool=.19}},
(s,dt)=>{s.cool=Math.max(0,(s.cool||0)-dt);s.phase-=dt;if(s.phase<=0){s.light=!s.light;s.phase=s.light?.65+rng(s)*.65:1.55+rng(s)*.9}},
s=>({title:s.light?'STOP — lantern on!':'GO — curtain in shade',detail:'Hop only during darkness',board:strip(each(9,i=>card(i===s.progress%8?'🐇':i===8?'🚪':'·','',s.light?'danger':i===s.progress%8?'mint fill':''))),meter:clamp(s.phase/2.5,0,1),caption:s.light?'FREEZE':'HOP'}),s=>!s.light&&!s.cool?0:null));

// Reaction starts with an unpredictable waiting phase, fake amber flash, and green signal.
function sprintNext(s){s.stage='wait';s.phase=.7+rng(s)*1.5;s.delay=0;s.amber=false}
add(game('saffron-sprint','Saffron Sprint','Wait for green, then launch instantly.','Start each sprint only on the green signal. Amber flashes are false starts. React within the short green window to finish the sprint; launching early or missing the green loses a heart.','#f5cb79','🏁',10,50,3,buttons(['LAUNCH']),
s=>sprintNext(s),(s,a)=>{if(s.stage==='green'){s.points+=Math.max(0,Math.floor(s.phase*400));hit(s,'Quick launch!')}else miss(s,'False start! Watch for green.');if(!s.end)sprintNext(s)},
(s,dt)=>{s.phase-=dt;if(s.stage==='wait'){s.amber=s.phase>.18&&s.phase<.42;if(s.phase<=0){s.stage='green';s.phase=1.45}}else if(s.phase<=0){miss(s,'Missed the green!');if(!s.end)sprintNext(s)}},
s=>({title:s.stage==='green'?'GREEN — LAUNCH!':s.amber?'AMBER — WAIT':'RED — WAIT',detail:'One genuine start signal per race',board:strip([card('●','','danger'+(s.stage==='wait'&&!s.amber?' fill':'')),card('●','','gold'+(s.amber?' fill':'')),card('●','','mint'+(s.stage==='green'?' fill':''))]),meter:s.stage==='green'?s.phase/1.45:null}),s=>s.stage==='green'?0:null));

// Continuous moving scope. Position needs tracking over time, not one shot.
function scopeTarget(s){let n=s.progress+1;s.target=[(n*2+roll(s,2))%4,(n*3+roll(s,2))%4]}
add(game('starlock-scope','Starlock Scope','Keep the star in focus.','Move your telescope scope with arrows. Keep its ring centered on the moving star for a full second to lock it. The star jumps to a new quadrant after each lock.','#b7caff','🔭',8,50,3,four,
s=>{s.p=[1,1];s.lock=0;scopeTarget(s);s.phase=5},
(s,a)=>{let p=move(s.p,a);if(inside(p,4,4))s.p=p},
(s,dt)=>{s.phase-=dt;s.lock=eq(s.p,s.target)?s.lock+dt:Math.max(0,s.lock-dt*2);if(s.lock>=1){hit(s,'Star locked!');s.lock=0;scopeTarget(s);s.phase=5}else if(s.phase<=0){miss(s,'Star slipped out of view.');scopeTarget(s);s.phase=5;s.lock=0}},
s=>({title:'Telescope field',detail:'Hold the scope on the star until it locks',board:grid(4,4,p=>card(eq(p,s.p)&&eq(p,s.target)?'✷':eq(p,s.p)?'○':eq(p,s.target)?'★':'·','',eq(p,s.target)?'gold':eq(p,s.p)?'mint':'')),meter:s.lock,caption:'LOCK '+Math.round(s.lock*100)+'%'}),s=>eq(s.p,s.target)?null:s.p[0]!==s.target[0]?(s.p[0]<s.target[0]?1:3):(s.p[1]<s.target[1]?2:0)));

// Traffic crossing, moving lanes have different speeds; stay out of occupied squares.
function cars(s,row){if(row===0||row===5)return [];let o=Math.floor(s.age*(row%2?1.15:.8));return [((row*2+(row%2?o:-o))%5+5)%5]}
function crossSafe(s,p){return inside(p,5,6)&&!cars(s,p[1]).includes(p[0])}
add(game('clover-crossing','Clover Crossing','Cross four busy trails.','Use arrows to step across shifting petal carts. The gold end row is safe. Wait for each lane to open; cars move even while you wait. Make four crossings.','#9edcc0','🍀',4,55,3,four,
s=>{s.p=[2,5];s.age=0;s.cool=0},
(s,a)=>{if(s.cool)return;let p=move(s.p,a);if(!inside(p,5,6))return;if(!crossSafe(s,p)){miss(s,'A petal cart blocked the trail.');s.p=[2,5];s.cool=.2;return}s.p=p;s.cool=.12;if(p[1]===0){hit(s,'Safe crossing!');s.p=[2,5]}},
(s,dt)=>{s.age+=dt;s.cool=Math.max(0,s.cool-dt);if(!crossSafe(s,s.p)){miss(s,'Watch the rolling carts.');s.p=[2,5];s.cool=.22}},
s=>({title:'Rolling petal carts',detail:'Gold bank at the top; cross when clear',board:grid(5,6,p=>card(eq(p,s.p)?'🍀':cars(s,p[1]).includes(p[0])?'▰':p[1]===0?'✦':'·','',p[1]===0?'gold':cars(s,p[1]).includes(p[0])?'danger':eq(p,s.p)?'mint fill':''))}),
s=>s.cool?null:crossSafe({...s,age:s.age+.22},move(s.p,0))&&crossSafe(s,move(s.p,0))?0:null));

// Translating short/long symbol code (explicit visual pattern, no audio dependence).
const alphabet=[['A','· —'],['N','— ·'],['S','· · ·'],['O','— — —'],['R','· — ·'],['K','— · —'],['U','· · —'],['D','— · ·']];
function morseNext(s){let p=alphabet[s.progress%alphabet.length];s.letter=p[0];s.pattern=p[1].split(' ').map(x=>x==='·'?0:1);s.entered=[];s.phase=6}
add(game('marmot-morse','Marmot Morse','Send each little telegram.','Each telegram shows its Morse pattern. Tap DOT or DASH in order before the timer runs out. A wrong signal resets that telegram, and costs a heart.','#f3c97a','📨',8,55,3,buttons(['· DOT','— DASH']),
s=>morseNext(s),(s,a)=>{if(a!==s.pattern[s.entered.length]){miss(s,'Signal mixed up.');s.entered=[];return}s.entered.push(a);s.events.push('select');if(s.entered.length===s.pattern.length){hit(s,'Telegram sent!');if(!s.end)morseNext(s)}},(s,dt)=>rounds(s,dt,morseNext),
s=>({title:'Transmit '+s.letter,detail:'Tap the short and long signals in order',board:strip(s.pattern.map((x,i)=>card(x?'—':'·','',i<s.entered.length?'mint fill':'gold'))),meter:s.phase/6}),s=>s.pattern[s.entered.length]));

// Directional symbol passes a fixed target; timing and correctness both matter.
function rhythmNext(s){s.next=roll(s,4);s.phase=2.1-(Math.min(s.progress,8)*.055);s.duration=s.phase;s.sent=false}
add(game('ribbon-relay','Ribbon Relay','Catch the traveling arrows in the beat zone.','An arrow slides across the ribbon. Press its matching direction only when it reaches the highlighted gold beat zone. Too early, too late or wrong direction costs a heart.','#ea97b7','🎀',12,45,3,four,
s=>rhythmNext(s),(s,a)=>{let q=1-s.phase/s.duration;if(s.sent)return;s.sent=true;if(a===s.next&&q>=.4&&q<=.9)hit(s,'On the beat!');else miss(s,'Missed the beat.');if(!s.end)rhythmNext(s)},(s,dt)=>rounds(s,dt,rhythmNext),
s=>({title:'Follow the ribbon',detail:'Press '+arrow[s.next]+' when its token enters gold',board:strip(each(10,i=>card(i===Math.min(9,Math.floor((1-s.phase/s.duration)*10))?arrow[s.next]:'·','',i>=4&&i<=8?'gold':i===Math.min(9,Math.floor((1-s.phase/s.duration)*10))?'mint fill':''))),meter:1-s.phase/s.duration}),s=>1-s.phase/s.duration>.57?s.next:null));

// N-back recognition, not sequence reproduction.
function ravenNext(s){s.history.push(s.symbol);s.symbol=roll(s,4);if(s.history.length>=2&&roll(s,3)===0)s.symbol=s.history[s.history.length-2];s.phase=3}
add(game('raven-recall','Raven Recall','Was that the same symbol two cards ago?','Watch symbols one at a time. Say SAME only if the current symbol matches exactly two cards earlier. The first two cards establish your memory; answer quickly after that.','#a99fe9','🐦‍⬛',12,48,3,buttons(['DIFFERENT','SAME']),
s=>{s.symbol=roll(s,4);s.history=[];s.phase=2},
(s,a)=>{if(s.history.length<2)return;let same=s.symbol===s.history[s.history.length-2];if(a===Number(same))hit(s,'Sharp memory!');else miss(s,'That was a different card.');if(!s.end)ravenNext(s)},
(s,dt)=>{s.phase-=dt;if(s.phase<=0){if(s.history.length>=2)miss(s,'Card escaped your memory.');if(!s.end)ravenNext(s)}},
s=>({title:s.history.length<2?'Memorize card '+(s.history.length+1):'Same as two cards ago?',detail:'Moon, leaf, feather and star',board:strip([card(['☾','🍃','🪶','✦'][s.symbol],'','giant mint')]),meter:s.phase/(s.history.length<2?2:3)}),s=>s.history.length<2?null:Number(s.symbol===s.history[s.history.length-2])));

// Two-axis moving crosshair target, each axis must be independently locked during its sweep.
function pinpointNext(s){s.target=[roll(s,4),roll(s,4)];s.axis=0;s.scan=0;s.locked=-1;s.phase=8}
function scanIndex(s){return Math.floor(s.scan*1.8)%4}
add(game('daffodil-pinpoint','Daffodil Pinpoint','Lock two moving axes to reach the flower.','The glowing scan line sweeps left to right. Tap LOCK when it passes the flower column. Then lock the sweeping row when it passes the flower. Both axes must be correct, so timing matters twice.','#f4db75','🌼',8,60,3,buttons(['LOCK']),
s=>pinpointNext(s),(s,a)=>{let pos=scanIndex(s);if(pos!==s.target[s.axis]){miss(s,'Axis missed. Start both locks again.');s.axis=0;s.locked=-1;s.scan=0;s.phase=8;return}if(s.axis===0){s.locked=pos;s.axis=1;s.scan=0;s.events.push('select');s.note='Column locked. Find the row!'}else{hit(s,'Flower found!');if(!s.end)pinpointNext(s)}},
(s,dt)=>{s.scan+=dt;s.phase-=dt;if(s.phase<=0){miss(s,'Scan expired.');if(!s.end)pinpointNext(s)}},
s=>({title:s.axis===0?'Lock the flower column':'Lock the flower row',detail:'Tap as the mint scan crosses the golden blossom',board:grid(4,4,p=>card(eq(p,s.target)?'✿':p[s.axis]===scanIndex(s)?'✦':p[0]===s.locked?'│':'·','',eq(p,s.target)?'gold fill':p[s.axis]===scanIndex(s)?'mint fill':p[0]===s.locked?'mint':'')),meter:s.phase/8}),s=>scanIndex(s)===s.target[s.axis]?0:null));

// Classic continuous growing-tail arcade, control turns under a fixed clock.
function snakeFood(s){let free=each(36,k=>[k%6,Math.floor(k/6)]).filter(p=>!s.body.some(b=>eq(b,p)));return free[roll(s,free.length)]}
function snakeBot(s){let q=[{p:s.body[0],d:s.dir,first:null}],seen=new Set;while(q.length){let z=q.shift();if(eq(z.p,s.food)&&z.first!=null)return z.first;let key=z.p.join()+','+z.d;if(seen.has(key))continue;seen.add(key);for(let a=0;a<4;a++){if(a===(z.d+2)%4)continue;let p=move(z.p,a);if(inside(p,6,6)&&!s.body.slice(0,-1).some(b=>eq(b,p)))q.push({p,d:a,first:z.first??a})}}return s.dir}
add(game('acorn-alley','Acorn Alley','Grow a winding squirrel trail.','Guide the trail with four arrows. Collect acorns to grow longer. Never reverse into your tail, touch the wall or collide with your body. Ten acorns clear the round.','#e6ad79','🌰',10,65,3,four,
s=>{s.body=[[2,3],[1,3],[0,3]];s.dir=1;s.want=1;s.food=snakeFood(s);s.phase=.48},
(s,a)=>{if(a!==(s.dir+2)%4)s.want=a},
(s,dt)=>{s.phase-=dt;if(s.phase>0)return;s.phase=.42;s.dir=s.want;let p=move(s.body[0],s.dir),eat=eq(p,s.food),blocked=s.body.slice(0,eat?undefined:-1).some(b=>eq(b,p));if(!inside(p,6,6)||blocked){miss(s,'Trail tangled.');s.body=[[2,3],[1,3],[0,3]];s.dir=s.want=1;s.food=snakeFood(s);return}s.body.unshift(p);if(eat){hit(s,'Acorn collected!');s.food=snakeFood(s)}else s.body.pop()},
s=>({title:'Acorn trail',detail:'Longer tail, trickier turns',board:grid(6,6,p=>card(eq(p,s.body[0])?'🐿':s.body.some(v=>eq(v,p))?'●':eq(p,s.food)?'🌰':'·','',eq(p,s.food)?'gold':s.body.some(v=>eq(v,p))?'mint fill':'')),meter:s.phase/.42}),s=>snakeBot(s)));

// Jump left/right between step platforms. Advance auto-scrolls each beat.
const stairSeq=[1,2,2,1,0,0,1,2,1,0,1,2,2,1,0];
add(game('pinecone-platform','Pinecone Platform','Leap the floating forest stairs.','Each platform rises one row per beat. Choose LEFT, STAY or RIGHT to land on the next platform. You can shift only one column per jump. Miss a platform and you lose a heart.','#c6ab83','🌲',14,48,3,buttons(['← LEFT','↑ STAY','→ RIGHT']),
s=>{s.col=1;s.phase=1.45;s.target=stairSeq[1];s.choice=null},
(s,a)=>{s.choice=clamp(s.col+a-1,0,2)},
(s,dt)=>{s.phase-=dt;if(s.phase>0)return;let landed=s.choice??s.col;if(landed===s.target)hit(s,'Platform reached!');else miss(s,'Missed the pinecone step.');s.col=s.target;s.target=stairSeq[(s.progress+1)%stairSeq.length];s.choice=null;s.phase=1.45},
s=>({title:'Choose the next landing',detail:'Set your shift before each beat',board:grid(3,3,p=>card(p[1]===0&&p[0]===stairSeq[(s.progress+2)%stairSeq.length]?'▱':p[1]===1&&p[0]===s.target?'▰':p[1]===2&&p[0]===s.col?'🐿':'·','',p[1]===1&&p[0]===s.target?'gold':p[1]===2&&p[0]===(s.choice??s.col)?'mint fill':'')),meter:s.phase/1.45}),s=>s.choice===s.target?null:s.target-s.col+1));

// A changing spatial transformation, press left/right relative to orientation.
const compass=['N','E','S','W'];
function vaneNext(s){s.facing=roll(s,4);s.goalFacing=(s.facing+1+roll(s,3))%4;s.phase=4.1}
add(game('wren-whirl','Wren Whirl','Turn to the right compass heading.','A wren points in a compass direction. Rotate a quarter turn left or right to line up with the goal heading. Finish twelve rapidly; timeouts cost a heart.','#bad3a2','🧭',12,55,3,buttons(['↶ LEFT','RIGHT ↷']),
s=>vaneNext(s),(s,a)=>{s.facing=(s.facing+(a?1:3))%4;s.events.push('select');if(s.facing===s.goalFacing){hit(s,'Compass aligned!');if(!s.end)vaneNext(s)}},(s,dt)=>rounds(s,dt,vaneNext),
s=>({title:'Face '+compass[s.goalFacing],detail:'Rotate the wren in quarter-turns',board:grid(3,3,(p,k)=>card(k===4?arrow[s.facing]:[1,5,7,3].includes(k)?compass[[1,5,7,3].indexOf(k)]:'·','',k===4?'giant mint':k===[1,5,7,3][s.goalFacing]?'gold fill':'')),meter:s.phase/4.1}),s=>(s.goalFacing-s.facing+4)%4<=2?1:0));

// Hopscotch: single left/right or two-feet selection with timed rows.
function scotchNext(s){s.tiles=roll(s,3);s.phase=1.7;s.choice=-1}
add(game('cloud-hopscotch','Cloud Hopscotch','Land with the correct feet.','A hopscotch row shows a left tile, right tile, or two tiles. Choose the matching feet while the row is gold. Each row advances automatically. Clear fourteen rows.','#a6dce8','☁️',14,45,3,buttons(['LEFT FOOT','RIGHT FOOT','BOTH']),
s=>scotchNext(s),(s,a)=>{s.choice=a;s.events.push('select')},
(s,dt)=>{s.phase-=dt;if(s.phase>0)return;if(s.choice===s.tiles)hit(s,'Lovely landing!');else miss(s,'Wrong feet!');if(!s.end)scotchNext(s)},
s=>({title:'Next footfall',detail:'Select the footprints before the timer ends',board:grid(2,2,(p,k)=>card(k<2?(s.tiles===2||s.tiles===k?'👣':'—'):s.choice===2||s.choice===k-2?'✓':'·','',k<2&&(s.tiles===2||s.tiles===k)?'gold fill':k>=2&&(s.choice===2||s.choice===k-2)?'mint fill':'')),meter:s.phase/1.7}),s=>s.choice===s.tiles?null:s.tiles));

// Score queue before expiration, choose urgent tasks. Deliberately asymmetrical durations and capacity.
function dispatch(s,idx){s.tasks[idx]={ttl:2.8+rng(s)*2.6,max:0,val:1+roll(s,3)};s.tasks[idx].max=s.tasks[idx].ttl}
add(game('dandelion-dispatch','Dandelion Dispatch','Send wishes before they scatter.','Three wish envelopes are drifting toward the wind. Send the highest-star envelope, but watch the shrinking timers: a vanished envelope costs a heart. Each send briefly locks the desk.','#f1d6a9','💌',18,45,3,buttons(['SEND 1','SEND 2','SEND 3']),
s=>{s.tasks=[null,null,null];for(let i=0;i<3;i++)dispatch(s,i);s.cool=0},
(s,a)=>{if(s.cool>0)return;s.points+=s.tasks[a].val*20;hit(s,'Wish sent!');dispatch(s,a);s.cool=.42},
(s,dt)=>{s.cool=Math.max(0,s.cool-dt);for(let i=0;i<3;i++){s.tasks[i].ttl-=dt;if(s.tasks[i].ttl<=0&&!s.end){miss(s,'A wish blew away.');dispatch(s,i)}}},
s=>({title:s.cool>0?'Desk is stamping…':'Send a wish',detail:'Watch urgent envelopes and star values',board:strip(s.tasks.map(x=>card('✉', '★'.repeat(x.val)+' '+Math.max(0,x.ttl).toFixed(1)+'s',x.ttl<1?'danger':'gold'))),meter:s.cool>0?1-s.cool/.42:1}),s=>s.cool?null:s.tasks.reduce((a,x,i)=>x.ttl<s.tasks[a].ttl?i:a,0)));

// Turn left or right at branching route junctions, relative rather than absolute.
const routes=[[0,1],[1,2],[2,1],[1,0],[0,3],[3,2],[2,3],[3,0],[0,1],[1,0],[0,3],[3,2]];
function silkNext(s){s.entry=routes[s.progress%routes.length][0];s.exit=routes[s.progress%routes.length][1];s.phase=2.7}
add(game('silk-circuit','Silk Circuit','Read the bend from the runner’s point of view.','The runner enters a corner pointing along one arrow. Choose relative LEFT or RIGHT to take the highlighted exit. Missed or wrong turns cost a heart.','#b4d0ee','🧵',12,42,3,buttons(['↶ LEFT','RIGHT ↷']),
s=>silkNext(s),(s,a)=>{if((s.entry+(a?1:3))%4===s.exit)hit(s,'Smooth turn!');else miss(s,'Wrong bend.');if(!s.end)silkNext(s)},(s,dt)=>rounds(s,dt,silkNext),
s=>({title:'Read the next corner',detail:'The runner faces '+arrow[s.entry]+'; green exit '+arrow[s.exit],board:grid(3,3,(p,k)=>card(k===4?arrow[s.entry]:k===[1,5,7,3][s.exit]?'✦':'·','',k===4?'mint fill':k===[1,5,7,3][s.exit]?'gold fill':'')),meter:s.phase/2.7}),s=>(s.entry+1)%4===s.exit?1:0));

export const games=Object.fromEntries(gamesList.map(g=>[g.id,g]));
export function create(g,seed=42){let s={seed:seed>>>0,goal:g.goal,left:g.limit,lives:g.life,progress:0,points:0,events:[],end:null,note:g.kicker};g.init(s);return s}
export function tick(g,s,dt){if(s.end)return;s.left=Math.max(0,s.left-dt);g.step(s,dt);if(s.left<=0&&!s.end){s.end='lose';s.note='Clock finished. Try another run.';s.events.push('blocked')}}
export function act(g,s,a){if(!s.end&&g.controls.some(x=>x.id===a))g.act(s,a)}
