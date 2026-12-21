// A dependency-free perspective renderer: each court, basket, ball and line is
// defined in world coordinates and transformed through a real 3D camera.
import {HOOP,BALL} from './engine.js?v=1.1.0'
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)}
const p=(x,y,z)=>[x,y,z], C=HOOP
export function createRenderer(canvas){
 const ctx=canvas.getContext('2d');let w=0,h=0,cam,right,up,forward,focal,queue=[]
 function size(){const d=Math.min(2,devicePixelRatio||1),cw=canvas.clientWidth,ch=canvas.clientHeight;if(cw!==w||ch!==h){w=cw;h=ch;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}}
 function view(a){const rel=sub(a,cam);return [dot(rel,right),dot(rel,up),dot(rel,forward)]}
 const projectView=q=>[w/2+q[0]*focal/q[2],h*.49-q[1]*focal/q[2],q[2]];function project(a){const q=view(a);return q[2]<.15?null:projectView(q)}
 function clipPoly(points){const src=points.map(view),out=[];for(let i=0;i<src.length;i++){const a=src[i],b=src[(i+1)%src.length],ok=a[2]>=.15,next=b[2]>=.15;if(ok)out.push(a);if(ok!==next){const t=(.15-a[2])/(b[2]-a[2]);out.push(a.map((v,j)=>v+(b[j]-v)*t))}}return out.map(projectView)}
 function poly(points,color,stroke,width=1,layer=false){const pts=clipPoly(points);if(pts.length<3)return;const draw=()=>{ctx.beginPath();pts.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.closePath();if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}};if(layer)draw();else queue.push({z:pts.reduce((s,x)=>s+x[2],0)/pts.length,draw})}
 function line(points,color,width=1,layer=false){const pts=points.map(project);if(pts.some(a=>!a))return;const draw=()=>{ctx.beginPath();pts.forEach((a,i)=>i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()};if(layer)draw();else queue.push({z:pts.reduce((s,x)=>s+x[2],0)/pts.length,draw})}
 const ring=(x,y,z,rx,rz,n=36)=>Array.from({length:n+1},(_,i)=>[x+Math.cos(i/n*Math.PI*2)*rx,y,z+Math.sin(i/n*Math.PI*2)*rz])
 function box(x,y,z,dx,dy,dz,color){const a=x-dx/2,b=x+dx/2,c=y-dy/2,d=y+dy/2,e=z-dz/2,f=z+dz/2;const faces=[[[a,c,e],[b,c,e],[b,d,e],[a,d,e]],[[a,d,e],[b,d,e],[b,d,f],[a,d,f]],[[a,c,e],[a,d,e],[a,d,f],[a,c,f]],[[b,c,e],[b,d,e],[b,d,f],[b,c,f]],[[a,c,f],[b,c,f],[b,d,f],[a,d,f]]];faces.forEach((pts,i)=>poly(pts,color,i===0?'#a2bec2':null,1))}
 function ball(b,drag){
  const q=project([b.x,b.y,b.z]);if(!q)return
  const r=BALL*focal/q[2],cx=q[0]+(drag?.dx||0)*.72,cy=q[1]+(drag?.dy||0)*.72
  queue.push({z:q[2],draw:()=>{
   ctx.fillStyle='#13223b40';ctx.beginPath();ctx.arc(cx+2,cy+3,r*1.02,0,Math.PI*2);ctx.fill()
   const g=ctx.createRadialGradient(cx-r*.42,cy-r*.47,r*.06,cx,cy,r);g.addColorStop(0,'#ffcb75');g.addColorStop(.25,'#faab4d');g.addColorStop(.62,'#db7128');g.addColorStop(.88,'#a84117');g.addColorStop(1,'#6b2815')
   ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill()
   ctx.save();ctx.clip()
   for(let i=0;i<250;i++){
    const fx=((i*73)%251)/250*2-1,fy=((i*113+19)%251)/250*2-1
    if(fx*fx+fy*fy>.93)continue
    ctx.fillStyle=i%2?'#ffdf8b40':'#71301846';ctx.beginPath();ctx.arc(cx+fx*r,cy+fy*r,Math.max(.28,r*.013),0,Math.PI*2);ctx.fill()
   }
   const spin=(b.t||0)*2+.35;ctx.strokeStyle='#4b271a';ctx.lineWidth=Math.max(1.2,r*.075)
   for(const [a,c] of [[.98,.36],[.38,.98]]){ctx.beginPath();ctx.ellipse(cx,cy,r*a,r*c,spin,0,Math.PI*2);ctx.stroke()}
   ctx.beginPath();ctx.moveTo(cx-r*.86,cy-r*.49);ctx.bezierCurveTo(cx-r*.32,cy-r*.11,cx+r*.21,cy+r*.33,cx+r*.85,cy+r*.51);ctx.stroke()
   ctx.restore();ctx.strokeStyle='#703b22';ctx.lineWidth=Math.max(.6,r*.03);ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke()
  }})
 }
 function draw(b,spot,trail=[],drag=null){
  size();if(!w||!h)return
  cam=[spot.x,1.84,spot.z-1.17];forward=norm([Math.sin(spot.yaw),.018,Math.cos(spot.yaw)]);right=norm(cross([0,1,0],forward));up=cross(forward,right);focal=Math.min(w*1.07,h*1.06)
  const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#333755');sky.addColorStop(.48,'#d58a81');sky.addColorStop(.78,'#f5b387');sky.addColorStop(1,'#72728d');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#ffd893';ctx.beginPath();ctx.arc(w*.78,h*.29,Math.min(w,h)*.09,0,Math.PI*2);ctx.fill()
  for(let i=0;i<15;i++){const x=i*w/14-w*.02,bh=h*(.07+((i*17)%7)*.017),bw=w/15+2,y=h*.49-bh;ctx.fillStyle=i%2?'#4d4c69':'#555573';ctx.fillRect(x,y,bw,bh);ctx.fillStyle='#f8c98b55';for(let row=0;row<4;row++)for(let c=0;c<2;c++)ctx.fillRect(x+4+c*bw*.44,y+6+row*bh*.22,2.5,3)}
  queue=[]
  const near=cam[2]+.35,zfar=6.6
  poly([p(-6,0,near),p(6,0,near),p(6,0,zfar),p(-6,0,zfar)],'#465e7c',null,1,true)
  for(let z=Math.ceil(near);z<zfar;z++)poly([p(-6,0,z),p(6,0,z),p(6,0,Math.min(z+.45,zfar)),p(-6,0,Math.min(z+.45,zfar))],'#617691',null,1,true)
  const f=(pts,c='#f1d9aa',width=1.5)=>line(pts,c,width,true)
  f([p(-3,.01,near),p(-3,.01,6),p(3,.01,6),p(3,.01,near)])
  f([p(-1.5,.01,2),p(-1.5,.01,5.9),p(1.5,.01,5.9),p(1.5,.01,2),p(-1.5,.01,2)])
  f(ring(0,.01,2,1.5,1.5), '#f1d9aa',1)
  f(ring(spot.x,.012,Math.max(spot.z,near+.25),.28,.28),'#ffd58d',3)
  // Painted shadow and net, backboard, post: all world-space geometry.
  const shadow=ring(b.x,.015,b.z,BALL*1.5,BALL*.9);poly(shadow,'#17223966',null,1,true)
  box(0,1.77,5.76,.16,3.55,.18,'#28374d');box(0,3.53,5.43,.14,.14,.62,'#313a55')
  poly([p(-.95,2.95,5.06),p(.95,2.95,5.06),p(.95,4.03,5.06),p(-.95,4.03,5.06)],'#cce4e7','#475878',2)
  line([p(-.34,3.05,5.045),p(-.34,3.62,5.045),p(.34,3.62,5.045),p(.34,3.05,5.045),p(-.34,3.05,5.045)],'#f4faf9',2)
  // Net visibly stretches and sways after the ball actually crosses the rim.
  const age=b.scored?Math.max(0,b.t-(b.scoreTime||0)):99
  const pulse=age<1.2?Math.sin(age*18)*Math.exp(-age*3.7):0
  const stretch=age<.85?Math.sin(Math.min(1,age/.51)*Math.PI)*.19:0,lower=.13+Math.abs(pulse)*.035
  const bottom=(a)=>p(C.x+Math.cos(a)*lower+pulse*.065,C.y-.40-stretch,C.z+Math.sin(a)*lower-pulse*.04)
  for(let i=0;i<20;i++){const a=i/20*2*Math.PI,c=(i+.6)/20*2*Math.PI;const top=p(C.x+Math.cos(a)*C.r,C.y,C.z+Math.sin(a)*C.r);line([top,bottom(c)],'#fff7e8',1.5);line([top,bottom(a-.188)],'#eed8cd',1.2)}
  const rim=ring(C.x,C.y,C.z,C.r,C.r,44);for(let i=0;i<44;i++){line([rim[i],rim[i+1]],'#8a3218',5.3);line([rim[i],rim[i+1]],'#ff9251',3.2)}
  if(age<.4){const rimPulse=ring(C.x,C.y+.015,C.z,C.r+.035,C.r+.035,30);line(rimPulse,'#ffed9f',2.2)}
  for(const t of trail){const q=project([t.x,t.y,t.z]);if(q){queue.push({z:q[2],draw:()=>{ctx.fillStyle='#fff0adbb';ctx.beginPath();ctx.arc(q[0],q[1],2.4,0,Math.PI*2);ctx.fill()}})}}
  if(drag){const q=project([b.x,b.y,b.z]);if(q){ctx.strokeStyle='#fff0c2cc';ctx.lineWidth=2;ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(q[0],q[1]);ctx.lineTo(q[0]+drag.dx*.72,q[1]+drag.dy*.72);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle='#ffffff88';ctx.beginPath();ctx.arc(q[0],q[1],BALL*focal/q[2],0,Math.PI*2);ctx.stroke()}}
  ball(b,drag);queue.sort((a,b)=>b.z-a.z);for(const item of queue)item.draw()
 }
 return {draw,ballScreen(b){if(!cam)return null;const q=project([b.x,b.y,b.z]);return q?{x:q[0],y:q[1],r:BALL*focal/q[2]}:null}}
}
