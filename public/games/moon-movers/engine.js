export const WIDTH=6, FLOOR=4, STEP=1/120, DURATION=10
export const ITEMS={
  couch:{ name:'Couch',w:3,h:1,mass:2.1 },
  fridge:{ name:'Fridge',w:1,h:2,mass:3.2 },
  plant:{ name:'Plant',w:1,h:1,mass:.65 },
}
export const KEYS=Object.keys(ITEMS)
export const ROUTES=[
  { name:'Porch Hop', note:'Gentle flight with a big bump before the porch.', bumps:[[1.8,1.02,.33,3.7],[4.3,.97,.38,4.5],[6.9,1.34,.40,5.1],[8.15,.91,.31,4.7]] },
  { name:'Crater Row', note:'Reversing craters shake loose off-center loads.', bumps:[[1.37,.92,.45,-6.1],[3.2,1.03,.49,6.4],[4.7,.8,.41,-6.6],[6.5,1.16,.55,7.1],[8.3,.86,.43,-7.1]] },
  { name:'Far Side Rush', note:'A rough express route. Center both straps and keep the load low.', bumps:[[1.25,.81,.52,7.3],[2.8,1.05,.59,-8],[4.2,.82,.57,8.3],[5.53,.86,.49,7.5],[6.98,.97,.51,-8.4],[8.25,.83,.52,8.8]] },
]
export function dimensions(id,turned=false) {
  const m=ITEMS[id]
  if(!Object.hasOwn(ITEMS,id))return null
  return turned?{w:m.h,h:m.w}:{w:m.w,h:m.h}
}
export function place(layout,id,column,turned=false) {
  const d=dimensions(id,turned)
  if(!d||!Number.isInteger(column)||column<0||column+d.w>WIDTH)return {error:'Not enough room to the right.'}
  const contact=layout.filter(b=>b.id!==id&&b.x<column+d.w&&b.x+b.w>column)
  // An item lowered from above stops on the highest object it overlaps.
  const top=Math.min(FLOOR,...contact.map(b=>b.y))
  if(top-d.h<0)return {error:'That stack is too tall. Try another column.'}
  return {item:{id,x:column,y:top-d.h,...d,turned:!!turned}}
}
export function getBump(route,time) {
  let depth=0, vertical=0, side=0, crest=0
  route.bumps.forEach(([start,length,dip,push],i)=>{
    const progress=(time-start)/length
    if(progress<0||progress>=1)return
    const f=progress*Math.PI*2
    depth+=dip*(.5-.5*Math.cos(f))
    vertical+=dip*2*Math.PI*Math.PI/(length*length)*Math.cos(f)
    side+=push*Math.sin(f)*1.15
    crest=i+1
  })
  return {depth,vertical,side,crest}
}
export function createDrive(layout,columns,routeIndex=0) {
  const cargo=layout.map(m=>({...m, mass:ITEMS[m.id].mass,vx:0,vy:0,lost:false,homeX:m.x,homeY:m.y,strap:null}))
  const straps=columns.filter(c=>Number.isInteger(c)&&c>=0&&c<WIDTH).map(col=>({col,x:col+.5,load:0,peak:0,wear:0,snapped:false,attached:[]}))
  for(const b of cargo){
    let best=null,grip=0
    for(const strap of straps){
      if(strap.x<=b.x+.08||strap.x>=b.x+b.w-.08)continue
      const value=1-Math.abs(strap.x-(b.x+b.w/2))/(b.w/2)*.77
      if(value>grip){best=strap;grip=value}
    }
    if(best){b.strap=best;b.grip=grip;best.attached.push(b)}
  }
  return {time:0,route:ROUTES[routeIndex]||ROUTES[0],cargo,straps,events:[],bump:{depth:0,side:0,vertical:0,crest:0}, done:false, delivered:0}
}
function resolvePair(a,b) {
  const ax=a.x+a.w/2,bx=b.x+b.w/2, ay=a.y+a.h/2,by=b.y+b.h/2
  const ox=(a.w+b.w)/2-Math.abs(ax-bx),oy=(a.h+b.h)/2-Math.abs(ay-by)
  if(ox<=0||oy<=0)return
  const axis=ox<oy?'x':'y', v=axis==='x'?'vx':'vy'
  const sign=(axis==='x'?bx-ax:by-ay)>=0?1:-1
  const dep=(axis==='x'?ox:oy)+.0002
  const wA=1/a.mass,wB=1/b.mass, weight=wA+wB
  a[axis]-=sign*dep*wA/weight; b[axis]+=sign*dep*wB/weight
  const speed=(b[v]-a[v])*sign
  if(speed<0){
    const impulse=-1.09*speed/weight
    a[v]-=sign*impulse*wA;b[v]+=sign*impulse*wB
  }
}
export function tick(d) {
  if(d.done)return d
  const dt=STEP
  d.time+=dt;d.bump=getBump(d.route,d.time)
  const live=d.cargo.filter(b=>!b.lost)
  for(const b of live){
    b.vx-=d.bump.side*dt
    b.vy+=(3.7-d.bump.vertical)*dt
  }
  for(const s of d.straps){
    if(s.snapped)continue
    const pulls=s.attached.filter(b=>!b.lost).map(b=>{
      // The strap is anchored to the bed; a badly centered strap has less leverage.
      const fx=-(b.x-b.homeX)*37*b.mass-b.vx*8*b.mass
      const fy=Math.min(4*b.mass,-(b.y-b.homeY)*32*b.mass-b.vy*7*b.mass)
      const raw=Math.hypot(fx,fy)/b.grip
      return {b,fx,fy,raw}
    })
    const total=pulls.reduce((sum,p)=>sum+p.raw,0),limit=65
    const stress=total/limit
    s.load+=(stress-s.load)*.19
    s.peak=Math.max(s.load,s.peak)
    if(s.load>=1)s.wear+=dt*(s.load-1)*2.75
    else s.wear=Math.max(0,s.wear-dt*.31)
    if(s.wear>=.73){
      s.snapped=true;d.events.push({kind:'snap',col:s.col,time:d.time});continue
    }
    const cap=total>limit?limit/total:1
    for(const p of pulls){p.b.vx+=p.fx*cap*dt/p.b.mass;p.b.vy+=p.fy*cap*dt/p.b.mass}
  }
  for(const b of live){
    b.prevY=b.y
    b.x+=b.vx*dt;b.y+=b.vy*dt
    b.vx*=.998;b.vy*=.998
  }
  for(let k=0;k<4;k++){
    for(let a=0;a<live.length;a++)for(let b=a+1;b<live.length;b++)resolvePair(live[a],live[b])
    for(const b of live){
      if(b.x+b.w/2<-.12||b.x+b.w/2>WIDTH+.12||b.prevY+b.h>FLOOR+.20)continue
      if(b.y+b.h>=FLOOR){
        b.y=FLOOR-b.h
        if(b.vy>0)b.vy*=b.vy>1.1?-.16:0
        b.vx*=k===0?.982:.999
      }
    }
  }
  for(const b of live){
    if(b.y+b.h>FLOOR+1.15||b.x+b.w<-1.1||b.x>WIDTH+1.1){
      b.lost=true
      d.events.push({kind:'lost',id:b.id,time:d.time})
    }
  }
  if(d.time>=DURATION||!d.cargo.some(b=>!b.lost)){
    d.done=true
    d.delivered=d.cargo.filter(b=>!b.lost&&b.x+b.w/2>-.12&&b.x+b.w/2<WIDTH+.12&&b.y+b.h<FLOOR+.25).length
  }
  return d
}
