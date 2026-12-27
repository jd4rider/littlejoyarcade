import {protectHold} from '../_controls/hold-safety.mjs?v=1';
import {LEVELS,SAVE,fresh,restore,next,step,cast,angleDiff,levelFor,isExpedition,expeditionNumber,EXPEDITION_SAVE,EXPEDITION_LIMIT} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),scene=$('scene'),ctx=scene.getContext('2d',{alpha:false}),fx=createEffects({host:$('tools')});
const MODE_KEY='lja:echo-vault:mode:v1';
function load(exp){let state;try{state=restore(localStorage.getItem(exp?EXPEDITION_SAVE:SAVE))}catch{}return state&&isExpedition(state.level)===exp?state:fresh(exp?LEVELS.length:0)}
let expeditionMode=false;try{expeditionMode=localStorage.getItem(MODE_KEY)==='expedition'}catch{}
let s=load(expeditionMode);
let paused=s.phase==='play',keys=new Set(),held=new Map(),look=0,drag=null,last=performance.now(),saveClock=0,raf=0;
const save=()=>{try{localStorage.setItem(isExpedition(s.level)?EXPEDITION_SAVE:SAVE,JSON.stringify(s));localStorage.setItem(MODE_KEY,isExpedition(s.level)?'expedition':'campaign')}catch{}};
function clearInput(){keys.clear();held.clear();look=0;drag=null;document.querySelectorAll('nav button').forEach(b=>b.classList.remove('held'))}
function overlay(){
 const show=paused||s.phase!=='play';$('overlay').hidden=!show;$('pause').textContent=show?'▶':'Ⅱ';$('pause').setAttribute('aria-label',show?'Resume game':'Pause game');
 const l=levelFor(s.level),exp=isExpedition(s.level);$('overlay-tag').textContent=exp?'EXPEDITION / '+expeditionNumber(s.level):'ECHO VAULT / '+(s.level+1).toString().padStart(2,'0');
 if(s.phase==='won'){ $('overlay-title').textContent=exp?'Expedition complete!':'Aurora restored!';$('overlay-text').textContent=(exp?'All '+EXPEDITION_LIMIT.toLocaleString()+' expedition sectors cleared. Final score: ':'All three relay stations online. Final score: ')+s.score;$('primary').textContent='New run';}
 else if(s.phase==='lost'){$('overlay-title').textContent='Shield offline';$('overlay-text').textContent='Try this sector again. Watch for glowing drone charge rings.';$('primary').textContent='Retry sector';}
 else if(s.phase==='cleared'){$('overlay-title').textContent='Relay online';$('overlay-text').textContent='Next sector: '+levelFor(s.level+1).name+'. Shield repaired by 40.';$('primary').textContent='Enter next sector';}
 else{$('overlay-title').textContent=l.name;$('overlay-text').textContent=s.time>.1?'Resume your recovered progress.':'Quiet the drones, then reach the bright cyan exit. Hold MOVE / TURN, or drag corridor to look. Hold PULSE to fire.';$('primary').textContent=s.time>.1?'Resume':'Enter vault';}
 $('restart').hidden=s.phase==='won';$('restart').textContent=exp?'Restart sector':'Restart mission';$('switch-mode').textContent=exp?'Campaign':'Expeditions';
}
function setPause(v){paused=v;clearInput();save();overlay()}
$('pause').onclick=()=>{if(s.phase==='play')setPause(!paused)};
$('tools').querySelector('lja-effects')?.shadowRoot?.querySelector('button')?.addEventListener('click',()=>{if(s.phase==='play'&&!paused)setPause(true)});
$('primary').onclick=()=>{if(s.phase==='won')s=fresh(isExpedition(s.level)?LEVELS.length:0);else if(s.phase==='lost')s=fresh(s.level,0);else if(s.phase==='cleared')s=next(s);setPause(false);scene.focus({preventScroll:true});fx.emit('select',scene)};
$('restart').onclick=()=>{s=fresh(isExpedition(s.level)?s.level:0);setPause(false);scene.focus({preventScroll:true})};
$('switch-mode').onclick=()=>{let exp=!isExpedition(s.level);save();s=load(exp);setPause(true);updateHUD();render()};

function releaseHeld(e){if(held.delete(e.pointerId)){btns();save()}if(drag?.id===e.pointerId){drag=null;save()}}
protectHold(document.querySelector('nav'),clearInput,releaseHeld);
protectHold(scene,clearInput);
function btns(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('held',[...held.values()].includes(b.dataset.key)))}
for(const b of document.querySelectorAll('nav button')){
 b.onpointerdown=e=>{e.preventDefault();if(paused||s.phase!=='play')return;try{b.setPointerCapture(e.pointerId)}catch{}held.set(e.pointerId,b.dataset.key);btns()};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=releaseHeld;
}
scene.onpointerdown=e=>{if(paused||s.phase!=='play')return;e.preventDefault();try{scene.setPointerCapture(e.pointerId)}catch{}drag={id:e.pointerId,x:e.clientX}};
scene.onpointermove=e=>{if(drag?.id===e.pointerId){look+=(e.clientX-drag.x)*.008;drag.x=e.clientX}};
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;save()}};
const km={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'fire',KeyQ:'strafeLeft',KeyE:'strafeRight'};
window.addEventListener('keydown',e=>{if(e.target.closest?.('button,dialog,input,form,lja-effects')&&e.code==='Space')return;if(e.code==='Escape'){if(s.phase==='play')setPause(!paused);return}if(km[e.code]){e.preventDefault();if(!paused)keys.add(km[e.code])}});
window.addEventListener('keyup',e=>{if(km[e.code]){keys.delete(km[e.code]);save()}});
window.addEventListener('blur',()=>{if(s.phase==='play')setPause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.phase==='play')setPause(true)});
window.addEventListener('pagehide',()=>{clearInput();save()});
const pressed=k=>keys.has(k)||[...held.values()].includes(k);
function updateHUD(){
 $('sector').textContent=levelFor(s.level).name;$('progress').textContent=isExpedition(s.level)?'Route '+expeditionNumber(s.level)+' / '+EXPEDITION_LIMIT.toLocaleString():'Sector '+(s.level+1)+' / '+LEVELS.length;
 $('hp').textContent=Math.ceil(s.health);$('bar').style.width=s.health+'%';$('droneCount').textContent=s.enemies.filter(e=>!e.hp).length+'/'+s.enemies.length;$('score').textContent=s.score;
 $('notice').textContent=s.msgTime?s.message:'';
}
const spriteCache=new Map();
function sprite(type,flash,charge,open=false){
 const key=[type,flash,charge,open].join();if(spriteCache.has(key))return spriteCache.get(key);
 const c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 function ellipse(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
 if(type==='exit'){
 rect(9,5,46,56,'#172839');rect(12,7,40,53,'#455b72');rect(16,11,32,48,open?'#146964':'#55273a');rect(18,13,28,44,open?'#72ffe0':'#a76361');
 rect(21,16,22,40,open?'#285d61':'#41273d');rect(23,19,18,34,open?'#8bffe1':'#533548');
 rect(27,21,10,27,open?'#d7fff5':'#913e57');rect(2,28,10,6,open?'#8cfff3':'#ff9aa1');rect(52,28,10,6,open?'#8cfff3':'#ff9aa1');
 }else if(type==='cell'){
 ellipse(32,39,20,12,'#062e3580');rect(16,22,32,22,'#3c8389');rect(19,20,26,24,'#a4fff0');rect(23,23,18,18,'#276b79');rect(29,24,6,16,'#caffec');rect(24,29,16,6,'#caffec');rect(19,18,26,4,'#e1fff0');
 }else{
 const sentry=type==='sentry';let base=flash?'#fff6c3':sentry?'#e281b4':'#9ee6e3',dark=sentry?'#59375f':'#2f687b',edge=sentry?'#b35b94':'#56a9aa';
 ellipse(32,55,26,5,'#07142191');ellipse(32,46,20,5,'#68e8ff62');
 if(charge){g.strokeStyle='#ffd679';g.lineWidth=3;g.beginPath();g.arc(32,30,28,0,Math.PI*2);g.stroke()}
 rect(7,27,8,14,edge);rect(49,27,8,14,edge);rect(11,20,8,24,dark);rect(45,20,8,24,dark);
 rect(17,17,30,30,dark);rect(21,13,22,34,edge);rect(16,20,32,22,base);rect(20,24,24,13,'#172738');rect(23,27,18,7,charge?'#ff9b6b':'#edffff');rect(27,28,10,5,charge?'#ffe4a2':'#6bd9ee');
 rect(22,15,15,3,'#d7fbf6');rect(27,8,10,6,dark);rect(30,5,4,4,charge?'#ffd39a':'#a4f5ff');rect(22,43,20,5,'#8cd6e4');
 if(sentry){rect(13,46,9,6,edge);rect(42,46,9,6,edge)}
 }
 spriteCache.set(key,c);return c;
}
function render(){
 const r=scene.getBoundingClientRect(),w=Math.max(1,Math.min(640,Math.round(r.width))),h=Math.max(1,Math.round(r.height*w/Math.max(1,r.width)));
 if(scene.width!==w||scene.height!==h){scene.width=w;scene.height=h}
 let l=levelFor(s.level), [dark,base,bright,accent]=l.palette,cy=h/2,focal=Math.min(w*.65,h*1.08),cos=Math.cos(s.a),sin=Math.sin(s.a),depth=new Float32Array(w);
 let ceiling=ctx.createLinearGradient(0,0,0,cy);ceiling.addColorStop(0,'#060916');ceiling.addColorStop(1,dark);
 ctx.fillStyle=ceiling;ctx.fillRect(0,0,w,cy);let floor=ctx.createLinearGradient(0,cy,0,h);floor.addColorStop(0,dark);floor.addColorStop(1,'#080d18');ctx.fillStyle=floor;ctx.fillRect(0,cy,w,h-cy);
 // Perspective pavement/floor stripes converge at a vanishing line.
 ctx.strokeStyle=bright+'19';ctx.lineWidth=1;
 for(let z=1;z<20;z++){let y=cy+focal*.5/z;if(y<h){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}}
 for(let x=-w;x<w*2;x+=w/8){ctx.beginPath();ctx.moveTo(w/2,cy);ctx.lineTo(x,h);ctx.stroke()}
 for(let x=0;x<w;x++){
 let t=(x-w/2)/focal,dx=cos-sin*t,dy=sin+cos*t,hit=cast(s.level,s.x,s.y,dx,dy),d=hit.distance,full=focal/d,top=cy-full/2;
 depth[x]=d;
 let shade=Math.max(.15,1-d/16)*(hit.side?.7:1);
 ctx.fillStyle=base;ctx.fillRect(x,top,1,full);
 // Ribbed modular walls with illuminated conduits; per-strip texture position.
 ctx.fillStyle=dark;ctx.fillRect(x,top,1,full*.095);ctx.fillRect(x,top+full*.91,1,full*.09);
 ctx.fillStyle=bright;ctx.fillRect(x,top+full*.155,1,Math.max(1,full*.025));ctx.fillRect(x,top+full*.84,1,Math.max(1,full*.018));
 if(hit.u<.048||hit.u>.952){ctx.fillStyle='#080e18';ctx.fillRect(x,top,1,full)}
 else if(hit.u>.18&&hit.u<.82&&(hit.mx+hit.my)%3===0){ctx.fillStyle=accent+'a0';ctx.fillRect(x,top+full*.38,1,full*.095);ctx.fillStyle=dark;ctx.fillRect(x,top+full*.48,1,full*.18)}
 ctx.fillStyle='rgba(3,8,20,'+(1-shade)+')';ctx.fillRect(x,top,1,full);
 }
 const objs=[...s.enemies.filter(e=>e.hp>0).map(e=>({...e,size:.76,bottom:.35,kind:e.type})),...s.cells.filter(c=>!c.used).map(c=>({...c,size:.53,bottom:.45,kind:'cell'})),{...s.exit,size:1.22,bottom:.5,kind:'exit'}].map(o=>{
 let dx=o.x-s.x,dy=o.y-s.y;return {...o,z:dx*cos+dy*sin,side:-dx*sin+dy*cos}
 }).filter(o=>o.z>.08).sort((a,b)=>b.z-a.z);
 for(const o of objs){
 let size=focal*o.size/o.z,left=w/2+o.side*focal/o.z-size/2,bottom=cy+focal*o.bottom/o.z,top=bottom-size;
 if(o.kind==='skitter'||o.kind==='sentry')top+=Math.sin(s.time*4+o.id)*Math.min(size*.025,4);
 let img=sprite(o.kind,o.flash>0,o.charge>0,!s.enemies.some(e=>e.hp));
 for(let x=Math.max(0,Math.floor(left));x<Math.min(w,left+size);x++){
 if(o.z>=depth[x])continue;let sx=Math.max(0,Math.min(63,Math.floor((x-left)/size*64)));ctx.drawImage(img,sx,0,1,64,x,top,1,size);
 }
 }
 // Energy emitter cockpit at the lower edge, no identifiable real-world weapon.
 const outer=Math.min(w,h)*.21,ex=w/2,ey=h+outer*.06;
 ctx.fillStyle='#152d42';ctx.beginPath();ctx.moveTo(ex-outer,ey);ctx.lineTo(ex-outer*.66,ey-outer*.65);ctx.lineTo(ex+outer*.66,ey-outer*.65);ctx.lineTo(ex+outer,ey);ctx.fill();
 ctx.strokeStyle='#537c98';ctx.lineWidth=3;ctx.stroke();let orb=ctx.createRadialGradient(ex,ey-outer*.48,0,ex,ey-outer*.48,outer*.42);orb.addColorStop(0,s.flash?'#fff':'#d3fff6');orb.addColorStop(.5,'#70e7dd');orb.addColorStop(1,'#2a6379');ctx.fillStyle=orb;ctx.beginPath();ctx.arc(ex,ey-outer*.48,outer*.4,0,Math.PI*2);ctx.fill();
 if(s.flash){ctx.strokeStyle='#d5fff3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(ex,ey-outer*.65);ctx.lineTo(ex,cy);ctx.stroke();ctx.strokeStyle='#83f7db';ctx.beginPath();ctx.arc(ex,cy,(.14-s.flash)*80+3,0,Math.PI*2);ctx.stroke()}
 // Compact orientation map, correct player position and heading.
 const size=Math.max(4,Math.min(7,Math.floor(w/46))),mw=l.map[0].length*size,mh=l.map.length*size,mx=w-mw-6,my=6;
 ctx.fillStyle='#07111cda';ctx.fillRect(mx-3,my-3,mw+6,mh+6);
 l.map.forEach((row,y)=>[...row].forEach((v,x)=>{ctx.fillStyle=v==='#'?base+'a0':'#1a283b';ctx.fillRect(mx+x*size,my+y*size,size-1,size-1)}));
 ctx.fillStyle=!s.enemies.some(e=>e.hp)?'#9affdb':'#f2a4b8';ctx.fillRect(mx+(s.exit.x-.35)*size,my+(s.exit.y-.35)*size,size*.7,size*.7);
 for(const e of s.enemies.filter(e=>e.hp)){ctx.fillStyle='#fa85b3';ctx.fillRect(mx+(e.x-.25)*size,my+(e.y-.25)*size,size*.5,size*.5)}
 let px=mx+s.x*size,py=my+s.y*size;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(px,py,2.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b8fff4';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+cos*size,py+sin*size);ctx.stroke();
 if(s.hurt&&fx.particlesEnabled()){ctx.strokeStyle='#ff9daf'+Math.floor(s.hurt/.32*200).toString(16).padStart(2,'0');ctx.lineWidth=5;ctx.strokeRect(0,0,w,h)}
}
function tick(now){
 const dt=Math.min(.045,(now-last)/1000);last=now;
 if(!paused&&s.phase==='play'){
 const ev=step(s,dt,{forward:+pressed('forward')-+pressed('back'),turn:+pressed('right')-+pressed('left'),strafe:+pressed('strafeRight')-+pressed('strafeLeft'),fire:pressed('fire'),look});look=0;
 for(const e of ev)fx.emit(e,scene);
 if(s.phase!=='play'){clearInput();save();overlay()}
 saveClock+=dt;if(saveClock>1){saveClock=0;save()}
 }
 updateHUD();render();raf=requestAnimationFrame(tick)
}
overlay();updateHUD();render();raf=requestAnimationFrame(tick);
