import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {ART,COUNT,make,cast,stamp,undo,hint} from './engine.js'
const get=id=>document.getElementById(id),key='lja:shadow-stamp:v1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{/* Optional device save. */}
const scores=Array.from({length:COUNT},(_,i)=>Number.isInteger(saved.scores?.[i])&&saved.scores[i]>0?saved.scores[i]:null)
let m=make(Number.isInteger(saved.index)?saved.index:0),peek=false
const art=ART.map((name,i)=>{
  const el=document.createElement('button');el.type='button';el.dataset.art=String(i);el.setAttribute('aria-label','Turn '+name+' clockwise')
  el.innerHTML='<span aria-hidden="true" class="art-icon" data-art="'+i+'"></span>'+name+' ↻'
  el.addEventListener('click',()=>turn(i));get('artifacts').append(el);return el
})
const board=id=>Array.from({length:25},()=>{const el=document.createElement('i');get(id).append(el);return el})
const desk=board('desk'),stencil=board('stencil')
function text(t){get('status').textContent=t}
function persist(){try{localStorage.setItem(key,JSON.stringify({scores,index:m.index}))}catch{/* Optional device save. */}}
function draw(){
  const now=cast(m.turns),guide=peek&&!m.solved?hint(m):null
  let missing=0,extra=0
  for(let i=0;i<25;i++){
    const out=m.target[i]
    if(out&&!now[i])missing++
    if(!out&&now[i])extra++
    desk[i].dataset.lit=String(Boolean(out));desk[i].dataset.pigment=String(now[i])
    desk[i].dataset.delta=peek&&(Boolean(out)!==Boolean(now[i]))?(out?'missing':'extra'):''
    stencil[i].dataset.pigment=out?'1':'0'
  }
  get('desk').setAttribute('aria-label','Your silhouette: '+missing+' stencil cells missing and '+extra+' extra.')
  get('diff').textContent=m.solved?'Exact fit.':missing+' missing · '+extra+' extra'
  get('level').textContent='EXHIBIT '+(m.index+1)+' / '+COUNT
  get('record').textContent=m.moves+' turns · '+(scores[m.index]?'Best '+scores[m.index]+' turns':'No best yet')+' · Keyboard: 1–3 to turn'
  art.forEach((b,i)=>{b.hidden=i>=m.count;b.disabled=m.solved;b.dataset.suggest=String(guide?.artifact===i)})
  get('undo').disabled=m.solved||!m.history.length
  get('hint').disabled=m.solved;get('hint').setAttribute('aria-pressed',String(peek))
  get('previous').disabled=m.index===0;get('next').hidden=!m.solved
  get('next').textContent=m.index===COUNT-1?'Start over':'Next exhibit'
}
function turn(i){
  if(m.solved||i>=m.count)return
  if(stamp(m,i)){effects.emit('complete',get('desk'));
    scores[m.index]=Math.min(scores[m.index]??Infinity,m.moves);persist()
    text(m.index===COUNT-1?'Museum complete! All 12 exhibits stamped.':'Exhibit stamped! You matched the silhouette.')
    peek=false;draw();get('next').focus({preventScroll:true});return
  }
  effects.emit('select',art[i]);text(peek?'Follow the highlighted artifact until the missing shapes fill in.':ART[i]+' turned. Check the stencil.')
  draw()
}
function enter(i){m=make(i);peek=false;persist();text('Tap a cutout to rotate it.');draw()}
get('undo').addEventListener('click',()=>{if(undo(m)){text('Last turn undone.');draw()}})
get('hint').addEventListener('click',()=>{peek=!peek;text(peek?'Highlighted cutout is one useful turn. Dashed cells are missing.':'Hint hidden.');draw()})
get('restart').addEventListener('click',()=>enter(m.index))
get('next').addEventListener('click',()=>enter((m.index+1)%COUNT))
get('previous').addEventListener('click',()=>enter(m.index-1))
window.addEventListener('keydown',ev=>{
  if(!ev.repeat&&['1','2','3'].includes(ev.key)){ev.preventDefault();turn(Number(ev.key)-1)}
})
draw()
