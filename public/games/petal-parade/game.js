import {createEffects} from '../_effects/effects.mjs?v=2';
const effects=createEffects({host:document.querySelector('header')});
import {FLOWERS,copy,last,runLength,legal,move,solve,readProgress,saveProgress} from './engine.js?v=1.5.0'
import {CHALLENGE_TIERS,CHALLENGE_COUNT,challenge} from './challenges.js?v=1.5.0'
import {readChallenges,saveChallenges,validState} from './challenge-progress.js?v=1.5.0'
import {LEVELS} from './levels.js'
import {flower,pot,bouquet,vase} from './art.js?v=1.6.0'
const $=id=>document.getElementById(id),root=$('board'),storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
let progress=readProgress(storage,LEVELS.length),index=0,level,board,collected,history,selection=null,hint=null,moves=0,colors=[],won=false
let challenges=readChallenges(storage),challengeMode=challenges.mode==='challenge'
let selectionStart=0,drag=null,moveOrigin=null,animationEpoch=0
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const say=t=>{$('instruction').textContent=t;$('announce').textContent=t}
function rememberChallenge(){
 challenges.mode=challengeMode?'challenge':'campaign';
 if(challengeMode){if(won||board.every(a=>!a.length))delete challenges.active[level.key];else challenges.active[level.key]={board:copy(board),collected:collected.slice(),moves};}
 saveChallenges(storage,challenges)
}
function selectLevels(){
 $('level').replaceChildren()
 LEVELS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Level '+(i+1)+(progress.best[i+1]?' ✓':'');o.disabled=i+1>progress.unlocked;$('level').append(o)})
 const current=new Option(CHALLENGE_TIERS[challenges.tier]+' #'+challenges.id,'challenge-current');current.hidden=!challengeMode;$('level').append(current,new Option('✨ 1,500 gardens…','browse'));
 $('level').value=challengeMode?'challenge-current':String(index)
}
function start(i,resume=false){
 stopFlights();if(drag){removeDrag(drag);drag=null}
 if(!challengeMode)index=Math.max(0,Math.min(progress.unlocked-1,i))
 level=challengeMode?challenge(challenges.tier,challenges.id):LEVELS[index];board=copy(level.board);colors=[...new Set(board.flat())].sort((a,b)=>a-b);collected=[];history=[];selection=null;hint=null;moves=0;won=false
 if(challengeMode&&resume){const prior=challenges.active[level.key];if(validState(level,prior)&&prior.board.some(a=>a.length)){board=copy(prior.board);collected=prior.collected.slice();moves=prior.moves}}

 $('celebration').hidden=true;if(!challengeMode){progress.selected=index+1;saveProgress(storage,progress)}rememberChallenge();selectLevels();$('garden').textContent=level.name
 root.style.setProperty('--cols',String(Math.ceil(board.length/(board.length>6?2:1))));root.style.setProperty('--rows',board.length>6?2:1)
 say('Grab a flower. Everything below it moves with it.');render()
}
function sizeFlowers(){
 const b=root.querySelector('.strand');if(!b)return
 // On a short embedded phone viewport, a single row keeps every flower
 // visible rather than squeezing two overlapping rows into the same space.
 const one=board.length<=6||root.clientHeight<170;
 const rows=one?1:2;
 root.style.setProperty('--cols',String(Math.ceil(board.length/rows)));root.style.setProperty('--rows',rows);
 const rect=b.getBoundingClientRect(),compact=root.clientHeight<170;
 const cap=Math.max(compact?10:one?15:12,Math.min(one?43:30,rect.width*(one?.65:.57),rect.height*(one?.21:.15)))
 const flowerSize=Math.max(9,Math.min(one?64:48,rect.width-4,(rect.height-cap-9)/Math.max(1,level.cap)))
 root.style.setProperty('--cap',cap+'px');root.style.setProperty('--flower',flowerSize+'px')
}
function render(fresh=[],focus=null){
 $('collected').textContent=collected.length+'/'+colors.length+' pots';$('moves').textContent=moves+(moves===1?' move':' moves');$('undo').disabled=!history.length
 $('pots').replaceChildren()
 colors.forEach(c=>{const div=document.createElement('div');div.className='pot'+(collected.includes(c)?'':' empty')+(fresh.includes(c)?' fresh':'');div.setAttribute('aria-label',FLOWERS[c].name+(collected.includes(c)?' pot collected':' pot not collected'));div.innerHTML=pot(c,collected.includes(c));$('pots').append(div)})
 root.replaceChildren();board.forEach((a,i)=>{
  const b=document.createElement('button');b.type='button';b.className='strand';b.dataset.index=i;b.setAttribute('aria-pressed',String(selection===i));b.setAttribute('aria-label','Strand '+(i+1)+': '+(a.length?a.map(x=>FLOWERS[x].name).join(', ')+(a.length>0?', free end '+FLOWERS[last(a)].name:''):'empty'))
  if(selection===i)b.classList.add('selected');else if(selection!==null&&legal(board,selection,i,level.cap,selectionStart))b.classList.add('target')
  if(hint?.includes(i))b.classList.add('suggest')
  const hook=document.createElement('span');hook.className='vase-cap';hook.innerHTML=vase(a.length?a[0]:-1);b.append(hook)
  const stack=document.createElement('span');stack.className='flower-stack';b.append(stack)
  a.forEach((c,k)=>{const f=document.createElement('span');f.className='flower'+(k===a.length-1?' free':'')+(selection===i&&k>=selectionStart?' pick':'');if(hint?.[0]===i&&k===(hint[2]??a.length-runLength(a)))f.classList.add('hint-grab');f.innerHTML=flower(c);stack.append(f)})
  if(!a.length){const em=document.createElement('span');em.className='empty-mark';em.textContent='+';b.append(em)}
  const num=document.createElement('span');num.className='num';num.textContent=i+1;b.append(num)
  b.onclick=e=>{if(e.detail===0)tap(i,hint?.[0]===i?hint[2]:undefined)};b.onkeydown=e=>{if(selection===i&&['[',']'].includes(e.key)){e.preventDefault();selectionStart=Math.max(0,Math.min(a.length-1,selectionStart+(e.key==='['?-1:1)));say('Lift from flower '+(selectionStart+1)+' down.');render([],i);return}let j=null;const cols=Number(getComputedStyle(root).getPropertyValue('--cols'));if(e.key==='ArrowLeft')j=i-1;if(e.key==='ArrowRight')j=i+1;if(e.key==='ArrowUp')j=i-cols;if(e.key==='ArrowDown')j=i+cols;if(j!==null){e.preventDefault();root.querySelector('[data-index="'+Math.max(0,Math.min(board.length-1,j))+'"]')?.focus()}};root.append(b)
 });sizeFlowers();if(focus!==null)root.querySelector('[data-index="'+focus+'"]')?.focus({preventScroll:true})
}
function tap(i,start){
 const from=start??board[i].length-runLength(board[i])
 if(won)return
 stopFlights()
 if(selection===null){if(!board[i].length){say('Choose a strand with flowers first.');return}selection=i;selectionStart=from;hint=null;say('Move this tail to a highlighted strand.');render([],i);return}
 if(selection===i){selection=null;say('Choose a strand to move.');render([],i);return}
 const source=selection;const result=move(board,selection,i,level.cap,selectionStart)
 if(!result){
  if(board[i].length){selection=i;selectionStart=from;hint=null;say('Match the first lifted flower to the destination’s end.');render([],i)}
  else{say('That whole flower group needs more room.');root.querySelector('[data-index="'+i+'"]')?.classList.add('invalid')}
  return
 }
 const moving=moveOrigin||[...root.querySelectorAll('[data-index="'+source+'"] .flower')].slice(-result.count).map(f=>({rect:f.getBoundingClientRect(),html:f.innerHTML}));moveOrigin=null;const color=board[source][selectionStart];
 const destination=root.querySelector('[data-index="'+i+'"]'),slots=endSlots(destination,result.count),existing=[...destination.querySelectorAll('.flower')].map(f=>({rect:f.getBoundingClientRect(),html:f.innerHTML}));
 effects.emit(result.collected.length?'match':'select',destination);history.push({board:copy(board),collected:collected.slice(),moves});board=result.board;collected.push(...result.collected);moves++;selection=null;hint=null
 if(result.collected.length)say('Lovely! '+result.collected.map(c=>FLOWERS[c].name).join(' & ')+' bouquet collected.')
 else say('Nice move. Keep matching those free ends.')
 rememberChallenge();render(result.collected,i);const duration=animateMove(moving,i,color,result.collected.includes(color),slots,existing)
 if(board.every(a=>!a.length)){
  const epoch=animationEpoch;won=true
  if(duration)setTimeout(()=>{if(epoch===animationEpoch&&won)complete()},duration)
  else complete()
 }
}
// Open sockets are measured from the actual free end, not from the finger's drop point.
function endSlots(strand,count){
 const stack=strand.querySelector('.flower-stack'),flowers=[...stack.children],
       base=stack.getBoundingClientRect(),lastRect=flowers.at(-1)?.getBoundingClientRect(),
       size=parseFloat(getComputedStyle(root).getPropertyValue('--flower'))
 const top=lastRect?lastRect.bottom-1:base.top-1
 return Array.from({length:count},(_,k)=>({left:base.left+(base.width-size)/2,top:top+k*(size-1),width:size,height:size}))
}
function stopFlights(){
 animationEpoch++
 document.querySelectorAll('.flight').forEach(f=>f.remove())
 root.querySelectorAll('.landing').forEach(f=>f.classList.remove('landing'))
}
function center(r){return {x:r.left+r.width/2,y:r.top+r.height/2}}
function animateMove(moving,i,color,collect,slots,existing){
 if(reduced())return 0
 const strand=root.querySelector('[data-index="'+i+'"]'),targets=collect?[]:[...strand.querySelectorAll('.flower')].slice(-moving.length)
 const pot=$('pots').children[colors.indexOf(color)],potRect=pot.getBoundingClientRect()
 const duration=collect?650:320
 function fly(m,to,k,target=null,alreadyAtEnd=false){
  if(!to)return
  const from=center(m.rect),end=center(to),p=center(potRect),dx=end.x-from.x,dy=end.y-from.y
  const ghost=document.createElement('span');ghost.className='flight';ghost.innerHTML=m.html
  Object.assign(ghost.style,{left:m.rect.left+'px',top:m.rect.top+'px',width:m.rect.width+'px',height:m.rect.height+'px'})
  document.body.append(ghost);target?.classList.add('landing')
  const shift=(x,y,scale=1,lean=0)=>'translate3d('+x+'px,'+y+'px,0) perspective(220px) rotateY('+lean+'deg) rotateZ('+(-lean*.25)+'deg) scale('+scale+')'
  const frames=collect?[
   {transform:shift(0,0),opacity:1,offset:0},
   {transform:shift(dx,dy,1.06,Math.sign(dx)*12),opacity:1,offset:.38},
   {transform:shift(dx,dy),opacity:1,offset:.50},
   {transform:shift(p.x-from.x,p.y-from.y,.35),opacity:0,offset:1}
  ]:[
   {transform:shift(0,0,1.05),opacity:1,offset:0},
   {transform:shift(dx*.62,dy*.62-10,1.10,Math.sign(dx)*22),opacity:1,offset:.52},
   {transform:shift(dx,dy,1.08,-Math.sign(dx)*7),opacity:1,offset:.83},
   {transform:shift(dx,dy),opacity:1,offset:1}
  ]
  const anim=ghost.animate(frames,{duration,delay:alreadyAtEnd?0:k*25,easing:'cubic-bezier(.18,.76,.36,1)',fill:'both'})
  anim.finished.catch(()=>{}).finally(()=>{ghost.remove();target?.classList.remove('landing');if(target?.isConnected)target.classList.add('snap-pop')})
 }
 moving.forEach((m,k)=>fly(m,collect?slots[k]:targets[k]?.getBoundingClientRect(),k,targets[k]))
 if(collect)existing.forEach(m=>fly(m,m.rect,0,null,true))
 return duration+Math.max(0,moving.length-1)*25
}
function clearPreview(){
 root.querySelectorAll('.snapping').forEach(x=>x.classList.remove('snapping'))
 root.querySelectorAll('.drop-slot').forEach(x=>x.remove())
}
function removeDrag(d){
 if(d?.raf)cancelAnimationFrame(d.raf)
 if(d?.ghost)d.ghost.remove()
 clearPreview()
 root.querySelectorAll('.drag-source').forEach(x=>x.classList.remove('drag-source'))
 if(d&&root.hasPointerCapture?.(d.id))root.releasePointerCapture(d.id)
}
function showDrag(d,e){
 const source=root.querySelector('[data-index="'+d.i+'"]'),group=[...source.querySelectorAll('.flower')].slice(d.start)
 if(!d.ghost){
  d.ghost=document.createElement('div');d.ghost.className='drag-ghost';d.ghost.setAttribute('aria-hidden','true')
  group.forEach(f=>{const r=f.getBoundingClientRect(),span=document.createElement('span');span.className='drag-bloom';span.style.width=r.width+'px';span.style.height=r.height+'px';span.innerHTML=f.innerHTML;if(f===group[0]){d.gripX=d.grabX-r.left;d.gripY=d.grabY-r.top+1}d.ghost.append(span);f.classList.add('drag-source')})
  document.body.append(d.ghost)
  d.tail=0;d.tailGoal=0;d.prevX=e.clientX;d.prevT=performance.now()
  // The loose end tracks the finger; the other blooms trail and settle like a garland.
  const flow=()=>{
   if(drag!==d||!d.ghost.isConnected)return
   d.tail+=(d.tailGoal-d.tail)*.24;d.tailGoal*=.72
   const count=d.ghost.children.length
   ;[...d.ghost.children].forEach((f,k)=>{
    const weight=k/Math.max(1,count-1),lag=d.tail*weight
    f.style.transform='translate3d('+lag+'px,0,0) rotate('+(-lag*.65)+'deg) perspective(220px) rotateY('+(lag*.8)+'deg) scale(1.07)'
   })
   d.raf=requestAnimationFrame(flow)
  }
  if(!reduced())d.raf=requestAnimationFrame(flow)
 }
 const now=performance.now()
 if(!reduced())d.tailGoal=Math.max(-25,Math.min(25,-(e.clientX-d.prevX)*16/Math.max(8,now-d.prevT)*1.8))
 d.prevX=e.clientX;d.prevT=now
 d.ghost.style.transform='translate3d('+(e.clientX-d.gripX)+'px,'+(e.clientY-d.gripY)+'px,0)'
 source.classList.add('selected');root.querySelectorAll('.strand').forEach((b,j)=>b.classList.toggle('target',legal(board,d.i,j,level.cap,d.start)))
 const hovered=document.elementFromPoint(e.clientX,e.clientY)?.closest('.strand'),j=hovered?Number(hovered.dataset.index):-1
 if(d.hover!==j){
  d.hover=j;clearPreview()
  if(j>=0&&legal(board,d.i,j,level.cap,d.start)){
   hovered.classList.add('snapping')
   const rect=hovered.getBoundingClientRect()
   endSlots(hovered,group.length).forEach(slot=>{
    const el=document.createElement('span');el.className='drop-slot';el.setAttribute('aria-hidden','true')
    Object.assign(el.style,{left:slot.left-rect.left-hovered.clientLeft+'px',top:slot.top-rect.top-hovered.clientTop+'px',width:slot.width+'px',height:slot.height+'px'})
    hovered.append(el)
   })
  }
 }
}
root.addEventListener('pointerdown',e=>{
 if(won||drag||!e.isPrimary||e.button!==0)return
 stopFlights()
 const b=e.target.closest('.strand');if(!b)return
 e.preventDefault();const i=Number(b.dataset.index)
 const blooms=[...b.querySelectorAll('.flower')]
 // Pick the nearest bloom vertically. The vase grabs the whole hanging strand.
 const start=blooms.reduce((best,f,k)=>{
  const r=f.getBoundingClientRect(),distance=Math.abs(e.clientY-r.top-r.height/2)
  return distance<best.distance?{k,distance}:best
 },{k:0,distance:Infinity}).k
 const first=blooms[start]?.getBoundingClientRect()
 const grabX=first?Math.max(first.left,Math.min(first.right,e.clientX)):e.clientX
 const grabY=first?Math.max(first.top,Math.min(first.bottom,e.clientY)):e.clientY
 drag={i,start,grabX,grabY,id:e.pointerId,x:e.clientX,y:e.clientY,moving:false,ghost:null}
 root.setPointerCapture?.(e.pointerId)
})
root.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(e.cancelable)e.preventDefault()
 if(board[drag.i]?.length&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8)drag.moving=true
 if(drag.moving)showDrag(drag,e)
})
root.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(e.cancelable)e.preventDefault()
 const d=drag;drag=null
 const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.strand'),j=b?Number(b.dataset.index):-1
 const origin=d.ghost?[...d.ghost.children].map(f=>({rect:f.getBoundingClientRect(),html:f.innerHTML})):null
 removeDrag(d)
 // Defer DOM replacement until the native touchend has been delivered.
 setTimeout(()=>{
  if(won)return
  if(!d.moving){if(j===d.i)tap(d.i,d.start);return}
  selection=d.i;selectionStart=d.start;hint=null
  if(j>=0&&j!==d.i&&legal(board,d.i,j,level.cap,d.start)){moveOrigin=origin;tap(j)}
  else{selection=null;say('That tail doesn’t fit here.');render()}
 },0)
})
root.addEventListener('pointercancel',()=>{const d=drag;drag=null;removeDrag(d);render()})
root.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId){const d=drag;drag=null;removeDrag(d);render()}})
root.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false})
function complete(){
 effects.emit('complete',root);
 won=true
 let best
 if(challengeMode){const old=Number(challenges.best[level.key])||Infinity;best=challenges.best[level.key]=Math.min(old,moves);rememberChallenge()}else{const old=Number(progress.best[index+1])||Infinity;best=progress.best[index+1]=Math.min(old,moves);progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length,index+2));saveProgress(storage,progress)}
 selectLevels()
 $('bouquet').innerHTML=bouquet(colors);$('result').textContent=colors.length+' pots collected · '+moves+' moves · best '+best;$('continue').textContent=challengeMode?'Next challenge':index===LEVELS.length-1?'Back to level 1':'Next garden';$('celebration').hidden=false;$('continue').focus({preventScroll:true});say('Garden complete! '+colors.length+' bouquets collected.')
}
$('undo').onclick=()=>{if(!history.length)return;stopFlights();const prev=history.pop();board=prev.board;collected=prev.collected;moves=prev.moves;selection=null;hint=null;won=false;$('celebration').hidden=true;say('Move undone.');rememberChallenge();render()}
function witnessHint(){
 if(!challengeMode)return null;let b=copy(level.board),k=JSON.stringify(board)
 for(const step of level.solution){if(JSON.stringify(b)===k)return step;const m=move(b,step[0],step[1],level.cap,step[2]);if(!m)return null;b=m.board}
 return null
}
$('hint').onclick=()=>{if(won)return;stopFlights();const step=witnessHint()||solve(board,level.cap)?.[0];selection=null;if(!step){hint=null;say('No hint found from here. Undo a move or retry.')}else{hint=step;say('Hint: move the highlighted tail from '+(hint[0]+1)+' to '+(hint[1]+1)+'.')}render()}
$('retry').onclick=()=>start(index);$('again').onclick=()=>start(index)
$('continue').onclick=()=>{if(challengeMode){if(challenges.id===CHALLENGE_COUNT){challenges.id=1;challenges.tier=(challenges.tier+1)%CHALLENGE_TIERS.length}else challenges.id++;start(index,true)}else start((index+1)%LEVELS.length)}
function closeChallenge(){$('challengeDialog').close();selectLevels()}
$('level').onchange=e=>{if(e.target.value==='browse'||e.target.value==='challenge-current'){$('challengeTier').value=String(challenges.tier);$('challengeId').value=String(challenges.id);$('challengeDialog').showModal();return}challengeMode=false;start(Number(e.target.value))}
$('challengeCancel').onclick=closeChallenge
$('challengeDialog').addEventListener('cancel',e=>{e.preventDefault();closeChallenge()})
$('challengeDialog').querySelector('form').addEventListener('submit',e=>{e.preventDefault();if(!$('challengeId').reportValidity())return;challenges.tier=+$('challengeTier').value;challenges.id=+$('challengeId').value;challengeMode=true;closeChallenge();start(index,true)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selection!==null){stopFlights();selection=null;hint=null;render();say('Selection cleared.')}})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(sizeFlowers).observe(root);else window.addEventListener('resize',sizeFlowers)
start(progress.selected-1,true)
