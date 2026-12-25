
let effects=null;if(typeof document!=='undefined')import('../_effects/effects.mjs?fx=1').then(({createEffects})=>{effects=createEffects({host:document.querySelector('header')})}).catch(()=>{});
"use strict";
const $=id=>document.getElementById(id), cv=$("stage"),ctx=cv.getContext("2d");
const W=360,H=340,KEY="lja.snapshot-safari.best.v1", names=["Fox","Owl","Deer","Frog"];
const ink="#192d29", tones=["#ef986e","#b9addd","#f4cb88","#8ad3a1"];
let best=0, score=0,film=8,done=0,state="menu",time=0,last=0,subject,flash=0,line="",ot=0;
try{best=Number(localStorage.getItem(KEY))||0;}catch{}
function sync(msg=""){
 $("score").textContent="Pts "+score;$("best").textContent="Best "+best;$("extra").textContent="Film "+film;
 $("layer").hidden=state==="play";$("heading").textContent=state==="over"?"Roll developed":"Into the thicket";
 $("detail").textContent=state==="over"?`Your best shots earned ${score} points. Try a fresh roll?`:"Photograph the requested animal when it’s alone inside the bracket. Blurry shots still use film.";
 $("action").textContent=state==="menu"?"Start roll":state==="over"?"Play again":"Take photo";
 if(msg)$("announcement").textContent=msg;
}
function setup(){
 time=0;ot=0;
 subject={name:done%4, dir:done%2?1:-1, speed:Math.min(147,82+done*7)};
}
function xAt(k){
 const half=k===0?subject.speed:Math.max(70,subject.speed-15);
 const raw=time*half+(k===0?0:k===1?100+done%3*24:265);
 const q=(raw%790);const x=q<=395?q-18:772-q;
 return subject.dir===1?x:W-x;
}
function details(){
 return [0,1,2].map((i)=>({x:xAt(i),kind:(subject.name+i)%4,y:i===0?171:i===1?176:135+14*Math.sin(time*3+done)}));
}
function act(){
 if(state!=="play"){state="play";score=0;film=8;done=0;line="";flash=0;setup();sync();return;}
 if(ot>0)return;
 film--;
 const p=details(), slow=Math.abs(p[0].x-180), overlap=p.slice(1).some(q=>Math.abs(q.x-p[0].x)<38&&Math.abs(q.y-p[0].y)<38);
 if(slow<44&&!overlap){effects?.emit('match',cv);const pts=slow<13?3:1;score+=pts;line=pts===3?"Perfect portrait +3":"Good shot +1";best=Math.max(score,best);try{localStorage.setItem(KEY,String(best));}catch{}}
 else {effects?.emit('blocked',cv);line=overlap&&slow<44?"Photobomb!":"Subject out of frame";}
 flash=.17;ot=.7;sync(line);
}
function update(dt){
 if(state!=="play")return;
 if(ot>0){ot-=dt;flash=Math.max(0,flash-dt);if(ot<=0){if(!film){state="over";sync("Roll developed");}else{done++;setup();}}}
 else time+=dt;
}
function disk(x,y,rx,ry,color){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
}
function block(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();}
function label(text,x,y,color,px){ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="800 "+px+"px system-ui";ctx.fillStyle=color;ctx.fillText(text,x,y);}
function animal({x,y,kind}){
 const a=tones[kind];disk(x,y+22,20,4,"#192d294b");disk(x,y+3,14,16,a);
 if(kind===1){disk(x-11,y+4,6,13,a);disk(x+11,y+4,6,13,a);}
 else if(kind===3){disk(x-9,y-13,6,7,a);disk(x+9,y-13,6,7,a);}
 else {disk(x-9,y-15,5,9,a);disk(x+9,y-15,5,9,a);}
 disk(x-5,y-4,2,2,ink);disk(x+5,y-4,2,2,ink);if(kind===1)disk(x,y+1,3,4,"#f9cb72");else disk(x,y+3,3,2,ink);
}
function draw(){
 const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,"#70a58c");grad.addColorStop(.67,"#a8caa2");grad.addColorStop(1,"#466e65");ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 for(let i=0;i<21;i++){const x=(i*127.7)%W,y=(i*71.8)%162;disk(x,y,24,72,i%2?"#407c6d70":"#3d775850");}
 for(let i=0;i<28;i++){const x=(i*139.3)%W,y=193+(i*73.8)%H*.43;disk(x,y,12,i%5*4+5,i%2?"#54887665":"#bada9a77");}
 if(state==="play"){
 const p=details();p.slice().sort((a,b)=>a.y-b.y).forEach(animal);
 ctx.strokeStyle="#fff1ba";ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.strokeRect(136,124,88,77);ctx.setLineDash([]);
 block(95,25,170,39,11,ink);label("Find the "+names[subject.name],180,44,tones[subject.name],17);
 if(ot>0){block(86,249,188,36,10,ink);label(line,180,267,"#fff1cf",15);}
 if(flash>0){ctx.fillStyle="rgba(255,255,240,"+flash*2+")";ctx.fillRect(0,0,W,H);}
 }
}
function scale(){const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio);cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(cv.width/W,0,0,cv.height/H,0,0);draw();}
function tick(now){update(Math.min(.04,(now-(last||now))/1000));last=now;draw();requestAnimationFrame(tick);}
$("action").addEventListener("click",act);cv.addEventListener("pointerdown",e=>{if(e.button===0){e.preventDefault();act();}});
window.addEventListener("keydown",e=>{if(e.code==="Space"&&!e.repeat){e.preventDefault();act();}});
new ResizeObserver(scale).observe(cv);sync();scale();requestAnimationFrame(tick);
