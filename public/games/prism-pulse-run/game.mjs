import {SAVE_KEY,STAGE_COUNT,FORMS,LANE,fresh,restore,cost,upgrade,equip,stageFor,start,step,stats,reward,clamp} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=2';
import {makeFallback} from './fallback.mjs?v=1';
const $=id=>document.getElementById(id),game=$('game');
let profile;try{profile=restore(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{profile=fresh()}
let stage=stageFor(profile.stage),run=null,phase='ready',scene=null,worldFactory=null,active=null,target=0,last=0,acc=0,lastHUD=0,lastNotice=0,popTimer=0;
const fx=createEffects({host:$('gear')});const nfmt=n=>Math.floor(n).toLocaleString('en-US');
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile))}catch{}}
function cards(){for(const card of document.querySelectorAll('[data-upgrade]')){const k=card.dataset.upgrade,p=cost(profile,k);card.disabled=phase!=='ready'||profile.coins<p||!Number.isFinite(p);card.querySelector('.upgrade-level').textContent='Lv '+(profile[k]+1);card.querySelector('.price').textContent=Number.isFinite(p)?'✦ '+nfmt(p):'MAX';card.setAttribute('aria-label',k+' level '+(profile[k]+1)+(Number.isFinite(p)?', '+nfmt(p)+' tokens':', max level'))}
 $('wallet').textContent=nfmt(profile.coins);$('equipped').textContent=(profile.selectedForm+1)+' / '+(profile.highestForm+1);$('prev-form').disabled=phase!=='ready'||profile.selectedForm===0;$('next-form').disabled=phase!=='ready'||profile.selectedForm>=profile.highestForm;
 $('stage').textContent=stage.theme.name+' · Stage '+stage.id.toLocaleString('en-US');$('record').textContent='Best: '+profile.best+' targets · '+nfmt(profile.runs)+' runs'
}
function phaseTo(p){phase=p;game.dataset.phase=p;$('garage').inert=p!=='ready';$('garage').setAttribute('aria-hidden',String(p!=='ready'))}
function refresh(){const a=run?stats(run):stats(start(profile,stage)),form=FORMS[a.form],distance=run?.d||0;
 $('power').textContent=a.power.toFixed(1);$('rhythm').textContent=a.rhythm.toFixed(1);$('reach').textContent=Math.round(a.reach);$('targets').textContent=(run?.targets||0)+'/'+stage.goal;const per=Math.round(distance/stage.length*100);
 $('progress-fill').style.width=per+'%';$('progress-val').textContent=per+'%';$('form-name').textContent=form.name;$('form-rank').textContent='FORM '+(a.form+1)+' / '+FORMS.length;$('dual-tag').hidden=!a.twin;$('form-badge').style.setProperty('--form-color',form.color);
 game.dataset.lane=(run?.x||0).toFixed(3);game.dataset.steerTarget=target.toFixed(3);game.dataset.stage=String(stage.id);game.dataset.distance=distance.toFixed(2);game.dataset.form=String(a.form);game.dataset.twin=String(a.twin);game.dataset.targets=String(run?.targets||0);game.dataset.good=String(run?.good||0);game.dataset.bad=String(run?.bad||0);game.dataset.particles=String(fx.particlesEnabled())
}
function popup(txt){const p=$('pop');p.classList.remove('flash');p.textContent=txt;void p.offsetWidth;p.classList.add('flash');clearTimeout(popTimer);popTimer=setTimeout(()=>p.classList.remove('flash'),850)}
function resetPointer(){const prev=active;active=null;if(prev)try{$('track').releasePointerCapture(prev.id)}catch{}game.dataset.steering='false';if(phase==='run'&&run)target=run.x}
function rebuild(){if(scene){const old=$('track'),replacement=old.cloneNode(false);scene.dispose();old.replaceWith(replacement);scene=null}let c=$('track');try{if(!worldFactory)throw Error('WebGL unavailable');scene=worldFactory(c,stage);game.dataset.renderer='webgl'}catch(error){console.warn('Prism Pulse Run fallback:',error?.message);let next=c.cloneNode(false);c.replaceWith(next);scene=makeFallback(next,stage);game.dataset.renderer='fallback'}scene.setState(null,profile)}
function ready(){resetPointer();stage=stageFor(profile.stage);run=null;target=0;acc=0;phaseTo('ready');$('result').hidden=true;rebuild();cards();refresh()}
function begin(lane=0){if(phase!=='ready'||!scene)return;run=start(profile,stage);target=clamp(lane,-LANE,LANE);acc=0;phaseTo('run');$('track').focus({preventScroll:true});cards();refresh();fx.emit('select',$('track'),{particles:false});$('notice').textContent='Run started. Drag towards bright gates.'}
function finish(){if(phase!=='run')return;const old=profile.highestForm,out=reward(profile,stage,run);profile=out.state;save();resetPointer();phaseTo('result');cards();refresh();
 $('result-title').textContent=run.won?(stage.id===STAGE_COUNT?'ALL STAGES CLEARED!':'STAGE CLEARED!'):'GIVE IT ANOTHER GO!';
 $('result-summary').textContent=run.targets+' / '+stage.goal+' targets · '+run.good+' upgrade gates';$('earned').textContent='+'+nfmt(out.earned);$('result-unlock').hidden=profile.highestForm===old;if(profile.highestForm>old)$('result-unlock').textContent='NEW TOY: '+FORMS[profile.highestForm].name;
 $('again').textContent=run.won&&stage.id<STAGE_COUNT?'NEXT STAGE ▶':'RUN AGAIN ↻';$('result').hidden=false;fx.emit(run.won?'complete':'blocked',$('result'));$('notice').textContent='Run complete. '+out.earned+' toy tokens earned.'
}
function handle(events){scene.events(events,fx.particlesEnabled());let important=null;
 for(const ev of events){if(ev.kind==='evolve'){important='NEW FORM! '+FORMS[ev.form].name;fx.emit('complete',$('track'),{particles:false})}else if(ev.kind==='gate'){if(!important)important=ev.key==='form'?'EVOLUTION GATE!':ev.key==='twin'?'DUAL PULSE!':(ev.value>0?'+':'')+ev.value+' '+({power:'POWER',rhythm:'RATE',reach:'REACH'}[ev.key]);fx.emit(ev.value<0?'blocked':'match',$('track'),{particles:false})}else if(ev.kind==='break'){if(!important)important='TARGET! +'+ev.tokens+' ✦';fx.emit('match',$('track'),{particles:false})}else if(ev.kind==='pulse')fx.emit('select',$('track'),{particles:false})}
 if(important){popup(important);if(performance.now()-lastNotice>1000){$('notice').textContent=important;lastNotice=performance.now()}}
}
function isDialog(){return !!$('gear').querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open}
function frame(t){let dt=last?Math.min(.07,(t-last)/1000):0;last=t;
 if(phase==='run'&&run&&!document.hidden&&!isDialog()){
  acc+=dt;let events=[];while(acc>=1/60&&!run.done){step(run,stage,1/60,target);events.push(...run.events);acc-=1/60}
  scene.setState(run,profile);handle(events);if(t-lastHUD>50){refresh();lastHUD=t}if(run.done)finish()
 }
 requestAnimationFrame(frame)
}
function xLane(e){const rect=$('track').getBoundingClientRect();return clamp(((e.clientX-rect.left)/Math.max(1,rect.width)-.5)*9.6,-LANE,LANE)}
game.addEventListener('pointerdown',e=>{if(e.target.id!=='track'||phase==='result'||active!==null)return;e.preventDefault();const lane=xLane(e);if(phase==='ready')begin(lane);active={id:e.pointerId};target=lane;try{$('track').setPointerCapture(e.pointerId)}catch{}game.dataset.steering='true'});
game.addEventListener('pointermove',e=>{if(active?.id!==e.pointerId||phase!=='run')return;e.preventDefault();target=xLane(e)});
function pointerEnd(e,cancel=false){if(active?.id!==e.pointerId)return;active=null;game.dataset.steering='false';if(cancel&&run)target=run.x;try{$('track').releasePointerCapture(e.pointerId)}catch{}}
game.addEventListener('pointerup',e=>pointerEnd(e));game.addEventListener('pointercancel',e=>pointerEnd(e,true));game.addEventListener('lostpointercapture',e=>pointerEnd(e,true));
window.addEventListener('blur',resetPointer);document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPointer()});window.addEventListener('pagehide',save);
game.addEventListener('contextmenu',e=>{if(e.target.id==='track')e.preventDefault()});
window.addEventListener('keydown',e=>{if(isDialog()||e.target instanceof HTMLInputElement||e.target instanceof HTMLButtonElement)return;const lane=e.code==='ArrowLeft'?-LANE:e.code==='ArrowRight'?LANE:e.code==='ArrowDown'?0:null;if(lane!==null){e.preventDefault();if(phase==='ready')begin(lane);if(phase==='run')target=lane;return}if((e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();if(phase==='ready')begin(0);else if(phase==='result')ready()}});
$('start').onclick=()=>begin(0);$('again').onclick=ready;
for(const u of document.querySelectorAll('[data-upgrade]'))u.onclick=()=>{if(phase!=='ready')return;const upgraded=upgrade(profile,u.dataset.upgrade);if(upgraded){profile=upgraded;save();cards();refresh();fx.emit('match',u);$('notice').textContent=u.dataset.upgrade+' upgraded'}};
function selectForm(delta){if(phase!=='ready')return;profile=equip(profile,profile.selectedForm+delta);save();cards();refresh();scene.setState(null,profile);fx.emit('select',$('garage'),{particles:false})}
$('prev-form').onclick=()=>selectForm(-1);$('next-form').onclick=()=>selectForm(1);
new ResizeObserver(()=>game.style.setProperty('--garage-size',$('garage').offsetHeight+'px')).observe($('garage'));
try{({makeScene:worldFactory}=await import('./scene.mjs?v=1'))}catch{}
ready();requestAnimationFrame(frame);
