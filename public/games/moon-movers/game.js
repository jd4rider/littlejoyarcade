import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { WIDTH,FLOOR,STEP,DURATION,ITEMS,KEYS,ROUTES,place,createDrive,tick } from './engine.js?v=1'
const get=id=>document.getElementById(id)
const canvas=get('field'),ctx=canvas.getContext('2d',{alpha:false}),columnArea=get('columns')
const slots=[],routes=[...document.querySelectorAll('[data-route]')], itemButtons=[...document.querySelectorAll('[data-item]')], strapButtons=[...document.querySelectorAll('[data-strap]')], saveKey='lja:moon-movers:v1'
const O=42, D=51, ROW=34, BASE=200, W=400,H=260
let cargo=[],straps=[null,null],best=[0,0,0],route=0
try{
  const saved=JSON.parse(localStorage.getItem(saveKey))
  if(saved){
    for(const m of (Array.isArray(saved.cargo)?saved.cargo:[]).slice(0,3)){
      if(!m||!Object.hasOwn(ITEMS,m.id)||cargo.some(b=>b.id===m.id))continue
      const p=place(cargo,m.id,m.x,m.turned);if(p.item)cargo.push(p.item)
    }
    if(Array.isArray(saved.straps))straps=[0,1].map(i=>Number.isInteger(saved.straps[i])&&saved.straps[i]>=0&&saved.straps[i]<WIDTH?saved.straps[i]:null)
    if(straps[0]===straps[1])straps[1]=null
    if(Array.isArray(saved.best))best=[0,1,2].map(i=>Math.max(0,Math.min(3,Number(saved.best[i])||0)))
    if(Number.isInteger(saved.route)&&ROUTES[saved.route])route=saved.route
  }
} catch { /* Device storage is optional. */ }
let selected={kind:'item',id:KEYS.find(k=>!cargo.some(b=>b.id===k))||'couch'},turned=false,focusAt=0,hover=null,tip=false
let drive=null,raf=0,last=0,carry=0,reportAt=0,eventCount=0,lastEventTime=-100,resultText=''
const focus=elm=>elm.focus({preventScroll:true})
function persist(){
  try{localStorage.setItem(saveKey,JSON.stringify({cargo,straps,best,route}))}catch{/* Guest mode still works. */}
}
function say(title,description,state='edit'){
  get('report').dataset.state=state;get('status').textContent=title;get('instruction').textContent=description
}
function notePacking(){
  if(selected.kind==='item')say('Load the '+ITEMS[selected.id].name.toLowerCase()+'.', 'Tap where its left edge should sit.')
  else say('Clip strap '+(selected.id===0?'A':'B')+'.','Tap a column through the middle of a load.')
}
function sync(){
  get('badge-label').textContent=drive?.done?'DELIVERED':drive?'ON BOARD':'PACKED'
  get('badge').textContent=(drive?.done?drive.delivered:drive?drive.cargo.filter(c=>!c.lost).length:cargo.length)+' / 3'
  get('brief').textContent=drive?ROUTES[route].note:'Tap a column to load it, then place two straps over your cargo.'
  get('panel').textContent=drive?'LUNAR DELIVERY':'PACKING BAY 01'
  get('road-progress').textContent=drive?Math.min(100,Math.floor(drive.time/DURATION*100))+'% OF TRIP':best[route]?'BEST '+best[route]+' / 3':'SIX CARGO COLUMNS'
  columnArea.hidden=!!drive
  get('guide').disabled=!!drive;get('guide').setAttribute('aria-pressed',String(tip))
  get('drive').disabled=!drive&&cargo.length<3
  get('drive').textContent=drive?(drive.done?'Repack and retry':'Stop & repack'):'Test drive'
  get('reset').disabled=!!drive||(!cargo.length&&straps.every(s=>s===null))
  get('rotate').disabled=!!drive||selected.kind!=='item'||selected.id==='plant'
  for(const b of routes)b.setAttribute('aria-pressed',String(Number(b.dataset.route)===route))
  for(const b of itemButtons){
    const id=b.dataset.item
    b.disabled=!!drive;b.dataset.ready=String(cargo.some(c=>c.id===id))
    b.setAttribute('aria-pressed',String(selected.kind==='item'&&selected.id===id))
  }
  for(const b of strapButtons){
    const id=Number(b.dataset.strap)
    b.disabled=!!drive;b.dataset.ready=String(straps[id]!==null)
    b.textContent='Strap '+(id===0?'A':'B')+(straps[id]===null?'':' ✓')
    b.setAttribute('aria-pressed',String(selected.kind==='strap'&&selected.id===id))
  }
  for(let i=0;i<slots.length;i++)slots[i].tabIndex=i===focusAt?0:-1
}
function compact(layout){
  const lower=[]
  for(const b of [...layout].sort((a,b)=>b.y-a.y)){
    const p=place(lower,b.id,b.x,b.turned)
    if(p.item)lower.push(p.item)
  }
  return lower
}
function clickColumn(col){
  if(drive)return
  focusAt=col
  if(selected.kind==='strap'){
    const n=selected.id
    if(straps[n]===col){
      straps[n]=null;say('Strap removed.','Tap a column to clip it somewhere else.')
    }else{
      if(straps[1-n]===col)straps[1-n]=null
      straps[n]=col
      if(straps[1-n]===null){
        selected={kind:'strap',id:1-n};say('Clipped.','Add one more strap, or test this packing.')
      }else say('Ready to roll.','Try the route and watch for loose loads.')
    }
  }else{
    const rest=compact(cargo.filter(c=>c.id!==selected.id))
    const result=place(rest,selected.id,col,turned)
    if(result.error){say('Can’t fit.',result.error);return}
    cargo=[...rest,result.item]
    const pending=KEYS.find(k=>!cargo.some(b=>b.id===k))
    turned=false
    if(pending){selected={kind:'item',id:pending};notePacking()}
    else if(straps.includes(null)){selected={kind:'strap',id:straps.indexOf(null)};notePacking()}
    else say('Ready to roll.','Watch what the crates do when you hit a crater.')
  }
  effects.emit('select',slots[col]);tip=false;persist();sync();draw()
}
for(let col=0;col<WIDTH;col++){
  const b=document.createElement('button')
  b.className='col';b.type='button';b.dataset.col=String(col)
  b.style.left=(O+D*col)/W*100+'%';b.style.width=D/W*100+'%'
  b.setAttribute('aria-label','Column '+(col+1));b.innerHTML='<span aria-hidden="true">'+(col+1)+'</span>'
  b.addEventListener('click',()=>clickColumn(col))
  b.addEventListener('focus',()=>{focusAt=col;hover=col;sync();draw()})
  b.addEventListener('blur',()=>{hover=null;draw()})
  b.addEventListener('mouseenter',()=>{hover=col;draw()})
  b.addEventListener('mouseleave',()=>{hover=null;draw()})
  b.addEventListener('keydown',ev=>{
    if(ev.code==='ArrowLeft'||ev.code==='ArrowRight'){
      ev.preventDefault();focus(slots[Math.min(WIDTH-1,Math.max(0,col+(ev.code==='ArrowLeft'?-1:1)))])
    }
  })
  slots.push(b);columnArea.append(b)
}
for(const b of itemButtons)b.addEventListener('click',()=>{
  selected={kind:'item',id:b.dataset.item};turned=cargo.find(m=>m.id===selected.id)?.turned===true
  tip=false;notePacking();sync();draw()
})
for(const b of strapButtons)b.addEventListener('click',()=>{
  selected={kind:'strap',id:Number(b.dataset.strap)};tip=false;notePacking();sync();draw()
})
for(const b of routes)b.addEventListener('click',()=>{
  const n=Number(b.dataset.route);if(n===route)return
  if(drive)stop()
  route=n;persist();sync();say(ROUTES[route].name+'.',ROUTES[route].note);draw()
})
get('rotate').addEventListener('click',()=>{
  if(selected.kind!=='item'||selected.id==='plant')return
  turned=!turned;tip=false;say('Rotated.','Tap a column to place the '+ITEMS[selected.id].name.toLowerCase()+'.');sync();draw()
})
get('reset').addEventListener('click',()=>{
  cargo=[];straps=[null,null];selected={kind:'item',id:'couch'};turned=false;tip=false;persist();sync();notePacking();draw()
})
get('guide').addEventListener('click',()=>{
  tip=!tip
  if(tip)say('One working pack:', 'Couch 1 · Rotate fridge, set it at 5 · Plant 2 · Straps 2 & 5.')
  else notePacking()
  sync();draw()
})
function start(){
  if(cargo.length!==3)return
  drive=createDrive(cargo,straps,route)
  carry=0;last=0;reportAt=0;eventCount=0;lastEventTime=-100;tip=false
  sync();say('Rolling!','Watch the clamped load and the moon road.','run')
  get('report').setAttribute('aria-live','off')
  draw();if(!raf)raf=requestAnimationFrame(frame)
}
function stop(){
  if(raf)cancelAnimationFrame(raf)
  drive=null;raf=0;hover=null
  get('report').removeAttribute('aria-live')
  sync();say('Packing kept.','Change the load or straps, then try the same route.');draw()
}
get('drive').addEventListener('click',()=>drive?stop():start())
window.addEventListener('keydown',ev=>{if(ev.code==='Escape'&&drive)stop()})

function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function disk(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function poly(p,c){
  ctx.beginPath()
  for(let i=0;i<p.length;i++){if(i)ctx.lineTo(...p[i]);else ctx.moveTo(...p[i])}
  ctx.closePath();ctx.fillStyle=c;ctx.fill()
}
function line(x,y,a,b,c,w=1,dash=[]){
  ctx.setLineDash(dash);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();ctx.setLineDash([])
}
function box(x,y,w,h,r,c){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()
}
function scene(){
  const gradient=ctx.createLinearGradient(0,0,0,H)
  gradient.addColorStop(0,'#211b39');gradient.addColorStop(.75,'#514264')
  rect(0,0,W,H,gradient)
  for(let i=0;i<32;i++)disk((i*79+25)%W,17+i*23%146,i%7===0?1.35:.66,i%3?'#eacdc982':'#fff1c0')
  disk(337,57,31,'#c3908450');disk(337,57,24,'#e4a888')
  disk(329,50,6,'#d1967d');disk(345,63,5,'#ca8b7b');disk(348,45,3,'#d19a86')
  poly([[0,195],[0,141],[41,127],[83,154],[153,118],[223,161],[294,133],[345,162],[400,129],[400,H],[0,H]],'#5c4b6b')
  const d=drive?.time||0, x=d*93
  const points=[[0,H]]
  for(let i=0;i<=W+10;i+=10)points.push([i,226+Math.sin((x+i)/32)*8+Math.cos((x+i)/57)*5])
  points.push([W,H]);poly(points,'#a4838e')
  for(let i=0;i<16;i++)disk(((i*53-x)%W+W)%W,237+i*7%20,2+i%4,'#826779')
}
function couch(w,h){
  box(2,3,w-4,h-6,6,'#502d4b')
  const c='#d78697', light='#f1a8ac'
  box(8,3,w-16,h-12,5,c);box(8,h*.50,w-16,h*.35,5,light)
  box(2,h*.36,16,h*.51,5,c);box(w-18,h*.36,16,h*.51,5,c)
  for(let q=1;q<3;q++){line(q*w/3,9,q*w/3,h*.67,'#8e4d70',1);disk(q*w/3-5,h*.33,1.5,'#ffdad0')}
  rect(9,h-4,5,3,'#eed0aa');rect(w-14,h-4,5,3,'#eed0aa')
}
function fridge(w,h,turned){
  box(4,2,w-8,h-4,6,'#416477');box(6,4,w-13,h-8,4,'#92c9c2')
  if(turned){
    line(w*.62,6,w*.62,h-6,'#426d7d',2)
    rect(w*.49,h*.35,2,h*.38,'#fff4ce');rect(w*.72,h*.32,2,h*.3,'#fff4ce')
    rect(w-20,7,9,5,'#b6eae0')
  }else{
    line(6,h*.34,w-8,h*.34,'#426d7d',2)
    rect(w*.72,h*.13,2,h*.12,'#fff4ce');rect(w*.72,h*.47,2,h*.18,'#fff4ce')
    rect(10,11,7,5,'#d7efe3')
  }
}
function plant(w,h){
  const x=w/2
  line(x,h*.73,x+3,5,'#7ba576',2.8)
  poly([[x,20],[x-13,16],[x-18,6],[x-8,7],[x+3,20]],'#a7d584')
  poly([[x,17],[x+12,5],[x+18,5],[x+14,12],[x,19]],'#cce5a1')
  poly([[x-11,h*.57],[x+11,h*.57],[x+8,h-2],[x-8,h-2]],'#d38e62')
  rect(x-12,h*.55,24,4,'#efbd8d')
}
function furniture(b,y,ghost=false){
  const px=O+b.x*D,py=y+(b.y-FLOOR)*ROW, w=b.w*D,h=b.h*ROW
  ctx.save();ctx.globalAlpha=ghost?.32:1;ctx.translate(px,py)
  if(b.id==='couch'&&!b.turned)couch(w,h)
  else if(b.id==='couch'){ctx.translate(w,0);ctx.rotate(Math.PI/2);couch(h,w)}
  else if(b.id==='fridge')fridge(w,h,b.turned)
  else plant(w,h)
  ctx.restore()
}
function truck(y){
  rect(25,y+11,353,7,'#45344a')
  rect(37,y+1,316,12,'#96658b');rect(40,y,309,3,'#f2b48d')
  box(350,y-19,29,32,6,'#d28c82')
  poly([[349,y-34],[366,y-34],[378,y-18],[349,y-18]],'#d28c82')
  poly([[352,y-30],[363,y-30],[372,y-19],[352,y-19]],'#594d74')
  rect(36,y-5,10,7,'#ffb198');rect(376,y,5,4,'#ffe4a8')
  for(const x of [76,325,364]){disk(x,y+19,9,'#3c304a');disk(x,y+19,6,'#7f6378');disk(x,y+19,2.3,'#d2ab99')}
}
function belt(col,y,data,layout){
  if(col===null)return
  const x=O+(col+.5)*D, t=data?.load||0
  const c=data?.snapped?'#f57883':t>.86?'#f7a15e':'#e3e496'
  const top=Math.min(FLOOR-.39,...layout.filter(b=>!b.lost&&b.x<x/D-O/D&&b.x+b.w>x/D-O/D).map(b=>b.y))
  if(data?.snapped)line(x,y-2,x-11,y-11,c,4,[4,4])
  else {
    line(x,y-.5,x,y+(top-FLOOR)*ROW-2,c,3.4,t>.86?[5,3]:[])
    rect(x-5,y-5,10,7,c);rect(x-2,y-3,4,4,'#40334b')
  }
}
function view(){
  if(!ctx)return
  scene()
  const y=BASE+(drive?drive.bump.depth*27:0)
  if(!drive){
    for(let i=0;i<=WIDTH;i++)line(O+i*D,y-4*ROW,O+i*D,y,'#d3c3d052',1,[3,4])
    for(let q=1;q<=4;q++)line(O,y-q*ROW,O+WIDTH*D,y-q*ROW,'#d3c3d045',1,[3,4])
  }
  truck(y)
  const layout=drive?drive.cargo:cargo
  for(const b of layout)if(!b.lost)furniture(b,y)
  if(!drive&&selected.kind==='item'&&hover!==null){
    const prior=compact(cargo.filter(b=>b.id!==selected.id))
    const p=place(prior,selected.id,hover,turned)
    if(p.item)furniture(p.item,y,true)
  }
  if(drive){for(const data of drive.straps)belt(data.col,y,data,layout)}
  else for(const col of straps)belt(col,y,null,layout)
}
function draw(){view()}
function resize(){
  const bounds=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2)
  const w=Math.max(1,Math.round(bounds.width*dpr)),h=Math.max(1,Math.round(bounds.height*dpr))
  if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h}
  ctx.setTransform(w/W,0,0,h/H,0,0);draw()
}
function frame(time){
  raf=0;if(!drive)return
  carry+=last?Math.min(.06,(time-last)/1000):0;last=time
  while(carry>=STEP&&!drive.done){tick(drive);carry-=STEP}
  if(eventCount<drive.events.length){
    for(const e of drive.events.slice(eventCount)){
      if(e.kind==='snap')say('Strap snapped!','Try clipping it closer to the center.','run')
      else say(ITEMS[e.id].name+' floated off!','Watch the remaining load.','run')
      lastEventTime=e.time
    }
    eventCount=drive.events.length
  }
  if(time-reportAt>185&&!drive.done){
    reportAt=time;sync()
    if(drive.time-lastEventTime>1.35){
      const max=Math.round(Math.max(0,...drive.straps.filter(s=>!s.snapped).map(s=>s.load))*100)
      say(drive.bump.crest?'Crater '+drive.bump.crest+'!':'Rolling…','Strap tension '+max+'%. '+(max>=90?'The clips are straining.':'Loose items can drift.'),'run')
    }
  }
  draw()
  if(!drive.done)raf=requestAnimationFrame(frame)
  else{
    if(drive.delivered>best[route]){best[route]=drive.delivered;persist()}
    const peak=Math.round(Math.max(0,...drive.straps.map(s=>s.peak))*100)
    effects.emit(drive.delivered===3?'complete':'blocked',canvas);resultText=drive.delivered===3?'All three delivered!':drive.delivered+' of 3 delivered.'
    get('report').removeAttribute('aria-live')
    sync();say(resultText,drive.delivered===3?'Peak strap tension '+peak+'%. Try a rougher route.':'Center the straps over the load and try again.',drive.delivered===3?'pass':'fail')
  }
}
if(ctx){sync();notePacking();new ResizeObserver(resize).observe(canvas);resize()}
else say('Canvas unavailable.','Try a modern browser to play Moon Movers.','fail')
