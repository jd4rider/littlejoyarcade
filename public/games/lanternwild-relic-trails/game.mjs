import {protectHold} from '../_controls/hold-safety.mjs?v=1';
import {SAVE_KEY,REGIONS,REGION_ORDER,SPELLS,newState,restore,step,nearby,allObjects,interact,cast,currentWard,objective,level,maxFocus,regionUnlocked,hasRelic,collectedCount} from './engine.mjs';
import {Diorama,worldPos} from './renderer.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=s=>document.querySelector(s),escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stage=$('#stage'),dialog=$('#dialog'),journal=$('#journal-dialog');
let state=newState();
try{const raw=localStorage.getItem(SAVE_KEY);if(raw)state=restore(JSON.parse(raw))}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const effects=createEffects({host:$('header')});
const forceCanvas=new URLSearchParams(location.search).get('renderer')==='canvas';
let renderer=new Diorama($('#world'),{forceCanvas});
$('#renderer').textContent=renderer.mode==='webgl'?'WEBGL 3D':'3D PROJECTED';
$('#renderer').setAttribute('aria-label',renderer.mode==='webgl'?'WebGL 3D renderer':'Canvas 2D projected 3D geometry renderer');
let pendingCelebration=false;
let visual={x:state.x,z:state.z},animation=null,dir='down',labels=[],lastRender=-Infinity,lastMove=0,frame=0,hold=null,holdTimer=null,holdInterval=null;
const gearDialog=()=>document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog');
const dialogOpen=()=>dialog.open||journal.open||!!gearDialog()?.open;
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch{}}
function status(s){$('#status').textContent=s}
function animatePosition(snap=false){
 if(snap||reduced.matches){visual={x:state.x,z:state.z};animation=null;return}
 const now=performance.now();samplePosition(now);
 animation={from:{...visual},to:{x:state.x,z:state.z},start:now};
}
function samplePosition(now){
 if(!animation)return;let p=Math.min(1,(now-animation.start)/155),t=1-(1-p)**2;visual={x:animation.from.x+(animation.to.x-animation.from.x)*t,z:animation.from.z+(animation.to.z-animation.from.z)*t};
 if(p>=1){visual={...animation.to};animation=null}
}
function minimap(){
 const r=REGIONS[state.region],objects=allObjects(state),data=[];
 for(let z=0;z<7;z++)for(let x=0;x<7;x++){
  const c=r.map[z][x],o=objects.find(v=>v.x===x&&v.z===z);let cls=c==='W'?'map-water':'#TR'.includes(c)?'map-block':'';
  if(o)cls='map-'+(o.type==='beacon'?'altar':o.type);
  if(x===state.x&&z===state.z)cls='map-player';
  data.push('<span class="'+cls+'"></span>');
 }
 $('#minimap').innerHTML=data.join('');$('#minimap').setAttribute('aria-label','Seven by seven region map, traveler at column '+(state.x+1)+', row '+(state.z+1));
}
function makeLabels(){
 $('#labels').replaceChildren();labels=[];
 const near=nearby(state);
 for(const o of allObjects(state)){
  const el=document.createElement('span'),lock=o.type==='gate'&&!regionUnlocked(state,o.to);
  el.className='world-label '+o.type+(o.id===near?.id?' near':'')+(lock?' locked':'');
  // Compact labels are readable at a glance; full entity names are in the dialogue.
  const name=o.type==='gate'?(lock?'🔒 ':'')+o.label:o.type==='item'?o.label.replace('Bloom seed','Seed').replace('Sun shard','Shard').replace('Dew pearl','Pearl'):o.type==='altar'?(hasRelic(state,state.region)?'✦ Restored':'Shrine'):o.type==='beacon'?'Beacon':o.label;
  el.textContent=name;$('#labels').append(el);labels.push({o,el});
 }
}
function positionLabels(){
 const ordered=labels.slice().sort((a,b)=>Number(b.el.classList.contains('near'))-Number(a.el.classList.contains('near'))+(Math.abs(state.x-a.o.x)+Math.abs(state.z-a.o.z)-Math.abs(state.x-b.o.x)-Math.abs(state.z-b.o.z))*.21),occupied=[];
 for(const {o,el} of ordered){
  const dist=Math.abs(state.x-o.x)+Math.abs(state.z-o.z),near=el.classList.contains('near');
  if(!near&&dist>4){el.hidden=true;continue}
  const [x,z]=worldPos(o.x,o.z),height=o.type==='item'?.78:o.type==='gate'?1.86:o.type==='beacon'?2.02:o.type==='altar'?1.65:1.36,p=renderer.project(x,height,z);
  if(!p||p.x<20||p.y<21||p.x>stage.clientWidth-20||p.y>stage.clientHeight-7||(!near&&p.y<55&&p.x>stage.clientWidth-70)){el.hidden=true;continue}
  el.hidden=false;el.style.left=p.x+'px';el.style.top=p.y+'px';
  const w=el.offsetWidth,h=el.offsetHeight,rect=[p.x-w/2-2,p.y-h-2,p.x+w/2+2,p.y+2];
  if(!near&&occupied.some(a=>rect[0]<a[2]&&rect[2]>a[0]&&rect[1]<a[3]&&rect[3]>a[1])){el.hidden=true;continue}
  occupied.push(rect);
 }
}
function hud(){
 const area=REGIONS[state.region];$('#area').textContent=area.name;$('#objective').textContent=objective(state);$('#level').textContent='Lv '+level(state);$('#relic-counter').textContent=state.relics.length+' / 3 relics';
 const n=nearby(state),act=$('#act');
 act.classList.toggle('idle',!n);
 let label='Interact',hint='Move near a glowing sign',sym='✦';
 if(n){
  if(n.type==='npc'){label='Talk · '+n.label;hint='Speak with '+n.name;sym='💬'}
  else if(n.type==='gate'){label='Enter · '+n.label;hint=regionUnlocked(state,n.to)?'Travel to '+REGIONS[n.to].short:'Gate sleeping · restore earlier relic';sym=regionUnlocked(state,n.to)?'↗':'🔒'}
  else if(n.type==='item'){label='Gather';hint=n.label;sym='✦'}
  else if(n.type==='altar'){label=hasRelic(state,state.region)?'Restored shrine':'Harmonize';hint=hasRelic(state,state.region)?'Relic carried home':'Calm the shrine ward';sym='✧'}
  else {label='Beacon';hint=state.relics.length===3?'Restore all three lights':'Requires three relics';sym='✺'}
 }
 $('#act-label').textContent=label;$('#act-hint').textContent=hint;$('#act-symbol').textContent=sym;act.setAttribute('aria-label',n?label+' — '+hint:'Interact');
 minimap();makeLabels();
}
function tick(now){
 frame=requestAnimationFrame(tick);if(document.hidden||now-lastRender<(renderer.mode==='canvas'?50:33))return;lastRender=now;
 samplePosition(now);
 renderer.draw(state,visual,reduced.matches?0:now/1000,dir);positionLabels();
}
function stopHold(){
 clearTimeout(holdTimer);clearInterval(holdInterval);holdTimer=null;holdInterval=null;hold=null;
 for(const b of document.querySelectorAll('#dpad .pressed'))b.classList.remove('pressed');
}
function performMove(d){
 if(dialogOpen()){stopHold();return}
 dir=d;const result=step(state,d);
 if(result.status!=='moved'){status('The terrain blocks that way. Follow the open trail.');return}
 state=result.state;animatePosition();save();hud();
 const n=nearby(state);status(n?'Nearby: '+(n.name??n.label)+(n.type==='gate'?' gate':'')+' · tap Interact':'Explore '+REGIONS[state.region].short+' · follow the trail.');
 effects.emit('select',$('#dpad'),{particles:false});
}
function modal(title,text,art='✦'){
 stopHold();$('#dialog-content').innerHTML='<div class="dialog-art">'+escape(art)+'</div><h2>'+escape(title)+'</h2><p>'+escape(text)+'</p><button id="dialog-close" class="primary">Continue</button>';
 $('#dialog-close').onclick=()=>dialog.close();if(!dialog.open)dialog.showModal();
}
function pipString(num,total){return Array.from({length:total},(_,i)=>'<i class="pip'+(i<num?' full':'')+'"></i>').join('')}
function trialView(text='Choose a spell that calms the visible ward.'){
 stopHold();const t=state.trial,r=REGIONS[state.region];if(!t)return;
 const ward=currentWard(state),symbol={Stone:'🪨',Ember:'🔥',Shade:'🌘'}[ward],max=maxFocus(state),goal=r.pattern.length;
 $('#dialog-content').innerHTML='<div class="trial-top"><div class="ward-orb">'+symbol+'</div><div class="ward-info"><small>'+escape(r.altar.label)+' · harmonic trial</small><div class="ward-name">'+escape(ward)+' ward</div><small>Choose its calming spell.</small></div></div><div class="trial-bars"><div><span>Harmony '+t.harmony+'/'+goal+'</span><div class="pips">'+pipString(t.harmony,goal)+'</div></div><div><span>Focus '+t.focus+'/'+max+'</span><div class="pips focus">'+pipString(t.focus,max)+'</div></div></div><div class="spells">'+SPELLS.map(p=>'<button class="spell" data-spell="'+p.id+'" aria-label="'+p.name+' calms '+p.calms+'"><i>'+p.symbol+'</i><b>'+p.name+'</b><small>Calms '+p.calms+'</small></button>').join('')+'</div><p id="trial-message" class="trial-message" role="status">'+escape(text)+'</p><div class="trial-footer"><button data-spell="breathe" '+(t.breaths<=0||t.focus>=max?'disabled':'')+'>Breathe +2 ('+t.breaths+')</button><button id="leave-trial">Leave shrine</button></div>';
 for(const b of dialog.querySelectorAll('[data-spell]'))b.onclick=()=>performSpell(b.dataset.spell,b);
 $('#leave-trial').onclick=()=>{dialog.close();status('Trial progress saved. Return to the shrine when ready.')};
 if(!dialog.open)dialog.showModal();
}
function performSpell(spell,el){
 const result=cast(state,spell);if(result.state!==state){state=result.state;save();hud()}
 switch(result.status){
  case 'relic':status(result.title);dialog.close();pendingCelebration=true;modal(result.title,result.text,REGIONS[state.region].relicIcon);effects.emit('complete',stage);break;
  case 'retry':status(result.title);dialog.close();modal(result.title,result.text,'✧');effects.emit('blocked',stage);break;
  case 'match':trialView(result.text);effects.emit('match',el);break;
  case 'breathe':trialView(result.text);effects.emit('select',el);break;
  case 'miss':trialView(result.text);effects.emit('blocked',el);break;
  default:trialView(result.text);effects.emit('blocked',el);
 }
}
function performInteract(){
 if(dialogOpen())return;
 const n=nearby(state),prior=state.region,result=interact(state);
 if(result.state!==state){state=result.state;save();hud()}
 if(result.status==='travel'){animatePosition(true);status(result.text);effects.emit('match',stage);return}
 if(result.status==='collect'){status(result.text);effects.emit('match',stage);return}
 if(result.status==='trial'){status('A quiet magical trial awaits.');trialView();effects.emit('select',stage);return}
 if(result.status==='finish'){status('All three relics restored!');pendingCelebration=true;modal(result.title,result.text,'✺');effects.emit('complete',stage);return}
 if(!n&&result.status==='blocked'){status(result.text);return}
 modal(result.title??'Lanternwild',result.text??'Keep exploring.',result.status==='blocked'?'✧':n?.type==='npc'?'💬':'✦');
 effects.emit(result.status==='blocked'?'blocked':'select',stage,{particles:false});
}
function journalView(confirmReset=false){
 stopHold();
 if(confirmReset){$('#journal-content').innerHTML='<h2>Begin a new trail?</h2><p>This will clear this game’s saved relics, quests and location on this device. Your other arcade games are unchanged.</p><div class="reset-confirm"><button id="cancel-reset">Keep progress</button><button id="confirm-reset" class="reset-link">Start over</button></div>';$('#cancel-reset').onclick=()=>journalView();$('#confirm-reset').onclick=()=>{state=newState();save();animatePosition(true);hud();status('A new trail begins. Talk to Keeper Lark.');journal.close()};return}
 $('#journal-content').innerHTML='<h2>Trail journal</h2><div class="journal-stats"><span>Level '+level(state)+'</span><span>'+state.relics.length+'/3 relics</span><span>'+state.moves+' steps</span></div><p><b>Current quest:</b> '+escape(objective(state))+'</p>'+REGION_ORDER.map(id=>{const r=REGIONS[id],got=hasRelic(state,id),open=regionUnlocked(state,id),accepted=state.accepted.includes(id);return '<div class="journal-card"><b>'+r.relicIcon+' '+escape(r.relic)+(got?' · ✓ restored':'')+'</b><small>'+escape(r.name)+' · '+(got?'Relic collected':!open?'Locked':accepted?collectedCount(state,id)+'/2 '+r.itemName+' gathered':'Quest available')+'</small></div>'}).join('')+'<p>Arrows / WASD move · Interact / E acts. Shrine spells show their matching ward. Breathe once to regain focus.</p><button id="reset-game" class="reset-link">Start a new trail…</button>';
 $('#reset-game').onclick=()=>journalView(true);
}
$('#journal').onclick=()=>{if(dialogOpen())return;journalView();journal.showModal()};
$('#journal-close').onclick=()=>journal.close();
$('#act').onclick=performInteract;
function releaseHold(e){if(hold===e.pointerId)stopHold()}
protectHold($('#dpad'),stopHold,releaseHold);
protectHold($('#act'),stopHold);
document.querySelector('lja-effects')?.shadowRoot?.querySelector('button')?.addEventListener('click',stopHold);
for(const b of document.querySelectorAll('#dpad button')){
 const d=b.dataset.dir;b.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();if(dialogOpen())return;stopHold();hold=e.pointerId;b.classList.add('pressed');try{b.setPointerCapture(e.pointerId)}catch{}performMove(d);holdTimer=setTimeout(()=>{holdInterval=setInterval(()=>{if(hold!==null)performMove(d)},170)},220)});
 b.addEventListener('pointerup',releaseHold);b.addEventListener('pointercancel',releaseHold);b.addEventListener('lostpointercapture',releaseHold);
 b.addEventListener('click',e=>{if(e.detail===0)performMove(d)});
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||dialogOpen()||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open)return;
 const d={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'}[e.key.length===1?e.key.toLowerCase():e.key];
 if(d){e.preventDefault();const now=performance.now();if(!e.repeat||now-lastMove>140){lastMove=now;performMove(d)}}
 else if(e.key.toLowerCase()==='e'||(e.key===' '&&!(e.target instanceof HTMLButtonElement))){if(e.repeat)return;e.preventDefault();performInteract()}
 else if(e.key.toLowerCase()==='j'){e.preventDefault();journalView();journal.showModal()}
});
window.addEventListener('blur',stopHold);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopHold()});
dialog.addEventListener('close',()=>{if(pendingCelebration&&!dialog.open){pendingCelebration=false;effects.emit('complete',stage,{sound:false})}});journal.addEventListener('close',()=>{});
window.addEventListener('pagehide',()=>{stopHold();cancelAnimationFrame(frame);save()});
window.addEventListener('pageshow',e=>{if(e.persisted){cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)}});
hud();save();if(state.finished)status('The beacon shines! Explore the restored trails.');else if(state.intro)status('Welcome back. Your trail progress is saved.');
frame=requestAnimationFrame(tick);
