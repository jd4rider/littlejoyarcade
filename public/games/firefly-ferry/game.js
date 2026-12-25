import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import { BOARD, CAPACITY, STOP_COUNT, createRun, dailySeed, step } from './engine.js?v=1'

const el = (id) => document.getElementById(id)
const canvas = el('field')
const ctx = canvas.getContext('2d')
const { width: W, height: H, boatX } = BOARD
const $status = el('status')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const storageKey = 'lja:firefly-ferry:v1'
const readSave = () => {
  try { return JSON.parse(localStorage.getItem(storageKey)) ?? {} } catch { return {} }
}
const save = readSave()
const data = {
  best: Number.isFinite(save.best) ? Math.max(0, save.best) : 0,
  day: save.day === dailySeed() ? save.day : dailySeed(),
  dailyBest: save.day === dailySeed() && Number.isFinite(save.dailyBest) ? Math.max(0, save.dailyBest) : 0,
  sound: save.sound === true,
}
function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify(data)) } catch { /* Storage may be disabled. */ }
}

let run = createRun('welcome')
let mode = 'random'
let state = 'menu'
let heldKey = null
let activePointer = null
let toastUntil = 0
let audio
let lastTime = 0
let timeLeft = 0
let frame = 0
let noticeTime = 0
let backdrop
let scaleX = 1
let scaleY = 1
let visualClock = 0
const particles = []

function updateResolution() {
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const dims = canvas.getBoundingClientRect()
  const w = Math.max(1, Math.round(dims.width * dpr))
  const h = Math.max(1, Math.round(dims.height * dpr))
  if (canvas.width !== w || canvas.height !== h || !backdrop) {
    canvas.width = w
    canvas.height = h
    scaleX = w / W
    scaleY = h / H
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0)
    backdrop = ctx.createLinearGradient(0, 0, 0, H)
    backdrop.addColorStop(0, '#142434')
    backdrop.addColorStop(.32, '#4c5664')
    backdrop.addColorStop(.62, '#ba8270')
    backdrop.addColorStop(.67, '#415f5c')
    backdrop.addColorStop(1, '#112c38')
    draw()
  }
}

function syncSound() {
  el('sound').textContent = data.sound ? 'Sound on' : 'Sound off'
  el('sound').setAttribute('aria-pressed', String(data.sound))
}
function playTune(notes, wave = 'sine') {
  if (!data.sound||!effects.soundEnabled()) return
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    if (audio.state === 'suspended') void audio.resume().catch(() => {})
    const start = audio.currentTime
    notes.forEach((hz, i) => {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const t = start + i * .073
      osc.type = wave
      osc.frequency.value = hz
      gain.gain.setValueAtTime(.001, t)
      gain.gain.exponentialRampToValueAtTime(.08, t + .028)
      gain.gain.exponentialRampToValueAtTime(.001, t + .18)
      osc.connect(gain).connect(audio.destination)
      osc.start(t)
      osc.stop(t + .182)
    })
  } catch { /* Sound is optional. */ }
}

const button = el('lift')
const pause = el('pause')
const layer = el('layer')
const primary = el('primary')
const daily = el('daily')
function isHeld() { return activePointer !== null || heldKey !== null }
function drawHold() { button.dataset.held = String(isHeld()) }
function releaseHold() {
  heldKey = null
  activePointer = null
  drawHold()
}
function announce(text) {
  $status.textContent = text
}
function notice(text, duration = 2.15) {
  el('toast').hidden = false
  el('toast').textContent = text
  toastUntil = run.time + duration
  announce(text)
}
function stats() {
  el('score').textContent = String(run.score)
  el('cargo').textContent = run.cargo + ' / ' + CAPACITY
  el('docks').textContent = run.stops + ' / ' + STOP_COUNT
}
function focusSafely(target) {
  target.focus({ preventScroll: true })
}
function panel({ label, title, text, record, action, other }) {
  el('label').textContent = label
  el('panel-title').textContent = title
  el('panel-text').textContent = text
  el('record').textContent = record
  primary.textContent = action
  daily.hidden = !other
  daily.textContent = other || 'Daily route'
  layer.hidden = false
}
function begin(nextMode) {
  mode = nextMode
  if (mode === 'daily' && data.day !== dailySeed()) {
    data.day = dailySeed()
    data.dailyBest = 0
    persist()
  }
  run = createRun(mode === 'daily' ? data.day : Math.random().toString(36))
  particles.length = 0
  releaseHold()
  state = 'playing'
  el('hud').hidden = false
  layer.hidden = true
  button.disabled = false
  pause.disabled = false
  stats()
  notice('Hold to lift · Release to dock', 3.5)
  focusSafely(button)
  playTune([392, 523.25])
}
function pauseRun() {
  if (state !== 'playing') return
  releaseHold()
  state = 'paused'
  button.disabled = true
  pause.disabled = true
  el('toast').hidden = true
  panel({
    label: 'TAKE A BREATHER', title: 'Moored for a moment.',
    text: 'Your fireflies are safe on board.', record: 'Points: ' + run.score,
    action: 'Resume ferry', other: 'Restart route',
  })
  focusSafely(primary)
  announce('Game paused')
}
function resumeRun() {
  state = 'playing'
  layer.hidden = true
  button.disabled = false
  pause.disabled = false
  focusSafely(button)
}
function finishRun() {
  effects.emit(run.delivered?'complete':'blocked',document.querySelector('canvas'),{sound:false})
  const key = mode === 'daily' ? 'dailyBest' : 'best'
  const newBest = run.score > data[key]
  if (newBest) {
    data[key] = run.score
    persist()
  }
  state = 'finished'
  releaseHold()
  button.disabled = true
  pause.disabled = true
  el('toast').hidden = true
  panel({
    label: mode === 'daily' ? 'DAILY ROUTE · ' + data.day : 'END OF THE ROUTE',
    title: run.delivered ? 'A little brighter.' : 'Back at the boathouse.',
    text: run.delivered
      ? run.delivered + ' fireflies home. ' + run.stops + ' of ' + STOP_COUNT + ' docks served.'
      : 'Next voyage, try staying low at the first dock. The first flock is near the water.',
    record: run.score + ' points · ' + (newBest ? 'New best!' : 'Best ' + data[key]),
    action: mode === 'daily' ? 'Retry daily route' : 'Sail another route',
    other: mode === 'daily' ? 'New random route' : 'Daily route',
  })
  focusSafely(primary)
  announce('Route complete. ' + run.score + ' points.')
  playTune([392, 523.25, 659.25, 783.99])
}
function burst(x, y, color, count) {
  if (motion.matches||!effects.particlesEnabled()) return
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2
    const velocity = 25 + Math.random() * 75
    particles.push({ x, y, vx: Math.cos(a) * velocity, vy: Math.sin(a) * velocity, life: .35 + Math.random() * .35, color })
  }
}

function handleEvents(events) {
  for (const event of events) {
    switch (event.kind) {
      case 'fly':
        playTune([392 + event.cargo * 48])
        burst(boatX + 12, run.y, '#f7e18a', 5)
        if (event.cargo === CAPACITY) notice('Boat full! Take them to a dock.')
        break
      case 'dock':
        notice(event.batch + (event.batch === 1 ? ' firefly home!' : ' fireflies home!') + (event.streak > 1 ? '  ×' + event.streak + ' dock streak' : ''))
        burst(boatX + 36, run.y, '#f8d69b', 15)
        playTune([523.25, 659.25, 783.99])
        break
      case 'miss':
        if (event.carrying) notice('Next dock ahead. Stay low to unload.')
        break
      case 'bump':
        notice('A bramble startled one firefly.')
        playTune([196, 164.8], 'triangle')
        break
      case 'finish':
        finishRun()
    }
  }
  if (events.length) stats()
}

const circle = (x, y, radius, fill) => {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = fill
  ctx.fill()
}
const ridge = (base, amplitude, period, offset, color) => {
  ctx.beginPath()
  ctx.moveTo(0, H)
  for (let x = 0; x <= W + 12; x += 12) {
    const t = (x + offset) / period
    ctx.lineTo(x, base + Math.sin(t) * amplitude + Math.cos(t * 2.24) * amplitude * .43)
  }
  ctx.lineTo(W, H)
  ctx.fillStyle = color
  ctx.fill()
}
function landscape(t) {
  ctx.fillStyle = backdrop || '#273a4b'
  ctx.fillRect(0, 0, W, H)
  const moonGlow = ctx.createRadialGradient(251, 96, 1, 251, 96, 71)
  moonGlow.addColorStop(0, '#ffe9caa0')
  moonGlow.addColorStop(1, '#ffe9ca00')
  circle(251, 96, 71, moonGlow)
  circle(251, 96, 24, '#f4d8b2')
  circle(244, 90, 3.4, '#dfb99e')
  circle(261, 103, 4.2, '#e6c2a4')
  circle(253, 84, 2.5, '#dfb99e')

  for (let i = 0; i < 40; i++) {
    const x = (i * 79 + 33) % W
    const y = (i * 31 + 36) % 237
    ctx.globalAlpha = (i % 4 + 2) * .11
    circle(x, y, i % 11 === 0 ? 1.65 : .8, '#fdf1cf')
  }
  ctx.globalAlpha = 1
  const drift = run.distance * .08
  ridge(284, 21, 61, drift, '#64616e')
  ridge(309, 16, 42, drift * 1.66 + 110, '#435a60')
  ridge(337, 17, 51, drift * 2.6 + 20, '#2c4f51')
  const water = ctx.createLinearGradient(0, 349, 0, H)
  water.addColorStop(0, '#30585b')
  water.addColorStop(1, '#112c38')
  ctx.fillStyle = water
  ctx.fillRect(0, 350, W, H - 350)
  for (let i = 0; i < 35; i++) {
    const x = ((i * 63 + 4 - (drift * 2 + t * 6) % 418) % 418 + 418) % 418 - 26
    const y = 355 + (i * 29 % 105)
    ctx.fillStyle = i % 3 === 0 ? '#e3b4922e' : '#89c8b629'
    ctx.fillRect(x, y, 10 + (i * 9 % 38), i % 6 === 0 ? 2 : 1)
  }
}
function drawFly(x, y, t, index) {
  const bob = Math.sin(t * 4 + index) * 3
  y += bob
  circle(x, y, 13, '#ffe49c18')
  circle(x, y, 8, '#ffe0854f')
  ctx.fillStyle = '#f5ecc3b0'
  ctx.beginPath()
  ctx.ellipse(x - 4, y - 4, 3, 1.7, .55, 0, Math.PI * 2)
  ctx.ellipse(x + 4, y - 4, 3, 1.7, -.55, 0, Math.PI * 2)
  ctx.fill()
  circle(x, y, 4.4, '#ffe880')
  circle(x + 1, y - 1, 2, '#fff6c4')
}
function drawBramble(x, y) {
  ctx.lineWidth = 2
  ctx.strokeStyle = '#28464e'
  ctx.beginPath()
  ctx.moveTo(x + 11, y + 12)
  ctx.quadraticCurveTo(x + 4, y + 70, x + 23, 419)
  ctx.stroke()
  ctx.fillStyle = '#263a47'
  ctx.strokeStyle = '#a8c1ab'
  ctx.lineWidth = 1.6
  ctx.beginPath()
  for (let i = 0; i < 26; i++) {
    const a = i * Math.PI / 13
    const r = i % 2 ? 12 : 21
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r)
  }
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
  circle(x, y, 5.3, '#c68e9b')
  circle(x + 2, y - 2, 1.5, '#ffdfab')
}
function drawDock(item, x) {
  const seated = !item.resolved && run.cargo > 0
  if (seated) {
    ctx.fillStyle = '#ffe2a319'
    ctx.fillRect(x - 41, BOARD.dockY, 82, 54)
    ctx.strokeStyle = '#ffe2a375'
    ctx.setLineDash([3, 4])
    ctx.beginPath()
    ctx.moveTo(x - 41, BOARD.dockY)
    ctx.lineTo(x + 41, BOARD.dockY)
    ctx.stroke()
    ctx.setLineDash([])
  }
  ctx.fillStyle = '#492f3a'
  ctx.fillRect(x - 26, 389, 52, 12)
  ctx.fillRect(x - 22, 398, 5, 24)
  ctx.fillRect(x + 17, 398, 5, 18)
  ctx.fillStyle = '#a5816d'
  ctx.fillRect(x - 26, 387, 52, 4)
  ctx.fillRect(x + 16, 352, 3, 37)
  circle(x + 17, 352, 13, '#ffd59d2e')
  circle(x + 17, 352, 6.1, seated ? '#ffdc88' : '#dbac82')
  ctx.fillStyle = '#fff0cf'
  ctx.font = '700 10px system-ui'
  ctx.textAlign = 'center'
  ctx.fillText('DOCK ' + item.index, x, 414)
  if (seated) {
    ctx.beginPath()
    ctx.moveTo(x - 5, 369)
    ctx.lineTo(x + 5, 369)
    ctx.lineTo(x, 375)
    ctx.fill()
  }
}
function boat(t) {
  ctx.save()
  ctx.translate(boatX, run.y)
  const angle = Math.max(-.23, Math.min(.23, run.vy / 570))
  ctx.rotate(angle)
  const lamp = ctx.createRadialGradient(-10, -4, 0, -10, -4, 36)
  lamp.addColorStop(0, '#ffc9808c')
  lamp.addColorStop(1, '#ffc98000')
  circle(-10, -4, 36, lamp)
  ctx.fillStyle = '#b87958'
  ctx.beginPath()
  ctx.moveTo(-27, 2)
  ctx.quadraticCurveTo(-20, 22, -4, 20)
  ctx.quadraticCurveTo(17, 20, 32, -2)
  ctx.quadraticCurveTo(3, 8, -27, 2)
  ctx.fill()
  ctx.strokeStyle = '#f6cf91'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-28, 2)
  ctx.quadraticCurveTo(6, 9, 32, -2)
  ctx.stroke()
  ctx.strokeStyle = '#d6ad86'
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(-15, 2)
  ctx.lineTo(-15, -17)
  ctx.quadraticCurveTo(-16, -23, -7, -22)
  ctx.stroke()
  ctx.fillStyle = '#f9cf83'
  ctx.fillRect(-9, -19, 7, 10)
  ctx.fillStyle = '#fff2bf'
  ctx.fillRect(-7, -18, 3, 7)
  for (let i = 0; i < run.cargo; i++) {
    const x = (i % 3) * 8 + 1
    const y = -3 - Math.floor(i / 3) * 7 + Math.sin(t * 4 + i) * 1.2
    circle(x, y, 4.2, '#ffc97a55')
    circle(x, y, 2.3, '#fff09c')
  }
  if (isHeld()) {
    ctx.fillStyle = '#cbe8bb90'
    for (let i = 0; i < 3; i++) ctx.fillRect(-17 + i * 10, 27 + i * 3, 4, 2)
  }
  ctx.restore()
}
function reeds(t) {
  ctx.strokeStyle = '#0d242d'
  ctx.lineWidth = 1.9
  for (let i = 0; i < 23; i++) {
    const x = ((i * 61 - run.distance * .51) % 405 + 405) % 405 - 24
    const h = 14 + (i * 21 % 42)
    const lean = Math.sin(i + t * .9) * 4 + 5
    ctx.beginPath()
    ctx.moveTo(x - 4, H)
    ctx.quadraticCurveTo(x - 3, H - h * .45, x + lean, H - h)
    ctx.stroke()
    if (i % 3 === 0) {
      ctx.fillStyle = '#142932'
      ctx.beginPath()
      ctx.ellipse(x + lean, H - h, 1.9, 5.6, .28, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}
function draw() {
  const t = motion.matches ? 0 : visualClock
  landscape(t)
  let shown = 0
  for (const item of run.objects) {
    if (item.x - run.distance < -45 || item.x - run.distance > W + 48) continue
    const x = item.x - run.distance
    if (item.kind === 'dock') drawDock(item, x)
    if (item.kind === 'fly' && !item.resolved) drawFly(x, item.y, t, shown++)
    if (item.kind === 'bramble' && !item.resolved) drawBramble(x, item.y)
  }
  if (state === 'menu') {
    for (let i = 0; i < 7; i++) drawFly(22 + i * 48, 241 + Math.sin(i) * 66, t, i)
  }
  boat(t)
  if(effects.particlesEnabled())for (const p of particles) {
    ctx.globalAlpha = Math.min(1, p.life * 3)
    circle(p.x, p.y, 2, p.color)
  }
  ctx.globalAlpha = 1
  reeds(t)
}

function render(timestamp) {
  const dt = lastTime ? Math.min((timestamp - lastTime) / 1000, .045) : 0
  lastTime = timestamp
  if (state !== 'paused' && state !== 'finished') visualClock += dt
  if (state === 'playing') {
    // Two simulation substeps at a 60 Hz presentation, capped after inactive tabs.
    const slices = Math.max(1, Math.ceil(dt / .018))
    for (let i = 0; i < slices && state === 'playing'; i++) handleEvents(step(run, dt / slices, isHeld()))
    if (run.time > toastUntil) el('toast').hidden = true
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.life -= dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 37 * dt
      if (p.life <= 0) particles.splice(i, 1)
    }
  }
  // Reduced motion keeps non-gameplay effects still. Idle animation runs at 30 fps.
  timeLeft += dt
  if (state === 'playing' || (state === 'menu' && !motion.matches && timeLeft > .031) || (state !== 'playing' && state !== 'menu' && noticeTime !== run.time)) {
    draw()
    timeLeft = 0
    noticeTime = run.time
  }
  frame = requestAnimationFrame(render)
}

function pointerDown(e) {
  if (state !== 'playing' || activePointer !== null || e.button !== 0) return
  e.preventDefault()
  activePointer = e.pointerId
  e.currentTarget.setPointerCapture?.(e.pointerId)
  drawHold()
}
function pointerUp(e) {
  if (activePointer === e.pointerId) {
    activePointer = null
    drawHold()
  }
}
for (const target of [button, canvas]) {
  target.addEventListener('pointerdown', pointerDown)
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) target.addEventListener(type, pointerUp)
  target.addEventListener('contextmenu', (e) => e.preventDefault())
}
const liftKeys = new Set(['Space', 'ArrowUp', 'KeyW'])
window.addEventListener('keydown', (e) => {
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (state === 'playing') pauseRun()
    else if (state === 'paused') resumeRun()
  }
  if (state !== 'playing' || !liftKeys.has(e.code)) return
  if (e.code === 'Space' && e.target instanceof HTMLButtonElement && e.target !== button) return
  e.preventDefault()
  if (heldKey === null) heldKey = e.code
  drawHold()
})
window.addEventListener('keyup', (e) => {
  if (heldKey !== e.code) return
  heldKey = null
  drawHold()
})
window.addEventListener('blur', releaseHold)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    releaseHold()
    pauseRun()
    cancelAnimationFrame(frame)
    frame = 0
  } else if (!frame) {
    lastTime = 0
    frame = requestAnimationFrame(render)
  }
})
el('sound').addEventListener('click', () => {
  data.sound = !data.sound
  syncSound()
  persist()
  if (data.sound) playTune([440, 659.25])
})
pause.addEventListener('click', pauseRun)
primary.addEventListener('click', () => {
  if (state === 'paused') resumeRun()
  else begin(state === 'finished' ? mode : 'random')
})
daily.addEventListener('click', () => {
  if (state === 'paused') begin(mode)
  else begin(state === 'finished' && mode === 'daily' ? 'random' : 'daily')
})
if (!ctx) {
  primary.disabled = true
  daily.disabled = true
  el('panel-text').textContent = 'This browser cannot draw the river. Try a different browser.'
} else {
  syncSound()
  el('record').textContent = data.best ? 'Best: ' + data.best + ' points' : '8 docks · No lives to lose'
  new ResizeObserver(updateResolution).observe(canvas)
  updateResolution()
  frame = requestAnimationFrame(render)
}
