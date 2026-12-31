// Original dimensional glassware and sand rendering. The model remains 2D:
// these elliptical cross-sections, internal reflections and bevels are visual.
import {CAP,COLORS,MARKS,fullColor} from './model.mjs?v=1';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
function mix(hex,to,t){const a=hex.match(/\w\w/g).map(x=>parseInt(x,16)),b=to.match(/\w\w/g).map(x=>parseInt(x,16));return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'}
export function pourPose(source,destination,p,W,H,jar=false){
 const lift=ease(p/.23)*ease((1-p)/.23),sx=source.x+source.w/2,sy=source.y+source.h/2,tx=destination.x+destination.w/2,delta=tx-sx;
 // A same-column pour picks the side with the most room. At full tilt the
 // bottle becomes wider than its original slot; constrain its rotated bounds.
 const side=Math.abs(delta)<source.w*.45?(tx<W*.5?-1:1):(delta>=0?1:-1),fullAngle=side*1.72,angle=fullAngle*lift,localY=-source.h*.48;
 const fullHalfH=Math.abs(Math.sin(fullAngle))*source.w*.5+Math.abs(Math.cos(fullAngle))*source.h*.5,fullOy=Math.cos(fullAngle)*localY;
 const lip=Math.min(5,destination.h*.08),wantedY=fullHalfH+Math.max(0,fullOy)+15;
 // A top-row receiver slides down just enough to fit the complete tilted
 // source above it, especially in very compact/mobile iframe layouts.
 const receiveY=jar?0:Math.min(H*.31,Math.max(0,wantedY-destination.y-lip))*lift;
 const ty=destination.y+receiveY+lip,ox=-Math.sin(angle)*localY,oy=Math.cos(angle)*localY;
 const halfW=Math.abs(Math.cos(angle))*source.w*.5+Math.abs(Math.sin(angle))*source.h*.5,halfH=Math.abs(Math.sin(angle))*source.w*.5+Math.abs(Math.cos(angle))*source.h*.5;
 const desiredX=tx-side*4-ox,desiredY=Math.max(4,ty-13)-oy;
 const cx=clamp(sx+(desiredX-sx)*lift,halfW+1,W-halfW-1),cy=clamp(sy+(desiredY-sy)*lift,halfH+2,H-halfH-2);
 return {angle,dx:cx-sx,dy:cy-sy,mouthX:cx+ox,mouthY:cy+oy,tx,ty,receiveY,flow:ease((p-.24)/.52),lift};
}
export function createSandArt(ctx){
 let cached=null,cw=0,ch=0,csig='';
 const grad=(x,y,x2,y2,stops)=>{const g=ctx.createLinearGradient(x,y,x2,y2);for(const [p,c] of stops)g.addColorStop(p,c);return g}
 const rad=(x,y,r,x2,y2,r2,stops)=>{const g=ctx.createRadialGradient(x,y,r,x2,y2,r2);for(const [p,c] of stops)g.addColorStop(p,c);return g}
 function ellipse(x,y,rx,ry,fill,stroke=null,w=1){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
 function round(x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,Math.max(1,w),Math.max(1,h),Math.max(0,Math.min(r,w/2,h/2)))}
 function line(pts,color,w=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineWidth=w;ctx.stroke()}
 function vesselPath(x,y,w,h,jar=false){const neck=w*(jar?.76:.38),nx=x+(w-neck)/2,top=y+h*(jar?.10:.15),shoulder=y+h*(jar?.25:.30),base=y+h*.93;ctx.beginPath();ctx.moveTo(nx,y+2);ctx.quadraticCurveTo(x+w/2,y-2,nx+neck,y+2);ctx.lineTo(nx+neck,top);ctx.bezierCurveTo(x+w*.89,top+h*.02,x+w,shoulder,x+w,shoulder+h*.04);ctx.lineTo(x+w,base);ctx.quadraticCurveTo(x+w, y+h*.99,x+w*.79,y+h);ctx.quadraticCurveTo(x+w/2,y+h*1.045,x+w*.21,y+h);ctx.quadraticCurveTo(x,y+h*.99,x,base);ctx.lineTo(x,shoulder+h*.04);ctx.bezierCurveTo(x,shoulder,x+w*.11,top+h*.02,nx,top);ctx.closePath()}
 function backdrop(W,H,boxes,jar){
  const dpr=Math.min(2,devicePixelRatio||1),sig=boxes.map(b=>[b.x,b.y,b.w,b.h].join(',')).join(';');
  // Cache the textured studio background at resize/level changes; the
  // interactive sand itself is still drawn every animation frame.
  if(!cached||cw!==W||ch!==H||csig!==sig){cw=W;ch=H;csig=sig;const c=document.createElement('canvas');c.width=Math.max(1,Math.round(W*dpr));c.height=Math.max(1,Math.round(H*dpr));const g=c.getContext('2d');g.scale(dpr,dpr);let r=g.createRadialGradient(W*.46,H*.40,2,W*.5,H*.5,Math.max(W,H)*.75);r.addColorStop(0,'#335c75');r.addColorStop(.48,'#1b354b');r.addColorStop(1,'#0d2034');g.fillStyle=r;g.fillRect(0,0,W,H);
   // A quiet art-glass studio, with illuminated recessed shelves and a
   // perspective plinth underneath the centerpiece.
   let rows=[boxes.filter(b=>b.y<jar.y),boxes.filter(b=>b.y>jar.y)];
   function shelf(x,y,w){const h=Math.max(4,Math.min(9,H*.025));g.beginPath();g.moveTo(x-4,y);g.lineTo(x+w+4,y);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();let v=g.createLinearGradient(0,y,0,y+h);v.addColorStop(0,'#c7d7d14c');v.addColorStop(.18,'#e4c7a252');v.addColorStop(.26,'#806b58');v.addColorStop(1,'#322d39');g.fillStyle=v;g.fill();g.strokeStyle='#f0d6ad5c';g.stroke();g.fillStyle='#0a1b2e4a';g.fillRect(x,y+h,w,Math.min(5,h*.7))}
   for(let r of rows)if(r.length){const x=r[0].x-5,w=r.at(-1).x+r.at(-1).w-x+5;shelf(x,r[0].y+r[0].h+2,w)}
   shelf(jar.x-9,jar.y+jar.h+2,jar.w+18);
   g.fillStyle='#e6ddb008';for(let i=0;i<22;i++){const x=(i*71%213)/213*W,y=(i*97%231)/231*H;g.fillRect(x,y,1,1)}
   cached=c;
  }ctx.drawImage(cached,0,0,W,H);
 }
 function sandLayer(color,x,y,w,h,curve,seed){
  const t=Math.max(.3,curve),base=y+h;
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+w*.48,y+t*2,x+w,y);ctx.lineTo(x+w,base);ctx.quadraticCurveTo(x+w*.48,base+t*2,x,base);ctx.closePath();
  ctx.fillStyle=grad(x,y,x+w,y,[[0,mix(COLORS[color],'#1b243c',.30)],[.16,mix(COLORS[color],'#fff3d5',.12)],[.48,COLORS[color]],[.86,mix(COLORS[color],'#1b243c',.18)],[1,mix(COLORS[color],'#18263c',.42)]]);ctx.fill();
  ctx.save();ctx.clip();ctx.fillStyle='#fff8df39';for(let j=0;j<Math.min(56,Math.floor(w*h/11));j++){const xx=x+((j*73+seed*13)%197)/197*w,yy=y+((j*113+seed*7)%163)/163*h;ctx.fillRect(xx,yy,.65,.65)}ctx.fillStyle='#26304520';for(let j=0;j<Math.min(28,Math.floor(w*h/22));j++)ctx.fillRect(x+((j*59+seed*7)%179)/179*w,y+((j*29+seed*3)%113)/113*h,.55,.55);ctx.restore();
 }
 function drawGlass(rect,{volume=[],fill=volume.length,active=false,angle=0,dx=0,dy=0,jar=false,count=CAP,glassLabel='',target=false}={}){
  let{x,y,w,h}=rect,neck=w*(jar?.76:.38),nx=x+w/2,lipY=y+Math.max(1,h*.018);
  ctx.save();ctx.translate(nx+dx,y+h/2+dy);ctx.rotate(angle);ctx.translate(-nx,-y-h/2);
  // Contact shadow and solid glass foot give the bottle a weight and depth.
  ellipse(nx,y+h+2,w*.49,Math.max(2,h*.035),'#071b2d75');
  vesselPath(x,y,w,h,jar);if(active||target){ctx.shadowColor='#f9d98c';ctx.shadowBlur=10}
  ctx.fillStyle=grad(x,y,x+w,y,[[0,'#9ddde34e'],[.13,'#d4f6fc39'],[.38,'#648fa522'],[.73,'#8acfe524'],[1,'#daf8ff4f']]);ctx.fill();ctx.shadowBlur=0;ctx.save();
  vesselPath(x+Math.min(1.7,w*.045),y+1,w-2*Math.min(1.7,w*.045),h-3,jar);ctx.clip();
  let bottom=y+h*.93,barWidth=w*.955,bx=x+w*.0225,dh=(h*(jar?.72:.68))/count,curve=Math.max(.55,Math.min(2.4,w*.055));
  for(let i=0;i<Math.ceil(fill);i++){
   const c=volume[i],f=clamp(fill-i,0,1),height=dh*f;if(typeof c!=='number'||height<=.03)continue;
   const yy=bottom-dh*i-height;
   sandLayer(c,bx,yy,barWidth,height,curve,i+c*5);
   if(i===Math.ceil(fill)-1){ellipse(nx,yy+curve*.34,barWidth*.5,curve,grad(bx,yy,bx+barWidth,yy,[[0,mix(COLORS[c],'#243142',.22)],[.48,mix(COLORS[c],'#fff1d0',.31)],[1,mix(COLORS[c],'#293849',.15)]]),mix(COLORS[c],'#d9e5dd',.10),.45)}
   if(!jar&&height>7&&w>20){ctx.font='700 '+Math.max(7,Math.min(10,height*.64))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c===4?'#795839c9':'#fff8e9d4';ctx.fillText(MARKS[c],nx,yy+height*.58)}
  }
  // Curved specular ribbons and refracted glass edge highlight.
  ctx.fillStyle=grad(x,y,x+w,y,[[0,'#d7faff9c'],[.035,'#8cc2d67b'],[.08,'#dcfaff71'],[.13,'#dcfbff20'],[.19,'#ffffff00'],[.64,'#e2f4ff06'],[.80,'#d8f3ff1a'],[.91,'#d8f3ff35'],[.96,'#c4efff63'],[1,'#efffff8f']]);ctx.fillRect(x,y,w,h);
  ellipse(nx-w*.32,y+h*.48,Math.max(1,w*.035),Math.max(3,h*.17),'#f1ffff49');
  ellipse(nx+w*.37,y+h*.67,Math.max(1,w*.02),Math.max(2,h*.11),'#d7f9ff29');
  ctx.restore();vesselPath(x,y,w,h,jar);ctx.strokeStyle=active||target?'#ffe5ae':'#bce4f3ac';ctx.lineWidth=active||target?1.8:1;ctx.stroke();
  // Heavy rounded lip: the dark aperture is surrounded by nested elliptical
  // glass rims; the top and bottom are visibly curved in perspective.
  ellipse(nx,lipY,neck*.54,Math.max(1.4,h*.025),grad(nx-neck/2,0,nx+neck/2,0,[[0,'#d9f9ff'],[.24,'#85afc7'],[.70,'#597d94'],[1,'#ccf2fb']]),'#d5f5ffb0',1)
  ellipse(nx,lipY,neck*.39,Math.max(.7,h*.014),'#142839ba','#577b8c',.55)
  ellipse(nx,y+h*.95,w*.39,Math.max(.65,h*.018),null,'#d7f5ff83',1)
  if(!jar&&fill===CAP&&fullColor(volume)!==null){ctx.beginPath();ctx.arc(x+w*.87,y+h*.17,Math.max(2,Math.min(5,w*.13)),0,TAU);ctx.fillStyle='#adf1c8';ctx.fill();ctx.strokeStyle='#f1ffe6';ctx.lineWidth=.8;ctx.stroke();line([[x+w*.84,y+h*.17],[x+w*.865,y+h*.185],[x+w*.9,y+h*.15]],'#275f45',.8)}
  if(jar&&glassLabel){const badgeW=Math.min(w*.89,glassLabel.length*5.5+9),by=y+Math.max(6,h*.055),bh=Math.min(h*.21,16);round(nx-badgeW/2,by,badgeW,bh,4);ctx.fillStyle='#152f42bd';ctx.fill();ctx.strokeStyle='#e3e0bd61';ctx.lineWidth=.6;ctx.stroke();ctx.font='700 '+Math.max(7,Math.min(11,bh*.72))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffedc5';ctx.fillText(glassLabel,nx,by+bh*.52)}
  ctx.restore();
 }
 function stream(pose,color,p,particles){const{x,y}= {x:pose.mouthX,y:pose.mouthY},tx=pose.tx,ty=pose.ty;const strength=Math.sin(Math.PI*clamp((p-.18)/.68,0,1)),midX=x+(tx-x)*.55,midY=Math.min(y,ty)-7;
  ctx.save();ctx.lineCap='round';ctx.globalAlpha=.88;ctx.strokeStyle=mix(COLORS[color],'#613d33',.13);ctx.lineWidth=1+strength*2.5;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(midX,midY,tx,ty+2);ctx.stroke();ctx.strokeStyle=mix(COLORS[color],'#fff1d0',.45);ctx.lineWidth=.7;ctx.stroke();
  if(particles){for(let j=0;j<30;j++){let q=(j/30+p*2.8)%1,xx=(1-q)*(1-q)*x+2*(1-q)*q*midX+q*q*tx+Math.sin(j*11+p*53)*1.5,yy=(1-q)*(1-q)*y+2*(1-q)*q*midY+q*q*(ty+2);ctx.fillStyle=j%3?COLORS[color]:mix(COLORS[color],'#fff2c5',.5);ellipse(xx,yy,.55+(j%4)*.22,.55+(j%4)*.22,ctx.fillStyle)}}
  ctx.restore()
 }
 return {backdrop,drawGlass,stream};
}
