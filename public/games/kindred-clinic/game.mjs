import {SAVE,COUNT,ROOM_NAMES,newShift,restore,bagCapacity,complete,step,record,dailyIndex} from './engine.mjs';
import {camera,draw,guide} from './art.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),cv=$('room'),ctx=cv.getContext('2d'),fx=createEffects({host:document.querySelector('header')});
let saved={index:0,rounds:{},records:{}};try{const x=JSON.parse(localStorage.getItem(SAVE));if(x&&typeof x==='object')saved={index:Number.isInteger(x.index)&&x.index>=0&&x.index<COUNT?x.index:0,rounds:x.rounds&&typeof x.rounds==='object'&&!Array.isArray(x.rounds)?x.rounds:{},records:x.records&&typeof x.records==='object'&&!Array.isArray(x.records)?x.records:{}}}catch{}
let state,keys=new Set(),tracking=null,velocity={x:0,y:0},last=0,lastSave=0,toastUntil=0,moving=false;
const touchOptions={capture:true,passive:false};
function persist(){saved.index=state.index;saved.rounds[state.index]=state;try{localStorage.setItem(SAVE,JSON.stringify(saved))}catch{}}
function modalOpen(){return !!document.querySelector('dialog[open]')||!!document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open}
function stop(){tracking=null;velocity={x:0,y:0};keys.clear();$('joystick').hidden=true}
function notify(message){$('toast').textContent=message;toastUntil=performance.now()+1900}
function render(){const won=complete(state),hint=guide(state);$('shift-name').textContent=ROOM_NAMES[state.index%ROOM_NAMES.length];$('shift').textContent='Shift '+(state.index+1)+' / '+COUNT;$('coins').textContent=state.coins;$('bag').textContent=state.bag+'/'+bagCapacity(state);$('cared').textContent=state.treated+'/'+state.patients.length;$('guide-title').textContent=hint.title;$('guide-text').textContent=hint.subtitle;const p=document.querySelector('.progress');p.setAttribute('aria-valuemax',state.patients.length);p.setAttribute('aria-valuenow',state.treated);p.firstElementChild.style.width=(100*state.treated/state.patients.length)+'%';$('victory').hidden=!won;$('next').hidden=state.index===COUNT-1;
 if(won){const prev=saved.records[state.index],r=record(state);if(!prev||r.seconds<prev.seconds)saved.records[state.index]=r;stop();persist()}}
function load(index,reset=false){stop();state=restore(index,reset?null:saved.rounds[index]);persist();render();notify('Drag anywhere to guide your doctor.')}
function begin(id,x,y,kind){if(tracking||modalOpen()||complete(state))return;tracking={id,x,y,kind};const r=cv.getBoundingClientRect();$('joystick').style.left=(x-r.left)+'px';$('joystick').style.top=(y-r.top)+'px';$('joystick').style.setProperty('--dx','0px');$('joystick').style.setProperty('--dy','0px');$('joystick').hidden=false;velocity={x:0,y:0}}
function steer(x,y){if(!tracking)return;const dx=x-tracking.x,dy=y-tracking.y,d=Math.hypot(dx,dy),power=Math.min(1,Math.max(0,(d-3)/24)),cam=camera(cv.clientWidth,cv.clientHeight),rx=dx/cam.sx,ry=dy/cam.sy,mag=Math.hypot(rx,ry)||1;velocity={x:power*rx/mag,y:power*ry/mag};const f=d?Math.min(1,24/d):0;$('joystick').style.setProperty('--dx',dx*f+'px');$('joystick').style.setProperty('--dy',dy*f+'px')}
function finish(){tracking=null;velocity={x:0,y:0};$('joystick').hidden=true;persist()}
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;e.preventDefault();begin(e.pointerId,e.clientX,e.clientY,'pointer');if(tracking)try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{if(tracking?.kind==='pointer'&&e.pointerId===tracking.id){e.preventDefault();steer(e.clientX,e.clientY)}});
function pointerFinish(e){if(tracking?.kind==='pointer'&&e.pointerId===tracking.id){finish();try{cv.releasePointerCapture(e.pointerId)}catch{}}}
cv.addEventListener('pointerup',pointerFinish);cv.addEventListener('pointercancel',pointerFinish);cv.addEventListener('lostpointercapture',pointerFinish);
cv.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();const t=e.changedTouches[0];if(t)begin(t.identifier,t.clientX,t.clientY,'touch')},touchOptions);
document.addEventListener('touchmove',e=>{if(tracking?.kind!=='touch')return;if(e.cancelable)e.preventDefault();const t=[...e.touches].find(t=>t.identifier===tracking.id);if(t)steer(t.clientX,t.clientY)},touchOptions);
function touchFinish(e){if(tracking?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===tracking.id)){if(e.cancelable)e.preventDefault();finish()}}
document.addEventListener('touchend',touchFinish,touchOptions);document.addEventListener('touchcancel',touchFinish,touchOptions);
const aliases={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
window.addEventListener('keydown',e=>{if(aliases[e.key]&&!modalOpen()&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();keys.add(aliases[e.key])}});window.addEventListener('keyup',e=>{if(aliases[e.key])keys.delete(aliases[e.key])});
window.addEventListener('blur',()=>{stop();persist()});window.addEventListener('pagehide',()=>{stop();persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();persist()}});
function play(t){let dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;if(!document.hidden&&!modalOpen()&&!complete(state)){
 const x=velocity.x+Number(keys.has('right'))-Number(keys.has('left')),y=velocity.y+Number(keys.has('down'))-Number(keys.has('up'));moving=Math.hypot(x,y)>.05;
 const ev=step(state,x,y,dt);for(const e of ev){if(e.kind!=='pick')notify(e.text);if(e.kind==='win')fx.emit('complete',cv);else if(e.kind==='coin'||e.kind==='heal'||e.kind==='upgrade')fx.emit('match',cv);else if(e.kind==='pick'||e.kind==='treat'||e.kind==='admit')fx.emit('select',cv,{particles:false});else if(e.kind==='need')fx.emit('blocked',cv,{particles:false})}
 if(ev.length){persist();render()}else if(t-lastSave>250){lastSave=t;persist()}
 }else if(modalOpen()||document.hidden){moving=false;if(tracking||keys.size)stop()}
 if(toastUntil&&t>=toastUntil){toastUntil=0;$('toast').textContent=complete(state)?'Everyone is cared for!':'Drag to move · walk onto stations'}
 draw(ctx,cv,state,t,moving);requestAnimationFrame(play)}
function show(id){stop();persist();$(id).showModal()}
$('help').onclick=()=>show('help-dialog');$('pause').onclick=()=>show('pause-dialog');
$('choose').onclick=()=>{$('number').value=state.index+1;$('summary').textContent=Object.keys(saved.records).filter(k=>Number(k)>=0&&Number(k)<COUNT).length+' of '+COUNT+' shifts complete.';show('choose-dialog')};
$('go').onsubmit=e=>{e.preventDefault();const i=Number($('number').value)-1;if(Number.isInteger(i)&&i>=0&&i<COUNT){$('choose-dialog').close();load(i)}};
$('daily').onclick=()=>{$('choose-dialog').close();load(dailyIndex(new Date()))};$('surprise').onclick=()=>{$('choose-dialog').close();load(Math.floor(Math.random()*COUNT))};$('replay').onclick=()=>load(state.index,true);$('next').onclick=()=>load(Math.min(COUNT-1,state.index+1))
load(saved.index);requestAnimationFrame(play)
