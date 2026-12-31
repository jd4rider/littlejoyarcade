import {createEffects} from '../_effects/effects.mjs?v=2';
export const W=340,H=440,DT=1/120;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
export const dist=(x,y,x2,y2)=>Math.hypot(x-x2,y-y2);
export function circle(ctx,x,y,r,fill,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=2;ctx.strokeStyle=stroke;ctx.stroke()}}
export function line(ctx,x,y,x2,y2,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke()}
export function box(ctx,x,y,w,h,fill,r=6,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.stroke()}}
export function text(ctx,msg,x,y,color='#fff',font='bold 13px system-ui',align='center'){ctx.fillStyle=color;ctx.font=font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(msg,x,y)}
export function glow(ctx,x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0000');circle(ctx,x,y,r,g)}
export function background(ctx,a,b){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<30;i++)circle(ctx,(i*97+23)%340,(i*i*19+31)%420, i%3===0?1.4:.6,'#ffffff19')}
export function mount(spec){
 const $=s=>document.querySelector(s), canvas=$('#field'),ctx=canvas.getContext('2d');
 const effects=createEffects({host:document.querySelector('header')});
 const key='lja:'+spec.id+':v1';let save={level:0,best:null};
 try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&Number.isInteger(raw.level)&&raw.level>=0&&raw.level<spec.levels.length)save={level:raw.level,best:Number.isFinite(raw.best)?raw.best:null}}catch{}
 let level=save.level,s=spec.init(level),paused=false,acc=0,last=0,frame=0,pid=null,pointer=null,won=false;
 function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
 function start(n){level=(n+spec.levels.length)%spec.levels.length;s=spec.init(level);save.level=level;persist();won=false;paused=false;pid=null;pointer=null;acc=0;$('#win').hidden=true;canvas.focus({preventScroll:true});update()}
 function update(){
  $('#room').textContent=(level+1)+'/'+spec.levels.length+' · '+spec.levels[level].name;
  $('#metric').textContent=spec.metric?.(s)??'Ready';
  $('#best').textContent=save.best===null?'—':save.best;
  $('#hint').textContent=spec.hint(s)||spec.instructions;
  if(s.won&&!won){effects.emit('complete',canvas);won=true;const score=spec.score?.(s)??1;save.best=save.best===null?score:spec.lowerScore?Math.min(score,save.best):Math.max(score,save.best);save.level=level;persist();$('#win-title').textContent=level===spec.levels.length-1?'All rooms complete!':'Room complete!';$('#win-info').textContent=spec.result?.(s)??'Nicely done!';$('#next').textContent=level===spec.levels.length-1?'Play from room 1':'Next room';$('#win').hidden=false}
 }
 function layout(){const rect=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio)}
 function local(e){const r=canvas.getBoundingClientRect();let scale=Math.min(r.width/W,r.height/H);return {x:clamp((e.clientX-r.left-(r.width-W*scale)/2)/scale,0,W),y:clamp((e.clientY-r.top-(r.height-H*scale)/2)/scale,0,H)}}
 function tick(now){if(!last)last=now;const elapsed=clamp((now-last)/1000,0,.06);last=now;if(!paused&&!won){acc+=elapsed;while(acc>=DT){spec.step(s,DT);acc-=DT}}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=spec.edge||'#18252a';ctx.fillRect(0,0,canvas.width,canvas.height);
  let scale=Math.min(canvas.width/W,canvas.height/H);ctx.setTransform(scale,0,0,scale,(canvas.width-W*scale)/2,(canvas.height-H*scale)/2);
  const decor=effects.particlesEnabled();spec.render(ctx,s,{decor,t:decor?now/1000:0});if(++frame%4===0||s.won)update();requestAnimationFrame(tick)
 }
 canvas.addEventListener('pointerdown',e=>{if(won||pid!==null)return;e.preventDefault();canvas.focus({preventScroll:true});pid=e.pointerId;pointer=local(e);canvas.setPointerCapture(pid);spec.pointer(s,'down',pointer)});
 canvas.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;e.preventDefault();pointer=local(e);spec.pointer(s,'move',pointer)});
 function finish(e,type){if(pid!==e.pointerId)return;e.preventDefault();const position=local(e);spec.pointer(s,type,position);if(type==='up')effects.emit('select',{x:e.clientX,y:e.clientY});if(canvas.hasPointerCapture(pid))canvas.releasePointerCapture(pid);pid=null;pointer=null}
 canvas.addEventListener('pointerup',e=>finish(e,'up'));canvas.addEventListener('pointercancel',e=>finish(e,'cancel'));canvas.addEventListener('lostpointercapture',e=>{if(pid===e.pointerId){spec.pointer(s,'cancel',pointer||{x:0,y:0});pid=null;pointer=null}});
 canvas.addEventListener('touchmove',e=>{if(pid!==null&&e.cancelable)e.preventDefault()},{passive:false});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Enter','Escape'].includes(e.key)){e.preventDefault();if(!won){spec.key(s,e.key,true,e.repeat);if(!e.repeat&&[' ','Enter'].includes(e.key))effects.emit('select',canvas)}}});
 canvas.addEventListener('keyup',e=>spec.key(s,e.key,false,false));
 canvas.addEventListener('blur',()=>spec.blur?.(s));
 $('#restart').onclick=()=>start(level);$('#previous').onclick=()=>start(level-1);$('#next-room').onclick=()=>start(level+1);$('#next').onclick=()=>start(level+1);
 document.addEventListener('visibilitychange',()=>{last=0;acc=0;if(document.hidden){paused=true;spec.blur?.(s);if(pointer)spec.pointer(s,'cancel',pointer);pid=null;pointer=null}else paused=false});
 new ResizeObserver(layout).observe(canvas);layout();update();requestAnimationFrame(tick);
}
