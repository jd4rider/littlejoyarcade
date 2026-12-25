import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { WORLD, GATE_WIDTH, createFlight, flap, step } from './engine.js?v=1'
const get = id => document.getElementById(id)
const canvas = get('sky'), ctx = canvas.getContext('2d', { alpha: false })
const action = get('action'), button = get('flap'), cover = get('cover'), pause = get('pause'), sound = get('sound')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const { width: W, height: H, kiteX: X, ceiling, floor } = WORLD
const KEY = 'lja:kite-mail:v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(KEY)) || {} } catch { /* Guest play works without storage. */ }
let best = Number.isSafeInteger(saved.best) ? Math.max(0, saved.best) : 0
let soundOn = saved.sound === true
let audio, bg, retryAt = 0, last = 0, raf = 0, idle = 0, stamp = 0
let flight = createFlight('welcome'), mode = 'menu'
function save() { try { localStorage.setItem(KEY, JSON.stringify({ best, sound: soundOn })) } catch { /* Guest play works without storage. */ } }
function chime(notes) {
  if (!soundOn||!effects.soundEnabled()) return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const start = audio.currentTime
    notes.forEach((hz, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = start + i * .058
      o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = hz
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.036, t + .012)
      g.gain.exponentialRampToValueAtTime(.001, t + .12)
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .125)
    })
  } catch { /* Sound is optional. */ }
}
function say(text) { get('notice').textContent = text }
function soundText() {
  sound.textContent = soundOn ? 'Sound on' : 'Sound off'
  sound.setAttribute('aria-pressed', String(soundOn))
}
function stats() {
  get('points').textContent = String(flight.score)
  get('best').textContent = String(best)
  get('zone').textContent = flight.score < 5 ? 'OLD TOWN' : flight.score < 12 ? 'TILE MARKET' : flight.score < 22 ? 'BELL TOWER' : 'HIGH ROOFS'
}
function panel(label, headline, text, summary, caption) {
  get('label').textContent = label
  get('headline').textContent = headline
  get('instruction').textContent = text
  get('summary').textContent = summary
  action.textContent = caption
  cover.hidden = false
  action.focus({ preventScroll: true })
}
function fly() {
  mode = 'playing'; last = 0; cover.hidden = true; button.disabled = false; pause.disabled = false
  button.focus({ preventScroll: true })
}
function start() {
  flight = createFlight(Math.random().toString(36)); stamp = 0; stats()
  get('hud').hidden = false
  flap(flight); fly(); chime([294,392,523]); say('Airmail away. Tap to flap.')
}
function lift() { if (mode === 'playing' && flap(flight)) chime([430]) }
function stop() {
  if (mode !== 'playing') return
  mode = 'paused'; button.disabled = true; pause.disabled = true
  panel('FLIGHT PAUSED','Holding pattern.','The mail can wait a minute.',flight.score+' delivered','Resume flight')
  say('Flight paused')
}
function crash(reason) {
  effects.emit('blocked',canvas,{sound:false})
  mode = 'crashed'; retryAt = performance.now() + 240; button.disabled = true; pause.disabled = true
  const tip = reason === 'gate' ? 'Aim between the cream bars at each open window.' : reason === 'roof'
    ? 'Leave room below the striped top border. One tap at a time is enough.' : 'Tap again before drifting down into the rooftops.'
  panel('RETURN TO SENDER','Special delivery!',tip,flight.score+' delivered · Best '+best,'Fly again')
  say('Flight ended. ' + flight.score + ' delivered.'); chime([220,174])
}
function score(point) {
  effects.emit('match',canvas,{sound:false})
  if (point > best) { best = point; save() }
  stats()
  if (!reduce.matches) stamp = .58
  say((point === 5 || point === 12 || point === 22) ? 'New district: '+get('zone').textContent : point+' delivered')
  chime(point % 5 === 0 ? [523,659,784] : [523,659])
}
function resize() {
  const rect = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2)
  const w = Math.max(1, Math.round(rect.width*d)), h = Math.max(1, Math.round(rect.height*d))
  if (bg && w === canvas.width && h === canvas.height) return
  canvas.width = w; canvas.height = h; ctx.setTransform(w/W,0,0,h/H,0,0)
  bg = ctx.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#659abf'); bg.addColorStop(.55,'#a8daea'); bg.addColorStop(.9,'#ffe3ac')
  draw()
}
function poly(points, color) {
  ctx.beginPath()
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y))
  ctx.closePath(); ctx.fillStyle = color; ctx.fill()
}
function rect(x,y,w,h,color) { ctx.fillStyle = color; ctx.fillRect(x,y,w,h) }
function disk(x,y,r,color) { ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = color; ctx.fill() }
function sky() {
  rect(0,0,W,H,bg)
  disk(272,122,43,'#fff0bd45'); disk(272,122,34,'#ffe4a2')
  const drift = flight.distance*.135 + (reduce.matches ? 0 : idle*3)
  for (let i=0;i<8;i++) {
    const x = ((i*83+12-drift%540)%540+540)%540-80, y=99+(i*47%219), s=.48+i%4*.18
    ctx.save(); ctx.translate(x,y); ctx.scale(s,s); ctx.fillStyle='#fff4ddaa'; ctx.beginPath()
    ctx.moveTo(-38,8); ctx.bezierCurveTo(-42,-6,-27,-15,-16,-7); ctx.bezierCurveTo(-15,-28,16,-28,23,-5)
    ctx.bezierCurveTo(42,-15,53,6,37,11); ctx.quadraticCurveTo(-2,15,-38,8); ctx.fill(); ctx.restore()
  }
  for (let layer=0;layer<2;layer++) {
    const pitch=43+layer*14, cycle=pitch*13, scroll=(flight.distance*(.24+layer*.17))%cycle
    for (let i=0;i<14;i++) {
      const x=((i*pitch-scroll)%cycle+cycle)%cycle-pitch
      const h=(layer===0?52:43)+(i*17%(layer===0?72:43)), y=430-h
      const colors=layer===0?['#92a4b5','#a5adb7','#8ea5b4']:['#c57e60','#db9a74','#ac7868']
      rect(x,y,pitch-4,h,colors[i%3])
      poly([[x-2,y+1],[x+(pitch-5)/2,y-15-i%4],[x+pitch-2,y+1]],layer===0?'#738c9f':'#79596b')
      for(let c=0;c<3;c++) {
        const paint=layer===0?'#cad2c5a0':(i+c)%2?'#725366':'#fff4bf'
        rect(x+6+c*(pitch-12)/3,y+14,5.4,8,paint)
        if(h>61) rect(x+6+c*(pitch-12)/3,y+32,5.4,8,paint)
      }
    }
  }
  rect(0,floor,W,H-floor,'#344e68'); rect(0,0,W,ceiling,'#273b5a')
  for(let x=-18;x<W;x+=22) {
    poly([[x,ceiling-6],[x+10,ceiling-6],[x+17,ceiling],[x+7,ceiling]],'#f1bd7a')
    poly([[x,floor],[x+10,floor],[x+17,floor+6],[x+7,floor+6]],'#f1bd7a')
  }
}
function obstacle(gate,x) {
  const top=gate.center-gate.gap/2, bottom=gate.center+gate.gap/2
  rect(x,ceiling-2,GATE_WIDTH,top-ceiling+2,['#bb4b40','#405987','#af632e','#68783d'][(gate.number-1)%4])
  rect(x,bottom,GATE_WIDTH,floor-bottom,'#2c3e64')
  rect(x,top-4,GATE_WIDTH,4,'#f9dfa5'); rect(x,bottom,GATE_WIDTH,4,'#f9dfa5')
  rect(x+GATE_WIDTH-5,ceiling,5,top-ceiling,'#28365273')
  for(let y=ceiling+11,i=0;y<top-13;y+=16,i++) {
    const l=x+5+i%2*13
    poly([[l,y],[l+13,y],[l+5,y+8]],'#ffedbcbd')
  }
  for(let y=bottom+13;y+7<=floor;y+=16) rect(x+6,y,GATE_WIDTH-13,3,'#607294')
  ctx.setLineDash([3,4]); ctx.strokeStyle='#fff2cfce'; ctx.lineWidth=1.25; ctx.beginPath()
  ctx.moveTo(x+GATE_WIDTH/2,top+7); ctx.lineTo(x+GATE_WIDTH/2,bottom-7); ctx.stroke(); ctx.setLineDash([])
  if (!gate.scored) {
    ctx.save();ctx.translate(x+GATE_WIDTH/2,gate.center);ctx.rotate(-.12)
    rect(-9,-6,18,12,'#fff2c8');ctx.strokeStyle='#a75043';ctx.lineWidth=1.2;ctx.strokeRect(-9,-6,18,12)
    ctx.beginPath();ctx.moveTo(-8,-5);ctx.lineTo(0,1);ctx.lineTo(8,-5);ctx.stroke();ctx.restore()
  }
}
function draw() {
  sky()
  for (const gate of flight.gates) {
    const x=gate.x-flight.distance
    if(x>-GATE_WIDTH-2&&x<W+2) obstacle(gate,x)
  }
  const bob=mode==='menu'&&!reduce.matches?Math.sin(idle*3)*5:0
  ctx.save();ctx.translate(X,flight.y+bob)
  ctx.rotate(mode==='menu'?-.27:Math.max(-.48,Math.min(.63,flight.vy/620)))
  ctx.strokeStyle='#953423';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(-8,4)
  ctx.quadraticCurveTo(-22,-3,-24,10);ctx.quadraticCurveTo(-32,15,-39,6);ctx.stroke()
  poly([[-23,7],[-32,5],[-27,13]],'#ac4339')
  poly([[-32,14],[-42,12],[-36,18]],'#c94e41')
  poly([[-16,-9],[22,-5],[0,12]],'#fcf1c2')
  poly([[-16,-9],[22,-5],[-3,0]],'#fff7d7')
  poly([[-3,0],[22,-5],[0,12]],'#ae4235')
  poly([[-3,0],[0,12],[-10,9]],'#e77453');disk(5,2,3,'#f8da91');ctx.restore()
  if(stamp>0) {
    ctx.globalAlpha=Math.min(stamp*3,1)
    ctx.font='900 16px system-ui';ctx.fillStyle='#663224';ctx.fillText('+1',X+17,flight.y-25-(.58-stamp)*24)
    ctx.globalAlpha=1
  }
}
function frame(time) {
  const dt=last?Math.min(.045,Math.max(0,(time-last)/1000)):0
  last=time
  if (mode==='playing') {
    const slices=Math.max(1,Math.ceil(dt*100))
    for(let i=0;i<slices&&mode==='playing';i++) {
      for (const event of step(flight, dt / slices)) {
        if (event.kind === 'stamp') score(event.score)
        else crash(event.reason)
      }
    }
    stamp=Math.max(0,stamp-dt);draw()
  } else if(mode==='menu'&&!reduce.matches) {idle+=dt;draw()}
  raf=requestAnimationFrame(frame)
}
function touch(event) {
  if(mode!=='playing'||!event.isPrimary||event.button!==0)return
  event.preventDefault();lift()
}
for(const item of [canvas,button]) {
  item.addEventListener('pointerdown',touch)
  item.addEventListener('contextmenu',e=>e.preventDefault())
}
button.addEventListener('click',e=>{if(e.detail===0)lift()})
action.addEventListener('click',()=>{
  if(mode==='paused')fly()
  else if(mode==='menu'||(mode==='crashed'&&performance.now()>=retryAt))start()
})
pause.addEventListener('click',stop)
sound.addEventListener('click',()=>{soundOn=!soundOn;soundText();save();if(soundOn)chime([392,523])})
const liftKeys=new Set(['Space','ArrowUp','KeyW'])
window.addEventListener('keydown',event=>{
  if(event.repeat) {
    if(liftKeys.has(event.code)||event.code==='Enter')event.preventDefault()
    return
  }
  if(event.code==='Escape'||event.code==='KeyP') {
    if(mode==='playing')stop();else if(mode==='paused')fly()
    return
  }
  if(mode!=='playing'||!liftKeys.has(event.code))return
  if(event.code==='Space'&&event.target instanceof HTMLButtonElement&&event.target!==button)return
  event.preventDefault();lift()
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) {stop();cancelAnimationFrame(raf);raf=0}
  else if(!raf&&ctx) {last=0;raf=requestAnimationFrame(frame)}
})
if(ctx) {
  soundText();if(best)get('summary').textContent='Best delivery run: '+best
  new ResizeObserver(resize).observe(canvas);resize();raf=requestAnimationFrame(frame)
} else {action.disabled=true;get('instruction').textContent='This browser can’t draw the skyline. Try a different browser.'}
