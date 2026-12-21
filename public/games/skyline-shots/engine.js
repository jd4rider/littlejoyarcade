export const HOOP={x:0,y:3.05,z:4.55,r:.235}, BALL=.122, G=9.81, SAVE='lja:skyline-shots:v1'
export const SPOTS=[
 {name:'Free throw',x:0,z:0,value:2,yaw:0},
 {name:'Left wing',x:-1.65,z:-.5,value:3,yaw:.12},
 {name:'Right wing',x:1.65,z:-.75,value:3,yaw:-.12},
 {name:'Downtown',x:0,z:-1.8,value:3,yaw:0},
 {name:'Corner shot',x:2.6,z:-.3,value:3,yaw:-.18}
]
export const ANGLE=Math.PI*55/180, MIN_SPEED=4.2, MAX_SPEED=11.2
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export function startBall(spot){return {x:spot.x,y:1.7,z:spot.z,vx:0,vy:0,vz:0,t:0,scored:false,done:false,hitRim:false,hitBoard:false}}
export function gesture(dx,dy,w,h){
 // Pull down and away from the desired shot; physical velocity is determined
 // entirely by the gesture, never adjusted to a target or ideal power.
 return {aim:clamp(-dx/Math.max(1,w)*2.35,-.64,.64),power:clamp(dy/Math.max(1,h*.34),0,1)}
}
export function release(spot,aim,power){
 const b=startBall(spot),heading=spot.yaw+clamp(aim,-.64,.64),speed=MIN_SPEED+(MAX_SPEED-MIN_SPEED)*clamp(power,0,1)
 const horizontal=speed*Math.cos(ANGLE)
 b.vx=Math.sin(heading)*horizontal;b.vz=Math.cos(heading)*horizontal;b.vy=speed*Math.sin(ANGLE)
 return b
}
export function step(b,dt){
 if(b.done)return
 dt=clamp(dt,0,.05)
 const old={x:b.x,y:b.y,z:b.z}
 b.t+=dt;b.vy-=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
 // A basket requires an actual downward crossing through the rim opening.
 if(!b.scored&&old.y>=HOOP.y&&b.y<HOOP.y&&b.vy<0){
  const f=(old.y-HOOP.y)/(old.y-b.y), x=old.x+(b.x-old.x)*f,z=old.z+(b.z-old.z)*f
  if(Math.hypot(x-HOOP.x,z-HOOP.z)<=HOOP.r-BALL*.63){b.scored=true;b.scoreTime=b.t}
 }
 if(!b.scored&&!b.hitRim&&old.y>=HOOP.y&&b.y<HOOP.y){
  const dx=b.x-HOOP.x,dz=b.z-HOOP.z,d=Math.hypot(dx,dz)
  if(Math.abs(d-HOOP.r)<BALL+.022&&d>.001){
   b.hitRim=true;b.vy=Math.abs(b.vy)*.27+.5;b.vx+=dx/d*.8;b.vz+=dz/d*.8
  }
 }
 if(!b.hitBoard&&old.z<4.95&&b.z>=4.95&&b.y>2.91&&b.y<4.13&&Math.abs(b.x)<1.02){
  b.z=4.95;b.vz=-Math.abs(b.vz)*.62;b.vx*=.93;b.hitBoard=true
 }
 if(b.y<BALL){b.y=BALL;b.vy=Math.abs(b.vy)*.42;b.vx*=.77;b.vz*=.77;if(b.t>2.2&&b.vy<1.15)b.done=true}
 if(b.t>4.2||Math.abs(b.x)>7||b.z>9||b.z< -6)b.done=true
 return b
}
export function resolve(spot,aim,power){const b=release(spot,aim,power);for(let i=0;i<1000&&!b.done;i++)step(b,1/120);return b}
export function newGame(){return {shots:0,made:0,score:0,streak:0,bestStreak:0,spot:0,over:false}}
export function finish(g,made){
 if(g.over)return false
 const s=SPOTS[g.spot];g.shots++;if(made){g.made++;g.streak++;g.bestStreak=Math.max(g.streak,g.bestStreak);g.score+=s.value+(g.streak>=3?1:0)}else g.streak=0
 g.spot=Math.min(SPOTS.length-1,Math.floor(g.shots/3));g.over=g.shots>=15;return true
}
export function readBest(storage){try{return Math.max(0,Number(JSON.parse(storage.getItem(SAVE)||'{}').best)||0)}catch{return 0}}
export function saveBest(storage,score){const best=Math.max(readBest(storage),score);try{storage.setItem(SAVE,JSON.stringify({best}))}catch{}return best}
