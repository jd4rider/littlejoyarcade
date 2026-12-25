import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import * as P from "./physics.js";
const $=id=>document.getElementById(id);
const canvas=$("stage"), ctx=canvas.getContext("2d"), flip=$("flip");
const E=Object.fromEntries(["score","best","drops","order","flavor","progress","overlay","overlayTitle","overlayText","toast","status"].map(id=>[id,$(id)]));
const KEY="lja.pancake-panic.best.v1";
let best=0;
try {best=Math.max(0,Number(localStorage.getItem(KEY))||0);}catch{}
let time=0,last=0,mode="start",ticket=0,score=0,drops=3,stack=[],air=null,pieces=[],cooldown=0,toastUntil=0,combo=0,frame=0;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
function notify(s,delay=1.15){E.toast.textContent=s;E.status.textContent=s;toastUntil=time+delay;}
function sync(){
  const order=P.order(ticket);
  E.score.textContent=score;
  E.best.textContent=best;
  E.drops.textContent=drops;
  E.order.textContent="Ticket "+String(ticket+1).padStart(2,"0");
  E.flavor.textContent=order.name;
  E.progress.textContent=stack.length+" / "+order.need;
  E.flavor.parentElement.parentElement.classList.toggle("blue",P.berry(ticket,stack.length));
  E.overlay.hidden=mode==="play";
  flip.textContent=mode==="start"?"Start shift":mode==="over"?"Try again":"Flip";
  flip.setAttribute("aria-disabled",String(mode==="play"&&(air!==null||cooldown>time)));
}
function addScore(n){score+=n;if(score>best){best=score;try{localStorage.setItem(KEY,String(best));}catch{}}}
function start(){
  time=0;mode="play";ticket=0;score=0;drops=3;stack=[];air=null;pieces=[];cooldown=0;combo=0;
  E.toast.textContent="";E.status.textContent="First ticket: five buttermilk pancakes.";
  sync();
}
function throwCake(){
  if(mode!=="play"){start();return;}
  if(air||cooldown>time)return;
  air={x:P.panX(time,ticket),vx:P.panVelocity(time,ticket)*.30,time,dt:P.impactTime(stack.length),berry:P.berry(ticket,stack.length)};
  E.status.textContent="Pancake flipping.";sync();
}
function tumble(x,y,berry,i){
  pieces.push({x,y,berry,s:time,dx:(i%2===0?-1:1)*(18+(i*47)%96),dy:-(110+(i*23)%90),rot:i*.43});
}
function finishCake(){
  const q=air;
  const at=q.time+q.dt;
  const x=q.x+q.vx*q.dt;
  const r=P.place(at,ticket,stack,x);
  air=null;
  if(r.kind==="miss"||r.kind==="topple"){effects.emit('blocked',canvas);
    drops--;combo=0;
    if(r.kind==="topple"){
      const cx=P.cartX(time,ticket);
      r.stack.forEach((v,i)=>tumble(cx+v.shift,P.BASE-i*9,v.berry,i));
      stack=[];
    }else tumble(x,P.deckY(stack.length),q.berry,3);
    if(drops<=0){
      mode="over";
      E.overlayTitle.textContent="Shift over!";
      E.overlayText.textContent=score+" points • "+ticket+" "+(ticket===1?"order":"orders")+" served. Try a fresh batch?";
      E.toast.textContent="";
      E.status.textContent="Shift over. Score "+score+".";
    }else notify(r.kind==="topple"?"Stack toppled! Try centering each flip.":"Missed the stack!",1.4);
    cooldown=time+.30;
  }else{
    stack=r.stack;
    const perfect=r.kind==="perfect";
    combo=perfect?combo+1:0;
    const points=(q.berry?25:15)+(perfect?10+Math.min(combo-1,5)*3:0);
    addScore(points);
    if(stack.length===P.order(ticket).need){effects.emit('complete',canvas);
      const cx=P.cartX(time,ticket);stack.forEach((v,i)=>pieces.push({x:cx+v.shift,y:P.BASE-i*9,berry:v.berry,s:time,dx:190,dy:-130,rot:0,serve:true}));
      ticket++;addScore(50);stack=[];cooldown=time+.56;
      notify("Order served!  +50",1.55);
    } else {
      effects.emit(perfect?'match':'select',canvas);notify(perfect?"Perfect!  +"+points:"Stacked!  +"+points,.78);
      cooldown=time+.15;
    }
  }
  sync();
}
function rr(x,y,w,h,r,fill,stroke,line=1){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
}
function ellipse(x,y,rx,ry,fill,stroke,line=1){
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=line;ctx.stroke();}
}
function line(x,y,x2,y2,stroke,w=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();
}
function cake(x,y,berry,angle=0,squish=1){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(1,squish);
  const w=berry?24:29;
  ellipse(0,3,w,7,"#8b3e24","#5c2f2d",1);
  ellipse(0,0,w,6.8,berry?"#d38a8d":"#ffca71","#7f3c2c",1);
  ellipse(0,-.7,w-4,3.8,berry?"#ffbaaa":"#ffdfa2");
  if(berry){for(const [px,py] of [[-12,-1],[-3,2],[4,-2],[14,1]])ellipse(px,py,2.4,1.35,"#554775");}
  else {line(-12,-1,3,-2,"#fff2bd",1.3);line(10,1,18,0,"#fff2bd",1.2);}
  ctx.restore();
}
function scene(){
  const g=ctx.createLinearGradient(0,0,0,350);g.addColorStop(0,"#f4a993");g.addColorStop(.66,"#ffe4b7");g.addColorStop(1,"#c77579");
  ctx.fillStyle=g;ctx.fillRect(0,0,360,350);
  for(let i=0;i<13;i++){ctx.fillStyle=i%2?"#f6c69a":"#edaa8b";ctx.fillRect(i*28,0,27,236);}
  rr(42,24,276,116,26,"#713c4c","#ab5e63",5);
  rr(50,31,260,101,20,"#83698b","#ffdfb7",2);
  ctx.save();ctx.beginPath();ctx.roundRect(51,32,258,99,19);ctx.clip();
  const sky=ctx.createLinearGradient(0,33,0,126);sky.addColorStop(0,"#77688e");sky.addColorStop(1,"#f39986");ctx.fillStyle=sky;ctx.fillRect(50,31,260,102);
  ellipse(254,74,22,22,"#ffce91");
  for(let i=0;i<10;i++){const x=((i*42+200-time*9)%380+380)%380-20,h=13+(i*28)%34;ctx.fillStyle=i%2?"#a46b80":"#8c5978";ctx.fillRect(x,132-h,30,h);}
  ctx.restore();
  rr(155,31,7,101,3,"#673d55");rr(235,31,7,101,3,"#673d55");
  rr(245,155,89,41,7,"#a6535f","#7e4055",2);
  ctx.fillStyle="#ffe5ae";ctx.textAlign="center";ctx.font="700 10px system-ui";ctx.fillText("HOT CAKES",289,181);
  rr(20,184,102,26,8,"#ba6973","#8b505e",2);
  ctx.fillStyle="#ffe7bb";ctx.font="800 9px system-ui";ctx.fillText("OPEN ALL NIGHT",71,200);
  for(let x=0;x<360;x+=20)for(let y=214;y<276;y+=18){
    ctx.fillStyle=((x/20+(y-214)/18)%2===0)?"#fae3ba":"#e69b8f";ctx.fillRect(x,y,19,17);
  }
  ctx.fillStyle="#e19ba0";ctx.fillRect(0,271,360,79);
  ctx.fillStyle="#e9b0a3";ctx.fillRect(0,273,360,6);
  for(let i=-1;i<12;i++){
    const x=((i*48+480-time*25)%480+480)%480-48;
    line(x,349,x+29,279,"#bd7b88",1);
  }
  line(0,295,360,295,"#bd7b88");line(0,322,360,322,"#bd7b88");
  if(mode!=="start"){const cx=P.cartX(time,ticket);cart(cx);drawStack(cx);}
  const px=P.panX(time,ticket);
  line(px+18,311,px+62,319,"#382638",9);line(px+32,313,px+60,318,"#6a4b59",2);
  ellipse(px,310,35,11,"#402938","#231b24",2);
  ellipse(px,306,33,8,"#55364a","#402938",1.7);
  if(!air&&mode!=="over")cake(px,301,P.berry(ticket,stack.length));
}
function cart(x){
  ellipse(x,289,63,8,"#a86877");
  rr(x-51,254,102,24,9,"#ac4961","#653545",2);
  rr(x-58,249,116,10,4,"#e39a70","#824655",2);
  line(x-42,267,x+42,267,"#f3b294",2.2);
  line(x-50,255,x-65,245,"#6a4156",4);
  for(const dx of [-32,32]){
    ellipse(x+dx,282,10,10,"#3c3345","#6a4458",2);
    ellipse(x+dx,282,3.3,3.3,"#ebba9a");
    line(x+dx+Math.cos(time*9)*4,282+Math.sin(time*9)*4,x+dx+Math.cos(time*9)*8,282+Math.sin(time*9)*8,"#947281",2);
  }
}
function drawStack(cx){
  ellipse(cx,248,31,5,"#fff2c9","#925067",1.3);
  if(stack.length===0)return;
  const slant=P.lean(time,ticket,stack);
  stack.forEach((v,i)=>{
    const prevShift=i===0?0:stack[i-1].shift;
    const offset=(i/(Math.max(1,stack.length-1)))*slant+(v.shift-prevShift)*.28;
    cake(cx+offset,243-i*9,v.berry,clamp(slant*.0015,-.12,.12));
  });
}
function guide(){
  const p=P.prediction(time,ticket,stack), target=P.topX(time+p.dt,ticket,stack);
  flip.dataset.aim=p.good?"ready":"wait";
  const good=p.good?"#246d58":"#95394f";
  const y=P.deckY(stack.length)-4;
  ctx.save();ctx.setLineDash([3,4]);line(p.x,y-47,p.x,y-10,good,1.6);ctx.restore();
  ctx.beginPath();ctx.moveTo(p.x-5,y-14);ctx.lineTo(p.x+5,y-14);ctx.lineTo(p.x,y-7);ctx.closePath();ctx.fillStyle=good;ctx.fill();
  line(target-p.radius,y-5,target+p.radius,y-5,good,1.5);
  line(target-p.radius,y-9,target-p.radius,y-3,good,1.5);
  line(target+p.radius,y-9,target+p.radius,y-3,good,1.5);
  if(p.good){rr(p.x-19,y-64,38,15,7,good);ctx.textAlign="center";ctx.font="900 9px system-ui";ctx.fillStyle="#fff6db";ctx.fillText("FLIP!",p.x,y-53);}
}
function draw(){
  scene();
  if(mode==="play"&&!air&&cooldown<=time){guide();}else flip.dataset.aim="";
  if(air){
    const u=Math.max(0,time-air.time), x=air.x+air.vx*u, y=P.LAUNCH_Y+P.LAUNCH_SPEED*u+P.GRAVITY*u*u*.5;
    const turn=u/air.dt*Math.PI*3;
    ellipse(x,P.deckY(stack.length)+7,10,2,"#804e5c66");
    cake(x,y,air.berry,.13*Math.sin(turn),Math.max(.17,Math.abs(Math.cos(turn))));
  }
  pieces=pieces.filter(p=>time-p.s<.80);
  for(const p of pieces){
    const u=time-p.s;ctx.globalAlpha=Math.min(1,(.8-u)*5);
    cake(p.x+p.dx*u,p.y+p.dy*u+(p.serve?100:480)*u*u,p.berry,p.rot+u*(p.serve?.4:4),.80);
    ctx.globalAlpha=1;
  }
}
function tick(now){
  const before=time;
  time+=Math.min(.04,last?(now-last)/1e3:0);last=now;
  if(mode==="play"&&air&&time-air.time>=air.dt)finishCake();
  if(cooldown>before&&cooldown<=time)sync();
  if(toastUntil>before&&toastUntil<=time)E.toast.textContent="";
  draw();frame=requestAnimationFrame(tick);
}
function resize(){
  const box=canvas.getBoundingClientRect(),dpr=Math.min(2,Math.max(1,devicePixelRatio||1));
  canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));
  ctx.setTransform(canvas.width/360,0,0,canvas.height/350,0,0);
  draw();
}
flip.addEventListener("click",throwCake);
window.addEventListener("keydown",e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===flip)return;
  if(e.code==="Space"||e.code==="Enter"){e.preventDefault();throwCake();}
});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){cancelAnimationFrame(frame);frame=0;return;}
  if(!frame){last=0;frame=requestAnimationFrame(tick);}
});
new ResizeObserver(resize).observe(canvas);
sync();resize();frame=requestAnimationFrame(tick);
