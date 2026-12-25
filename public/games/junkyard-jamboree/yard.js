'use strict';
let effects=null;if(typeof document!=='undefined')import('../_effects/effects.mjs?fx=1').then(({createEffects})=>{effects=createEffects({host:document.querySelector('header')})}).catch(()=>{});

const {Engine, Bodies, Body, Composite} = Matter;
const $=s=>document.querySelector(s), cv=$('canvas'), ctx=cv.getContext('2d'), yard=$('#yard');
const W=360,G=540, PAD=182, edge=160, height=$('#height'), lives=$('#lives');
const items=[
 ['Washer',76,58,'#bcced0','washer'],['Tire',47,47,'#536476','tire'],['Toolbox',65,31,'#dc6950','box'],
 ['I-beam',82,33,'#b18167','beam'],['Oil drum',41,57,'#cf8b36','drum'],['Engine block',59,44,'#779c91','motor'],
 ['Old TV',59,41,'#86759e','tv'],['Wheel rim',38,38,'#8d9da8','rim'],['Battery',64,34,'#a2a555','battery']
];
let engine, junk, falling, index, turns, strikes, best=0, peak, standing, cam, H, scale, time, last, tick, sway, offset, aim, steering, ended, active, settling, sparks, sound, muted=true;
try {best=Number(localStorage.getItem('lja-junkyard-best'))||0;}catch{}
function say(t){$('#message').textContent=t}
function fit(){const w=cv.clientWidth,h=cv.clientHeight,d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;scale=cv.width/W;H=cv.height/scale}
new ResizeObserver(fit).observe(cv); fit();
function reset(){
 engine=Engine.create({enableSleeping:true}); engine.gravity.y=1.03;
 Composite.add(engine.world,[Bodies.rectangle(PAD,G+11,edge,22,{isStatic:true,friction:1}),Bodies.rectangle(PAD,G+145,850,20,{isStatic:true})]);
 junk=[];falling=null;turns=0;index=0;strikes=3;peak=0;standing=0;cam=G-H+46;time=-1.32;last=0;tick=0;sway=0;offset=0;aim=null;steering=0;ended=false;active=0;settling=0;sparks=[];
 $('#finish').hidden=true;$('#drop').disabled=false;$('#drop').firstChild.nodeValue='↓ RELEASE MAGNET ';
 say('First up: a heavy washer. Drop it on the striped pad.');show(0);
}
function show(h){height.textContent=(h/33).toFixed(1)+' m'; $('#best').textContent=(best/33).toFixed(1)+' m';lives.textContent='◆'.repeat(strikes)+'◇'.repeat(3-strikes)}
function held(){
 const a=Math.sin(time*1.48)*(.48+Math.min(turns,15)*.01);
 const auto=PAD+Math.sin(a)*149;
 return {x:Math.max(35,Math.min(W-35,auto+offset)),y:cam+82+Math.cos(a)*16,a};
}
function tone(f=115){if(muted||effects?.soundEnabled()===false)return;try{sound||=new AudioContext(); sound.resume();const o=sound.createOscillator(),g=sound.createGain(),t=sound.currentTime;o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(32,t+.17);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(sound.destination);o.start(t);o.stop(t+.19);}catch{}}
function drop(){if(falling||ended)return;
 const v=items[index], p=held(), x=p.x, y=p.y+18+v[2]/2, cfg={friction:.89,frictionStatic:1.45,restitution:.055,chamfer:{radius:4},density:v[4]==='washer'?.0023:.0016};
 if(v[4]==='tire'||v[4]==='rim')falling=Bodies.circle(x,y,v[1]/2,{...cfg,chamfer:null,friction:.95});
 else if(v[4]==='beam')falling=Body.create({parts:[Bodies.rectangle(x,y-12,v[1],9,cfg),Bodies.rectangle(x,y,31,25,cfg),Bodies.rectangle(x,y+12,v[1],9,cfg)],friction:.9,frictionStatic:1.4,density:.002});
 else falling=Bodies.rectangle(x,y,v[1],v[2],cfg);
 falling.junk=v;falling.hit=false;junk.push(falling);Composite.add(engine.world,falling);
 Body.setVelocity(falling,{x:sway*.58,y:1.6}); Body.setAngularVelocity(falling,sway*.005);active=0;settling=0; $('#drop').disabled=true;
 $('#drop').firstChild.nodeValue='MAGNET RECHARGING… ';say('Incoming '+v[0].toLowerCase()+'…');tone(210);
}
function contact(){Matter.Events.on(engine,'collisionStart',e=>{
 if(!falling||falling.hit)return;
 if(e.pairs.some(({bodyA,bodyB})=>[bodyA,bodyB].some(x=>x===falling||x.parent===falling))){
  falling.hit=true;tone(125+Math.min(200,turns*7));
  if(effects?.particlesEnabled()!==false)for(let i=0;i<14;i++)sparks.push([falling.position.x,falling.bounds.max.y,(Math.random()-.5)*5,-Math.random()*4,19+Math.random()*18]);
 }
})}
function shiftEnd(){ended=true;$('#finish').hidden=false;$('#summary').textContent='Tallest stack: '+(peak/33).toFixed(1)+' m • '+turns+' drops';$('#again').focus()}
function finishDrop(){
 const lost=falling.position.y>G+36, top=junk.reduce((m,b)=>b.position.y<G+8?Math.min(m,b.bounds.min.y):m,G), h=G-top, toppled=standing-h>48;
 turns++;if(lost||toppled)strikes--;
 standing=h; if(h>peak)peak=h;if(peak>best){best=peak;try{localStorage.setItem('lja-junkyard-best',String(best))}catch{}}
 if(!strikes){show(h);shiftEnd();return}
 if(lost||toppled){tone(78)}
 falling=null;index=turns<8?turns:1+Math.floor(Math.random()*(items.length-1)); const next=items[index][0];
 say((lost?'Over the edge. ':toppled?'Tower toppled! ':turns%3===0?'Nice stack! ':'Landed! ')+'Next: '+next+'.');
 $('#drop').disabled=false;$('#drop').firstChild.nodeValue='↓ RELEASE MAGNET ';show(h);
}
function physics(){
 if(ended)return;
 time+=1/60; const a=Math.sin(time*1.48)*(.48+Math.min(turns,15)*.01);
 if(steering)aim=Math.max(35,Math.min(W-35,held().x+steering*8));
 const target=aim===null?0:aim-(PAD+Math.sin(a)*149);
 offset+=(target-offset)*.25;const pos=held();
 sway=pos.x-last;last=pos.x;
 Engine.update(engine,1000/60);
 if(falling){
   active++;
   const moving=falling.speed>.45||Math.abs(falling.angularSpeed)>.035;
   settling=falling.hit&&!moving?settling+1:0;
   if(falling.position.y>G+47||settling>30||active>235) finishDrop();
 }
 for(const b of junk) if(b!==falling&&b.position.y>G+37){Composite.remove(engine.world,b)}
 junk=junk.filter(b=>b===falling||b.position.y<=G+37);
 const highest=junk.reduce((m,b)=>b!==falling?Math.min(m,b.bounds.min.y):m,G);
 const targetCam=Math.min(G-H+47,highest-H+Math.max(115,H*.47));
 cam+=(targetCam-cam)*.065;
}
function rect(x,y,w,h,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function ellipse(x,y,rx,ry,color){if(rx<=0||ry<=0)return;ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function art(v,x,y,a=0){
 const [,w,h,c,k]=v;ctx.save();ctx.translate(x,y);ctx.rotate(a);
 if(k==='tire'||k==='rim'){
  ellipse(0,0,w/2,w/2,'#132328');ellipse(0,-1,w/2-3,w/2-3,c);ctx.lineWidth=2;ctx.strokeStyle='#263d45';
  for(let i=0;i<12;i++){ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(-3,-w/2+6);ctx.lineTo(3,-w/2+3);ctx.stroke();}
  ellipse(0,0,w*.29,w*.29,k==='rim'?'#b4ced0':'#18292b');ellipse(0,0,w*.17,w*.17,'#40565b');ellipse(0,0,w*.08,w*.08,'#151e22');
 }else{
  if(k==='beam'){rect(-w/2,-17,w,11,2,'#5a412e');rect(-15,-13,30,26,3,c);rect(-w/2,6,w,11,2,'#5a412e');rect(-w/2+1,-16,w-2,6,2,c);rect(-w/2+1,7,w-2,6,2,c);}
  else {
   rect(-w/2,-h/2,w,h,5,'#152528');rect(-w/2+2,-h/2+2,w-4,h-4,4,c);rect(-w/2+6,-h/2+4,w-12,3,1,'#ffffff50');
   if(k==='washer'){ellipse(0,5,19,18,'#43595c');ellipse(0,5,14,13,'#7eadb0');ellipse(-4,0,5,3,'#c4e4dd');rect(-w/2+7,-h/2+9,17,4,1,'#486565');ellipse(w/2-11,-h/2+11,3,3,'#e6674a')}
   if(k==='drum') for(const dy of [-17,3,21])rect(-w/2,dy,w,4,2,'#704f2b');
   if(k==='box'){rect(-w/2,-1,w,4,1,'#783a33');rect(-7,-5,14,9,1,'#ffd682');rect(-11,-h/2+4,22,3,1,'#553b35')}
   if(k==='motor'){for(let i=-2;i<=2;i++)rect(i*8-2,-12,5,25,2,'#415b52');ellipse(0,0,8,8,'#adc0b5');}
   if(k==='tv'){rect(-w/2+6,-h/2+7,w-21,h-14,6,'#203b43');rect(-w/2+10,-h/2+10,w-29,h-21,4,'#648f8f');ellipse(w/2-9,0,3,3,'#e6be82')}
   if(k==='battery'){rect(-w/2+4,-h/2+4,w-8,5,2,'#3c4334');ctx.fillStyle='#273331';ctx.font='bold 17px monospace';ctx.textAlign='center';ctx.fillText('+   −',0,10)}
  }
  for(const i of [-1,1])ellipse(i*(w/2-6),h/2-6,1.3,1.3,'#3b4545');
 }ctx.restore();
}
function draw(){
 if(!H||!scale)return;
 ctx.setTransform(scale,0,0,scale,0,0);
 const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#52645e');sky.addColorStop(.58,'#8b8e69');sky.addColorStop(1,'#af9969');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 ellipse(281,70,31,31,'#f7d69479');
 for(let i=0;i<12;i++){const x=i*33-15, high=22+(i*29%50);rect(x,H-46-high,26,high+60,2,i%2?'#34484688':'#3e504888');rect(x+6,H-53-high,3,10,0,'#35494688')}
 ctx.save();ctx.translate(0,-cam);
 ctx.strokeStyle='#253e40';ctx.lineWidth=19;ctx.beginPath();ctx.moveTo(18, cam+32);ctx.lineTo(18,Math.max(cam+70,G));ctx.stroke();
 for(let i=0;i<Math.ceil(H/30);i++){ctx.strokeStyle='#61706a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(10,cam+40+i*30);ctx.lineTo(25,cam+56+i*30);ctx.stroke()}
 rect(6,G+25,W-12,25,2,'#344743');rect(PAD-edge/2,G,edge,15,3,'#283b3d');
 ctx.save();ctx.beginPath();ctx.rect(PAD-edge/2+2,G+2,edge-4,11);ctx.clip();for(let i=95;i<270;i+=15){ctx.fillStyle='#f2b950';ctx.beginPath();ctx.moveTo(i,G);ctx.lineTo(i+7,G);ctx.lineTo(i-3,G+15);ctx.lineTo(i-10,G+15);ctx.fill()}ctx.restore();
 if(!turns&&!falling) {ctx.strokeStyle='#fff7c5a8';ctx.setLineDash([5,6]);ctx.strokeRect(PAD-39,G-59,78,58);ctx.setLineDash([]);}
 for(const b of junk)art(b.junk,b.position.x,b.position.y,b.angle);
 const p=held();
 rect(13,cam+12,320,14,3,'#253d40');rect(15,cam+13,313,4,2,'#e9ad54');rect(167,cam+13,27,14,3,'#cf8f4e');
 ctx.strokeStyle='#19282c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(PAD,cam+25);ctx.lineTo(p.x,p.y);ctx.stroke();
 if(!falling&&!ended){
  ctx.strokeStyle='#f8e4a677';ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(p.x,p.y+20+items[index][2]);ctx.lineTo(p.x,Math.min(G,cam+H-26));ctx.stroke();ctx.setLineDash([]);
  art(items[index],p.x,p.y+18+items[index][2]/2,p.a*.32);
 }
 rect(p.x-17,p.y-2,34,20,5,'#2a3738');rect(p.x-17,p.y-2,34,12,5,falling?'#97634c':'#ee7951');rect(p.x-10,p.y,20,3,1,'#ffd695');
 for(const s of sparks){s[0]+=s[2];s[1]+=s[3];s[3]+=.18;s[4]--;if(effects?.particlesEnabled()!==false)ellipse(s[0],s[1],1.4,1.4,'#ffe49a');}sparks=sparks.filter(s=>s[4]>0);
 ctx.restore();
}
function loop(t){if(!tick)tick=t;let n=0;while(t-tick>=1000/60&&n++<5){physics();tick+=1000/60;}if(n>=5)tick=t;draw();requestAnimationFrame(loop)}
function pointer(e){const r=cv.getBoundingClientRect();aim=Math.min(W-35,Math.max(35,(e.clientX-r.left)/r.width*W))}
let pointerId=null;
yard.addEventListener('pointerdown',e=>{if(ended||e.button!==0||pointerId!==null)return;pointerId=e.pointerId;yard.setPointerCapture(e.pointerId);pointer(e)});
yard.addEventListener('pointermove',e=>{if(e.pointerId===pointerId)pointer(e)});
function release(e){if(e.pointerId===pointerId){pointerId=null;aim=null}}
yard.addEventListener('pointerup',release);yard.addEventListener('pointercancel',release);yard.addEventListener('lostpointercapture',release);
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||ended)return;
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault();steering=e.code==='ArrowLeft'?-1:1}
 if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(!e.repeat)drop()}
});
window.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight'].includes(e.code)){steering=0;aim=null}});
window.addEventListener('blur',()=>{steering=0;aim=null});
$('#mute').onclick=()=>{muted=!muted;$('#mute').setAttribute('aria-pressed',String(!muted));tone(220)};
$('#drop').onclick=drop;$('#again').onclick=()=>{reset();contact();$('#drop').focus()};
reset();contact();requestAnimationFrame(loop);
