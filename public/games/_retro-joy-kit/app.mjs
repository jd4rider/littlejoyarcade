import {games,create,act,tick,W,H} from './model.mjs?v=1';
import {drawScene} from './scene-art.mjs?v=1.1.0';
import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function mount(id,renderer=drawScene){
 const game=games[id];if(!game)throw Error('Unknown arcade game');
 const key='lja:'+id+':v1',canvas=$('board'),ctx=canvas.getContext('2d'),fx=createEffects({host:document.querySelector('header')});
 ctx.scale(2,2);
 const gear=document.querySelector('lja-effects')?.shadowRoot.querySelector('dialog');
 let saved={stage:1,best:0,completed:0};try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&typeof raw==='object'){saved.stage=clamp(Math.floor(Number(raw.stage)||1),1,10000);saved.best=Math.max(0,Math.floor(Number(raw.best)||0));saved.completed=Math.max(0,Math.floor(Number(raw.completed)||0))}}catch{}
 let stage=saved.stage,state=create(game,stage),mode='ready',gesture=null,pointerPreview=null,keyboard=null,keyStart=null,last=0,lastInfo='',artTime=0;
 document.title=game.name+' • Little Joy Arcade';document.documentElement.style.setProperty('--accent',game.accent);document.documentElement.style.setProperty('--theme',game.theme);
 $('name').textContent=game.name;$('icon').textContent=game.icon;$('intro').hidden=true;$('rulesText').textContent=game.help;
 canvas.setAttribute('aria-label',game.help);
 const save=()=>{saved.stage=stage;try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
 const stageValue=()=>clamp(Math.floor(Number($('stage').value)||1),1,10000);
 function release(){gesture=null;pointerPreview=null;keyStart=null}
 function refreshMode(){
  $('overlay').hidden=mode==='live';$('headline').textContent=mode==='ready'?game.name:mode==='paused'?'Paused':state.end==='win'?'Stage cleared!':'Nice try!';
  $('summary').textContent=mode==='ready'?game.help:mode==='paused'?'Your game is waiting.':state.progress+'/'+state.goal+' · '+state.score+' points';
  $('start').textContent=mode==='ready'?'Play':mode==='paused'?'Resume':state.end==='win'&&stage<10000?'Next stage':'Retry';
  $('pause').textContent=mode==='live'?'Pause':mode==='paused'?'Resume':'Play';$('stage').value=stage;$('stageLabel').textContent='/ 10,000';
 }
 function setStage(n){stage=clamp(Math.floor(Number(n)||1),1,10000);state=create(game,stage);mode='ready';release();keyboard=null;save();refreshMode();render()}
 function start(){if(gear?.open||$('rules').open)return;if(mode==='over'){if(state.end==='win'&&stage<10000)stage++;state=create(game,stage);save()}if(mode==='ready')state=create(game,stage);mode='live';last=0;release();refreshMode();canvas.focus({preventScroll:true})}
 function pause(){if(mode==='live'){mode='paused';release();refreshMode()}else start()}
 function finish(){mode='over';release();saved.best=Math.max(saved.best,state.score);if(state.end==='win')saved.completed=Math.max(saved.completed,stage);save();refreshMode()}
 function emit(){let events=state.events.splice(0);for(let cue of ['complete','blocked','match','select'])if(events.includes(cue)){fx.emit(cue,canvas);break}}
 function input(a){if(mode!=='live'||gear?.open||$('rules').open)return;act(game,state,a);emit();if(state.end)finish()}
 function point(x,y){let r=canvas.getBoundingClientRect();return {x:clamp((x-r.left)*W/r.width,0,W),y:clamp((y-r.top)*H/r.height,0,H)}}
 function begin(i,x,y){if(mode!=='live'||gesture||gear?.open)return;let p=point(x,y);gesture={id:i,from:p,to:p};keyboard=null;if(game.control==='steer')input({type:'aim',...p});else if(['swipe','swipeTap'].includes(game.control))pointerPreview=gesture}
 function move(i,x,y){if(gesture?.id!==i)return;gesture.to=point(x,y);if(game.control==='steer')input({type:'aim',...gesture.to});else if(['swipe','swipeTap'].includes(game.control))pointerPreview=gesture}
 function end(i,x,y,cancel){if(gesture?.id!==i)return;let g=gesture;gesture=null;pointerPreview=null;if(cancel)return;let p=point(x,y),d=Math.hypot(p.x-g.from.x,p.y-g.from.y);if(game.control==='steer'){input({type:'aim',...p})}else if(d>8&&(game.control==='swipe'||game.control==='swipeTap')){input({type:'drag',...g.from,ex:p.x,ey:p.y})}else if(game.control!=='swipe'){input({type:'tap',...p})}}
 canvas.addEventListener('touchstart',e=>{if(mode!=='live')return;e.preventDefault();let t=e.changedTouches[0];if(t)begin('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
 canvas.addEventListener('touchmove',e=>{if(!gesture)return;e.preventDefault();for(let t of e.changedTouches)move('t'+t.identifier,t.clientX,t.clientY)},{passive:false});
 for(let ev of ['touchend','touchcancel'])canvas.addEventListener(ev,e=>{if(!gesture)return;e.preventDefault();for(let t of e.changedTouches)end('t'+t.identifier,t.clientX,t.clientY,ev==='touchcancel')},{passive:false});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||mode!=='live')return;e.preventDefault();begin(e.pointerId,e.clientX,e.clientY);if(gesture)try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')move(e.pointerId,e.clientX,e.clientY)});
 for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerType!=='touch')end(e.pointerId,e.clientX,e.clientY,ev!=='pointerup')});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')pause()});window.addEventListener('blur',()=>{if(mode==='live')pause()});window.addEventListener('pagehide',release);
 $('start').onclick=start;$('pause').onclick=pause;$('retry').onclick=()=>{state=create(game,stage);mode='ready';release();refreshMode()};
 $('prev').onclick=()=>setStage(stage-1);$('next').onclick=()=>setStage(stage+1);$('stage').onchange=()=>setStage(stageValue());$('daily').onclick=()=>setStage(1+Math.floor(Date.now()/86400000)%10000);
 $('help').onclick=()=>{if(mode==='live')pause();$('rules').showModal()};$('close').onclick=()=> $('rules').close();
 window.addEventListener('keydown',e=>{
  if(e.composedPath().some(n=>n?.dataset?.ljaEffects==='controls')||gear?.open||$('rules').open||e.target?.tagName==='INPUT')return;
  if(e.key==='Escape'){e.preventDefault();pause();return}
  if(e.key===' '&&e.target?.tagName==='BUTTON')return;
  if(mode!=='live'){if((e.key===' '||e.key==='Enter')&&e.target?.tagName!=='BUTTON'){e.preventDefault();start()}return}
  let d={'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]}[e.key];
  if(d){e.preventDefault();keyboard??={x:W/2,y:H/2};keyboard={x:clamp(keyboard.x+d[0]*18,0,W),y:clamp(keyboard.y+d[1]*18,0,H)};if(game.control==='steer')input({type:'aim',...keyboard});return}
  if(e.key===' '||e.key==='Enter'){e.preventDefault();keyboard??={x:W/2,y:H/2};if(game.control==='swipe'||(game.control==='swipeTap'&&e.key==='Enter')){if(keyStart===null)keyStart={...keyboard};else{input({type:'drag',...keyStart,ex:keyboard.x,ey:keyboard.y});keyStart=null}}else input({type:'tap',...keyboard})}
 });
 function render(){
  renderer(game,ctx,state,artTime,fx.particlesEnabled());
  let p=pointerPreview||keyStart&&keyboard&&{from:keyStart,to:keyboard};
  if(p){ctx.save();ctx.setLineDash([6,5]);ctx.strokeStyle='#fff6cc';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p.from.x,p.from.y);ctx.lineTo(p.to.x,p.to.y);ctx.stroke();ctx.restore()}
  if(keyboard){ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#fffac9';ctx.beginPath();ctx.arc(keyboard.x,keyboard.y,8,0,Math.PI*2);ctx.stroke();ctx.restore()}
  let sig=[state.score,state.progress,state.lives,saved.best,state.note].join('|');if(sig!==lastInfo){lastInfo=sig;$('score').textContent=state.score;$('progress').textContent=state.progress+'/'+state.goal;$('hearts').textContent='♥'.repeat(state.lives)+'♡'.repeat(4-state.lives);$('best').textContent=Math.max(saved.best,state.score);$('note').textContent=state.note}
 }
 function frame(now){let dt=last?Math.min(.1,(now-last)/1000):0;last=now;if(mode==='live'&&gear?.open)pause();if(mode==='live'){artTime+=dt;tick(game,state,dt);emit();if(state.end)finish();render()}requestAnimationFrame(frame)}
 refreshMode();render();requestAnimationFrame(frame);
}
