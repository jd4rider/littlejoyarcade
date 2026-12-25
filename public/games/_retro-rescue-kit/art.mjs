import {W,H,eventPoint,RESCUE_STAGES} from './rescue.mjs';
import {CW,CH,groundY,CRUISER_STAGES,PI2,wrapAngle,slope} from './cruiser.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{let a=Math.sin(n*127.1+311.7)*43758.5453123;return a-Math.floor(a)};
const line=(c,x,y,a,b,str,w=1)=>{c.strokeStyle=str;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
const circle=(c,x,y,r,fill,stroke='',w=1)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
function round(c,x,y,w,h,r,fill,stroke=''){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function text(c,s,x,y,color='#e6f4ef',size=12,align='center',weight=700){c.fillStyle=color;c.font=weight+' '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)}
function glow(c,x,y,r,hex){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hex+'60');g.addColorStop(1,hex+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function star(c,x,y,r,color){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(x-r,y);c.lineTo(x+r,y);c.moveTo(x,y-r);c.lineTo(x,y+r);c.stroke()}
export function drawRescue(c,s,fx,labels=[],reduced=false){let l=RESCUE_STAGES[s.stage],acc=l.colors[2],g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,l.colors[0]);g.addColorStop(.65,l.colors[1]);g.addColorStop(1,'#081524');c.fillStyle=g;c.fillRect(0,0,W,H);
 // Slow parallax nebula and tiny stars, entirely original procedural art.
 for(let i=0;i<6;i++){let x=hash(i+30)*W,y=(hash(i+92)*H+s.distance*.13)%(H+180)-90;let n=c.createRadialGradient(x,y,0,x,y,110+i*9);n.addColorStop(0,['#5f90a9','#9c75d0','#6ab6be'][i%3]+'22');n.addColorStop(1,'#14233b00');c.fillStyle=n;c.fillRect(x-160,y-160,320,320)}
 for(let i=0;i<82;i++){let x=15+hash(i)*390,y=(hash(i+7)*H+s.distance*(.16+.23*hash(i+91)))%(H+4)-2;let r=hash(i+2)>.9?1.7:.65;circle(c,x,y,r,'rgba(217,245,255,'+(.28+hash(i+48)*.55)+')');if(i%17===0)star(c,x,y,2.8,'#d8edff77')}
 // Delicate station guide rails, visibly outside the playable corridor.
 for(let side of [0,W-10]){c.fillStyle='#0a192a99';c.fillRect(side,0,10,H);c.strokeStyle='#7ab6c55b';c.lineWidth=1;c.beginPath();c.moveTo(side===0?10:W-10,0);c.lineTo(side===0?10:W-10,H);c.stroke();for(let y=(s.distance*.7)%40-40;y<H;y+=40)round(c,side+2,y,6,16,2,'#4b7f9088')}
 for(let e of s.events){if(e.done)continue;let {x,y}=eventPoint(s,e);if(y<-85||y>H+85)continue;
  if(e.type==='rock'){
   c.save();c.translate(x,y);c.rotate(e.id*.49+s.t*.22);let r=e.r;c.beginPath();for(let i=0;i<9;i++){let a=i*Math.PI*2/9,d=r*(.78+hash(e.id*12+i)*.27);c.lineTo(Math.cos(a)*d,Math.sin(a)*d)}c.closePath();let gg=c.createLinearGradient(-r,-r,r,r);gg.addColorStop(0,'#b3a0a9');gg.addColorStop(.4,'#7b718a');gg.addColorStop(1,'#3c334c');c.fillStyle=gg;c.fill();c.strokeStyle='#e3bdbb77';c.lineWidth=1.5;c.stroke();for(let i=0;i<3;i++){let qx=(hash(i+e.id*7)-.5)*r,qy=(hash(i+e.id*11+21)-.5)*r;circle(c,qx,qy,r*(.11+hash(i+8)*.09),'#433b56aa','#aa97a855')};line(c,-r*.5,-r*.25,r*.05,r*.1,'#e0bcbc66',1);c.restore()
  }else if(e.type==='gate'){
   const a=x-e.gap/2,b=x+e.gap/2;for(let [u,v]of [[9,a],[b,W-9]]){if(v<=u)continue;round(c,u,y-14,v-u,28,7,'#263048','#f9b596');c.save();c.beginPath();c.rect(u+3,y-11,v-u-6,22);c.clip();for(let j=u-25;j<v+25;j+=19)line(c,j,y+13,j+22,y-13,'#f7a98b65',6);c.restore();circle(c,u+8,y,3,'#ffe0a5');circle(c,v-8,y,3,'#ffe0a5')}
   line(c,a,y,b,y,'#a4f3d455',1.5);text(c,'OPEN CORRIDOR',x,y-24,'#b7f4dc',10)
  }else if(e.type==='pod'){
   glow(c,x,y,35,'#ffe192');let p=reduced?27:20+Math.sin(s.t*4+e.id)*3;circle(c,x,y,p,'','#ffdc8d88',1.3);round(c,x-10,y-14,20,28,8,'#e5e5d7','#ffe6a5');round(c,x-6,y-10,12,11,4,'#426f92','#9bdcf1');circle(c,x,y+8,3.3,'#f7ab6c');line(c,x,y-14,x,y-21,'#ffe19c',1.5);circle(c,x,y-23,2,'#fff0b6');text(c,'RESCUE',x,y+25,'#ffeaba',10)
  }else if(e.type==='dock'){
   glow(c,x,y,66,'#7df7d9');circle(c,x,y,41,'#164e5f80','#7ffce4',2.8);circle(c,x,y,32,'#173d52','#9cf6e3',1);c.strokeStyle='#b4ffe8';c.lineWidth=5;c.lineCap='round';line(c,x-12,y,x+12,y,'#c0ffe9',5);line(c,x,y-12,x,y+12,'#c0ffe9',5);c.lineCap='butt';for(let k=0;k<4;k++){let a=k*Math.PI/2+(reduced?0:s.t*.5);circle(c,x+46*Math.cos(a),y+46*Math.sin(a),3.8,'#e0ffcf')};text(c,s.cargo?'DELIVER '+s.cargo:'HOSPITAL',x,y+54,'#a8ffe3',11)
  }
 }
 // Rescue tug with illuminated cargo harness.
 if(s.pulse>0){let r=18+(1-s.pulse/.5)*66;circle(c,s.x,s.y,r,'#9fe6ee12','#abfff7b7',2.5)}
 if(s.invuln>0){circle(c,s.x,s.y,23,'#a6e8ff13','#c0f5ff99',2);circle(c,s.x,s.y,27,'','#defcff42',1)}
 const angle=clamp((s.tx-s.x)*.015,-.48,.48);c.save();c.translate(s.x,s.y);c.rotate(angle);
 if(fx.particlesEnabled()){let r=16+(reduced?0:Math.sin(s.t*22)*4);let gg=c.createLinearGradient(0,10,0,34+r);gg.addColorStop(0,'#d6fff6');gg.addColorStop(.4,'#7deee1');gg.addColorStop(1,'#49d8e700');c.fillStyle=gg;c.beginPath();c.moveTo(-6,10);c.quadraticCurveTo(-7,20,0,32+r);c.quadraticCurveTo(7,20,6,10);c.closePath();c.fill()}
 // Hull and wing thrusters.
 c.fillStyle='#7295a9';c.beginPath();c.moveTo(-8,-10);c.lineTo(-19,8);c.lineTo(-13,14);c.lineTo(-4,8);c.lineTo(4,8);c.lineTo(13,14);c.lineTo(19,8);c.lineTo(8,-10);c.closePath();c.fill();c.strokeStyle='#d8f5f7';c.lineWidth=1.3;c.stroke();
 let body=c.createLinearGradient(-10,0,12,0);body.addColorStop(0,'#9ab9c2');body.addColorStop(.48,'#e7f3e8');body.addColorStop(1,'#7198ad');c.fillStyle=body;c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(14,-10,10,9);c.lineTo(8,14);c.lineTo(-8,14);c.lineTo(-10,9);c.quadraticCurveTo(-14,-10,0,-23);c.closePath();c.fill();c.strokeStyle='#c0f6ef';c.stroke();round(c,-6,-11,12,15,6,'#396f86','#c0f5ff');circle(c,-3,-8,2,'#e1fbff');line(c,-15,8,-9,9,acc,2);line(c,9,9,15,8,acc,2);circle(c,0,10,3.7,acc);
 for(let i=0;i<s.cargo;i++){let x=i===0?-17:17;line(c,x,12,x,22,'#b7fae3',1.4);round(c,x-5,20,10,13,4,'#e9c784','#fff0b8');circle(c,x,24,2,'#86c8df')}
 c.restore();
 // Upcoming objective hint keeps the route readable on small portrait screens.
 let target=s.events.find(e=>!e.done&&eventPoint(s,e).y<45&&(e.type==='dock'&&s.cargo>0||e.type==='pod'&&s.cargo<2));
 if(target){let x=eventPoint(s,target).x,col=target.type==='dock'?'#9dffe3':'#ffe2a1';c.fillStyle=col;c.beginPath();c.moveTo(x,8);c.lineTo(x-6,19);c.lineTo(x+6,19);c.closePath();c.fill();text(c,target.type==='dock'?'HOSPITAL AHEAD':'POD SIGNAL',x,30,col,9)}
 for(let a of labels){c.globalAlpha=clamp(a.life,0,1);text(c,a.text,a.x,a.y-(1-a.life)*34,a.kind==='blocked'?'#ffba9f':'#ecffd2',12);c.globalAlpha=1}
}
export function drawCruiser(c,s,fx,labels=[],reduced=false){let l=CRUISER_STAGES[s.stage],px=105,offset=s.x-px,g=c.createLinearGradient(0,0,0,CH);g.addColorStop(0,l.theme[0]);g.addColorStop(.65,l.theme[1]);g.addColorStop(1,'#f9c98e');c.fillStyle=g;c.fillRect(0,0,CW,CH);
 let sun=c.createRadialGradient(370,65,5,370,65,82);sun.addColorStop(0,'#fff5b8');sun.addColorStop(.55,'#ffcc8455');sun.addColorStop(1,'#ffd19900');c.fillStyle=sun;c.fillRect(280,0,190,150);circle(c,370,65,30,'#fff1bcaa');
 for(let i=0;i<20;i++){let x=((hash(i+300)*CW-s.x*.05)%CW+CW)%CW,y=15+hash(i+500)*120;circle(c,x,y,i%5===0?1.5:.7,'#fff8dc80')}
 // Parallax skyline in two tonal layers.
 for(let layer=0;layer<2;layer++){c.fillStyle=layer?'#283d647a':'#4e5b8788';let speed=layer?.22:.1;for(let j=-2;j<15;j++){let x=j*58-(s.x*speed)%58,idx=j+Math.floor((s.x*speed)/58),height=25+hash(idx+900+layer*50)*(layer?90:62),base=234-layer*9;c.fillRect(x,base-height,39,CH);if(layer&&height>45)for(let yy=base-height+10;yy<base-5;yy+=13){c.fillStyle='#f2d7aa6e';c.fillRect(x+7,yy,4,5);c.fillRect(x+21,yy,4,5);c.fillStyle='#283d647a'}}}
 // Rolling elevated track, luminous guard rail and embossed side panels.
 c.beginPath();c.moveTo(0,CH);for(let x=0;x<=CW;x+=4)c.lineTo(x,groundY(s.stage,offset+x));c.lineTo(CW,CH);c.closePath();let floor=c.createLinearGradient(0,220,0,CH);floor.addColorStop(0,'#243d53');floor.addColorStop(1,'#111f32');c.fillStyle=floor;c.fill();
 c.beginPath();for(let x=0;x<=CW;x+=3){let y=groundY(s.stage,offset+x);if(!x)c.moveTo(x,y);else c.lineTo(x,y)}c.strokeStyle=l.theme[2];c.lineWidth=4;c.stroke();
 for(let x=-(s.x%46);x<CW;x+=46){let y=groundY(s.stage,offset+x);line(c,x,y+9,x-12,y+38,'#7599ac55',2);circle(c,x-10,y+36,2,'#d5e9b777')}
 for(let r of s.rings){if(r.taken)continue;let x=r.x-offset;if(x<-55||x>CW+55)continue;glow(c,x,r.y,45,'#ffe5a0');c.save();c.translate(x,r.y);c.strokeStyle='#ffe3a0';c.lineWidth=4;c.beginPath();c.ellipse(0,0,24,42,0,0,Math.PI*2);c.stroke();c.lineWidth=1.2;c.strokeStyle='#fff8d5';c.beginPath();c.ellipse(0,0,19,35,0,0,Math.PI*2);c.stroke();for(let i=0;i<4;i++){let a=i*Math.PI/2;circle(c,26*Math.cos(a),43*Math.sin(a),2.5,'#fff9d3')};c.restore();text(c,'SKY RING',x,r.y-50,'#fff5ca',10)}
 for(let b of s.cones){if(b.hit)continue;let x=b.x-offset;if(x<-25||x>CW+25)continue;let y=groundY(s.stage,b.x);round(c,x-13,y-5,26,6,2,'#f1cba3');c.fillStyle='#e8a67f';c.beginPath();c.moveTo(x-10,y-5);c.lineTo(x-5,y-28);c.lineTo(x+5,y-28);c.lineTo(x+10,y-5);c.closePath();c.fill();line(c,x-7,y-14,x+7,y-14,'#fff2c8',3);line(c,x-4,y-24,x+4,y-24,'#fff2c8',2)}
 // Finish flag at course boundary.
 let end=l.length-offset;if(end>-20&&end<CW+20){let y=groundY(s.stage,l.length);line(c,end,y,end,y-76,'#e4f5ee',3);for(let r=0;r<3;r++)for(let k=0;k<4;k++){c.fillStyle=(r+k)%2?'#f4e8c8':'#3c505f';c.fillRect(end+3+k*7,y-75+r*7,7,7)}text(c,'FINISH',end,y-88,'#fff1bf',10)}
 // Board rider. Spin rotates the entire body and board around the hover deck.
 if(fx.particlesEnabled()&&!s.air){for(let i=0;i<6;i++){let x=px-12-i*9,y=groundY(s.stage,s.x-i*9)-4;circle(c,x,y,2.4-i*.18,'rgba(150,243,228,'+(.45-i*.06)+')')}}
 if(s.invuln>0)circle(c,px,s.y-19,35,'#9af6e314','#ccfff0a5',2);
 c.save();c.translate(px,s.y);c.rotate(s.angle);let bgrad=c.createLinearGradient(-26,-6,26,9);bgrad.addColorStop(0,'#abf5ea');bgrad.addColorStop(.5,'#edf5d8');bgrad.addColorStop(1,'#60acb7');round(c,-29,-4,58,9,4,'#274e68','#b9ede6');round(c,-26,-5,52,6,3,bgrad);round(c,-19,4,15,4,2,'#91ffe0');round(c,8,4,15,4,2,'#91ffe0');line(c,-16,-9,-7,-24,'#2a344b',6);line(c,13,-9,4,-24,'#2a344b',6);line(c,-8,-24,4,-26,'#45667c',5);round(c,-9,-40,17,22,6,'#eeb990','#f8dfb4');line(c,-6,-34,-17,-25,'#e7b48f',5);line(c,6,-33,17,-27,'#e7b48f',5);circle(c,0,-47,11,'#f2ce9c','#fff1cb',1.4);round(c,-8,-51,16,10,4,'#416d8c','#9fd9e4');circle(c,-3,-48,2.2,'#d5f7ef');c.restore();
 if(s.air&&s.spinRot>0){let n=Math.min(1,(s.spinRot%PI2)/PI2);c.beginPath();c.arc(px,s.y-15,44,-Math.PI/2,-Math.PI/2+n*PI2);c.strokeStyle='#fff1ad';c.lineWidth=3; c.stroke();if(s.spinRot>=PI2-.3)text(c,'Release spin to land',px,s.y-67,'#fff4cc',11)}
 for(let a of labels){let x=a.world?px+(a.x-s.x):px;c.globalAlpha=clamp(a.life,0,1);text(c,a.text,x,a.y-(1-a.life)*31,a.kind==='blocked'?'#ffe0b0':'#fff9c9',13);c.globalAlpha=1}
 // Readable on narrow handsets: stage progress marker along bottom.
 round(c,13,CH-15,CW-26,7,3,'#0b253d88');round(c,13,CH-15,(CW-26)*clamp(s.x/l.length,0,1),7,3,l.theme[2]);
}
