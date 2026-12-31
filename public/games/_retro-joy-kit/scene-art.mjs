// Original miniature illustrations. These consume simulation state only; no
// gameplay geometry, timers, randomness, rules or saves are changed here.
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const path=(c,f,fill,stroke,width=1)=>{c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke()}};
const poly=(c,pts,fill,stroke,width)=>path(c,p=>{p.moveTo(...pts[0]);for(let v of pts.slice(1))p.lineTo(...v);p.closePath()},fill,stroke,width);
const line=(c,x,y,X,Y,color,w=1)=>path(c,p=>{p.moveTo(x,y);p.lineTo(X,Y)},null,color,w);
const rr=(c,x,y,w,h,r,fill,stroke)=>path(c,p=>p.roundRect(x,y,Math.max(.1,w),Math.max(.1,h),Math.max(0,Math.min(r,w/2,h/2))),fill,stroke,1);
const ellipse=(c,x,y,rx,ry,fill,stroke,rot=0)=>path(c,p=>p.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU),fill,stroke,1);
const dot=(c,x,y,r,fill,stroke)=>ellipse(c,x,y,r,r,fill,stroke);
const gradient=(c,x,y,X,Y,stops)=>{let g=c.createLinearGradient(x,y,X,Y);for(let [p,color] of stops)g.addColorStop(p,color);return g};
const rad=(c,x,y,r,stops)=>{let g=c.createRadialGradient(x-r*.25,y-r*.28,.1,x,y,r);for(let [p,color] of stops)g.addColorStop(p,color);return g};
const scene=(c,a,b)=>{c.fillStyle=gradient(c,0,0,10,320,[[0,a],[1,b]]);c.fillRect(0,0,320,320)};
const text=(c,str,x,y,size=12,color='#fff',align='center')=>{c.font='800 '+size+'px system-ui,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)};
const label=(c,str,x,y,w,color='#102b3bdc',ink='#fff')=>{rr(c,x-w/2,y-9,w,18,7,color);text(c,str,x,y,10,ink)};
const object=(c,x,y,angle,f,scale=1)=>{c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);f();c.restore()};
const shadow=(c,x,y,rx,ry,a='#102d3b52')=>ellipse(c,x,y,rx,ry,a);
const cloud=(c,x,y,w=1,color='#fff9')=>object(c,x,y,0,()=>{ellipse(c,-15,2,15,7,color);ellipse(c,1,-5,16,12,color);ellipse(c,16,1,15,8,color)},w);
const wave=(c,x,y,w,amp,phase,col='#d7fbfa58')=>path(c,p=>{p.moveTo(x,y+Math.sin(phase)*amp);for(let i=3;i<=w;i+=3)p.lineTo(x+i,y+Math.sin(phase+i*.1)*amp)},null,col,1.2);
const star=(c,x,y,r,color)=>poly(c,Array.from({length:8},(_,i)=>[x+Math.cos(i*PI/4)*(i%2?r*.28:r),y+Math.sin(i*PI/4)*(i%2?r*.28:r)]),color);
const frame=(c,color='#f8f5d944')=>{path(c,p=>p.roundRect(2,2,316,316,12),null,color,1.25)};
function water(c,t,top=0,bottom=320,deep='#155371',light='#4aa0ac'){
 c.fillStyle=gradient(c,0,top,60,bottom,[[0,light],[.48,deep],[1,'#153f59']]);c.fillRect(0,top,320,bottom-top);
 c.save();c.beginPath();c.rect(0,top,320,bottom-top);c.clip();
 for(let i=0;i<29;i++){let x=((i*97+t*9*(i%2?1:-1))%390+390)%390-35,y=top+8+(i*67)%(Math.max(9,bottom-top-12));wave(c,x,y,18+i%5*6,1.8,t*2+i,'#c6f4e539')}
 c.restore();
}
function reed(c,x,y,sway=0){
 for(let i=0;i<5;i++){let dx=i*4-8,len=13+i%3*7;path(c,p=>{p.moveTo(x+dx*.5,y);p.quadraticCurveTo(x+dx,y-len*.6,x+dx+sway,y-len)},null,i%2?'#476d3f':'#84ac58',2.3);if(i%2)ellipse(c,x+dx+sway,y-len,2.4,5.5,'#9c6948',null,.15)}
}
function grass(c,x,y,color='#96b45a'){for(let i=0;i<3;i++)line(c,x+i*2,y,x+i*4-2,y-4-i%2*2,color,1.2)}
function flower(c,x,y,color='#fbd996'){for(let i=0;i<5;i++)dot(c,x+Math.cos(i*TAU/5)*3,y+Math.sin(i*TAU/5)*3,2.1,color);dot(c,x,y,1.8,'#9b6a36')}
function frog(c,x,y,hop,t){
 shadow(c,x,y+8,14,7);
 object(c,x,y-hop,0,()=>{ellipse(c,-10,7,7,5,'#4e9d61','#286b51',-.5);ellipse(c,10,7,7,5,'#4e9d61','#286b51',.5);ellipse(c,0,3,12,10,rad(c,0,3,12,[[0,'#d1ec8a'],[.55,'#69b76a'],[1,'#34816a']]),'#2c765b');dot(c,-7,-7,5.8,'#a3d976','#397f54');dot(c,7,-7,5.8,'#a3d976','#397f54');dot(c,-7,-8,2.8,'#ffffe6');dot(c,7,-8,2.8,'#ffffe6');dot(c,-7,-8,1.4,'#244944');dot(c,7,-8,1.4,'#244944');path(c,p=>{p.moveTo(-5,2);p.quadraticCurveTo(0,5,5,2)},null,'#326958',1.6);dot(c,-8,1,1.4,'#cee293');dot(c,8,1,1.4,'#cee293')});
}
function raft(c,x,y,type,speed,t){
 let bob=Math.sin(t*2+x*.035)*1.5,dir=Math.sign(speed);
 // Wake moves away from the bow in the opposite direction to travel.
 for(let k=0;k<3;k++)path(c,p=>{let a=x-dir*(43+k*8);p.moveTo(a,y-11-k*2);p.quadraticCurveTo(a-dir*(10+k*3),y,a,y+11+k*2)},null,'#b8f8ee67',1.4);
 object(c,x,y+bob,Math.sin(t*1.5+x*.02)*.025,()=>{
  shadow(c,0,6,42,16,'#063a4b68');
  if(type===1){ // a narrow, planked canoe: rounded pointed bow and stern
    path(c,p=>{p.moveTo(-42,0);p.bezierCurveTo(-29,-21,29,-21,42,0);p.bezierCurveTo(29,21,-29,21,-42,0);p.closePath()},gradient(c,0,-17,0,18,[[0,'#ffe2ac'],[.42,'#b87d48'],[1,'#7d4b35']]),'#744a38',1.5);
    path(c,p=>{p.moveTo(-33,0);p.quadraticCurveTo(0,-20,33,0);p.quadraticCurveTo(0,20,-33,0);p.closePath()},'#684b3c','#f5bc75',1.4);
    for(let i=-2;i<=2;i++)rr(c,i*12-2,-9,5,18,2,'#dcb17a','#a27045');
    line(c,-31,-3,31,-3,'#eac795',1);line(c,-31,3,31,3,'#bb925d',1);
    object(c,24,4,-.48,()=>{line(c,-13,0,15,0,'#dfb476',2);rr(c,9,-3,10,6,2,'#e9c88e')});
  }else if(type===2){ // bundled floating logs, rope lashings
    for(let i=0;i<4;i++){let ly=-12+i*8;rr(c,-41,ly,82,9,4,gradient(c,-30,ly,-30,ly+9,[[0,'#d4a36a'],[.5,'#ac774a'],[1,'#795740']]),'#72513b');ellipse(c,37,ly+4.5,3,3.7,'#e1b480','#8c5e42');line(c,-35,ly+3,30,ly+3,'#e4c2957a')}
    for(let x of [-23,22]){rr(c,x-2,-14,4,31,1,'#efe0b4','#9e855e');line(c,x-4,-11,x+4,-8,'#967954',1);line(c,x-4,7,x+4,10,'#967954',1)}
  }else{ // lush bound lily-pad raft, with visible veins and blossom
    for(let i=-1;i<=1;i++){let cx=i*25;path(c,p=>{p.moveTo(cx+1,0);p.arc(cx,0,19,.22,TAU-.22);p.closePath()},gradient(c,cx,-18,cx,18,[[0,'#add76e'],[1,'#399167']]),'#387e58',1.5);for(let a of [-2.1,-1.1,1.1,2.1])line(c,cx,0,cx+Math.cos(a)*15,Math.sin(a)*15,'#d7e99776',.8)}
    flower(c,-23,-8,'#ffb5d1');
  }
 });
}
function reeds(c,s,t,animate){
 scene(c,'#b9d59a','#649a63');
 // Real collision lanes: river occupies rows 1–3; bank rows 0,4,5 remain broad.
 water(c,t,65,208,'#246a82','#5caeb0');
 for(let y of [65,208]){line(c,0,y,320,y,'#e5d6a0',6);line(c,0,y+(y===65?3:-3),320,y+(y===65?3:-3),'#b5cba28a',1.6)}
 for(let i=0;i<32;i++){let x=10+(i*73)%300,y=i%2?19+(i*13)%38:221+(i*43)%92;grass(c,x,y,'#477e51a0');if(i%7===0)flower(c,x,y-4,'#ffe0a0')}
 for(let i=0;i<9;i++){let x=12+i*41;reed(c,x,61,Math.sin(t*2+i)*2);reed(c,x+13,222,Math.sin(t*2+i+.7)*2)}
 for(let i=0;i<9;i++)ellipse(c,12+i*39,288+Math.sin(i*1.4)*10,11,5,'#e8d5a777','#76915f83');
 for(let r of s.rafts){let y=42+r.row*47;for(let i=-1;i<4;i++)raft(c,r.offset+i*110,y,r.row-1,r.speed,t)}
 let p=s.p,y=42+p.row*47,hop=animate&&s.cool>0?Math.sin(clamp(s.cool/.2,0,1)*PI)*7:0,river=p.row>=1&&p.row<=3;
 if(river&&s.cool>0&&animate){for(let i=0;i<3;i++){let r=7+i*5;ellipse(c,p.x,y+9,r,r*.34,'#ffffff00','#d0f8e2a0')}}
 frog(c,p.x,y,hop,t);if(s.progress===0)label(c,'FAR BANK',160,16,78,'#285a49b0','#edffe4');frame(c);
}
function goldfish(c,f,t,colors){
 let dir=f.v>0?1:-1,col=colors[f.color];
 shadow(c,f.x,f.y+4,23,10,'#0c3d5260');
 object(c,f.x,f.y,Math.sin(t*4+f.y)*.06,()=>{c.scale(dir,1);
  let wag=Math.sin(t*8+f.y)*4;path(c,p=>{p.moveTo(-12,0);p.quadraticCurveTo(-24,-3,-26,-13+wag);p.quadraticCurveTo(-34,0,-26,12-wag);p.quadraticCurveTo(-22,3,-12,0);p.closePath()},col[1],col[2],1);ellipse(c,0,0,18,10,gradient(c,0,-10,0,10,[[0,col[0]],[.65,col[1]],[1,col[2]]]),col[2]);ellipse(c,-4,-2,5,9,col[0],null,-.4);ellipse(c,1,6,6,4,col[1],col[2],.5);
  for(let x=-9;x<=5;x+=7)path(c,p=>{p.arc(x,0,4,-.9,.9)},null,'#fff6d255',.8);
  dot(c,12,-2,3,'#fcfbdd');dot(c,13,-2,1.6,'#273d40');line(c,18,2,16,2,col[2],1.2);
 });
}
function koiPond(c,s,t){
 water(c,t,0,320,'#285b67','#487d83');
 // Ornamental leaves stay at edges, never look like selectable fish.
 for(let i=0;i<14;i++){let x=i%2?8:312,y=18+i*23;path(c,p=>{p.moveTo(x,y);p.arc(x,y,13,0.2,TAU-.3);p.closePath()},'#78b77a90','#c0d39b65',1);if(i%4===0)flower(c,x,y,'#eab4d2')}
 let cs=[['#ffd488','#ee9361','#ae5940'],['#fff1bc','#f7d775','#b89444'],['#c7ffeb','#7dcfc9','#3d9d9a']];
 for(let f of s.fish){if(Math.abs(f.v)>0)wave(c,f.x-Math.sign(f.v)*22-6,f.y+3,13,1.4,t*3,'#b5f7e471');goldfish(c,f,t,cs)}
 rr(c,70,10,180,29,12,'#133d4bd9','#c6f9e16a');text(c,'FIND THIS KOI',126,25,10,'#e4f3db');goldfish(c,{x:218,y:25,v:1,color:s.want},0,cs);frame(c);
}
function pearl(c,x,y,r=13){dot(c,x,y,r+4,'#b5eef51c','#cfeaff9b');dot(c,x,y,r,rad(c,x,y,r,[[0,'#fff'],[.36,'#fff2d9'],[.73,'#c4c9f3'],[1,'#7289ad']]));ellipse(c,x-r*.35,y-r*.38,r*.28,r*.16,'#fff',null,-.5)}
function diver(c,x,y,angle,t){
 object(c,x,y,angle,()=>{rr(c,-8,-9,17,15,6,'#c2cdd4','#304b67');rr(c,-11,-5,9,17,4,'#efb65a','#995c34');line(c,-6,-7,-6,8,'#f9d18b',2);ellipse(c,4,0,10,7,'#384b6b','#dce4e5');dot(c,13,-1,7,'#ffcb98','#b87c5a');rr(c,10,-5,10,7,2,'#89c8d5','#2c536c');dot(c,17,-2,1.8,'#d6fbfc');let flutter=Math.sin(t*9)*4;poly(c,[[-8,-3],[-23,-7+flutter],[-23,0+flutter],[-10,3]],'#e0ad66','#624c44');poly(c,[[-8,4],[-24,5-flutter],[-22,13-flutter],[-8,9]],'#e0ad66','#624c44');line(c,2,2,6,8,'#f0c18b',3)});
}
function underwater(c,s,t){
 scene(c,'#5eacbd','#103e65');for(let i=0;i<5;i++)poly(c,[[30+i*62,0],[57+i*62,0],[100+i*51,270],[60+i*51,270]],'#d9f1bc0d');
 for(let i=0;i<22;i++){let y=((i*79-t*14)%320+320)%320,x=12+(i*47)%297;dot(c,x,y,1.8+i%3,'#d4ffff17','#b4ecf73f')}
 for(let i=0;i<8;i++){let x=10+i*45;for(let k=0;k<3;k++)path(c,p=>{p.moveTo(x+k*4,320);p.quadraticCurveTo(x+Math.sin(t+i+k)*14,285,x+Math.sin(t+i)*8+k*5,267+k*8)},null,['#43b6a278','#7fb99b7c','#4a9fa17e'][k],3)}
 pearl(c,s.pearl.x,s.pearl.y,12);
 for(let j of s.jellies){let x=j.x,y=j.y,bob=Math.sin(t*3+x)*2;for(let k=-2;k<=2;k++)path(c,p=>{p.moveTo(x+k*5,y+6);p.quadraticCurveTo(x+k*6+Math.sin(t*5+k)*6,y+16,x+k*5,y+24)},null,'#edbef4bd',1.9);path(c,p=>{p.moveTo(x-12,y+6);p.bezierCurveTo(x-14,y-13+bob,x+14,y-13+bob,x+12,y+6);p.quadraticCurveTo(x,y+12,x-12,y+6);p.closePath()},gradient(c,x,y-12,x,y+8,[[0,'#fde1ff'],[1,'#bd78bd91']]),'#f9c3ffbd',1.2);ellipse(c,x-4,y-4,4,2,'#fff8')}
 let a=Math.atan2(s.ty-s.p.y,s.tx-s.p.x);if(Math.hypot(s.tx-s.p.x,s.ty-s.p.y)<2)a=-PI/2;diver(c,s.p.x,s.p.y,a,t);
 rr(c,12,12,106,19,8,'#0f3c53c9');rr(c,18,18,94,7,3,'#213f50');rr(c,18,18,94*clamp(s.air,0,1),7,3,'#b1ffe4');text(c,'AIR',128,23,9,'#d9f9ef');frame(c)
}
function bird(c,x,y,v,t,animate){
 let angle=clamp(v*.003,-.5,.65);object(c,x,y,angle,()=>{let flutter=animate?Math.sin(t*14)*8:0;poly(c,[[-13,3],[-24,-4],[-24,8],[-11,8]],'#b47748','#80583c');ellipse(c,-4,1,14,9,gradient(c,0,-9,0,9,[[0,'#e8b985'],[1,'#ac714b']]),'#855d42');ellipse(c,-1,5,10,5,'#ffe8ba');path(c,p=>{p.moveTo(-7,2);p.quadraticCurveTo(-9,-12+flutter,-24,-4+flutter);p.quadraticCurveTo(-18,11,-7,2);p.closePath()},'#845935','#e6bb83',1.1);dot(c,9,-4,8,'#ca935a','#875a40');ellipse(c,11,0,4,3,'#f9e0b5');poly(c,[[15,-5],[22,-2],[15,0]],'#f1c467','#bf8c40');dot(c,12,-5,2.6,'#fffbe8');dot(c,13,-5,1.4,'#303b32')})
}
function sparrow(c,s,t,animate){
 scene(c,'#8ad2db','#fff2c0');for(let i=0;i<5;i++)cloud(c,((42+i*93-t*6)%420+420)%420-50,25+i%2*24,.8,'#fffa');
 for(let j=0;j<3;j++)path(c,p=>{p.moveTo(0,267+j*23);for(let i=0;i<=320;i+=16)p.lineTo(i,235+j*20+Math.sin(i*.03+j)*17);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},['#b5c894','#81ab75','#60965a'][j]);
 const gap=134-Math.min(22,s.stage*.10),hedge=(x,y,h)=>{if(h<=0)return;rr(c,x,y,32,h,7,gradient(c,x,y,x+32,y,[[0,'#81b960'],[1,'#377d52']]),'#548652');c.save();c.beginPath();c.rect(x,y,32,h);c.clip();for(let j=y+5;j<y+h;j+=13)for(let i=0;i<3;i++)dot(c,x+5+i*11,j+Math.sin(i+j)*3,6,['#a7ce6e','#559858','#91bc69'][i]);c.restore();for(let j=y+12;j<y+h-3;j+=29)flower(c,x+8,j,'#f0d583')};
 hedge(s.archX-16,10,Math.max(2,s.gap-gap/2-10));hedge(s.archX-16,s.gap+gap/2,Math.max(1,310-s.gap-gap/2));
 bird(c,70,s.y,s.v,t,animate);frame(c,'#fff9')
}
function skier(c,x,y,lean){
 object(c,x,y,lean,()=>{shadow(c,4,10,16,12,'#5e89ad35');for(let d of [-1,1]){rr(c,d*8-3,-8,6,35,3,'#2d969f','#176375');line(c,d*8,-4,d*8,19,'#9de8e6',1);line(c,d*7,-7,d*17,15,'#425e7c',2.3);dot(c,d*17,15,3,'#6d9bb5')};ellipse(c,0,3,10,14,'#e76752','#a74b45');rr(c,-9,-1,18,4,2,'#fff2d5');dot(c,0,-10,7,'#fdd6a8','#6a7185');ellipse(c,0,-12,8,5,'#335b81');rr(c,-5,-11,10,3,1,'#b3e6f7')})
}
function alpine(c,s,t,animate){
 scene(c,'#b6d8ec','#f2fbfc');poly(c,[[0,45],[32,1],[70,70],[102,13],[152,69],[190,3],[245,63],[280,6],[320,48],[320,113],[0,113]],'#9fbdcf');
 poly(c,[[0,45],[32,1],[45,31],[32,25],[20,38],[70,70],[102,13],[118,39],[103,35],[89,51],[152,69],[190,3],[207,38],[190,31],[177,43],[245,63],[280,6],[295,31],[280,23],[270,41],[320,48],[320,85],[0,85]],'#f5fbff');
 for(let i=0;i<12;i++){let y=((i*41+t*50)%320+320)%320;line(c,20,y,300,y-4,'#6cadd71c',1);let x=i%2?12:308;poly(c,[[x,y-10],[x-8,y+6],[x+8,y+6]],'#6894a4','#467580');poly(c,[[x,y-14],[x-5,y-4],[x+5,y-4]],'#d8f5f8')}
 let x=s.gateX,y=s.gateY;for(let d of [-1,1]){let gx=x+d*s.w/2;line(c,gx,y-14,gx,y+14,'#336888',3);poly(c,[[gx,y-14],[gx-d*17,y-11],[gx,y-3]],'#dc625e','#a13d43')}
 line(c,x-s.w/2,y+10,x+s.w/2,y+10,'#51b9c15e',2);
 let lean=clamp((s.tx-s.x)*.012,-.4,.4);for(let d of [-1,1])wave(c,s.x+d*8-8,277,18,2,t*3,'#fff9');skier(c,s.x,250,lean);frame(c,'#548da853')
}
function basketball(c,x,y,rot){object(c,x,y,rot,()=>{dot(c,0,0,13,rad(c,0,0,13,[[0,'#ffce73'],[.45,'#ed983b'],[1,'#be572e']]),'#7e432c');path(c,p=>{p.moveTo(-12,0);p.quadraticCurveTo(0,4,12,0);p.moveTo(0,-13);p.quadraticCurveTo(-3,0,0,13);p.moveTo(-9,-9);p.bezierCurveTo(9,-6,9,6,-9,9)},null,'#8c4b2b',1.3);for(let i=0;i<7;i++)dot(c,-5+(i*4)%12,-7+(i*3)%12,.5,'#854d2a98')})}
function court(c,s,t,animate){
 scene(c,'#382c5d','#ffa57b');dot(c,250,62,29,'#ffe1ab');for(let i=0;i<12;i++){let x=i*29,y=126-(i*37)%67;rr(c,x,y,26,160-y,2,'#6a465f');for(let j=y+7;j<149;j+=12)if(i%3!==0)rr(c,x+6,j,4,5,1,'#f7c07e84')}
 poly(c,[[47,155],[273,155],[320,320],[0,320]],gradient(c,0,150,0,320,[[0,'#c4866f'],[1,'#efa878']]));for(let i=0;i<12;i++)line(c,48+i*20,155,-8+i*31,320,'#925e5358');for(let y=171;y<320;y+=22)line(c,0,y,320,y,'#905c4538');
 path(c,p=>{p.moveTo(10,290);p.lineTo(310,290);p.moveTo(95,290);p.lineTo(120,182);p.lineTo(200,182);p.lineTo(225,290)},null,'#fff2c2d4',2.5);path(c,p=>p.ellipse(160,263,98,42,0,PI,TAU),null,'#fff2c2bc',2.5);
 let x=s.hoop;line(c,x+29,90,x+29,168,'#694455',5);rr(c,x-34,65,68,43,4,gradient(c,x-30,65,x+30,107,[[0,'#fff5e8'],[1,'#c6c7df']]),'#ffffff');rr(c,x-18,79,36,23,2,'#faf6f6b1','#a75854');ellipse(c,x,105,25,4,'#9e4f44','#ffb356');
 let sway=animate&&s.flight?Math.sin(t*13)*1.3:0;for(let i=-2;i<=2;i++){line(c,x+i*10,108,x+i*7+sway,132,'#fff4dc',1.3);line(c,x+i*10,108,x+(i-1)*7+sway,132,'#fce2c68c',1)}ellipse(c,x+sway,132,14,2,'#ffffff00','#fff1db');
 shadow(c,s.ball.x,286,Math.max(4,14-s.ball.y*.02),4,'#784e4e48');basketball(c,s.ball.x,s.ball.y,animate&&s.flight?t*5:0);frame(c);
}
function curling(c,s,t){
 scene(c,'#6fabbc','#badde8');rr(c,12,8,296,304,9,gradient(c,0,0,320,320,[[0,'#f9ffff'],[.5,'#d8edf4'],[1,'#b7e0ec']]),'#f6fdff');for(let i=0;i<30;i++)line(c,15+(i*57)%290,12+(i*83)%295,29+(i*57)%290,15+(i*83)%295,'#79b8d034',.8);
 let {x,y}=s.target;for(let [r,col] of [[48,'#4597cf'],[36,'#f9ffff'],[24,'#e38584'],[8,'#fff3c3']])dot(c,x,y,r,col);line(c,x-54,y,x+54,y,'#29587540');line(c,x,y-54,x,y+54,'#29587540');
 line(c,20,247,300,247,'#75a9c6',2);rr(c,149,290,22,14,2,'#5b788e');let p=s.p;shadow(c,p.x,p.y+6,16,13,'#4167823b');dot(c,p.x,p.y,15,rad(c,p.x,p.y,15,[[0,'#e5eeed'],[.6,'#aab9bf'],[1,'#667f89']]),'#536d79');for(let i=0;i<16;i++)dot(c,p.x-10+(i*7)%21,p.y-9+(i*13)%19,.7,'#627d8755');object(c,p.x,p.y,s.rolling?t*2:0,()=>{rr(c,-10,-4,20,8,3,'#d9655d','#9b4047');rr(c,-4,-6,8,12,2,'#f89d83','#a34e49')});frame(c,'#fff8')
}
function glassBreaker(c,s,t){
 scene(c,'#302941','#1a2c48');dot(c,160,147,100,'#cab4fe12');for(let i=0;i<28;i++)star(c,(i*71)%320,(i*47)%320,1.4+i%3,'#f8d9a06b');
 path(c,p=>{p.moveTo(8,104);p.lineTo(8,19);p.quadraticCurveTo(160,-18,312,19);p.lineTo(312,104)},null,'#c49c71b4',4);line(c,14,102,306,102,'#c49c7160',2);
 for(let r of s.bricks)if(r.live){let {x,y,color}=r;rr(c,x,y,42,18,4,color,'#eed7af');poly(c,[[x+2,y+2],[x+38,y+2],[x+25,y+8],[x+2,y+15]],'#fff4');line(c,x+23,y+3,x+13,y+15,'#44365088',.8);line(c,x+21,y+5,x+36,y+12,'#44365088',.8);dot(c,x+35,y+6,1.5,'#fff8')}
 else {rr(c,r.x,r.y,42,18,4,'#ffffff03','#dbc8ff12')}
 rr(c,s.x-40,285,80,12,6,gradient(c,0,285,0,297,[[0,'#ffedac'],[1,'#b97f43']]),'#f6d397');line(c,s.x-29,288,s.x+29,288,'#fff2d7',1);dot(c,s.ball.x,s.ball.y,7,rad(c,s.ball.x,s.ball.y,9,[[0,'#fff'],[.38,'#ffdc89'],[1,'#f98368']]));if(t){let b=s.ball;for(let i=1;i<=4;i++)dot(c,b.x-b.vx*.021*i,b.y-b.vy*.021*i,Math.max(1,5-i),'#f9ae7345')};frame(c)
}
function rooftop(c,s,t,animate){
 scene(c,'#22334d','#8e6375');dot(c,248,54,26,'#fff0bc');for(let i=0;i<23;i++)dot(c,(i*71)%320,8+(i*41)%126,1,'#fff2bd96');
 for(let layer=0;layer<2;layer++){let shift=animate?t*(4+layer*8):0;for(let i=-1;i<9;i++){let x=((i*50-shift)%450+450)%450-50,y=164-layer*9+(i*27%61);rr(c,x,y,43,250-y,1,layer?'#51445e':'#43566a');poly(c,[[x-3,y],[x+20,y-17],[x+45,y]],layer?'#443e55':'#3a4a63');for(let j=y+13;j<245;j+=22){rr(c,x+8,j,8,12,2,'#dba96f88');rr(c,x+25,j,8,12,2,'#ebc27d77')}}}
 rr(c,0,247,320,73,1,'#755366');for(let j=0;j<5;j++)for(let i=-1;i<12;i++){let x=i*30+j%2*15,y=249+j*15;rr(c,x,y,29,13,2,['#6d4b5f','#87606a','#a17273'][j%3],'#5e485a')};line(c,0,247,320,247,'#e5b08b',3);
 rr(c,s.ob-14,247-s.height,28,s.height,4,'#aa7461','#633f48');for(let y=252-s.height;y<247;y+=9)line(c,s.ob-12,y,s.ob+12,y,'#e5a58a78',1);rr(c,s.ob-18,242-s.height,36,8,3,'#d5a277','#845c57');
 let x=70,y=s.y,leg=animate&&y>=230?Math.sin(t*18)*6:0;shadow(c,x,245,17,4,'#422f5355');object(c,x,y,0,()=>{path(c,p=>{p.moveTo(-8,1);p.quadraticCurveTo(-25,-11,-28,5);p.quadraticCurveTo(-22,12,-7,5)},'#c68052','#754c47');ellipse(c,-25,3,6,4,'#fff2d0');ellipse(c,-3,2,12,8,'#d28e59','#8d5749');ellipse(c,3,4,8,5,'#fff0c8');for(let i of [-1,1])line(c,i*5,6,i*5+leg*i,13,'#7c524a',3);dot(c,10,-5,9,'#e2a164','#875749');poly(c,[[4,-10],[5,-20],[12,-13]],'#d28b58','#805247');poly(c,[[12,-10],[17,-20],[20,-8]],'#d28b58','#805247');ellipse(c,16,0,6,4,'#fff0cd');dot(c,18,0,1.8,'#493f4c');dot(c,13,-5,1.7,'#433b46')});frame(c);
}
function tracks(c,s,t){
 scene(c,'#b4c991','#5f956e');for(let i=0;i<25;i++)grass(c,(i*73)%320,20+(i*61)%300,'#6f955b');
 let cs=['#dc7463','#e4b759','#58b0ab'],xs=[53,160,267];
 const rail=(x,y,X,Y,highlight=false)=>{let len=Math.hypot(X-x,Y-y),nx=(Y-y)/len*5,ny=-(X-x)/len*5;for(let i=0;i<len;i+=12){let f=i/len,px=x+(X-x)*f,py=y+(Y-y)*f;line(c,px-nx*1.6,py-ny*1.6,px+nx*1.6,py+ny*1.6,'#83694d',3)}for(let d of [-1,1])line(c,x+d*nx,y+d*ny,X+d*nx,Y+d*ny,highlight?'#ffebb0':'#567176',2.3)};
 rail(160,0,160,112,true);for(let i=0;i<3;i++){let x=xs[i];rail(160,112,x,256,i===s.route);rr(c,x-35,257,70,52,4,cs[i],'#4b6d67');poly(c,[[x-41,258],[x,236],[x+41,258]],'#526e65','#35544f');rr(c,x-24,267,48,42,3,'#38554c');for(let d=-2;d<=2;d++)line(c,x+d*8,270,x+d*8,304,'#80a28a6e',1);dot(c,x+25,264,4,i===s.route?'#e9ff95':'#afac84')}
 let y=s.y,x=160; // model's car remains centered until it reaches junction
 object(c,x,y,0,()=>{shadow(c,0,5,15,22);rr(c,-15,-22,30,44,5,'#39575b','#21393c');for(let k of [-1,1])for(let j of [-1,1])rr(c,k*14-2,j*12-4,5,8,1,'#38464c');rr(c,-12,-20,24,29,4,cs[s.color],'#f9e3b094');rr(c,-9,-17,18,12,3,'#e8efdf','#71928c');rr(c,-9,12,18,8,3,'#d8be8a');line(c,-11,5,11,5,'#f6e6bc',2);dot(c,-9,-20,2.3,'#ffe7a0');dot(c,9,-20,2.3,'#ffe7a0')});label(c,'SWITCH',160,230,62,'#435c4bc9','#ffeaba');frame(c)
}
function space(c,t,a,b){scene(c,a,b);for(let i=0;i<48;i++){let x=(i*73+17)%320,y=(i*89+23)%320;dot(c,x,y,.6+i%3*.45,i%5===0?'#fff3c4b0':'#c9e5ff60')};for(let i=0;i<4;i++)star(c,(31+i*83)%320,18+(i*91)%285,2+Math.sin(t*2+i)*.5,'#f7e8dca6')}
function meteor(c,s,t){
 space(c,t,'#101c37','#383057');let moon=rad(c,160,160,40,[[0,'#e6deca'],[.57,'#9facba'],[1,'#52627e']]);dot(c,160,160,40,moon,'#d1dcde');for(let [x,y,r] of [[146,147,8],[178,172,12],[164,132,5],[139,176,6],[185,146,4]]){dot(c,x,y,r,'#62768e','#b0bec780');ellipse(c,x+1,y+1,r*.7,r*.52,'#778aa0')}
 const arc=(r,w,col,a,b)=>path(c,p=>p.arc(160,160,r,a,b),null,col,w);
 arc(61,15,'#e9ca6960',s.angle-.55,s.angle+.55);arc(60,7,'#ffe6a0',s.angle-.55,s.angle+.55);arc(61,2,'#fff8de',s.angle-.55,s.angle+.55);
 let x=160+Math.cos(s.dest)*s.r,y=160+Math.sin(s.dest)*s.r;object(c,x,y,s.dest,()=>{poly(c,[[1,-7],[33,-6],[54,0],[33,6],[1,8]],gradient(c,0,0,54,0,[[0,'#ffdb9d'],[.3,'#ed8466b5'],[1,'#ff786200']]));poly(c,[[-10,-4],[-4,-10],[6,-8],[10,-1],[6,9],[-5,8],[-10,3]],'#a97769','#ffb285');poly(c,[[-7,-4],[-1,-8],[5,-5],[1,0]],'#edb187')});frame(c);
}
function spacecraft(c,x,y,angle,t){object(c,x,y,angle,()=>{shadow(c,-3,3,14,7);poly(c,[[-12,-8],[-4,-12],[11,-6],[15,0],[11,6],[-4,12],[-12,8]],gradient(c,0,-12,0,12,[[0,'#fff6dc'],[.55,'#a8cacc'],[1,'#567281']]),'#4b7185');rr(c,-8,-7,5,14,2,'#8eabb6');ellipse(c,5,0,7,6,'#4c8db1','#d1eef1');ellipse(c,7,-2,3,2,'#d4f5ff');dot(c,-10,-7,2,'#f2c67a');dot(c,-10,7,2,'#f2c67a');if(t){poly(c,[[-13,-5],[-25-Math.sin(t*16)*4,0],[-13,5]],'#70d4e6a0');poly(c,[[-13,-2],[-20,0],[-13,2]],'#fff5b0')}})}
function orbit(c,s,t,animate){
 space(c,t,'#142c4d','#3b466b');let p=s.p,d=s.t;dot(c,294,23,61,'#cad6ed20','#d0e6ff42');for(let i=0;i<3;i++)path(c,q=>q.ellipse(294,23,70+i*11,14+i*5,-.35,0,TAU),null,'#e4d5ec24',1.5);
 object(c,d.x,d.y,.1,()=>{dot(c,0,0,28,'#56748e','#cbdce0');dot(c,0,0,22,'#253d54','#6eb3be');dot(c,0,0,14,'#172b43','#f7dda0');for(let i=0;i<8;i++)object(c,Math.cos(i*TAU/8)*23,Math.sin(i*TAU/8)*23,i*TAU/8,()=>rr(c,-3,-2,6,4,1,'#e5cb98'));for(let i of [-1,1]){rr(c,i*35-7,-11,14,22,2,'#6d9cac','#a4ccda');for(let j=-2;j<2;j++)line(c,i*35-5,j*5,i*35+5,j*5,'#d0f4f37a')}});
 path(c,q=>{q.moveTo(p.x,p.y);q.lineTo(s.tx,s.ty)},null,'#bce9ff4d',1.2);let angle=Math.atan2(s.ty-p.y,s.tx-p.x);spacecraft(c,p.x,p.y,angle,animate&&Math.hypot(p.vx,p.vy)>8?t:0);frame(c);
}
function lantern(c,x,y,col,shape,t=0){
 object(c,x,y,0,()=>{let glow=rad(c,0,0,24,[[0,col+'88'],[1,col+'00']]);dot(c,0,0,24,glow);rr(c,-5,-20,10,4,2,'#d4b179');path(c,p=>{p.moveTo(-10,-15);p.quadraticCurveTo(-17,0,-10,15);p.quadraticCurveTo(0,18,10,15);p.quadraticCurveTo(17,0,10,-15);p.closePath()},gradient(c,-12,-15,12,15,[[0,'#fff7e3'],[.45,col],[1,'#a46c78']]),'#f8db9c',1.2);for(let j of [-6,0,6])path(c,p=>{p.moveTo(j*.7,-14);p.quadraticCurveTo(j*1.6,0,j*.7,14)},null,'#9d6d7760',1);rr(c,-8,14,16,4,2,'#c99c63');line(c,0,18,Math.sin(t*5)*2,25,'#f7cb80',1.2);if(shape)text(c,shape,0,0,14,'#633f4c')})
}
function bastion(c,s,t){
 scene(c,'#22283f','#545161');dot(c,50,45,26,'#fff0b9');for(let i=0;i<18;i++)star(c,(i*71)%320,12+(i*37)%190,1.5,'#ffecb76e');
 for(let i=0;i<3;i++){let x=53+i*107;rr(c,x-36,10,72,278,9,'#676273','#aab0bb76');for(let y=14;y<275;y+=17){line(c,x-35,y,x+35,y,'#2f384b60');line(c,x-10+(y%2)*20,y,x-10+(y%2)*20,y+17,'#37405444')}if(s.towers.includes(i)){rr(c,x-24,235,48,40,4,'#886e53','#d5bd95');poly(c,[[x-28,238],[x,222],[x+28,238]],'#d4a875','#896f5d');lantern(c,x,248,'#fbd67e','',t);if(s.flash[i]>0){let g=gradient(c,x,32,x,252,[[0,'#fff3a910'],[1,'#ffe78e9a']]);poly(c,[[x-18,32],[x+18,32],[x+5,252],[x-5,252]],g);line(c,x,242,x,36,'#ffeabd78',3)}}else{rr(c,x-20,239,40,31,5,'#465468','#d9d2bf75');text(c,'+',x,254,23,'#ded4bb')}rr(c,x-36,287,72,22,5,'#ab845d','#f1ce98');for(let d=-2;d<=2;d++)line(c,x+d*12,289,x+d*12,306,'#6f5b58')}
 for(let m of s.mobs)if(m.alive&&m.y>8){let x=53+m.lane*107,y=m.y;shadow(c,x,y+8,13,7);path(c,p=>{p.moveTo(x-13,y+11);p.quadraticCurveTo(x-18,y-15,x,y-16);p.quadraticCurveTo(x+18,y-15,x+13,y+11);p.lineTo(x+7,y+6);p.lineTo(x,y+13);p.lineTo(x-6,y+7);p.closePath()},'#58486f','#c4a9d285',1.3);dot(c,x-5,y-4,2.4,'#ffe9a4');dot(c,x+5,y-4,2.4,'#ffe9a4');rr(c,x-13,y-22,26,4,2,'#222e46');rr(c,x-13,y-22,Math.min(26,m.hp*8),4,2,'#c5efbd')};frame(c)
}
function serpent(c,s,t){
 scene(c,'#375e55','#214748');for(let i=0;i<100;i++){let x=i%10*28+34,y=Math.floor(i/10)*28+34;rr(c,x-13,y-13,26,26,3,i%2?'#4b80685a':'#739c7360','#b0cb8f27');if(i%9===0)poly(c,[[x-7,y+9],[x-1,y+4],[x+6,y+9]],'#254e494a')}
 let fx=s.food%10*28+34,fy=Math.floor(s.food/10)*28+34;object(c,fx,fy,t*.6,()=>{dot(c,0,0,11,'#e4cd6d31');poly(c,[[0,-11],[9,-2],[6,9],[-6,9],[-9,-2]],'#ffbd82','#ffe7ab');poly(c,[[0,-11],[4,-1],[0,9],[-4,-1]],'#ffefd2');line(c,-5,-1,5,-1,'#b47872',1.2)});
 const pos=i=>({x:i%10*28+34,y:Math.floor(i/10)*28+34});
 for(let i=s.body.length-1;i>0;i--){let p=pos(s.body[i]),q=pos(s.body[i-1]);line(c,p.x,p.y,q.x,q.y,'#387a5e',22);dot(c,p.x,p.y,11,rad(c,p.x,p.y,12,[[0,'#c7e9a1'],[.65,'#7bb58b'],[1,'#4c896e']]),'#3c7562');line(c,p.x-6,p.y-2,p.x+6,p.y-2,'#d7ebb276',2)}
 let p=pos(s.body[0]);object(c,p.x,p.y,s.dir*PI/2-PI/2,()=>{ellipse(c,0,0,14,11,'#c5e6a2','#477d61');ellipse(c,-4,-5,4,3,'#ebf6c5');dot(c,6,-5,2.8,'#ffffd9');dot(c,6,5,2.8,'#ffffd9');dot(c,7,-5,1.5,'#29493c');dot(c,7,5,1.5,'#29493c');line(c,13,0,16,0,'#e19d9a',1.5)});frame(c)
}
function crate(c,x,y,w,h,col='#d69b5e'){
 if(w<=0||h<=0)return;rr(c,x,y,w,h,3,gradient(c,x,y,x,y+h,[[0,'#f9d89b'],[.6,col],[1,'#af7650']]),'#855b43');if(w>14){line(c,x+3,y+3,x+w-3,y+3,'#ffeecc',1);for(let q=7;q<w-4;q+=14)line(c,x+q,y+3,x+q,y+h-3,'#96673b73',1);if(w>28){rr(c,x+w/2-9,y+h/2-4,18,8,2,'#8c664975');text(c,'H',x+w/2,y+h/2,7,'#fff1c8')}}}
function hoist(c,s,t){
 scene(c,'#edc88c','#996a54');for(let y=60;y<320;y+=45)line(c,0,y,320,y,'#a2795a5c',2);for(let x=20;x<320;x+=38)line(c,x,0,x+8,285,'#a2795a3c',2);
 // Gantry, rolling trolley, pulleys and rope tracking crate motion.
 for(let x of [15,305]){rr(c,x-5,5,10,280,3,'#786e60','#bfa17b');for(let i=0;i<9;i++)line(c,x-4,15+i*28,x+4,25+i*28,'#e6b97d70',1)}
 rr(c,7,8,306,13,4,'#655f56','#f0cf9f');for(let x=15;x<315;x+=12)line(c,x,10,x+8,19,'#eab86b',3);rr(c,s.x-13,8,26,13,3,'#d7b176','#705e4e');dot(c,s.x-8,21,4,'#544e4b');dot(c,s.x+8,21,4,'#544e4b');line(c,s.x,24,s.x,36,'#4b4743',2);dot(c,s.x,36,4,'#c29256','#594c45');
 rr(c,28,285,264,19,3,'#756957','#c3ad83');for(let x=33;x<290;x+=18)line(c,x,289,x,301,'#bda784');let height=Math.min(23,240/s.stack.length);for(let i=0;i<s.stack.length;i++){let b=s.stack[i];crate(c,b.x-b.w/2,285-(i+1)*height,b.w,height-1,i%2?'#e2ac6a':'#cf985f')};crate(c,s.x-s.w/2,37,s.w,23,'#e3ae6c');frame(c)
}
function prism(c,s,t){
 scene(c,'#29203c','#5c466e');let cs=['#f09ba9','#f4d082','#7ed8c8'],sh=['●','◇','▲'];for(let i=0;i<3;i++){let x=53+i*107;poly(c,[[x-27,9],[x+27,9],[x+40,245],[x-40,245]],'#75618b4d','#c6afd260');for(let y=21;y<248;y+=27)line(c,x-32,y,x+32,y,'#cfbce32d');rr(c,x-39,252,78,46,9,gradient(c,0,252,0,298,[[0,cs[i]],[1,'#816181']]),'#f7e5ca');text(c,sh[i],x,274,22,'#493f58')};line(c,10,252,310,252,'#fff5d2',3);if(Math.abs(s.y-252)<30)line(c,10,251,310,251,'#fff2a0aa',8);lantern(c,53+s.lane*107,s.y,cs[s.lane],sh[s.lane],t);frame(c)
}
function plane(c,s,t,animate){
 scene(c,'#83c1de','#f4dfa7');for(let i=0;i<5;i++)cloud(c,((32+i*80-t*13)%420+420)%420-50,42+i%3*48,.95,'#f8fdffe1');for(let i=0;i<3;i++)path(c,p=>{p.moveTo(0,270+i*16);for(let x=0;x<=320;x+=10)p.lineTo(x,274+i*17+Math.sin(x*.029+i)*12);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},['#c0d19a','#91ba98','#77a18f'][i]);
 path(c,p=>p.ellipse(s.ringX,s.ringY,14,37,0,0,TAU),null,'#b68b54',10);path(c,p=>p.ellipse(s.ringX,s.ringY,14,37,0,0,TAU),null,'#ffe191',6);
 object(c,68,s.y,s.v*.004,()=>{poly(c,[[-24,-3],[-19,-15],[-11,-4]],'#d4844b','#8f5b43');ellipse(c,-2,1,28,8,'#f5bc6a','#b57a48');rr(c,-8,-1,11,8,3,'#fff1c2','#b67c50');line(c,-6,1,0,4,'#a86c43');ellipse(c,3,-8,26,6,'#e78b56','#996041');ellipse(c,-3,10,22,5,'#f7cd7f','#b1784e');line(c,-14,-8,-14,10,'#815a47',2);line(c,15,-8,15,10,'#815a47',2);ellipse(c,8,-5,7,4,'#6b9bb0','#435e74');dot(c,25,1,5,'#95735c');if(animate)ellipse(c,28,1,2,11,Math.sin(t*17)>0?'#fff6ce8c':'#fff6ce40');else line(c,28,-9,28,11,'#594f54',2)});
 label(c,'CLIMB',277,23,51,'#335d7bba');label(c,'LEVEL',277,159,51,'#335d7bba');label(c,'DIVE',277,296,51,'#335d7bba');frame(c)
}
function shell(c,x,y,t){
 shadow(c,x,y+8,15,7);object(c,x,y,Math.sin(t*2)*.07,()=>{path(c,p=>{p.moveTo(0,10);p.bezierCurveTo(-23,-3,-17,-18,0,-14);p.bezierCurveTo(17,-18,23,-3,0,10);p.closePath()},gradient(c,0,-12,0,12,[[0,'#fff1d2'],[1,'#e3a77b']]),'#9b6658',1.4);for(let i=-3;i<=3;i++)path(c,p=>{p.moveTo(0,9);p.quadraticCurveTo(i*4,0,i*4,-12+Math.abs(i)*2)},null,'#b87e638e',1);dot(c,0,8,3,'#f7e5c9')})
}
function bay(c,s,t){
 water(c,t,0,320,'#337e91','#61b6b2');
 path(c,p=>{p.moveTo(0,259);p.bezierCurveTo(63,232,149,271,220,248);p.quadraticCurveTo(285,226,320,255);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},'#f4d49d','#fff0c2',4);
 for(let i=0;i<16;i++){let x=(i*59)%320,y=276+(i*31)%44;dot(c,x,y,.8,'#c3946a5c')}
 ellipse(c,s.origin.x,s.origin.y,25,17,'#d1a66d66','#fae0a4');if(!s.hit){dot(c,s.t.x,s.t.y,20,'#ceeae12b','#d4f4df68');shell(c,s.t.x,s.t.y,t)}
 if(s.flight&&t){let dx=s.p.x-s.origin.x,dy=s.p.y-s.origin.y;for(let j=1;j<=3;j++)ellipse(c,s.p.x-dx*.035*j,s.p.y-dy*.035*j,6-j,6-j,'#f4df9b42')}
 object(c,s.p.x,s.p.y,s.flight?s.time*12:-.2,()=>{path(c,p=>{p.moveTo(-15,-9);p.quadraticCurveTo(-8,-10,0,0);p.quadraticCurveTo(8,-10,15,-9);p.lineTo(17,-4);p.quadraticCurveTo(10,8,0,10);p.quadraticCurveTo(-10,8,-17,-4);p.closePath()},gradient(c,-12,-9,12,10,[[0,'#ffe2a4'],[1,'#bc744a']]),'#855441',1.5);for(let d of [-1,1]){line(c,d*10,-4,d*5,4,'#fff0ce',2);line(c,d*12,-7,d*8,-1,'#a35a4c',1)}});
 frame(c)
}
function pong(c,s,t){
 scene(c,'#243949','#476275');rr(c,7,8,306,304,6,'#996c55','#e1a67e');rr(c,12,13,296,294,4,gradient(c,0,0,320,320,[[0,'#396b72'],[1,'#244c58']]),'#f3e4c8');for(let i=0;i<8;i++)line(c,13,30+i*38,307,30+i*38,'#acc7b70c');line(c,160,13,160,307,'#f4e6c5',1.5);for(let i=0;i<29;i++)line(c,14+i*10,157,14+i*10,163,'#f9e8c2',1.25);line(c,12,160,308,160,'#fff6dd',2.2);for(let d of [-1,1])dot(c,160+d*149,160,4,'#daa776');
 let paddle=(x,y,w,col)=>{shadow(c,x,y+4,w/2,7);rr(c,x-w/2,y,w,10,4,gradient(c,0,y,0,y+10,[[0,'#f8e3b5'],[.35,col],[1,'#794f57']]),'#f1d7b2');line(c,x-w/2+5,y+3,x+w/2-5,y+3,'#fff5d5a0',1.5);rr(c,x-5,y+(y>160?7:-5),10,10,2,'#aa7753','#60494d')};
 paddle(s.x,287,72,'#eb9673');paddle(s.ai,27,60,'#80ced0');
 let b=s.b;if(t)for(let j=1;j<=3;j++)dot(c,b.x-b.vx*j*.012,b.y-b.vy*j*.012,6-j,'#fff0a846');dot(c,b.x,b.y,8,rad(c,b.x,b.y,8,[[0,'#fff'],[.58,'#ffe4b4'],[1,'#ddbe9a']]));frame(c)
}
function golf(c,s,t,animate){
 scene(c,'#729a6f','#498e68');rr(c,9,8,302,305,16,'#c9ba8b','#44785c');rr(c,14,13,292,294,13,'#66ae78','#e0d5aa');for(let y=19;y<300;y+=48){rr(c,15,y,290,24,8,'#a9d49449')};for(let i=0;i<24;i++)grass(c,18+(i*71)%282,19+(i*43)%289,'#438d6045');
 let h=s.hedge;shadow(c,h.x+h.w/2,h.y+h.h,39,8);rr(c,h.x,h.y,h.w,h.h,7,'#397955','#c8dfa0');for(let i=0;i<5;i++)ellipse(c,h.x+8+i*14,h.y+8,9,8,['#63a56e','#75b87c','#55955d'][i%3],'#417e52');
 let cup=s.cup;dot(c,cup.x,cup.y,12,'#4d8d65','#a5c894');dot(c,cup.x,cup.y,7,'#173b42','#eff4d1');line(c,cup.x,cup.y-1,cup.x,cup.y-30,'#f5edce',2);path(c,p=>{p.moveTo(cup.x,cup.y-31);p.quadraticCurveTo(cup.x+9,cup.y-36+Math.sin(t*4)*3,cup.x+22,cup.y-29);p.lineTo(cup.x+22,cup.y-20);p.quadraticCurveTo(cup.x+8,cup.y-27,cup.x,cup.y-22);p.closePath()},'#f6c368','#a87550',1.2);
 let b=s.b;shadow(c,b.x,b.y+4,7,3);dot(c,b.x,b.y,7,rad(c,b.x,b.y,7,[[0,'#fff'],[.55,'#f7edd7'],[1,'#9eb9a8']]),'#a2b79b');for(let i=0;i<7;i++)dot(c,b.x-4+(i*3)%8,b.y-4+(i*5)%8,.65,'#9daea64e');label(c,'STROKE '+s.strokes+'/6',57,28,86,'#33694fb6','#f7ffdf');frame(c)
}

const scenes={
 'sparrow-skyway':sparrow,'alpine-ribbon-race':alpine,'peachside-free-throws':court,'glacier-stone-curling':curling,'sunset-glass-breaker':glassBreaker,'lantern-rooftop-rush':rooftop,'copper-rail-dispatch':tracks,'moonlet-meteor-shield':meteor,'koi-lily-net':koiPond,'pearl-orbit-docking':orbit,'starlamp-bastion':bastion,'opal-rune-serpent':serpent,'reeds-and-rafts':reeds,'honeycrate-hoist':hoist,'pearlpool-dive':underwater,'prism-beat-lanterns':prism,'goldfinch-mail-flight':plane,'amber-boomerang-bay':bay,'copper-court-pong':pong,'clover-bank-putt':golf
};
export const illustratedIds=Object.freeze(Object.keys(scenes));
export function drawScene(game,c,state,time=0,animate=true){
 // Only optional scenic motion is disabled; model positions still track play.
 let t=animate?Math.max(0,Number.isFinite(time)?time:0):0;
 c.save();c.clearRect(0,0,320,320);c.beginPath();c.rect(0,0,320,320);c.clip();
 try{(scenes[game.id]??((ctx,s)=>game.render(ctx,s)))(c,state,t,animate)}finally{c.restore()}
}
