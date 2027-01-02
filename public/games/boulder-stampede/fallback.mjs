// Accessible non-WebGL fallback using the same deterministic physics.
import {stats,TYPES,ROCK_TIERS,SLING_TIERS,tierIndex} from './engine.mjs?v=3';
export function makeFallback(canvas,c,s){
 const ctx=canvas.getContext('2d');const hex=n=>'#'+n.toString(16).padStart(6,'0');let hidden=new Set(),x=0,d=-.9,r=stats(s).radius,roll=false,p=0,dead=false,raf;
 function loop(){if(dead)return;
  let w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(1.8,devicePixelRatio||1);
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)}
  ctx.setTransform(scale,0,0,scale,0,0);let sky=ctx.createLinearGradient(0,0,0,h*.5);sky.addColorStop(0,hex(c.theme.sky));sky.addColorStop(1,hex(c.theme.fog));ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);ctx.fillStyle=hex(c.theme.dark);ctx.beginPath();ctx.moveTo(0,h*.30);for(let i=0;i<=20;i++)ctx.lineTo(w*i/20,h*(.27+Math.sin(i*.8)*.06));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();ctx.fillStyle=hex(c.theme.path);ctx.beginPath();ctx.moveTo(w*.42,h*.24);ctx.lineTo(w*.58,h*.24);ctx.lineTo(w*.97,h);ctx.lineTo(w*.03,h);ctx.fill();
  function project(px,pd){let f=Math.max(.10,Math.min(1.4,1-(pd-d)/90));return [w*.5+(px-x)*w*.052*f,h*.65-(pd-d)*h*.012*f,f]}
  for(const a of c.props){if(hidden.has(a.id)||a.d<d-8||a.d>d+85)continue;let [sx,sy,f]=project(a.x,a.d),sz=w*.07*TYPES[a.type].radius*f;ctx.fillStyle=a.type==='tower'?'#91998d':'#ad7e4e';ctx.fillRect(sx-sz/2,sy-sz,sz,sz);ctx.strokeStyle='#705c44';ctx.strokeRect(sx-sz/2,sy-sz,sz,sz)}
  if(!roll){let yy=h*.75,l=w*.20,rr=w*.80;ctx.strokeStyle=tierIndex(s.power)<3?'#8b5839':'#58636e';ctx.lineWidth=Math.max(6,w*.038);ctx.lineCap='round';for(const px of [l,rr]){ctx.beginPath();ctx.moveTo(px,yy);ctx.lineTo(px,yy-h*.18);ctx.stroke()}ctx.strokeStyle=SLING_TIERS[tierIndex(s.power)].color;ctx.lineWidth=Math.max(3,w*(tierIndex(s.power)>2?.024:.014));ctx.beginPath();ctx.moveTo(l,yy-h*.15);ctx.quadraticCurveTo(w*.5,yy+p*h*.14,rr,yy-h*.15);ctx.stroke()}
  let rx=Math.min(w*.22,r*w*.074),cy=h*.65;let g=ctx.createRadialGradient(w*.48,cy-rx*.28,1,w*.5,cy,rx);g.addColorStop(0,'#eff3de');g.addColorStop(.65,ROCK_TIERS[tierIndex(s.size)].color);g.addColorStop(1,tierIndex(s.size)===3?'#2b292a':'#5a6056');ctx.fillStyle='#233f3277';ctx.beginPath();ctx.ellipse(w*.5,cy+rx*.85,rx*1.15,rx*.30,0,0,6.283);ctx.fill();ctx.fillStyle=g;ctx.beginPath();ctx.arc(w*.5,cy,rx,0,6.283);ctx.fill();
  if(c.length-d<72){const [px,py,f]=project(0,c.length);ctx.fillStyle='#fff';ctx.fillRect(px-35*f,py-42*f,3*f,42*f);ctx.fillStyle='#e96645';ctx.fillRect(px-34*f,py-42*f,24*f,14*f)}
  raf=requestAnimationFrame(loop)
 }
 function preview(power=0,angle=0,state=s){s=state;roll=false;p=power;x=-angle*5.7;d=-.9-power*3;r=stats(s).radius}
 function reset(state){hidden.clear();preview(0,0,state)}
 loop();return {preview,reset,rolling(run){x=run.x;d=run.d;r=run.radius;roll=true},smash(prop){hidden.add(prop.id)},payout(){},bump(){},dispose(){dead=true;cancelAnimationFrame(raf)}};
}
