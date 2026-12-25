import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {tilt, solved, solution} from './engine.js'
import {campaign, dailyBoard} from './levels.js'

const $=id=>document.getElementById(id)
const q=Object.fromEntries('board route daily eyebrow name tally best brief undo reset hint complete verdict next pick status'.split(' ').map(id=>[id,$(id)]))
const glyph=['●','◆','▲'], words=['Round','Diamond','Triangle'], arrows={left:'←',up:'↑',down:'↓',right:'→'}
const keymap={ArrowLeft:'left',ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',a:'left',w:'up',s:'down',d:'right'}
const buttons=[...document.querySelectorAll('[data-dir]')]
const saveKey='lja:pocket-post:v1'
let book={}
try { const saved=JSON.parse(localStorage.getItem(saveKey)||'{}'); if(saved&&typeof saved==='object'&&!Array.isArray(saved))book=saved } catch {}
let index=Number.isInteger(book.index)?Math.max(0,Math.min(book.index,campaign.length-1)):0
let daily=false,level, history=[], state=[], parcels=[], posts=[],hint=null,guidance='', gesture=null
const recordKey=()=>daily?'day:'+level.key:'tray:'+index
const best=()=>Number.isInteger(book[recordKey()])&&book[recordKey()]>0?book[recordKey()]:null
function save(){
  book.index=index
  const old=Object.keys(book).filter(k=>k.startsWith('day:')).sort().slice(0,-60)
  old.forEach(k=>delete book[k])
  try { localStorage.setItem(saveKey,JSON.stringify(book)) } catch {}
}
function tile(type,at,code){
 const el=document.createElement('div')
 el.className=type
 if(code!==undefined){
  el.dataset.code=code
  const art=document.createElement('div');art.textContent=glyph[code];el.append(art)
 }
 el.setAttribute('aria-hidden','true')
 place(el,at);q.board.append(el);return el
}
function place(el,at){el.style.setProperty('--x',at%level.size);el.style.setProperty('--y',Math.floor(at/level.size))}
function show(){
 const finished=solved(state)
 q.tally.textContent=history.length
 q.best.textContent=best()??'–'
 q.undo.disabled=!history.length
 q.hint.disabled=finished
 q.complete.hidden=!finished
 q.brief.textContent=guidance||(index===0&&!daily?'Swipe right to slide the parcel into its matching circle.':'Swipe the tray or tap an arrow. Match the shapes.')
 if(finished){
  q.verdict.textContent=history.length===level.par?'✦ Perfect delivery!':'✓ All parcels delivered!'
  q.next.textContent=daily?'Back to route →':index>=campaign.length-1?'Back to first tray →':'Next tray →'
 }
 for(const btn of buttons){btn.disabled=finished;btn.dataset.hint=btn.dataset.dir===hint}
 const spoken=state.map((p,id)=>`${words[id]} ${p<0?'delivered':`parcel at row ${Math.floor(p/level.size)+1}, column ${p%level.size+1}`}`).join('. ')
 state.forEach((p,id)=>{
  const el=parcels[id],posted=p<0
  place(el,posted?level.box[id]:p)
  el.classList.toggle('delivered',posted)
  posts[id].classList.toggle('done',posted)
 })
 q.status.textContent=finished?`All parcels delivered in ${history.length} tilts.`:guidance||spoken
}
function load(focus=false){
 level=daily?dailyBoard(new Date()):campaign[index]
 state=level.start;history=[];hint=null;guidance=''
 q.board.replaceChildren();q.board.style.setProperty('--size',level.size)
 for(let i=0;i<level.size*level.size;i++)tile('cell'+(level.walls.has(i)?' wall':''),i)
 posts=level.box.map((p,id)=>tile('postbox',p,id))
 parcels=state.map((p,id)=>tile('parcel',p,id))
 q.eyebrow.textContent=daily?level.key:`TRAY ${index+1} OF ${campaign.length} · PAR ${level.par}`
 q.name.textContent=level.name
 q.route.setAttribute('aria-pressed',String(!daily));q.daily.setAttribute('aria-pressed',String(daily))
 q.pick.parentElement.hidden=daily;q.pick.value=String(index)
 save();show()
 if(focus)q.board.focus({preventScroll:true})
}
function move(dir){
 if(solved(state))return
 const result=tilt(level,state,dir)
 hint=null
 if(result.state===state){effects.emit('blocked',q.board);guidance='Nothing moved. Try a different direction.';show();return}
 history.push(state);state=result.state;effects.emit(solved(state)?'complete':result.delivered.length?'match':'select',q.board)
 if(solved(state)){
  if(best()===null||history.length<best()){book[recordKey()]=history.length;save()}
  guidance=`Delivery complete in ${history.length} ${history.length===1?'tilt':'tilts'}.`
 } else if(result.delivered.length)guidance=`${result.delivered.length} ${result.delivered.length===1?'parcel':'parcels'} delivered. Keep going!`
 else guidance=''
 show()
}
buttons.forEach(btn=>btn.addEventListener('click',()=>move(btn.dataset.dir)))
q.board.addEventListener('pointerdown',e=>{
 if(!e.isPrimary || e.button!==0)return
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY}
 q.board.setPointerCapture(e.pointerId)
})
q.board.addEventListener('pointerup',e=>{
 if(!gesture||gesture.id!==e.pointerId)return
 const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 gesture=null
 if(Math.max(Math.abs(dx),Math.abs(dy))<22)return
 move(Math.abs(dx)>=Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))
})
q.board.addEventListener('pointercancel',()=>{gesture=null})
window.addEventListener('keydown',event=>{
 const dir=keymap[event.key]
 if(!dir||event.ctrlKey||event.altKey||event.metaKey||['SELECT','INPUT','TEXTAREA'].includes(event.target.tagName))return
 event.preventDefault()
 if(!event.repeat)move(dir)
})
q.undo.addEventListener('click',()=>{if(!history.length)return;state=history.pop();guidance='Last tilt undone.';hint=null;show()})
q.reset.addEventListener('click',()=>load(true))
q.hint.addEventListener('click',()=>{
 const way=solution(level,state)
 hint=way?.[0]??null;guidance=hint?`Try tilting ${hint} ${arrows[hint]}.`:'This tray is stuck. Undo a tilt or reset.'
 show()
})
q.route.addEventListener('click',()=>{if(daily){daily=false;load()}})
q.daily.addEventListener('click',()=>{if(!daily){daily=true;load()}})
q.next.addEventListener('click',()=>{if(daily)daily=false;else index=(index+1)%campaign.length;load(true)})
campaign.forEach(({name},i)=>q.pick.add(new Option(`${i+1}. ${name}`,i)))
q.pick.addEventListener('change',()=>{index=Number(q.pick.value);load()})
load()
