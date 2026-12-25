import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { W,H,C,ORBIT,RANGE,STEP,WAVES,createMission,position,forecast,fire,tick } from './engine.js?v=1'
const get=id=>document.getElementById(id)
const canvas=get('field'), ctx=canvas.getContext('2d',{alpha:false}), sound=get('sound'), pause=get('pause'), tether=get('tether')
const muteMotion=matchMedia('(prefers-reduced-motion: reduce)'), key='lja:comet-catcher:v1'
let prefs={}
try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{/* Scores are optional. */}
let best=Number.isSafeInteger(prefs.best)?Math.max(0,prefs.best):0, soundOn=prefs.sound===true
let cleared=prefs.cleared===true, audio=null, mode='menu', recordEvent=0, mission=createMission('comet-display'), eventAt=-9, animation=0, accumulator=0,last=0
const primary=get('primary'),secondary=get('secondary'),cover=get('cover'),toast=get('toast')
const newSeed=()=>Math.random().toString(36).slice(2)
function save(){try{localStorage.setItem(key,JSON.stringify({best,cleared,sound:soundOn}))}catch{/* Play remains available. */}}
function chime(notes){
  if(!soundOn||!effects.soundEnabled())return
  try {
    audio??=new (window.AudioContext||window.webkitAudioContext)()
    if(audio.state==='suspended')void audio.resume().catch(()=>{})
    const start=audio.currentTime
    notes.forEach((hz,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=start+i*.058
      o.type='sine';o.frequency.value=hz
      g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.049,t+.021)
      g.gain.exponentialRampToValueAtTime(.001,t+.16)
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.166)
    })
  }catch{/* Sound is optional. */}
}
function focus(b){b.focus({preventScroll:true})}
function panel(tag,title,description,record,main,other){
  get('tag').textContent=tag;get('heading').textContent=title;get('description').textContent=description;get('record').textContent=record
  primary.textContent=main;secondary.textContent=other;cover.hidden=false
}
function speak(text){get('status').textContent=text}
function menu(){
  mode='menu';mission=createMission('comet-display');recordEvent=0
  pause.disabled=true;tether.disabled=true;toast.hidden=true;tether.textContent='Fire tether';delete tether.dataset.jam;delete tether.dataset.aim
  get('wave').textContent='—';get('quota').textContent='0';get('time').textContent='—';get('score').textContent='0';get('hull').textContent='3'
  panel('THREE ORBITS TO CLEAR','Bring the scrap home.',
    'Your satellite sweeps around the planet. Tap when the aim line meets a piece of colored salvage. Avoid striped red junk.',
    'Best score: '+best+(cleared?' · Mission cleared':''),'Start mission','Practice')
  focus(primary);draw()
}
function sync(mark){
  get('wave').textContent=mission.practice?'Free':(mission.wave+1)+' / 3'
  get('quota').textContent=mission.practice?String(mission.caught):mission.caught+' / '+WAVES[mission.wave].quota
  get('time').textContent=mission.practice?'∞':Math.ceil(mission.left)+'s'
  get('score').textContent=String(mission.score);get('hull').textContent=mission.practice?'—':String(mission.hull)
  tether.dataset.jam=String(mission.jam>0)
  tether.textContent=mission.jam>0?'Winch jammed':mission.bolt?'Tether out':'Fire tether'
  tether.dataset.aim=mark?(mark.danger?'junk':'salvage'):'none'
}
function go(){
  mode='live';cover.hidden=true;pause.disabled=false;tether.disabled=false
  last=0;accumulator=0;focus(tether);sync(null)
  if(!animation)animation=requestAnimationFrame(frame)
}
function start(practice,seed){
  mission=createMission(seed??newSeed(),practice)
  eventAt=-9;recordEvent=0;toast.hidden=true
  go()
  speak(practice?'Practice orbit. Take as long as you like.':'Wave one. Collect three pieces of salvage.')
  chime([326,436,650])
}
function hold(){
  if(mode!=='live')return
  mode='paused';tether.disabled=true;pause.disabled=true;toast.hidden=true
  if(animation)cancelAnimationFrame(animation);animation=0
  panel('WINCH ON STANDBY','Holding orbit.','Resume when you’re ready to line up another shot.','Current score: '+mission.score,'Resume','Back to menu')
  focus(primary);speak('Paused.')
}
function tell(text){toast.textContent=text;toast.hidden=false;eventAt=mission.time;speak(text)}
function event(){
  if(mission.eventSerial===recordEvent)return
  recordEvent=mission.eventSerial
  const e=mission.event
  if(!mission.practice&&(mission.score>best||mission.result==='clear'&&!cleared)){
    best=Math.max(best,mission.score);cleared||=mission.result==='clear';save()
  }
  if(e.kind==='caught'){effects.emit('match',canvas,{sound:false});
    tell('+'+e.gain+' salvage'+(e.chain>1?' · Chain '+e.chain:''))
    chime([450,600,760])
  }else if(e.kind==='junk'){effects.emit('blocked',canvas,{sound:false});
    tell(mission.practice?'Red junk jammed the winch.':'Red junk! Winch jammed. Hull −1.')
    chime([225,156])
  }else if(e.kind==='miss')tell('Empty tether. Try lining up the next piece.')
  else if(e.kind==='wave'){
    tell(WAVES[e.wave].name+' · Wave '+(e.wave+1))
    chime([420,580,750])
  }else{
    mode='done';tether.disabled=true;pause.disabled=true;toast.hidden=true
    const won=mission.result==='clear';effects.emit(won?'complete':'blocked',canvas,{sound:false})
    const reason=won?'All three waves cleared. Time left on each wave earned bonus points.':e.kind==='timeout'?'The recovery window closed. Try another route through the same debris.':'Three red junk strikes disabled the satellite. Aim for colored scrap instead.'
    panel(won?'MISSION COMPLETE':'BACK TO BASE',won?'Salvage secured!':'Run ended.',reason,
      mission.score+' points · Best '+best+' · Longest chain '+mission.bestChain,
      won?'New mission':'Retry mission','Practice')
    focus(primary);speak((won?'Mission complete. ':'Mission ended. ')+mission.score+' points.')
    chime(won?[400,550,730,890]:[230,190])
  }
}
function shot(){
  if(mode==='live'&&fire(mission))chime([370,280])
}
function textSound(){sound.textContent=soundOn?'Sound on':'Sound off';sound.setAttribute('aria-pressed',String(soundOn))}
sound.addEventListener('click',()=>{soundOn=!soundOn;textSound();save();if(soundOn)chime([440,640])})
pause.addEventListener('click',hold)
primary.addEventListener('click',()=>{if(mode==='paused')go();else start(false,mode==='done'&&mission.result!=='clear'?mission.seed:null)})
secondary.addEventListener('click',()=>{if(mode==='paused')menu();else start(true)})
for(const surface of [canvas,tether]){
  surface.addEventListener('pointerdown',ev=>{
    if(mode!=='live'||!ev.isPrimary||ev.button!==0)return
    ev.preventDefault();shot()
  })
  surface.addEventListener('contextmenu',ev=>ev.preventDefault())
}
tether.addEventListener('click',ev=>{if(ev.detail===0)shot()})
window.addEventListener('keydown',ev=>{
  if(ev.code==='Escape'||ev.code==='KeyP'){
    if(ev.repeat)return
    if(mode==='live')hold();else if(mode==='paused')go()
    return
  }
  if(mode!=='live'||!['Space','ArrowUp'].includes(ev.code))return
  if(ev.code==='Space'&&ev.target instanceof HTMLButtonElement&&ev.target!==tether)return
  ev.preventDefault();if(!ev.repeat)shot()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()})

const colors=[['#65c6cb','#b4f8eb'],['#df9e62','#ffe0a6'],['#a597e6','#e5cdff']]
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function ring(x,y,r,c,w=1,dash=[]){ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}
function line(x,y,a,b,c,w=1,dash=[]){ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();ctx.setLineDash([])}
function polygon(points,c){
  ctx.beginPath()
  for(let i=0;i<points.length;i++){if(i)ctx.lineTo(...points[i]);else ctx.moveTo(...points[i])}
  ctx.closePath();ctx.fillStyle=c;ctx.fill()
}
function earth(){
  disk(C,C,53,'#7fd1c125');disk(C,C,49,'#92d9b94f')
  const gradient=ctx.createRadialGradient(C-16,C-18,3,C,C,48)
  gradient.addColorStop(0,'#75bdab');gradient.addColorStop(.72,'#347d84');gradient.addColorStop(1,'#244c6d')
  disk(C,C,44,gradient)
  ctx.save();ctx.beginPath();ctx.arc(C,C,44,0,Math.PI*2);ctx.clip()
  ctx.fillStyle='#98d0acaa';ctx.beginPath();ctx.moveTo(132,165);ctx.bezierCurveTo(149,149,157,156,165,140)
  ctx.bezierCurveTo(174,147,184,146,178,161);ctx.bezierCurveTo(169,175,158,171,153,192)
  ctx.quadraticCurveTo(138,192,131,179);ctx.fill()
  ctx.fillStyle='#acd9afa5';ctx.beginPath();ctx.moveTo(217,151);ctx.quadraticCurveTo(192,153,196,170)
  ctx.quadraticCurveTo(207,178,202,190);ctx.quadraticCurveTo(218,202,230,187);ctx.fill()
  ctx.fillStyle='#93cdb6';ctx.beginPath();ctx.moveTo(164,221);ctx.quadraticCurveTo(166,207,178,207)
  ctx.quadraticCurveTo(189,200,193,215);ctx.quadraticCurveTo(187,225,176,229);ctx.fill()
  for(let i=0;i<6;i++)line(127,146+i*13,228,157+i*13,'#c9f4d527',1)
  ctx.restore()
  ring(C,C,44,'#a2e2d2',1.2)
}
function polar(a,r){return [C+Math.cos(a)*r,C+Math.sin(a)*r]}
function object(o,t,marked){
  const p=position(o,t),[x,y]=polar(p.angle,p.radius)
  ctx.save();ctx.translate(x,y);ctx.rotate(p.angle*.7+(muteMotion.matches?0:t*.6))
  if(o.danger){
    disk(0,0,13,'#ff667844')
    polygon([[-11,8],[0,-12],[11,8]],'#e4717e')
    polygon([[-8,5],[0,-8],[8,5]],'#60294d')
    line(-4,2,3,-2,'#ff9d99',2);line(-3,6,6,1,'#ffb39f',2)
  }else{
    const [fill,shine]=colors[o.variant]
    disk(0,0,12,fill+'29')
    if(o.variant===1)polygon([[-9,-1],[-3,-8],[6,-7],[9,2],[2,9],[-6,5]],fill)
    else if(o.variant===2)polygon([[-10,3],[-6,-7],[5,-8],[9,-3],[7,7],[-1,9]],fill)
    else rect(-7,-7,14,14,fill)
    line(-4,-4,3,2,shine,2.2);rect(-5,1,5,3,shine)
  }
  ctx.restore()
  if(marked){ring(x,y,15,o.danger?'#ffaf9c':'#e2f8af',1.3,[3,3])}
}
function ship(a,t){
  const [x,y]=polar(a,ORBIT)
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  rect(-5,-19,10,14,'#3f5a89');rect(-5,5,10,14,'#3f5a89')
  rect(-4,-18,8,12,'#80a4d4');rect(-4,6,8,12,'#80a4d4')
  for(let k=0;k<3;k++){line(-4,-15+k*4,4,-15+k*4,'#536eac');line(-4,8+k*4,4,8+k*4,'#536eac')}
  rect(-8,-6,16,12,'#293c5d');rect(-6,-5,14,10,'#eacfa0');rect(-3,-4,8,8,'#f8e6b4')
  rect(7,-2,5,4,'#dcf5c5')
  if(mode!=='done'&&!muteMotion.matches&&t%1.2<.28)disk(12,0,2,'#c6f6b2')
  ctx.restore()
}
function draw(){
  if(!ctx)return
  const bg=ctx.createRadialGradient(C,C,43,C,C,258)
  bg.addColorStop(0,'#1b3b50');bg.addColorStop(.60,'#23294a');bg.addColorStop(1,'#18192f')
  rect(0,0,W,H,bg)
  for(let i=0;i<64;i++)disk((i*101+15)%W,(i*43+11)%H,i%11===0?1.25:.66,i%2?'#b1c7df80':'#d6d3c253')
  for(const r of [ORBIT,92,125,RANGE])ring(C,C,r,r===ORBIT?'#a1c8d175':'#879cc850',1,r===ORBIT?[]:[3,5])
  const [ax,ay]=polar(mission.angle,ORBIT+12),[bx,by]=polar(mission.angle,RANGE)
  const m=mode==='live'?forecast(mission):null
  line(ax,ay,bx,by,m?.danger?'#ff9da5':m?'#dbefb2':'#8eb8c582',m?2.1:1,[3,5])
  earth()
  for(const o of mission.items)object(o,mission.time,m?.id===o.id)
  const cord=mission.bolt||mission.pulse
  if(cord){
    const [x,y]=polar(cord.angle,ORBIT+7),[dx,dy]=polar(cord.angle,cord.tip)
    const c=cord.kind==='junk'?'#ff9098':cord.kind==='miss'?'#9dbed2':'#ebffbc'
    ctx.globalAlpha=cord.left===undefined?1:Math.max(.1,cord.left/.28)
    line(x,y,dx,dy,c,2.4)
    disk(dx,dy,3.5,c);ctx.globalAlpha=1
  }
  ship(mission.angle,mission.time)
  if(mode==='live')sync(m)
}
function resize(){
  const b=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2)
  const w=Math.max(1,Math.round(b.width*d)),h=Math.max(1,Math.round(b.height*d))
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(w/W,0,0,h/H,0,0);draw()
}
function frame(t){
  animation=0
  if(mode!=='live')return
  accumulator+=last?Math.min(.065,(t-last)/1000):0;last=t
  while(accumulator>=STEP&&mode==='live'){tick(mission);accumulator-=STEP;event()}
  if(mission.time-eventAt>2)toast.hidden=true
  draw()
  if(mode==='live')animation=requestAnimationFrame(frame)
}
if(ctx){
  textSound();menu();new ResizeObserver(resize).observe(canvas);resize()
}else{
  primary.disabled=true;secondary.disabled=true;get('description').textContent='Try a browser with Canvas 2D to play Comet Catcher.'
}
