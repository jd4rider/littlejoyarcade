import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {CAT,CROSS,analyze,solve} from './engine.mjs'
import {campaign,daily} from './levels.mjs'
import {CHALLENGE_SIZES,CHALLENGE_COUNT,challenge} from './challenges.mjs?v=1.3.0'
const $=id=>document.getElementById(id)
const ui=Object.fromEntries('rules pick count daily grid status undo hint reset explain close challengeDialog challengeSize challengeId challengeGo challengeCancel'.split(' ').map(id=>[id,$(id)]))
const key='lja:catnap-logic:v1'
const catSvg='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffecd1" stroke="#4c3350" stroke-width="1.8" stroke-linejoin="round" d="M5 16V6l7 6h8l7-6v10c0 7-4.4 10-11 10S5 23 5 16Z"/><path fill="#e8a39b" d="M7 14V9l4 4zm18 0V9l-4 4z"/><path fill="none" stroke="#503753" stroke-width="1.25" stroke-linecap="round" d="M10 18q1.3 1.8 3 0m6 0q1.7 1.8 3 0m-7 2 1 1.5 1-1.5"/><path fill="none" stroke="#503753" stroke-width=".75" stroke-linecap="round" d="m8 20-3-1m3 3-3 1m19-3 3-1m-3 3 3 1"/></svg>'
const crossSvg='<span class="cross" aria-hidden="true">×</span>'
const dir={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}
let saved={maps:{}}
try{const s=JSON.parse(localStorage.getItem(key)||'{}');if(s?.maps&&typeof s.maps==='object')saved=s}catch{}
let index=Number.isInteger(saved.index)?Math.max(0,Math.min(campaign.length-1,saved.index)):0
const roomNames=['peach dots','honey diagonals','fern stripes','sky stripes','violet diagonals','rose rings','lime checks','tangerine spots','jade diamonds','coral stitches']
let challengeMode=saved.mode==='challenge', challengeSize=CHALLENGE_SIZES.includes(saved.challengeSize)?saved.challengeSize:5, challengeId=Number.isInteger(saved.challengeId)?Math.max(1,Math.min(CHALLENGE_COUNT,saved.challengeId)):1
let dailyMode=false, b, grid, marks, undo=[], focused=0, highlight=-1, message='', full, gesture=null, lastTap=null
const boardKey=()=>dailyMode?'daily:'+b.key:challengeMode?'challenge:'+b.key:'puzzle:'+index
function selectCurrent(){
 const opt=ui.pick.querySelector('option[value=challenge-current]');opt.hidden=!challengeMode;opt.textContent=challengeSize+'×'+challengeSize+' #'+challengeId;
 ui.pick.value=challengeMode?'challenge-current':String(index)
}
function persist(){
 saved.index=index;saved.mode=challengeMode?'challenge':'campaign';saved.challengeSize=challengeSize;saved.challengeId=challengeId
 saved.maps[boardKey()]=marks.slice()
 for(const k of Object.keys(saved.maps).filter(k=>k.startsWith('daily:')).sort().slice(0,-50))delete saved.maps[k]
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
}
function load(reset=false,reFocus=false){
 lastTap=null;gesture=null
 b=dailyMode?daily():challengeMode?challenge(challengeSize,challengeId):campaign[index]
 const a=reset?null:saved.maps[boardKey()]
 marks=Array.from({length:b.n*b.n},(_,i)=>a?.[i]===CAT?CAT:a?.[i]===CROSS?CROSS:0)
 ui.grid.style.setProperty('--n',b.n);selectCurrent()
 ui.pick.disabled=dailyMode
 ui.daily.setAttribute('aria-pressed',String(dailyMode));ui.daily.textContent=dailyMode?'Puzzles':'Daily'
 grid=marks.map((_,i)=>{
  const el=document.createElement('button');el.className='square';el.type='button';el.dataset.cell=i;el.dataset.zone=b.regions[i]
  el.dataset.top=i>=b.n&&b.regions[i-b.n]!==b.regions[i];el.dataset.left=i%b.n!==0&&b.regions[i-1]!==b.regions[i]
  // Keyboard and assistive-technology clicks have detail 0. Pointer input is handled on the board.
  el.addEventListener('click',e=>{if(e.detail===0)place(i,CROSS)});return el
 })
 ui.grid.replaceChildren(...grid)
 undo=[];focused=0;highlight=-1
 message=dailyMode?'Daily Catnap · '+b.key:challengeMode?'Challenge '+challengeId+' / '+CHALLENGE_COUNT+' · '+challengeSize+'×'+challengeSize:''
 draw();persist()
 if(reFocus)grid[focused].focus({preventScroll:true})
}
function draw(){
 full=analyze(b,marks)
 grid.forEach((el,i)=>{
  const value=marks[i]
  el.innerHTML=value===CAT?catSvg:value===CROSS?crossSvg:''
  el.dataset.state=value===CAT?'cat':value===CROSS?'cross':'empty'
  el.tabIndex=i===focused?0:-1;el.dataset.hint=i===highlight
  el.setAttribute('aria-invalid',String(full.conflicts.has(i)))
  el.setAttribute('aria-label',`Row ${Math.floor(i/b.n)+1} column ${i%b.n+1}, ${roomNames[b.regions[i]]} room: ${value===CAT?'cat':value===CROSS?'cross mark':'empty'}`)
 })
 ui.undo.disabled=!undo.length;ui.hint.disabled=full.won
 ui.count.textContent=`${full.count}/${b.n} cats`
 ui.reset.textContent=full.won?(dailyMode?'Puzzles':'Next'):'Reset'
 ui.reset.dataset.next=String(full.won)
 ui.status.textContent=full.won?'✦ All cats are napping!':message||(full.conflicts.size?'Outlined cats share a row, column or room, or touch.':'Tap or drag to mark ×. Double-tap for a cat.')
}
function refresh(i){
 focused=i;highlight=-1;message='';draw()
}
function changed(before){return before.some((v,i)=>v!==marks[i])}
function commit(before){
 if(changed(before)){const after=analyze(b,marks),was=analyze(b,before);effects.emit(after.won&&!was.won?'complete':after.conflicts.size>was.conflicts.size?'blocked':'select',grid[focused]);undo.push(before);persist()}
 draw()
}
function place(i,value){
 lastTap=null
 const before=marks.slice()
 // X markings never accidentally erase a cat.
 if(value===CAT||marks[i]!==CAT)marks[i]=marks[i]===value?0:value
 refresh(i);commit(before)
}
const cellAt=(x,y)=>{
 const el=document.elementFromPoint(x,y)?.closest('.square')
 return el&&ui.grid.contains(el)?+el.dataset.cell:-1
}
function paint(i){
 if(i<0||gesture.visited.has(i))return
 gesture.visited.add(i)
 if(marks[i]!==CAT&&marks[i]!==CROSS){marks[i]=CROSS;refresh(i)}
}
function move(e){
 if(!gesture||e.pointerId!==gesture.id)return
 const g=gesture,x=e.clientX,y=e.clientY
 if(!g.drag&&(Math.hypot(x-g.startX,y-g.startY)>6||cellAt(x,y)!==g.start)){
  g.drag=true;lastTap=null;paint(g.start)
 }
 if(g.drag){
  // Sample the path between delivered pointer events, so fast swipes never skip cells.
  const step=Math.max(2,ui.grid.getBoundingClientRect().width/b.n/4)
  const n=Math.max(1,Math.ceil(Math.hypot(x-g.x,y-g.y)/step))
  for(let j=1;j<=n;j++)paint(cellAt(g.x+(x-g.x)*j/n,g.y+(y-g.y)*j/n))
 }
 g.x=x;g.y=y
}
ui.grid.addEventListener('pointerdown',e=>{
 if(gesture||!e.isPrimary||e.button!==0)return
 const i=cellAt(e.clientX,e.clientY)
 if(i<0)return
 e.preventDefault()
 gesture={id:e.pointerId,start:i,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,before:marks.slice(),drag:false,visited:new Set()}
 ui.grid.setPointerCapture(e.pointerId)
})
ui.grid.addEventListener('pointermove',move)
ui.grid.addEventListener('pointerup',e=>{
 if(!gesture||e.pointerId!==gesture.id)return
 move(e)
 const g=gesture;gesture=null
 if(g.drag){commit(g.before);lastTap=null;return}
 const i=g.start,now=performance.now()
 if(lastTap&&lastTap.i===i&&now-lastTap.time<=420&&lastTap.history===undo.length){
  // Treat the preceding X tap and cat placement as one undoable action.
  const before=lastTap.before
  if(lastTap.pushed)undo.pop()
  marks[i]=before[i]===CAT?0:CAT
  lastTap=null;refresh(i);commit(before)
 }else{
  if(marks[i]!==CAT)marks[i]=marks[i]===CROSS?0:CROSS
  refresh(i);const pushed=changed(g.before);commit(g.before)
  lastTap={i,time:now,before:g.before,pushed,history:undo.length}
 }
})
function cancel(e){
 if(!gesture||e.pointerId!==gesture.id)return
 marks=gesture.before;gesture=null;lastTap=null;draw()
}
ui.grid.addEventListener('pointercancel',cancel)
ui.grid.addEventListener('lostpointercapture',cancel)
ui.grid.addEventListener('contextmenu',e=>e.preventDefault())
// Explicitly block WebKit's default scroll/zoom within the board as well as touch-action.
ui.grid.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
ui.grid.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
ui.grid.addEventListener('dblclick',e=>e.preventDefault())
ui.undo.addEventListener('click',()=>{lastTap=null;if(undo.length){marks=undo.pop();highlight=-1;message='Last move undone.';draw();persist()}})
ui.reset.addEventListener('click',()=>{
 lastTap=null
 if(full.won){if(dailyMode)dailyMode=false;else if(challengeMode){if(challengeId===CHALLENGE_COUNT){challengeSize=CHALLENGE_SIZES[(CHALLENGE_SIZES.indexOf(challengeSize)+1)%CHALLENGE_SIZES.length];challengeId=1}else challengeId++}else index=(index+1)%campaign.length;load(false,true)}
 else if(marks.some(Boolean)){
  undo.push(marks.slice());marks=marks.map(()=>0);highlight=-1;message='Grid cleared. Undo is still available.';draw();persist()
 }
})
ui.hint.addEventListener('click',()=>{
 lastTap=null
 const solution=solve(b,1)[0], correct=new Set(solution)
 const wrong=marks.findIndex((value,i)=>value===CAT&&!correct.has(i))
 highlight=wrong>=0?wrong:solution.find(i=>marks[i]!==CAT)??-1
 if(highlight<0)return
 focused=highlight
 message=wrong>=0?'The highlighted cat needs a quieter square. Double-tap it to lift it.':'The highlighted square is a safe spot. Double-tap to place a cat.'
 draw();grid[highlight].focus({preventScroll:true})
})
ui.grid.addEventListener('focusin',e=>{
 if(e.target.dataset.cell!==undefined)focused=+e.target.dataset.cell
})
ui.grid.addEventListener('keydown',e=>{
 if(!Object.hasOwn(dir,e.key)||e.ctrlKey||e.metaKey||e.altKey)return
 e.preventDefault();const [dy,dx]=dir[e.key],r=Math.floor(focused/b.n)+dy,c=focused%b.n+dx
 if(r>=0&&r<b.n&&c>=0&&c<b.n){grid[focused].tabIndex=-1;focused=r*b.n+c;grid[focused].tabIndex=0;grid[focused].focus({preventScroll:true})}
})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!['x','c'].includes(e.key.toLowerCase())||e.target.tagName==='SELECT')return
 if(!ui.grid.contains(document.activeElement))return
 e.preventDefault();place(focused,e.key.toLowerCase()==='x'?CROSS:CAT)
})
ui.daily.addEventListener('click',()=>{dailyMode=!dailyMode;load()})
campaign.forEach((x,i)=>ui.pick.add(new Option(`${i+1}. ${x.name} (${x.n}×${x.n})`,i)))
const currentOption=new Option('Challenge','challenge-current');currentOption.hidden=true;ui.pick.add(currentOption)
ui.pick.add(new Option('✨ Browse 1,500 challenges…','browse'))
function browse(){ui.challengeSize.value=String(challengeSize);ui.challengeId.value=String(challengeId);ui.challengeDialog.showModal()}
function closeChallenge(){ui.challengeDialog.close();selectCurrent()}
ui.pick.addEventListener('change',()=>{if(ui.pick.value==='browse'||ui.pick.value==='challenge-current'){browse();return}index=+ui.pick.value;challengeMode=false;dailyMode=false;load()})
ui.challengeCancel.addEventListener('click',closeChallenge)
ui.challengeDialog.addEventListener('cancel',e=>{e.preventDefault();closeChallenge()})
ui.challengeDialog.querySelector('form').addEventListener('submit',e=>{e.preventDefault();if(!ui.challengeId.reportValidity())return;challengeSize=+ui.challengeSize.value;challengeId=+ui.challengeId.value;challengeMode=true;dailyMode=false;closeChallenge();load()})

function rules(show){lastTap=null;ui.explain.hidden=!show;ui.rules.setAttribute('aria-expanded',String(show));if(show)ui.close.focus();else ui.rules.focus()}
ui.rules.addEventListener('click',()=>rules(ui.explain.hidden));ui.close.addEventListener('click',()=>rules(false))
ui.explain.addEventListener('keydown',e=>{if(e.key==='Escape')rules(false)})
load()
