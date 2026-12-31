// Original procedural illustrations for five existing water games. Rendering
// only: positions, gate widths, forces, scores and original saves stay intact.
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let lastPref=0,ambient=true;
function extraMotion(){
 if(typeof window==='undefined')return true;
 const now=performance.now();
 if(now-lastPref>240||!lastPref){lastPref=now;try{ambient=JSON.parse(localStorage.getItem('lja:game-effects:v1')||'{}').particles!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches}catch{ambient=!matchMedia('(prefers-reduced-motion: reduce)').matches}}
 return ambient;
}
function fill(c,path,color,stroke=null,width=1){c.beginPath();path(c);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}}
function stroke(c,path,color,width=1){c.beginPath();path(c);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke()}
function ellipse(c,x,y,rx,ry,color,outline=null){if(rx<=0||ry<=0)return;fill(c,p=>p.ellipse(x,y,rx,ry,0,0,TAU),color,outline)}
function rect(c,x,y,w,h,r,color,outline=null){fill(c,p=>p.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2))),color,outline)}
function grad(c,x,y,x1,y1,...colors){const g=c.createLinearGradient(x,y,x1,y1);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function txt(c,s,x,y,color='#fff4d1',size=12,align='center'){c.fillStyle=color;c.font='700 '+size+'px system-ui';c.textBaseline='middle';c.textAlign=align;c.fillText(s,x,y)}
function water(c,w,h,offset,palette=['#4b9caa','#286e80','#144152']){
 c.fillStyle=grad(c,0,0,w*.22,h,...palette);c.fillRect(0,0,w,h);
 // Deterministic caustics move with distance, not random each frame.
 for(let i=0;i<34;i++){const x=(i*93.7+12)%w,y=((i*29.3+offset)%h+h)%h,len=12+(i*29%40);stroke(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+len*.45,y-3-(i%3),x+len,y+1)},i%4===0?'#c6f6f036':'#98d8dd23',i%4===0?1.8:.85)}
}
function reeds(c,x,y,flip=1,scale=1){
 c.save();c.translate(x,y);c.scale(flip*scale,scale);
 for(let i=0;i<5;i++){let dx=(i-2)*3.5;stroke(c,p=>{p.moveTo(dx,4);p.quadraticCurveTo(dx+3,-13,dx+(i-2)*5,-23-Math.abs(i-2)*2)},i%2?'#86b778':'#3d775e',2);ellipse(c,dx+(i-2)*5,-23-Math.abs(i-2)*2,1.8,5,'#966b45')}
 c.restore()
}
function lily(c,x,y,r){fill(c,p=>{p.arc(x,y,r,0.35,TAU-.45);p.lineTo(x,y);p.closePath()},grad(c,x-r,y-r,x+r,y+r,'#a3d58d','#467e62'),'#c4e2a877');stroke(c,p=>{p.moveTo(x,y);p.lineTo(x-r*.85,y+1)},'#204d49aa',.8)}
function bankEdge(c,w,h,left,right,theme){
 // Both banks follow exactly the course geometry; rocks and reeds are decorative.
 fill(c,p=>{p.moveTo(0,0);for(let y=0;y<=h+8;y+=8)p.lineTo(left(y),y);p.lineTo(0,h);p.closePath()},grad(c,0,0,55,h,theme[0],theme[1]));
 fill(c,p=>{p.moveTo(w,0);for(let y=0;y<=h+8;y+=8)p.lineTo(right(y),y);p.lineTo(w,h);p.closePath()},grad(c,w-50,0,w,h,theme[1],theme[0]));
 for(const side of [left,right]){stroke(c,p=>{for(let y=0;y<=h+8;y+=8)y?p.lineTo(side(y),y):p.moveTo(side(0),0)},theme[2],4)}
}
function buoy(c,x,y,color='#eaa85d',r=8){
 ellipse(c,x+2,y+3,r+5,r*.48,'#0b354d44');ellipse(c,x,y,r,r*.85,grad(c,x-r,y-r,x+r,y+r,'#fff0c3',color,'#8b5640'),'#fff0c6');
 rect(c,x-r*.55,y-r*.92,r*1.1,r*.46,2,'#f9efc0');stroke(c,p=>{p.moveTo(x,y-r*.92);p.lineTo(x,y-r*1.45)},'#ffe6ae',1.5)
}
function wake(c,x,y,heading,speed,t,length=48){
 if(speed<=1)return;c.save();c.translate(x,y);c.rotate(heading);const k=clamp(speed/80,.15,1),extra=extraMotion();
 for(let i=0;i<3;i++){let y0=17+i*8+(extra?(t*16%7):0);stroke(c,p=>{p.moveTo(-5,y0);p.quadraticCurveTo(-9-i*5,y0+7,-11-i*8,y0+length*.32);p.moveTo(5,y0);p.quadraticCurveTo(9+i*5,y0+7,11+i*8,y0+length*.32)},'rgba(220,250,241,'+(0.45-i*.11)*k+')',1.9-i*.35)}
 c.restore()
}
// Top-down rig: hull, deck, cockpit, mast and trim-dependent canvas sail.
function sailboat(c,x,y,heading,trim,speed,t){
 wake(c,x,y,heading,speed,t,70);
 c.save();c.translate(x,y);c.rotate(heading);
 const bob=extraMotion()?Math.sin(t*3)*.85:0;c.translate(0,bob);
 ellipse(c,7,4,17,28,'#092b3b68');
 fill(c,p=>{p.moveTo(0,-29);p.bezierCurveTo(14,-16,18,3,13,22);p.quadraticCurveTo(0,27,-13,22);p.bezierCurveTo(-18,3,-14,-16,0,-29);p.closePath()},grad(c,-16,-12,15,20,'#fff6cc','#dcb17a','#83593c'),'#fff0c1',1.8);
 fill(c,p=>{p.moveTo(0,-23);p.quadraticCurveTo(12,-5,10,17);p.quadraticCurveTo(0,21,-10,17);p.quadraticCurveTo(-12,-4,0,-23);p.closePath()},grad(c,-10,-18,12,20,'#ad744e','#6b4836'));
 for(let j=-7;j<=7;j+=4)stroke(c,p=>{p.moveTo(j,-11+Math.abs(j)/2);p.lineTo(j,17)},'#e7b78366',.7);
 rect(c,-8,8,16,10,3,'#2c4b52','#f2d5a2');ellipse(c,1,11,4.7,5.7,'#c8ebde','#fff4c5');
 stroke(c,p=>{p.moveTo(0,-17);p.lineTo(0,12)},'#543d34',2.2);
 const sailX=10+trim*12;
 fill(c,p=>{p.moveTo(0,-20);p.quadraticCurveTo(sailX*.42,-11,sailX,3);p.quadraticCurveTo(sailX*.47,6,0,2);p.closePath()},grad(c,0,-9,sailX,8,'#fff8dd','#e6c07e'),'#b88c58',1);
 stroke(c,p=>{p.moveTo(0,-20);p.lineTo(0,4);p.lineTo(sailX,3)},'#fff4d9',1);
 stroke(c,p=>{p.moveTo(0,-16);p.quadraticCurveTo(sailX*.36,-7,sailX*.75,1)},'#caa77488',.8);
 c.restore()
}
function paddleBoat(c,x,y,heading,strokeSide,phase,style='canoe',speed=24,t=0,scale=1){
 wake(c,x,y,heading,speed,t,55);
 c.save();c.translate(x,y);c.rotate(heading);c.scale(scale,scale);
 ellipse(c,4,6,15,29,'#0b334966');const canoe=style==='canoe';
 fill(c,p=>{p.moveTo(0,-32);p.bezierCurveTo(12,-23,16,-7,13,12);p.quadraticCurveTo(canoe?8:12,27,0,canoe?34:27);p.quadraticCurveTo(canoe?-8:-12,27,-13,12);p.bezierCurveTo(-16,-7,-12,-23,0,-32);p.closePath()},grad(c,-15,-20,11,22,canoe?'#ffd69b':'#f7e1ba',canoe?'#bd7546':'#c69a64','#754b38'),'#f8d69e',1.8);
 fill(c,p=>{p.moveTo(0,-25);p.bezierCurveTo(9,-16,10,7,7,17);p.quadraticCurveTo(0,24,-7,17);p.bezierCurveTo(-10,7,-9,-16,0,-25);p.closePath()},grad(c,-7,-20,8,18,'#4b4c40','#313e3d'));
 for(let y of [-11,14])rect(c,-9,y-2,18,4,1,'#dfa978','#f3d8ae');
 ellipse(c,0,1,7,9,canoe?'#eaa35e':'#578c8d','#f4d7b3');ellipse(c,0,-5,5.6,5.6,'#d6ae83','#ffdfb6');ellipse(c,0,-7,5.7,3,'#774935');
 if(canoe){const side=strokeSide||-1,p=clamp(phase,0,1),ang=(0.7-1.4*p)*side;
  c.save();c.translate(side*5,2);c.rotate(ang);stroke(c,q=>{q.moveTo(-side*8,0);q.lineTo(side*20,0)},'#efca93',3);rect(c,side>0?16:-26,-3,10,6,3,'#e7b071','#fff0cb');c.restore();
 }else for(let side of [-1,1]){let p=side===strokeSide?phase:0,ang=(.35-p*.95)*side;c.save();c.translate(side*8,4);c.rotate(ang);stroke(c,q=>{q.moveTo(-side*8,0);q.lineTo(side*24,0)},'#e9be89',2.6);rect(c,side>0?19:-29,-3,10,6,3,'#edbc7e','#fff0bd');c.restore()}
 c.restore()
}
export function driftDock(c,s){
 const W=340,H=440,t=s.time||0,dist=s.dist||0,amb=extraMotion(),i=s.i||0,pal=[['#65b2bb','#397f92','#25546d'],['#a6b4a7','#54848d','#29475f'],['#71a8cc','#356a93','#1e3f63']][i%3];
 water(c,W,H,dist*.95+(amb?t*2:0),pal);
 const banks= i===1?['#567064','#79936e','#bfcd99']:['#487661','#709b68','#c4d69a'];
 const off=dist*.3;
 bankEdge(c,W,H,y=>14+4*Math.sin((y+off)*.032),y=>326-4*Math.sin((y+off+50)*.028),banks);
 // Harbor quays with individual planks, mooring posts and distant reeds.
 for(let side of [-1,1])for(let j=0;j<8;j++){const y=((j*63+off)%H+H)%H,x=side<0?8:332;if(j%3===0){rect(c,side<0?0:322,y-14,18,42,3,'#c19a70','#e0c298');for(let n=0;n<5;n++)stroke(c,p=>{p.moveTo(side<0?1:323,y-10+n*8);p.lineTo(side<0?17:339,y-10+n*8)},'#87684e',1);ellipse(c,side<0?16:324,y+20,4,4,'#684e38','#ffd8a2')}else reeds(c,x,y,side<0?1:-1,.55)}
 for(let j=s.passed;j<s.l.gates.length;j++){let [d,x]=s.l.gates[j],y=340-(d-dist);if(y<28||y>425)continue;const next=j===s.passed;
  stroke(c,p=>{p.moveTo(x-37,y);p.lineTo(x+37,y)},next?'#ffebaeaa':'#e2d6ad66',next?2.4:1.2);
  for(let dx=-37;dx<=37;dx+=12)ellipse(c,x+dx,y,1.2,1.1,'#ffebbd99');
  buoy(c,x-44,y,'#ee9359');buoy(c,x+44,y,'#ee9359');
  if(next){rect(c,x-41,y-33,82,17,7,'#163744c4','#f7dba280');txt(c,'NEXT GATE',x,y-24,'#fff0bd',10)}
 }
 sailboat(c,s.x,340,s.heading*.55,s.trim,s.started?s.speed:0,t);
 rect(c,56,7,228,25,11,'#133547d9','#bedfd863');txt(c,'WIND '+(s.l.wind>0?'→':'←')+'   ·   '+(s.l.gates.length-s.passed)+' GATES',170,20,'#e4f6dd',12);
 rect(c,98,395,144,17,7,'#133547b8','#e3f4d65c');rect(c,102,399,136,8,4,'#193d4d');rect(c,102,399,136*s.trim,8,4,grad(c,102,0,238,0,'#93e5c5','#f2d296'));txt(c,s.miss>0?'MISSED GATE · RETRY':'SAIL TRIM',170,422,'#f7ebce',11)
}
export function canoeCadence(c,s){
 const W=360,H=400,t=s.t||0,dist=s.d||0,center=y=>180+Math.sin((dist+280-y)*.005)*70;
 water(c,W,H,dist*.86,['#77bdb5','#458f96','#1b5c74']);
 bankEdge(c,W,H,y=>center(y)-100,y=>center(y)+100,['#53794e','#88aa69','#c7d59c']);
 for(let k=0;k<14;k++){let y=((k*34+dist*.9)%H+H)%H;for(let side of [-1,1]){let edge=center(y)+side*101;reeds(c,edge+side*7,y,side<0?1:-1,.75);if(k%3===0)lily(c,edge-side*14,y+5,5.5)}}
 for(const g of s.gates){let y=280-(g.at-dist);if(y<=0||y>=350)continue;stroke(c,p=>{p.moveTo(g.x-65,y);p.lineTo(g.x+65,y)},'#fff0af9b',2);buoy(c,g.x-67,y,'#f1b254',7);buoy(c,g.x+67,y,'#f1b254',7)}
 const phase=clamp(1-(t-(s.strokeTime??-1))/.43,0,1);
 paddleBoat(c,s.x,280,clamp(s.vx/105,-.5,.5),s.prev,phase,'canoe',s.speed,t,1.04);
 rect(c,13,10,112,26,10,'#193e4ccf','#b6e4ca66');txt(c,'SPEED',34,23,'#e9f7dc',9);rect(c,55,19,64,8,4,'#17404d');rect(c,55,19,64*clamp(s.speed/185,0,1),8,4,'#e5d896');
 rect(c,28,378,304,16,7,'#173f4ed2');txt(c,'Alternate strokes to accelerate • cross the gates',180,386,'#f7f4da',10)
}
function shellArt(c,x,y,angle,size=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);ellipse(c,3,6,19,10,'#0a344d59');
 fill(c,p=>{p.moveTo(0,11);p.bezierCurveTo(-6,12,-19,2,-20,-6);for(let j=0;j<7;j++){let a=Math.PI+j*Math.PI/6,xx=Math.cos(a)*21,yy=Math.sin(a)*18-2;p.quadraticCurveTo(xx*1.06,yy-2,xx,yy)}p.bezierCurveTo(19,2,6,12,0,11);p.closePath()},grad(c,-18,-20,18,10,'#fff0ad','#edaa77','#af654a'),'#ffe5c2',1.4);
 for(let j=0;j<7;j++){let a=Math.PI+j*Math.PI/6;stroke(c,p=>{p.moveTo(0,9);p.quadraticCurveTo(Math.cos(a)*13,Math.sin(a)*10,Math.cos(a)*18,Math.sin(a)*15-2)},'#b9745caa',1.4)}
 ellipse(c,0,9,7,3,'#fbdeb3','#fff0cc');c.restore()
}
export function rowboatRegatta(c,s,W,H){
 const t=55-(s.left||0),dist=(s.progress*19+s.distance)*11,boatY=H*.67,boatX=W/2+s.x*W*.28;
 water(c,W,H,dist,['#82b0b1','#3e8993','#225671']);
 const wave=y=>Math.sin((y+dist*.4)*.026)*4;
 bankEdge(c,W,H,y=>W*.18+wave(y),y=>W*.82+wave(y),['#6d8656','#95ac70','#dcd4a1']);
 for(let i=0;i<10;i++){let y=((i*38+dist*.8)%H+H)%H;reeds(c,W*.13+wave(y),y,1,.7);reeds(c,W*.87+wave(y),y,-1,.7);if(i%3===0){lily(c,W*.22+wave(y),y,5);lily(c,W*.78+wave(y),y+4,4.5)}}
 const gateY=boatY-(19-s.distance)/19*(boatY+15);
 stroke(c,p=>{p.moveTo(W*.25,gateY);p.lineTo(W*.75,gateY)},'#f9e0a782',1.8);buoy(c,W*.25,gateY,'#edb264',6);buoy(c,W*.75,gateY,'#edb264',6);
 const side=s.note==='Port stroke'?-1:s.note==='Starboard stroke'?1:0,phase=clamp((s.cool||0)/.28,0,1);
 paddleBoat(c,boatX,boatY,clamp(s.vx*.35,-.5,.5),side,phase,'rowboat',s.speed*11,t,clamp(H/190,.65,1.13));
 rect(c,W/2-50,6,100,19,8,'#174150ce','#c8e9d988');txt(c,'CURRENT '+(s.current>0?'→':'←'),W/2,16,'#fff1cc',11);
}
export function tidepoolRipple(c,s,W,H){
 const margin=W*.095,span=W-margin*2,x=v=>margin+clamp(v/4,0,1)*span,y=H*.53,t=65-(s.left||0);
 water(c,W,H,t*5,['#9fd4c8','#61b2a8','#287c87']);
 for(let side of [margin*.35,W-margin*.35])for(let j=0;j<9;j++){let yy=H*j/8;ellipse(c,side+Math.sin(j*3)*6,yy,14+(j%3)*3,8+(j%3)*2,grad(c,side-10,yy-10,side+10,yy+10,'#b0c6ac','#6e9b8e','#527c77'),'#cde3bf88')}
 const target=x(s.target),r=clamp(H*.2,14,27);ellipse(c,target,y,r+5,r*.55+3,'#e9d58f48','#f2dc9d99');ellipse(c,target,y,r,r*.55,'#e9d58f25','#fff4b7');txt(c,'DOCK',target,y-r*.55-11,'#ffffff',10);
 if(s.wave){let xx=x(s.wave.x),amp=Math.max(10,H*.31);for(let j=0;j<3;j++){let xx2=xx-s.wave.dir*j*8;stroke(c,p=>{p.moveTo(xx2,y-amp);p.quadraticCurveTo(xx2+s.wave.dir*10,y,xx2,y+amp)},['#f1fff0dd','#e4fff49a','#ddfff45a'][j],2.4-j*.4)}}
 const bob=extraMotion()?Math.sin(t*4)*1.5:0;shellArt(c,x(s.x),y+bob,clamp(s.v*.22,-.3,.3),clamp(H/145,.62,1.18));
 for(let i=0;i<8;i++){let xx=(i*47+22)%W,yy=(i%2?H*.18:H*.84);lily(c,xx,yy,3.4)}
 rect(c,W/2-78,H-22,156,16,7,'#165266cc');txt(c,'Send a wave across the tidepool',W/2,H-14,'#e7fff0',10)
}
// Side view engineering rig: the measured draft changes the actual hull's
// immersion. Keeps the original idealised model and all target readings.
export function bargeDiagram(c,values,result,t){
 const [area,cargo,density]=values,draft=result[0],waterY=78,hullDepth=40,scale=.8,sink=clamp(draft*scale,0,hullDepth)*clamp(t,0,1);
 c.fillStyle=grad(c,0,0,0,132,'#b9dfdd','#78b4c7','#4e93ad');c.fillRect(0,0,360,132);
 for(let i=0;i<4;i++){const yy=78+i*13;stroke(c,p=>{for(let x=0;x<=360;x+=8){let y=yy+Math.sin(x*.05+i+t*3)*1.6;x?p.lineTo(x,y):p.moveTo(x,y)}},'#d4f5ee6b',1)}
 c.fillStyle=grad(c,0,waterY,0,132,density===850?'#75bac9':'#4f9cb6','#30799b');c.fillRect(0,waterY,360,132-waterY);
 const w=94+area*66,x=180-w/2,deck=waterY-hullDepth+sink;
 ellipse(c,180,deck+hullDepth, w*.46,8,'#1f546c4f');
 fill(c,p=>{p.moveTo(x-8,deck);p.lineTo(x+w+8,deck);p.lineTo(x+w-8,deck+hullDepth);p.lineTo(x+8,deck+hullDepth);p.closePath()},grad(c,x,deck,x,deck+hullDepth,'#f0cb8b','#b27e4c','#6b4950'),'#fff1ca',1.6);
 for(let j=0;j<4;j++)stroke(c,p=>{p.moveTo(x+j*w/4+10,deck+10);p.lineTo(x+j*w/4+10,deck+hullDepth-4)},'#6c494b55',1);
 rect(c,x-9,deck-3,w+18,6,2,'#fee3a5','#8e633a');let n=Math.ceil(cargo/40),cw=Math.min(25,(w-10)/n),ch=17;
 for(let j=0;j<n;j++){let xx=180+(j-n/2)*cw,yy=deck-ch-5;rect(c,xx+1,yy,cw-2,ch,2,grad(c,xx,yy,xx+cw,yy+ch,'#f7d398','#c48a58'),'#805d48');stroke(c,p=>{p.moveTo(xx+2,yy+3);p.lineTo(xx+cw-2,yy+ch-2);p.moveTo(xx+cw-2,yy+3);p.lineTo(xx+2,yy+ch-2)},'#956843',1.1)}
 // Draw translucent water only over the submerged portion of the actual hull.
 if(sink>0){c.fillStyle='#2c8eaf52';c.fillRect(0,waterY,360,132-waterY)}
 stroke(c,p=>{p.moveTo(0,waterY);p.lineTo(360,waterY)},'#d9fff1bd',1.8);
 const dx=322,dy=waterY+sink;stroke(c,p=>{p.moveTo(dx,waterY);p.lineTo(dx,dy);p.moveTo(dx-4,waterY);p.lineTo(dx+4,waterY);p.moveTo(dx-4,dy);p.lineTo(dx+4,dy)},'#ffe7a2',2);
 txt(c,'WATERLINE',37,waterY-7,'#1f5367',9);
 rect(c,102,7,156,17,7,'#24576bdb');txt(c,'DRAFT '+Math.round(draft*clamp(t,0,1))+' cm',180,16,'#fff0ce',10)
}
export function attachWaterScene(board,cells,id){
 const render=id==='rowboat-regatta'?rowboatRegatta:id==='tidepool-ripple-ride'?tidepoolRipple:null;
 if(!render)return null;
 const canvas=document.createElement('canvas');canvas.dataset.waterScene=id;canvas.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',id==='rowboat-regatta'?'Illustrated river with the rowing boat, banks and next buoy':'Illustrated tidepool with floating shell, traveling wave and target dock');cells.style.visibility='hidden';board.insertBefore(canvas,cells);
 const c=canvas.getContext('2d');
 return s=>{const r=canvas.getBoundingClientRect();if(r.width<1||r.height<1)return;const dpr=Math.min(2,devicePixelRatio||1),pw=Math.round(r.width*dpr),ph=Math.round(r.height*dpr);if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}const W=360,H=clamp(r.height/r.width*W,98,360);c.setTransform(pw/W,0,0,ph/H,0,0);render(c,s,W,H)}
}
