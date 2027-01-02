import {fresh,restore,stats,price,buy,addPresses,money,SAVE_KEY,treasureFor} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id),stage=$('stage'),button=$('press'),fx=createEffects({host:$('gear')});let state;
try{state=restore(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{state=fresh()}
let scene=null,dirty=false,carry=0,downTimer,gainAnim,last=performance.now(),lastSaved=0,lastAutoVisual=0;
const save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(state))}catch{}dirty=false;lastSaved=performance.now()};
const upgrades=[...document.querySelectorAll('[data-kind]')];
for(const u of upgrades)u.querySelector('.pips').innerHTML='<i></i>'.repeat(5);
function render(){
 const a=stats(state);stage.dataset.tier=String(a.stage);scene?.setTier(a.stage);button.setAttribute('aria-label',a.stage===1?'Press gold button':'Press red button');
 $('cash').textContent=money(state.cash);$('level-fill').style.width='calc((100% - 8px) * '+(a.stage-1)/11+')';
 $('level-text').textContent='LEVEL '+a.stage+'/12'+(a.stage===12?' · MAX':'');
 $('press-fill').style.width='calc((100% - 8px) * '+state.presses/a.target+')';$('press-count').textContent=state.presses+'/'+a.target;
 const track=$('press-fill').parentElement;track.setAttribute('aria-valuemax',a.target);track.setAttribute('aria-valuenow',state.presses);
 $('total').textContent=state.bars.toLocaleString('en-US')+' bars filled';$('tip').textContent=state.totalPresses===0?'TAP THE BUTTON!':'';
 $('pause').disabled=state.auto===0;$('pause').textContent=state.auto?(state.paused?'Auto: paused':'Auto: on'):'Auto: off';$('pause').setAttribute('aria-pressed',String(state.paused));
 for(const u of upgrades){const k=u.dataset.kind,p=price(state,k);u.disabled=!Number.isFinite(p)||state.cash<p;u.querySelector('.badge').textContent='Lv '+state[k];u.querySelector('.spec').textContent=k==='button'?money(a.reward)+' / bar':k==='efficiency'?a.target+' presses':(a.rate?a.rate+' / sec':'Off');u.querySelector('.cost').textContent=money(p);u.setAttribute('aria-label',k+' level '+state[k]+', upgrade '+money(p));[...u.querySelectorAll('.pips i')].forEach((pip,i)=>pip.classList.toggle('on',i<(state[k]%5|| (state[k]?5:0))))}
}
function fallbackNotes(n=2){if(!fx.particlesEnabled())return;for(let i=0;i<n;i++){const e=document.createElement('span');e.className='floating-note';const candidates=treasureFor(stats(state).stage),v=candidates[Math.floor(Math.random()*candidates.length)];e.textContent=({crown:'♛',diamond:'◆',gold:'GOLD',case:'$ $ $',stack:'$ $'})[v]||'$'+v;if(['crown','diamond','gold','case'].includes(v))e.dataset.treasure=v;e.style.left='calc(50% - 30px)';e.style.top='47%';$('floaters').append(e);let d=(i%2?1:-1)*(50+Math.random()*stage.clientWidth*.33),y=-65-Math.random()*stage.clientHeight*.5;let a=e.animate([{transform:'translate(0,0) scale(.65)',opacity:1},{transform:'translate('+d+'px,'+y+'px) rotate('+d/2+'deg)',opacity:1,offset:.45},{transform:'translate('+d*1.3+'px,'+stage.clientHeight*.34+'px) rotate('+d+'deg)',opacity:0}],{duration:950+Math.random()*500});a.onfinish=()=>e.remove();while($('floaters').children.length>30)$('floaters').firstChild.remove()}}
function payout(gain){
 if(!gain)return;$('gain').textContent='+'+money(gain);gainAnim?.cancel();gainAnim=$('gain').animate(fx.particlesEnabled()?[{transform:'translate(-50%,12px) scale(.7)',opacity:0},{transform:'translate(-50%,0) scale(1.13)',opacity:1,offset:.16},{transform:'translate(-50%,-8px) scale(1)',opacity:1,offset:.65},{transform:'translate(-50%,-20px)',opacity:0}]:[{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1000});$('announce').textContent='Bar filled. Earned '+money(gain)+' play money.';
}
function visual(completed,count){stage.classList.add('down');clearTimeout(downTimer);downTimer=setTimeout(()=>stage.classList.remove('down'),85);if(scene)scene.press(count,completed>0,fx.particlesEnabled());else fallbackNotes(completed?10:1);fx.emit(completed?'complete':'select',button,{particles:false})}
function press(count=1,manual=true){
 const result=addPresses(state,count);state=result.state;dirty=true;
 const now=performance.now();if(manual||result.completed||now-lastAutoVisual>110){visual(result.completed,count);lastAutoVisual=now}
 if(result.completed){payout(result.gain);save()}render();if(manual&&now-lastSaved>400)save();
}
button.addEventListener('click',()=>press());button.addEventListener('pointerdown',()=>stage.classList.add('down'));for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>stage.classList.remove('down'));
for(const u of upgrades)u.addEventListener('click',()=>{const before=state,n=buy(state,u.dataset.kind);if(!n)return;state=n;carry=0;render();save();fx.emit('match',u);if(n.bars>before.bars)payout(n.earned-before.earned);$('announce').textContent=u.dataset.kind+' upgraded to level '+state[u.dataset.kind]});
$('pause').addEventListener('click',()=>{if(!state.auto)return;state={...state,paused:!state.paused};carry=0;render();save()});
const pauseFrame=()=>{carry=0;last=performance.now();if(dirty)save()};document.addEventListener('visibilitychange',pauseFrame);window.addEventListener('pagehide',pauseFrame);window.addEventListener('blur',pauseFrame);
window.addEventListener('keydown',e=>{if(e.code==='Space'&&(e.target===document.body||e.target===document.documentElement)){e.preventDefault();if(!e.repeat)press()}});stage.addEventListener('contextmenu',e=>e.preventDefault());
function tick(t){requestAnimationFrame(tick);let dt=Math.min(.2,(t-last)/1000);last=t;scene?.particles(fx.particlesEnabled());if(document.hidden||state.paused||!state.auto){carry=0;return}carry+=stats(state).rate*dt;let n=Math.floor(carry);if(n>0){carry-=n;press(n,false)}if(dirty&&t-lastSaved>1000)save()}
render();requestAnimationFrame(tick);
import('./scene.mjs?v=2').then(({createScene})=>{try{scene=createScene($('scene'),stage);scene.setTier(stats(state).stage);stage.dataset.renderer='webgl'}catch{stage.dataset.renderer='fallback'}}).catch(()=>{stage.dataset.renderer='fallback'});
$('scene').addEventListener('webglcontextlost',e=>{e.preventDefault();scene?.dispose();scene=null;stage.dataset.renderer='fallback'});
