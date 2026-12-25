import {games,create,tick,act,direction} from './games.mjs';
import {createEffects} from '../_effects/effects.mjs';
const $=id=>document.getElementById(id);
function set(id,value){const e=$(id);let t=String(value);if(e.textContent!==t)e.textContent=t}
function safe(s){return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
export function mount(id){
 const g=games[id];if(!g)throw Error('Unknown game');
 const key='lja:'+id+':v1',effects=createEffects({host:document.querySelector('header')});
 const gearDialog=document.querySelector('lja-effects').shadowRoot.querySelector('dialog');
 let best=0;try{best=Math.max(0,Number(localStorage.getItem(key))||0)}catch{}
 let s=create(g,Date.now()),mode='ready',last=0,prev='';
 document.documentElement.style.setProperty('--accent',g.accent);
 document.title=g.name+' • Little Joy Arcade';$('name').textContent=g.name;$('icon').textContent=g.icon;$('helpText').textContent=g.help;$('subtitle').textContent=g.kicker;$('best').textContent=best;
 const directional=g.controls.length===4&&g.controls.every((c,i)=>c.label===direction[i]);
 $('controls').innerHTML=g.controls.map((c,i)=>'<button type="button" data-act="'+c.id+'" aria-label="'+safe(c.label)+'">'+safe(c.label)+'<small>'+safe(directional?c.label:String(i+1))+'</small></button>').join('');
 function overlay(){
  $('overlay').hidden=mode==='live';
  $('state').textContent=mode==='ready'?g.name:mode==='paused'?'Paused':s.end==='win'?'Wonderful!':'Nice try!';
  $('statusline').textContent=mode==='ready'?g.kicker:mode==='paused'?'Your round is waiting.':s.note+' • '+s.points+' points';
  $('start').textContent=mode==='ready'?'Play':mode==='paused'?'Resume':'Play again';
  $('pause').textContent=mode==='live'?'Pause':mode==='paused'?'Resume':'Replay';
  $('controls').inert=mode!=='live';
 }
 function reset(){s=create(g,Date.now());prev='';render()}
 function start(){if(mode!=='paused')reset();mode='live';last=0;effects.emit('select',$('board'),{particles:false});overlay();$('controls').querySelector('button')?.focus({preventScroll:true})}
 function pause(){if(mode==='live'){mode='paused';overlay()}else if(!gearDialog?.open)start()}
 function eventEffects(){const events=s.events.splice(0);const cue=['complete','blocked','match','select'].find(x=>events.includes(x));if(cue)effects.emit(cue,$('board'))}
 function render(){
  const v=g.view(s);set('roundTitle',v.title);set('roundDetail',v.detail);set('note',s.note);
  set('score',s.points);set('progress',s.progress+'/'+s.goal);set('life','♥'.repeat(Math.max(0,s.lives))+'♡'.repeat(g.life-Math.max(0,s.lives)));set('time',Math.ceil(s.left)+'s');
  let m=Number.isFinite(v.meter)?Math.max(0,Math.min(1,v.meter)):null;
  $('meter').hidden=m===null;$('meterFill').style.width=(m===null?0:m*100)+'%';$('meterCaption').textContent=v.caption||'';
  let board=v.board,serialized=JSON.stringify(board);
  if(serialized!==prev){
   prev=serialized;let w=board.w,h=board.h;
   $('cells').style.setProperty('--cols',w);$('cells').style.setProperty('--rows',h);$('cells').style.setProperty('--ratio',w/h);$('cells').dataset.strip=h===1?'yes':'no';
   $('cells').innerHTML=board.cells.map(c=>'<div class="cell '+safe(c.cl)+'"'+(c.color?' style="color:'+safe(c.color)+'"':'')+'><b>'+safe(c.label)+'</b>'+(c.sub?'<small>'+safe(c.sub)+'</small>':'')+'</div>').join('');
  }
 }
 function complete(){mode='over';best=Math.max(best,s.points);$('best').textContent=best;try{localStorage.setItem(key,String(best))}catch{}overlay()}
 function input(a){if(mode!=='live'||gearDialog?.open)return;act(g,s,a);eventEffects();render();if(s.end)complete()}
 $('controls').addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b)input(Number(b.dataset.act))});
 $('start').addEventListener('click',start);$('pause').addEventListener('click',pause);
 $('help').addEventListener('click',()=>{if(mode==='live'){mode='paused';overlay()}$('rules').showModal()});
 $('rules').querySelector('button').addEventListener('click',()=>$('rules').close());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live'){mode='paused';overlay()}});
 window.addEventListener('keydown',e=>{
  if(e.composedPath().some(n=>n?.dataset?.ljaEffects==='controls')||gearDialog?.open||$('rules').open)return;
  if(e.key==='Escape'){e.preventDefault();pause();return}
  if((e.key===' '||e.key==='Enter')&&e.target?.tagName==='BUTTON')return;
  if(mode!=='live'){if(e.key==='Enter'||e.key===' '){e.preventDefault();start()}return}
  const i=directional?['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key):-1;
  const num=/^[1-9]$/.test(e.key)?Number(e.key)-1:-1;
  if(i>=0||num>=0||g.controls.length===1&&e.key===' '){e.preventDefault();input(i>=0?i:num>=0?num:0)}
 });
 function frame(now){let dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(mode==='live'&&gearDialog?.open){mode='paused';overlay()}if(mode==='live'){tick(g,s,dt);eventEffects();render();if(s.end)complete()}requestAnimationFrame(frame)}
 render();overlay();requestAnimationFrame(frame);
}
