import {KEY,LIMIT,W,H,MISSIONS,create,step,ground,readSave} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:false}),fx=createEffects({host:document.querySelector('header')});
let save=readSave(null);try{save=readSave(JSON.parse(localStorage.getItem(KEY)))}catch{}
let chosen=0,procedural=false,s=create(),mode='menu',scale=1,ox=0,oy=0,last=0,acc=0,cam=0;
const keys=new Set(),touches=new Map(),buttons=[...document.querySelectorAll('[data-action]')],actions=['up','down','turn','brake','boost'];
const keymap={ArrowUp:'up',w:'up',W:'up',ArrowDown:'down',s:'down',S:'down',t:'turn',T:'turn',' ':'turn',ArrowLeft:'brake',a:'brake',A:'brake',ArrowRight:'boost',d:'boost',D:'boost'};
function clear(){keys.clear();touches.clear();for(const b of buttons)b.classList.remove('active')}
function input(){return Object.fromEntries(actions.map(a=>[a,keys.has(a)||[...touches.values()].includes(a)]))}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}}
function initialise(){s=create(chosen,procedural?save.route:0);cam=0;mode='live';clear();last=acc=0;$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true});hud()}
function button(text,active,disabled,handler){const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.setAttribute('aria-pressed',String(active));b.onclick=handler;return b}
function panel(state){mode=state;clear();last=acc=0;$('overlay').hidden=false;$('levels').hidden=state!=='menu';$('secondary').hidden=state==='menu';$('levels').replaceChildren();
 if(state==='menu'){s=create(chosen,procedural?save.route:0);cam=0;$('eyebrow').textContent='VINTAGE AIR RALLY';$('title').textContent=procedural?'Wild skies':'Ready for takeoff?';$('message').textContent=procedural?'Route '+save.route+' of '+LIMIT.toLocaleString()+' · Best '+save.routeBest:'Collect glowing pennants, then land on the far airstrip.';$('primary').textContent=procedural?'Fly route '+save.route:'Fly mission';
 MISSIONS.forEach((m,i)=>$('levels').append(button(['Meadow','Coast','Ridge'][i]+(i>=save.unlocked?' 🔒':''),i===chosen&&!procedural,i>=save.unlocked,()=>{procedural=false;chosen=i;panel('menu')})));
 $('levels').append(button('Wild routes',procedural,false,()=>{procedural=true;panel('menu')}));
 }else if(state==='paused'){$('eyebrow').textContent='HOLDING PATTERN';$('title').textContent='Paused';$('message').textContent='Your rally can wait.';$('primary').textContent='Resume'}
 else if(state==='won'){$('eyebrow').textContent='✦ PERFECT LANDING ✦';$('title').textContent='Rally complete!';$('message').textContent=s.rings+' pennants · '+s.score+' points · '+Math.round(s.t)+' seconds';$('primary').textContent=procedural||chosen<2?'Next course':'Play again'}
 else{$('eyebrow').textContent='BACK TO THE AIRSTRIP';$('title').textContent='Try another flight';$('message').textContent=s.rings+'/'+s.level.count+' pennants collected · '+s.score+' points';$('primary').textContent='Try again'}
 $('pause').textContent=state==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',state==='paused'?'Resume game':'Pause game');hud()
}
function resume(){if(mode!=='paused')return;mode='live';clear();last=acc=0;$('overlay').hidden=true;$('pause').textContent='Ⅱ';$('pause').setAttribute('aria-label','Pause game');canvas.focus({preventScroll:true})}
$('primary').onclick=()=>{if(mode==='paused')resume();else if(mode==='won'){if(!procedural)chosen=Math.min(2,chosen+1);initialise()}else initialise()};
$('secondary').onclick=()=>panel('menu');$('pause').onclick=()=>mode==='live'?panel('paused'):resume();$('help').onclick=()=>{if(mode==='live')panel('paused');$('helpbox').showModal()};document.querySelector('lja-effects').shadowRoot.querySelector('button').addEventListener('click',()=>{if(mode==='live')panel('paused')});
addEventListener('blur',()=>{if(mode==='live')panel('paused')});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')panel('paused')});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(mode==='live')panel('paused');else if(mode==='paused'&&!$('helpbox').open&&!document.querySelector('lja-effects').shadowRoot.querySelector('dialog').open)resume();return}if(keymap[e.key]&&mode==='live'){e.preventDefault();keys.add(keymap[e.key])}});addEventListener('keyup',e=>{if(keymap[e.key])keys.delete(keymap[e.key])});
const controls=document.querySelector('.controls');
function at(x,y){return document.elementFromPoint(x,y)?.closest('[data-action]')?.dataset.action}
function multi(e){if(mode!=='live')return;e.preventDefault();for(const t of e.changedTouches){if(e.type==='touchend'||e.type==='touchcancel')touches.delete(t.identifier);else{const a=at(t.clientX,t.clientY);if(a)touches.set(t.identifier,a);else touches.delete(t.identifier)}}}
for(const type of ['touchstart','touchmove','touchend','touchcancel'])controls.addEventListener(type,multi,{passive:false});
for(const b of buttons){b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||mode!=='live')return;e.preventDefault();b.setPointerCapture(e.pointerId);touches.set('p'+e.pointerId,b.dataset.action)});for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>touches.delete('p'+e.pointerId))}
function hud(){$('route').textContent=s.level.name;$('hearts').textContent='♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts);$('pennants').textContent='⚑ '+s.rings+'/'+s.level.count;$('score').textContent=s.score+' pts';canvas.setAttribute('aria-label',s.level.name+', '+s.hearts+' hearts, '+s.rings+' of '+s.level.count+' pennants, '+Math.round(s.y)+' altitude position')}
const palettes={meadow:['#7fbec1','#f7e7b3','#95b897','#416f67','#b0d286','#8e7654'],coast:['#5893b1','#cde9df','#88bec7','#426f80','#a6c6ab','#857c70'],ridge:['#b39bc4','#ffd5be','#977fa9','#645e90','#a4ad91','#887777']};
function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
function line(a,b,c,d,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
function text(str,x,y,size=9,fill='#fff1c2',align='left'){ctx.font='700 '+size+'px monospace';ctx.textAlign=align;ctx.fillStyle=fill;ctx.fillText(str,x,y)}
function plane(){ctx.save();ctx.translate(s.x,s.y);ctx.scale(s.dir,1);ctx.rotate(s.pitch);const ivory='#f8e5ab',red='#bc5a49',dark='#543c36';rect(-14,-3,27,6,red);polygon([[-14,-2],[-21,-11],[-16,-11],[-8,-2]],red);rect(-23,-3,12,2,ivory);rect(1,-12,18,3,ivory);rect(0,4,17,3,ivory);line(3,-9,3,4,dark);line(15,-9,15,4,dark);line(3,-9,15,4,dark,.6);line(15,-9,3,4,dark,.6);rect(11,-3,5,5,'#f2d184');circle(-2,-5,3,'#2b4446');rect(16,-1,6,2,dark);line(21,-6,21,6,'#fff0c5',1.5);line(10,3,8,9,dark);line(0,3,3,9,dark);circle(6,10,2.8,dark);circle(-13,4,1.4,dark);ctx.restore()}
function draw(){const p=palettes[s.level.theme],c=canvas;ctx.setTransform(1,0,0,1,0,0);rect(0,0,c.width,c.height,'#19343e');ctx.setTransform(scale,0,0,scale,ox,oy);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();let grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,p[0]);grad.addColorStop(1,p[1]);rect(0,0,W,H,grad);circle(267,31,17,'#fff2c6');
 for(let i=-1;i<6;i++){let x=i*84-(cam*.15)%84;circle(x+10,42+(i%3)*7,9,'#fff2d3a8');circle(x+23,40+(i%3)*7,12,'#fff2d3a8');rect(x,43+(i%3)*7,38,7,'#fff2d3a8')}
 for(let j=0;j<2;j++){ctx.fillStyle=p[j+2];ctx.beginPath();ctx.moveTo(0,H);for(let x=-30;x<=W+30;x+=18){let y=123+j*28+Math.sin((x+cam*(.18+j*.16))/44)*14+Math.cos((x+cam*.22)/22)*6;ctx.lineTo(x,y)}ctx.lineTo(W,H);ctx.closePath();ctx.fill()}
 ctx.save();ctx.translate(-cam,0);
 ctx.fillStyle=p[4];ctx.beginPath();ctx.moveTo(cam,H);for(let x=Math.floor(cam)-2;x<=cam+W+3;x+=3)ctx.lineTo(x,ground(s.level,x));ctx.lineTo(cam+W,H);ctx.closePath();ctx.fill();ctx.fillStyle=p[5];ctx.beginPath();ctx.moveTo(cam,H);for(let x=Math.floor(cam)-2;x<=cam+W+3;x+=3)ctx.lineTo(x,ground(s.level,x)+7);ctx.lineTo(cam+W,H);ctx.closePath();ctx.fill();
 for(const x of [0,s.level.finish]){rect(x,179,s.level.runway,5,'#52686a');for(let a=x+8;a<x+s.level.runway;a+=19)rect(a,180,9,1,'#f3dfab');rect(x+10,167,2,13,'#3e5352');polygon([[x+12,167],[x+29,171],[x+12,175]],'#eea763');text(x===0?'START':'LAND',x+35,175,7,'#334a48')}
 for(const ring of s.level.rings){ctx.strokeStyle=ring.got?'#f9f5d782':'#fff0a8';ctx.lineWidth=ring.got?1:2;ctx.beginPath();ctx.arc(ring.x,ring.y,ring.r,0,Math.PI*2);ctx.stroke();if(!ring.got){rect(ring.x-1,ring.y-10,2,19,'#6b5a43');polygon([[ring.x+1,ring.y-10],[ring.x+13,ring.y-6],[ring.x+1,ring.y]],'#df8054');circle(ring.x-13,ring.y-13,2,'#fff3b4')}}
 plane();ctx.restore();
 // Top route map and objective cue.
 rect(6,5,308,17,'#233f46c9');rect(14,12,170,3,'#f9e5ae75');for(const r of s.level.rings)circle(14+170*r.x/s.level.len,13.5,2.2,r.got?'#a9e3b7':'#ffc76d');rect(14+170*s.level.finish/s.level.len,9,3,9,'#fff7cf');circle(14+170*s.x/s.level.len,13.5,3,'#fff');text(s.rings===s.level.count?'SLOW + LAND':'FIND EACH FLAG',307,16,8,'#fff2ca','right');
 const next=s.level.rings.find(r=>!r.got);if(next&&(next.x<cam+8||next.x>cam+W-8)){text(next.x<cam?'◀ FLAG':'FLAG ▶',next.x<cam?8:312,39,9,'#4b4c3b',next.x<cam?'left':'right')}
 ctx.restore()
}
function resize(){let b=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);canvas.width=Math.max(1,Math.round(b.width*d));canvas.height=Math.max(1,Math.round(b.height*d));scale=Math.min(canvas.width/W,canvas.height/H);ox=(canvas.width-W*scale)/2;oy=(canvas.height-H*scale)/2;draw()}
new ResizeObserver(resize).observe(canvas);
function tick(now){let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(mode==='live'){acc+=dt;const i=input();while(acc>=1/120&&s.status==='live'){step(s,1/120,i);acc-=1/120;for(const e of s.events){const r=canvas.getBoundingClientRect(),point={x:r.left+(ox+(e.x-cam)*scale)/(canvas.width/r.width),y:r.top+(oy+e.y*scale)/(canvas.height/r.height)};if(e.type==='ring')fx.emit('match',point);else if(e.type==='bump')fx.emit('blocked',point);else if(e.type==='win')fx.emit('complete',point);else if(e.type==='land'||e.type==='takeoff')fx.emit('select',point)}}cam=Math.max(0,Math.min(s.level.len-W,s.x-W*.40));for(const b of buttons)b.classList.toggle('active',i[b.dataset.action]);hud();if(s.status!=='live'){if(procedural){save.routeBest=Math.max(save.routeBest,s.score);if(s.status==='won'){save.routesCleared=Math.max(save.routesCleared,s.seed);save.route=Math.min(LIMIT,s.seed+1)}}else{save.best[chosen]=Math.max(save.best[chosen],s.score);if(s.status==='won')save.unlocked=Math.max(save.unlocked,Math.min(3,chosen+2))}persist();panel(s.status)}}draw();requestAnimationFrame(tick)}
panel('menu');requestAnimationFrame(tick);
