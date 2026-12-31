import {KEY,LIMIT,W,H,MISSIONS,create,step,ground,readSave} from './engine.mjs?v=1';
import {DUEL_KEY,DUEL_LIMIT,DUELS,createDuel,stepDuel,readDuelSave} from './duel.mjs?v=1.1.0';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:false}),fx=createEffects({host:document.querySelector('header')});
let save=readSave(null);try{save=readSave(JSON.parse(localStorage.getItem(KEY)))}catch{}
let duelSave=readDuelSave(null);try{duelSave=readDuelSave(JSON.parse(localStorage.getItem(DUEL_KEY)))}catch{}
let combat=false,chosenDuel=0,duelProcedural=false;
let chosen=0,procedural=false,s=create(),mode='menu',scale=1,ox=0,oy=0,last=0,acc=0,cam=0;
const keys=new Set(),touches=new Map(),buttons=[...document.querySelectorAll('[data-action]')],actions=['up','down','turn','brake','boost','fire'];
const keymap={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',t:'turn',T:'turn',' ':'turn',f:'fire',F:'fire',ArrowLeft:'brake',a:'brake',A:'brake',ArrowRight:'boost',d:'boost',D:'boost'};
function clear(){keys.clear();touches.clear();for(const b of buttons)b.classList.remove('active')}
function input(){return Object.fromEntries(actions.map(a=>[a,keys.has(a)||[...touches.values()].includes(a)]))}
function persist(){try{if(combat)localStorage.setItem(DUEL_KEY,JSON.stringify(duelSave));else localStorage.setItem(KEY,JSON.stringify(save))}catch{}}
function newState(){return combat?createDuel(chosenDuel,duelProcedural?duelSave.challenge:0):create(chosen,procedural?save.route:0)}
function syncMode(){document.body.classList.toggle('duel',combat);document.querySelector('[data-action=fire]').hidden=!combat;$('flightmode').textContent=combat?'Rally':'Duel';$('flightmode').setAttribute('aria-label',combat?'Switch to peaceful Rally':'Switch to Air Duel');$('flightmode').setAttribute('aria-pressed',String(combat));$('flightmode').disabled=mode!=='menu'}
function initialise(){s=newState();cam=0;mode='live';syncMode();clear();last=acc=0;$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true});hud()}
function button(text,active,disabled,handler){const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.setAttribute('aria-pressed',String(active));b.onclick=handler;return b}
function panel(state){mode=state;clear();last=acc=0;$('overlay').hidden=false;$('levels').hidden=state!=='menu';$('secondary').hidden=state==='menu';$('levels').replaceChildren();
 if(state==='menu'){
 s=newState();cam=0;
 if(combat){
 $('eyebrow').textContent='VINTAGE AIR DUEL';$('title').textContent=duelProcedural?'Wild air duels':'Ready for a duel?';$('message').textContent=duelProcedural?'Challenge '+duelSave.challenge+' / '+DUEL_LIMIT+' · Best '+duelSave.challengeBest:'Fire at rival biplanes, dodge orange pellets, and clear the sky.';$('primary').textContent=duelProcedural?'Fly challenge '+duelSave.challenge:'Fly duel';
 DUELS.forEach((m,i)=>$('levels').append(button(['Cadet','Coast Ace','Ridge Rally'][i],chosenDuel===i&&!duelProcedural,false,()=>{duelProcedural=false;chosenDuel=i;panel('menu')})));
 $('levels').append(button('Wild duels',duelProcedural,false,()=>{duelProcedural=true;panel('menu')}));
 }else{
 $('eyebrow').textContent='VINTAGE AIR RALLY';$('title').textContent=procedural?'Wild skies':'Ready for takeoff?';$('message').textContent=procedural?'Route '+save.route+' of '+LIMIT.toLocaleString()+' · Best '+save.routeBest:'Collect glowing pennants, then land on the far airstrip.';$('primary').textContent=procedural?'Fly route '+save.route:'Fly mission';
 MISSIONS.forEach((m,i)=>$('levels').append(button(['Meadow','Coast','Ridge'][i]+(i>=save.unlocked?' 🔒':''),i===chosen&&!procedural,i>=save.unlocked,()=>{procedural=false;chosen=i;panel('menu')})));
 $('levels').append(button('Wild routes',procedural,false,()=>{procedural=true;panel('menu')}));
 }
 }else if(state==='paused'){$('eyebrow').textContent='HOLDING PATTERN';$('title').textContent='Paused';$('message').textContent=combat?'Your duel can wait.':'Your rally can wait.';$('primary').textContent='Resume'}
 else if(state==='won'){$('eyebrow').textContent=combat?'✦ SKY ACE ✦':'✦ PERFECT LANDING ✦';$('title').textContent=combat?'Duel won!':'Rally complete!';$('message').textContent=(combat?s.tagged+' rivals tagged':s.rings+' pennants')+' · '+s.score+' points · '+Math.round(s.t)+' seconds';$('primary').textContent=combat?(duelProcedural||chosenDuel<2?'Next duel':'Play again'):(procedural||chosen<2?'Next course':'Play again')}
 else{$('eyebrow').textContent='BACK TO THE AIRSTRIP';$('title').textContent='Try another flight';$('message').textContent=(combat?s.tagged+'/'+s.rivals.length+' rivals tagged':s.rings+'/'+s.level.count+' pennants collected')+' · '+s.score+' points';$('primary').textContent='Try again'}
 syncMode();
 $('pause').textContent=state==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',state==='paused'?'Resume game':'Pause game');hud()
}
function resume(){if(mode!=='paused')return;mode='live';syncMode();clear();last=acc=0;$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true})}
$('primary').onclick=()=>{if(mode==='paused')resume();else if(mode==='won'){if(combat){if(!duelProcedural)chosenDuel=Math.min(2,chosenDuel+1)}else if(!procedural)chosen=Math.min(2,chosen+1);initialise()}else initialise()};
$('flightmode').onclick=()=>{if(mode==='menu'){combat=!combat;panel('menu')}};
$('secondary').onclick=()=>panel('menu');$('pause').onclick=()=>mode==='live'?panel('paused'):resume();$('help').onclick=()=>{if(mode==='live')panel('paused');$('helpbox').showModal()};document.querySelector('lja-effects').shadowRoot.querySelector('button').addEventListener('click',()=>{if(mode==='live')panel('paused')});
addEventListener('blur',()=>{if(mode==='live')panel('paused')});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')panel('paused')});
function keyAction(k){return k===' '&&combat?'fire':keymap[k]}
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='live')panel('paused');else if(mode==='paused'&&!$('helpbox').open&&!document.querySelector('lja-effects').shadowRoot.querySelector('dialog').open)resume();return}const a=keyAction(e.key);if(a&&mode==='live'){e.preventDefault();if(a!=='fire'||combat)keys.add(a)}});addEventListener('keyup',e=>{const a=keyAction(e.key);if(a)keys.delete(a)});
const controls=document.querySelector('.controls');
function at(x,y){return document.elementFromPoint(x,y)?.closest('[data-action]')?.dataset.action}
function multi(e){if(mode!=='live')return;e.preventDefault();for(const t of e.changedTouches){if(e.type==='touchend'||e.type==='touchcancel')touches.delete(t.identifier);else{const a=at(t.clientX,t.clientY);if(a)touches.set(t.identifier,a);else touches.delete(t.identifier)}}}
for(const type of ['touchstart','touchmove','touchend','touchcancel'])controls.addEventListener(type,multi,{passive:false});
for(const b of buttons){b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||mode!=='live')return;e.preventDefault();b.setPointerCapture(e.pointerId);touches.set('p'+e.pointerId,b.dataset.action)});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>touches.delete('p'+e.pointerId))}
function hud(){$('route').textContent=s.level.name;$('hearts').textContent='♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts);$('pennants').textContent=(combat?'✷ '+s.tagged:'⚑ '+s.rings)+'/'+s.level.count;$('score').textContent=s.score+' pts';canvas.setAttribute('aria-label',s.level.name+', '+s.hearts+' hearts, '+(combat?s.tagged+' of '+s.level.count+' rivals tagged':s.rings+' of '+s.level.count+' pennants')+', '+Math.round(s.y)+' altitude position')}
const palettes={meadow:['#7fbec1','#f7e7b3','#95b897','#416f67','#b0d286','#8e7654'],coast:['#5893b1','#cde9df','#88bec7','#426f80','#a6c6ab','#857c70'],ridge:['#b39bc4','#ffd5be','#977fa9','#645e90','#a4ad91','#887777']};
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function line(a,b,c,d,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
function text(str,x,y,size=9,fill='#fff1c2',align='left'){ctx.font='700 '+size+'px monospace';ctx.textAlign=align;ctx.fillStyle=fill;ctx.fillText(str,x,y)}
function planeAt(a,rival=false){ctx.save();ctx.translate(a.x,a.y);ctx.scale(a.dir,1);ctx.rotate(a.pitch||0);const ivory=rival?'#d6e5ee':'#f8e5ab',red=rival?'#526e9c':'#bc5a49',dark='#543c36';if(!rival&&combat&&a.immune>0&&Math.floor(a.t*12)%2)ctx.globalAlpha=.48;
 const rib=ctx.createLinearGradient(0,-4,0,5);rib.addColorStop(0,rival?'#9bb9d5':'#f6a66c');rib.addColorStop(1,red);rect(-14,-3,27,6,rib);polygon([[-14,-2],[-21,-11],[-16,-11],[-8,-2]],red);rect(-23,-3,12,2,ivory);
 const wing=ctx.createLinearGradient(0,-13,0,7);wing.addColorStop(0,'#fff5d1');wing.addColorStop(.48,ivory);wing.addColorStop(1,rival?'#90accd':'#cca16e');rect(1,-12,18,3,wing);rect(0,4,17,3,wing);line(3,-9,3,4,dark);line(15,-9,15,4,dark);line(3,-9,15,4,dark,.6);line(15,-9,3,4,dark,.6);rect(11,-3,5,5,'#f2d184');circle(-2,-5,3,'#2b4446');circle(-3,-6,1.2,'#cce5d0');rect(16,-1,6,2,dark);line(21,-6,21,6,'#fff0c5',1.5);line(10,3,8,9,dark);line(0,3,3,9,dark);circle(6,10,2.8,dark);circle(-13,4,1.4,dark);
 if(combat){rect(8,-6,12,3,rival?'#3d4860':'#483c38');rect(19,-5.4,4,1.7,'#ddd7aa');if(rival?a.flash>0:a.fireFlash>0){circle(26,-4,4,'#ffcd79');polygon([[22,-5],[30,-8],[28,-2],[32,0],[23,-2]],'#fff2b1')}}
 if(rival&&a.hp>1){rect(-7,-20,14,2,'#3c5065');rect(-7,-20,14,2,'#a9ead0')}
 ctx.restore()}
function draw(){const p=palettes[s.level.theme],c=canvas;ctx.setTransform(1,0,0,1,0,0);rect(0,0,c.width,c.height,'#19343e');ctx.setTransform(scale,0,0,scale,ox,oy);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,p[0]);grad.addColorStop(1,p[1]);rect(0,0,W,H,grad);circle(267,31,17,'#fff2c6');
 for(let i=-1;i<6;i++){let x=i*84-(cam*.15)%84;circle(x+10,42+(i%3)*7,9,'#fff2d3a8');circle(x+23,40+(i%3)*7,12,'#fff2d3a8');rect(x,43+(i%3)*7,38,7,'#fff2d3a8')}
 for(let j=0;j<2;j++){ctx.fillStyle=p[j+2];ctx.beginPath();ctx.moveTo(0,H);for(let x=-30;x<=W+30;x+=18){let y=123+j*28+Math.sin((x+cam*(.18+j*.16))/44)*14+Math.cos((x+cam*.22)/22)*6;ctx.lineTo(x,y)}ctx.lineTo(W,H);ctx.closePath();ctx.fill()}
 ctx.save();ctx.translate(-cam,0);
 ctx.fillStyle=p[4];ctx.beginPath();ctx.moveTo(cam,H);for(let x=Math.floor(cam)-2;x<=cam+W+3;x+=3)ctx.lineTo(x,ground(s.level,x));ctx.lineTo(cam+W,H);ctx.closePath();ctx.fill();ctx.fillStyle=p[5];ctx.beginPath();ctx.moveTo(cam,H);for(let x=Math.floor(cam)-2;x<=cam+W+3;x+=3)ctx.lineTo(x,ground(s.level,x)+7);ctx.lineTo(cam+W,H);ctx.closePath();ctx.fill();
 for(const x of [0,s.level.finish]){rect(x,179,s.level.runway,5,'#52686a');for(let a=x+8;a<x+s.level.runway;a+=19)rect(a,180,9,1,'#f3dfab');rect(x+10,167,2,13,'#3e5352');polygon([[x+12,167],[x+29,171],[x+12,175]],'#eea763');text(x===0?'START':'LAND',x+35,175,7,'#334a48')}
 for(const ring of s.level.rings){ctx.strokeStyle=ring.got?'#f9f5d782':'#fff0a8';ctx.lineWidth=ring.got?1:2;ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,Math.PI*2);ctx.stroke();if(!ring.got){rect(ring.x-1,ring.y-10,2,19,'#6b5a43');polygon([[ring.x+1,ring.y-10],[ring.x+13,ring.y-6],[ring.x+1,ring.y]],'#df8054');circle(ring.x-13,ring.y-13,2,'#fff3b4')}}
 if(combat){
 for(const r of s.rivals)if(r.active){planeAt(r,true);text('RIVAL '+(r.id+1),r.x,r.y-27,6,'#24394a','center')}
 for(const q of s.shots){const color=q.owner==='pilot'?'#fff4a7':'#ff8a57';line(q.x-q.dx*.025,q.y,q.x,q.y,color,2);circle(q.x,q.y,1.8,color)}
 if(fx.particlesEnabled())for(const p of s.puffs){ctx.save();ctx.globalAlpha=(1-p.age/.43)*.6;circle(p.x,p.y,p.size*(.25+p.age*2),p.color);circle(p.x-4,p.y-3,p.size*(.18+p.age),p.color);ctx.restore()}
 }
 planeAt(s);ctx.restore();
 // Top route map and objective cue.
 rect(6,5,308,17,'#233f46c9');rect(14,12,170,3,'#f9e5ae75');if(combat){for(const r of s.rivals)circle(14+170*r.x/s.level.len,13.5,2.2,r.active?'#ff9f74':'#a9e3b7')}else{for(const r of s.level.rings)circle(14+170*r.x/s.level.len,13.5,2.2,r.got?'#a9e3b7':'#ffc76d');rect(14+170*s.level.finish/s.level.len,9,3,9,'#fff7cf')}circle(14+170*s.x/s.level.len,13.5,3,'#fff');text(combat?'TAG EACH RIVAL':s.rings===s.level.count?'SLOW + LAND':'FIND EACH FLAG',307,16,8,'#fff2ca','right');
 const next=combat?s.rivals.find(r=>r.active):s.level.rings.find(r=>!r.got);if(next&&(next.x<cam+8||next.x>cam+W-8)){text(next.x<cam?(combat?'◀ RIVAL':'◀ FLAG'):(combat?'RIVAL ▶':'FLAG ▶'),next.x<cam?8:312,39,9,'#4b4c3b',next.x<cam?'left':'right')}
 ctx.restore()
}
function resize(){let b=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);canvas.width=Math.max(1,Math.round(b.width*d));canvas.height=Math.max(1,Math.round(b.height*d));scale=Math.min(canvas.width/W,canvas.height/H);ox=(canvas.width-W*scale)/2;oy=(canvas.height-H*scale)/2;draw()}
new ResizeObserver(resize).observe(canvas);
function tick(now){let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(mode==='live'){acc+=dt;const i=input();while(acc>=1/120&&s.status==='live'){(combat?stepDuel:step)(s,1/120,i);acc-=1/120;for(const e of s.events){const r=canvas.getBoundingClientRect(),point={x:r.left+(ox+(e.x-cam)*scale)/(canvas.width/r.width),y:r.top+(oy+e.y*scale)/(canvas.height/r.height)};if(e.type==='ring'||e.type==='tag'||e.type==='rival-down')fx.emit('match',point);else if(e.type==='bump'||e.type==='hurt')fx.emit('blocked',point);else if(e.type==='fire')fx.emit('select',point,{particles:false});else if(e.type==='win')fx.emit('complete',point);else if(e.type==='land'||e.type==='takeoff')fx.emit('select',point)}}cam=Math.max(0,Math.min(s.level.len-W,s.x-W*.40));for(const b of buttons)b.classList.toggle('active',i[b.dataset.action]);hud();if(s.status!=='live'){if(combat){if(duelProcedural){duelSave.challengeBest=Math.max(duelSave.challengeBest,s.score);if(s.status==='won'){duelSave.cleared=Math.max(duelSave.cleared,s.seed);duelSave.challenge=Math.min(DUEL_LIMIT,s.seed+1)}}else duelSave.best[chosenDuel]=Math.max(duelSave.best[chosenDuel],s.score)}else if(procedural){save.routeBest=Math.max(save.routeBest,s.score);if(s.status==='won'){save.routesCleared=Math.max(save.routesCleared,s.seed);save.route=Math.min(LIMIT,s.seed+1)}}else{save.best[chosen]=Math.max(save.best[chosen],s.score);if(s.status==='won')save.unlocked=Math.max(save.unlocked,Math.min(3,chosen+2))}persist();panel(s.status)}}draw();requestAnimationFrame(tick)}
panel('menu');requestAnimationFrame(tick);
