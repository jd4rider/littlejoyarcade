import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { WIDTH, HEIGHT, WAVES, TOWERS, ROUTES, createRun, towerAt, stats, upgradeCost, place, upgrade, sell, launch, tick, chooseRelic, chooseBranch, pointAt, enemyStyle, wavePlan, dailySeed, readRecord, saveRecord } from './engine.js'
const $=id=>document.getElementById(id)
const canvas=$('field'), ctx=canvas.getContext('2d')
const pads=$('pads'), overlay=$('overlay'), shops=$('shops')
const storage={getItem:k=>window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)}
let record=readRecord(storage), run, selected='ember', inspect=null, speed=1, notice='', modal=null, lastPhase='', last=performance.now(), uiTime=0
const buttons=[]
function announce(t){$('announce').textContent=t}
function newSeed(){return globalThis.crypto?.getRandomValues?crypto.getRandomValues(new Uint32Array(1))[0]:Math.floor(Math.random()*2**32)}
function newRun(mode='random'){
  run=createRun(mode==='daily'?dailySeed():newSeed(),mode);selected='ember';inspect=null;speed=1;modal=null;notice='';lastPhase='';last=performance.now()
  pads.replaceChildren();buttons.length=0
  for(let i=0;i<run.pads.length;i++){
    const p=run.pads[i], b=document.createElement('button')
    b.className='pad';b.type='button';b.style.left=((p.x+.5)/WIDTH*100)+'%';b.style.top=((p.y+.5)/HEIGHT*100)+'%'
    b.addEventListener('click',()=>tapPad(i)); pads.append(b);buttons.push(b)
  }
  $('daily').textContent=mode==='daily'?'Random run':'Daily seed'
  $('seed').textContent=(mode==='daily'?'Daily ':'Seed ')+run.seed.toString(16).toUpperCase()
  update(true);announce('New run. Choose a tower and a glowing building site.')
}
function chooseTower(type){
  if(run.phase!=='build'||modal)return
  selected=type;inspect=null;notice=TOWERS[type].detail+' · tap an empty ring.';update()
}
function tapPad(i){
  if(run.phase!=='build'||modal)return
  if(towerAt(run,i)){inspect=i;notice='';update();return}
  if(place(run,i,selected)){effects.emit('select',buttons[i]);
    inspect=null;notice=TOWERS[selected].name+' placed. Add more or start the wave.';announce(notice)
  }else{effects.emit('blocked',buttons[i]);notice='Not enough gold for '+TOWERS[selected].name+'.';announce(notice)}
  update()
}
function tryLaunch(){
  if(modal||run.phase!=='build')return
  if(launch(run)){inspect=null;notice='';announce('Wave '+run.wave+' started.')}
  update(true)
}
function requestNew(mode){
  if(run.phase==='won'||run.phase==='lost'||(run.wave===1&&run.phase==='build'&&!run.towers.length)){newRun(mode);return}
  openModal('restart',mode)
}
function openModal(kind,mode){
  if(modal)return
  modal={kind,mode,wasPaused:run.paused};run.paused=true;renderOverlay();update()
}
function closeModal(){
  if(!modal)return
  run.paused=modal.wasPaused;modal=null;renderOverlay();update()
}
$('new').addEventListener('click',()=>openModal('runMenu'))
$('daily').addEventListener('click',()=>requestNew(run.mode==='daily'?'random':'daily'))
$('help').addEventListener('click',()=>openModal('help'))
$('speed').addEventListener('click',()=>{speed=speed===1?2:speed===2?4:1;update()})
$('pause').addEventListener('click',()=>{if(run.phase==='fight'&&!modal){run.paused=!run.paused;update();announce(run.paused?'Paused':'Resumed')}})
shops.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>chooseTower(b.dataset.type)))
$('upgrade').addEventListener('click',()=>{if(upgrade(run,inspect)){notice='Upgraded!';announce(notice)}update()})
$('sell').addEventListener('click',()=>{if(sell(run,inspect)){inspect=null;notice='Tower sold.';announce(notice)}update()})
$('close').addEventListener('click',()=>{inspect=null;notice='';update()})
$('launch').addEventListener('click',tryLaunch)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modal){e.preventDefault();closeModal();return}
  if(modal||e.ctrlKey||e.metaKey||e.altKey)return
  if(['1','2','3'].includes(e.key)){e.preventDefault();chooseTower(Object.keys(TOWERS)[Number(e.key)-1])}
  else if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();if(run.phase==='build')tryLaunch();else if(run.phase==='fight')$('pause').click()}
})
function action(label,fn,cls='quiet'){
  const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.onclick=fn;return b
}
function card(title,copy){
  const c=document.createElement('div');c.className='card'
  const h=document.createElement('h2');h.textContent=title;c.append(h)
  if(copy){const p=document.createElement('p');p.textContent=copy;c.append(p)}
  overlay.replaceChildren(c);overlay.hidden=false;return c
}
function choice(container,icon,name,desc,fn){
  const b=action('',fn), sym=document.createElement('span'), label=document.createElement('span'), title=document.createElement('b'), small=document.createElement('small')
  sym.className='symbol';sym.textContent=icon;title.textContent=name;small.textContent=desc;label.append(title,small);b.append(sym,label);container.append(b)
}
function choices(c){const d=document.createElement('div');d.className='choices';c.append(d);return d}
function pair(c,...buttons){const d=document.createElement('div');d.className='card-actions';d.append(...buttons);c.append(d)}
function renderOverlay(){
  overlay.hidden=true;overlay.replaceChildren()
  let c
  if(modal?.kind==='help'){
    c=card('Keep the light alive','Place Ember for sparks, Frost to slow, and Bloom for groups. Tap built towers to upgrade or sell between waves. Defeat spirits before they reach your keep. After each wave, pick a relic and the next route. Every third wave has a giant spirit.')
    pair(c,action('Back to game',closeModal,'primary'))
  }else if(modal?.kind==='runMenu'){
    c=card('Start a new run','A new run replaces this one; your best score stays saved on this device.')
    const d=choices(c);choice(d,'◇','Random run','A fresh seed and relic draft',()=>newRun('random'));choice(d,'◷','Daily seed','The same UTC seed for everyone today',()=>newRun('daily'));pair(c,action('Keep playing',closeModal))
  }else if(modal?.kind==='restart'){
    c=card('Start over?','Your current run will end. Your best score stays saved on this device.')
    pair(c,action('Keep playing',closeModal),action('Start '+(modal.mode==='daily'?'daily':'random')+' run',()=>newRun(modal.mode),'primary'))
  }else if(run.phase==='relic'){
    c=card('Choose a relic','Wave '+run.wave+' cleared · choose one power for the rest of this run.')
    const d=choices(c)
    for(const relic of run.draft)choice(d,relic.icon,relic.name,relic.desc,()=>{chooseRelic(run,relic.id);notice='';update(true)})
  }else if(run.phase==='branch'){
    c=card('Choose your path','Different spirits, different rewards. Build for the encounter ahead.')
    const d=choices(c)
    for(const id of run.branches){const r=ROUTES[id];choice(d,'◇',r.name,r.subtitle,()=>{chooseBranch(run,id);notice='';update(true)})}
  }else if(run.phase==='won'||run.phase==='lost'){
    const win=run.phase==='won'
    c=card(win?'The dawn is yours!':'The lantern faded',win?'All nine waves survived. The Gloamwood is safe.':'You cleared '+run.cleared+' of '+WAVES+' waves. Try a new tower mix and spend your gold before launching.')
    const p=document.createElement('p');p.textContent='Score '+run.score.toLocaleString()+' · Best '+record.best.toLocaleString()+' · '+record.wins+' '+(record.wins===1?'victory':'victories');c.append(p)
    pair(c,action('New run',()=>newRun('random'),'primary'),action('Daily seed',()=>newRun('daily')))
  }
  if(c)c.querySelector('button')?.focus({preventScroll:true})
}
function update(force=false){
  const build=run.phase==='build'&&!modal, fight=run.phase==='fight'&&!modal, t=inspect===null?null:towerAt(run,inspect)
  if(force||lastPhase!==run.phase){
    if(lastPhase&&lastPhase!==run.phase&&['relic','won','lost'].includes(run.phase)){effects.emit(run.phase==='lost'?'blocked':run.phase==='won'?'complete':'match',canvas);record=saveRecord(storage,run)}
    lastPhase=run.phase;renderOverlay()
  }
  $('wave').textContent=run.wave+'/'+WAVES;$('gold').textContent=run.gold;$('hearts').textContent=run.hearts
  $('relics').textContent=Object.values(run.relics).reduce((a,b)=>a+b,0)
  $('speed').textContent=speed+'×';$('pause').textContent=run.paused?'Resume':'Pause';$('pause').disabled=!fight
  $('route-label').textContent=ROUTES[run.route].name+(run.wave%3===0?' · GIANT':'')
  $('progress').textContent=run.phase==='fight'?run.queue.length+run.enemies.length+' left':run.phase==='build'?wavePlan(run).length+' spirits':''
  $('record').textContent=run.mode==='daily'?'Daily best '+(record.daily?.seed===run.seed?record.daily.best||0:0):'Best '+record.best
  const inspected=!!(t&&build)
  shops.hidden=inspected;$('inspector').hidden=!inspected
  if(inspected){$('tower-info').textContent=TOWERS[t.type].name+' Lv.'+t.level;$('upgrade').textContent=t.level===3?'Max':'Upgrade '+upgradeCost(t)+' ◆';$('upgrade').disabled=t.level===3||run.gold<upgradeCost(t);$('sell').textContent='Sell '+Math.floor(t.invested*.7)}
  shops.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.type===selected));b.disabled=!build})
  for(let i=0;i<buttons.length;i++){
    const tower=towerAt(run,i);buttons[i].disabled=!build
    buttons[i].setAttribute('aria-label',tower?TOWERS[tower.type].name+' tower, level '+tower.level+', site '+(i+1):'Empty site '+(i+1))
  }
  $('launch').disabled=!build||!run.towers.length;$('launch').textContent=run.phase==='fight'?(run.paused?'Wave paused':'Wave in progress'):run.phase==='build'?'Start wave '+run.wave:'Wave '+run.wave+' complete'
  $('hint').textContent=notice||(run.phase==='fight'?'Spirits move toward the lantern. Towers fire automatically.':build?(inspected?'Upgrade or sell this tower.':'Tap a glowing ring near a bend. Mix towers before the wave.'):run.phase==='relic'?'Choose one boon.':run.phase==='branch'?'Choose your next encounter.':'Choose a new run.')
}
function center(p){return {x:100*(p.x+.5),y:100*(p.y+.5)}}
function line(points,color,width,cap='round'){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap=cap;ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>{const q=center(p);if(i)ctx.lineTo(q.x,q.y);else ctx.moveTo(q.x,q.y)});ctx.stroke()}
function circle(x,y,r,fill,stroke,width=1){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function diamond(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.72,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.72,y);ctx.closePath();ctx.fill()}
function draw(){
  const bg=ctx.createLinearGradient(0,0,900,600);bg.addColorStop(0,'#274b40');bg.addColorStop(.5,'#203b34');bg.addColorStop(1,'#142d33');ctx.fillStyle=bg;ctx.fillRect(0,0,900,600)
  // Tiny leaf clusters, fixed coordinates so animation never flickers.
  for(let i=0;i<48;i++){const x=(i*131+37)%900,y=(i*67+19)%600;circle(x,y,3+(i%5),'#75946435');if(i%2===0){circle(x+5,y+6,3,'#9cc58d22')}}
  for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){ctx.strokeStyle='#b4e1b908';ctx.lineWidth=1;ctx.strokeRect(x*100,y*100,100,100)}
  line(run.path,'#112724',82);line(run.path,'#53694b',66);line(run.path,'#344639',54)
  ctx.setLineDash([8,20]);line(run.path,'#bdc9925c',3);ctx.setLineDash([])
  const start=center(run.path[0]), end=center(run.path.at(-1))
  circle(start.x,start.y,27,'#1a2928','#b7c6a8',3);diamond(start.x,start.y,13,'#b9dcb9')
  circle(end.x,end.y,42,'#ffe1a224');circle(end.x,end.y,29,'#c59450','#ffe0a0',3)
  ctx.fillStyle='#fff2b3';ctx.fillRect(end.x-13,end.y-17,26,31);ctx.fillStyle='#674934';ctx.fillRect(end.x-18,end.y-21,36,6);ctx.fillRect(end.x-18,end.y+14,36,6)
  ctx.fillStyle='#ffd776';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText('KEEP',end.x,end.y+42)
  for(let i=0;i<run.pads.length;i++){
    const {x,y}=center(run.pads[i]), t=towerAt(run,i)
    if(t){
      const col=TOWERS[t.type].color
      if(inspect===i&&run.phase==='build'){circle(x,y,stats(run,t).range*100,col+'15',col+'66',3)}
      circle(x,y+5,37,'#142923','#82a58a',3);circle(x,y,29,'#355449',col,3);circle(x,y,22,col+'20')
      if(t.type==='ember'){diamond(x,y,18,col);diamond(x,y,10,'#fff4c3')}
      if(t.type==='frost'){ctx.strokeStyle=col;ctx.lineWidth=6;ctx.lineCap='round';for(let a=0;a<6;a++){const angle=a*Math.PI/3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle)*19,y+Math.sin(angle)*19);ctx.stroke()}circle(x,y,6,'#e6fcff')}
      if(t.type==='bloom'){for(let a=0;a<5;a++){const ang=a*Math.PI*2/5;circle(x+Math.cos(ang)*13,y+Math.sin(ang)*13,10,col)}circle(x,y,8,'#fff0a8')}
      for(let j=0;j<t.level;j++)circle(x+(j-(t.level-1)/2)*11,y+35,4,col)
    }else{
      const color=run.phase==='build'?'#bfda9c':'#8aa58f'
      circle(x,y,29,'#253d36',color+'90',3);circle(x,y,23,null,'#afc9a950',2)
      ctx.strokeStyle=color+'bb';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-9,y);ctx.lineTo(x+9,y);ctx.moveTo(x,y-9);ctx.lineTo(x,y+9);ctx.stroke()
    }
  }
  for(const f of run.effects){
    const a=center(f.from), b=center(f.to), color=TOWERS[f.type].color
    ctx.globalAlpha=Math.min(1,f.ttl/.12);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=color;ctx.lineWidth=f.type==='bloom'?6:4;ctx.stroke()
    circle(b.x,b.y,f.type==='bloom'?44:14,null,color,f.type==='bloom'?5:3);ctx.globalAlpha=1
  }
  for(const e of run.enemies){
    const p=center(pointAt(run,e.progress)), s=enemyStyle(e), rad=s.radius*100
    circle(p.x,p.y,rad+7,s.color+'30');circle(p.x,p.y,rad,s.color,'#25322c',3)
    circle(p.x-rad*.29,p.y-2,3.5,'#28352f');circle(p.x+rad*.29,p.y-2,3.5,'#28352f')
    if(e.type==='king'){diamond(p.x,p.y-rad,13,'#fff0a9')}
    if(e.type==='shell'){ctx.strokeStyle='#385c46';ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,rad*.7,0,Math.PI*1.35);ctx.stroke()}
    if(run.time<e.slowUntil)circle(p.x,p.y,rad+4,null,'#8de4f5',4)
    ctx.fillStyle='#132621';ctx.fillRect(p.x-rad,p.y-rad-11,rad*2,5);ctx.fillStyle='#e1f6b5';ctx.fillRect(p.x-rad,p.y-rad-11,rad*2*Math.max(0,e.hp/e.maxHp),5)
  }
}
function frame(now){
  const dt=Math.min(.075,Math.max(0,(now-last)/1000));last=now
  if(!modal){const phase=run.phase;tick(run,dt*speed);if(phase!==run.phase){notice='';update(true);announce(run.phase==='won'?'Victory!':run.phase==='lost'?'Run ended.': 'Wave cleared. Choose a relic.')}}
  if(now-uiTime>100){update();uiTime=now}
  draw();requestAnimationFrame(frame)
}
newRun();requestAnimationFrame(frame)
