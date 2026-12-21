// Deterministic game rules. All positions and distances are in board tiles.
export const WIDTH = 9, HEIGHT = 6, WAVES = 9
export const SAVE_KEY = 'lja:lantern-bastion:v1'
export const TOWERS = {
  ember: { name: 'Ember', icon: '✦', color: '#ffc467', cost: 45, damage: 19, interval: .72, range: 2.12, detail: 'Quick single-target sparks' },
  frost: { name: 'Frost', icon: '❄', color: '#83e5ef', cost: 55, damage: 9, interval: .91, range: 2.05, detail: 'Slows spirits for 2 seconds' },
  bloom: { name: 'Bloom', icon: '✿', color: '#d8a1fa', cost: 65, damage: 14, interval: 1.23, range: 2.0, detail: 'Burst hits nearby spirits' },
}
const ROUTES = {
  trail: { name: 'Quiet trail', subtitle: 'Mixed spirits · +20 bonus', reward: 20, count: 10, hp: 1, interval: .66 },
  moth: { name: 'Moth thicket', subtitle: 'More spirits · +34 bonus', reward: 34, count: 15, hp: .90, interval: .32 },
  stone: { name: 'Stone hollow', subtitle: 'Tough shells · +38 bonus', reward: 38, count: 7, hp: 2.35, interval: .85 },
  sprint: { name: 'Moon sprint', subtitle: 'Quick wisps · +30 bonus', reward: 30, count: 12, hp: .83, interval: .48 },
}
export { ROUTES }
export const RELICS = [
  { id: 'ember', name: 'Sunstone', icon: '✦', desc: 'Ember damage +35%' },
  { id: 'frost', name: 'Deep Winter', icon: '❄', desc: 'Frost slows longer and harder' },
  { id: 'bloom', name: 'Wild Heart', icon: '✿', desc: 'Bloom damage +30%, wider burst' },
  { id: 'haste', name: 'Clockwork', icon: '◷', desc: 'All towers fire 18% faster' },
  { id: 'range', name: 'Longlight', icon: '◉', desc: 'All towers gain +0.3 range' },
  { id: 'coin', name: 'Lucky acorn', icon: '◆', desc: '+65 gold now' },
  { id: 'heal', name: 'Last light', icon: '♥', desc: 'Restore 4 lantern hearts' },
  { id: 'power', name: 'Brightwood', icon: '✧', desc: 'All towers damage +18%' },
]
const PATH = [[0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[6,2],[6,3],[5,3],[4,3],[3,3],[2,3],[2,4],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5]]
const PADS = [[1,0],[3,0],[5,0],[7,1],[1,2],[3,2],[5,2],[7,3],[0,4],[1,4],[3,4],[5,4],[7,4],[4,2]]
const ENEMIES = {
  wisp: { hp: 33, speed: 1.33, color: '#ffda8c', radius: .19, value: 2, leak: 1 },
  moth: { hp: 25, speed: 2.08, color: '#fca9cd', radius: .15, value: 2, leak: 1 },
  shell: { hp: 92, speed: .85, color: '#a7d1a2', radius: .24, value: 5, leak: 1 },
  king: { hp: 340, speed: .62, color: '#f8a9fc', radius: .35, value: 18, leak: 3 },
}
const clamp = (n,a,b) => Math.max(a,Math.min(b,n))
export function rng(seed){
  let x = seed >>> 0 || 1
  return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x>>>0)/4294967296 }
}
export function dailySeed(date = new Date()){
  const d = date.toISOString().slice(0,10)
  return Number(d.replaceAll('-','')) >>> 0
}
function pick(list, random, n){
  const a = [...list]
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(random()*(i+1)); [a[i],a[j]]=[a[j],a[i]] }
  return a.slice(0,n)
}
export function createRun(seed, mode = 'random'){
  const random = rng(seed)
  const mirrorX = random() < .5, mirrorY = random() < .5
  const transform = ([x,y]) => ({x:mirrorX?WIDTH-1-x:x,y:mirrorY?HEIGHT-1-y:y})
  return { seed:seed>>>0, mode, random, path:PATH.map(transform), pads:PADS.map(transform),
    wave:1, cleared:0, gold:150, hearts:12, maxHearts:12, kills:0, score:0,
    route:'trail', phase:'build', towers:[], enemies:[], effects:[], queue:[], spawnIn:0,
    draft:[], branches:[], relics:{}, paused:false, time:0, waveKills:0, waveLeaks:0 }
}
export function towerAt(run,pad){return run.towers.find(t=>t.pad===pad)}
export function stats(run,t){
  const base=TOWERS[t.type], r=run.relics
  const level=1+.57*(t.level-1)
  const dmg=base.damage*level*(1+.18*(r.power||0))*(1+(t.type==='ember'?.35*(r.ember||0):t.type==='bloom'?.30*(r.bloom||0):0))
  return {damage:dmg,interval:base.interval/(1+.18*(r.haste||0)),range:base.range+.12*(t.level-1)+.3*(r.range||0),
    slow:Math.max(.30,.60-.08*(r.frost||0)),slowTime:2+.45*(r.frost||0),burst:.75+.18*(r.bloom||0)}
}
export function upgradeCost(t){return t.level===1?34:t.level===2?52:Infinity}
export function place(run,pad,type){
  if(run.phase!=='build'||!Number.isInteger(pad)||!run.pads[pad]||!Object.hasOwn(TOWERS,type)||towerAt(run,pad)||run.gold<TOWERS[type].cost)return false
  run.gold-=TOWERS[type].cost
  run.towers.push({pad,type,level:1,invested:TOWERS[type].cost,cooldown:0})
  return true
}
export function upgrade(run,pad){
  const t=towerAt(run,pad)
  if(run.phase!=='build'||!t||run.gold<upgradeCost(t))return false
  const cost=upgradeCost(t); run.gold-=cost; t.invested+=cost; t.level++;return true
}
export function sell(run,pad){
  const t=towerAt(run,pad)
  if(run.phase!=='build'||!t)return false
  run.gold+=Math.floor(t.invested*.7); run.towers=run.towers.filter(x=>x!==t);return true
}
export function wavePlan(run){
  const route=ROUTES[run.route], wave=run.wave, random=rng((run.seed ^ Math.imul(wave,0x9e3779b9) ^ run.route.charCodeAt(0))>>>0)
  const count=route.count+Math.floor((wave-1)*1.4)
  const list=[]
  for(let i=0;i<count;i++){
    const roll=random()
    let type='wisp'
    if(run.route==='moth')type=roll<.77?'moth':'wisp'
    else if(run.route==='stone')type=roll<.58?'shell':'wisp'
    else if(run.route==='sprint')type=roll<.88?'moth':'wisp'
    else if(wave>1)type=roll<.21?'moth':roll<.34?'shell':'wisp'
    const base=ENEMIES[type]
    const hp=base.hp*route.hp*(1+.38*(wave-1)+.21*(wave-1)**2)
    list.push({type,hp,delay:i===0?.35:route.interval*(.85+random()*.3)})
  }
  if(wave%3===0)list.push({type:'king',hp:ENEMIES.king.hp*(1+1.05*(wave-1)),delay:1})
  return list
}
export function launch(run){
  if(run.phase!=='build'||!run.towers.length)return false
  run.queue=wavePlan(run);run.spawnIn=run.queue[0].delay;run.phase='fight';run.paused=false;run.waveKills=0;run.waveLeaks=0
  for(const t of run.towers)t.cooldown=0
  return true
}
export function pointAt(run,progress){
  const i=clamp(Math.floor(progress),0,run.path.length-1), a=run.path[i], b=run.path[Math.min(i+1,run.path.length-1)]
  const frac=clamp(progress-i,0,1)
  return {x:a.x+(b.x-a.x)*frac,y:a.y+(b.y-a.y)*frac}
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function finishWave(run){
  run.cleared=run.wave
  run.gold+=ROUTES[run.route].reward+4+run.wave*2
  run.score+=run.wave*50+run.waveKills*6+run.hearts*2
  if(run.wave===WAVES){run.phase='won';return}
  run.draft=pick(RELICS,run.random,3)
  run.phase='relic'
}
export function chooseRelic(run,id){
  if(run.phase!=='relic'||!run.draft.some(x=>x.id===id))return false
  run.relics[id]=(run.relics[id]||0)+1
  if(id==='coin')run.gold+=65
  if(id==='heal')run.hearts=Math.min(run.maxHearts,run.hearts+4)
  run.branches=pick(['trail','moth','stone','sprint'],run.random,2)
  run.phase='branch';return true
}
export function chooseBranch(run,id){
  if(run.phase!=='branch'||!run.branches.includes(id))return false
  run.wave++;run.route=id;run.phase='build';run.draft=[];run.branches=[];return true
}
export function tick(run,dt){
  if(run.phase!=='fight'||run.paused||!Number.isFinite(dt)||dt<=0)return
  // Small bounded substeps keep target selection stable at fast-forward.
  let left=Math.min(dt,.3)
  while(left>1e-8&&run.phase==='fight'){
    const step=Math.min(left,1/30);left-=step;run.time+=step
    run.spawnIn-=step
    while(run.queue.length&&run.spawnIn<=0){
      const item=run.queue.shift()
      run.enemies.push({type:item.type,hp:item.hp,maxHp:item.hp,progress:0,slowUntil:0,slow:1})
      run.spawnIn+=run.queue[0]?.delay??0
    }
    for(const e of run.enemies){
      const base=ENEMIES[e.type], speed=base.speed*(1+.025*(run.wave-1))*(run.time<e.slowUntil?e.slow:1)
      e.progress+=speed*step
      if(e.progress>=run.path.length-1){e.escaped=true;run.hearts=Math.max(0,run.hearts-base.leak);run.waveLeaks++}
    }
    if(run.hearts<=0){run.phase='lost';run.effects=[];return}
    run.enemies=run.enemies.filter(e=>!e.escaped)
    for(const t of run.towers){
      t.cooldown=Math.max(0,t.cooldown-step)
      if(t.cooldown>0)continue
      const s=stats(run,t), from=run.pads[t.pad]
      let target=null, to
      for(const e of run.enemies){
        if(e.hp<=0||target&&e.progress<=target.progress)continue
        const pt=pointAt(run,e.progress)
        if(distance(from,pt)<=s.range){target=e;to=pt}
      }
      if(!target)continue
      t.cooldown=s.interval
      target.hp-=s.damage
      if(t.type==='frost'){target.slow=s.slow;target.slowUntil=run.time+s.slowTime}
      if(t.type==='bloom')for(const e of run.enemies){if(e!==target&&e.hp>0&&distance(pointAt(run,e.progress),to)<=s.burst)e.hp-=s.damage*.78}
      run.effects.push({from,to,type:t.type,ttl:.17})
    }
    run.enemies=run.enemies.filter(e=>{
      if(e.hp>0)return true
      run.kills++;run.waveKills++;run.gold+=ENEMIES[e.type].value;return false
    })
    for(const f of run.effects)f.ttl-=step
    run.effects=run.effects.filter(f=>f.ttl>0)
    if(!run.queue.length&&!run.enemies.length)finishWave(run)
  }
}
export function enemyStyle(e){return ENEMIES[e.type]}
export function readRecord(storage){
  try{
    const r=JSON.parse(storage.getItem(SAVE_KEY)||'{}')
    return {best:Math.max(0,Number(r.best)||0),wave:clamp(Number(r.wave)||0,0,WAVES),wins:Math.max(0,Number(r.wins)||0),daily:r.daily??{}}
  }catch{return {best:0,wave:0,wins:0,daily:{}}}
}
export function saveRecord(storage,run){
  const record=readRecord(storage)
  record.best=Math.max(record.best,run.score);record.wave=Math.max(record.wave,run.cleared)
  if(run.phase==='won')record.wins++
  if(run.mode==='daily')record.daily={seed:run.seed,best:Math.max(run.score,record.daily?.seed===run.seed?Number(record.daily.best)||0:0)}
  try{storage.setItem(SAVE_KEY,JSON.stringify(record))}catch{/* optional local persistence */}
  return record
}
