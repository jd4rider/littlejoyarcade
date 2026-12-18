export const W=360,H=360,C=180,ORBIT=63,RANGE=163,SHOT_SPEED=420,STEP=1/120
export const WAVES=[
  {name:'Near orbit', quota:3,speed:.82,time:34,rocks:5,junk:2},
  {name:'Broken ring',quota:4,speed:1.04,time:37,rocks:7,junk:3},
  {name:'Comet wake',quota:5,speed:1.27,time:42,rocks:8,junk:4},
]
const TAU=Math.PI*2
const wrap=n=>((n%TAU)+TAU)%TAU
function generator(seed) {
  let s=2166136261
  for(const ch of String(seed))s=Math.imul(s^ch.charCodeAt(0),16777619)
  return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}
}
function targets(w,random,ship){
  const data=[]
  for(let i=0;i<w.rocks+w.junk;i++){
    const danger=i>=w.rocks
    const k=danger?i-w.rocks:i
    const angle=danger?ship+1.26+TAU*(k+.3)/w.junk:ship+TAU*k/w.rocks+.26
    data.push({
      id:i,angle:wrap(angle+(random()-.5)*.23),
      drift:(random()*.18+.047)*(i%3===0?1:-1),
      radius:danger?99+random()*40:104+random()*43,
      mark:random()*TAU,variant:i%3,danger,
    })
  }
  return data
}
export function createMission(seed,practice=false) {
  const random=generator(seed)
  const mission={seed,practice,random,wave:0,time:0,left:WAVES[0].time,delay:0,angle:-Math.PI/2,
    score:0,chain:0,bestChain:0,hull:3,caught:0,jam:0,cooldown:0,bolt:null,pulse:null,result:null,
    items:[],event:null,eventSerial:0}
  mission.items=targets(WAVES[0],random,mission.angle)
  return mission
}
function signal(m,kind,details={}){
  m.event={kind,...details};m.eventSerial++
}
export function ready(m){
  return !m.result&&m.delay<=0&&m.jam<=0&&m.cooldown<=0&&!m.bolt
}
export function fire(m){
  if(!ready(m))return false
  m.bolt={angle:m.angle,tip:ORBIT}
  return true
}
export function position(obj,age){
  return { angle:obj.angle+obj.drift*age, radius:obj.radius+Math.sin(obj.mark+age*2.2)*3.3 }
}
function hit(items,angle,from,to,time){
  let nearest=null
  for(const obj of items){
    const q=position(obj,time), delta=q.angle-angle
    const x=Math.cos(delta)*q.radius,y=Math.sin(delta)*q.radius
    if(x<from-5||x>to+8||Math.abs(y)>(obj.danger?13.1:14.8))continue
    if(!nearest||x<nearest.distance)nearest={obj,distance:x}
  }
  return nearest
}
export function forecast(m) {
  if(!ready(m))return null
  const dt=STEP
  for(let d=ORBIT,j=1;d<RANGE;j++,d+=SHOT_SPEED*dt){
    const caught=hit(m.items,m.angle,d,d+SHOT_SPEED*dt,m.time+j*dt)
    if(caught)return caught.obj
  }
  return null
}
function wave(m){
  m.wave++;m.left=WAVES[m.wave].time;m.caught=0
  m.items=targets(WAVES[m.wave],m.random,m.angle)
  m.delay=1.05
  signal(m,'wave',{wave:m.wave})
}
export function tick(m){
  if(m.result)return
  const dt=STEP
  m.time+=dt
  if(m.pulse){m.pulse.left-=dt;if(m.pulse.left<=0)m.pulse=null}
  if(m.delay>0){m.delay-=dt;return}
  m.angle=wrap(m.angle+WAVES[m.wave].speed*dt)
  m.jam=Math.max(0,m.jam-dt);m.cooldown=Math.max(0,m.cooldown-dt)
  if(!m.practice){
    m.left-=dt
    if(m.left<=0){m.left=0;m.result='timeout';signal(m,'timeout');return}
  }
  const active=m.bolt
  if(!active)return
  const end=active.tip+SHOT_SPEED*dt
  const collision=hit(m.items,active.angle,active.tip,end,m.time)
  if(collision){
    const {obj,distance}=collision
    m.items=m.items.filter(x=>x!==obj)
    m.bolt=null
    m.pulse={angle:active.angle,tip:distance,left:.28,kind:obj.danger?'junk':'caught'}
    if(obj.danger){
      m.chain=0;m.jam=1.12
      if(!m.practice)m.hull--
      if(m.hull<=0){m.result='hull';signal(m,'hull');return}
      signal(m,'junk')
    }else{
      m.chain++;m.bestChain=Math.max(m.bestChain,m.chain)
      const gain=10+(Math.min(m.chain,5)-1)*5
      m.score+=gain;m.cooldown=.23;m.caught++
      signal(m,'caught',{gain,chain:m.chain})
      if(!m.practice&&m.caught>=WAVES[m.wave].quota){
        m.score+=Math.ceil(m.left)
        if(m.wave===WAVES.length-1){m.result='clear';signal(m,'clear')}
        else wave(m)
      }else if(m.practice&&m.items.filter(x=>!x.danger).length<2){
        m.items=targets(WAVES[0],m.random,m.angle)
      }
    }
  }else if(end>=RANGE){
    m.chain=0;m.bolt=null;m.cooldown=.3
    m.pulse={angle:active.angle,tip:RANGE,left:.15,kind:'miss'}
    signal(m,'miss')
  }else active.tip=end
}
