import {protectHold} from '../_controls/hold-safety.mjs?v=1';
import {LEVELS,STEP,FLOOR,PLAYER_W,PLAYER_H,KEY,readSave,create,advance,ROUTE_LIMIT,ROUTE_KEY,readRoutes} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:false}),fx=createEffects({host:document.querySelector('header')});
let save=readSave(null);try{save=readSave(JSON.parse(localStorage.getItem(KEY)))}catch{}
let routes=readRoutes(null);try{routes=readRoutes(JSON.parse(localStorage.getItem(ROUTE_KEY)))}catch{}
let routeMode=false,selected=0,s=create(0),mode='menu',cam=0,W=320,H=224,scale=1,offsetY=0,last=0,accum=0;
const actions=['left','right','jump','pulse'],touches=new Map(),keys=new Set(),buttons=[...document.querySelectorAll('[data-action]')];
const keymap={ArrowLeft:'left',a:'left',A:'left',ArrowRight:'right',d:'right',D:'right',ArrowUp:'jump',' ':'jump',w:'jump',W:'jump',x:'pulse',X:'pulse'};
const states=()=>Object.fromEntries(actions.map(a=>[a,keys.has(a)||[...touches.values()].includes(a)]));
function clear(){keys.clear();touches.clear();for(const b of buttons)b.classList.remove('active')}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save));localStorage.setItem(ROUTE_KEY,JSON.stringify(routes))}catch{}}
function start(i=selected,route=routeMode?routes.route:0){selected=i;routeMode=!!route;s=create(i,route);mode='live';cam=0;last=accum=0;clear();$('overlay').hidden=true;$('pause').textContent='II';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true});hud()}
function panel(state){mode=state;clear();last=accum=0;$('overlay').hidden=false;$('levels').replaceChildren();$('secondary').hidden=state==='menu';$('secondary').textContent='Level select';
 if(state==='menu'){
  s=create(selected,routeMode?routes.route:0);cam=0;
  $('title').textContent=routeMode?'Wild routes':'Go, Rocket!';
  $('eyebrow').textContent=routeMode?'SEEDED CHALLENGES':'A POCKET ADVENTURE';
  $('message').textContent=routeMode?'Route '+routes.route+' / '+ROUTE_LIMIT.toLocaleString()+' · '+routes.cleared+' cleared · Best '+routes.record:'Three colorful worlds, or 10,000 new wild routes.';
  $('primary').textContent=routeMode?'Run route '+routes.route:'Start adventure';
  LEVELS.forEach((l,i)=>{let b=document.createElement('button');b.textContent=['1 Coast','2 Canopy','3 Works'][i]+(i>=save.unlocked?' 🔒':'');b.disabled=i>=save.unlocked;b.setAttribute('aria-pressed',String(i===selected&&!routeMode));b.onclick=()=>{routeMode=false;selected=i;panel('menu')};$('levels').append(b)});
  let b=document.createElement('button');b.textContent='Routes';b.setAttribute('aria-pressed',String(routeMode));b.onclick=()=>{routeMode=true;panel('menu')};$('levels').append(b);
 }
 else if(state==='paused'){$('title').textContent='Taking a breather';$('eyebrow').textContent='PAUSED';$('message').textContent='Your adventure is safe.';$('primary').textContent='Resume'}
 else if(state==='lost'){$('title').textContent='Try again, Rocket!';$('eyebrow').textContent='OUT OF HEARTS';$('message').textContent='You scored '+s.score+' points. Find the lantern to earn a heart.';$('primary').textContent=s.route?'Retry route':'Retry world'}
 else {$('title').textContent=s.route?'Route cleared!':s.level===2?'Rally complete!':'World cleared!';$('eyebrow').textContent='✦ GREAT RUN ✦';$('message').textContent=s.score+' points · '+s.crystals.filter(c=>c.got).length+'/'+s.crystals.length+' crystals · Personal best '+(s.route?routes.record:save.best[s.level]);$('primary').textContent=s.route?(s.route===ROUTE_LIMIT?'Replay route':'Next route'):s.level===2?'Play again':'Next world'}
 $('pause').textContent='›';$('pause').setAttribute('aria-label','Resume game');hud();
}
function resume(){if(mode!=='paused')return;mode='live';last=accum=0;$('overlay').hidden=true;$('pause').textContent='II';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true})}
$('primary').onclick=()=>{if(mode==='paused')resume();else if(mode==='won'){if(s.route){routes.route=Math.min(ROUTE_LIMIT,s.route+1);persist();start(0,routes.route)}else start(s.level===2?0:s.level+1,0)}else if(mode==='lost'&&s.route)start(0,s.route);else start(selected)};
$('secondary').onclick=()=>panel('menu');$('pause').onclick=()=>mode==='live'?panel('paused'):mode==='paused'?resume():null;
$('help').onclick=()=>{if(mode==='live')panel('paused');$('helpbox').showModal()};
const gear=document.querySelector('lja-effects')?.shadowRoot?.querySelector('button');gear?.addEventListener('click',()=>{if(mode==='live')panel('paused')});
addEventListener('blur',()=>{if(mode==='live')panel('paused');clear()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')panel('paused')});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='live')panel('paused');else if(mode==='paused'&&!$('helpbox').open&&!gear?.getRootNode().querySelector('dialog').open)resume();return}let a=keymap[e.key];if(a&&mode==='live'){e.preventDefault();keys.add(a)}});
addEventListener('keyup',e=>{const a=keymap[e.key];if(a)keys.delete(a)});
function at(x,y){return document.elementFromPoint(x,y)?.closest('[data-action]')?.dataset.action}
const ctrl=document.querySelector('.controls');
protectHold(ctrl,clear,e=>touches.delete('p'+e.pointerId));
function multitouch(e){if(mode!=='live')return;e.preventDefault();for(const t of e.changedTouches){if(e.type==='touchend'||e.type==='touchcancel')touches.delete(t.identifier);else{let a=at(t.clientX,t.clientY);if(a)touches.set(t.identifier,a);else touches.delete(t.identifier)}}}
for(const name of ['touchstart','touchmove','touchend','touchcancel'])ctrl.addEventListener(name,multitouch,{passive:false});
for(const b of buttons){b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||mode!=='live')return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}touches.set('p'+e.pointerId,b.dataset.action)});for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>touches.delete('p'+e.pointerId))}
function hud(){const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};set('zone',s.l.name);set('hearts','♥'.repeat(s.health)+'♡'.repeat(3-s.health));set('score',String(s.score).padStart(4,'0'));set('gems','◇ '+s.crystals.filter(c=>c.got).length+'/'+s.crystals.length);$('progress').style.width=Math.min(100,s.player.x/s.l.exit*100)+'%';canvas.setAttribute('aria-label',s.l.name+', '+s.health+' hearts, '+s.score+' score, '+Math.floor(s.player.x/s.l.exit*100)+' percent traveled')}
const palettes={coast:['#73cdd6','#e7f4b4','#4ba880','#318f8a','#916843','#efd393'],canopy:['#e5b58c','#ffebba','#a5ad5a','#697e52','#9a654a','#dfac6d'],works:['#384a8c','#b8accf','#718aa8','#49678c','#3d426f','#9ad7d1']};
function box(x,y,w,h,c,r=0){ctx.fillStyle=c;if(r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h)}
function oval(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function line(x,y,a,b,c,width=1){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
function diamond(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.72,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.72,y);ctx.closePath();ctx.fill()}
function draw(){
 const p=s.player,l=s.l,[sky,glow,hill,near,dirt,trim]=palettes[l.theme],w=W/scale;
 ctx.setTransform(scale,0,0,scale,0,offsetY);const top=-offsetY/scale;let grad=ctx.createLinearGradient(0,top,0,224);grad.addColorStop(0,sky);grad.addColorStop(1,glow);box(0,top,w,224-top,grad);
 oval(w*.76,top+38,19,19,l.theme==='works'?'#f8d5fe':'#fff2ba');
 for(let i=-1;i<Math.ceil(w/130)+2;i++){let x=i*130-(cam*.11)%130;oval(x+17,top+42+Math.sin(i)*7,22,6,'#ffffff67');oval(x+29,top+37+Math.sin(i)*7,16,9,'#ffffff65')}
 if(top<-30){
  // A real miniature route overview uses the extra height on portrait screens.
  // The main action remains in a wide world view, rather than an oversized crop.
  ctx.beginPath();ctx.moveTo(0,224);for(let i=-1;i<Math.ceil(w/100)+2;i++){const x=i*100-(cam*.09)%100;ctx.lineTo(x,112);ctx.quadraticCurveTo(x+50,top+55+(i%2)*15,x+100,112)}ctx.lineTo(w,224);ctx.closePath();ctx.fillStyle='#f5f5df36';ctx.fill();
  const mx=20,mw=w-40,my=top+Math.min(85,-top*.53);
  box(mx,my-14,mw,50,'#183c5260',9);ctx.fillStyle='#ffffff';ctx.textAlign='left';ctx.font='700 8.5px system-ui';ctx.fillText(s.route?'WILD ROUTE '+s.route:'WORLD '+(s.level+1)+'  •  '+l.name.toUpperCase(),mx+8,my-2);
  const trackX=mx+8,trackW=mw-16;box(trackX,my+8,trackW,5,'#203b607a',2);
  for(const b of l.solids.filter(b=>b.h>20))box(trackX+b.x/l.len*trackW,my+8,b.w/l.len*trackW,5,'#b8e8be',2);
  diamond(trackX+l.checkpoint/l.len*trackW,my+10,4,s.checkpointLit?'#fff8bc':'#d4edeb');diamond(trackX+l.exit/l.len*trackW,my+10,4,'#ffda92');oval(trackX+p.x/l.len*trackW,my+10,4.5,4.5,'#fff');
  ctx.fillStyle='#effbf3';ctx.font='700 8px system-ui';ctx.fillText(s.checkpointLit?'Checkpoint lit!':'Reach the checkpoint lantern',mx+8,my+27);ctx.textAlign='right';ctx.fillText(Math.floor(p.x/l.exit*100)+'%',mx+mw-8,my+27);
 }
 for(let layer=0;layer<2;layer++){ctx.beginPath();ctx.moveTo(0,224);for(let i=-1;i<Math.ceil(w/100)+2;i++){let x=i*100-(cam*(layer?.38:.17))%100,y=130+layer*16;ctx.lineTo(x,y);ctx.quadraticCurveTo(x+45,70+layer*40,x+100,y)}ctx.lineTo(w,224);ctx.closePath();ctx.fillStyle=layer?near:hill;ctx.fill()}
 for(let i=Math.floor(cam/63)-1;i<Math.ceil((cam+w)/63)+1;i++){let x=i*63-cam; if(l.theme==='works'){box(x,125+(i%3)*7,24,62,'#303e66',4);for(let j=0;j<3;j++)box(x+5,137+j*12,5,5,'#a4d7cc',1)}else{box(x+15,144,4,45,'#53765a');oval(x+17,138,15,25,hill);oval(x+7,148,9,13,near)}}
 ctx.save();ctx.translate(-cam,0);
 for(const b of l.solids){if(b.x+b.w<cam||b.x>cam+w)continue;box(b.x,b.y,b.w,b.h,dirt,2);box(b.x,b.y,b.w,7,trim,2);box(b.x,b.y,b.w,3,'#a6e5b1');for(let x=b.x+10;x<b.x+b.w-5;x+=24){box(x,b.y+11,7,3,'#ffffff30',1);if(b.h>20)box(x+5,b.y+23,12,3,'#1d284a30',1)}}
 for(const b of l.springs){box(b.x,b.y-5,b.w,5,'#efab62',2);for(let j=0;j<4;j++)line(b.x+4,b.y-j*3,b.x+b.w-4,b.y-j*3-3,'#7e5b85',2);box(b.x,b.y-15,b.w,5,'#ffe294',2)}
 for(const c of s.crystals){if(c.got)continue;const y=c.y+Math.sin(s.t*4+c.x)*2;diamond(c.x,y,8,'#fff0a0');diamond(c.x+1,y,5,'#f5af58');diamond(c.x-2,y-2,3,'#fff8df')}
 for(const r of s.robots){const z=r.stun>0;box(r.x+3,r.y+4,20,15,z?'#91b0b2':'#8057b7',5);box(r.x+5,r.y,16,9,z?'#c9d7df':'#a4e3d7',4);box(r.x+8,r.y+2,4,3,'#20314d',1);box(r.x+15,r.y+2,4,3,'#20314d',1);oval(r.x+7,r.y+19,5,4,'#253b58');oval(r.x+19,r.y+19,5,4,'#253b58');line(r.x+13,r.y,r.x+13,r.y-5,'#687a99');oval(r.x+13,r.y-6,2,2,z?'#c4d0e0':'#ffa9a0');if(z){for(let i=0;i<3;i++)diamond(r.x+5+i*7,r.y-9+Math.sin(s.t*6+i)*2,2,'#fff1b5')}}
 const cp=l.checkpoint;box(cp-4,143,6,47,'#274d62',2);oval(cp,143,12,14,s.checkpointLit?'#ddffb0':'#77c4cd');box(cp-7,136,14,12,'#fff4b0',3);diamond(cp,141,5,'#e2a54e');
 const ex=l.exit+6;box(ex-8,132,31,58,'#394569',6);box(ex-4,137,23,53,'#b5f4cf',5);box(ex,141,15,49,'#6aa8bd',5);diamond(ex+8,153,7,'#fff3a8');
 for(const q of s.pulses){oval(q.x,q.y,6,6,'#b2f8efbc');oval(q.x-1,q.y-2,2,2,'#fff');ctx.strokeStyle='#d8ffff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(q.x,q.y,6,0,Math.PI*2);ctx.stroke()}
 if(p.invuln===0||Math.floor(s.t*12)%2===0){ctx.save();ctx.translate(p.x+10,p.y+14);ctx.scale(p.dir,1);const run=Math.abs(p.vx)>15&&p.grounded?Math.sin(s.t*24)*3:0;oval(-7,10,6,3,'#edf8eb');oval(5+run,12,7,3,'#f7c669');oval(-5-run,11,6,3,'#f7c669');oval(-1,4,10,9,'#f4f0de');oval(-9,4,4,4,'#fff6df');oval(1,-9,3.8,11,'#f4f0de');oval(-5,-8,3.5,10,'#f4f0de');oval(1,-11,1.6,7,'#f6aaa3');oval(-5,-10,1.5,6,'#f6aaa3');oval(2,-3,10,8,'#fff6df');oval(7,-5,2.4,3,'#24354b');oval(7.6,-5.5,.9,.9,'#fff');oval(11,-1,2,1.7,'#e89192');box(-9,3,13,3,'#f39761',1);oval(2,7,4,3,'#e5c994');ctx.restore()}
 ctx.restore();
}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);W=r.width*dpr;H=r.height*dpr;canvas.width=Math.max(1,Math.round(W));canvas.height=Math.max(1,Math.round(H));scale=Math.max(.1,Math.min(H/224,W/305));offsetY=Math.max(0,H-224*scale);draw()}
new ResizeObserver(resize).observe(canvas);
function tick(now){if(mode==='live'){let delta=last?Math.min(.062,(now-last)/1000):0;accum+=delta;let state=states();while(accum>=STEP&&s.status==='live'){advance(s,STEP,state);accum-=STEP;for(const e of s.events){let kind=e.type==='win'?'complete':e.type==='hurt'?'blocked':e.type==='collect'||e.type==='stun'||e.type==='checkpoint'?'match':'select';if(e.type!=='pulse')fx.emit(kind,{x:(e.x-cam)*scale/(devicePixelRatio||1),y:(e.y*scale+offsetY)/(devicePixelRatio||1)},{particles:kind!=='select'})}}
 let target=Math.max(0,Math.min(s.l.len-W/scale,s.player.x-W/scale*.34));cam+=(target-cam)*Math.min(1,delta*10);for(let b of buttons)b.classList.toggle('active',!!state[b.dataset.action]);hud();
 if(s.status!=='live'){if(s.route){routes.record=Math.max(routes.record,s.score);if(s.status==='won'){routes.cleared=Math.max(routes.cleared,s.route);routes.route=Math.min(ROUTE_LIMIT,s.route+1)}}else{save.best[s.level]=Math.max(save.best[s.level],s.score);if(s.status==='won')save.unlocked=Math.max(save.unlocked,Math.min(3,s.level+2))}persist();panel(s.status)}
 last=now}else last=0;draw();requestAnimationFrame(tick)}
panel('menu');requestAnimationFrame(tick);
