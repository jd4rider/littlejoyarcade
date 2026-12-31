// Four waterside dioramas. Objects are actual polygonal XYZ meshes projected
// by a fixed oblique camera onto a Canvas2D surface. The orthographic ground
// plane keeps the original game's touch locations and collision model intact.
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const path=(c,f,fill,stroke,w=1)=>{c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}};
const polygon=(c,p,fill,stroke,w=1)=>path(c,q=>{q.moveTo(...p[0]);for(let v of p.slice(1))q.lineTo(...v);q.closePath()},fill,stroke,w);
const line=(c,x,y,X,Y,color,w=1)=>path(c,p=>{p.moveTo(x,y);p.lineTo(X,Y)},null,color,w);
const ell=(c,x,y,rx,ry,fill,stroke,w=1)=>path(c,p=>p.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU),fill,stroke,w);
const dot=(c,x,y,r,fill,stroke)=>ell(c,x,y,r,r,fill,stroke);
const rect=(c,x,y,w,h,r,fill,stroke)=>path(c,p=>p.roundRect(x,y,Math.max(.01,w),Math.max(.01,h),Math.max(0,Math.min(r,w/2,h/2))),fill,stroke);
const grad=(c,x,y,X,Y,s)=>{let g=c.createLinearGradient(x,y,X,Y);for(let [p,col] of s)g.addColorStop(p,col);return g};
const radial=(c,x,y,r,s)=>{let g=c.createRadialGradient(x-r*.24,y-r*.32,.01,x,y,r);for(let [p,col] of s)g.addColorStop(p,col);return g};
const background=(c,a,b)=>{c.fillStyle=grad(c,0,0,40,320,[[0,a],[1,b]]);c.fillRect(0,0,320,320)};
const text=(c,str,x,y,size,color,align='center')=>{c.fillStyle=color;c.font='800 '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y)};
const label=(c,str,x,y,w)=>{rect(c,x-w/2,y-9,w,18,7,'#173b43e0','#9fefce70');text(c,str,x,y,10,'#f7ffdf')};
const frame=c=>path(c,p=>p.roundRect(1,1,318,318,11),null,'#ffeddb69',1.3);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const length=a=>Math.hypot(...a);
const light=[-.53,-.36,.77];
const camera=[0,.66,.75];
const parseHex=hex=>{let h=hex.slice(1);return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
function tint(color,n,alpha=1){let rgb=parseHex(color),d=.42+.66*Math.max(0,n);return 'rgba('+rgb.map(x=>clamp(Math.round(x*d+12*(1-d)),0,255)).join(',')+','+alpha+')'}
const face=(vertices,color,alpha=1,edge=false)=>({vertices,color,alpha,edge});
const translate=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const shift=(faces,x,y,z)=>faces.map(f=>({...f,vertices:f.vertices.map(p=>translate(p,x,y,z))}));
const rotate=(p,a)=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]];
const orient=(faces,a)=>faces.map(f=>({...f,vertices:f.vertices.map(p=>rotate(p,a))}));
export const projectWaterVertex=(v,x=0,y=0,scale=1)=>[x+scale*(v[0]+v[1]*.10),y+scale*(v[1]*.69-v[2]*.78)];
// Compute per-face surface normals, light-facing lambertian shade, and
// painter-sort by camera depth (with an outward winding for convex parts).
export function drawMesh(c,faces,x,y,angle=0,scale=1){
 let transformed=faces.map(f=>{let v=f.vertices.map(p=>rotate(p,angle)),n=cross(sub(v[1],v[0]),sub(v[2],v[0])),len=length(n)||1;
  n=n.map(k=>k/len);let depth=v.reduce((d,p)=>d+p[1]*camera[1]+p[2]*camera[2],0)/v.length;
  let lit=n.reduce((d,k,i)=>d+k*light[i],0);return {...f,v,n,depth,lit}
 }).sort((a,b)=>a.depth-b.depth);
 for(let f of transformed){const front=f.n.reduce((d,k,i)=>d+k*camera[i],0)>-.05;if(!front&&f.alpha>=.99)continue;
  let points=f.v.map(v=>projectWaterVertex(v,x,y,scale)),color=tint(f.color,f.lit*.9+.08,f.alpha);
  polygon(c,points,color,f.edge?'#203e4548':color,f.edge?.6:.35);
 }
}
function ellipsoid(rx,ry,rz,color,segments=10,rings=5,alpha=1){
 const p=(i,j)=>{let lat=-PI/2+i*PI/rings,a=j*TAU/segments;return [rx*Math.cos(lat)*Math.cos(a),ry*Math.cos(lat)*Math.sin(a),rz*Math.sin(lat)]};
 let fs=[];for(let i=0;i<rings;i++)for(let j=0;j<segments;j++){
  let a=p(i,j),b=p(i,j+1),d=p(i+1,j),e=p(i+1,j+1);
  if(i===0)fs.push(face([a,e,d],color,alpha));else if(i===rings-1)fs.push(face([a,b,e],color,alpha));else fs.push(face([a,b,e,d],color,alpha));
 }return fs;
}
function extrusion(points,z0,z1,top,side){
 if(points.reduce((sum,p,i)=>{let q=points[(i+1)%points.length];return sum+p[0]*q[1]-p[1]*q[0]},0)<0)points=[...points].reverse();
 let low=points.map(p=>[...p,z0]),high=points.map(p=>[...p,z1]),fs=[face(high,top),face([...low].reverse(),side)];
 for(let i=0;i<points.length;i++){let j=(i+1)%points.length;fs.push(face([low[i],low[j],high[j],high[i]],side,1,true))}return fs;
}
const box=(x,y,z,w,h,d,col,side)=>shift(extrusion([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],0,d,col,side),x,y,z);
function cylinderX(len,r,color,end,n=10){
 let rings=[-len/2,len/2].map(x=>Array.from({length:n},(_,i)=>[x,r*Math.cos(i*TAU/n),r*Math.sin(i*TAU/n)])),fs=[];
 for(let i=0;i<n;i++){let j=(i+1)%n;fs.push(face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],color,1,true))}
 return fs.concat([face([...rings[0]].reverse(),end),face(rings[1],end)])
}
// Hull has open tapered cross section, deck, solid sheer rims, carved seats.
function buildCanoe(){
 const top=[[-42,0],[-33,-10],[-19,-17],[18,-17],[34,-10],[42,0],[34,10],[18,17],[-19,17],[-33,10]];
 const rim=top.map(([x,y])=>[x,y,7]),bottom=top.map(([x,y])=>[x*.87,y*.63,-8]),inside=top.map(([x,y])=>[x*.84,y*.66,3]),fs=[face(inside,'#a66d42')];
 for(let i=0;i<top.length;i++){let j=(i+1)%top.length;fs.push(face([bottom[i],bottom[j],rim[j],rim[i]],i>5?'#b2703a':'#855032',1,true),face([rim[i],rim[j],inside[j],inside[i]],'#f3cb85',1,true))}
 for(let x of [-22,0,22])fs.push(...box(x,0,4,5.5,20,3,'#e0b071','#a77548'));
 for(let x of [-12,11])fs.push(...box(x,0,3,2,22,1,'#d4a176','#986541'));
 fs.push(...shift(orient(box(0,0,0,32,1.8,1.4,'#dfbc76','#8f6745'),-.33),13,-4,7));
 return fs;
}
const canoe=buildCanoe();
function buildLogs(){
 let fs=[];for(let i=0;i<4;i++){let y=(i-1.5)*8.8;fs.push(...shift(cylinderX(80,4.9,i%2?'#ab7b49':'#c2945d','#e3bf86'),0,y,1));}
 for(let x of [-25,24])fs.push(...box(x,0,5,4,39,1.7,'#e6d1a2','#b29a72'));
 return fs;
}
const logs=buildLogs();
function buildLily(){
 let fs=[];for(let i=-1;i<=1;i++){let x=i*25,points=[[0,0],...Array.from({length:11},(_,j)=>{let a=.33+j*(TAU-.66)/10;return [18*Math.cos(a),18*Math.sin(a)]})];fs.push(...shift(extrusion(points,0,2.8,['#a3d67a','#83c175','#94cb78'][i+1],'#397c55'),x,0,1))}
 return fs;
}
const lily=buildLily();
const frogBody=[...shift(ellipsoid(10,10,7,'#8aca58'),0,0,5),...shift(ellipsoid(7,6,3,'#d9ed9b',8,4),0,-1,8),...shift(ellipsoid(5.5,7,3.9,'#549c55',8,4),-8,4,2),...shift(ellipsoid(5.5,7,3.9,'#549c55',8,4),8,4,2),...shift(ellipsoid(4.2,4.2,4.5,'#bbdb70',8,4),-6,-5,10),...shift(ellipsoid(4.2,4.2,4.5,'#bbdb70',8,4),6,-5,10)];
function foam(c,x,y,rx,ry,alpha='#dbfff0b8'){ell(c,x,y,rx,ry,'#fff0',alpha,.9)}
function water(c,t,y0,y1,tones){
 c.fillStyle=grad(c,0,y0,50,y1,[[0,tones[0]],[.45,tones[1]],[1,tones[2]]]);c.fillRect(0,y0,320,y1-y0);
 c.save();c.beginPath();c.rect(0,y0,320,y1-y0);c.clip();
 // Two independently moving layers of angular caustic highlights look like
 // a rippled reflective surface, not a flat uniformly colored rectangle.
 for(let i=0;i<35;i++){let y=y0+((i*47+7)%Math.max(1,y1-y0)),x=((i*89+t*10*(i%2?1:-1))%390+390)%390-36,k=.75+(y-y0)/Math.max(1,y1-y0)*.5;
  path(c,p=>{p.moveTo(x,y);p.quadraticCurveTo(x+10*k,y-2.8*Math.sin(t*2+i),x+22*k,y+1);p.quadraticCurveTo(x+31*k,y+3,x+44*k,y)},null,i%4===0?'#e3fff2a5':'#c2f5ed38',i%4===0?1.5:1);
 }
 for(let i=0;i<12;i++){let x=((i*61+t*4)%370+370)%370-25,y=y0+((i*71+17)%Math.max(1,y1-y0));polygon(c,[[x,y],[x+19,y-1],[x+29,y+1],[x+5,y+2]],'#d8f8e423')}
 c.restore();
}
function shore(c,y,upper,t){
 let dir=upper?1:-1;
 // raised meadow ledge and exposed sandy lip make the water/land separation
 // immediately legible even in the compact phone iframe.
 path(c,p=>{p.moveTo(0,y);for(let x=0;x<=320;x+=20)p.lineTo(x,y+Math.sin(x*.04)*1.8);p.lineTo(320,y+dir*7);for(let x=320;x>=0;x-=20)p.lineTo(x,y+dir*7+Math.sin(x*.04)*1.8);p.closePath()},grad(c,0,y,0,y+dir*7,[[0,'#b6cc81'],[1,'#9e704a']]));
 line(c,0,y+dir*7,320,y+dir*7,'#f2ddb29b',1.5);
 for(let i=0;i<9;i++){let x=8+i*39,base=y-dir*(3+i%2*3);ell(c,x,base,6,2,'#5471494f');
  for(let k=0;k<5;k++){let dx=(k-2)*3.5,h=10+(k*11+i*3)%15,sway=Math.sin(t*2+i+k)*2;path(c,p=>{p.moveTo(x+dx*.4,base);p.quadraticCurveTo(x+dx,base-h*.65,x+dx+sway,base-h)},null,k%2?'#466d46':'#7ba44a',1.9);if(k%2)ell(c,x+dx+sway,base-h,1.5,4.2,'#986c43')}}
}
function raft(c,x,y,type,speed,t){
 const bob=Math.sin(t*2+x*.035)*1.5,angle=Math.sin(t+x*.012)*.028,dir=Math.sign(speed);
 ell(c,x+2,y+6,43,13,'#123d4f65');ell(c,x,y+3,44,10,'#60aead38');
 for(let i=0;i<4;i++){let a=x-dir*(41+i*8);path(c,p=>{p.moveTo(a,y-7-i*2);p.quadraticCurveTo(a-dir*(13+i*3),y+2,a,y+12+i*2)},null,i===0?'#e5fff0bb':'#e1fff170',1.25)}
 drawMesh(c,[lily,canoe,logs][type],x,y+bob,angle);
 if(type===0){for(let i=-1;i<=1;i++){let p=projectWaterVertex([i*25,0,3.8],x,y+bob);for(let a of [-2.2,-1.1,1.1,2.2])line(c,p[0],p[1],p[0]+Math.cos(a)*15,p[1]+Math.sin(a)*10,'#d6f2a074',.8)}dot(c,x-22,y-3+bob,3.5,'#f5b4d0');dot(c,x-22,y-3+bob,1.7,'#fff0ac')}
}
function frog(c,x,y,hop){
 ell(c,x+2,y+6,13,8,'#255e514d');
 drawMesh(c,frogBody,x,y-hop,0,1.12);
 for(let d of [-1,1]){let p=projectWaterVertex([6*d,-5,13.5],x,y-hop,1.12);dot(c,p[0],p[1],2.5,'#fff9d8');dot(c,p[0],p[1]+.2,1.25,'#344843')}
 path(c,p=>{p.moveTo(x-4,y-hop+1);p.quadraticCurveTo(x,y-hop+3,x+4,y-hop+1)},null,'#356c47',1.1);
}
function reeds(c,s,t,animate){
 background(c,'#bddb95','#94b875');for(let i=0;i<55;i++){let x=(i*89+13)%320,y=i%2?13+(i*53)%45:221+(i*71)%92;line(c,x,y,x-2,y-4,'#49754851',1.1);line(c,x,y,x+4,y-5,'#698a4e69',1.1);if(i%11===0){dot(c,x,y-4,2.1,'#ffe8aa');dot(c,x,y-4,.8,'#b48b4a')}}
 water(c,t,65,208,['#62b4b0','#287c91','#15516d']);shore(c,65,true,t);shore(c,208,false,t);
 for(let r of s.rafts){let y=42+r.row*47;for(let i=-1;i<4;i++)raft(c,r.offset+i*110,y,r.row-1,r.speed,t)}
 let {x,row}=s.p,y=42+row*47,hop=animate&&s.cool>0?Math.sin(clamp(s.cool/.2,0,1)*PI)*6:0;
 for(let i=0;i<7;i++){let a=12+i*48,b=288+Math.sin(i*1.7)*8;ell(c,a+1,b+2,12,5,'#597b4b51');ell(c,a,b,11,5,'#d2c69a','#a4aa79')}
 if(row>=1&&row<=3){foam(c,x,y+10,15,5,'#dbfff075');if(s.cool>0&&animate)for(let j=0;j<4;j++){let a=x-8+j*5;dot(c,a,y+5+Math.sin(j+t*9)*3,1.6,'#e0ffffbc')}}
 frog(c,x,y,hop);label(c,'FAR BANK',160,15,79);frame(c)
}
const fishColors=[['#ef9763','#ffc885','#b75b41'],['#f0cc67','#ffec9a','#ac803a'],['#72cdc4','#adf6de','#3c9596']];
const fishBodies=fishColors.map(([col,fin,side])=>({body:ellipsoid(17,10,7,col,10,6),fin,side}));
function fish(c,f,t,small=false){
 let dir=f.v>0?0:PI,a=Math.sin(t*6+f.y)*.10,angle=dir+a,h=small?.68:1,p=fishBodies[f.color];
 let wag=Math.sin(t*10+f.y)*3,base=[-12,0,1],tailLand=[-23,wag*.45,1],tailHigh=[-29,-2+wag,8],tailLow=[-29,2+wag,-6];
 // Tail/fins are vertical XYZ fan blades, with distinct hues on each lobe.
 let fs=p.body.concat(
  face([base,tailHigh,tailLand],p.fin,.98,true),
  face([base,tailLand,tailLow],p.side,.98,true),
  face([[-8,0,5],[2,0,5],[-4,0,12]],p.fin,.98,true),
  face([[-4,5,2],[5,6,1],[1,14,0]],p.fin,.98,true));
 if(!small){ell(c,f.x+1,f.y+8,19,9,'#08485362');foam(c,f.x-Math.sign(f.v)*24,f.y+4,12,3,'#bffce45c')}
 drawMesh(c,fs,f.x,f.y,angle,h);
 let eye=projectWaterVertex(rotate([11,-3,5.8],angle),f.x,f.y,h);dot(c,eye[0],eye[1],small?1.8:2.5,'#fffbe0');dot(c,eye[0]+Math.sign(f.v)*.4,eye[1],small?.85:1.35,'#294547');
}
function pond(c,s,t){
 water(c,t,0,320,['#72ada0','#337b7c','#214d66']);for(let i=0;i<19;i++){
  let x=i%2?4:316,y=14+i*17;ell(c,x+1,y+2,13,9,'#183f4977');
  let leaf=extrusion([[0,0],...Array.from({length:10},(_,j)=>{let a=.32+j*(TAU-.64)/9;return [14*Math.cos(a),13*Math.sin(a)]})],0,2.5,'#87ae64','#3e815d');
  drawMesh(c,leaf,x,y,i*.55,.92);if(i%4===0){for(let j=0;j<5;j++)dot(c,x+Math.cos(j*TAU/5)*3,y-2+Math.sin(j*TAU/5)*2,2.1,'#f5cad0');dot(c,x,y-2,1.6,'#ffdf94')}
 }
 for(let f of s.fish)fish(c,f,t);
 rect(c,65,8,190,30,11,'#143d47ed','#d8edc888');text(c,'FIND THIS KOI',132,23,11,'#edf7d8');fish(c,{x:225,y:24,v:1,color:s.want},0,true);frame(c)
}
const pearlModel=ellipsoid(12,12,12,'#e1e4ec',12,7);
function pearl(c,x,y,t){dot(c,x,y-2,18,radial(c,x,y-2,18,[[0,'#e6ffed38'],[1,'#b5edfb00']]));drawMesh(c,pearlModel,x,y,0,.94);foam(c,x,y,17,13,'#d6ffffa6');dot(c,x-3,y-5,2.6,'#fff')}
const jellyModel=(()=>{let f=[];let n=12;
 // Bell is modelled as a translucent domed cap using spherical XYZ rings.
 const p=(i,j)=>{let a=j*TAU/n,b=i*PI/10;return [13*Math.sin(b)*Math.cos(a),12*Math.sin(b)*Math.sin(a),11*Math.cos(b)]};
 for(let i=0;i<5;i++)for(let j=0;j<n;j++)f.push(face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],i%2?'#d59add':'#e8afea',.73));
 return f;
})();
function jelly(c,x,y,t){for(let k=-2;k<=2;k++)path(c,p=>{p.moveTo(x+k*5,y+2);p.quadraticCurveTo(x+k*5+Math.sin(t*4+k)*6,y+14,x+k*6,y+24)},null,k%2?'#f9ccecb3':'#ddb6efba',1.6);
 dot(c,x,y,18,'#edc8ff14');drawMesh(c,jellyModel,x,y,0,1);ell(c,x,y,13,8,'#deabe832','#ffd5ef89');dot(c,x-5,y-6,2,'#fff3ffac')
}
const diverBody=[...shift(ellipsoid(12,6.2,4.6,'#344d68',10,5),0,0,3),...shift(cylinderX(13,4.5,'#dfa75d','#bc9054',10),-4,0,8),...shift(ellipsoid(6,5.5,5.8,'#f3ca8e',10,5),13,0,4),...box(14,0,8,8,9,2.2,'#81c0d4','#355773'),...shift(ellipsoid(6,2.3,2.1,'#5b7896',8,4),0,-7,3),...shift(ellipsoid(6,2.3,2.1,'#5b7896',8,4),0,7,3)];
function diver(c,x,y,a,t){let fin=Math.sin(t*11)*2.5,fs=[...diverBody,...extrusion([[-9,-4],[-22,-11],[-22,-5+fin],[-9,0]],0,1.6,'#efbd68','#ab8754'),...extrusion([[-9,1],[-22,3-fin],[-22,11],[-9,5]],0,1.6,'#efbd68','#ab8754')];
 ell(c,x,y+6,17,8,'#102c4b38');drawMesh(c,fs,x,y,a);let p=projectWaterVertex(rotate([20,0,6],a),x,y);for(let j=0;j<3;j++)foam(c,p[0]-3+j*2,p[1]-4-j*6,1.6+j*.65,1.6+j*.65,'#bdeffab5')
}
function dive(c,s,t){
 background(c,'#66b4be','#163e66');for(let i=0;i<6;i++){let x=-8+i*61,shift=Math.sin(i+t*.7)*5;polygon(c,[[x,0],[x+20,0],[x+90+shift,320],[x+35+shift,320]],'#f5fff01b')}
 for(let i=0;i<25;i++){let y=((i*79-t*17)%320+320)%320,x=(i*47+11)%320,r=1.2+(i%3)*.8;foam(c,x,y,r,r,'#b5ebf447')}
 path(c,p=>{p.moveTo(0,309);for(let x=0;x<=320;x+=20)p.lineTo(x,300+Math.sin(x*.03)*7);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},'#244f64');
 for(let i=0;i<9;i++){let x=i*40-8;ell(c,x,309,13,7,'#21466a','#3c7180');for(let k=0;k<3;k++){let len=24+(i*k*11+13)%24,sway=Math.sin(t*1.7+i+k)*7;path(c,p=>{p.moveTo(x+k*4,315);p.quadraticCurveTo(x+sway+k*9,315-len*.6,x+sway+k*5,315-len)},null,['#65c0aa','#46898b','#77c7ae'][k],2.8)}}
 pearl(c,s.pearl.x,s.pearl.y,t);for(let j of s.jellies)jelly(c,j.x,j.y,t);let a=Math.hypot(s.tx-s.p.x,s.ty-s.p.y)<2?-PI/2:Math.atan2(s.ty-s.p.y,s.tx-s.p.x);diver(c,s.p.x,s.p.y,a,t);
 rect(c,11,11,133,19,8,'#0e354fe1','#a9eeea7d');rect(c,18,17,91,7,3,'#19445d');rect(c,18,17,91*clamp(s.air,0,1),7,3,'#affbe0');text(c,'AIR',126,21,9,'#dcffeb');frame(c)
}
const shellPoint=(i,r)=>{let a=-1.32+i*2.64/11;return [r*18*Math.sin(a),7-r*22*Math.cos(a),3+Math.sin(r*PI*.91)*(5+Math.cos(a)*4)+Math.cos(i*PI)*.45*r]};
const shellModel=(()=>{let fs=[];for(let i=0;i<11;i++){
 let col=i%2?'#edba92':'#f8d5ad';for(let j=0;j<5;j++){let a=shellPoint(i,j/5),b=shellPoint(i+1,j/5),c=shellPoint(i+1,(j+1)/5),d=shellPoint(i,(j+1)/5);fs.push(face([a,d,c,b],col,.985))}
 }return fs})();

const boomerang=extrusion([[-18,-10],[-12,-12],[0,-1],[12,-12],[18,-10],[14,-4],[0,9],[-14,-4]],1,4,'#f1ce89','#9b5b3b');
function bay(c,s,t){
 water(c,t,0,320,['#85c3b7','#3a91a0','#29657f']);
 // A distant headland establishes horizon depth; a raised boat-launch
 // boardwalk at the origin spells out where the returning throw ends.
 polyShore(c);
 for(let i=0;i<5;i++){let x=10+i*75,base=262+Math.sin(i*2)*7;ell(c,x,base+8,18,6,'#a3a67a62');ell(c,x,base,13,6,'#c6b58a','#b5a77f')}
 let x=s.origin.x,y=s.origin.y;for(let d of [-1,1]){line(c,x+d*26,y-12,x+d*26,y+41,'#734f3c',3)}
 rect(c,x-29,y-11,58,55,4,grad(c,x,y-10,x,y+44,[[0,'#f0d3a1'],[1,'#ba895c']]),'#9c7451');for(let j=0;j<8;j++)line(c,x-27,y-8+j*6.5,x+27,y-8+j*6.5,'#855d4690',1);ell(c,x,y+4,23,16,'#e9d6a355','#fee7a2');
 for(let d of [-1,1]){rect(c,x+d*27-3,y-13,6,9,2,'#ad7c50','#7b6248');dot(c,x+d*27,y-13,2.6,'#efcd99')}
 if(!s.hit){foam(c,s.t.x,s.t.y+5,22,8,'#d9ffee99');ell(c,s.t.x,s.t.y+4,16,9,'#286c7438');let a=Math.sin(t*2)*.05;drawMesh(c,shellModel,s.t.x,s.t.y,a,1);for(let i=1;i<=10;i+=2){let r0=projectWaterVertex(rotate(shellPoint(i,.10),a),s.t.x,s.t.y),r1=projectWaterVertex(rotate(shellPoint(i,.5),a),s.t.x,s.t.y),r2=projectWaterVertex(rotate(shellPoint(i,1),a),s.t.x,s.t.y);path(c,q=>{q.moveTo(...r0);q.quadraticCurveTo(...r1,...r2)},null,'#9a6854a0',.75)}dot(c,s.t.x,s.t.y-4,1.8,'#fff7d7')}
 if(s.flight&&t){let dx=s.p.x-x,dy=s.p.y-y;for(let i=1;i<=4;i++)ell(c,s.p.x-dx*.035*i,s.p.y-dy*.035*i,5-i*.5,2,'#ffefb955')}
 ell(c,s.p.x+3,s.p.y+6,13,5,'#17485945');drawMesh(c,boomerang,s.p.x,s.p.y,s.flight?s.time*12:-.2);frame(c);
}
function polyShore(c){path(c,p=>{p.moveTo(0,251);p.bezierCurveTo(69,233,140,263,221,245);p.quadraticCurveTo(290,229,320,246);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},'#d8b98d','#fff0ce',5);path(c,p=>{p.moveTo(0,261);p.bezierCurveTo(69,244,140,273,221,255);p.quadraticCurveTo(290,239,320,256);p.lineTo(320,320);p.lineTo(0,320);p.closePath()},grad(c,0,251,0,320,[[0,'#f8dca7'],[1,'#e0b77f']]));
 for(let i=0;i<24;i++)dot(c,(i*71)%320,269+(i*37)%49,.65,'#ab815566')
}
const worlds={'reeds-and-rafts':reeds,'koi-lily-net':pond,'pearlpool-dive':dive,'amber-boomerang-bay':bay};
export const depthGameIds=Object.freeze(Object.keys(worlds));
export function drawWaterDepth(game,c,state,time=0,animate=true){
 const scene=worlds[game.id];if(!scene)throw Error('No water diorama '+game.id);
 let t=animate?Math.max(0,Number.isFinite(time)?time:0):0;
 c.save();c.clearRect(0,0,320,320);c.beginPath();c.rect(0,0,320,320);c.clip();
 try{scene(c,state,t,animate)}finally{c.restore()}
}
