import {byId,COUNT,levelFor,trial,grade,dailyIndex} from './models.mjs?v=1'
import {drawWorld,drawMover,sceneNames} from './scenes.mjs?v=2'
import {createEffects} from '../_effects/effects.mjs?v=1'
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pi=Math.PI
const W=360,H=230
const c=$('canvas').getContext('2d')
function line(points,color,w=2,dash=[]){c.save();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.stroke();c.restore()}
function circle(x,y,r,fill,stroke){c.beginPath();c.arc(x*W,y*H,r,0,pi*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function label(s,x,y,size=10,col='#e9eee3'){c.fillStyle=col;c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x*W,y*H)}
export function mount(id){
 const g=byId[id],key='lja:'+id+':v1';let save={index:0,records:{},a:50,b:50},attempts=0,busy=false,won=false,preview=false,token=0,drag=null
 try{let p=JSON.parse(localStorage.getItem(key));if(p&&Number.isInteger(p.index)&&p.index>=0&&p.index<COUNT){save.index=p.index;save.records=p.records&&typeof p.records==='object'?p.records:{};save.a=clamp(+p.a||0,0,100);save.b=clamp(+p.b||0,0,100)}}catch{}
 let level=levelFor(g,save.index),result=trial(g,level,save.a/100,save.b/100),frame=0
 const fx=createEffects({host:$('header')})
 document.documentElement.style.setProperty('--accent',g.theme[0]);document.documentElement.style.setProperty('--theme',g.theme[1]);$('header small').textContent='Little Joy Arcade · '+sceneNames[g.draw];$('#name').textContent=g.name;$('#icon').textContent=g.icon;$('#story').textContent=g.story;$('#goal').textContent=g.goal
 $('#lab-a').textContent=g.labels[0];$('#lab-b').textContent=g.labels[1];$('#rules-copy').textContent=g.story+' '+g.goal+' Adjust both controls or drag across the scene, then Test. The glowing rings are your targets. You can retry indefinitely.'
 function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
 const canvas=$('canvas')
 function paint(now=performance.now()){
  if(!canvas.width||!canvas.height)return; c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  const decorations=fx.particlesEnabled(),phase=decorations?now/1000:0
  drawWorld(c,g,result,save.a/100,save.b/100,level,frame,phase,decorations)
  result.paths.forEach((p,i)=>{
   if(frame>0)line(p.slice(0,frame+1),i?'#b6f2d0a6':'#f4dfbba0',2,[3,4])
   if(preview)line(p,i?'#b6f2d0bb':'#f8e5bad0',2,[3,4])
  })
  level.targets.forEach(([x,y],i)=>{c.beginPath();c.ellipse(x*W,y*H,level.tolerance*W,level.tolerance*H,0,0,pi*2);c.fillStyle='#eccc5240';c.fill();c.strokeStyle='#ffe5a0';c.lineWidth=2;c.stroke();circle(x,y,4,'#ffdc81','#fff3c2');if(!busy)label(i===0?'TARGET':'TARGET 2',x,clamp(y-.115,.045,.95),9,'#fff0b8')})
  for(let i=0;i<result.paths.length;i++)drawMover(c,g,result,save.a/100,save.b/100,frame,i,phase,decorations)
 }
 function update(){ $('#level').textContent='Level '+(save.index+1)+' / '+COUNT;$('#index').value=save.index+1;$('#a').value=save.a;$('#b').value=save.b;$('#va').textContent=save.a;$('#vb').textContent=save.b;$('#record').textContent=Object.keys(save.records).length+' cleared';$('#next').disabled=!won;$('#run').disabled=busy;$('#a').disabled=busy;$('#b').disabled=busy;paint();persist()}
 function reset(index=save.index){token++;busy=false;won=false;preview=false;attempts=0;save.index=clamp(index,0,COUNT-1);level=levelFor(g,save.index);result=trial(g,level,save.a/100,save.b/100);frame=0;$('#status').textContent='Adjust the controls and test your setup.';update()}
 function adjust(a,b){if(busy)return;save.a=clamp(Math.round(a),0,100);save.b=clamp(Math.round(b),0,100);result=trial(g,level,save.a/100,save.b/100);frame=0;won=false;update()}
 function run(){
  if(busy)return;attempts++;busy=true;preview=false;won=false;frame=0;let own=++token,started=performance.now();$('#status').textContent='Testing your setup…';update();fx.emit('select',canvas)
  function step(now){if(own!==token)return;frame=clamp(Math.floor((now-started)/16),0,80);paint();if(frame<80){requestAnimationFrame(step);return}
   busy=false;let score=grade(level,result);won=score.won
   if(won){save.records[save.index]=Math.max(score.stars,save.records[save.index]||0);$('#status').textContent='★'.repeat(score.stars)+'  Perfect delivery! Try the next challenge.';fx.emit('complete',canvas)}
   else{$('#status').textContent=score.error<.10?'Close! Fine-tune your controls and try again.':'Keep experimenting. The gold ring shows your target.';fx.emit('blocked',canvas)}
   update()
  }requestAnimationFrame(step)
 }
 $('#a').addEventListener('input',e=>adjust(+e.target.value,save.b));$('#b').addEventListener('input',e=>adjust(save.a,+e.target.value));$('#run').onclick=run;$('#retry').onclick=()=>reset();$('#next').onclick=()=>{if(won)reset((save.index+1)%COUNT)};$('#daily').onclick=()=>reset(dailyIndex());$('#index').onchange=e=>reset(clamp(Math.round(+e.target.value)||1,1,COUNT)-1)
 $('#hint').onclick=()=>{if(busy)return;preview=!preview;$('#status').textContent=preview?'Dotted line previews your setup. Try nudging the controls.':'Adjust the controls and test your setup.';paint()}
 $('#help').onclick=()=>$('#rules').showModal()
 function touchAdjust(x,y){let r=canvas.getBoundingClientRect();adjust((x-r.left)/r.width*100,(1-(y-r.top)/r.height)*100)}
 canvas.addEventListener('touchstart',e=>{if(busy||drag)return;e.preventDefault();let x=e.changedTouches[0];drag={kind:'touch',id:x.identifier};touchAdjust(x.clientX,x.clientY);fx.emit('select',canvas)},{passive:false})
 canvas.addEventListener('touchmove',e=>{if(drag?.kind!=='touch')return;let x=[...e.changedTouches].find(t=>t.identifier===drag.id);if(x){e.preventDefault();touchAdjust(x.clientX,x.clientY)}},{passive:false})
 for(let n of ['touchend','touchcancel'])canvas.addEventListener(n,e=>{if(drag?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===drag.id)){e.preventDefault();drag=null}},{passive:false})
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||busy||drag)return;drag={kind:'pointer',id:e.pointerId};canvas.setPointerCapture(e.pointerId);touchAdjust(e.clientX,e.clientY);fx.emit('select',canvas)})
 canvas.addEventListener('pointermove',e=>{if(drag?.kind==='pointer'&&drag.id===e.pointerId)touchAdjust(e.clientX,e.clientY)})
 for(let n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(drag?.kind==='pointer'&&drag.id===e.pointerId)drag=null})
 canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('keydown',e=>{if(busy)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();run();return}let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();adjust(save.a+d[0],save.b+d[1])}})
 window.addEventListener('blur',()=>{drag=null});document.addEventListener('visibilitychange',()=>{drag=null});window.addEventListener('pagehide',()=>{drag=null})
 function resize(){let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));paint()}
 new ResizeObserver(resize).observe(canvas);reset()
 // Idle water, cloud and canopy motion is decorative, so it follows the
 // shared particle / reduced-motion preference. Model trials still animate
 // their exact sampled trajectories even when this decoration is disabled.
 let last=0,lastDecorations=fx.particlesEnabled()
 const animatedWorld=['jet','pendulum','mirror','float','glide','balloon','switch'].includes(g.draw)
 function idle(now){const enabled=fx.particlesEnabled();if(!document.hidden&&!busy&&((enabled&&animatedWorld&&now-last>=48)||enabled!==lastDecorations)){last=now;paint(now)}lastDecorations=enabled;requestAnimationFrame(idle)}
 requestAnimationFrame(idle)
}
