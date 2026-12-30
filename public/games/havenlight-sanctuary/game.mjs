import {SAVE,SIZE,COUNT,HOME,TYPES,BUILDINGS,makeChapter,restore,findPath,arrive,total,capacity,beds,carried,waiting,healed,atHome,completed,stars,dailyIndex,price,canBuild,build,treat,rest,nearest} from './engine.mjs';
import {camera,unproject,pickTarget,draw} from './art.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('map'),ctx=canvas.getContext('2d'),fx=createEffects({host:document.querySelector('header')});
const labels={clinic:['Clinic','Treat one additional survivor per Care action.','✚'],shelter:['Shelter','Two more beds for rescued survivors.','⌂'],garden:['Garden','Two food per level every time you Rest.','🌱'],workshop:['Workshop','Three more supply spaces in your bag.','▧']};
let save={index:0,rounds:{},records:{}};try{const raw=JSON.parse(localStorage.getItem(SAVE));if(raw&&typeof raw==='object')save={index:Number.isInteger(raw.index)&&raw.index>=0&&raw.index<COUNT?raw.index:0,rounds:raw.rounds&&typeof raw.rounds==='object'&&!Array.isArray(raw.rounds)?raw.rounds:{},records:raw.records&&typeof raw.records==='object'&&!Array.isArray(raw.records)?raw.records:{}}}catch{}
let state,display,route=[],target=null,clock=0,prev=0,stepStart=null,tracking=null,openAfterHome=null,showToastUntil=0;
const touchOptions={capture:true,passive:false};
function persist(){save.index=state.index;save.rounds[state.index]=state;try{localStorage.setItem(SAVE,JSON.stringify(save))}catch{}}
function notify(message,kind='select'){if(!message)return;$('toast').textContent=message;showToastUntil=performance.now()+3500;if(kind!=='none')fx.emit(kind==='blocked'?'blocked':kind==='complete'?'complete':kind==='select'?'select':'match',canvas,{particles:kind!=='select'})}
function render(){const won=completed(state);$('region').textContent=state.region;$('district').textContent='District '+(state.index+1)+' / '+COUNT;
 $('goal').innerHTML='<strong>Goal: '+healed(state)+'/'+state.goal.people+' restored</strong><br>Clinic '+state.buildings.clinic+'/'+state.goal.clinic+' · Shelter '+state.buildings.shelter+'/'+state.goal.shelter;
 for(const b of $('supplies').querySelectorAll('button')){const type=b.dataset.type;b.querySelector('b').textContent=type==='rescue'?state.people.filter(p=>p.status==='lost').length:state.stores[type];b.title=type==='rescue'?'Go to nearest survivor':'Gather '+type+'; '+state.bag[type]+' in bag';b.setAttribute('aria-label',b.title)}
 $('bag').textContent='Bag '+total(state.bag)+'/'+capacity(state);$('day').textContent='Day '+state.day;$('escort').textContent='Escort '+carried(state)+'/2';$('care-summary').textContent='Care: '+waiting(state)+' waiting · '+healed(state)+' restored · '+beds(state)+' beds';
 $('care').disabled=route.length>0||!atHome(state)||waiting(state)===0||state.stores.herb<1||state.stores.food<1;
 $('rest').disabled=route.length>0||!atHome(state);$('build').disabled=false;
 $('victory').hidden=!won;$('stars').textContent=won?'District restored! '+('★'.repeat(stars(state))+'☆'.repeat(3-stars(state))):'';$('next').hidden=state.index===COUNT-1;
 if(won&&!save.records[state.index]){save.records[state.index]=stars(state);persist();notify('A new sanctuary shines!','complete')}
 else if(won&&stars(state)>save.records[state.index]){save.records[state.index]=stars(state);persist()}
}
function load(index,replay=false){state=restore(index,replay?null:save.rounds[index]);display={...state.player};route=[];target=null;stepStart=null;tracking=null;openAfterHome=null;persist();render();notify('Tap a supply icon or a place on the map to explore.','none')}
function recordArrival(p){const result=arrive(state,p.x,p.y);if(result.message)notify(result.message,result.kind);persist();render()}
function plan(end,{keep=false}={}){
 const start=state.player,path=findPath(state,start,end);if(path===null){if(!keep)notify('That terrain is blocked. Try another trail.','blocked');return}
 target=end;
 if(!path.length){route=[];stepStart=null;display={...state.player};recordArrival(start);return}
 route=path;stepStart=null;display={...state.player};render()
}
function travel(type){openAfterHome=null;const p=nearest(state,type);if(!p){notify(type==='rescue'?'No more missing survivors here.':'No more '+type+' here. Rest at camp to refresh supplies.','blocked');return}if(type!=='rescue'&&total(state.bag)>=capacity(state)){notify('Bag full. Deliver supplies at camp.','blocked');return}plan({x:p.x,y:p.y});notify(type==='rescue'?'Heading toward a survivor.':'Heading out for '+type+'.','none')}
function goHome(then=null){openAfterHome=then;plan(HOME);if(atHome(state)&&!route.length&&then){openAfterHome=null;then()}}
function buildList(){const host=$('buildings');host.replaceChildren();for(const b of BUILDINGS){const [name,desc,icon]=labels[b],p=price(state,b),item=document.createElement('div');item.className='building';const h=document.createElement('strong');h.textContent=icon+' '+name+' Lv '+state.buildings[b];const sub=document.createElement('small');sub.textContent=desc+(p?' Cost: '+Object.entries(p).map(([t,v])=>v+' '+t).join(', '):' Fully upgraded.');const button=document.createElement('button');button.dataset.build=b;button.textContent=p?'Upgrade':'Max level';button.disabled=!canBuild(state,b);button.onclick=()=>{if(build(state,b)){persist();render();buildList();notify(name+' upgraded!','gather')}};item.append(h,sub,button);host.append(item)}}
function openBuild(){if(!atHome(state)||route.length){goHome(openBuild);notify('Returning to camp to build.','none');return}buildList();$('build-dialog').showModal()}
function update(t){clock=t;const delta=Math.min(t-prev||0,50);prev=t;
 if(route.length&&!document.querySelector('dialog[open]')&&!document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open){
  if(stepStart===null)stepStart=0;stepStart+=delta;const p=route[0],frac=Math.min(1,stepStart/105);
  display={x:state.player.x+(p.x-state.player.x)*frac,y:state.player.y+(p.y-state.player.y)*frac};
  if(frac>=1){route.shift();stepStart=null;recordArrival(p);display={...state.player};if(!route.length&&openAfterHome&&atHome(state)){const cb=openAfterHome;openAfterHome=null;cb()}}
 }
 if(showToastUntil&&t>showToastUntil){showToastUntil=0;$('toast').textContent=atHome(state)?'Explore, gather, care and build.':'Tap Camp to deliver your supplies.'}
 draw(ctx,canvas,state,display,route,clock);requestAnimationFrame(update)
}
function mapPoint(cx,cy,preferSprites){const r=canvas.getBoundingClientRect(),cam=camera(r.width,r.height);return preferSprites?pickTarget(cx-r.left,cy-r.top,cam,state):unproject(cx-r.left,cy-r.top,cam)}
function redirect(cx,cy,preferSprites=false){if(document.querySelector('dialog[open]'))return;const p=mapPoint(cx,cy,preferSprites);if(p.x<0||p.y<0||p.x>=SIZE||p.y>=SIZE)return;if(target&&p.x===target.x&&p.y===target.y&&route.length)return;openAfterHome=null;plan(p,{keep:true})}
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||tracking)return;e.preventDefault();tracking={kind:'pointer',id:e.pointerId};try{canvas.setPointerCapture(e.pointerId)}catch{}redirect(e.clientX,e.clientY,true)});
canvas.addEventListener('pointermove',e=>{if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){e.preventDefault();redirect(e.clientX,e.clientY)}});
function endPointer(e){if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){tracking=null;try{canvas.releasePointerCapture(e.pointerId)}catch{}}}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);
canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();if(tracking)return;const t=e.changedTouches[0];if(t){tracking={kind:'touch',id:t.identifier};redirect(t.clientX,t.clientY,true)}},touchOptions);
document.addEventListener('touchmove',e=>{if(tracking?.kind!=='touch')return;if(e.cancelable)e.preventDefault();const t=[...e.touches].find(t=>t.identifier===tracking.id);if(t)redirect(t.clientX,t.clientY)},touchOptions);
function endTouch(e){if(tracking?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===tracking.id)){if(e.cancelable)e.preventDefault();tracking=null}}
document.addEventListener('touchend',endTouch,touchOptions);document.addEventListener('touchcancel',endTouch,touchOptions);
window.addEventListener('blur',()=>tracking=null);window.addEventListener('pagehide',()=>{tracking=null;persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden){tracking=null;persist()}});
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open)return;const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};if(e.key==='Home'){e.preventDefault();goHome()}else if(dirs[e.key]&&!route.length){e.preventDefault();const [dx,dy]=dirs[e.key];plan({x:state.player.x+dx,y:state.player.y+dy})}});
for(const b of $('supplies').querySelectorAll('button'))b.onclick=()=>travel(b.dataset.type);
$('home').onclick=()=>goHome();$('care').onclick=()=>{const n=treat(state);persist();render();notify(n?'Restored '+n+' survivor'+(n===1?'':'s')+'!':'Care needs food and herbs.','gather')};
$('rest').onclick=()=>{if(rest(state)){persist();render();notify('Day '+state.day+' — supply sites refreshed.','gather')}};
$('build').onclick=openBuild;$('help').onclick=()=>$('help-dialog').showModal();
$('choose').onclick=()=>{$('number').value=state.index+1;$('summary').textContent=Object.values(save.records).filter(n=>[1,2,3].includes(n)).length+' of '+COUNT+' districts restored.';$('choose-dialog').showModal()};
$('go').onsubmit=e=>{e.preventDefault();const n=Number($('number').value);if(Number.isInteger(n)&&n>=1&&n<=COUNT){$('choose-dialog').close();load(n-1)}};
$('daily').onclick=()=>{$('choose-dialog').close();load(dailyIndex(new Date()))};$('surprise').onclick=()=>{$('choose-dialog').close();load(Math.floor(Math.random()*COUNT))};$('next').onclick=()=>load(Math.min(COUNT-1,state.index+1));$('replay').onclick=()=>load(state.index,true);
load(save.index);requestAnimationFrame(update)
