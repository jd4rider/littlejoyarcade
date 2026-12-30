import {SAVE,COUNT,SIZE,TYPES,REPAIRS,INFO,MATERIAL,roomAt,restore,completed,warmth,dailyIndex,order,selectRepair,make,transfer,recycle,matching,deliver,canRepair,repair} from './engine.mjs';
import {draw} from './art.mjs';
import {createEffects,readEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),cv=$('cottage-art'),ctx=cv.getContext('2d'),board=$('board'),puzzle=$('puzzle'),fx=createEffects({host:document.querySelector('header')});
const symbols={brick:['🧱','🧱','🧰','📦','🏠'],wood:['🪵','🪚','🪜','🧰','🏠'],fabric:['🧶','🧣','🛏️','🧺','🎁'],kindling:['🌿','🪵','🔥','🕯️','🔥']};
const icon=(type,tier)=>symbols[type][tier-1];
let saved={index:0,rounds:{},records:{}};try{const x=JSON.parse(localStorage.getItem(SAVE));if(x&&typeof x==='object')saved={index:Number.isInteger(x.index)&&x.index>=0&&x.index<COUNT?x.index:0,rounds:x.rounds&&typeof x.rounds==='object'&&!Array.isArray(x.rounds)?x.rounds:{},records:x.records&&typeof x.records==='object'&&!Array.isArray(x.records)?x.records:{}}}catch{}
let state,selected=-1,tracking=null,tiles=[],sourceButtons=[],view='home',ambient=true,lastAmbient=0;
const ghost=document.createElement('div');ghost.id='ghost';ghost.hidden=true;document.body.append(ghost);
function persist(){saved.index=state.index;saved.rounds[state.index]=state;try{localStorage.setItem(SAVE,JSON.stringify(saved))}catch{}}
function message(txt){$('message').textContent=txt}
function render(fresh=-1){const w=warmth(state);$('cottage').textContent=state.name;$('number-label').textContent='Cottage '+(state.index+1)+' / '+COUNT;$('coins').textContent=state.coins;$('warmth').textContent=w+'%';document.querySelector('.progress').setAttribute('aria-valuenow',w);document.querySelector('.progress i').style.width=w+'%';
 for(const b of document.querySelectorAll('.bubble')){const k=b.dataset.repair,done=state.done[k];b.dataset.done=String(done);b.dataset.ready=String(canRepair(state,k));b.querySelector('span').textContent=done?'✓':INFO[k].icon;b.querySelector('small').textContent=done?'Fixed':state.repairs[k].cost+' 🪙';b.disabled=done;b.setAttribute('aria-label',INFO[k].name+(done?' repaired':' for '+state.repairs[k].cost+' coins'))}
 const won=completed(state);$('home-title').textContent=won?'A safe, warm home.':w>=60?'The cottage feels warmer already.':'A little warmth goes a long way.';
 $('home-text').textContent=won?'Every repair is complete!':'Tap a repair bubble to restore this part of the room.';$('victory').hidden=!won;$('work').hidden=won;$('next').hidden=state.index===COUNT-1;
 if(won){const prev=saved.records[state.index];if(!prev||state.moves<prev.moves){saved.records[state.index]={moves:state.moves,earned:state.earned};persist()}}
 if(view!=='work')return;
 const k=state.selected,o=order(state);$('order-title').textContent=INFO[k].name;$('order-cost').textContent='Repair: '+state.repairs[k].cost+' coins · Need '+Math.max(0,state.repairs[k].cost-state.coins)+' more';
 $('order-icon').textContent=icon(o.type,o.tier);$('order-name').textContent=MATERIAL[o.type][o.tier-1]+' · Tier '+o.tier;$('order-reward').textContent='Deliver for '+o.reward+' coins (higher tiers earn more)';
 for(let i=0;i<SIZE;i++){const b=tiles[i],item=state.board[i];b.dataset.filled=String(!!item);b.dataset.type=item?.type||'';b.dataset.tier=item?.tier||'';b.dataset.match=String(matching(state,i));b.classList.toggle('selected',i===selected);b.classList.remove('fresh');if(i===fresh)b.classList.add('fresh');b.setAttribute('aria-label',item?MATERIAL[item.type][item.tier-1]+' tier '+item.tier:'Empty tile');b.firstElementChild.textContent=item?icon(item.type,item.tier):'';b.lastElementChild.textContent=item?item.tier:'';b.lastElementChild.hidden=!item}
 for(const b of sourceButtons){b.classList.toggle('recommended',b.dataset.type===o.type);b.disabled=state.board.every(Boolean)}
 $('deliver').disabled=!state.board.some((_,i)=>matching(state,i));$('recycle').disabled=selected<0||!state.board[selected];$('restore').disabled=!canRepair(state);$('restore').textContent=canRepair(state)?'Restore now · '+state.repairs[k].cost+' coins':'Restore · '+Math.max(0,state.repairs[k].cost-state.coins)+' more coins';
}
function layout(){if(view!=='work')return;const r=document.querySelector('.board-wrap').getBoundingClientRect();const gap=innerHeight<=430?2:3,padding=innerHeight<=430?10:14;const size=Math.max(13,Math.floor(Math.min(58,(r.width-padding-4*gap)/5,(r.height-padding-4*gap)/5)));board.style.setProperty('--cell',size+'px');ghost.style.setProperty('--ghost-size',size+'px')}
function show(next){cancelGesture();view=next;$('home-view').hidden=next!=='home';$('work-view').hidden=next!=='work';selected=-1;render();requestAnimationFrame(layout)}
function load(index,reset=false){cancelGesture();state=restore(index,reset?null:saved.rounds[index]);persist();show('home')}
function repairNow(k){if(repair(state,k)){persist();show('home');fx.emit(completed(state)?'complete':'match',$('scene'));return true}return false}
function openWork(k){if(state.done[k])return;if(canRepair(state,k)){repairNow(k);return}selectRepair(state,k);persist();show('work');message('Merge identical materials to fill the order.')}
function drop(a,b){const result=transfer(state,a,b);if(result==='invalid'){selected=state.board[a]?a:-1;render();message('Merge two identical materials of the same tier.');fx.emit('blocked',board,{particles:false});return}selected=b;persist();render(b);message(result==='merge'?'Merged! '+MATERIAL[state.board[b].type][state.board[b].tier-1]:'Moved.');fx.emit(result==='merge'?'match':'select',tiles[b],{particles:result==='merge'})}
function tap(i){if(i===selected){selected=-1;render();return}if(selected>=0&&(!state.board[i]||(state.board[selected]?.type===state.board[i]?.type&&state.board[selected]?.tier===state.board[i]?.tier))){drop(selected,i);return}selected=state.board[i]?i:-1;render();fx.emit('select',tiles[i],{particles:false})}
for(let i=0;i<SIZE;i++){const b=document.createElement('button');b.type='button';b.className='tile';b.dataset.index=i;const e=document.createElement('span'),mark=document.createElement('small');mark.className='tier';b.append(e,mark);b.addEventListener('click',e=>{if(e.detail===0&&!tracking)tap(i)});board.append(b);tiles.push(b)}
for(const t of TYPES){const b=document.createElement('button');b.className='supplier';b.dataset.type=t;b.innerHTML=icon(t,1)+'<small>'+MATERIAL[t][0]+'</small>';b.onclick=()=>{const i=make(state,t);if(i<0){message('Board full. Select a tile and recycle it.');return}selected=i;persist();render(i);message('New '+MATERIAL[t][0].toLowerCase()+'.');fx.emit('select',tiles[i],{particles:false})};$('sources').append(b);sourceButtons.push(b)}
function hit(x,y){const el=document.elementFromPoint(x,y)?.closest?.('.tile');return el&&board.contains(el)?Number(el.dataset.index):-1}
function begin(id,x,y,kind){if(tracking||view!=='work')return false;const i=hit(x,y);if(i<0)return false;tracking={id,kind,index:i,x,y,moved:false};return true}
function advance(x,y){if(!tracking)return;const t=tracking;if(!t.moved&&Math.hypot(x-t.x,y-t.y)>5)t.moved=true;if(t.moved&&state.board[t.index]){ghost.hidden=false;ghost.textContent=icon(state.board[t.index].type,state.board[t.index].tier);ghost.style.left=x+'px';ghost.style.top=y+'px'}}
function finish(x,y){if(!tracking)return;const t=tracking;tracking=null;ghost.hidden=true;const j=hit(x,y);if(t.moved){if(j>=0&&j!==t.index&&state.board[t.index])drop(t.index,j);else render()}else tap(t.index)}
function cancelGesture(){tracking=null;ghost.hidden=true}
board.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;if(!begin(e.pointerId,e.clientX,e.clientY,'pointer'))return;e.preventDefault();try{board.setPointerCapture(e.pointerId)}catch{}});
board.addEventListener('pointermove',e=>{if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){e.preventDefault();advance(e.clientX,e.clientY)}});
board.addEventListener('pointerup',e=>{if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){e.preventDefault();finish(e.clientX,e.clientY);try{board.releasePointerCapture(e.pointerId)}catch{}}});function pointerCancel(e){if(tracking?.kind==='pointer'&&tracking.id===e.pointerId)cancelGesture()}
board.addEventListener('pointercancel',pointerCancel);board.addEventListener('lostpointercapture',pointerCancel);
const touchOptions={capture:true,passive:false};
board.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();const t=e.changedTouches[0];if(t)begin(t.identifier,t.clientX,t.clientY,'touch')},touchOptions);
document.addEventListener('touchmove',e=>{if(tracking?.kind!=='touch')return;if(e.cancelable)e.preventDefault();const t=[...e.touches].find(t=>t.identifier===tracking.id);if(t)advance(t.clientX,t.clientY)},touchOptions);
document.addEventListener('touchend',e=>{if(tracking?.kind!=='touch')return;const t=[...e.changedTouches].find(t=>t.identifier===tracking.id);if(t){if(e.cancelable)e.preventDefault();finish(t.clientX,t.clientY)}},touchOptions);
document.addEventListener('touchcancel',e=>{if(tracking?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===tracking.id))cancelGesture()},touchOptions);
window.addEventListener('blur',cancelGesture);window.addEventListener('pagehide',()=>{cancelGesture();persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture()});
$('deliver').onclick=()=>{const i=selected>=0&&matching(state,selected)?selected:state.board.findIndex((_,i)=>matching(state,i));const amount=deliver(state,i);if(amount){selected=-1;persist();render();message('+'+amount+' coins! '+(canRepair(state)?'Ready to restore.':'Another order will help.'));fx.emit('match',board)}};
$('recycle').onclick=()=>{if(recycle(state,selected)){selected=-1;persist();render();message('Piece returned to the supply crate.')}};
$('restore').onclick=()=>repairNow(state.selected);$('back').onclick=()=>show('home');
for(const b of document.querySelectorAll('.bubble'))b.onclick=()=>openWork(b.dataset.repair);
$('work').onclick=()=>openWork(REPAIRS.find(k=>!state.done[k])||'wall');
$('help').onclick=()=>$('help-dialog').showModal();$('choose').onclick=()=>{$('level').value=state.index+1;$('summary').textContent=Object.keys(saved.records).length+' of '+COUNT+' cottages restored.';$('choose-dialog').showModal()};
$('go').onsubmit=e=>{e.preventDefault();const i=Number($('level').value)-1;if(Number.isInteger(i)&&i>=0&&i<COUNT){$('choose-dialog').close();load(i)}};$('daily').onclick=()=>{$('choose-dialog').close();load(dailyIndex(new Date()))};$('surprise').onclick=()=>{$('choose-dialog').close();load(Math.floor(Math.random()*COUNT))};$('replay').onclick=()=>load(state.index,true);$('next').onclick=()=>load(Math.min(COUNT-1,state.index+1));
new ResizeObserver(layout).observe(puzzle);load(saved.index);
function frame(t){if(view==='home'){if(t-lastAmbient>500){lastAmbient=t;try{ambient=readEffects(localStorage).particles&&!matchMedia('(prefers-reduced-motion: reduce)').matches}catch{ambient=true}}draw(ctx,cv,state,t,ambient)}requestAnimationFrame(frame)}requestAnimationFrame(frame)
