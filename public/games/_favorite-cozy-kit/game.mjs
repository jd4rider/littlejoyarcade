import {byId} from './models.mjs';
import {objectArt,sceneBackdrop} from './art.mjs?v=1.1.0';
import {createEffects} from '../_effects/effects.mjs?v=1';
const root=document.querySelector('main'),m=byId[document.body.dataset.game],$=id=>document.getElementById(id);
if(!m)throw new Error('Unknown game');
const key='lja:'+m.id+':v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.body.style.setProperty('--accent',m.a);document.body.style.setProperty('--deep',m.b);document.title=m.name+' • Little Joy Arcade';
root.innerHTML=`<header><div class="brand"><span class="emblem">${m.emoji}</span><div><h1>${esc(m.name)}</h1><small>COZY CORNER · LITTLE JOY ARCADE</small></div></div><button id="level-choose">Level 1 ⌄</button></header><div class="hud" id="hud"></div><div class="progress" aria-label="Level progress" role="progressbar"><i></i></div><div class="workspace" id="workspace"><div class="board-wrap" id="board-wrap"><div class="scene-backdrop" aria-hidden="true"></div><div class="board" id="board" role="group" aria-label="Play area"></div></div><section class="work" id="work" aria-label="Workshop"></section></div><div class="status" role="status" id="status"></div><footer><button id="retry">↻ Retry</button><button id="help">How to play</button><button id="next" class="next" hidden>Next level ›</button></footer><dialog id="help-dialog"><h2>${esc(m.name)}</h2><p>${esc(m.rules)}</p><p>Free numbered levels, daily challenge and local saves. Use Tab/Enter or the touchscreen; there is no waiting or ad break.</p><form method="dialog"><button>Back to game</button></form></dialog><dialog id="level-dialog"><h2>Choose a level</h2><p id="record"></p><form id="choose-form"><label>Level (1–${m.levels})<input id="number" type="number" min="1" max="${m.levels}" inputmode="numeric" required></label><button>Play level</button></form><button id="daily">Daily puzzle</button><button id="surprise">Surprise me</button><form method="dialog"><button>Close</button></form></dialog>`;
const board=$('board'),wrap=$('board-wrap'),scene=wrap.querySelector('.scene-backdrop'),work=$('work'),fx=createEffects({host:root.querySelector('header')});
const sceneLabels={'alpine-parcel-porter':'MOUNTAIN MAIL ROUTE','lantern-laundry-line':'SUNNY CLOTHESLINES','acorn-attic-renewal':'SALVAGE WORKSHOP','willow-tea-tray':'GARDEN TEAHOUSE','mossy-window-irrigation':'GLASSHOUSE WATERWORKS','waffle-wagon-orders':'BREAKFAST PANTRY','moonbeam-pet-motel':'LITTLE BED & BREAKFAST','lemon-bower-stand':'SUNNY MARKET STALL','paper-boat-postroom':'RIVERSIDE SHIPPING DOCK','winter-loom-studio':'PATCHWORK ATELIER','sunny-slope-sorter':'ORCHARD SORTING BELT','tideline-cottage-revival':'SEASIDE RESTORATION','mushroom-stall-rush':'WOODLAND MARKET','sparrow-blossom-pollinator':'BUDDING GREENHOUSE','pebble-florist-bouquet':'FLORIST POTTING TABLE','clover-railway-shunter':'RAILWAY SIDING YARD','dusk-bakery-oven':'WARM BAKING STUDIO','honey-jar-exchange':'HONEY WEIGHING COUNTER','feather-fair-balance':'FESTIVAL DECORATIONS','otter-curio-scrub':'MUSEUM CLEANING TRAIL'};
root.querySelector('.brand small').textContent=sceneLabels[m.id];
const mark=objectArt({id:'header'}, {icon:m.emoji,color:2},0,{});
if(mark)root.querySelector('.emblem').innerHTML=mark;
const syncMotion=()=>document.body.toggleAttribute('data-calm-motion',!fx.particlesEnabled());
root.querySelector('lja-effects')?.shadowRoot?.addEventListener('change',syncMotion);
window.addEventListener('storage',syncMotion);window.matchMedia?.('(prefers-reduced-motion: reduce)')?.addEventListener?.('change',syncMotion);syncMotion();
const ghost=document.createElement('div');ghost.className='ghost';ghost.hidden=true;document.body.append(ghost);
let state,tracking=null,saved={level:0,rounds:{},records:{}},currentLevel=0,currentView,sceneSource='';
try{let p=JSON.parse(localStorage.getItem(key));if(p&&Number.isInteger(p.level)&&p.level>=0&&p.level<m.levels&&p.rounds&&typeof p.rounds==='object'&&p.records&&typeof p.records==='object')saved=p}catch{}
function persist(){saved.level=currentLevel;saved.rounds[currentLevel]=state;if(state.won)saved.records[currentLevel]=true;try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
function load(l,reset=false){cancel();document.querySelectorAll('.scene-flight').forEach(n=>n.remove());currentLevel=l;const p=saved.rounds[l];state=!reset&&p?.l===l&&typeof p.won==='boolean'&&typeof p.moves==='number'?p:m.make(l);if(!state.msg)state.msg=m.tagline;render()}
function tile(c,i,art=false){let tag=art?'div':'button';return `<${tag} class="${art?'art-tile':'tile'}" data-kind="${esc(c.kind)}" data-color="${esc(c.color)}" ${art?'':`data-act="c:${i}" data-index="${i}" aria-label="${esc(c.icon+' '+c.label)}" ${c.selected?'aria-pressed="true"':'aria-pressed="false"'} ${state.won||state.failed||c.disabled?'disabled':''}`}><span class="glyph">${objectArt(m,c,i,state,art)||esc(c.icon)}</span><small>${esc(c.detail||c.label)}${c.detail?' · '+esc(c.label):''}</small>${c.stack?`<span class="count">${c.stack}</span>`:''}</${tag}>`}
function render(focus){const v=m.view(state);currentView=v;const sceneHtml=sceneBackdrop(m,state);if(sceneSource!==sceneHtml){scene.innerHTML=sceneHtml;sceneSource=sceneHtml}
 $('level-choose').textContent='Level '+(currentLevel+1)+' ⌄';$('level-choose').setAttribute('aria-label','Choose level '+(currentLevel+1)+' of '+m.levels);$('hud').innerHTML=v.stats.map(([n,t])=>`<div class="stat"><small>${esc(n)}</small><b>${esc(t)}</b></div>`).join('');
 const progress=root.querySelector('.progress');progress.firstElementChild.style.width=(100*Math.max(0,Math.min(1,v.progress||0)))+'%';progress.setAttribute('aria-valuenow',Math.round((v.progress||0)*100));
 board.style.setProperty('--cols',v.cols);board.style.setProperty('--rows',Math.max(1,Math.ceil(v.cells.length/v.cols)));if(tracking&&v.trace&&board.children.length===v.cells.length){const next=document.createElement('div');next.innerHTML=v.cells.map((c,i)=>tile(c,i)).join('');for(let i=0;i<next.children.length;i++){const old=board.children[i],replacement=next.children[i];for(const attr of [...old.attributes])if(!replacement.hasAttribute(attr.name))old.removeAttribute(attr.name);for(const attr of replacement.attributes)old.setAttribute(attr.name,attr.value);old.innerHTML=replacement.innerHTML}}else board.innerHTML=v.cells.map((c,i)=>tile(c,i)).join('');
 work.innerHTML=(v.art?.length?`<div class="art" style="--artcols:${v.artCols||Math.min(5,v.art.length)}" ${v.artCols?'data-small':''}>${v.art.map((c,i)=>tile(c,i,true)).join('')}</div>`:'')+(v.actions?.length?`<div class="controls">${v.actions.map(a=>`<button data-act="${esc(a.id)}" ${state.won||state.failed||a.disabled?'disabled':''}>${esc(a.label)}</button>`).join('')}</div>`:'');
 $('workspace').toggleAttribute('data-side',!!work.children.length);$('status').textContent=state.msg||m.tagline;$('status').className='status'+(state.won?' win':state.failed?' blocked':'');$('next').hidden=!state.won;
 if(focus)root.querySelector('[data-act="'+CSS.escape(focus)+'"]:not(:disabled)')?.focus({preventScroll:true});layout();persist();
}
function layout(){if(!currentView)return;const r=wrap.getBoundingClientRect(),rows=Math.max(1,Math.ceil(currentView.cells.length/currentView.cols)),cols=currentView.cols;const gap=innerHeight<=400?2:4,pad=innerHeight<=400?10:14;let size=Math.max(9,Math.min(90,Math.floor((r.width-pad-(cols-1)*gap)/cols),Math.floor((r.height-pad-(rows-1)*gap)/rows)));board.style.setProperty('--cell',size+'px');board.style.setProperty('--board-width',(cols*size+(cols-1)*gap+pad)+'px');board.style.setProperty('--board-height',(rows*size+(rows-1)*gap+pad)+'px')}
const noMotion=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
function capture(el){if(!el)return null;const glyph=el.querySelector('.glyph')||el,r=glyph.getBoundingClientRect();return {html:glyph.innerHTML,x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}}
const card=i=>board.querySelector('[data-index="'+i+'"]'),artCard=i=>work.querySelectorAll('.art-tile')[i];
function glide(from,points,{duration=420,delay=0,wake=false,fade=false,rotate=0}={}){
 if(!from||!points.length||noMotion()||!from.w||!from.h)return;
 const el=document.createElement('div');el.className='scene-flight'+(wake?' wake':'');el.setAttribute('aria-hidden','true');
 Object.assign(el.style,{left:(from.x-from.w/2)+'px',top:(from.y-from.h/2)+'px',width:from.w+'px',height:from.h+'px'});el.innerHTML='<div class="glyph">'+from.html+'</div>';document.body.append(el);
 const frames=[{transform:'translate(0,0) scale(1)',opacity:1},...points.map((p,i)=>({transform:'translate('+(p.x-from.x)+'px,'+(p.y-from.y)+'px) rotate('+rotate*(i+1)/points.length+'deg) scale('+(i===points.length-1&&fade?.66:1)+')',opacity:i===points.length-1&&fade?0:1}))];
 // WAAPI never delays model changes, pointer events, or progress saving.
 if(el.animate){let anim=el.animate(frames,{duration,delay,fill:'both',easing:'linear'});anim.onfinish=()=>el.remove();anim.oncancel=()=>el.remove()}
 else el.remove();
 setTimeout(()=>el.remove(),duration+delay+120);
 const flights=document.querySelectorAll('.scene-flight');for(let i=0;i<flights.length-24;i++)flights[i].remove();
}
function pathBetween(old,a,b){const queue=[[a]],seen=new Set([a]);for(const route of queue){let i=route.at(-1);if(i===b)return route;for(const j of [i%4?i-1:-1,i%4===3?-1:i+1,i>=4?i-4:-1,i<12?i+4:-1])if(j>=0&&!seen.has(j)&&(!old.board[j]||j===b)){seen.add(j);queue.push([...route,j])}}return []}
function visualMove(a,old,prev,out){
 if(out==='blocked'||out==='select'||noMotion())return;
 const i=a.startsWith('c:')?Number(a.slice(2)):-1,after=currentView,selected=old.sel;
 const from=i>=0?prev.cells[i]:null,point=j=>capture(card(j)),artPoint=j=>capture(artCard(j));
 if(m.id==='paper-boat-postroom'&&old.shipped!==state.shipped&&selected>=0&&i>=0){
  const route=pathBetween(old,selected,i),cargo=prev.cells[selected],vessel=prev.cells[i];
  if(cargo&&vessel&&route.length>1){const points=route.slice(1).map(j=>prev.cells[j]).filter(Boolean),duration=Math.max(300,Math.min(780,route.length*105));
   glide(cargo,points,{duration});const b=board.getBoundingClientRect(),exitX=vessel.x<b.x+b.width/2?b.x+8:b.right-8;
   glide(vessel,[{x:vessel.x,y:vessel.y},{x:exitX,y:vessel.y-8},{x:exitX,y:Math.max(b.top+4,vessel.y-32)}],{duration:620,delay:duration-60,wake:true,fade:true,rotate:8});
   return;
  }
 }
 if(m.id==='alpine-parcel-porter'&&old.walk!==state.walk){glide(prev.cells[old.walk],state.trail.slice(1).map(j=>prev.cells[j]).filter(Boolean),{duration:Math.min(650,state.trail.length*95)});return}
 if(m.id==='willow-tea-tray'&&i>=0){const target=artPoint(0);if(target)glide(from,[target],{duration:360,fade:true,rotate:18});return}
 if(m.id==='waffle-wagon-orders'&&old.turn!==state.turn){const t=artPoint(0);if(t){glide(prev.cells[selected],[t],{duration:340,fade:true});glide(from,[t],{duration:400,fade:true})}return}
 if(m.id==='lemon-bower-stand'&&a==='buy'&&state.stock>old.stock){const t=point(state.stock-1);if(t&&prev.art[0])glide({...prev.art[0],html:t.html},[t],{duration:310,fade:true});return}
 if(m.id==='lemon-bower-stand'&&a==='open'&&state.hour!==old.hour){const guest=artPoint(1);for(let k=state.stock;k<old.stock;k++)glide(prev.cells[k],[guest].filter(Boolean),{duration:320,delay:35*k,fade:true});return}
 if(m.id==='sunny-slope-sorter'&&a==='release'&&old.queue.length!==state.queue.length){const k=state.last,t=point(k);if(t&&prev.art[0]){const mid=prev.art[k<2?2:3];glide(prev.art[0],[prev.art[1],mid,t].filter(Boolean),{duration:580,rotate:240,fade:true})}return}
 if(m.id==='dusk-bakery-oven'&&i>=0){const k=state.ovens.findIndex(o=>o?.i===i);if(k>=0)glide(from,[artPoint(k)].filter(Boolean),{fade:true});return}
 if(m.id==='dusk-bakery-oven'&&a==='tick'){old.ovens.forEach((o,k)=>{if(o&&!state.ovens[k])glide(prev.art[k],[point(o.i)].filter(Boolean),{duration:360,fade:true})});return}
 if(m.id==='pebble-florist-bouquet'&&i>=0){glide(from,[point(old.board.indexOf(null))].filter(Boolean));return}
 if(m.id==='feather-fair-balance'&&a.startsWith('put:')&&selected>=0){glide(prev.cells[selected],[artPoint(Number(a.slice(4)))].filter(Boolean),{duration:360,fade:true});return}
 if(m.id==='acorn-attic-renewal'&&a==='deliver'&&selected>=0){const k=state.done.findIndex((v,j)=>v&&!old.done[j]);glide(prev.cells[selected],[artPoint(k)].filter(Boolean),{fade:true});return}
 if(m.id==='honey-jar-exchange'&&a==='send'&&old.turn!==state.turn){for(const j of old.selected)glide(prev.cells[j],[artPoint(1)].filter(Boolean),{duration:350,fade:true});return}
 if(m.id==='tideline-cottage-revival'&&i>=0){glide(from,[{x:root.querySelector('.hud').getBoundingClientRect().left+root.querySelector('.hud').clientWidth/2,y:root.querySelector('.hud').getBoundingClientRect().top+18}],{duration:330,fade:true});return}
 if(m.id==='mushroom-stall-rush'&&i>=0&&state.served.length>old.served.length){card(i)?.classList.add('reveal');return}
 if(m.id==='tideline-cottage-revival'&&a.startsWith('fix:')){artCard(Number(a.slice(4)))?.classList.add('reveal');return}
 if(m.id==='otter-curio-scrub'&&old.at!==state.at){glide(prev.cells[old.at],[point(state.at)].filter(Boolean),{duration:170,fade:true});return}
 if(selected>=0&&i>=0&&selected!==i&&m.drag){glide(prev.cells[selected],[point(i)].filter(Boolean),{duration:300,fade:true});}
 if(m.id==='mossy-window-irrigation'||m.id==='sparrow-blossom-pollinator'||m.id==='winter-loom-studio'){
  after.cells.forEach((c,j)=>{if(c.icon!==prev.view.cells[j]?.icon||c.kind!==prev.view.cells[j]?.kind)card(j)?.classList.add('reveal')})
 }
}
function apply(a,{focus=false,showFx=true}={}){if(state.won||state.failed)return false;const el=root.querySelector('[data-act="'+CSS.escape(a)+'"]');if(!el||el.disabled)return false;
 const b=el.getBoundingClientRect(),old=state.moves,prevState=structuredClone(state),prev={view:currentView,cells:[...board.children].map(capture),art:[...work.querySelectorAll('.art-tile')].map(capture)},out=m.step(state,a);if(out!=='blocked'&&state.moves===old)state.moves++;render(focus?a:null);if(out==='blocked')$('status').classList.add('blocked');else if(a.startsWith('c:'))board.querySelector('[data-act="'+CSS.escape(a)+'"]')?.classList.add('bump');if(showFx)visualMove(a,prevState,prev,out);if(showFx)fx.emit(out||'match',{x:b.x+b.width/2,y:b.y+b.height/2},{particles:out!=='select'});return out!=='blocked'}
function hit(x,y){const el=document.elementFromPoint(x,y)?.closest?.('.tile');return el&&board.contains(el)&&!el.disabled?Number(el.dataset.index):-1}
function begin(id,x,y,kind){if(tracking||state.won||state.failed)return false;let i=hit(x,y);if(i<0)return false;tracking={id,x,y,kind,i,moved:false,last:i};if(currentView.trace){if(i!==state.at)apply('c:'+i,{showFx:false});tracking.last=i}return true}
function advance(x,y){if(!tracking)return;let t=tracking;if(!t.moved&&Math.hypot(x-t.x,y-t.y)>5)t.moved=true;if(currentView.trace){let i=hit(x,y);if(i>=0&&i!==t.last){t.last=i;apply('c:'+i)}}else if(m.drag&&t.moved){if(ghost.hidden){const c=currentView.cells[t.i];ghost.innerHTML=c?(objectArt(m,c,t.i,state)||esc(c.icon)):'';ghost.hidden=false;}ghost.style.left=x+'px';ghost.style.top=y+'px'}}
function finish(x,y){if(!tracking)return;const t=tracking,j=hit(x,y);tracking=null;ghost.hidden=true;
 if(currentView.trace){if(j>=0&&j!==t.last)apply('c:'+j);return}
 if(t.moved&&m.drag){if(j>=0&&j!==t.i){if(m.id==='alpine-parcel-porter')apply('c:'+j);else{if(state.sel>=0&&state.sel!==t.i)state.sel=-1;if(state.sel!==t.i)apply('c:'+t.i,{showFx:false});apply('c:'+j)}}}else if(j===t.i||(!t.moved&&j>=0))apply('c:'+t.i)}
function cancel(){tracking=null;ghost.hidden=true}
board.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;if(begin(e.pointerId,e.clientX,e.clientY,'pointer')){e.preventDefault();try{board.setPointerCapture(e.pointerId)}catch{}}});board.addEventListener('pointermove',e=>{if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){e.preventDefault();advance(e.clientX,e.clientY)}});board.addEventListener('pointerup',e=>{if(tracking?.kind==='pointer'&&tracking.id===e.pointerId){e.preventDefault();finish(e.clientX,e.clientY);try{board.releasePointerCapture(e.pointerId)}catch{}}});function pointerCancel(e){if(tracking?.kind==='pointer'&&tracking.id===e.pointerId)cancel()}board.addEventListener('pointercancel',pointerCancel);board.addEventListener('lostpointercapture',pointerCancel);
const touch={capture:true,passive:false};board.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();let t=e.changedTouches[0];if(t)begin(t.identifier,t.clientX,t.clientY,'touch')},touch);
document.addEventListener('touchmove',e=>{if(tracking?.kind!=='touch')return;if(e.cancelable)e.preventDefault();let t=[...e.touches].find(t=>t.identifier===tracking.id);if(t)advance(t.clientX,t.clientY)},touch);
document.addEventListener('touchend',e=>{if(tracking?.kind!=='touch')return;let t=[...e.changedTouches].find(t=>t.identifier===tracking.id);if(t){if(e.cancelable)e.preventDefault();finish(t.clientX,t.clientY)}},touch);
document.addEventListener('touchcancel',e=>{if(tracking?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===tracking.id))cancel()},touch);
root.addEventListener('click',e=>{let b=e.target.closest('button[data-act]');if(b&&!b.disabled&&(!board.contains(b)||e.detail===0))apply(b.dataset.act,{focus:e.detail===0})});
root.addEventListener('keydown',e=>{if(!e.target.matches('.tile')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();let i=Number(e.target.dataset.index),delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-currentView.cols,ArrowDown:currentView.cols}[e.key];board.querySelector('[data-index="'+(i+delta)+'"]:not(:disabled)')?.focus({preventScroll:true})});
window.addEventListener('blur',cancel);window.addEventListener('pagehide',()=>{cancel();persist()});document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
$('retry').onclick=()=>load(currentLevel,true);$('next').onclick=()=>load((currentLevel+1)%m.levels,true);$('help').onclick=()=>$('help-dialog').showModal();$('level-choose').onclick=()=>{$('number').value=currentLevel+1;$('record').textContent=Object.keys(saved.records).length+' of '+m.levels+' levels cleared.';$('level-dialog').showModal()};
$('choose-form').onsubmit=e=>{e.preventDefault();let l=Number($('number').value)-1;if(Number.isInteger(l)&&l>=0&&l<m.levels){$('number').blur();$('level-dialog').close();$('level-choose').focus({preventScroll:true});load(l)}};$('daily').onclick=()=>{$('level-dialog').close();load(Math.floor(Date.now()/864e5)%m.levels)};$('surprise').onclick=()=>{$('level-dialog').close();load(Math.floor(Math.random()*m.levels))};
new ResizeObserver(layout).observe(wrap);load(saved.level);
