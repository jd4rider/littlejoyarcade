import {fresh,restore,stats,cost,upgrade,courseFor,launch,step,result,clamp,SAVE_KEY,COURSE_COUNT,TYPES,ROCK_TIERS,SLING_TIERS,tierIndex,dragLane,pullFromDrag,CAP} from './engine.mjs?v=4';
import {createEffects} from '../_effects/effects.mjs?v=2';
import {makeFallback} from './fallback.mjs?v=3';
const $=id=>document.getElementById(id),root=$('game'),field=$('field'),tray=$('upgrade-tray');
let state;try{state=restore(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{state=fresh()}
let course=courseFor(state.course),scene=null,render3d=null,phase='ready',run=null,activePointer=null,steer=0,aim=0,pull=0,last=0,acc=0,springTime=0,prevCourse=0,evolutionTimer=0,keyboardPull=false;
const keys=new Set();
const fx=createEffects({host:$('gear')});
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch{}};
function syncTray(){const hidden=phase!=='ready'||root.dataset.pulling==='true';tray.inert=hidden;tray.setAttribute('aria-hidden',String(hidden))}
function setPulling(on){root.dataset.pulling=String(!!on);syncTray()}
function phaseTo(p){phase=p;root.dataset.phase=p;syncTray()}
function fmt(n){return n.toLocaleString('en-US')}
function cards(){
 const a=stats(state);
 field.dataset.theme=course.theme.id;field.dataset.rockTier=String(a.rockTier);field.dataset.slingshotTier=String(a.slingTier);
 for(const u of document.querySelectorAll('[data-kind]')){
  const k=u.dataset.kind,n=state[k],price=cost(state,k);
  u.disabled=phase!=='ready'||state.coins<price||!Number.isFinite(price);
  u.querySelector('.lvl').textContent='Level '+(n+1);
  u.querySelector('.value').textContent=k==='power'?a.launch.toFixed(1)+' m/s':k==='size'?a.radius.toFixed(2)+' m':a.income.toFixed(1)+'×';
  u.querySelector('.cost').textContent=Number.isFinite(price)?'◈ '+fmt(price):'MAX';
  const tier=k==='power'?SLING_TIERS[tierIndex(n)]:k==='size'?ROCK_TIERS[tierIndex(n)]:{name:'Coin boost',color:'#e1ae48'};
  u.dataset.tier=String(tierIndex(n));u.style.setProperty('--tier-color',tier.color);
  u.querySelector('.tier').textContent=tier.name;
  u.querySelector('.tier').title=tier.name+(n>=CAP?' · Final form':' · '+(5-n%5)+' upgrades to evolve');
  u.querySelector('.pips').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(n>=CAP||i<n%5?'on':'')+'"></i>').join('');
  u.setAttribute('aria-label',(k==='power'?'Slingshot':k==='size'?'Rock':'Income')+' level '+(n+1)+', '+(Number.isFinite(price)?price+' coins':'max level'))
 }
 $('wallet').textContent=fmt(state.coins);
 $('course').textContent=course.theme.name+' · Route '+course.id.toLocaleString('en-US');
 $('record').textContent='Best: '+fmt(state.best)+' m · '+fmt(state.totalRuns)+' runs';
}
function hud(){
 const r=run,a=stats(state),distance=r?Math.floor(r.d):0,speed=r&&!r.done?Math.round(Math.hypot(r.vd,r.vx)*3.6):0,n=r?r.smashes:0,rad=r?r.radius:a.radius,base=r?r.baseRadius:a.radius;
 $('distance').textContent=fmt(distance)+' m';
 $('speed').innerHTML=speed+' <i>km/h</i>';
 $('smashes').textContent=fmt(n);
 $('progress').textContent=Math.min(100,Math.floor(distance/course.length*100))+'%';
 $('progressfill').style.height=clamp(distance/course.length*100,0,100)+'%';
 $('radius').textContent=rad.toFixed(2)+' m';
 $('growfill').style.width=clamp((rad/base-1)/.8*100,0,100)+'%';
 field.dataset.distance=String(distance);field.dataset.radius=rad.toFixed(3);
 const lane=r?.x||0,desired=steer&&typeof steer==='object'?steer.target:lane;
 field.dataset.lane=lane.toFixed(3);field.dataset.steerTarget=Number(desired).toFixed(3);
 $('lane-marker').style.left=clamp((lane+20)/40*100,0,100)+'%';
 $('lane-target').style.left=clamp((desired+20)/40*100,0,100)+'%';
 root.dataset.steering=activePointer&&phase==='roll'?'true':'false';
}
function preview(){scene?.preview(pull,aim,state);$('powerfill').style.width=(pull*100)+'%';$('aimhint').textContent=pull>.02?Math.round(pull*100)+'% power · '+(Math.abs(aim)<.035?'Straight':aim<0?'Aim left':'Aim right'):(matchMedia('(pointer:fine)').matches?'Drag down or hold and release Space.':'Drag the rock down, then let go.')}
function rebuild(){
 if(scene&&prevCourse===course.id){scene.reset(state);return}
 if(scene){const old=$('world'),next=old.cloneNode(false);scene.dispose();old.replaceWith(next);scene=null}
 let canvas=$('world');
 try{if(!render3d)throw Error('WebGL unavailable');scene=render3d(canvas,course,state);field.dataset.renderer='webgl'}
 catch(error){console.warn('Boulder Stampede renderer fallback:',error?.message||error);const c=canvas.cloneNode(false);canvas.replaceWith(c);scene=makeFallback(c,course,state);field.dataset.renderer='fallback'}
 prevCourse=course.id;
}
function ready(){
 course=courseFor(state.course);field.dataset.lastSmash='';run=null;pull=0;aim=0;steer=0;activePointer=null;keyboardPull=false;keys.clear();setPulling(false);phaseTo('ready');$('result').hidden=true;rebuild();preview();cards();hud()
}
function go(power=1,angle=aim){
 if(phase!=='ready'||!scene)return;
 const p=clamp(power,.15,1);run=launch(state,course,p,angle);run.baseRadius=stats(state).radius;springTime=0;acc=0;steer=0;activePointer=null;keyboardPull=false;keys.clear();pull=p;aim=angle;phaseTo('roll');setPulling(false);$('world').focus({preventScroll:true});cards();hud();fx.emit('select',$('world'),{particles:false});$('notice').textContent='Boulder launched'
}
function flash(text){const p=$('pop');p.classList.remove('flash');p.textContent=text;void p.offsetWidth;p.classList.add('flash')}
function finish(){
 if(phase!=='roll'||!run?.done)return;
 const out=result(state,course,run);state=out.state;save();phaseTo('result');resetPointer();cards();hud();scene?.payout(fx.particlesEnabled());fx.emit('complete',$('result'),{particles:fx.particlesEnabled()});$('result-head').textContent=out.finished?(course.id===COURSE_COUNT?'ALL ROUTES CLEARED!':'FINISH LINE!'):'NICE ROLL!';
 $('payout').textContent='+'+fmt(out.coins);$('summary').textContent=fmt(out.distance)+' m · '+out.smashes+' smashed · Rock reached '+run.radius.toFixed(2)+' m';$('again').textContent=out.finished&&course.id<COURSE_COUNT?'NEXT ROUTE ↗':'ROLL AGAIN ↻';$('result').hidden=false;$('notice').textContent='Run complete. '+out.coins+' toy coins earned.';
}
function tick(t){
 const dt=last?Math.min(.09,(t-last)/1000):0;last=t;
 scene?.setParticles?.(fx.particlesEnabled());
 if(phase==='ready'&&keyboardPull&&!activePointer&&!document.hidden&&pull<1){const next=clamp(pull+dt*1.15,0,1);if(next-pull>0){pull=next;preview()}}
 if(phase==='roll'&&run&&!document.hidden){
  if(springTime<.16){springTime+=dt;scene?.preview(pull*Math.max(0,1-springTime/.16),aim,state)}
  else{
   acc+=dt;let events=[];while(acc>=1/60&&!run.done){step(state,course,run,1/60,steer);events.push(...run.events);acc-=1/60}
   for(const ev of events){if(ev.kind==='smash'){field.dataset.lastSmash=ev.prop.type;scene?.smash(ev.prop,fx.particlesEnabled());flash('+'+TYPES[ev.prop.type].coins+' ◈  ·  GROW!');fx.emit('match',$('world'),{particles:false})}else{scene?.bump();fx.emit('blocked',$('world'),{particles:false})}}
   scene?.rolling(run);hud();if(run.done)finish()
  }
 }
 requestAnimationFrame(tick)
}
function pointerDown(e){
 if(e.target.id!=='world'||phase==='result')return;e.preventDefault();if(activePointer!==null)return;
 activePointer={id:e.pointerId,x:e.clientX,y:e.clientY,lane:run?.x||0};try{field.setPointerCapture(e.pointerId)}catch{}
 if(phase==='ready'){keyboardPull=false;keys.clear();pull=0;aim=0;setPulling(true);$('world').focus({preventScroll:true});preview()}else if(phase==='roll'){keys.clear();steer={target:activePointer.lane};hud()}
}
function pointerMove(e){
 if(activePointer?.id!==e.pointerId)return;e.preventDefault();let dx=e.clientX-activePointer.x,dy=e.clientY-activePointer.y;
 if(phase==='ready'){pull=pullFromDrag(dy,field.clientHeight);aim=clamp(-dx/Math.max(100,field.clientWidth*.55),-.39,.39);preview()}
 else if(phase==='roll'){steer={target:dragLane(activePointer.lane,dx,field.clientWidth)};hud()}
}
function pointerUp(e,cancel=false){if(activePointer?.id!==e.pointerId)return;const was=activePointer;activePointer=null;steer=phase==='roll'&&run?{target:run.x}:0;try{field.releasePointerCapture(e.pointerId)}catch{}
 if(phase==='ready'){if(!cancel&&pull>=.10&&e.clientY-was.y>7)go(Math.max(.15,pull),aim);else{pull=0;aim=0;setPulling(false);preview()}}
}
field.addEventListener('pointerdown',pointerDown);field.addEventListener('pointermove',pointerMove);field.addEventListener('pointerup',e=>pointerUp(e));field.addEventListener('pointercancel',e=>pointerUp(e,true));field.addEventListener('lostpointercapture',e=>pointerUp(e,true));
function resetPointer(){const active=activePointer;activePointer=null;keyboardPull=false;keys.clear();if(active)try{field.releasePointerCapture(active.id)}catch{}steer=phase==='roll'&&run?{target:run.x}:0;if(phase==='ready'){pull=0;aim=0;setPulling(false);preview()}else if(phase==='roll')hud()}
window.addEventListener('blur',resetPointer);document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPointer()});window.addEventListener('pagehide',save);
window.addEventListener('keydown',e=>{
 const rollArrow=phase==='roll'&&(e.code==='ArrowLeft'||e.code==='ArrowRight');
 if(e.composedPath().some(t=>t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement||(t instanceof HTMLDialogElement&&t.open)))return;
 if(e.target instanceof HTMLButtonElement&&!rollArrow)return;
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','Escape'].includes(e.code))return;
 e.preventDefault();
 if(phase==='ready'){
  if(e.code==='Escape'){resetPointer();return}if(activePointer)return;
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){aim=clamp(aim+(e.code==='ArrowLeft'?-.07:.07),-.39,.39);pull=Math.max(.22,pull);setPulling(true);preview()}
  else if(e.code==='ArrowDown'||e.code==='ArrowUp'){pull=clamp(pull+(e.code==='ArrowDown'?.18:-.18),0,1);setPulling(pull>0||keyboardPull);preview()}
  else if(e.code==='Space'&&!e.repeat){keyboardPull=true;pull=Math.max(.16,pull);setPulling(true);preview()}
  else if(e.code==='Enter'&&pull>=.10&&!keyboardPull)go(pull,aim)
 }else if(rollArrow&&!activePointer){keys.add(e.code);steer=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);if(!steer&&run)steer={target:run.x}}
 else if(phase==='result'&&(e.code==='Space'||e.code==='Enter')&&!e.repeat)ready()
});
window.addEventListener('keyup',e=>{
 if(e.code==='Space'&&keyboardPull){e.preventDefault();keyboardPull=false;if(phase==='ready'&&!activePointer&&pull>=.10)go(pull,aim);else if(phase==='ready'){setPulling(false);preview()}return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){keys.delete(e.code);if(!activePointer){steer=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);if(!steer&&phase==='roll'&&run)steer={target:run.x}}}
});
$('again').addEventListener('click',ready);
function celebrate(k,n){
 const t=k==='power'?SLING_TIERS[tierIndex(n)]:ROCK_TIERS[tierIndex(n)],panel=$('evolution');
 panel.style.setProperty('--evo-color',t.color);$('evo-name').textContent=t.name;$('evo-tier').textContent='TIER '+(tierIndex(n)+1)+' UNLOCKED!';$('evo-detail').textContent=k==='power'?'New material · stronger launch':'New material · rounder, stronger roll';
 panel.classList.remove('show');void panel.offsetWidth;panel.classList.add('show');clearTimeout(evolutionTimer);
 evolutionTimer=setTimeout(()=>panel.classList.remove('show'),2100);fx.emit('complete',$('world'));$('notice').textContent=t.name+' evolved to tier '+(tierIndex(n)+1)
}
for(const u of document.querySelectorAll('[data-kind]'))u.addEventListener('click',()=>{if(phase!=='ready'||root.dataset.pulling==='true')return;const k=u.dataset.kind,before=state[k];let n=upgrade(state,k);if(n){state=n;save();cards();preview();hud();if((k==='power'||k==='size')&&tierIndex(state[k])>tierIndex(before))celebrate(k,state[k]);else{fx.emit('match',u);$('notice').textContent=u.querySelector('.name').textContent+' upgraded'}}});
try{({makeScene:render3d}=await import('./scene.mjs?v=4'))}catch{}
ready();requestAnimationFrame(tick);
