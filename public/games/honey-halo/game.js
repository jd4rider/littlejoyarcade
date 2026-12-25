
let effects=null;if(typeof document!=='undefined')import('../_effects/effects.mjs?fx=1').then(({createEffects})=>{effects=createEffects({host:document.querySelector('header')})}).catch(()=>{});
"use strict";
const $=id=>document.getElementById(id), cv=$("stage"),ctx=cv.getContext("2d"),action=$("action");
const key="lja.honey-halo.best.v1", orbit={x:180,y:166,r:73}, W=360,H=340;
let score=0, best=0, lives=3, level=0, held=false, mode="menu", theta=0, t=0, stamp=0, ship, sparks=[], ring={x:298,y:116,r:23}, portrait;
try{best=Number(localStorage.getItem(key))||0;}catch{}
function sync(message=""){
  $("score").textContent="Blooms "+score;$("best").textContent="Best "+best;$("extra").textContent="Lives "+lives;
  if(message)$("announcement").textContent=message;
  $("layer").hidden=mode!=="menu"&&mode!=="over";
  $("heading").textContent=mode==="over"?"Time to buzz home":"Spring into bloom";
  $("detail").textContent=mode==="over"?`${score} flowers pollinated. Try a cleaner release.`:"Hold to circle the flower. Release when the dotted flight path reaches the glowing bloom.";
  action.textContent=mode==="menu"?"Start buzz":mode==="over"?"Try again":mode==="flight"?"Bee in flight…":"Hold & release";
}
function resetRound(){
  t=0;theta=0;ship=null;mode="orbit";sync();
}
function start(){score=0;lives=3;level=0;sparks=[];ring={x:298,y:116,r:23};resetRound();}
function point(){
  return {x:orbit.x+orbit.r*Math.cos(theta),y:orbit.y+orbit.r*Math.sin(theta),vx:-180*Math.sin(theta),vy:180*Math.cos(theta)};
}
function target(){
  if(!level)return ring;
  return {...ring,x:ring.x+Math.sin(t*(1.05+level*.12))*Math.min(17,8+level),y:ring.y+Math.cos(t*.87)*Math.min(22,8+level)};
}
function finish(good){
  effects?.emit(good?'match':'blocked',cv,{particles:!good});
  if(good){
    score++;level++;best=Math.max(score,best);
    try{localStorage.setItem(key,String(best));}catch{}
    const centers=[[288,67],[74,88],[292,244],[72,237],[182,26],[176,302]];
    const [x,y]=centers[(level-1)%centers.length];
    ring={x,y,r:Math.max(12,22-level)};
    if(effects?.particlesEnabled()!==false)for(let j=0;j<16;j++)sparks.push({x:ship.x,y:ship.y,vx:Math.cos(j*2.4)*85,vy:Math.sin(j*2.4)*85,life:.6});
    resetRound();sync("Flower pollinated!");
  }else{
    lives--;if(lives===0){mode="over";sync("Run over");}
    else{resetRound();sync("Missed the bloom. Try again.");}
  }
}
function press(){
 if(held)return;
 held=true;
 if(mode==="menu"||mode==="over"){start();return;}
 if(mode==="flight"){held=false;}
}
function release(cancel=false){
 if(!held)return;
 held=false;
 if(!cancel&&mode==="orbit"&&theta>.10){
  ship=point();mode="flight";sync();
 }
}
function tick(now){
 const dt=Math.min(.033,(now-(stamp||now))/1000);stamp=now;t+=dt;
 if(mode==="orbit"&&held)theta+=dt*(1.68+Math.min(.92,level*.065));
 if(mode==="flight"){
   ship.x+=ship.vx*dt;ship.y+=ship.vy*dt;
   const p=target();
   if(Math.hypot(ship.x-p.x,ship.y-p.y)<p.r)finish(true);
   else if(ship.x<-12||ship.x>W+12||ship.y<-12||ship.y>H+12)finish(false);
 }
 for(const p of sparks){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;}
 sparks=sparks.filter(p=>p.life>0);
 draw();requestAnimationFrame(tick);
}
function disk(x,y,r,color,stroke,w=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(color){ctx.fillStyle=color;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
function draw(){
 const bg=ctx.createRadialGradient(180,155,1,180,155,245);bg.addColorStop(0,"#334b49");bg.addColorStop(1,"#1d2426");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 for(let i=0;i<105;i++)disk((i*137.6)%W,(i*99.1)%H,i%9===0?1.4:.6,i%7===0?"#eed799":"#8584a8");
 disk(orbit.x,orbit.y,orbit.r,null,"#9694bc",1.7);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;disk(orbit.x+Math.cos(a)*29,orbit.y+Math.sin(a)*29,17,"#bd789d","#e9a6ba",1.5);}disk(orbit.x,orbit.y,22,"#d79d5e","#ffe4a2",2);
 ctx.save();ctx.translate(orbit.x,orbit.y);ctx.rotate(-.45);ctx.beginPath();ctx.ellipse(0,0,53,10,0,0,Math.PI*2);ctx.strokeStyle="#e2a9bf";ctx.lineWidth=3;ctx.stroke();ctx.restore();
 const p=target();for(let i=0;i<6;i++){const a=i*Math.PI/3;disk(p.x+Math.cos(a)*p.r,p.y+Math.sin(a)*p.r,7,"#f1d890");}disk(p.x,p.y,p.r+5,null,"#c6fe9677",1);disk(p.x,p.y,p.r,"#162430","#dbf7ac",3);disk(p.x,p.y,3,"#e8ffba");
 const s=mode==="flight"?ship:point();
 if(s&&(mode==="orbit"||mode==="flight")){
  if(mode==="orbit"){
   ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+s.vx*1.8,s.y+s.vy*1.8);ctx.strokeStyle="#fff5e2";ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);
  }
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));disk(-1,-4,4,"#fff7eaa0");disk(-1,4,4,"#fff7eaa0");disk(0,0,5,"#ffd65d","#45382a",1.6);disk(4,0,2,"#4b362e");ctx.restore();
 }
 if(effects?.particlesEnabled()!==false)for(const a of sparks){ctx.globalAlpha=a.life/.6;disk(a.x,a.y,2,"#f0ffa3");}ctx.globalAlpha=1;
}
function scale(){
 portrait=cv.getBoundingClientRect();const dpr=Math.min(devicePixelRatio,2);cv.width=portrait.width*dpr;cv.height=portrait.height*dpr;ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);draw();
}
for(const node of [action,cv]){
 node.addEventListener("pointerdown",e=>{if(e.button!==0)return;e.preventDefault();node.setPointerCapture(e.pointerId);press();});
 node.addEventListener("pointerup",()=>release());
 node.addEventListener("pointercancel",()=>release(true));
}
window.addEventListener("keydown",e=>{if(e.code==="Space"){e.preventDefault();if(!e.repeat)press();}});
window.addEventListener("keyup",e=>{if(e.code==="Space"){e.preventDefault();release();}});
window.addEventListener("blur",()=>release(true));
new ResizeObserver(scale).observe(cv);sync();scale();requestAnimationFrame(tick);
