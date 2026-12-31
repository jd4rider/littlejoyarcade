// Shared optional feedback, original local score and ambient soundscape.
// Original Arcade WAVs remain as an accessible fallback on older browsers.
import {createSoundscape,profileFor,readSoundscape,writeSoundscape,soundscapeKey} from './soundscape.mjs?v=1';
const key='lja:game-effects:v1';
const sources={
 select:new URL('../jade-mahjong/sounds/select.wav',import.meta.url).href,
 match:new URL('../jade-mahjong/sounds/match.wav',import.meta.url).href,
 blocked:new URL('../jade-mahjong/sounds/blocked.wav',import.meta.url).href,
 complete:new URL('../jade-mahjong/sounds/complete.wav',import.meta.url).href
};
export function readEffects(storage){
 try{const x=JSON.parse(storage.getItem(key));return {sound:x?.sound!==false,particles:x?.particles!==false}}catch{return {sound:true,particles:true}}
}
export function writeEffects(storage,state){try{storage.setItem(key,JSON.stringify({sound:!!state.sound,particles:!!state.particles}))}catch{}}
function storage(){try{return window.localStorage}catch{return null}}
const palettes={select:['#fff6bc','#84e4ee','#e0f8d0'],match:['#f7e09a','#a8ffcd','#aad8fa'],blocked:['#ffc3ba','#f1b48e','#fee9bd'],complete:['#ffda85','#9ef3c8','#faaddf','#9fddff','#fff']};
export function createEffects({host=null}={}){
 let prefs=readEffects(storage()),lastSound=-Infinity,lastBurst=-Infinity;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const pools=new Map();
 let audioPrefs=readSoundscape(storage(),prefs.sound);
 const route=location.pathname.match(/\/games\/([^/]+)/)?.[1]||'';
 const profile=profileFor((document.body.dataset.game||route)+' '+document.title.replace(/\s*[|·–—-]\s*Little Joy Arcade.*$/i,''));
 const sceneAudio=createSoundscape({profile,AudioContextClass:window.AudioContext||window.webkitAudioContext});
 let soundActivated=false;
 const audioEnabled=()=>prefs.sound||audioPrefs.music||audioPrefs.ambience;
 const box=document.createElement('lja-effects'); box.dataset.ljaEffects='controls';
 const ui=box.attachShadow({mode:'open'});
 ui.innerHTML=`<style>
 :host{display:inline-flex!important;flex:0 0 auto;align-items:center;vertical-align:middle;line-height:1;z-index:5}
 :host([data-floating]){position:fixed;top:5px;right:5px;z-index:5000}
 button{font:700 16px system-ui,sans-serif;min-width:32px;min-height:32px;padding:4px 6px;display:inline-grid;place-items:center;border-radius:10px;border:1px solid #ffffff4a;background:#203346;color:#fff;cursor:pointer;touch-action:manipulation;text-decoration:none}
 button:focus-visible{outline:2px solid #f5d979;outline-offset:2px}
 dialog{max-width:calc(100vw - 24px);width:290px;max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;box-sizing:border-box;padding:12px 14px;margin:auto;border:1px solid #728399;border-radius:16px;background:#172838;color:#f6fbff;font:14px/1.5 system-ui,sans-serif;box-shadow:0 12px 32px #0007;text-align:left}
 dialog::backdrop{background:#07152280} h2{font:700 18px system-ui,sans-serif;margin:0 0 8px;color:#fff}
 label{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:5px 0;font:600 14px system-ui}
 input[type=checkbox]{width:20px;height:20px;accent-color:#a9efc2;flex:0 0 auto}input[type=range]{width:106px;min-width:60px;accent-color:#a9efc2;touch-action:pan-x} .volume{font-size:11px;color:#c4d3e3;padding:0} .mixrow{display:grid;grid-template-columns:minmax(0,1fr) 90px;gap:6px;align-items:center}.mixrow input[type=range]{width:86px;min-width:0}.mixrow .volume{font-size:0}.mixrow label:first-child{font-size:13px}.mixrow label:first-child input{margin:0 2px}.mixrow label:first-child{min-width:0}.mixrow+.mixrow{border-top:1px solid #ffffff12} .soundscape{color:#a9efc2;font-size:12px;margin:-2px 0 3px}small{color:#c4d3e3;display:block;margin:2px 0 5px;font-size:11px;line-height:1.25}@media(max-height:320px){dialog{padding:8px 11px}h2{font-size:15px;margin:0 0 4px}label{padding:3px 0}small{display:none}form button{padding:5px 10px}}form{margin:0;text-align:right}form button{font-size:14px;padding:7px 14px}
 </style><button type="button" aria-label="Game effects settings" aria-haspopup="dialog" title="Sound, music and particle settings">⚙</button>
 <dialog aria-label="Game effects"><h2>Game effects</h2><div class="soundscape"></div><div class="mixrow"><label>Sound effects <input type="checkbox" name="sound"></label><label class="volume">Effect volume <input aria-label="Effect volume" type="range" name="effectsVolume" min="0" max="100"></label></div><div class="mixrow"><label>Music <input type="checkbox" name="music"></label><label class="volume">Music volume <input aria-label="Music volume" type="range" name="musicVolume" min="0" max="100"></label></div><div class="mixrow"><label>Ambient sounds <input type="checkbox" name="ambience"></label><label class="volume">Ambient volume <input aria-label="Ambient volume" type="range" name="ambienceVolume" min="0" max="100"></label></div><label>Particle effects <input type="checkbox" name="particles"></label><small>Sound starts after you interact. Settings are saved across shared-effect games. Reduced motion is respected.</small><form method="dialog"><button type="submit">Done</button></form></dialog>`;
 const dialog=ui.querySelector('dialog'), sound=ui.querySelector('[name=sound]'),particles=ui.querySelector('[name=particles]');
 const music=ui.querySelector('[name=music]'),ambience=ui.querySelector('[name=ambience]'),ranges=Object.fromEntries(['effectsVolume','musicVolume','ambienceVolume'].map(k=>[k,ui.querySelector('[name='+k+']')]));
 ui.querySelector('.soundscape').textContent=profile.name;
 const layer=document.createElement('lja-particles');layer.dataset.ljaEffects='particles';
 Object.assign(layer.style,{position:'fixed',inset:'0',pointerEvents:'none',overflow:'hidden',zIndex:'4999',display:'block'});
 layer.setAttribute('aria-hidden','true');document.body.append(layer);
 const sync=()=>{
  sound.checked=prefs.sound;particles.checked=prefs.particles;music.checked=audioPrefs.music;ambience.checked=audioPrefs.ambience;
  for(const [k,range] of Object.entries(ranges))range.value=Math.round(audioPrefs[k]*100);
  if(!particlesEnabled())layer.replaceChildren();
  if(!prefs.sound)for(const pool of pools.values())for(const audio of pool)audio.pause();
  sceneAudio.update({sound:prefs.sound,...audioPrefs});
 };
 const soundEnabled=()=>prefs.sound;
 const particlesEnabled=()=>prefs.particles&&!reduced?.matches;
 function apply(){
  prefs={sound:sound.checked,particles:particles.checked};writeEffects(storage(),prefs);
  audioPrefs={music:music.checked,ambience:ambience.checked,...Object.fromEntries(Object.entries(ranges).map(([k,range])=>[k,Number(range.value)/100]))};
  writeSoundscape(storage(),audioPrefs);sync();
  // Enabling a bus in the dialog is itself a genuine user gesture.
  if(soundActivated&&audioEnabled()&&!document.hidden)sceneAudio.unlock();
 }
 sound.onchange=apply;particles.onchange=apply;music.onchange=apply;ambience.onchange=apply;
 for(const r of Object.values(ranges))r.oninput=apply;
 ui.querySelector('button').onclick=()=>{sync();dialog.showModal()};
 const storageChanged=e=>{if(e.key===key||e.key===soundscapeKey||e.key===null){prefs=readEffects(storage());audioPrefs=readSoundscape(storage(),prefs.sound);sync()}};
 window.addEventListener('storage',storageChanged);reduced?.addEventListener?.('change',sync);
 function attach(target){if(target?.isConnected){box.removeAttribute('data-floating');if(box.parentElement!==target)target.append(box)}else{box.setAttribute('data-floating','');if(box.parentElement!==document.body)document.body.append(box)}}
 function point(target){
  if(target&&typeof target.getBoundingClientRect==='function'){const r=target.getBoundingClientRect();if(r.width&&r.height)return {x:r.left+r.width/2,y:r.top+r.height/2}}
  if(Number.isFinite(target?.x)&&Number.isFinite(target?.y))return target;
  return {x:innerWidth/2,y:innerHeight/2};
 }
 // Music starts only after a trusted gesture and pauses immediately on leave.
 function unlock(e){
  if(!e.isTrusted||document.hidden)return;
  soundActivated=true;if(audioEnabled())sceneAudio.unlock();
 }
 const gestureEvents=['pointerdown','pointerup','touchend','click','keydown'];
 for(const type of gestureEvents)window.addEventListener(type,unlock,true);
 function pauseAudio(){sceneAudio.pause();for(const pool of pools.values())for(const audio of pool)audio.pause()}
 const visibility=()=>{if(document.hidden)pauseAudio()};
 window.addEventListener('pagehide',pauseAudio);window.addEventListener('blur',pauseAudio);
 document.addEventListener('visibilitychange',visibility);
 function play(kind,now){
  if(!soundEnabled()||now-lastSound<100||!audioPrefs.effectsVolume)return;
  lastSound=now;
  if(sceneAudio.play(kind))return;
  let pool=pools.get(kind);
  if(!pool){pool=[];pools.set(kind,pool)}
  let audio=pool.find(a=>a.paused||a.ended);
  if(!audio&&pool.length<2){audio=new Audio(sources[kind]);audio.preload='auto';pool.push(audio)}
  if(!audio)return;
  try{audio.volume=(kind==='select'?.27:.36)*audioPrefs.effectsVolume;audio.currentTime=0;audio.play()?.catch(()=>{})}catch{}
 }
 function burst(kind,target,now){
  if(!particlesEnabled()||now-lastBurst<95)return;lastBurst=now;
  const {x,y}=point(target),colors=palettes[kind],count=kind==='complete'?24:kind==='match'?12:kind==='blocked'?6:5;
  for(let i=0;i<count;i++){
   const p=document.createElement('span'),angle=(i/count+Math.random()*.05)*Math.PI*2,d=(16+Math.random()*24)*(kind==='complete'?1.9:kind==='select'?.55:1),sz=kind==='complete'?5+Math.random()*4:3+Math.random()*3;
   // Absolute viewport coordinates; no touch/keyboard handler or layout changes.
   Object.assign(p.style,{position:'absolute',left:x+'px',top:y+'px',width:sz+'px',height:sz+'px',background:colors[i%colors.length],borderRadius:i%3?'50%':'2px',boxShadow:'0 0 0.5px #283747',pointerEvents:'none',transform:'translate(-50%,-50%)'});
   layer.append(p);
   const finish=()=>p.remove();
   if(p.animate){const anim=p.animate([{transform:'translate(-50%,-50%) scale(.7)',opacity:.98},{transform:`translate(${Math.cos(angle)*d}px,${Math.sin(angle)*d+12}px) rotate(${i*25}deg) scale(.25)`,opacity:0}],{duration:kind==='complete'?720:400,easing:'cubic-bezier(.12,.65,.45,1)'});anim.onfinish=finish;anim.oncancel=finish}
   setTimeout(finish,800);
  }
  while(layer.childElementCount>60)layer.firstElementChild.remove();
 }
 function emit(kind='select',target,options={}){
  if(!Object.hasOwn(sources,kind)||document.hidden)return;
  const now=performance.now();
  if(options.sound!==false)play(kind,now);
  if(options.particles!==false)burst(kind,target,now);
 }
 attach(host);sync();
 return {emit,attach,soundEnabled,particlesEnabled,dispose(){window.removeEventListener('storage',storageChanged);reduced?.removeEventListener?.('change',sync);for(const type of gestureEvents)window.removeEventListener(type,unlock,true);for(const pool of pools.values())for(const a of pool)a.pause();window.removeEventListener('pagehide',pauseAudio);window.removeEventListener('blur',pauseAudio);document.removeEventListener('visibilitychange',visibility);sceneAudio.dispose();box.remove();layer.remove()}};
}
