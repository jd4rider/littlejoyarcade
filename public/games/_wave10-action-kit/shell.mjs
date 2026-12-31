import {attachActionDiorama} from './action-diorama.mjs?v=1.1.0';
import {attachWaterScene} from '../_water-polish/water.mjs?v=1';
import {games,create,tick,act,direction} from './games.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id);
function set(id,value){const e=$(id);let t=String(value);if(e.textContent!==t)e.textContent=t}
function safe(s){return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
export function mount(id){
 const g=games[id];if(!g)throw Error('Unknown game');
 const key='lja:'+id+':v1',effects=createEffects({host:document.querySelector('header')});
 const waterScene=attachWaterScene($('board'),$('cells'),id);
 const diorama=attachActionDiorama($('board'),$('cells'),id,effects);
 const gearDialog=document.querySelector('lja-effects').shadowRoot.querySelector('dialog');
 let best=0;try{best=Math.max(0,Number(localStorage.getItem(key))||0)}catch{}
 let s=create(g,Date.now()),mode='ready',last=0,prev='';
 document.documentElement.style.setProperty('--accent',g.accent);
 document.title=g.name+' • Little Joy Arcade';$('name').textContent=g.name;$('icon').textContent=g.icon;$('helpText').textContent=g.help;$('subtitle').textContent=g.kicker;$('best').textContent=best;
 $('controls').hidden=!!g.direct;$('cells').dataset.direct=g.direct?'yes':'no';
 const directional=g.controls.length>=4&&g.controls.slice(0,4).every((c,i)=>c.label===direction[i]);
 $('controls').innerHTML=g.controls.map((c,i)=>'<button type="button" data-act="'+c.id+'" aria-label="'+safe(c.label)+'">'+safe(c.label)+'<small>'+safe(directional?c.label:String(i+1))+'</small></button>').join('');
 function overlay(){
  $('overlay').hidden=mode==='live';
  $('state').textContent=mode==='ready'?g.name:mode==='paused'?'Paused':s.end==='win'?'Wonderful!':'Nice try!';
  $('statusline').textContent=mode==='ready'?g.kicker:mode==='paused'?'Your round is waiting.':s.note+' • '+s.points+' points';
  $('start').textContent=mode==='ready'?'Play':mode==='paused'?'Resume':'Play again';
  $('pause').textContent=mode==='live'?'Pause':mode==='paused'?'Resume':'Replay';
  $('controls').inert=mode!=='live';$('cells').inert=mode!=='live';
 }
 function reset(){s=create(g,Date.now());prev='';render()}
 function start(){if(mode!=='paused')reset();mode='live';last=0;effects.emit('select',$('board'),{particles:false});overlay();if(!g.direct)$('controls').querySelector('button')?.focus({preventScroll:true});else $('board').focus({preventScroll:true})}
 function pause(){if(mode==='live'){if(g.hold){s.holding=false;s.held=0;holdPointer=null}gesture=null;mode='paused';overlay()}else if(!gearDialog?.open)start()}
 function eventEffects(){const events=s.events.splice(0);const cue=['complete','blocked','match','select'].find(x=>events.includes(x));if(cue)effects.emit(cue,$('board'))}
 function render(){
  const v=g.view(s);set('roundTitle',v.title);set('roundDetail',v.detail);set('note',s.note);
  set('score',s.points);set('progress',s.progress+'/'+s.goal);set('life','♥'.repeat(Math.max(0,s.lives))+'♡'.repeat(g.life-Math.max(0,s.lives)));set('time',Math.ceil(s.left)+'s');
  let m=Number.isFinite(v.meter)?Math.max(0,Math.min(1,v.meter)):null;
  $('meter').hidden=m===null;$('meterFill').style.width=(m===null?0:m*100)+'%';$('meterCaption').textContent=v.caption||'';
  if(diorama){diorama(s);return}
  if(waterScene){waterScene(s);return}
  let board=v.board,serialized=JSON.stringify(board);
  if(serialized!==prev){
   prev=serialized;let w=board.w,h=board.h;
   $('cells').style.setProperty('--cols',w);$('cells').style.setProperty('--rows',h);$('cells').style.setProperty('--ratio',w/h);$('cells').dataset.strip=h===1?'yes':'no';
   if(g.direct&&$('cells').children.length===board.cells.length){
    // Keep touch targets mounted across animation and selection updates. This matters
    // on mobile Safari, where subsequent touch events remain targeted at the original node.
    board.cells.forEach((c,i)=>{let el=$('cells').children[i];el.className='cell '+(c.cl||'');el.setAttribute('aria-label','Square '+(i+1)+': '+c.label);let b=el.querySelector('b'),small=el.querySelector('small');if(b.textContent!==String(c.label))b.textContent=c.label;if(small&&small.textContent!==String(c.sub||''))small.textContent=c.sub||'';el.style.color=c.color||''});
   }else $('cells').innerHTML=board.cells.map((c,i)=>{let tag=g.direct?'button':'div',attrs=g.direct?' type="button" data-cell="'+i+'" aria-label="Square '+(i+1)+': '+safe(c.label)+'"':'';
    return '<'+tag+attrs+' class="cell '+safe(c.cl)+'"'+(c.color?' style="color:'+safe(c.color)+'"':'')+'><b>'+safe(c.label)+'</b>'+((g.direct||c.sub)?'<small>'+safe(c.sub)+'</small>':'')+'</'+tag+'>'}).join('');
  }
 }
 function complete(){mode='over';best=Math.max(best,s.points);$('best').textContent=best;try{localStorage.setItem(key,String(best))}catch{}overlay()}
 function input(a){if(mode!=='live'||gearDialog?.open)return;act(g,s,a);eventEffects();render();if(s.end)complete()}
 // Touch events are authoritative for touch; pointer capture handles mouse/pen.
 let gesture=null,holdPointer=null;
 function idxAt(x,y){let el=document.elementFromPoint(x,y)?.closest('[data-cell]');return el&&$('cells').contains(el)?Number(el.dataset.cell):null}
 function visitGesture(i){if(!gesture||gesture.finished||i===null||gesture.visited.has(i))return;gesture.visited.add(i);let p=s.progress,l=s.lives;input(i);if(s.progress!==p||s.lives!==l)gesture.finished=true}
 function beginAt(id,x,y){if(mode!=='live'||gearDialog?.open||gesture)return;let i=idxAt(x,y);if(i===null)return;let rect=g.direct==='rect',fresh=rect&&s.anchor===null;gesture={id,start:i,rect,fresh,path:g.direct==='path',visited:new Set(),last:[x,y],finished:false};visitGesture(i)}
 function dragAt(id,x,y){if(gesture?.id!==id||gesture.finished)return;if(gesture.path){let [lx,ly]=gesture.last,n=Math.max(1,Math.ceil(Math.hypot(x-lx,y-ly)/10));for(let k=1;k<=n&&!gesture.finished;k++)visitGesture(idxAt(lx+(x-lx)*k/n,ly+(y-ly)*k/n));gesture.last=[x,y];return}if(!gesture.rect||!gesture.fresh||s.anchor===null)return;let i=idxAt(x,y);if(i!==null){s.preview=i;render()}}
 function endAt(id,x,y,cancel=false){if(gesture?.id!==id)return;let q=gesture;if(!cancel&&q.path)dragAt(id,x,y);gesture=null;if(!cancel&&q.rect&&q.fresh&&s.anchor!==null){let i=idxAt(x,y);if(i!==null&&i!==q.start)input(i)}}
 if(g.direct){
  let board=$('board');board.style.touchAction='none';
  board.addEventListener('touchstart',e=>{if(mode!=='live')return;let t=e.changedTouches[0];if(!t)return;e.preventDefault();beginAt('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
  board.addEventListener('touchmove',e=>{if(!gesture)return;e.preventDefault();for(let t of e.changedTouches)dragAt('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
  for(let type of ['touchend','touchcancel'])board.addEventListener(type,e=>{if(!gesture)return;e.preventDefault();for(let t of e.changedTouches)endAt('t'+t.identifier,t.clientX,t.clientY,type==='touchcancel')},{passive:false});
  board.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||mode!=='live')return;e.preventDefault();beginAt(e.pointerId,e.clientX,e.clientY);if(gesture)try{board.setPointerCapture(e.pointerId)}catch{}});
  board.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')dragAt(e.pointerId,e.clientX,e.clientY)});
  for(let type of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(e.pointerType!=='touch')endAt(e.pointerId,e.clientX,e.clientY,type!=='pointerup')});
  $('cells').addEventListener('click',e=>{if(e.detail===0){const b=e.target.closest('[data-cell]');if(b)input(Number(b.dataset.cell))}});
 }
 function beginHold(id){if(mode!=='live'||gearDialog?.open||holdPointer!==null)return;holdPointer=id;input(0)}
 function stopHold(id,cancel=false){if(holdPointer!==id)return;holdPointer=null;if(cancel){s.holding=false;s.held=0;render()}else input(1)}
 if(g.hold){let b=$('controls').querySelector('[data-act="0"]');b.style.touchAction='none';
  b.addEventListener('touchstart',e=>{let t=e.changedTouches[0];if(!t)return;e.preventDefault();beginHold('t'+t.identifier)},{passive:false});
  for(let type of ['touchend','touchcancel'])b.addEventListener(type,e=>{e.preventDefault();for(let t of e.changedTouches)stopHold('t'+t.identifier,type==='touchcancel')},{passive:false});
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;e.preventDefault();beginHold(e.pointerId);try{b.setPointerCapture(e.pointerId)}catch{}});
  for(let type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>{if(e.pointerType!=='touch')stopHold(e.pointerId,type!=='pointerup')});
 }
 $('controls').addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;let a=Number(b.dataset.act);if(g.hold&&a===0&&e.detail!==0)return;input(a)});
 $('start').addEventListener('click',start);$('pause').addEventListener('click',pause);
 $('help').addEventListener('click',()=>{if(mode==='live'){mode='paused';overlay()}$('rules').showModal()});
 $('rules').querySelector('button').addEventListener('click',()=>$('rules').close());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live'){mode='paused';overlay()}});
 window.addEventListener('keydown',e=>{
  if(e.composedPath().some(n=>n?.dataset?.ljaEffects==='controls')||gearDialog?.open||$('rules').open)return;
  if(e.key==='Escape'){e.preventDefault();pause();return}
  if(g.hold&&e.key===' '&&mode==='live'){e.preventDefault();if(!e.repeat)beginHold('keyboard');return}
  if((e.key===' '||e.key==='Enter')&&e.target?.tagName==='BUTTON')return;
  if(mode!=='live'){if(e.key==='Enter'||e.key===' '){e.preventDefault();start()}return}
  const i=directional?['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key):-1;
  const num=/^[1-9]$/.test(e.key)?Number(e.key)-1:-1;
  if(i>=0||num>=0||g.controls.length===1&&e.key===' '){e.preventDefault();input(i>=0?i:num>=0?num:0)}
 });
 window.addEventListener('keyup',e=>{if(g.hold&&e.key===' '&&holdPointer==='keyboard'){e.preventDefault();stopHold('keyboard')}});
 function frame(now){let dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(mode==='live'&&gearDialog?.open){mode='paused';overlay()}if(mode==='live'){tick(g,s,dt);eventEffects();render();if(s.end)complete()}requestAnimationFrame(frame)}
 render();overlay();requestAnimationFrame(frame);
}
