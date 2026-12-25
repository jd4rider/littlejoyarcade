import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {campaign,daily,neighbor,startState,step,direction,lightCells} from './engine.mjs'
const $=id=>document.getElementById(id)
const ui=Object.fromEntries('board campaign daily case name turn tip undo wait clear run how pick instructions'.split(' ').map(id=>[id,$(id)]))
const key='lja:trash-panda-heist:v1'
let records={}
try{const s=JSON.parse(localStorage.getItem(key)||'{}'); if(s&&typeof s==='object'&&!Array.isArray(s))records=s}catch{}
let index=Number.isInteger(records.yard)?Math.max(0,Math.min(campaign.length-1,records.yard)):0
let isDaily=false,b,state,path=[],tiles=[],playing=false,pointer=null,finished=false,notice='',stamp=0
const keymap={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'}
function store(){
 records.yard=index
 const days=Object.keys(records).filter(k=>k.startsWith('daily:')).sort().slice(0,-60)
 for(const k of days)delete records[k]
 try{localStorage.setItem(key,JSON.stringify(records))}catch{}
}
const getRecord=()=>isDaily?'daily:'+b.key:'yard:'+index
function load(focus=false){
 stamp++;path=[];playing=false;pointer=null;finished=false;notice=''
 b=isDaily?daily():campaign[index]
 state=startState(b)
 ui.board.style.setProperty('--cols',b.width)
 ui.board.style.setProperty('--rows',b.height)
 tiles=Array.from({length:b.width*b.height},(_,i)=>{
  const tile=document.createElement('div')
  tile.className='cell';tile.dataset.tile=String(i);tile.setAttribute('aria-hidden','true')
  const chip=document.createElement('span');chip.className='chip';tile.append(chip);return tile
 })
 ui.board.replaceChildren(...tiles)
 ui.name.textContent=b.name
 ui.case.textContent=isDaily?b.key:'YARD '+(index+1)+' OF '+campaign.length+(records[getRecord()]?' · ✓ CLEARED':'')
 ui.pick.parentElement.hidden=isDaily;ui.pick.value=index
 ui.daily.setAttribute('aria-pressed',String(isDaily));ui.campaign.setAttribute('aria-pressed',String(!isDaily))
 if(focus)ui.board.focus({preventScroll:true})
 store();draw()
}
function inspect(){
 let at=b.start, preview=startState(b), positions=[at]
 for(const move of path){
  at=neighbor(b,at,move)
  positions.push(at)
  preview=step(b,preview,move)
 }
 return {at,positions,preview}
}
function draw(){
 const {at,positions,preview}=inspect()
 const light=lightCells(b,playing||finished||state.status==='caught'?state.turn:path.length+1)
 const shown=playing||finished||state.status==='caught'?state.at:at
 const order=new Map(positions.map((p,i)=>[p,i]))
 const saw=playing||finished||state.status==='caught'?state:preview
 for(let i=0;i<tiles.length;i++){
  const tile=tiles[i],chip=tile.firstChild
  tile.classList.toggle('wall',b.walls.has(i))
  tile.classList.toggle('lit',light.has(i))
  tile.classList.toggle('path',order.has(i)&&order.get(i)>0)
  tile.classList.toggle('tipcell',shown===i)
  tile.classList.toggle('caught',preview.status==='caught'&&preview.at===i)
  tile.dataset.order=order.get(i)||''
  chip.className='chip'
  if(i===shown){chip.classList.add('actor');chip.textContent='🦝'}
  else if(i===b.pizza){chip.textContent=saw.pizza?'✓':'🍕';if(saw.pizza)chip.classList.add('spent')}
  else if(i===b.cake){chip.textContent=saw.cake?'✓':'🍰';if(saw.cake)chip.classList.add('spent')}
  else if(i===b.exit){chip.classList.add('home');chip.textContent='◆'}
  else if(i===b.start){chip.classList.add('spent');chip.textContent='⌂'}
  else chip.textContent=''
 }
 ui.turn.textContent=(playing?state.turn:path.length)+' steps'
 ui.board.setAttribute('aria-label',`Backyard route board. Raccoon at row ${Math.floor(shown/b.width)+1}, column ${shown%b.width+1}.`)
 ui.undo.disabled=playing||!path.length||finished
 ui.wait.disabled=playing||finished||path.length>=36
 ui.clear.disabled=playing||!path.length
 ui.pick.disabled=playing;ui.daily.disabled=playing;ui.campaign.disabled=playing
 ui.run.disabled=playing||(!path.length&&!finished)
 ui.run.textContent=playing?'Sneaking…':finished?(isDaily?'Back to yards':'Next yard'):'Go!'
 ui.tip.textContent=notice||(playing?'Keep it quiet…':preview.status==='caught'?`Light at step ${preview.turn}. Undo or wait in the dark.`:preview.status==='won'?'Escape planned. Hit Go!':path.length?'Keep plotting. Yellow shows the next sweep.':'Draw or tap a path from the raccoon to the pizza, then ◆.')
}
function add(move){
 if(playing||finished||path.length>=36)return
 const {at}=inspect(),next=neighbor(b,at,move)
 if(next===null){notice='That way is blocked.';draw();return}
 effects.emit('select',tiles[next]);path.push(move);state=startState(b);notice='';draw()
}
function selected(i,drawing){
 const p=inspect()
 if(i===p.at)return
 if(drawing&&p.positions.length>1&&i===p.positions[p.positions.length-2]){
  path.pop();state=startState(b);notice='';draw();return
 }
 const move=direction(b,p.at,i)
 if(move)add(move)
 else if(!drawing){notice='Tap a neighboring square or drag from the raccoon.';draw()}
}
ui.board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||playing||finished)return
 const item=e.target.closest('[data-tile]')
 if(!item)return
 e.preventDefault();ui.board.focus({preventScroll:true})
 pointer={id:e.pointerId,last:Number(item.dataset.tile)}
 ui.board.setPointerCapture(e.pointerId);selected(pointer.last,false)
})
ui.board.addEventListener('pointermove',e=>{
 if(!pointer||e.pointerId!==pointer.id)return
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-tile]')
 if(!el||!ui.board.contains(el))return
 const i=Number(el.dataset.tile)
 if(i!==pointer.last){pointer.last=i;selected(i,true)}
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])ui.board.addEventListener(event,()=>{pointer=null})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||['SELECT','INPUT'].includes(e.target.tagName))return
 if(keymap[e.key]){e.preventDefault();add(keymap[e.key]);return}
 if(e.target===ui.board&&e.key===' '){e.preventDefault();add('wait')}
 if(e.target===ui.board&&e.key==='Enter'){e.preventDefault();run()}
})
async function run(){
 if(playing)return
 if(finished){if(isDaily)isDaily=false;else index=(index+1)%campaign.length;load(true);return}
 if(!path.length)return
 const attempt=++stamp
 state=startState(b);playing=true;notice='';draw()
 const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?90:270
 for(const move of path){
  await new Promise(r=>setTimeout(r,delay))
  if(attempt!==stamp)return
  state=step(b,state,move);draw()
  if(state.status!=='running')break
 }
 playing=false;finished=state.status==='won';effects.emit(finished?'complete':state.status==='caught'?'blocked':'select',tiles[state.at])
 if(finished){
  const old=records[getRecord()]
  const score={cake:state.cake,turn:state.turn}
  if(!old||(score.cake&&!old.cake)||(score.cake===old.cake&&score.turn<old.turn))records[getRecord()]=score
  store()
  notice=state.cake?'Clean getaway: pizza AND cheesecake!':'Pizza secured. Clean getaway!'
 }else if(state.status==='caught')notice=`Busted by the porch light at step ${state.turn}. Fix the route and try again.`
 else notice=state.pizza?'Pizza in paw! Extend the route to the ◆ gate.':'Grab the pizza before heading to the gate.'
 draw()
}
ui.run.addEventListener('click',run)
ui.undo.addEventListener('click',()=>{path.pop();state=startState(b);notice='';draw()})
ui.wait.addEventListener('click',()=>add('wait'))
ui.clear.addEventListener('click',()=>load(true))
ui.daily.addEventListener('click',()=>{if(!isDaily){isDaily=true;load()}})
ui.campaign.addEventListener('click',()=>{if(isDaily){isDaily=false;load()}})
campaign.forEach((yard,i)=>ui.pick.add(new Option(`${i+1}. ${yard.name}`,i)))
ui.pick.addEventListener('change',()=>{index=Number(ui.pick.value);load()})
ui.how.addEventListener('click',()=>{ui.instructions.open=!ui.instructions.open;ui.how.setAttribute('aria-expanded',String(ui.instructions.open))})
load()
