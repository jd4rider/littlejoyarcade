import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {fresh,move,choose,pits} from './engine.mjs'
const $=id=>document.getElementById(id),ui=Object.fromEntries('mode top bottom north south ns ss status undo restart rules help close'.split(' ').map(x=>[x,$(x)]))
const key='lja:moss-and-marbles:v1'
let saved={}
try{const data=JSON.parse(localStorage.getItem(key)||'{}');if(data&&typeof data==='object')saved=data}catch{}
let mode=['calm','sharp','two'].includes(saved.mode)?saved.mode:'calm',state=fresh(),history=[],pending=null,notice=''
const buttons=new Map()
function fill(el,indices){
 for(const i of indices){
  const button=document.createElement('button');button.type='button';button.className='pit';button.dataset.pit=i
  button.innerHTML='<strong></strong><i aria-hidden="true"></i>'
  button.addEventListener('click',()=>play(i));el.append(button);buttons.set(i,button)
 }
}
fill(ui.top,pits(1).reverse());fill(ui.bottom,pits(0))
const human=()=>mode==='two'||state.turn===0
function persist(){
 saved.mode=mode;saved[mode]=state
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
}
function valid(s){
 return Array.isArray(s?.board)&&s.board.length===14&&s.board.every(x=>Number.isInteger(x)&&x>=0)&&s.board.reduce((a,b)=>a+b,0)===48&&[0,1].includes(s.turn)&&typeof s.done==='boolean'
}
function load(){
 clearTimeout(pending);pending=null
 state=valid(saved[mode])?saved[mode]:fresh();notice='';history=[];ui.mode.value=mode
 draw();schedule()
}
function draw(){
 const north=mode==='two'?'North':mode==='sharp'?'Fox':'Heron',south=mode==='two'?'South':'You'
 ui.north.textContent=north;ui.south.textContent=south;ui.ns.textContent=state.board[13];ui.ss.textContent=state.board[6]
 for(const [i,b] of buttons){
  const row=i<6?0:1,n=state.board[i];b.disabled=state.done||!human()||row!==state.turn||!n
  b.dataset.last=i===state.last;b.dataset.empty=!n;b.firstChild.textContent=n
  b.lastChild.textContent='●'.repeat(Math.min(n,4))
  b.setAttribute('aria-label',`${row===0?'South':'North'} pit ${row===0?i+1:13-i}: ${n} marbles`)
 }
 ui.undo.disabled=!history.length
 const who=state.turn?south=== 'You'?north:'North':south
 ui.status.textContent=state.done?(state.board[6]===state.board[13]?'A perfect tie.':state.board[6]>state.board[13]?(mode==='two'?'South wins!':'You won!'):`${north} wins!`):
  [notice,human()?(mode==='two'?`${who} to play.`:'Your move. Tap a full pit.'):`${who} is thinking…`].filter(Boolean).join(' ')
}
function updated(i){
 const previous=state,next=move(state,i)
 if(next===state)return false
 effects.emit(next.done?'complete':next.captured?'match':'select',document.querySelector('[data-pit=+i+]')||ui.status);state=next
 notice=next.captured?`Captured ${next.captured}!`:!next.done&&previous.turn===next.turn?'Extra turn!':''
 persist();draw();return true
}
function play(i){
 if(!human()||state.done)return
 history.push(state)
 if(!updated(i)){history.pop();draw();return}
 schedule()
}
function schedule(){
 clearTimeout(pending);pending=null
 if(!state.done&&!human()){
  pending=setTimeout(()=>{
   pending=null;const i=choose(state,mode==='sharp'?4:1)
   if(i!==null&&updated(i))schedule()
  },420)
 }
}
ui.mode.addEventListener('change',()=>{mode=ui.mode.value;load()})
ui.undo.addEventListener('click',()=>{if(history.length){clearTimeout(pending);pending=null;state=history.pop();notice='Move undone.';persist();draw();schedule()}})
ui.restart.addEventListener('click',()=>{clearTimeout(pending);pending=null;state=fresh();history=[];notice='Fresh marbles.';persist();draw()})
function rules(show){ui.help.hidden=!show;ui.rules.setAttribute('aria-expanded',String(show));(show?ui.close:ui.rules).focus()}
ui.rules.addEventListener('click',()=>rules(ui.help.hidden));ui.close.addEventListener('click',()=>rules(false))
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!ui.help.hidden){rules(false);return}
 if(!/^[1-6]$/.test(e.key)||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 e.preventDefault();const i=Number(e.key)-1;play(state.turn?12-i:i)
})
load()
