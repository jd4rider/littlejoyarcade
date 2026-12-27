import {protectHold} from '../_controls/hold-safety.mjs?v=1';
import {VIEW_W,VIEW_H,FLOOR,PLAYER_H,LEVELS,createState,step,surfaces,guardAt,movingAt,keyCount,inAlcove,readProgress,writeProgress} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const $=id=>document.getElementById(id),canvas=$('court'),ctx=canvas.getContext('2d',{alpha:false}),view=$('view');
ctx.imageSmoothingEnabled=false;const reduced=matchMedia('(prefers-reduced-motion: reduce)');const fx=createEffects({host:document.querySelector('header')});
let progress=readProgress(localStorage),level=Math.max(0,progress.unlocked-1),state=createState(level),paused=false,camera=0,last=0,acc=0;
let keyInputs=new Set(),pointerInputs=new Map(),activeInputs={};const buttons=[...document.querySelectorAll('[data-control]')];
function controls(){let held=new Set([...keyInputs,...pointerInputs.values()]);activeInputs={};for(const c of held)activeInputs[c]=true;for(const b of buttons)b.classList.toggle('active',held.has(b.dataset.control));}
function clearInput(){keyInputs.clear();pointerInputs.clear();controls()}
function releasePointer(e){if(pointerInputs.delete(e.pointerId))controls()}
protectHold($('controls'),clearInput,releasePointer);
buttons.forEach(b=>{b.addEventListener('pointerdown',e=>{if(paused||state.status!=='playing')return;e.preventDefault();try{b.setPointerCapture?.(e.pointerId)}catch{}pointerInputs.set(e.pointerId,b.dataset.control);controls()});for(const kind of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(kind,releasePointer)});
const maps={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',' ':'jump',Shift:'hide'};
window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='p'&&!e.repeat&&!$('help-dialog').open&&!$('overlay').hidden&&paused){e.preventDefault();togglePause();return}if(e.key.toLowerCase()==='p'&&!e.repeat&&!$('help-dialog').open&&state.status==='playing'){e.preventDefault();togglePause();return}if($('help-dialog').open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open)return;let action=maps[e.key];if(!action||state.status!=='playing'||paused)return;e.preventDefault();keyInputs.add(action);controls()});
window.addEventListener('keyup',e=>{const a=maps[e.key];if(a){keyInputs.delete(a);controls()}});
window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.status==='playing'){paused=true;clearInput();overlay('Paused','Your place is safe.','Resume',togglePause)}});
const fxPoint=()=>{const r=canvas.getBoundingClientRect();return {x:r.left+(state.x-camera)/VIEW_W*r.width,y:r.top+(state.y-PLAYER_H/2)/VIEW_H*r.height}};
function fxEvent(event){if(event==='key')fx.emit('match',fxPoint());else if(event==='jump')fx.emit('select',fxPoint(),{particles:false});else if(event==='won')fx.emit('complete',fxPoint());else if(event==='alarm'||event==='lost')fx.emit('blocked',fxPoint())}
function showLevels(){let labels=['1 Gate','2 Lift','3 Library','4 Moon'];$('levels').replaceChildren(...LEVELS.map((l,i)=>{let b=document.createElement('button');b.textContent=labels[i]+(i>=progress.unlocked?' 🔒':'');b.disabled=i>=progress.unlocked;b.setAttribute('aria-current',String(i===level));b.setAttribute('aria-label',l.name+(b.disabled?', locked':''));b.onclick=()=>start(i);return b}))}
function overlay(title,body,button,fn){$('result-title').textContent=title;$('result-text').textContent=body;$('continue').textContent=button;$('continue').onclick=fn;$('overlay').hidden=false}
function start(i=level){if(i<0||i>=progress.unlocked)return;level=i;state=createState(i);paused=false;camera=0;acc=0;clearInput();$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');showLevels();render();hud()}
function togglePause(){if(state.status!=='playing')return;paused=!paused;clearInput();$('pause').textContent=paused?'▶':'Ⅱ';$('pause').setAttribute('aria-label',paused?'Resume game':'Pause game');if(paused)overlay('Paused','Your place in the keep is safe.','Resume',togglePause);else{$('overlay').hidden=true;acc=0}}
$('restart').onclick=()=>start(level);$('pause').onclick=togglePause;
$('help').onclick=()=>{clearInput();if(state.status==='playing'){paused=true;$('pause').textContent='▶';$('pause').setAttribute('aria-label','Resume game')} $('help-dialog').showModal()};
$('help-dialog').addEventListener('close',()=>{if(state.status==='playing'){paused=false;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');$('overlay').hidden=true;acc=0}});
function finish(){clearInput();if(state.status==='won'){let time=state.tick/60,old=Number(progress.best[level]);if(!old||time<old)progress.best[level]=time;progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length,level+2));writeProgress(localStorage,progress);showLevels();overlay(level===LEVELS.length-1?'You escaped!':'Gate unlocked!', 'All '+state.keys.length+' keys collected • '+time.toFixed(1)+'s',level===LEVELS.length-1?'Replay keep':'Next hall',()=>start(level===LEVELS.length-1?0:level+1))}
 else overlay(state.status==='alarm'?'Sentries alerted':'Lost your footing',state.status==='alarm'?'Hide in a recess or time a leap to slip past the clockwork guards.':'Time the jump or ride the moving platform.','Try again',()=>start(level))}
const setText=(el,t)=>{if(el.textContent!==t)el.textContent=t};
function hud(){const l=LEVELS[level],keys=keyCount(state);setText($('stage'),l.name);setText($('keys'),'Keys '+keys+'/'+l.keys.length);$('alert-fill').style.width=state.alert+'%';$('alert-fill').classList.toggle('danger',state.alert>60);document.querySelector('.alert').setAttribute('aria-valuenow',String(Math.round(state.alert)));
 let guide=state.hidden?'Concealed — alert cooling.':state.seen?'Sentry sees you! Move or hide.':state.climbing?'Climbing ladder…':keys===l.keys.length?'All keys found • exit →':l.subtitle;
 if(state.status==='won')guide='Escape complete!';if(state.status==='alarm')guide='Alert reached 100.';if(state.status==='lost')guide='Try another crossing.';setText($('guide'),guide);canvas.dataset.tick=String(state.tick);canvas.dataset.status=state.status;canvas.dataset.keys=String(keys);canvas.dataset.level=String(level+1)}
// Integer-pixel art primitives. World coordinates are offset by the camera;
// all details are original procedural castle motifs.
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x-camera),Math.round(y),Math.round(w),Math.round(h))}
function px(x,y,c){rect(x,y,1,1,c)}
function screenRect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function outline(x,y,w,h,c){rect(x,y,w,1,c);rect(x,y+h-1,w,1,c);rect(x,y,1,h,c);rect(x+w-1,y,1,h,c)}
const hash=n=>((Math.imul(n+11,2654435761)>>>0)%17);
function arch(x,y,w,h,outer='#506373',inner='#192b3f'){rect(x+3,y,w-6,h,outer);rect(x+1,y+4,w-2,h-4,outer);rect(x,y+8,w,h-8,outer);rect(x+4,y+3,w-8,h-3,inner);rect(x+2,y+8,w-4,h-8,inner)}
function background(l){
 screenRect(0,0,VIEW_W,VIEW_H,l.palette[0]);const par=camera*.38;
 for(let y=7;y<VIEW_H;y+=13){for(let x=Math.floor(par/28)*28-28;x<par+VIEW_W+28;x+=28){let sx=x-par+(Math.floor(y/13)%2?14:0);screenRect(sx,y,27,1,'#283a4a');screenRect(sx+1,y+1,1,11,'#263746');if(hash(x+y)%4===0)screenRect(sx+5,y+3,8,1,'#43505b')}}
 // Tall moonlit arch windows, glass lattice, far towers and stars.
 for(let x=42;x<l.width;x+=154){if(x-camera<-50||x-camera>VIEW_W+30)continue;arch(x,17,28,77,l.palette[1],'#10233a');rect(x+5,26,18,59,'#1a344f');rect(x+6,26,1,59,'#7fa0a0');rect(x+13,23,2,63,'#586c82');rect(x+3,52,22,2,'#586c82');rect(x+20,35,2,2,'#c5ded5');px(x+10,42,'#b9d9d8');px(x+17,64,'#b0b5ca');rect(x-2,93,32,3,'#7f7161')}
 // Hanging heraldic banners with an original clockwork diamond symbol.
 for(let x=113;x<l.width;x+=192){if(x-camera<-20||x-camera>VIEW_W+20)continue;rect(x,19,25,2,'#ac8a59');rect(x+2,21,21,43,'#6c414b');rect(x+5,64,15,5,'#6c414b');rect(x+10,69,5,4,'#6c414b');rect(x+4,23,2,38,'#ab7658');rect(x+19,23,2,38,'#ab7658');rect(x+10,35,5,16,'#d3ab65');rect(x+6,40,13,5,'#d3ab65');rect(x+11,41,3,3,'#392f36')}
 for(let x=15;x<l.width;x+=104){if(x-camera<-20||x-camera>VIEW_W+20)continue;rect(x,112,4,44,l.palette[1]);rect(x-3,109,10,3,'#526171');rect(x-3,153,10,3,'#526171')}
}
function drawAlcove(a){arch(a.x,a.y-36,a.w,36,'#617078','#14252d');rect(a.x+3,a.y-9,a.w-6,8,'#172933');rect(a.x+5,a.y-38,a.w-10,2,'#93aa8c');rect(a.x+a.w/2-3,a.y-33,6,2,'#95b39b');rect(a.x+a.w/2-4,a.y-32,1,4,'#95b39b');rect(a.x+a.w/2+3,a.y-32,1,4,'#95b39b')}
function drawPlatform(p,l){const moving=p.moving;let base=moving?'#926f42':l.palette[1],top=moving?'#d7ae69':'#a6947a';rect(p.x,p.y,p.w,moving?8:11,base);rect(p.x,p.y,p.w,2,top);rect(p.x,p.y+2,p.w,1,moving?'#493a31':'#5a6065');for(let x=Math.floor(p.x/15)*15;x<p.x+p.w;x+=15){let xx=Math.max(x,p.x);rect(xx,p.y+4,1,6,'#243647');if(x+12<p.x+p.w)rect(x+4,p.y+5,6,1,moving?'#c9a76f':'#6b7580')}rect(p.x,p.y+(moving?7:10),p.w,1,'#182b3e');if(!moving&&p.y>=FLOOR-1){rect(p.x,p.y+11,p.w,14,'#253547');for(let x=p.x;x<p.x+p.w;x+=20)rect(x,p.y+15,1,8,'#37485a')}}
function drawLadder(a){const top=a.top,bottom=a.bottom;rect(a.x-5,top,2,bottom-top+1,'#bb9360');rect(a.x+4,top,2,bottom-top+1,'#bb9360');for(let y=top+3;y<bottom;y+=7)rect(a.x-4,y,9,2,'#8f744d')}
function drawMovingTrack(m){if(m.axis==='y'){rect(m.x+2,m.lo,2,m.hi-m.lo,'#657276');rect(m.x+m.w-4,m.lo,2,m.hi-m.lo,'#657276')}else{rect(m.lo,m.y+10,m.hi-m.lo+m.w,2,'#5c6a70');for(let x=m.lo;x<m.hi+m.w;x+=15)rect(x,m.y+10,2,4,'#a18a65')}}
function drawKey(k,i){let bob=reduced.matches?0:Math.floor(Math.sin((state.tick+i*14)*.12)*2),x=k.x,y=k.y-16+bob;rect(x-6,y-2,7,7,'#e7b95d');rect(x-5,y-1,5,5,'#fff0a0');rect(x-3,y+1,2,2,'#584b36');rect(x,y+1,9,3,'#efce76');rect(x+5,y+4,2,4,'#efce76');rect(x+8,y+3,2,3,'#c89a50');px(x+1,y,'#fff5ba')}
function drawExit(l){let x=l.exit.x-13,y=l.exit.y-43,open=state.keys.every(Boolean);arch(x,y,27,43,open?'#c6ae72':'#87735d',open?'#547e74':'#263542');rect(x+5,y+9,17,34,open?'#345b59':'#64543f');if(!open){rect(x+7,y+12,2,29,'#977950');rect(x+17,y+12,2,29,'#977950');rect(x+10,y+24,8,6,'#d3b375');rect(x+13,y+26,2,3,'#3f3c37')}else{rect(x+11,y+14,5,23,'#9cbd9f');rect(x+12,y+14,2,23,'#dbe2b2')}rect(x-2,y+43,31,2,'#c8b48a');rect(x+2,y-5,23,3,open?'#d9d899':'#958061')}
function drawGuard(g){let p=guardAt(g,state.tick),x=Math.round(p.x),y=Math.round(p.y);if(Math.abs(state.y-p.y)<25){ctx.fillStyle=state.seen?'#f1aa5c28':'#e2ce8b15';ctx.beginPath();ctx.moveTo(x-camera,y-16);ctx.lineTo(x-camera+p.facing*65,y-31);ctx.lineTo(x-camera+p.facing*65,y-3);ctx.closePath();ctx.fill()}
 // Brass sentry, rounded cap, eye panel and spring feet. Four-step walk.
 let gait=reduced.matches?0:Math.floor(state.tick/7)%2;rect(x-8,y-25,16,5,'#7e6c50');rect(x-6,y-28,12,4,'#aa9566');rect(x-7,y-20,14,8,'#c3a16a');rect(x-5,y-18,10,3,'#263d45');rect(x+(p.facing>0?2:-4),y-18,3,2,state.seen?'#f7a866':'#9fe2be');rect(x-8,y-12,16,8,'#887352');rect(x-5,y-11,10,5,'#c29b61');rect(x-2,y-10,4,3,'#3e4b4b');rect(x-10,y-13,2,8,'#a3885c');rect(x+8,y-13,2,8,'#a3885c');rect(x-6,y-4,5,4,'#c1a36e');rect(x+1,y-4-gait,5,4,'#a1875d');px(x-5,y-25,'#ede1ab')}
function drawPlayer(){let x=Math.round(state.x),y=Math.round(state.y),flip=state.facing,stepAnim=reduced.matches?0:Math.floor(state.tick/6)%2,short=state.hidden;ctx.globalAlpha=short?.5:1;
 if(short){rect(x-6,y-12,12,9,'#759795');rect(x-4,y-13,8,4,'#e4c992');rect(x+(flip>0?2:-5),y-12,3,2,'#253a44');rect(x-6,y-3,12,3,'#445e70')}
 else{rect(x-5,y-21,10,3,'#b3c7b1');rect(x-7,y-18,14,8,'#719c9a');rect(x-5,y-17,10,6,'#d9c99e');rect(x+(flip>0?2:-4),y-16,2,2,'#233841');rect(x-6,y-11,12,10,'#567a89');rect(x-4,y-10,8,4,'#a7bd9f');rect(x-7,y-10,3,7,'#345765');rect(x+4,y-8,3,5,'#d0b58a');rect(x-6,y-3,5,3,'#cdbf91');rect(x+1,y-3-stepAnim,5,3,'#b5ac83');rect(x-8,y-17,2,8,'#b4c5a6')}
 ctx.globalAlpha=1}
function render(){const l=LEVELS[level];let goal=clamp(state.x-116,0,l.width-VIEW_W);camera=reduced.matches?goal:camera+(goal-camera)*.22;if(Math.abs(goal-camera)<.5)camera=goal;camera=Math.round(camera);
 background(l);for(let a of l.alcoves)drawAlcove(a);for(let m of l.moving)drawMovingTrack(m);for(let a of l.ladders)drawLadder(a);for(let p of surfaces(l,state.tick))drawPlatform(p,l);
 for(let i=0;i<l.keys.length;i++)if(!state.keys[i])drawKey(l.keys[i],i);drawExit(l);for(let g of l.guards)drawGuard(g);drawPlayer();
 // Tiny location ruler and directional exit cue in logical pixel space.
 screenRect(5,4,VIEW_W-10,3,'#182a3a');screenRect(5,4,Math.max(3,(state.x/l.width)*(VIEW_W-10)),3,'#a7bd9e');screenRect(VIEW_W-8,3,3,5,state.keys.every(Boolean)?'#e2d18c':'#7d8678');
}
function resize(){let w=Math.max(1,Math.min(view.clientWidth,view.clientHeight*VIEW_W/VIEW_H));canvas.style.width=w+'px';canvas.style.height=(w*VIEW_H/VIEW_W)+'px';render()}
new ResizeObserver(resize).observe(view);window.addEventListener('resize',resize);
function frame(now){if(!last)last=now;let elapsed=Math.min(100,Math.max(0,now-last));last=now;
 const settings=document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open;if(settings){clearInput();acc=0}
 else if(!paused&&state.status==='playing'&&!$('help-dialog').open){acc+=elapsed;while(acc>=1000/60-0.01&&state.status==='playing'){let es=step(state,activeInputs);acc-=1000/60;for(let e of es)fxEvent(e);if(state.status!=='playing')finish()}}
 else acc=0;
 render();hud();requestAnimationFrame(frame)}
showLevels();resize();hud();requestAnimationFrame(frame);
