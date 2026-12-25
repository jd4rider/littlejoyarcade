const W=360,H=132,P=Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const line=(c,pts,color='#dbe9ee',width=2)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
const box=(c,x,y,w,h,fill,stroke=null)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,4);c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}};
const dot=(c,x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,P*2);c.fillStyle=color;c.fill()};
const text=(c,s,x,y,color='#e4edf4',size=11)=>{c.fillStyle=color;c.font='600 '+size+'px system-ui';c.textAlign='center';c.fillText(s,x,y)};
const arrow=(c,x,y,dx,dy,color='#f7d98a')=>{line(c,[[x,y],[x+dx,y+dy]],color,2);let a=Math.atan2(dy,dx);line(c,[[x+dx-8*Math.cos(a-.5),y+dy-8*Math.sin(a-.5)],[x+dx,y+dy],[x+dx-8*Math.cos(a+.5),y+dy-8*Math.sin(a+.5)]],color,2)};
const ring=(c,x,y,r,col,w=3)=>{c.beginPath();c.arc(x,y,r,0,2*P);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
const liquid='#6ed0e7', golden='#ffe0a2', pale='#d3e9e9', muted='#7892a1';
function spring(c,x,y,h,color){line(c,Array.from({length:13},(_,i)=>[x+(i===0||i===12?0:i%2?8:-8),y+h*i/12]),color,3)}
export function drawDiagram(c,g,input,result,t,level){
 const [a,b,d]=input,[v,u]=result;let main=g.colors[0],second=g.colors[1];c.clearRect(0,0,W,H);
 let grad=c.createLinearGradient(0,0,W,H);grad.addColorStop(0,'#162b36');grad.addColorStop(1,second);c.fillStyle=grad;c.fillRect(0,0,W,H);
 c.globalAlpha=.15;for(let x=12;x<W;x+=16)for(let y=12;y<H;y+=16)dot(c,x,y,.6,'#d5e9f0');c.globalAlpha=1;
 switch(g.drawing){
 case 'hydraulic':{
  let y=80-clamp(u*t*4,0,32),p=22+a*5,q=27+b*3;
  box(c,60,67,p,49,liquid,pale);box(c,230-q/2,y,q,116-y,liquid,pale);line(c,[[60+p/2,114],[230,114],[230,y+20]],liquid,12);
  box(c,54,64+(t*13),p+12,7,pale);box(c,224-q/2,y-4,q+12,7,pale);box(c,208-q/4,y-29,q/2+26,23,main);
  arrow(c,60+p/2,23,0,33);arrow(c,230,y-20,0,-18);text(c,'pump',60+p/2,126);text(c,'lift',230,126);break;}
 case 'capillary':{
  box(c,70,89,220,32,'#3b879a',pale);let r=4+a*10,h=clamp(v*t*19,0,73);
  box(c,180-r,15,r*2,91,'#344f64',pale);box(c,181-r,89-h,r*2-2,h+10,liquid);ring(c,180,89-h,r-1,main,2);
  arrow(c,210,91,0,-h,main);text(c,'water reservoir',180,116);text(c,'wick',180,12);break;}
 case 'insulation':{
  box(c,42,20,276,96,'#445561');box(c,60,35,111,67,'#924e31');box(c,188,35,112,67,'#234c6c');
  let w=8+a*3,z=6+b*3;box(c,180-w,22,w,92,'#f6e9b2');box(c,180,22,z,92,'#b9d1bb');
  for(let i=0;i<6;i++){let yy=45+i*8,dx=clamp(v*t*2,0,64);arrow(c,180-w-20,yy,dx,0,'#e8a46f')}
  text(c,d+'°C',110,58);text(c,[0,-5,-10][level]+'°C',251,58);text(c,'inside',110,83);text(c,'outside',251,83);break;}
 case 'wave':{
  let x1=32,x2=328,amp=12+Math.min(15,b),phase=t*P*2*u/5,pts=[];
  line(c,[[x1,66],[x2,66]],muted,1);
  for(let x=x1;x<=x2;x+=3){let q=(x-x1)/(x2-x1);pts.push([x,66+amp*Math.sin(P*q)*Math.cos(phase)])}line(c,pts,main,4);box(c,25,41,7,50,pale);box(c,328,41,7,50,pale);arrow(c,41,27,-18,0);arrow(c,319,27,18,0);
  text(c,'fixed ends',180,118);text(c,'fundamental mode · time slowed',180,16);break;}
 case 'prism':{
  line(c,[[136,102],[180,22],[224,102],[136,102]],pale,2);
  c.fillStyle='rgba(174,218,244,.24)';c.beginPath();c.moveTo(136,102);c.lineTo(180,22);c.lineTo(224,102);c.fill();
  const end=clamp(198-(u===999?0:u)*1.5,30,117);line(c,[[16,93],[154,68],[206,64],[342,64+(end-66)*t]],main,3);
  if(u===999)line(c,[[206,64],[179,95]],'#f7ac9b',4);
  text(c,'incoming ray',63,111);text(c,u===999?'internal reflection':'exit ray',298,18);break;}
 case 'induction':{
  let angle=t*2*P*d*.45;for(let i=0;i<7;i++)ring(c,76+i*5,68,28,main,2);box(c,59,57,71,22,'#334657');c.save();c.translate(105,68);c.rotate(angle);box(c,-21,-7,21,14,'#e88d8d');box(c,0,-7,21,14,'#7bc8ec');c.restore();
  box(c,171,24,159,82,'#10282e',pale);line(c,[[178,65],[321,65]],muted,1);let pts=Array.from({length:144},(_,i)=>[178+i,65+Math.sin(i*d/25-angle)*clamp(v*2.4*t,0,31)]);line(c,pts,main,2.5);text(c,'coil',85,116);text(c,'voltage trace',250,118);break;}
 case 'circuit':{
  line(c,[[40,42],[300,42],[300,99],[40,99],[40,42]],pale,3);line(c,[[180,42],[180,99]],pale,2);box(c,25,59,30,28,main);line(c,[[36,72],[44,72]],'#193b3f',2);line(c,[[40,68],[40,76]],'#193b3f',2);
  box(c,165,57,30,26,'#c99857',pale);box(c,285,57,30,26,'#c99857',pale);text(c,'A',180,75,'#253641');text(c,'B',300,75,'#253641');
  for(let i=0;i<5;i++)dot(c,180,43+((i*11+t*v*3)%53),3,main);for(let i=0;i<5;i++)dot(c,300,43+((i*11+t*(u-v)*3)%53),3,main);
  text(c,a+'Ω',180,116);text(c,b+'Ω',300,116);text(c,d+'V',40,116);break;}
 case 'cantilever':{
  box(c,23,21,28,94,'#76909c');let len=180+a*90,bend=clamp(v*t*.7,0,55),points=Array.from({length:50},(_,i)=>{let x=i/49;return[50+len*x,50+bend*x*x]});line(c,[[50,50],[50+len,50]],muted,1);line(c,points,main,9);box(c,50+len-15,22+bend,30,24,'#e8b086');arrow(c,50+len,12+bend,0,10);text(c,'fixed',39,126);text(c,'tip load',50+len,97+bend*.25);break;}
 case 'springs':{
  let y=24,h=36+clamp(u*t*2.3,0,32);box(c,75,18,210,7,pale);if(d==='Series'){spring(c,180,y,h/2,main);spring(c,180,y+h/2,h/2,'#b9dff2')}else{spring(c,130,y,h,main);spring(c,230,y,h,'#b9dff2')}
  box(c,105,y+h,150,13,pale);box(c,152,y+h+13,56,19,main);text(c,'test load',180,Math.min(130,y+h+46));break;}
 case 'flywheel':{
  let r=25+b*35,ang=t*d*.55;ring(c,130,65,r,main,6);dot(c,130,65,7,pale);for(let i=0;i<6;i++){let a=ang+i*P/3;line(c,[[130,65],[130+Math.cos(a)*r,65+Math.sin(a)*r]],main,3)}
  box(c,220,105-75*clamp(v*t/20,0,1),17,75*clamp(v*t/20,0,1),main);box(c,264,105-75*clamp(u*t/4,0,1),17,75*clamp(u*t/4,0,1),'#a4dff0');
  text(c,'energy',227,121);text(c,'momentum',278,121);break;}
 case 'barge':{
  c.fillStyle='#3e8caa';c.fillRect(0,75,W,57);let y=65+clamp(v*t*.45,0,22),ww=115+a*50;box(c,180-ww/2,y-24,ww,32,'#be875e',pale);for(let i=0;i<Math.ceil(b/40);i++){let dx=180-ww/2+12+i*24;box(c,dx,y-42,20,18,main)}
  line(c,[[0,75],[360,75]],liquid,2);arrow(c,295,75,0,clamp(v*t*.8,0,40),golden);text(c,'waterline',45,71);text(c,'draft',295,126);break;}
 case 'venturi':{
  let throat=10+b*3,wide=18+a*2;let top=[[15,66-wide],[100,66-wide],[143,66-throat],[217,66-throat],[260,66-wide],[345,66-wide]],bot=top.map(([x,y])=>[x,132-y]);line(c,top,pale,3);line(c,bot,pale,3);
  for(let i=0;i<12;i++){let x=(i*28+t*140)%340+10;dot(c,x,59+Math.sin(i)*5,2.6,liquid)}arrow(c,148,66,64,0,main);text(c,'inlet',53,119);text(c,'throat',180,119);text(c,'outlet',306,119);break;}
 case 'mix':{
  for(const [x,vol,color] of [[40,a,'#7bc8f0'],[115,b,'#f7b07d']]){box(c,x,22,55,85,'#314b59',pale);box(c,x+4,103-vol*.26,47,vol*.26*(1-t*.45),color);arrow(c,x+28,112,76,0,main)}
  box(c,245,18,75,95,'#324b67',pale);box(c,249,109-v*.19*t,67,v*.19*t,'#b3c2b0');text(c,'cold',68,120);text(c,'warm',142,120);text(c,'mix',282,126);break;}
 case 'shadow':{
  let startX=180,startY=68,angle=(u-90)*P/180,r=clamp(v*40*t,0,55);
  for(let i=0;i<12;i++){let ang=i*P/6;line(c,[[180+Math.cos(ang)*52,68+Math.sin(ang)*52],[180+Math.cos(ang)*56,68+Math.sin(ang)*56]],pale,2)}
  ring(c,180,68,56,'#829b94',1);line(c,[[startX,startY],[startX+Math.cos(angle)*r,startY+Math.sin(angle)*r]],'#162c38',8);line(c,[[180,68],[180,68-a*34]],main,6);
  dot(c,48,27,14,golden);arrow(c,67,35,64,22,golden);text(c,'N',180,10);text(c,'S',180,130);text(c,'E',243,72);text(c,'W',116,72);break;}
 case 'diffraction':{
  const yy=66,spacing=clamp(u*t*2.1,7,49);dot(c,22,yy,7,main);line(c,[[30,yy],[125,yy]],main,2);for(let i=0;i<8;i++)line(c,[[128,25+i*12],[128,31+i*12]],pale,2);
  box(c,316,10,10,111,pale);for(let i=-2;i<=2;i++){let y=yy+i*spacing;if(y<14||y>116)continue;line(c,[[130,yy],[318,y]],main,i===0?3:1.5);dot(c,320,y,3.7,main)}text(c,'grating',128,127);text(c,'screen',315,127);break;}
 case 'belt':{
  let r1=12+a*2,r2=12+b*1.9,x1=101,x2=261;line(c,[[x1,66-r1],[x2,66-r2]],pale,4);line(c,[[x1,66+r1],[x2,66+r2]],pale,4);
  for(const [x,r,angle] of [[x1,r1,t*d*.06],[x2,r2,t*v*.06]]){ring(c,x,66,r,main,5);dot(c,x,66,4,pale);for(let i=0;i<4;i++){let ang=angle+i*P/2;line(c,[[x,66],[x+Math.cos(ang)*r,66+Math.sin(ang)*r]],main,3)}}
  text(c,'driver',101,125);text(c,'driven',261,125);break;}
 case 'turn':{
  let r=clamp(v*40,25,50),ang=t*P*1.5;ring(c,180,66,r,muted,2);let x=180+Math.cos(ang)*r,y=66+Math.sin(ang)*r;c.save();c.translate(x,y);c.rotate(ang+P/2);box(c,-14,-8,28,16,main);for(const [xx,yy] of [[-10,-10],[-10,9],[10,-10],[10,9]])box(c,xx-4,yy-2,8,4,'#163441');c.restore();arrow(c,180,66,x-180,y-66,pale);text(c,'turning radius',180,124);break;}
 }
}
