import {KEY,NAMES,COLORS,LEVELS,create,play,hint,adjacent,goalLeft,restoreSave,createChallenge,readChallenge,challengeNumber,CHALLENGE_KEY,MAX_CHALLENGE} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),board=$('board'),fx=createEffects({host:document.querySelector('header')}),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let save=restoreSave(null),lastLevel=0;try{let raw=JSON.parse(localStorage.getItem(KEY));save=restoreSave(raw);lastLevel=Math.max(0,Math.min(save.unlocked-1,Math.floor(Number(raw?.lastLevel)||0)))}catch{}
let challenge=readChallenge(null);try{challenge=readChallenge(JSON.parse(localStorage.getItem(CHALLENGE_KEY)))}catch{}
let s=challenge.active?createChallenge(challenge.number,challenge.history):create(lastLevel),selected=null,marked=[],busy=false,cells=[],gesture=null,token=0;
const shapes=[
 'M32 6C45 1 59 11 59 29C59 46 44 59 32 60C14 60 4 46 4 30C4 12 19 3 32 6Z',
 'M32 3 61 20 59 43 32 61 5 43 3 20Z',
 'M32 5C39 5 46 12 46 12C57 11 61 21 57 32C62 44 52 55 43 53C37 63 24 62 19 53C6 55 0 44 6 33C0 20 12 10 21 12C25 7 29 5 32 5Z',
 'M32 3 57 15 61 39 41 60 18 58 3 37 8 13Z',
 'M32 2 42 18 60 23 49 38 52 58 32 50 12 58 15 38 4 23 22 18Z',
 'M32 7C24 1 9 3 5 17C0 32 12 45 32 61C52 45 64 32 59 17C55 3 40 1 32 7Z'
];
const dark=['#b93b69','#bd8738','#318d71','#3879ba','#8654af','#ce704b'];
const light=['#ffc6d6','#fff6c4','#d4ffe0','#d6f2ff','#eee1ff','#ffe4c6'];
function svg(c,i){return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="g${i}" x2=".8" y2="1"><stop stop-color="${light[c]}"/><stop offset=".42" stop-color="${COLORS[c]}"/><stop offset="1" stop-color="${dark[c]}"/></linearGradient></defs><path d="${shapes[c]}" fill="url(#g${i})" stroke="${dark[c]}" stroke-width="1.5"/><path d="M13 23 23 13 36 13 46 20 45 33 31 43 16 34Z" fill="#ffffff" opacity=".17"/><path d="M7 31 17 39 31 44 45 36 57 29 52 45 39 54 25 55 12 45Z" fill="${dark[c]}" opacity=".22"/><ellipse cx="22" cy="17" rx="11" ry="5" transform="rotate(-25 22 17)" class="shine"/><circle cx="39" cy="12" r="2" fill="#fff" opacity=".75"/></svg>`}
function persist(){try{if(s.level.challenge){challenge={...challenge,active:true,number:s.level.challenge,history:s.history};localStorage.setItem(CHALLENGE_KEY,JSON.stringify(challenge))}else{lastLevel=s.level.i;localStorage.setItem(KEY,JSON.stringify({...save,lastLevel}));challenge.active=false;localStorage.setItem(CHALLENGE_KEY,JSON.stringify(challenge))}}catch{}}
function initCells(){
 board.replaceChildren();board.style.setProperty('--n',s.level.n);board.setAttribute('aria-rowcount',s.level.n);board.setAttribute('aria-colcount',s.level.n);
 cells=Array.from({length:s.board.length},(_,i)=>{const e=document.createElement('button');e.className='cell';e.dataset.index=i;e.setAttribute('role','gridcell');e.setAttribute('aria-rowindex',Math.floor(i/s.level.n)+1);e.setAttribute('aria-colindex',i%s.level.n+1);e.tabIndex=i===0?0:-1;
 let g=document.createElement('span');g.className='gem';e.append(g);board.append(e);return e});
 resize();
}
function hud(v=s){
 $('sub').dataset.challenge=s.level.challenge?'yes':'no';$('sub').textContent=s.level.challenge?'Challenge '+s.level.challenge.toLocaleString()+' · '+s.level.name:(s.level.i+1)+' / '+LEVELS.length+' · '+s.level.name;$('moves').textContent=v.moves;$('score').textContent=v.score.toLocaleString();
 const goals=$('goals'),g=s.level.goal,left=goalLeft({...s,...v});
 let tags=[];if(g.score)tags.push({label:'✦ '+(left.score||'✓'),done:left.score===0,cls:''});if(g.count)tags.push({label:(left.color||'✓'),done:left.color===0,color:COLORS[g.color],cls:'color',aria:NAMES[g.color]+' '+left.color+' left'});if(g.frost)tags.push({label:(left.frost||'✓'),done:left.frost===0,cls:'frost',aria:left.frost+' frosting tiles left'});
 goals.replaceChildren(...tags.map(t=>{const e=document.createElement('span');e.className='target '+t.cls+(t.done?' done':'');if(t.color||t.cls==='frost'){let i=document.createElement('i');if(t.color)i.style.setProperty('--target',t.color);e.append(i)}e.append(t.label);e.setAttribute('aria-label',t.aria||t.label+' points left');return e}));
}
function render(v=s,anim={}){
 if(cells.length!==s.board.length)initCells();const n=s.level.n;
 for(let i=0;i<cells.length;i++){let e=cells[i],g=v.board[i],frost=v.frost[i],gi=e.firstElementChild;
 e.className='cell'+(frost?' frost':'')+(selected===i?' selected':'')+(marked.includes(i)?' hinted':'');
 e.setAttribute('aria-selected',String(selected===i));e.dataset.color=g?String(g.c):'';e.dataset.special=g?.sp||'';e.dataset.frost=frost?'true':'false';e.setAttribute('aria-label',g?NAMES[g.c]+(g.sp?' '+(g.sp==='bomb'?'bomb':g.sp==='h'?'row stripe':'column stripe'):'')+(frost?', frosting':''):'Empty');
 if(!g){gi.innerHTML='';gi.className='gem'}else if(gi.dataset.color!==String(g.c)||gi.dataset.special!==String(g.sp)){gi.dataset.color=String(g.c);gi.dataset.special=String(g.sp);gi.className='gem'+(g.sp?' special '+g.sp:'');gi.innerHTML=svg(g.c,i)+(g.sp?'<span class="glyph"></span>':'')}
 else if(!gi.firstElementChild){gi.innerHTML=svg(g.c,i)+(g.sp?'<span class="glyph"></span>':'');gi.className='gem'+(g.sp?' special '+g.sp:'')}
 if(anim.type==='swap'||anim.type==='invalid'){if(i===anim.a||i===anim.b){const from=i===anim.a?anim.b:anim.a;e.style.setProperty('--sx',((from%n)-(i%n))*100+'%');e.style.setProperty('--sy',(Math.floor(from/n)-Math.floor(i/n))*100+'%');e.classList.add('swapping');if(anim.type==='invalid')e.classList.add('rebound')}}
 if(anim.type==='fall'&&anim.drops?.[i]){e.style.setProperty('--dy',-anim.drops[i]*105+'%');e.classList.add('falling')}
 }hud(v);
}
const delay=ms=>new Promise(r=>setTimeout(r,reduce.matches?5:ms));
function feedback(msg){$('feedback').textContent=msg}
function resize(){const r=document.querySelector('.counter').getBoundingClientRect();if(r.width>0&&r.height>0)board.style.setProperty('--side',Math.max(80,Math.floor(Math.min(r.width-5,r.height-5,540)))+'px')}
new ResizeObserver(resize).observe(document.querySelector('.counter'));
function focusCell(i){cells.forEach((e,j)=>e.tabIndex=i===j?0:-1);cells[i]?.focus({preventScroll:true})}
function select(i){if(busy||s.status!=='live'||i<0||i>=cells.length)return;marked=[];if(selected===i){selected=null;render();return}if(selected!==null&&adjacent(selected,i,s.level.n)){swap(selected,i);return}selected=i;render();fx.emit('select',cells[i],{particles:false});feedback('Choose a neighboring gem.')}
function showBoard(){selected=null;marked=[];gesture=null;initCells();render();$('result').hidden=true;feedback('Swap neighbors to fill the recipe.');persist();$('retry').disabled=false;$('hint').disabled=false;$('levelsButton').disabled=false;focusCell(0);if(s.status!=='live')finish(false)}
function start(i){if(busy)return;token++;s=create(i);showBoard()}
function startChallenge(number,history=[]){if(busy)return;token++;s=createChallenge(number,history);showBoard()}
function finish(record=true){if(s.status==='won'){let stars=s.moves>=Math.ceil(s.level.moves*.4)?3:s.moves>=2?2:1;
 if(s.level.challenge){if(record){challenge.best=Math.max(challenge.best,s.score);challenge.completed=Math.max(challenge.completed,s.level.challenge);persist()}}
 else{save.best[s.level.i]=Math.max(save.best[s.level.i],s.score);save.stars[s.level.i]=Math.max(save.stars[s.level.i],stars);save.unlocked=Math.max(save.unlocked,Math.min(LEVELS.length,s.level.i+2));persist()}
 $('stars').textContent='✦ '.repeat(stars)+'◇ '.repeat(3-stars);$('resultTitle').textContent=s.level.challenge?'Challenge complete!':s.level.i===LEVELS.length-1?'Showcase complete!':'Recipe complete!';$('resultMessage').textContent=s.score.toLocaleString()+' points · '+s.moves+' moves left';$('primary').textContent=s.level.challenge?'Next challenge':s.level.i===LEVELS.length-1?'Play again':'Next recipe';fx.emit('complete',$('counter')||board)}else{$('stars').textContent='◇ ◇ ◇';$('resultTitle').textContent='Out of moves';$('resultMessage').textContent='A fresh tray is waiting. Try the recipe again!';$('primary').textContent='Retry recipe';fx.emit('blocked',board)}$('result').hidden=false;$('primary').focus({preventScroll:true});$('hint').disabled=true}
async function swap(a,b){
 if(busy||s.status!=='live'||!adjacent(a,b,s.level.n))return;busy=true;let id=++token;selected=null;marked=[];$('retry').disabled=$('hint').disabled=$('levelsButton').disabled=true;
 let result=play(s,a,b);
 for(const f of result.frames){if(id!==token)return;
 if(f.type==='clear'){for(const i of f.removed)cells[i].classList.add('vanishing');let target=cells[f.removed[Math.floor(f.removed.length/2)]]||board;fx.emit(f.cascade>1?'complete':'match',target);feedback(f.cascade>1?'Sweet cascade ×'+f.cascade+'!':f.created.length?'Special gem created!':'Sweet match!');await delay(210);render(f)}
 else {render(f,f);if(f.type==='invalid'){fx.emit('blocked',cells[b]);feedback('No match — your move is safe.')}if(f.type==='shuffle')feedback('Fresh tray! No moves were left.');await delay(f.type==='fall'?270:170)}
 }busy=false;render();$('retry').disabled=$('levelsButton').disabled=false;$('hint').disabled=s.status!=='live';if(result.valid&&s.status==='live'){feedback(result.summary.chains>1?'Sweet cascade ×'+result.summary.chains+'!':result.summary.specials?'Special gem ready!':'Great match! Keep going.')}if(result.valid&&s.level.challenge)persist();if(s.status!=='live')finish();else focusCell(b)
}
function chooseHint(){if(busy||s.status!=='live')return;let h=hint(s);if(h){marked=h;selected=null;render();feedback('Try the two highlighted neighbors.');fx.emit('select',cells[h[0]],{particles:false})}}
$('hint').onclick=chooseHint;$('retry').onclick=()=>s.level.challenge?startChallenge(s.level.challenge):start(s.level.i);$('primary').onclick=()=>s.level.challenge?startChallenge(s.status==='won'?s.level.challenge%MAX_CHALLENGE+1:s.level.challenge):start(s.status==='won'?(s.level.i+1)%LEVELS.length:s.level.i);
function book(){if(busy)return;const list=$('levelList');$('challengeNumber').value=String(challenge.number);$('challengeSummary').textContent='Best challenge score: '+challenge.best.toLocaleString();list.replaceChildren();LEVELS.forEach((l,i)=>{const b=document.createElement('button');b.disabled=i>=save.unlocked;b.className=i===s.level.i?'current':'';b.innerHTML='<b>'+String(i+1).padStart(2,'0')+(b.disabled?' 🔒':'')+'</b>'+l.name+'<small>'+('✦'.repeat(save.stars[i])+'◇'.repeat(3-save.stars[i]))+'</small>';b.onclick=()=>{$('book').close();start(i)};list.append(b)});$('book').showModal()}
$('challengeOpen').onclick=()=>{const n=challengeNumber($('challengeNumber').value);$('book').close();startChallenge(n,n===challenge.number?challenge.history:[])};$('challengeFresh').onclick=()=>{const n=challengeNumber($('challengeNumber').value);$('book').close();startChallenge(n)};$('levelsButton').onclick=book;$('choose').onclick=book;$('bookClose').onclick=()=>$('book').close();$('help').onclick=()=>{if(!busy)$('helpbox').showModal()};
function idxAt(x,y){const e=document.elementFromPoint(x,y)?.closest('.cell');return e?Number(e.dataset.index):-1}
function down(x,y,id){if(busy||s.status!=='live'||gesture)return;let i=idxAt(x,y);if(i<0)return;gesture={i,x,y,id,other:-1};cells[i].classList.add('selected')}
function move(x,y,id){if(gesture?.id!==id)return;let g=gesture,dx=x-g.x,dy=y-g.y,n=s.level.n,side=cells[g.i].getBoundingClientRect().width;let j=-1;if(Math.max(Math.abs(dx),Math.abs(dy))>Math.max(7,side*.24)){j=Math.abs(dx)>Math.abs(dy)?g.i+Math.sign(dx):g.i+Math.sign(dy)*n;if(!adjacent(g.i,j,n))j=-1}g.other=j;let item=cells[g.i].firstElementChild;item.style.transform=j<0?'':`translate(${Math.max(-side*.40,Math.min(side*.40,dx))}px,${Math.max(-side*.40,Math.min(side*.40,dy))}px)`;cells[g.i].style.zIndex='5'}
function end(x,y,id,cancel=false){let g=gesture;if(g?.id!==id)return;move(x,y,id);gesture=null;cells[g.i].firstElementChild.style.transform='';cells[g.i].style.zIndex='';cells[g.i].classList.remove('selected');if(cancel){render();return}if(g.other>=0){swap(g.i,g.other)}else select(g.i)}
board.addEventListener('touchstart',e=>{e.preventDefault();let t=e.changedTouches[0];down(t.clientX,t.clientY,t.identifier)},{passive:false});
board.addEventListener('touchmove',e=>{e.preventDefault();for(let t of e.changedTouches)move(t.clientX,t.clientY,t.identifier)},{passive:false});
for(const type of ['touchend','touchcancel'])board.addEventListener(type,e=>{e.preventDefault();for(let t of e.changedTouches)end(t.clientX,t.clientY,t.identifier,type==='touchcancel')},{passive:false});
board.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;e.preventDefault();board.setPointerCapture(e.pointerId);down(e.clientX,e.clientY,e.pointerId)});
board.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e.clientX,e.clientY,e.pointerId)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(e.pointerType!=='touch')end(e.clientX,e.clientY,e.pointerId,type!=='pointerup')});
board.addEventListener('keydown',e=>{let i=Number(e.target.dataset.index);if(!Number.isInteger(i)||busy)return;let n=s.level.n,j=i;if(e.key==='ArrowLeft')j=i-1;else if(e.key==='ArrowRight')j=i+1;else if(e.key==='ArrowUp')j=i-n;else if(e.key==='ArrowDown')j=i+n;else if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i);return}else return;e.preventDefault();if(adjacent(i,j,n))focusCell(j)});
showBoard();
