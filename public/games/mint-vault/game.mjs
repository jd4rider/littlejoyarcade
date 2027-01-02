import {SAVE_KEY,LEVELS,NOTES,TRAYS,CAP,stageFor,fresh,restore,clone,action,moveCount,mergeable,complete,countGroups,runLength,hint,signature} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=2';
import {makeFallback} from './fallback.mjs';
const $=id=>document.getElementById(id),game=$('game'),board=$('board'),hits=$('hits');
const effects=createEffects({host:$('gear')}),motion=matchMedia('(prefers-reduced-motion: reduce)');
let profile;try{profile=restore(JSON.parse(localStorage.getItem(SAVE_KEY)))}catch{profile=fresh()}
let stage=stageFor(profile.level),scene=null,factory=null,selected=-1,hinted=null,pointer=null,busy=false,finished=false,toastTimer=0;
const fmt=n=>n.toLocaleString('en-US'),save=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(profile))}catch{}};
const btns=Array.from({length:TRAYS+1},(_,i)=>{let el=document.createElement('button');el.className='tray-hit'+(i===TRAYS?' reserve':'');el.type='button';el.dataset.tray=String(i===TRAYS?-1:i);hits.append(el);return el});
const btn=i=>btns[i===-1?TRAYS:i];
function overlay(i,r){let el=btn(i);el.style.left=r.x+'px';el.style.top=r.y+'px';el.style.width=r.w+'px';el.style.height=r.h+'px';if(i===-1){$('reserve-tag').style.left=(r.x+r.w/2)+'px';$('reserve-tag').style.top=Math.max(0,r.y-11)+'px'}}
function spotlight(txt,toast=false){$('instruction').textContent=txt;if(toast){$('toast').textContent=txt;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),1400)}}
function refresh(){
 const s=profile.state,g=countGroups(s),ready=s.trays.filter(mergeable).length,empty=s.trays.filter(a=>!a.length).length,total=s.merged.reduce((sum,n,i)=>sum+n*NOTES[i].value*CAP,0);
 $('vault').textContent=fmt(total);$('level-label').textContent=stage.theme+' · Level '+fmt(stage.id);
 $('progress-text').textContent=g+' / '+stage.groups+' stacks';$('progress-fill').style.width=(g/stage.groups*100)+'%';$('move-label').textContent=fmt(s.moves)+' moves';
 $('deal-count').textContent=s.reserve.length+' packet'+(s.reserve.length===1?'':'s');$('merge-count').textContent=ready+' ready';$('reserve-tag').textContent='DECK '+s.reserve.flat().length;
 $('deal').disabled=busy||finished||!s.reserve.length||!empty;$('merge').disabled=busy||finished||!ready;$('undo').disabled=busy||finished||!profile.history.length;$('hint').disabled=busy||finished;$('restart').disabled=busy||finished;$('levels').disabled=busy||finished;
 for(let i=0;i<TRAYS;i++){const a=s.trays[i],n=runLength(a),el=btn(i);el.setAttribute('aria-label','Tray '+(i+1)+', '+(a.length?a.length+' of '+CAP+' notes, top '+NOTES[a.at(-1)].name+' '+NOTES[a.at(-1)].value+', '+n+' matching'+(mergeable(a)?', ready to merge':''):'empty'));el.disabled=busy||finished;el.classList.toggle('selected',i===selected);el.classList.toggle('hinted',hinted?.from===i||hinted?.to===i);el.setAttribute('aria-pressed',String(i===selected))}
 let reserve=btn(-1);reserve.setAttribute('aria-label','Reserve deck, '+s.reserve.length+' packets. Tap to select then tap an empty tray.');reserve.disabled=busy||finished||!s.reserve.length;reserve.classList.toggle('selected',selected===TRAYS);reserve.classList.toggle('hinted',hinted?.kind==='deal');reserve.setAttribute('aria-pressed',String(selected===TRAYS));
 $('merge').classList.toggle('hinted',hinted?.kind==='merge');$('deal').classList.toggle('hinted',hinted?.kind==='deal');
 game.dataset.level=String(stage.id);game.dataset.moves=String(s.moves);game.dataset.merged=String(g);game.dataset.reserve=String(s.reserve.length);game.dataset.selected=String(selected);game.dataset.ready=String(ready);game.dataset.busy=String(busy);game.dataset.state=signature(s);game.dataset.finished=String(finished)
}
function draw(){scene?.draw(profile.state,selected<TRAYS?selected:-1,hinted)}
function rebuild(){
 if(scene){scene.dispose();const old=$('canvas');old.replaceWith(old.cloneNode(false));scene=null}
 try{if(!factory)throw Error('WebGL unavailable');scene=factory($('canvas'),overlay,stage.themeIndex,motion.matches);game.dataset.renderer='webgl'}catch(error){console.warn('Mint Vault fallback:',error?.message);const old=$('canvas');old.replaceWith(old.cloneNode(false));scene=makeFallback($('canvas'),overlay,stage.themeIndex);game.dataset.renderer='fallback'}
 draw();refresh()
}
function choose(i){selected=i;hinted=null;refresh();draw();effects.emit('select',btn(i===TRAYS?-1:i),{particles:false});
 if(i===TRAYS)spotlight('Choose an empty tray for the next packet.');else{const a=profile.state.trays[i];spotlight(a.length?'Move '+runLength(a)+' '+NOTES[a.at(-1)].name.toLowerCase()+' note'+(runLength(a)>1?'s':'')+' to a match or empty tray.':'Choose a stack, then this empty tray.')}
}
function checkDone(){if(!complete(profile.state))return false;finished=true;profile.best=Math.max(profile.best,profile.level);save();refresh();$('finish-detail').textContent=stage.groups+' stacks banked · '+fmt(profile.state.moves)+' moves';$('next').textContent=profile.level===LEVELS?'BACK TO VAULT 1':'NEXT VAULT ›';$('finish').hidden=false;$('next').focus({preventScroll:true});effects.emit('complete',$('finish'));return true}
async function perform(act){
 if(busy||finished)return false;
 const before=profile.state,result=action(before,act);if(!result){effects.emit('blocked',act.to!==undefined?btn(act.to):$('deal'));spotlight(act.kind==='move'?'Only matching front notes or an empty tray.':act.kind==='deal'?'Deal into an empty tray.':'Merge a full matching stack of five.',true);return false}
 busy=true;selected=-1;hinted=null;profile.history.push(clone(before));if(profile.history.length>30)profile.history.shift();profile.state=result.state;save();refresh();
 if(result.event.kind==='merge'){const n=result.event.groups.length;spotlight(n+' stack'+(n===1?'':'s')+' merged into the treasure chest!',true);effects.emit('complete',$('merge'))}
 else if(result.event.kind==='deal'){spotlight('Fresh packet dealt.');effects.emit('match',btn(result.event.to))}
 else {spotlight('Nice! '+result.event.notes.length+' note'+(result.event.notes.length>1?'s':'')+' moved.');effects.emit('match',btn(result.event.to),{particles:false})}
 try{await scene.animate(before,profile.state,result.event,motion.matches)}catch{draw()}
 busy=false;refresh();draw();checkDone();return true
}
function pick(i){
 if(busy||finished)return;
 const s=profile.state;
 if(i===-1){if(!s.reserve.length)return;if(selected===TRAYS){selected=-1;hinted=null;refresh();draw();spotlight('Move matching front notes into one tray.')}else choose(TRAYS);return}
 if(selected===TRAYS){if(!s.trays[i].length){void perform({kind:'deal',to:i});return}spotlight('Choose an empty tray to deal.',true);return}
 if(selected>=0&&selected!==i){if(moveCount(s.trays,selected,i)){void perform({kind:'move',from:selected,to:i});return}
  if(!s.trays[i].length){spotlight('Pick a stack with notes first.',true);return}
  choose(i);return
 }
 if(selected===i){selected=-1;hinted=null;draw();refresh();spotlight('Move matching front notes into one tray.');return}
 if(s.trays[i].length)choose(i);else{selected=-1;hinted=null;spotlight('Tap a stack first, then this empty tray.',true);draw();refresh()}
}
for(let el of btns)el.addEventListener('click',e=>{if(e.detail===0)pick(Number(el.dataset.tray))});
function atPoint(x,y){const el=document.elementFromPoint(x,y)?.closest('[data-tray]');return el&&hits.contains(el)?Number(el.dataset.tray):null}
function clearPointer(){const p=pointer;pointer=null;if(p)try{board.releasePointerCapture(p.id)}catch{}$('drag-badge').hidden=true;game.dataset.dragging='false'}
board.addEventListener('pointerdown',e=>{
 if(busy||finished||pointer||e.button!==0)return;let i=atPoint(e.clientX,e.clientY);if(i===null)return;e.preventDefault();pointer={id:e.pointerId,start:i,x:e.clientX,y:e.clientY,moved:false};try{board.setPointerCapture(e.pointerId)}catch{}game.dataset.dragging='true'
});
board.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;e.preventDefault();
 if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8&&!pointer.moved){pointer.moved=true;if(pointer.start===-1&&profile.state.reserve.length)choose(TRAYS);else if(pointer.start>=0&&profile.state.trays[pointer.start].length)choose(pointer.start);else return}
 if(pointer.moved&&selected>=0){const bb=board.getBoundingClientRect(),badge=$('drag-badge');badge.hidden=false;badge.style.left=Math.max(25,Math.min(bb.width-25,e.clientX-bb.left))+'px';badge.style.top=Math.max(26,Math.min(bb.height,e.clientY-bb.top))+'px';badge.textContent=selected===TRAYS?'Deal packet':runLength(profile.state.trays[selected])+' × '+NOTES[profile.state.trays[selected].at(-1)].value}
});
board.addEventListener('pointerup',e=>{
 if(pointer?.id!==e.pointerId)return;e.preventDefault();let p=pointer,end=atPoint(e.clientX,e.clientY);clearPointer();
 if(p.moved){if(end!==null&&end!==p.start)pick(end);else if(end===null){selected=-1;draw();refresh();spotlight('Move canceled.')}}else if(end===p.start)pick(p.start)
});
for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(pointer?.id!==e.pointerId)return;clearPointer();selected=-1;hinted=null;draw();refresh();spotlight('Move canceled.')});
window.addEventListener('blur',clearPointer);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPointer()});window.addEventListener('pagehide',save);board.addEventListener('contextmenu',e=>e.preventDefault());
$('deal').onclick=()=>{const i=hinted?.kind==='deal'&&!profile.state.trays[hinted.to].length?hinted.to:profile.state.trays.findIndex(a=>!a.length);if(i>=0)void perform({kind:'deal',to:i})};$('merge').onclick=()=>void perform({kind:'merge'});
$('undo').onclick=()=>{if(busy||finished||!profile.history.length)return;profile.state=profile.history.pop();selected=-1;hinted=null;save();draw();refresh();spotlight('Last action undone.');effects.emit('select',$('undo'),{particles:false})};
$('hint').onclick=()=>{if(busy||finished)return;hinted=hint(profile.state,stage);selected=-1;refresh();draw();if(!hinted){spotlight('Try Undo or Restart to recover a path.',true);return}
 spotlight(hinted.kind==='move'?'Try tray '+(hinted.from+1)+' → tray '+(hinted.to+1)+'.':hinted.kind==='deal'?'Tap deck, then tray '+(hinted.to+1)+'.':'Press Merge to bank the complete stacks.',true);effects.emit('select',$('hint'),{particles:false})
};
function loadLevel(id){if(busy)return;clearPointer();profile.level=Math.min(LEVELS,Math.max(1,Math.trunc(id)||1));stage=stageFor(profile.level);profile.state=clone(stage.initial);profile.history=[];selected=-1;hinted=null;finished=false;$('finish').hidden=true;save();rebuild();spotlight('Move matching front notes into one tray.');effects.emit('select',$('board'),{particles:false})}
$('restart').onclick=()=>loadLevel(profile.level);$('replay').onclick=()=>loadLevel(profile.level);$('next').onclick=()=>loadLevel(profile.level<LEVELS?profile.level+1:1);
$('levels').onclick=()=>{$('level-number').value=profile.level;$('level-picker').showModal()};$('level-go').onclick=()=>{const n=$('level-number');if(!n.reportValidity())return;$('level-picker').close();loadLevel(Number(n.value))};
window.addEventListener('keydown',e=>{
 if(e.target?.closest?.('input,dialog')||busy||finished)return;
 if(e.code==='KeyD'){$('deal').click();e.preventDefault()}else if(e.code==='KeyM'){$('merge').click();e.preventDefault()}else if(e.code==='KeyZ'){$('undo').click();e.preventDefault()}else if(e.code==='KeyH'){$('hint').click();e.preventDefault()}
 if(e.target?.classList?.contains('tray-hit')&&e.code.startsWith('Arrow')){let i=Number(e.target.dataset.tray);let delta=e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:e.code==='ArrowUp'?-5:5;btn(Math.min(TRAYS-1,Math.max(-1,i+delta))).focus({preventScroll:true});e.preventDefault()}
});
try{({makeScene:factory}=await import('./scene.mjs'))}catch{}
rebuild();checkDone();
