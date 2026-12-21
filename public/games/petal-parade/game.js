import {FLOWERS,copy,last,runLength,legal,move,solve,readProgress,saveProgress} from './engine.js'
import {LEVELS} from './levels.js'
import {flower,pot,bouquet,vase} from './art.js?v=1.1.0'
const $=id=>document.getElementById(id),root=$('board'),storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
let progress=readProgress(storage,LEVELS.length),index=0,level,board,collected,history,selection=null,hint=null,moves=0,colors=[],won=false
let drag=null,moveOrigin=null
const say=t=>{$('instruction').textContent=t;$('announce').textContent=t}
function selectLevels(){
 $('level').replaceChildren()
 LEVELS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Level '+(i+1)+(progress.best[i+1]?' ✓':'');o.disabled=i+1>progress.unlocked;$('level').append(o)})
 $('level').value=String(index)
}
function start(i){
 index=Math.max(0,Math.min(progress.unlocked-1,i));level=LEVELS[index];board=copy(level.board);colors=[...new Set(board.flat())].sort((a,b)=>a-b);collected=[];history=[];selection=null;hint=null;moves=0;won=false
 $('celebration').hidden=true;progress.selected=index+1;saveProgress(storage,progress);selectLevels();$('garden').textContent=level.name
 root.style.setProperty('--cols',String(Math.ceil(board.length/(board.length>6?2:1))));root.style.setProperty('--rows',board.length>6?2:1)
 say('Tap or drag flowers to a matching or empty strand.');render()
}
function sizeFlowers(){
 const b=root.querySelector('.strand');if(!b)return
 const rect=b.getBoundingClientRect(),one=board.length<=6
 const cap=Math.max(one?15:12,Math.min(one?43:30,rect.width*(one?.65:.57),rect.height*(one?.21:.15)))
 const flowerSize=Math.max(16,Math.min(one?64:48,rect.width-4,(rect.height-cap-(one?9:4))/Math.max(1,level.cap)))
 root.style.setProperty('--cap',cap+'px');root.style.setProperty('--flower',flowerSize+'px')
}
function render(fresh=[],focus=null){
 $('collected').textContent=collected.length+'/'+colors.length+' pots';$('moves').textContent=moves+(moves===1?' move':' moves');$('undo').disabled=!history.length
 $('pots').replaceChildren()
 colors.forEach(c=>{const div=document.createElement('div');div.className='pot'+(collected.includes(c)?'':' empty')+(fresh.includes(c)?' fresh':'');div.setAttribute('aria-label',FLOWERS[c].name+(collected.includes(c)?' pot collected':' pot not collected'));div.innerHTML=pot(c,collected.includes(c));$('pots').append(div)})
 root.replaceChildren();board.forEach((a,i)=>{
  const b=document.createElement('button');b.type='button';b.className='strand';b.dataset.index=i;b.setAttribute('aria-pressed',String(selection===i));b.setAttribute('aria-label','Strand '+(i+1)+': '+(a.length?a.map(x=>FLOWERS[x].name).join(', ')+(a.length>0?', free end '+FLOWERS[last(a)].name:''):'empty'))
  if(selection===i)b.classList.add('selected');else if(selection!==null&&legal(board,selection,i,level.cap))b.classList.add('target')
  if(hint?.includes(i))b.classList.add('suggest')
  const hook=document.createElement('span');hook.className='vase-cap';hook.innerHTML=vase(a.length?a[0]:-1);b.append(hook)
  const stack=document.createElement('span');stack.className='flower-stack';b.append(stack)
  a.forEach((c,k)=>{const f=document.createElement('span');f.className='flower'+(k===a.length-1?' free':'')+(selection===i&&k>=a.length-runLength(a)?' pick':'');f.innerHTML=flower(c);stack.append(f)})
  if(!a.length){const em=document.createElement('span');em.className='empty-mark';em.textContent='+';b.append(em)}
  const num=document.createElement('span');num.className='num';num.textContent=i+1;b.append(num)
  b.onclick=e=>{if(e.detail===0)tap(i)};b.onkeydown=e=>{let j=null;const cols=Number(getComputedStyle(root).getPropertyValue('--cols'));if(e.key==='ArrowLeft')j=i-1;if(e.key==='ArrowRight')j=i+1;if(e.key==='ArrowUp')j=i-cols;if(e.key==='ArrowDown')j=i+cols;if(j!==null){e.preventDefault();root.querySelector('[data-index="'+Math.max(0,Math.min(board.length-1,j))+'"]')?.focus()}};root.append(b)
 });sizeFlowers();if(focus!==null)root.querySelector('[data-index="'+focus+'"]')?.focus({preventScroll:true})
}
function tap(i){
 if(won)return
 if(selection===null){if(!board[i].length){say('Choose a strand with flowers first.');return}selection=i;hint=null;say('Move the free-end '+FLOWERS[last(board[i])].name+' flowers to a highlighted strand.');render([],i);return}
 if(selection===i){selection=null;say('Choose a strand to move.');render([],i);return}
 const source=selection;const result=move(board,selection,i,level.cap)
 if(!result){
  if(board[i].length){selection=i;hint=null;say('Selected '+FLOWERS[last(board[i])].name+'. Match the free end and leave enough room.');render([],i)}
  else{say('That whole flower group needs more room.');root.querySelector('[data-index="'+i+'"]')?.classList.add('invalid')}
  return
 }
 const moving=moveOrigin||[...root.querySelectorAll('[data-index="'+source+'"] .flower')].slice(-result.count).map(f=>({rect:f.getBoundingClientRect(),html:f.innerHTML}));moveOrigin=null;const color=last(board[source]);
 history.push({board:copy(board),collected:collected.slice(),moves});board=result.board;collected.push(...result.collected);moves++;selection=null;hint=null
 if(result.collected.length)say('Lovely! '+result.collected.map(c=>FLOWERS[c].name).join(' & ')+' bouquet collected.')
 else say('Nice move. Keep matching those free ends.')
 render(result.collected,i);animateMove(moving,i,color,result.collected.includes(color))
 if(board.every(a=>!a.length))complete()
}
function animateMove(moving,i,color,collect){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const targets=collect?[$('pots').children[colors.indexOf(color)]]:[...root.querySelectorAll('[data-index="'+i+'"] .flower')].slice(-moving.length)
 if(!targets.length)return
 moving.forEach((m,k)=>{
  const target=targets[Math.min(k,targets.length-1)];if(!target)return
  const to=target.getBoundingClientRect(),ghost=document.createElement('span');ghost.className='flight';ghost.innerHTML=m.html
  Object.assign(ghost.style,{left:m.rect.left+'px',top:m.rect.top+'px',width:m.rect.width+'px',height:m.rect.height+'px'})
  document.body.append(ghost)
  const dx=to.left+to.width/2-m.rect.left-m.rect.width/2,dy=to.top+to.height/2-m.rect.top-m.rect.height/2
  const anim=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.45+'px,'+(dy*.45-11)+'px) scale(1.12)',opacity:.95,offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale('+(collect?.42:1)+')',opacity:0}],{duration:390+k*25,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'})
  anim.finished.catch(()=>{}).finally(()=>ghost.remove())
 })
}
function removeDrag(d){
 if(d?.ghost)d.ghost.remove()
 root.querySelectorAll('.drag-source').forEach(x=>x.classList.remove('drag-source'))
 if(d&&root.hasPointerCapture?.(d.id))root.releasePointerCapture(d.id)
}
function showDrag(d,e){
 const source=root.querySelector('[data-index="'+d.i+'"]'),group=[...source.querySelectorAll('.flower')].slice(-runLength(board[d.i]))
 if(!d.ghost){
  d.ghost=document.createElement('div');d.ghost.className='drag-ghost';d.ghost.setAttribute('aria-hidden','true')
  group.forEach(f=>{const r=f.getBoundingClientRect(),span=document.createElement('span');span.className='drag-bloom';span.style.width=r.width+'px';span.style.height=r.height+'px';span.innerHTML=f.innerHTML;d.ghost.append(span);f.classList.add('drag-source')})
  document.body.append(d.ghost)
 }
 const r=d.ghost.getBoundingClientRect()
 d.ghost.style.transform='translate3d('+(e.clientX-r.width/2)+'px,'+(e.clientY-r.height+Math.min(12,r.height*.3))+'px,0)'
 source.classList.add('selected');root.querySelectorAll('.strand').forEach((b,j)=>b.classList.toggle('target',legal(board,d.i,j,level.cap)))
}
root.addEventListener('pointerdown',e=>{
 if(won||!e.isPrimary||e.button!==0)return
 const b=e.target.closest('.strand');if(!b)return
 e.preventDefault();const i=Number(b.dataset.index)
 drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,moving:false,ghost:null}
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
  if(!d.moving){if(j===d.i)tap(d.i);return}
  selection=d.i;hint=null
  if(j>=0&&j!==d.i&&legal(board,d.i,j,level.cap)){moveOrigin=origin;tap(j)}
  else{selection=null;say('Drop on a matching free end or empty strand with room.');render()}
 },0)
})
root.addEventListener('pointercancel',()=>{const d=drag;drag=null;removeDrag(d);render()})
root.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId){const d=drag;drag=null;removeDrag(d);render()}})
root.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false})
function complete(){
 won=true
 const old=Number(progress.best[index+1])||Infinity;progress.best[index+1]=Math.min(old,moves);progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length,index+2));saveProgress(storage,progress);selectLevels()
 $('bouquet').innerHTML=bouquet(colors);$('result').textContent=colors.length+' pots collected · '+moves+' moves · best '+progress.best[index+1];$('continue').textContent=index===LEVELS.length-1?'Back to level 1':'Next garden';$('celebration').hidden=false;$('continue').focus({preventScroll:true});say('Garden complete! '+colors.length+' bouquets collected.')
}
$('undo').onclick=()=>{if(!history.length)return;const prev=history.pop();board=prev.board;collected=prev.collected;moves=prev.moves;selection=null;hint=null;won=false;$('celebration').hidden=true;say('Move undone.');render()}
$('hint').onclick=()=>{if(won)return;const s=solve(board,level.cap);selection=null;if(!s||!s.length){hint=null;say('No solution from here. Undo a move or retry.')}else{hint=s[0];say('Hint: move strand '+(hint[0]+1)+' to '+(hint[1]+1)+'.')}render()}
$('retry').onclick=()=>start(index);$('again').onclick=()=>start(index);$('continue').onclick=()=>start((index+1)%LEVELS.length);$('level').onchange=e=>start(Number(e.target.value))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selection!==null){selection=null;hint=null;render();say('Selection cleared.')}})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(sizeFlowers).observe(root);else window.addEventListener('resize',sizeFlowers)
start(progress.selected-1)
