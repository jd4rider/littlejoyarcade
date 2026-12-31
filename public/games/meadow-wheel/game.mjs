import {COUNT,levelAt,dailyIndex,bonusPoints,SAVE,cellsFor,allCells,restoreRound,complete,revealed,tryWord,revealHint,shuffled,extendPath,wordFor} from './engine.mjs?v=1';
import {setupDepth} from './depth.mjs?v=1.1.0';
import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id),bowl=$('bowl'),grid=$('grid'),thread=$('thread'),line=thread.querySelector('line'),poly=thread.querySelector('polyline'),play=document.querySelector('.play'),col=document.querySelector('.bowl-column');
const fx=createEffects({host:document.querySelector('header')});
const depth=setupDepth(fx);
let saved={index:0,rounds:{}};try{const s=JSON.parse(localStorage.getItem(SAVE));if(s&&typeof s==='object')saved={index:Number.isInteger(s.index)?Math.min(COUNT-1,Math.max(0,s.index)):0,rounds:s.rounds&&typeof s.rounds==='object'&&!Array.isArray(s.rounds)?s.rounds:{}}}catch{}
let index=saved.index,level=levelAt(index),round,letters=[],path=[],points=[],buttonEls=[],tileEls=new Map(),tracking=null;
function persist(){saved.index=index;saved.rounds[index]=round;try{localStorage.setItem(SAVE,JSON.stringify(saved))}catch{}}
function load(n,reset=false){index=Math.max(0,Math.min(COUNT-1,n));level=levelAt(index);document.body.dataset.scene=level.scene;round=restoreRound(reset?null:saved.rounds[index],level);letters=shuffled(level.letters);path=[];tracking=null;persist();buildGrid();buildBowl();render();layout()}
function buildGrid(){grid.replaceChildren();tileEls.clear();grid.style.setProperty('--cols',level.width);grid.style.setProperty('--rows',level.height);
 for(const c of allCells(level)){const key=c.x+':'+c.y,el=document.createElement('div');el.className='tile';el.style.gridColumn=c.x+1;el.style.gridRow=c.y+1;el.setAttribute('aria-label','Empty letter');el.dataset.cell=key;grid.append(el);tileEls.set(key,el)}}
function buildBowl(){bowl.querySelectorAll('.letter').forEach(e=>e.remove());buttonEls=[];points=[];const n=letters.length;
 for(let i=0;i<n;i++){const angle=-Math.PI/2+i*Math.PI*2/n,x=50+35*Math.cos(angle),y=50+35*Math.sin(angle);points.push([x,y]);const b=document.createElement('button');b.className='letter';b.type='button';b.dataset.index=i;b.textContent=letters[i];b.setAttribute('aria-label','Letter '+letters[i]);b.style.left=x+'%';b.style.top=y+'%';b.addEventListener('click',e=>{if(e.detail===0&&!tracking&&!complete(round,level)){path=extendPath(path,i);renderPath();fx.emit('select',b,{particles:false})}});bowl.append(b);buttonEls.push(b)}}
function layout(){const horiz=getComputedStyle(play).flexDirection==='row',p=play.getBoundingClientRect();if(!p.width||!p.height)return;
 let gridArea=horiz?p.width*.48:p.width-4;let availableH=horiz?p.height-4:Math.max(92,p.height*.40);
 const cell=Math.max(10,Math.floor(Math.min(47,(gridArea-2*(level.width-1))/level.width,(availableH-2*(level.height-1))/level.height)));grid.style.setProperty('--cell',cell+'px');
 const gridHeight=level.height*cell+(level.height-1)*2;
 let spaceH=horiz?p.height:p.height-gridHeight-5;let spaceW=horiz?p.width*.48:p.width;
 const size=Math.max(84,Math.floor(Math.min(290,spaceW-3,spaceH-56)));
 const letterSize=Math.max(23,Math.min(58,Math.floor(size*(letters.length>=7?.22:letters.length===6?.24:.27))));
 bowl.style.setProperty('--bowl-size',size+'px');bowl.style.setProperty('--letter-size',letterSize+'px');
}
function renderPath(pointer=null){const word=wordFor(path,letters);$('preview').textContent=word||'Swipe or tap letters';poly.setAttribute('points',path.map(i=>points[i].join(',')).join(' '));buttonEls.forEach((b,i)=>{b.classList.toggle('selected',path.includes(i));b.setAttribute('aria-pressed',String(path.includes(i)))});if(pointer&&path.length){let [x,y]=points[path.at(-1)];line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',pointer[0]);line.setAttribute('y2',pointer[1]);line.setAttribute('visibility','visible')}else line.setAttribute('visibility','hidden');$('submit').disabled=!path.length||complete(round,level);$('clear').disabled=!path.length}
function render(message='',newKeys=[]){const shown=revealed(round,level);for(const c of allCells(level)){const key=c.x+':'+c.y,el=tileEls.get(key),visible=shown.has(key);el.textContent=visible?c.letter:'';el.dataset.shown=String(visible);el.dataset.hint=String(round.hints.includes(key)&&!level.words.some(w=>round.found.includes(w.word)&&cellsFor(w).some(p=>p.x===c.x&&p.y===c.y)));el.setAttribute('aria-label',visible?c.letter:'Empty letter');el.classList.remove('fresh');if(newKeys.includes(key)){el.style.setProperty('--i',newKeys.indexOf(key));el.classList.add('fresh')}}
 let win=complete(round,level);$('name').textContent=level.name;$('progress').textContent='Level '+(index+1)+' / '+COUNT+' · '+round.found.length+'/'+level.words.length+' words';$('prev').disabled=index===0;$('next').disabled=index===COUNT-1;$('bonus').textContent='✧ '+bonusPoints(round)+' pts · '+round.bonus.length+' bonus';const track=$('progress-track');track.setAttribute('aria-valuemax',level.words.length);track.setAttribute('aria-valuenow',round.found.length);track.firstElementChild.style.width=(100*round.found.length/level.words.length)+'%';$('message').textContent=message||(win?'Trail complete! ✨':'Find every word in the crossword.');$('hint').disabled=win;$('shuffle').disabled=win;$('replay').hidden=!win;$('continue').hidden=!win||index===COUNT-1;buttonEls.forEach(b=>b.disabled=win);renderPath()}
function submit(){if(complete(round,level)||!path.length)return;const word=wordFor(path,letters),source=buttonEls[path.at(-1)];const old=revealed(round,level),result=tryWord(round,level,word);path=[];const newly=[...revealed(round,level)].filter(k=>!old.has(k));const texts={match:word+' · found!',complete:'Wonderful! Trail complete!',bonus:word+' · +'+(word.length*10)+' bonus points!',short:'Choose at least three letters.',repeat:'Already found that word.',invalid:'Use each letter only once.',other:'Not in the word list.'};persist();render(texts[result],newly);if(['match','complete','bonus'].includes(result))depth.reward(source,result==='bonus'?$('bonus'):tileEls.get(newly[0])??grid,word);fx.emit(result==='complete'?'complete':result==='match'||result==='bonus'?'match':'blocked',result==='match'||result==='complete'?grid:bowl)}
function hit(x,y,start=false){let best=-1,nearest=Infinity;for(let i=0;i<buttonEls.length;i++){const r=buttonEls[i].getBoundingClientRect(),distance=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2),radius=Math.min(r.width,r.height)*(start ? .60 : .40);if(distance<=radius&&distance<nearest){best=i;nearest=distance}}return best}
function local(x,y){const r=bowl.getBoundingClientRect();return [Math.min(100,Math.max(0,(x-r.left-bowl.clientLeft)/bowl.clientWidth*100)),Math.min(100,Math.max(0,(y-r.top-bowl.clientTop)/bowl.clientHeight*100))]}
function append(i){if(i<0)return;let before=path;path=extendPath(path,i);if(before!==path)fx.emit('select',buttonEls[i],{particles:false})}
// Safari/WebKit may begin native scrolling before pointer capture takes hold
// inside an iframe. Handle touchscreen gestures directly with non-passive
// touch events, and reserve Pointer Events for mouse/pen. This also avoids a
// second synthetic mouse gesture after the finger lifts.
function begin(id,x,y,kind,allowBlank=false){
 if(tracking||complete(round,level))return false;
 const i=hit(x,y,true);if(i<0&&!allowBlank)return false;
 if(i<0)path=[];
 else if(path.length&&path.includes(i))path=path.at(-1)===i?path.slice(0,-1):[i];
 else append(i);
 tracking={id,x,y,moved:false,start:i,kind};renderPath();return true;
}
function advance(x,y){
 const t=tracking;if(!t)return;
 const dx=x-t.x,dy=y-t.y;
 if(Math.hypot(dx,dy)>5)t.moved=true;
 if(t.moved){
  const dist=Math.hypot(dx,dy),steps=Math.min(40,Math.max(1,Math.ceil(dist/6)));
  for(let s=1;s<=steps;s++)append(hit(t.x+dx*s/steps,t.y+dy*s/steps));
  t.x=x;t.y=y;renderPath(local(x,y));
 }
}
function finish(x,y){
 if(!tracking)return;
 const moved=tracking.moved;tracking=null;
 if(moved){append(hit(x,y));submit()}else renderPath();
}
function cancelGesture(){tracking=null;path=[];renderPath()}
bowl.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||e.button!==0)return;
 if(!begin(e.pointerId,e.clientX,e.clientY,'pointer'))return;
 e.preventDefault();try{bowl.setPointerCapture(e.pointerId)}catch{}
});
bowl.addEventListener('pointermove',e=>{if(tracking?.kind==='pointer'&&e.pointerId===tracking.id){e.preventDefault();advance(e.clientX,e.clientY)}});
bowl.addEventListener('pointerup',e=>{if(tracking?.kind==='pointer'&&e.pointerId===tracking.id){e.preventDefault();finish(e.clientX,e.clientY);try{bowl.releasePointerCapture(e.pointerId)}catch{}}});
function canceled(e){if(tracking?.kind==='pointer'&&e.pointerId===tracking.id)cancelGesture()}
bowl.addEventListener('pointercancel',canceled);bowl.addEventListener('lostpointercapture',canceled);
const touchOptions={capture:true,passive:false};
const trackedTouch=list=>[...list].find(t=>t.identifier===tracking?.id);
bowl.addEventListener('touchstart',e=>{
 if(e.cancelable)e.preventDefault();
 if(tracking||complete(round,level))return;
 const t=e.changedTouches[0];if(t)begin(t.identifier,t.clientX,t.clientY,'touch',true);
},touchOptions);
document.addEventListener('touchmove',e=>{
 // Lock the whole game, even when the finger wanders beyond the letter wheel.
 // Let the help/settings dialogs scroll if their content needs it.
 const gearOpen=document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open;
 if(tracking?.kind==='touch'){
  if(e.cancelable)e.preventDefault();const t=trackedTouch(e.touches);
  if(t)advance(t.clientX,t.clientY);
 }else if(!document.querySelector('dialog[open]')&&!gearOpen&&document.querySelector('main').contains(e.target)){
  if(e.cancelable)e.preventDefault();
 }
},touchOptions);
document.addEventListener('touchend',e=>{
 if(tracking?.kind!=='touch')return;const t=trackedTouch(e.changedTouches);if(!t)return;
 if(e.cancelable)e.preventDefault();finish(t.clientX,t.clientY);
},touchOptions);
document.addEventListener('touchcancel',e=>{
 if(tracking?.kind==='touch'&&trackedTouch(e.changedTouches)){if(e.cancelable)e.preventDefault();cancelGesture()}
},touchOptions);
window.addEventListener('blur',()=>{if(tracking)cancelGesture()});
$('submit').onclick=submit;$('clear').onclick=()=>{path=[];renderPath()};$('shuffle').onclick=()=>{if(complete(round,level))return;path=[];let next=shuffled(letters.join(''));if(next.join('')===letters.join(''))next.push(next.shift());letters=next;buildBowl();render('Letters shuffled!');layout();fx.emit('select',bowl)};$('hint').onclick=()=>{let c=revealHint(round,level);if(c){persist();render('A little clue!',[c.x+':'+c.y]);fx.emit('match',tileEls.get(c.x+':'+c.y))}else render('All letters visible. Find the remaining words!')};$('prev').onclick=()=>load(index-1);$('next').onclick=$('continue').onclick=()=>load(index+1);$('replay').onclick=()=>load(index,true);$('help').onclick=()=>$('info').showModal();
window.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||e.ctrlKey||e.altKey||e.metaKey||complete(round,level))return;if(e.key==='Enter'&&e.target instanceof HTMLButtonElement)return;if(e.key==='Enter'){e.preventDefault();submit()}else if(e.key==='Backspace'){e.preventDefault();path=path.slice(0,-1);renderPath()}else if(e.key==='Escape'){path=[];renderPath()}else if(/^[a-zA-Z]$/.test(e.key)){let i=letters.findIndex((ch,i)=>ch===e.key.toUpperCase()&&!path.includes(i));if(i>=0){e.preventDefault();append(i);renderPath()}}});
$('picker').onclick=()=>{cancelGesture();$('number').max=COUNT;$('number').value=index+1;$('journey-summary').textContent=Object.entries(saved.rounds).filter(([i,r])=>Number.isInteger(+i)&&+i>=0&&+i<COUNT&&complete(restoreRound(r,levelAt(+i)),levelAt(+i))).length+' of '+COUNT+' trails completed';$('choose').showModal()};
$('go').onsubmit=e=>{e.preventDefault();const n=Number($('number').value);if(Number.isInteger(n)&&n>=1&&n<=COUNT){$('choose').close();load(n-1)}};
$('daily').onclick=()=>{$('choose').close();load(dailyIndex())};$('surprise').onclick=()=>{$('choose').close();load(Math.floor(Math.random()*COUNT))};
$('bonus').onclick=()=>{cancelGesture();$('bonus-list').textContent=round.bonus.length?round.bonus.slice().sort().join(' · ')+' — '+bonusPoints(round)+' points':'Find valid words that do not fit the crossword to earn bonus points.';$('extras').showModal()};
window.addEventListener('pagehide',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture()});
new ResizeObserver(layout).observe(play);load(index);
