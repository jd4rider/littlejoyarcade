export const X = [65,119,173,227,281,335]
export const Y = [107,156,205,254]
export const SIZE = { width:400, height:307 }
export const DECK_Y = Y[1]
export const WATER = 279
export const TIRE = 10
export const STEP = 1 / 120
export const PRICE = { road: 2, beam: 1 }
export const NODES = X.flatMap((x,col) => Y.map((y,row) => ({ id:col*4+row, x,y,col,row, fixed:(col===0||col===X.length-1)&&row>0 })))
const id = (col,row) => col * 4 + row
const member = (a,b,material) => ({ a,b,material })
const road = (col) => member(id(col,1),id(col+1,1),'road')
const beam = (c1,r1,c2,r2) => member(id(c1,r1),id(c2,r2),'beam')
export const DESIGNS = {
  starter: [
    ...[0,1,2,3,4].map(road),
    ...[0,1,2,3,4].map(c=>beam(c,2,c+1,2)),
    ...[1,2,3,4].map(c=>beam(c,1,c,2)),
    ...[0,1,2,3,4].map(c=>beam(c,1,c+1,2)),
  ],
  heavy: [
    ...[0,1,2,3,4].map(road),
    ...[0,1,2,3,4].map(c=>beam(c,3,c+1,3)),
    ...[1,2,3,4].map(c=>beam(c,1,c,2)),
    ...[1,2,3,4].map(c=>beam(c,2,c,3)),
    ...[0,1,2,3,4].map(c=>beam(c,1,c+1,3)),
    ...[1,2,3,4].map(c=>beam(c,2,c+1,2)),
    ...[1,2,3,4].map(c=>beam(c,3,c+1,2)),
  ],
}
export const STAGES = [
  { name:'The missing plank', cargo:'Garden cart', mass:1.34, pace:57, budget:25, initial:DESIGNS.starter.filter(m=>m.material!=='road'||m.a!==id(2,1)), hint:[road(2)], brief:'Close the middle gap with one road. The support beams are already in place.' },
  { name:'Market morning', cargo:'Delivery truck', mass:2.27, pace:55, budget:26, initial:[], hint:DESIGNS.starter, brief:'Make a continuous road. Add beams underneath to form triangles from bank to bank.' },
  { name:'The quarry load', cargo:'Stone hauler', mass:4.0, pace:49, budget:37, initial:[], hint:DESIGNS.heavy, brief:'The hauler is heavy. Brace a deeper truss down to the lowest bank anchors.' },
]

export function sameMember(m,a,b) {
  return (m.a===a&&m.b===b)||(m.a===b&&m.b===a)
}
export const cost = members => members.reduce((sum,m)=>sum+(PRICE[m.material]||0),0)
export function placement(members,a,b,material,budget) {
  const n=NODES[a], p=NODES[b]
  if(!n||!p||a===b||(material!=='road'&&material!=='beam'))return { error:'Pick two different joints.' }
  const existing=members.findIndex(m=>sameMember(m,a,b))
  if(existing>=0)return { existing }
  const dx=Math.abs(n.x-p.x), dy=Math.abs(n.y-p.y)
  if(n.fixed&&p.fixed&&n.col===p.col)return { error:'Both joints are on the same solid bank.' }
  if(material==='road'&&(dx!==54||dy>49))return { error:'Road joins neighboring columns, at most one row up or down.' }
  if(material==='beam'&&Math.hypot(dx,dy)>113)return { error:'That beam is too long. Try a nearer joint.' }
  if(cost(members)+PRICE[material]>budget)return { error:'Over budget. Remove a piece or use Undo.' }
  return { member:member(a,b,material) }
}

const PHYS = {
  road: { compliance:0.000007, strength:2430 }, beam: { compliance:0.000004, strength:3280 },
}
const GRAVITY=650
const ITERATIONS=23
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function createTrial(stage,members) {
  // The same geometry must solve identically whichever endpoint or piece was
  // tapped first. Iterative constraints use a stable, canonical sweep order.
  const ordered=members.map(({a,b,material})=>({a:Math.min(a,b),b:Math.max(a,b),material}))
    .sort((p,q)=>p.a-q.a||p.b-q.b)
  const used=new Set(ordered.flatMap(({a,b})=>[a,b]))
  const points=NODES.map(n=>({...n, ox:n.x,oy:n.y, weight:n.fixed||!used.has(n.id)?0:1/.24}))
  return {
    stage,points,time:0,breaks:0,result:null, reason:'', message:'Cart rolling…', lastContact:'bank',
    members:ordered.map(m=>({...m,length:Math.hypot(points[m.a].x-points[m.b].x,points[m.a].y-points[m.b].y),lambda:0,stress:0,peak:0,fatigue:0,broken:false})),
    cart:{ x:26,y:DECK_Y-TIRE, vx:0,vy:0, slope:0, ground:true },
  }
}

function locate(t,oldBottom,limit=16) {
  const {cart,points}=t
  const x=cart.x
  if(x<=X[0]||x>=X.at(-1)) return oldBottom<=DECK_Y+limit?{ y:DECK_Y,slope:0 }:null
  let best
  for (const m of t.members) {
    if(m.material!=='road'||m.broken)continue
    const a=points[m.a], b=points[m.b], dx=b.x-a.x
    if(Math.abs(dx)<14 || x<Math.min(a.x,b.x)-.4 || x>Math.max(a.x,b.x)+.4)continue
    const mix=clamp((x-a.x)/dx,0,1)
    const y=a.y+(b.y-a.y)*mix, slope=(b.y-a.y)/dx
    // Only collide from above. Falling below a far ledge cannot teleport the axle onto it.
    // A small upward step is permitted so the tire can roll over joined decks.
    if(oldBottom>y+limit||Math.abs(slope)>1.12)continue
    if(!best||y<best.y)best={y,slope,a,b,mix}
  }
  return best
}

export function tick(t) {
  if(t.result)return t.result
  const dt=STEP, dt2=dt*dt
  t.time+=dt
  const cart=t.cart, oldBottom=cart.y+TIRE, oldY=cart.y
  const traction=cart.ground?6.0:1.6
  const pace=cart.ground?t.stage.pace*Math.max(.52,1-Math.max(-cart.slope,0)*.6):Math.max(20,cart.vx*.994)
  cart.vx+=(pace-cart.vx)*Math.min(1,traction*dt)
  cart.x+=cart.vx*dt
  cart.vy+=GRAVITY*dt
  cart.y+=cart.vy*dt
  cart.ground=false
  for(const p of t.points) {
    if(!p.weight)continue
    const dx=clamp((p.x-p.ox)*.987,-5,5),dy=clamp((p.y-p.oy)*.987,-5,5)
    p.ox=p.x;p.oy=p.y
    p.x+=dx;p.y+=dy+GRAVITY*dt2
  }
  for(const m of t.members)m.lambda=0
  for(let iter=0;iter<ITERATIONS;iter++) {
    for(const m of t.members) {
      if(m.broken)continue
      const a=t.points[m.a], b=t.points[m.b]
      if(!a.weight&&!b.weight)continue
      const dx=b.x-a.x, dy=b.y-a.y, gap=Math.hypot(dx,dy)
      const compliance=PHYS[m.material].compliance/dt2
      if(gap<.001)continue
      const change=(-(gap-m.length)-compliance*m.lambda)/(a.weight+b.weight+compliance)
      m.lambda+=change
      const sx=dx/gap*change,sy=dy/gap*change
      a.x-=sx*a.weight;a.y-=sy*a.weight;b.x+=sx*b.weight;b.y+=sy*b.weight
    }
    const roadbed=locate(t,oldBottom)
    if(roadbed&&cart.y+TIRE>=roadbed.y) {
      const wa=roadbed.a?.weight||0,wb=roadbed.b?.weight||0
      const rb=roadbed.mix||0,ra=1-rb,wc=1/t.stage.mass
      const push=(cart.y+TIRE-roadbed.y)/(wc+wa*ra*ra+wb*rb*rb)
      cart.y-=push*wc
      if(wa)roadbed.a.y+=push*wa*ra
      if(wb)roadbed.b.y+=push*wb*rb
      cart.ground=true; cart.slope=roadbed.slope
      t.lastContact=roadbed.a?'road':'bank'
    }
  }
  cart.vy=cart.ground?clamp((cart.y-oldY)/dt,-110,120):clamp(cart.vy,-160,410)
  for(const m of t.members) {
    if(m.broken)continue
    const material=PHYS[m.material]
    const force=Math.abs(m.lambda)/dt2
    const stress=force/material.strength
    m.stress+=(stress-m.stress)*.16
    m.peak=Math.max(m.peak,m.stress)
    if(m.stress>1) m.fatigue+=dt*Math.min(7,(m.stress-1)*3.8)
    else m.fatigue=Math.max(0,m.fatigue-dt*.22)
    if(m.fatigue>=.84) { m.broken=true;t.breaks++;t.message='A '+m.material+' gave way!' }
  }
  if(cart.x>371&&cart.ground&&cart.y<DECK_Y+6) {
    t.result='pass'; t.reason='Delivered to the other bank.'
  } else if(cart.y+TIRE>WATER+3||t.time>17) {
    t.result='fail'
    t.reason=t.breaks?'The bridge broke under load. Brace it and try again.':'The cart lost the road. Connect the banks with a continuous deck.'
  }
  return t.result
}
