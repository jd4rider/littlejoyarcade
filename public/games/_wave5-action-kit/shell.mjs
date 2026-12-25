import {games,create,tick,act,direction} from './games.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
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
 $('controls').hidden=!!g.direct;$('cells').dataset.direct=g.direct?'yes':'no';
 const directional=g.controls.length===4&&g.controls.every((c,i)=>c.label===direction[i]);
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
   $('cells').innerHTML=board.cells.map((c,i)=>{let tag=g.direct?'button':'div',attrs=g.direct?' type="button" data-cell="'+i+'" aria-label="Square '+(i+1)+': '+safe(c.label)+'"':'';
    return '<'+tag+attrs+' class="cell '+safe(c.cl)+'"'+(c.color?' style="color:'+safe(c.color)+'"':'')+'><b>'+safe(c.label)+'</b>'+(c.sub?'<small>'+safe(c.sub)+'</small>':'')+'</'+tag+'>'}).join('');
  }
 }
 function complete(){mode='over';best=Math.max(best,s.points);$('best').textContent=best;try{localStorage.setItem(key,String(best))}catch{}overlay()}
 function input(a){if(mode!=='live'||gearDialog?.open)return;act(g,s,a);eventEffects();render();if(s.end)complete()}
 // True touch path input with pointer capture on the stable playfield, so re-rendering cells cannot cancel a swipe.
 let pointer=null,visited=new Set(),lastPoint=null;
 function cellAt(x,y){const cell=document.elementFromPoint(x,y)?.closest('[data-cell]');if(cell&&$('cells').contains(cell)){const idx=Number(cell.dataset.cell);if(!visited.has(idx)){visited.add(idx);input(idx)}}}
 if(g.direct){
  $('board').style.touchAction='none';
  $('board').addEventListener('pointerdown',e=>{if(mode!=='live'||gearDialog?.open||!e.target.closest('[data-cell]')||pointer!==null)return;e.preventDefault();pointer=e.pointerId;visited.clear();lastPoint=[e.clientX,e.clientY];try{$('board').setPointerCapture(pointer)}catch{}cellAt(...lastPoint)});
  $('board').addEventListener('pointermove',e=>{if(pointer!==e.pointerId||id!=='citrus-sweep')return;e.preventDefault();const [x,y]=lastPoint||[e.clientX,e.clientY],dx=e.clientX-x,dy=e.clientY-y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/12));for(let i=1;i<=n;i++)cellAt(x+dx*i/n,y+dy*i/n);lastPoint=[e.clientX,e.clientY]});
  const finish=e=>{if(pointer===e.pointerId){pointer=null;lastPoint=null;visited.clear()}};
  $('board').addEventListener('pointerup',finish);$('board').addEventListener('pointercancel',finish);$('board').addEventListener('lostpointercapture',finish);
  $('cells').addEventListener('click',e=>{if(e.detail===0){const cell=e.target.closest('[data-cell]');if(cell)input(Number(cell.dataset.cell))}});
 }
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
