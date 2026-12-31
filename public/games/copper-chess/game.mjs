import * as E from './engine.mjs';
import {pieceSvg} from './pieces.mjs?v=1.2.0';
import {createSoundscape,profileFor,readSoundscape,writeSoundscape,soundscapeKey} from '../_effects/soundscape.mjs?v=1';
const $=id=>document.getElementById(id),h=(tag,cls,text='')=>{let e=document.createElement(tag);e.className=cls||'';e.textContent=text;return e};
const key=document.body.dataset.key,clone=x=>JSON.parse(JSON.stringify(x)),prefsKey='lja:copper-chess:settings:v1';
let x={s:E.initial(),history:[],mode:'solo',difficulty:'novice'},selected=null,timer=0,lastMove=null,returnFocus=false;
let prefs={sound:true,particles:true,animation:true};
try{
 let v=JSON.parse(localStorage.getItem(key));
 if(v?.s?.b?.length===64&&Array.isArray(v.history)&&['solo','two'].includes(v.mode)){
  x={...x,...v,difficulty:E.difficulties.includes(v.difficulty)?v.difficulty:'novice'};
 }
 let p=JSON.parse(localStorage.getItem(prefsKey));for(let k of Object.keys(prefs))if(typeof p?.[k]==='boolean')prefs[k]=p[k];
}catch{}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cell=i=>$('board').querySelector('[data-cell="'+i+'"]');
const audio={},store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
let mix=readSoundscape(store,prefs.sound),activated=false;
const soundscape=createSoundscape({profile:profileFor('copper-chess chess'),AudioContextClass:window.AudioContext||window.webkitAudioContext});
function silence(){for(const a of Object.values(audio)){a.pause();a.currentTime=0}}
function syncAudio(){soundscape.update({sound:prefs.sound,...mix});if(!prefs.sound)silence()}
function playSound(name){
 if(!prefs.sound||!mix.effectsVolume)return;
 if(soundscape.play(name))return;
 // Original Arcade WAV fallback for browsers without Web Audio.
 try{const a=audio[name]||(audio[name]=new Audio('../jade-mahjong/sounds/'+name+'.wav?v=1.1.0'));a.volume=.38*mix.effectsVolume;a.currentTime=0;a.play()?.catch(()=>{})}catch{}
}
function activate(e){if(e.isTrusted&&!document.hidden){activated=true;soundscape.unlock()}}
for(const name of ['pointerdown','pointerup','touchend','keydown','click'])window.addEventListener(name,activate,true);
function pause(){soundscape.pause();silence()}
window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function syncMixUI(){$('music').checked=mix.music;$('ambience').checked=mix.ambience;for(const k of ['effectsVolume','musicVolume','ambienceVolume'])$(k).value=Math.round(mix[k]*100)}
function storeMix(){mix={music:$('music').checked,ambience:$('ambience').checked,...Object.fromEntries(['effectsVolume','musicVolume','ambienceVolume'].map(k=>[k,Number($(k).value)/100]))};writeSoundscape(store,mix);syncAudio();if(activated)soundscape.unlock()}
syncAudio();
window.addEventListener('storage',e=>{if(e.key===soundscapeKey){mix=readSoundscape(store,prefs.sound);syncMixUI();syncAudio()}});
function burst(element,kind='move'){
 if(!prefs.particles||reduced.matches||!element)return;
 const host=$('board'),b=host.getBoundingClientRect(),r=element.getBoundingClientRect(),layer=h('div','fx');
 host.append(layer);
 let count=kind==='complete'?22:kind==='capture'?14:7;
 for(let i=0;i<count;i++){
  let angle=(i/count)*Math.PI*2,dist=(kind==='complete'?45:22)+(i%4)*5,p=h('i','spark');
  p.style.cssText='--x:'+(r.left+r.width/2-b.left)+'px;--y:'+(r.top+r.height/2-b.top)+'px;--dx:'+Math.cos(angle)*dist+'px;--dy:'+Math.sin(angle)*dist+'px;--size:'+(3+i%3)+'px;--color:'+['#ffe4a3','#e89755','#fff8df','#b9ffd1'][i%4];
  layer.append(p)
 }
 setTimeout(()=>layer.remove(),550);
}
function save(){try{localStorage.setItem(key,JSON.stringify(x))}catch{}}
function savePrefs(){try{localStorage.setItem(prefsKey,JSON.stringify(prefs))}catch{}}
function capturePiece(i){
 const node=cell(i)?.querySelector('.piece');return node?{rect:node.getBoundingClientRect(),node:node.cloneNode(true)}:null
}
function moveGhost(source,dst,{capture=false,knight=false}={}){
 if(!source?.rect||!source.node)return;
 const host=$('board'),hostRect=host.getBoundingClientRect(),r=source.rect,ghost=h('div','piece-ghost');
 ghost.setAttribute('aria-hidden','true');Object.assign(ghost.style,{left:r.left-hostRect.left+'px',top:r.top-hostRect.top+'px',width:r.width+'px',height:r.height+'px'});ghost.append(source.node);host.append(ghost);
 const dest=dst?.getBoundingClientRect(),dx=dest?dest.left-r.left:5,dy=dest?dest.top-r.top:-14;
 const lift=Math.min(knight?20:9,r.height*.30),duration=capture?260:Math.min(300,210+Math.hypot(dx,dy)*.28);
 const frames=capture?[
  {transform:'translate3d(0,0,0) scale(1)',opacity:1},
  {transform:'translate3d(5px,-14px,0) rotate(12deg) scale(.84)',opacity:.6,offset:.52},
  {transform:'translate3d(7px,-30px,0) rotate(22deg) scale(.3)',opacity:0}
 ]:[
  {transform:'translate3d(0,0,0) scale(1)',opacity:1},
  {transform:'translate3d('+(dx*.55)+'px,'+(dy*.55-lift)+'px,0) scale(1.13)',offset:.52},
  {transform:'translate3d('+dx+'px,'+dy+'px,0) scale(1.02)',offset:.88},
  {transform:'translate3d('+dx+'px,'+dy+'px,0) scale(1)',opacity:1}
 ];
 if(!ghost.animate){ghost.remove();return}
 const motion=ghost.animate(frames,{duration,easing:'cubic-bezier(.17,.72,.23,1)'});
 motion.finished.catch(()=>{}).finally(()=>ghost.remove());
 if(dst?.animate)dst.animate([{opacity:0},{opacity:0,offset:.84},{opacity:1}],{duration});
}
function commit(a,record=true){
 let next=E.apply(x.s,a);if(!next)return;
 returnFocus=returnFocus||$('board').contains(document.activeElement)||$('extra').contains(document.activeElement);
 let coords=[{from:a.from,to:a.to},...(a.rook?[{from:a.rook[0],to:a.rook[1]}]:[])].map(m=>({...m,source:capturePiece(m.from),knight:Math.abs(x.s.b[m.from])===2}));
 const captured=!!(x.s.b[a.to]||a.ep),victim=captured?capturePiece(a.ep?a.to+(x.s.turn===1?8:-8):a.to):null;
 if(record)x.history.push(clone(x.s));if(x.history.length>200)x.history.shift();
 x.s=next;selected=null;lastMove=a;render();
 if(!(x.mode==='solo'&&next.turn===2&&!next.end)&&returnFocus){
  if(document.activeElement===document.body)($('board').querySelector('button:not(:disabled)')||$('restart')).focus({preventScroll:true});
  returnFocus=false;
 }
 if(prefs.animation&&!reduced.matches){
  if(victim)moveGhost(victim,null,{capture:true});
  for(let m of coords){let piece=cell(m.to)?.querySelector('.piece');if(piece)moveGhost(m.source,piece,{knight:m.knight})}
 }
 let end=x.s.end;
 playSound(end?'complete':captured?'match':'select');
 burst(cell(a.to),end?'complete':captured?'capture':'move');
}
$('mode').value=x.mode;$('difficulty').value=x.difficulty;
$('mode').onchange=()=>{x={...x,s:E.initial(),history:[],mode:$('mode').value};selected=null;lastMove=null;returnFocus=false;render()};
$('difficulty').onchange=()=>{x.difficulty=$('difficulty').value;render()};
function render(){
 clearTimeout(timer);
 let s=x.s,acts=s.end?[]:E.actions(s),v=E.view(s),busy=x.mode==='solo'&&s.turn===2&&!s.end;
 save();
 $('undo').disabled=!x.history.length;
 $('difficulty').hidden=x.mode==='two';$('difficulty').disabled=x.mode==='two';
 $('status').textContent=v.status+(busy?' · thinking…':'');
 let g=h('div','boardgrid');
 let src=new Set(acts.filter(a=>a.from!=null).map(a=>String(a.from)));
 if(selected!=null&&!src.has(selected))selected=null;
 let targets=acts.filter(a=>a.to!=null&&(a.from==null||String(a.from)===selected));
 let clicked=id=>{
  if(busy||s.end)return;
  let available=targets.filter(a=>String(a.to)===id);
  if(available.length){
   if(available.length===1)commit(available[0]);
   else{
    let buttons=available.map(a=>{let b=h('button','',a.label||'Choose');b.onclick=()=>commit(a);return b});
    $('extra').replaceChildren(...buttons);buttons[0]?.focus();
   }
   return
  }
  if(src.has(id)){
   selected=id===selected?null:id;
   render();
   if(selected!==null){cell(id)?.focus({preventScroll:true});playSound('select')}
  }
 };
 const kingInCheck=!s.end&&E.checked(s,s.turn)?s.b.indexOf(s.turn===1?6:-6):-1;
 for(let c of v.cells){
  let id=String(c.id),target=targets.some(a=>String(a.to)===id),allowed=src.has(id)||target;
  let b=h('button','cell '+c.cls+(src.has(id)?' source':'')+(selected===id?' selected':'')+(target?' target':'')+(lastMove&&(lastMove.from===c.id||lastMove.to===c.id)?' last-move':'')+(c.id===kingInCheck?' in-check':''));
  b.setAttribute('aria-label',c.label);b.dataset.cell=id;if(c.id%8===0||c.id>=56)b.dataset.coordinate=(c.id%8===0?String(8-(c.id>>3)):'')+(c.id>=56?(c.id%8===0?' ':'')+String.fromCharCode(97+c.id%8):'');b.disabled=busy||!allowed||s.end;b.onclick=()=>clicked(id);
  if(c.piece)b.append(pieceSvg(c.piece,c.side));
  g.append(b)
 }
 $('board').replaceChildren(g);$('extra').replaceChildren();
 if(busy)timer=setTimeout(()=>{let a=E.ai(s,x.difficulty);if(a)commit(a,false)},320)
}
$('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();
$('settings').onclick=()=>{syncMixUI();$('settings-dialog').showModal()};$('settings-close').onclick=()=>$('settings-dialog').close();
for(let k of Object.keys(prefs)){$(k).checked=prefs[k];$(k).onchange=()=>{prefs[k]=$(k).checked;savePrefs();syncAudio();if(activated)soundscape.unlock();if(!prefs.particles)$('board').querySelectorAll('.fx').forEach(e=>e.remove());if(!prefs.animation)$('board').getAnimations?.({subtree:true}).forEach(a=>a.cancel())}}
$('restart').onclick=()=>{x.s=E.initial();x.history=[];selected=null;lastMove=null;returnFocus=false;render()};
$('undo').onclick=()=>{if(x.history.length){x.s=x.history.pop();selected=null;lastMove=null;returnFocus=false;render()}};
render();

$('music').onchange=storeMix;$('ambience').onchange=storeMix;for(const k of ['effectsVolume','musicVolume','ambienceVolume'])$(k).oninput=storeMix;syncMixUI();
