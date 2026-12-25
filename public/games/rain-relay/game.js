import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {STEP,ROUTES,create,tap,tick} from './engine.js'
const get=id=>document.getElementById(id), canvas=get('field'),ctx=canvas.getContext('2d',{alpha:false})
const overlay=get('overlay'),start=get('start'),extra=get('extra'),sound=get('sound'),pause=get('pause')
const laneButtons=[...document.querySelectorAll('[data-lane]')],key='lja:rain-relay:v1'
let p={}
try{p=JSON.parse(localStorage.getItem(key))||{}}catch{/* Optional device storage. */}
let best=Number.isInteger(p.best)?Math.max(0,p.best):0,soundOn=p.sound===true,audio=null,mode='menu',game=create(),outcome='',currentEvent=null
let last=0,debt=0,frameId=0,flash=[0,0,0],flashKind=['','','']
const paint=['#8acde6','#bee5a1','#ffd198'],W=360,H=340,Y=279
function persist(){try{localStorage.setItem(key,JSON.stringify({best,sound:soundOn}))}catch{/* Optional device storage. */}}
function tone(hz){
  if(!soundOn||!effects.soundEnabled())return
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)()
    if(audio.state==='suspended')void audio.resume().catch(()=>{})
    const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
    osc.frequency.value=hz;g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.17)
    osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+.17)
  }catch{/* Sound is optional. */}
}
function panel(tag,title,explain,main,other){
  get('tag').textContent=tag;get('headline').textContent=title;get('explain').textContent=explain
  get('record').textContent='Best '+best+' · This run '+game.score;start.textContent=main;extra.textContent=other
  overlay.hidden=false
}
function hud(){
  get('route').textContent=game.practice?'Practice':ROUTES[game.stage].name
  get('caught').textContent=game.caught+' / '+game.total
  get('combo').textContent=String(game.combo);get('score').textContent=String(game.score)
}
function focus(b){b.focus({preventScroll:true})}
function idle(){
  mode='menu';game=create();noPlay();panel('GREENHOUSE SHIFT','Catch the good rain.','Tap the tray when a rounded drop reaches the yellow line. Let spiky hail go by. No sound required.','Start Seedling','Practice')
  hud();get('meter').textContent='Tap steady, not fast · Keyboard A / S / D';focus(start);draw()
}
function noPlay(){
  if(frameId)cancelAnimationFrame(frameId)
  frameId=0;pause.disabled=true;laneButtons.forEach(b=>{b.disabled=true})
}
function play(){
  mode='live';overlay.hidden=true;pause.disabled=false;laneButtons.forEach(b=>{b.disabled=false})
  last=0;debt=0;focus(laneButtons[1]);hud();if(!frameId)frameId=requestAnimationFrame(frame)
}
function begin(stage,practice){
  game=create(stage,practice);currentEvent=null;flash=[0,0,0];flashKind=['','','']
  get('meter').textContent=practice?'Wide timing window · Keyboard A / S / D':'Hit the yellow line · Skip spiky hail'
  play()
}
function hold(){
  if(mode!=='live')return
  mode='pause';noPlay()
  panel('TRAYS ON HOLD','Rain can wait.','Resume when you’re ready.','Resume','Back to menu');focus(start)
}
function finish(){
  outcome=game.result;mode='result';noPlay()
  if(!game.practice&&game.score>best){best=game.score;persist()}
  const clear=outcome==='pass',lastStage=game.stage===ROUTES.length-1
  const desc='Caught '+game.caught+' of '+game.total+' drops · Best chain '+game.bestCombo+'.'
  panel(clear?'GREENHOUSE WATERED':'END OF SHOWER',clear?(lastStage?'All gardens watered!':'Trays full!'):game.practice?'Practice complete.':'Try that shower again.',
    desc,clear?(lastStage?'New shift':'Next shower'):game.practice?'Practice again':'Retry shower',game.practice?'Back to menu':'Practice')
  get('notice').textContent=desc;focus(start);draw()
}
function choose(lane){if(mode==='live'){tap(game,lane);react();hud()}}
function react(){
  if(!game.event||currentEvent===game.event)return
  currentEvent=game.event;const e=game.event
  if(e.kind==='perfect'||e.kind==='good'){effects.emit('match',laneButtons[e.lane],{sound:false});flash[e.lane]=.27;flashKind[e.lane]='hit';tone(320+e.lane*110)}
  else if(e.kind==='hail'){effects.emit('blocked',laneButtons[e.lane],{sound:false});flash[e.lane]=.27;flashKind[e.lane]='hail';tone(120)}
  get('meter').textContent=e.kind==='perfect'?'On the beat! Chain '+game.combo:e.kind==='good'?'Caught! Chain '+game.combo:e.kind==='hail'?'Hail in the tray. Let the spikes pass.':e.kind==='early'?'Wait for the yellow line.':'A drop slipped through.'
}
function syncSound(){sound.textContent=soundOn?'Sound on':'Sound off';sound.setAttribute('aria-pressed',String(soundOn))}
sound.addEventListener('click',()=>{soundOn=!soundOn;syncSound();persist();if(soundOn)tone(520)})
pause.addEventListener('click',hold)
start.addEventListener('click',()=>{
  if(mode==='pause'){play();return}
  if(mode==='result'){begin(outcome==='pass'?(game.stage+1)%3:game.stage,game.practice);return}
  begin(0,false)
})
extra.addEventListener('click',()=>{if(mode==='pause'||game.practice&&mode==='result')idle();else begin(game.stage,true)})
for(const b of laneButtons){
  b.addEventListener('click',()=>choose(Number(b.dataset.lane)))
}
canvas.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  const b=canvas.getBoundingClientRect()
  e.preventDefault();choose(Math.max(0,Math.min(2,Math.floor((e.clientX-b.left)/b.width*3))))
})
window.addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.code==='Escape'||e.code==='KeyP'){if(mode==='live')hold();else if(mode==='pause')play();return}
  const lane={KeyA:0,KeyS:1,KeyD:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2}[e.code]
  if(mode==='live'&&lane!==undefined){e.preventDefault();choose(lane)}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)hold()})
function box(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function path(ps,col){ctx.beginPath();ps.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=col;ctx.fill()}
function line(ax,ay,bx,by,c,w){ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()}
function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function backdrop(){
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2e5161');bg.addColorStop(.77,'#21424c');bg.addColorStop(1,'#384b45')
  box(0,0,W,H,bg)
  for(let i=0;i<28;i++)line((i*31+16)%W,(i*29)%223,(i*31+12)%W,(i*29)%223+9,'#a5ccca28',1.1)
  for(let i=0;i<3;i++){
    const x=i*120
    box(x+5,7,110,268,paint[i]+'10')
    line(x+119,0,x+119,H,'#86b3a56b',2)
    const leaf=200-(game.caught/game.total)*30
    line(x+60,322,x+58,leaf+27,'#87ad72',3.2)
    path([[x+59,leaf+58],[x+40,leaf+43],[x+24,leaf+40],[x+36,leaf+59],[x+60,leaf+63]],'#83a97382')
    path([[x+60,leaf+46],[x+84,leaf+27],[x+97,leaf+29],[x+88,leaf+43],[x+60,leaf+49]],'#a2c787a1')
    path([[x+29,298],[x+91,298],[x+84,335],[x+36,335]],flash[i]>0?(flashKind[i]==='hit'?paint[i]:'#e99486'):'#a77958')
    box(x+26,297,68,6,'#d8a782')
  }
  line(5,Y,W-5,Y,'#fae59c',3)
}
function draw(){
  if(!ctx)return
  backdrop()
  for(const n of game.notes){
    if(n.done||n.t-game.time>1.26)continue
    const x=60+n.lane*120, y=Y-(n.t-game.time)*195
    if(y<7||y>Y+34)continue
    if(n.hail){
      const points=[]
      for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?8:13;points.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}
      path(points,'#f99891');dot(x,y,4,'#80516c')
    }else{
      const color=paint[n.lane]
      path([[x,y-12],[x-10,y+3],[x-8,y+10],[x,y+14],[x+8,y+10],[x+10,y+3]],color)
      dot(x-4,y+3,2.7,'#fff4ce')
    }
  }
}
function resize(){
  const b=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)
  const w=Math.max(1,Math.round(b.width*d)),h=Math.max(1,Math.round(b.height*d))
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(w/W,0,0,h/H,0,0);draw()
}
function frame(t){
  frameId=0;if(mode!=='live')return
  const dt=last?Math.min(.065,(t-last)/1000):0;last=t;debt+=dt
  while(debt>=STEP&&!game.result){tick(game);debt-=STEP}
  react()
  laneButtons.forEach((b,i)=>{flash[i]=Math.max(0,flash[i]-dt);b.dataset.flash=flash[i]>0?flashKind[i]:''})
  draw();hud()
  if(game.result)finish()
  else frameId=requestAnimationFrame(frame)
}
if(ctx){syncSound();idle();new ResizeObserver(resize).observe(canvas);resize()}
else{ start.disabled=true;extra.disabled=true;get('explain').textContent='Try a browser with Canvas 2D.' }
