// Local, dependency-free orthographic 3D renderer for the cozy room dioramas.
// Positions, heights and faces are world-space coordinates. The canvas is
// only the raster target; visible polygon faces are projected and depth sorted.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const color=(hex,f)=>{if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;let n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>clamp(Math.round(v*f),0,255).toString(16).padStart(2,'0')).join('')};
export function camera({w=400,h=440,yaw=18,pitch=32,scale=33,cx=w/2,cy=h*.57}={}){const a=yaw*Math.PI/180,b=pitch*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);return{w,h,scale,cx,cy,right:[ca,0,-sa],up:[-sa*sb,cb,-ca*sb],eye:[sa*cb,sb,ca*cb]}}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function projectPoint(point,cam){return{x:cam.cx+dot(point,cam.right)*cam.scale,y:cam.cy-dot(point,cam.up)*cam.scale,d:dot(point,cam.eye)}}
const avg=p=>p.reduce((n,v)=>n+v.d,0)/p.length;
function normal(p){const a=p[1].map((v,i)=>v-p[0][i]),b=p[2].map((v,i)=>v-p[0][i]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...n)||1;return n.map(v=>v/l)}
export function cuboidFaces(x,y,z,w,h,d){const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z+d],e=[x,y,z+d],f=[x,y+h,z],g=[x+w,y+h,z],i=[x+w,y+h,z+d],j=[x,y+h,z+d];return [[a,b,c,e],[f,j,i,g],[a,f,g,b],[e,c,i,j],[a,e,j,f],[b,g,i,c]]}
export class Stage{
 constructor(ctx,cam){this.c=ctx;this.cam=cam;this.queue=[]}
 p(v){return projectPoint(v,this.cam)}
 add(depth,draw){this.queue.push({depth,draw})}
 face(points,fill,{stroke=null,width=.6,cull=false,shade=true,bias=0}={}){let n=normal(points);if(cull&&dot(n,this.cam.eye)<=.001)return;let projected=points.map(v=>this.p(v));let f=shade?clamp(.79+.21*n[1]+.18*n[2]-.05*n[0],.62,1.12):1;const light=color(fill,f),dark=color(fill,f*.92);
  this.add(avg(projected)+bias,()=>{const c=this.c;c.beginPath();c.moveTo(projected[0].x,projected[0].y);for(let p of projected.slice(1))c.lineTo(p.x,p.y);c.closePath();if(fill){if(light!==dark&&shade&&/^#[0-9a-f]{6}$/i.test(fill)){let ys=projected.map(p=>p.y),lo=Math.min(...ys),hi=Math.max(...ys);if(hi>lo+.01){let g=c.createLinearGradient(0,lo,0,hi);g.addColorStop(0,light);g.addColorStop(1,dark);c.fillStyle=g}else c.fillStyle=light}else c.fillStyle=light;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}})
 }
 box(x,y,z,w,h,d,fill,outline='#675a4933'){for(const p of cuboidFaces(x,y,z,w,h,d))this.face(p,fill,{stroke:outline,cull:true})}
 plane(points,fill,stroke=null){this.face(points,fill,{stroke,shade:false,bias:.002})}
 line(a,b,col,width=1,bias=.005){const p=this.p(a),q=this.p(b);this.add((p.d+q.d)/2+bias,()=>{const c=this.c;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.stroke()})}
 cylinder(x,y,z,r,h,fill,segments=16){let bottom=[],top=[];for(let i=0;i<segments;i++){let a=i*Math.PI*2/segments;bottom.push([x+Math.cos(a)*r,y,z+Math.sin(a)*r]);top.push([x+Math.cos(a)*r,y+h,z+Math.sin(a)*r])}for(let i=0;i<segments;i++){let j=(i+1)%segments;this.face([bottom[i],top[i],top[j],bottom[j]],fill,{cull:true,stroke:'#675a4920'})}this.face([...top].reverse(),fill,{stroke:'#675a4950'})}
 ball(x,y,z,r,fill,{bias=0,eye=false}={}){let p=this.p([x,y,z]),R=r*this.cam.scale;this.add(p.d+bias,()=>{let c=this.c,g=c.createRadialGradient(p.x-R*.31,p.y-R*.41,R*.11,p.x,p.y,R);g.addColorStop(0,color(fill,1.14));g.addColorStop(.6,fill);g.addColorStop(1,color(fill,.67));c.beginPath();c.arc(p.x,p.y,R,0,Math.PI*2);c.fillStyle=g;c.fill();if(eye){c.fillStyle='#574c43';for(let dx of [-.27,.27]){c.beginPath();c.arc(p.x+R*dx,p.y+R*.01,R*.092,0,Math.PI*2);c.fill()}c.strokeStyle='#9a5f54';c.lineWidth=Math.max(1,R*.065);c.beginPath();c.arc(p.x,p.y+R*.19,R*.22,.12,Math.PI-.12);c.stroke()}})}
 shadow(x,z,rx,rz,alpha=.18){const p=this.p([x,.007,z]),px=rx*this.cam.scale,py=rz*this.cam.scale*Math.abs(this.cam.up[2]);this.add(p.d-.03,()=>{const c=this.c;c.fillStyle='rgba(28,37,37,'+alpha+')';c.beginPath();c.ellipse(p.x,p.y,px,Math.max(2,py),.02,0,Math.PI*2);c.fill()})}
 flush(){this.queue.sort((a,b)=>a.depth-b.depth);for(let f of this.queue)f.draw();this.queue.length=0}
}
export function fitCanvas(canvas,ctx,W,H){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;let dpr=Math.min(2,window.devicePixelRatio||1),pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}ctx.setTransform(pw/W,0,0,ph/H,0,0);ctx.clearRect(0,0,W,H);return true}
export function vignette(c,w,h,center='#ffffff00',edge='#203a463d'){let g=c.createRadialGradient(w*.46,h*.42,Math.min(w,h)*.25,w*.5,h*.5,Math.max(w,h)*.72);g.addColorStop(0,center);g.addColorStop(1,edge);c.fillStyle=g;c.fillRect(0,0,w,h)}
export function smooth(v){v=clamp(v,0,1);return v*v*(3-2*v)}
