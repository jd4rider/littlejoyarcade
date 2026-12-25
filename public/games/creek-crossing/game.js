import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { X,Y,SIZE,DECK_Y,WATER,STEP,NODES,STAGES,cost,placement,createTrial,tick,sameMember } from './engine.js?v=1'
const get=id=>document.getElementById(id)
const canvas=get('field'), ctx=canvas.getContext('2d',{alpha:false}), joints=get('joints')
const stages=[...document.querySelectorAll('[data-level]')], tools=[...document.querySelectorAll('[data-tool]')]
const W=SIZE.width,H=SIZE.height, KEY='lja:creek-crossing:v1'
const clone=parts=>parts.map(m=>({...m}))
function restore() {
  try {
    const raw=JSON.parse(localStorage.getItem(KEY))
    return STAGES.map((level,i)=>{
      if(!Array.isArray(raw?.[i]))return clone(level.initial)
      const valid=[]
      for(const m of raw[i].slice(0,55)){
        if(!m||!Number.isInteger(m.a)||!Number.isInteger(m.b))continue
        const result=placement(valid,m.a,m.b,m.material,level.budget)
        if(result.member)valid.push(result.member)
      }
      return valid
    })
  } catch { return STAGES.map(level=>clone(level.initial)) }
}
let layouts=restore(), histories=STAGES.map(()=>[])
let stageIndex=0, tool='road', selected=null, focused=9, hint=true
let trial=null,lastTime=0,drawAt=0,carry=0,raf=0, lastResult=null, lastStress=-1
const buttons=[]
const current=()=>STAGES[stageIndex]
const pieces=()=>layouts[stageIndex]
const running=()=>!!trial&&!trial.result
function persist() {
  try { localStorage.setItem(KEY,JSON.stringify(layouts)) } catch {/* Guest mode still works. */}
}
function editMemory(next) {
  const undo=histories[stageIndex]
  undo.push(clone(pieces()))
  if(undo.length>70)undo.shift()
  layouts[stageIndex]=next
  persist()
}
function focus(id) { buttons[id]?.focus({preventScroll:true}) }
function say(title,message,status='edit') {
  get('report').dataset.state=status
  get('result').textContent=title
  get('message').textContent=message
}
function editingHint() {
  return tool==='erase'?'Tap the two ends of the piece to remove.':'Tap two joints to place a '+tool+'.'
}
function baseSync() {
  get('budget').textContent=cost(pieces())+' / '+current().budget
  get('brief').textContent=current().name+' · '+current().brief
  const inTrial=!!trial
  joints.hidden=inTrial
  stages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===stageIndex)))
  tools.forEach(b=>{b.disabled=inTrial;b.setAttribute('aria-pressed',String(b.dataset.tool===tool))})
  get('hint').disabled=inTrial
  get('hint').setAttribute('aria-pressed',String(hint))
  get('undo').disabled=inTrial||!histories[stageIndex].length
  get('reset').disabled=inTrial||JSON.stringify(pieces())===JSON.stringify(current().initial)
  get('test').textContent=inTrial?'Edit bridge':'Test bridge'
  for(const n of NODES){
    const b=buttons[n.id]
    b.tabIndex=n.id===focused?0:-1
    b.setAttribute('aria-pressed',String(n.id===selected))
  }
}
function switchStage(index) {
  if(index===stageIndex)return
  if(running()) stopTrial(false)
  stageIndex=index;trial=null;tool='road';hint=index===0;selected=null;focused=9
  baseSync();say('Build mode',editingHint());draw()
}
function choose(id) {
  if(trial)return
  focused=id
  if(selected===id){ selected=null;say('Build mode',editingHint()) }
  else if(selected===null){ selected=id;say('Joint selected','Now choose the other end.') }
  else {
    if(tool==='erase'){
      const found=pieces().findIndex(m=>sameMember(m,selected,id))
      if(found>=0){
        editMemory(pieces().filter((_,i)=>i!==found)); selected=null;say('Piece removed','Budget restored.')
      } else say('No connection','No piece connects those two joints. Try another end.')
    }else{
      const check=placement(pieces(),selected,id,tool,current().budget)
      if(check.member){
        effects.emit('select',buttons[id]);editMemory([...pieces(),check.member]); selected=null;say('Piece placed',editingHint())
      }else{
        say(check.error?'Can’t place':'Already connected',check.error||'Use Erase to remove the existing piece.')
      }
    }
  }
  baseSync();draw()
}
for(const node of NODES){
  const button=document.createElement('button')
  button.type='button';button.className='joint';button.dataset.fixed=String(node.fixed)
  button.dataset.joint=String(node.id)
  button.style.left=node.x/W*100+'%';button.style.top=node.y/H*100+'%'
  button.setAttribute('aria-label',(node.fixed?'Bank anchor':'Joint')+' '+(node.col+1)+', row '+(node.row+1))
  button.addEventListener('click',()=>choose(node.id))
  button.addEventListener('focus',()=>{focused=node.id;baseSync()})
  button.addEventListener('keydown',e=>{
    const to={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code]
    if(!to)return
    e.preventDefault()
    const col=Math.max(0,Math.min(X.length-1,node.col+to[0]))
    const row=Math.max(0,Math.min(Y.length-1,node.row+to[1]))
    focus(col*Y.length+row)
  })
  buttons.push(button);joints.append(button)
}
function startTrial(){
  selected=null;trial=createTrial(current(),pieces());lastTime=0;carry=0;drawAt=0;lastResult=null;lastStress=-1
  baseSync();say('Testing',current().cargo+' rolling. Keep an eye on the beams.','run')
  get('report').setAttribute('aria-live','off')
  draw()
  if(!raf)raf=requestAnimationFrame(frame)
}
function stopTrial(update=true){
  trial=null;selected=null
  if(raf)cancelAnimationFrame(raf)
  raf=0
  get('report').removeAttribute('aria-live')
  if(update){baseSync();say('Build mode','Layout kept. '+editingHint());draw()}
}
function undo(){
  if(trial)return
  const prior=histories[stageIndex].pop()
  if(!prior)return
  layouts[stageIndex]=prior;selected=null;persist();baseSync();say('Undone',editingHint());draw()
}
for(const b of stages)b.addEventListener('click',()=>switchStage(Number(b.dataset.level)))
for(const b of tools)b.addEventListener('click',()=>{
  tool=b.dataset.tool;selected=null;baseSync();say('Build mode',editingHint());draw()
})
get('hint').addEventListener('click',()=>{
  hint=!hint;baseSync();say(hint?'Blueprint on':'Blueprint off',hint?'Dotted lines show one way to finish. Build the pieces yourself.':editingHint());draw()
})
get('undo').addEventListener('click',undo)
get('reset').addEventListener('click',()=>{
  if(trial)return
  editMemory(clone(current().initial));selected=null;baseSync();say('Layout reset',editingHint());draw()
})
get('test').addEventListener('click',()=>trial?stopTrial():startTrial())
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'){
    if(trial)stopTrial()
    else if(selected!==null){selected=null;baseSync();say('Build mode',editingHint());draw()}
  }else if(!e.repeat&&e.code==='KeyU'&&!e.ctrlKey&&!e.metaKey){undo()}
})

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function poly(points,color){
  ctx.beginPath()
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y))
  ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function line(ax,ay,bx,by,c,w,dash=[]){
  ctx.setLineDash(dash);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.setLineDash([])
}
function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function scenery(){
  rect(0,0,W,H,'#bfe2d6')
  disk(312,51,24,'#fff0bd')
  poly([[0,129],[25,75],[59,62],[99,109],[136,76],[172,124],[223,83],[255,111],[300,78],[350,100],[400,63],[400,283],[0,283]],'#9cccbc')
  poly([[0,142],[62,120],[99,147],[149,126],[207,146],[250,112],[306,137],[354,112],[400,118],[400,290],[0,290]],'#82bda8')
  rect(0,WATER,W,H-WATER,'#509b9e')
  rect(0,WATER+2,W,3,'#8bccbf')
  for(let i=0;i<19;i++)rect((i*97+18)%W,WATER+6+(i*7)%20,8+(i*5)%18,1,'#c4e3ce87')
  poly([[0,DECK_Y],[X[0],DECK_Y],[X[0],259],[48,274],[38,H],[0,H]],'#8b634c')
  poly([[X.at(-1),DECK_Y],[W,DECK_Y],[W,H],[366,H],[346,273],[X.at(-1),259]],'#8b634c')
  rect(0,DECK_Y,65,7,'#486a51');rect(335,DECK_Y,65,7,'#486a51')
  rect(0,DECK_Y-2,65,3,'#adc581');rect(335,DECK_Y-2,65,3,'#adc581')
  for(let n=0;n<14;n++){
    const x=(n%2?341:4)+(n*17%47), y=166+n*9
    line(x,y,x+8+(n*5)%16,y-0.4,n%3?'#6b5145':'#c3966f',1.2)
  }
  for(let i=1;i<X.length-1;i++)line(X[i],91,X[i],263,'#51645a42',1,[3,5])
  for(let i=0;i<Y.length;i++)line(65,Y[i],335,Y[i],'#51645a50',1,[3,4])
}
function bar(a,b,m){
  if(m.broken){
    const gap=.34
    line(a.x,a.y,a.x+(b.x-a.x)*gap,a.y+(b.y-a.y)*gap,'#902b27',m.material==='road'?5:3)
    line(b.x,b.y,b.x+(a.x-b.x)*gap,b.y+(a.y-b.y)*gap,'#902b27',m.material==='road'?5:3)
    return
  }
  const hot=m.stress>=1,warm=m.stress>=.72
  const main=hot?'#ad2f27':warm?'#8f5923':m.material==='road'?'#523e34':'#1d605a'
  if(m.material==='road'){
    line(a.x,a.y+1.5,b.x,b.y+1.5,main,8)
    line(a.x,a.y-2,b.x,b.y-2,hot?'#ffcca0':'#f8df9a',2,warm?[4,3]:[])
  }else{
    line(a.x,a.y,b.x,b.y,main,4,warm?[5,2]:[])
    line(a.x,a.y-1,b.x,b.y-1,'#dce2a8a0',.9)
  }
}
function cart(x,y,slope){
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.max(-.60,Math.min(.60,slope||0)))
  const colors=['#cc6337','#d2a03b','#b75c40'], col=colors[stageIndex]
  if(stageIndex===0)rect(-15,-14,28,10,col)
  else if(stageIndex===1){
    rect(-15,-20,19,16,col);rect(4,-14,12,10,'#bf652e');rect(8,-12,6,5,'#fff0ae')
  }else{
    rect(-16,-13,34,10,'#955335')
    poly([[-16,-14],[-11,-21],[-3,-19],[1,-23],[9,-22],[14,-15]],'#6a7775')
    rect(9,-15,10,10,col)
  }
  rect(-16,-5,34,3,'#423e35')
  disk(-9,0,5.6,'#283b3a');disk(11,0,5.6,'#283b3a')
  disk(-9,0,2.4,'#e4d69f');disk(11,0,2.4,'#e4d69f')
  ctx.restore()
}
function draw(){
  if(!ctx)return
  scenery()
  if(!trial&&hint){
    for(const m of current().hint)if(!pieces().some(p=>sameMember(p,m.a,m.b))){
      const a=NODES[m.a],b=NODES[m.b]
      line(a.x,a.y,b.x,b.y,m.material==='road'?'#ac5f2e':'#3f7467',m.material==='road'?3.3:2.1,[4,4])
    }
  }
  const points=trial?trial.points:NODES
  for(const m of trial?trial.members:pieces())bar(points[m.a],points[m.b],m)
  for(const p of points){
    if(trial&&!p.fixed&&!trial.members.some(m=>!m.broken&&(m.a===p.id||m.b===p.id)))continue
    if(p.fixed) {rect(p.x-5,p.y-5,10,10,'#343a30');rect(p.x-3,p.y-3,6,6,'#fff1c8')}
    else {disk(p.x,p.y,4,'#405952');disk(p.x,p.y,1.8,'#f9f5da')}
  }
  const c=trial?.cart||{x:26,y:DECK_Y-9,slope:0}
  cart(c.x, Math.min(H+12,c.y+3), c.slope)
}
function resize(){
  const bounds=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)
  const w=Math.max(1,Math.round(bounds.width*d)),h=Math.max(1,Math.round(bounds.height*d))
  if(w!==canvas.width||h!==canvas.height){
    canvas.width=w;canvas.height=h
  }
  ctx.setTransform(w/W,0,0,h/H,0,0);draw()
}
function frame(now){
  raf=0
  if(!trial)return
  const elapsed=lastTime?Math.min(.06,(now-lastTime)/1000):0
  lastTime=now;carry+=elapsed
  while(carry>=STEP&&!trial.result){tick(trial);carry-=STEP}
  if(now-drawAt>170&&!trial.result){
    drawAt=now
    const peak=Math.ceil(Math.max(0,...trial.members.filter(m=>!m.broken).map(m=>m.stress))*100)
    if(peak!==lastStress){
      lastStress=peak
      say('Load: '+peak+'%',trial.breaks?trial.message:peak>=100?'Overloaded pieces may snap.':peak>=72?'Striped pieces are under strain.':current().cargo+' rolling…','run')
    }
  }
  draw()
  if(!trial.result)raf=requestAnimationFrame(frame)
  else if(lastResult!==trial.result){
    lastResult=trial.result;effects.emit(trial.result==='pass'?'complete':'blocked',canvas)
    get('report').removeAttribute('aria-live')
    const peak=Math.round(Math.max(0,...trial.members.map(m=>m.peak))*100)
    say(trial.result==='pass'?'Crossed!':'Trial failed',trial.reason+' Peak load '+peak+'%.',trial.result)
  }
}

if(ctx){
  baseSync();new ResizeObserver(resize).observe(canvas);resize()
} else {
  get('test').disabled=true
  say('Canvas unavailable','Try a browser that supports Canvas 2D.','fail')
}
