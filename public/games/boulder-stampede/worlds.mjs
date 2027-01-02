// Original procedural 3D environments and empty scenery props.
import {Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,PlaneGeometry,BoxGeometry,CylinderGeometry,ConeGeometry,IcosahedronGeometry,SphereGeometry,TorusGeometry,BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,DoubleSide,Color,InstancedMesh,Object3D,Vector3,CatmullRomCurve3,TubeGeometry} from './three.min.mjs';
import {ground,rng} from './engine.mjs?v=3';
const BOX=new BoxGeometry(1,1,1),CYL=new CylinderGeometry(1,1,1,12),CONE=new ConeGeometry(1,1,9),ROCK=new IcosahedronGeometry(1,1),BALL=new SphereGeometry(1,12,8),PLANE=new PlaneGeometry(1,1);
const standard=(color,roughness=.83,metalness=0)=>new MeshStandardMaterial({color,roughness,metalness}),basic=color=>new MeshBasicMaterial({color});
const WHITE=standard(0xf7f0df),WOOD=standard(0x8a5530),DARKWOOD=standard(0x523624),YELLOW=standard(0xe1b755),STRAW=standard(0xc9a249),RED=standard(0xad4237),ROOF=standard(0x6c3631),STONE=standard(0x8a989d),METAL=standard(0x343b4c,.38,.24),CREAM=standard(0xe8d3ac),GLASS=basic(0xffd68a),PINK=basic(0xf37fb9),CYAN=basic(0x4ceaf5);
function mesh(parent,geometry,material,x,y,z,sx=1,sy=1,sz=1,ry=0,rz=0){let o=new Mesh(geometry,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;o.rotation.z=rz;parent.add(o);return o}
const box=(g,m,x,y,z,sx,sy,sz,ry=0,rz=0)=>mesh(g,BOX,m,x,y,z,sx,sy,sz,ry,rz);
const cyl=(g,m,x,y,z,r,h,sy=r)=>mesh(g,CYL,m,x,y,z,r,h,sy);
function texture(n,draw){const c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
function batch(parent,g,material,items){if(!items.length)return null;const m=new InstancedMesh(g,material,items.length),o=new Object3D();items.forEach((a,i)=>{o.position.set(a.x,a.y,a.z);o.scale.set(a.sx??1,a.sy??1,a.sz??1);o.rotation.set(a.rx||0,a.ry||0,a.rz||0);o.updateMatrix();m.setMatrixAt(i,o.matrix);if(a.color!==undefined)m.setColorAt(i,new Color(a.color))});m.instanceMatrix.needsUpdate=true;parent.add(m);return m}
function placed(parent,c,x,d,scale=1){let g=new Group();g.position.set(x,ground(c,x,d),-d);g.scale.setScalar(scale);parent.add(g);return g}
function roadStrip(parent,c,left,right,material,offset=.025,curve=null){
 if(left>right)[left,right]=[right,left];
 const nodes=[],uv=[],idx=[],n=Math.ceil((c.length+68)/2.25),cols=Math.max(2,Math.ceil((right-left)/3)),start=-22,end=c.length+46;
 for(let j=0;j<=n;j++){const d=start+(end-start)*j/n;for(let i=0;i<=cols;i++){const x=left+(right-left)*i/cols+(curve?curve(d):0);nodes.push(x,ground(c,x,d)+offset,-d);uv.push(x*.35,d*.35)}}
 for(let j=0;j<n;j++)for(let i=0;i<cols;i++){let a=j*(cols+1)+i,b=a+1,d=a+cols+1,e=d+1;idx.push(a,b,d,b,e,d)}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(nodes,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return mesh(parent,g,material,0,0,0)
}
function groundTile(kind){const r=rng(kind==='town'?8127:5241),t=texture(128,(ctx,n)=>{
  ctx.fillStyle=kind==='town'?'#9c958a':kind==='farm'?'#bc975d':kind==='forest'?'#8e7958':'#242b41';ctx.fillRect(0,0,n,n);
  if(kind==='town'){for(let j=0;j<7;j++)for(let i=-1;i<8;i++){const x=i*20+(j%2?10:0),y=j*19,k=145+r()*40;ctx.fillStyle='rgb('+Math.round(k)+','+Math.round(k-7)+','+Math.round(k-16)+')';ctx.fillRect(x+1,y+1,18,17);ctx.fillStyle='#d6d3c42b';ctx.fillRect(x+2,y+2,16,2)}}
  else for(let i=0;i<1100;i++){let x=r()*n,y=r()*n;ctx.fillStyle=kind==='city'?(r()>.55?'#d4dcec14':'#0b10232e'):(r()>.55?'#f0d7a42e':'#4b3d2626');ctx.fillRect(x,y,1+r()*4,1+r()*2)}
 });t.wrapS=t.wrapT=1000;return t}
function barn(g){
 box(g,RED,0,1.30,0,4.35,2.6,3.4);
 for(let s of [-1,1]){box(g,ROOF,s*1.24,2.99,0,2.8,.20,3.85,0,s*-.48);box(g,WHITE,s*2.17,1.30,1.73,.15,2.6,.12)}
 box(g,DARKWOOD,0,1.02,1.74,1.65,2.05,.12);box(g,WHITE,0,2.13,1.81,1.9,.12,.12);
 for(let s of [-1,1]){box(g,WHITE,s*.83,1.02,1.81,.10,2.03,.12);box(g,WHITE,0,.98,1.83,.12,2.03,.11,0,s*.70)}
 box(g,WHITE,0,2.43,1.73,.65,.52,.11);box(g,DARKWOOD,0,2.43,1.79,.45,.34,.06)
}
function hay(g){let roll=cyl(g,STRAW,0,.98,0,.98,1.68);roll.rotation.x=Math.PI/2;
 for(let z of [-.84,.84]){let face=cyl(g,YELLOW,0,.98,z,1,.08);face.rotation.x=Math.PI/2;for(let r of [.35,.61,.85]){let ring=new TorusGeometry(r,.028,4,15);mesh(g,ring,STRAW,0,.98,z*1.06)}}
 for(let z of [-.53,.53])mesh(g,new TorusGeometry(1.006,.045,5,16),DARKWOOD,0,.98,z)
}
function cabin(g){
 box(g,WOOD,0,1.23,0,4.2,2.46,3.2);for(let i=0;i<6;i++){for(let side of [-1,1]){let log=cyl(g,i%2?WOOD:DARKWOOD,0,.21+i*.39,side*1.62,.18,4.45);log.rotation.z=Math.PI/2}}
 for(let s of [-1,1])box(g,ROOF,s*1.2,2.92,0,2.75,.18,3.55,0,s*-.46);
 box(g,DARKWOOD,0,.96,1.66,1.1,1.92,.12);box(g,CREAM,-1.28,1.38,1.69,.69,.68,.14);box(g,GLASS,-1.28,1.38,1.78,.48,.47,.04)
}
function logstack(g){for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){const x=(j-(2-i)/2)*.83,y=.42+i*.68;let log=cyl(g,WOOD,x,y,0,.41,2.35);log.rotation.x=Math.PI/2;for(let z of [-1.18,1.18]){let face=cyl(g,CREAM,x,y,z,.39,.04);face.rotation.x=Math.PI/2;mesh(g,new TorusGeometry(.23,.025,3,12),WOOD,x,y,z*1.02)}}}
function stall(g){box(g,DARKWOOD,0,.8,0,3.3,1.6,1.5);for(let x of [-1.48,1.48])for(let z of [-.64,.64])box(g,WOOD,x,1.85,z,.12,3.4,.12);
 for(let i=0;i<8;i++){let m=i%2?CREAM:RED;box(g,m,-1.45+i*.415,3.18,-.13,.42,.12,1.9,0,0);box(g,m,-1.45+i*.415,2.98,.8,.42,.38,.09)}box(g,WOOD,0,1.68,.1,3.4,.13,1.7)}
const signTextures=new Map();
function neonMaterial(text,color){const key=text+color;if(signTextures.has(key))return signTextures.get(key);let t=texture(128,(ctx,n)=>{ctx.fillStyle='#151e38';ctx.fillRect(0,0,n,n);ctx.strokeStyle=color;ctx.lineWidth=7;ctx.shadowColor=color;ctx.shadowBlur=13;ctx.strokeRect(7,9,n-14,n-18);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 20px system-ui';if(text.length>5)ctx.font='900 15px system-ui';ctx.fillText(text,n/2,n/2);ctx.lineWidth=2;ctx.strokeRect(15,17,n-30,n-34);for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(34+i*20,90);ctx.lineTo(40+i*20,96);ctx.lineTo(46+i*20,90);ctx.stroke()}});
 let m=new MeshBasicMaterial({map:t,side:DoubleSide});signTextures.set(key,m);return m}
function signboard(g,city=false){box(g,METAL,0,.9,0,.17,1.8,.17);box(g,city?METAL:DARKWOOD,0,2,0,1.8,1.14,.16);mesh(g,PLANE,city?neonMaterial('GLOW','#ff6fbf'):neonMaterial('MARKET','#eec888'),0,2,.10,1.72,1.04,1)}
export function specialProp(p){
 const g=new Group();switch(p.type){
 case 'hay':hay(g);break;
 case 'farmfence':for(let x of [-1.65,0,1.65])box(g,WHITE,x,.72,0,.26,1.44,.32);for(let y of [.44,1.03])box(g,WHITE,0,y,0,3.55,.18,.22);break;
 case 'feedbin':box(g,WOOD,0,.54,0,2.0,1.08,1.55);box(g,STRAW,0,1.10,0,1.8,.24,1.33);for(let x of [-.96,.96])box(g,DARKWOOD,x,.53,0,.13,1.1,1.66);break;
 case 'barn':barn(g);break;
 case 'logstack':logstack(g);break;
 case 'stump':cyl(g,WOOD,0,.58,0,1.01,1.16);cyl(g,CREAM,0,1.16,0,.94,.07);for(let r of [.24,.48,.74]){let m=mesh(g,new TorusGeometry(r,.024,4,16),DARKWOOD,0,1.21,0);m.rotation.x=Math.PI/2}break;
 case 'cabin':cabin(g);break;
 case 'boulder':mesh(g,ROCK,STONE,0,.96,0,1.2,1.0,1.12,.46);break;
 case 'marketcart':box(g,WOOD,0,.9,0,2.1,1.03,1.42);for(let x of [-1.13,1.13]){let w=cyl(g,DARKWOOD,x,.52,0,.54,.16);w.rotation.z=Math.PI/2;let h=cyl(g,CREAM,x,.52,0,.15,.24);h.rotation.z=Math.PI/2}box(g,RED,0,1.67,0,2.22,.16,1.52);for(let x of [-.92,.92])box(g,WOOD,x,1.28,0,.12,1,.12);break;
 case 'flowerbox':box(g,WOOD,0,.5,0,2.0,.90,1.28);box(g,standard(0x597853),0,1.01,0,1.90,.22,1.18);for(let i=0;i<6;i++)mesh(g,BALL,i%2?PINK:basic(0xffce68),-.74+i*.3,1.23,Math.sin(i)*.27,.22,.22,.22);break;
 case 'marketstall':stall(g);break;
 case 'signboard':signboard(g);break;
 case 'trafficbarrier':for(let x of [-1.1,1.1])box(g,METAL,x,.29,0,.5,.58,.75);for(let i=0;i<7;i++)box(g,i%2?CREAM:standard(0xf18445),-1.15+i*.38,.89,0,.40,.50,.26,0,0);box(g,METAL,0,.89,-.17,2.65,.57,.1);break;
 case 'neonsign':signboard(g,true);break;
 case 'cargo':box(g,standard(0x536d90),0,1.05,0,3.8,2.1,2.6);for(let i=0;i<10;i++)for(let z of [-1.32,1.32])box(g,METAL,-1.7+i*.38,1.05,z,.10,2.12,.13);for(let x of [-1.91,1.91])for(let y of [.12,1.98])box(g,CYAN,x,y,0,.13,.13,2.65);break;
 case 'parkbench':for(let x of [-1.04,1.04]){box(g,METAL,x,.37,0,.17,.74,.81);box(g,METAL,x,.78,-.36,.17,1.55,.15);box(g,METAL,x,.93,.10,.17,.13,.65)}for(let i=0;i<4;i++){box(g,WOOD,0,.73,-.34+i*.21,2.48,.11,.18);box(g,WOOD,0,.96+i*.17,-.42,2.48,.14,.10)}break;
 case 'bollard':for(let x of [-.8,.8]){cyl(g,METAL,x,.58,0,.31,1.16);cyl(g,standard(0xedcc44),x,.88,0,.33,.14);cyl(g,PINK,x,1.16,0,.29,.12)}break;
 default:return null;
 }return g
}
export function debrisColor(type){return ({hay:0xd9b04d,farmfence:0xf0e5d0,feedbin:0xb9854f,barn:0xb54a37,logstack:0x9d6139,stump:0x9a653a,cabin:0x815131,boulder:0x9ba6ac,marketcart:0xd48e58,flowerbox:0x9a7755,marketstall:0xe37c62,signboard:0xd7b784,trafficbarrier:0xf49e50,neonsign:0xf477b8,cargo:0x638ab0,bollard:0xe6c84d,parkbench:0xb17c4c})[type]}
function farm(world,c,r,resources){
 const tile=groundTile('farm');resources.push(tile);roadStrip(world,c,-8.8,8.8,new MeshStandardMaterial({map:tile,roughness:.97}));
 const stems=[],heads=[],rows=[];for(let side of [-1,1])for(let k=0;k<10;k++){let x=side*(10.3+k*2.8);for(let d=6;d<c.length+28;d+=2.5){let dx=x+(r()-.5)*.55,dy=d+(r()-.5)*1.2,y=ground(c,dx,dy),h=.68+r()*.35;stems.push({x:dx,y:y+h*.4,z:-dy,sx:.035,sy:h*.8,sz:.035,color:0xb8a44f});heads.push({x:dx,y:y+h,z:-dy,sx:.14,sy:.23,sz:.12,rz:(r()-.5)*.28,color:r()>.5?0xe8c35c:0xd0a54e})}if(k<7)roadStrip(world,c,x-.76,x+.76,standard(k%2?0xae995b:0xb6a369),.012)}
 batch(world,CYL,standard(0xffffff),stems);batch(world,ROCK,standard(0xffffff),heads);
 for(let d=22,i=0;d<c.length+50;d+=52,i++){const side=i%2?-1:1,g=placed(world,c,side*27,d,2);barn(g);let other=placed(world,c,side*37,d+8,1.6);cyl(other,standard(0xbabfc3),0,2,0,1.22,4);mesh(other,CONE,ROOF,0,4.45,0,1.35,.95,1.35);
 let stack=placed(world,c,-side*24,d+8);hay(stack);let stack2=placed(world,c,-side*27,d+11);hay(stack2)}
 const rails=[],posts=[];for(let side of [-1,1])for(let d=9;d<c.length+28;d+=4.5){let x=side*22.2,y=ground(c,x,d);posts.push({x,y:y+.73,z:-d,sx:.25,sy:1.46,sz:.26});for(let y0 of [.38,.98])rails.push({x,y:y+y0,z:-d-2.25,sx:.18,sy:.17,sz:4.55})}batch(world,BOX,WHITE,rails);batch(world,BOX,WOOD,posts);
 // Distinct windmill landmark at the entrance.
 let mill=placed(world,c,-28,10,1.25);mesh(mill,new CylinderGeometry(1.1,1.65,5.2,12),CREAM,0,2.6,0);mesh(mill,CONE,ROOF,0,5.6,0,1.6,1.15,1.6);let rotor=new Group();rotor.position.set(0,4.55,1.5);mill.add(rotor);for(let i=0;i<4;i++){let a=new Group();a.rotation.z=i*Math.PI/2;rotor.add(a);box(a,DARKWOOD,0,1.7,0,.13,3.4,.12);box(a,WHITE,.23,2.05,.04,.45,2.4,.08)}return {tick(t){rotor.rotation.z=t*.37}}
}
function forest(world,c,r,resources){
 const tile=groundTile('forest');resources.push(tile);roadStrip(world,c,-8.7,8.7,new MeshStandardMaterial({map:tile,roughness:1}));
 const stems=[],needles=[],crowns=[],ferns=[],stones=[];for(let i=0;i<430;i++){let d=5+r()*(c.length+40),x=(r()>.5?1:-1)*(18.8+r()*34),h=6+r()*9,y=ground(c,x,d),z=-d;
 stems.push({x,y:y+h*.42,z,sx:h*.060,sy:h*.84,sz:h*.061,color:r()>.5?0x745136:0x4d4237});
 if(r()>.23){for(let j=0;j<4;j++){let f=1-j*.19;needles.push({x,y:y+h*(.43+j*.15),z,sx:h*.34*f,sy:h*.43*f,sz:h*.34*f,ry:r()*6.28,color:r()>.55?0x406e42:0x28583d})}}
 else for(let j=0;j<3;j++){let a=j*2.094;crowns.push({x:x+Math.cos(a)*h*.15,y:y+h*.84+(j%2)*h*.06,z:z+Math.sin(a)*h*.14,sx:h*.31,sy:h*.22,sz:h*.30,color:r()>.5?0x608d46:0x376f47})}}
 batch(world,CYL,standard(0xffffff),stems);batch(world,CONE,standard(0xffffff),needles);batch(world,ROCK,standard(0xffffff),crowns);
 for(let i=0;i<900;i++){let d=3+r()*(c.length+30),x=(r()>.5?1:-1)*(9+r()*25),y=ground(c,x,d),k=.25+r()*.55;for(let j=0;j<3;j++)ferns.push({x,y:y+k*.45,z:-d,sx:k*.14,sy:k*.8,sz:k*.24,rz:(j-1)*.66,ry:r()*5,color:j%2?0x5c893f:0x7aa04c});if(i%6===0)stones.push({x,y:y+k*.28,z:-d,sx:k,sy:k*.66,sz:k*.8,color:0x879389})}
 batch(world,CONE,standard(0xffffff),ferns);batch(world,ROCK,standard(0xffffff),stones);
 for(let d=25,i=0;d<c.length+22;d+=61,i++){let g=placed(world,c,(i%2?-1:1)*26,d,1.6);cabin(g);let l=placed(world,c,-(i%2?-1:1)*24,d+8,1.3);logstack(l)}
 return {tick(){}}
}
function lamp(g,height=4,urban=false){cyl(g,METAL,0,height/2,0,.07,height);box(g,METAL,0,height-.10,.35,.13,.13,.72);mesh(g,BALL,urban?CYAN:GLASS,0,height-.24,.71,.25,.19,.25);mesh(g,CONE,METAL,0,height-.04,.71,.37,.17,.37)}
function town(world,c,r,resources){
 const tile=groundTile('town');resources.push(tile);roadStrip(world,c,-20,20,new MeshStandardMaterial({map:tile,roughness:.9}));for(let side of [-1,1])roadStrip(world,c,side*20,side*23,standard(0xc6b7a0),.06);
 const walls=[],roofs=[],windows=[],doors=[],trim=[],colors=[0xe2bb94,0xb1d1ba,0xd9a6af,0xb6b9d0,0xe9d2a1];
 for(let side of [-1,1])for(let d=7,i=0;d<c.length+45;d+=10.5,i++){let x=side*(27+r()*1.5),y=ground(c,x,d),h=4.1+r()*2.5,w=6.9,z=-d,depth=8.8,col=colors[(i+(side>0?2:0))%colors.length];walls.push({x,y:y+h/2,z,sx:w,sy:h,sz:depth,color:col});for(let s of [-1,1])roofs.push({x:x+s*w*.28,y:y+h+1,z,sx:w*.65,sy:.23,sz:depth+.8,rz:-s*.41,color:i%2?0x944e43:0x625d69});
  let inner=x-side*(w/2+.03);for(let j=0;j<3;j++){let dz=z+(j-1)*2.5;windows.push({x:inner,y:y+h*.70,z:dz,sx:.08,sy:.78,sz:1.03,color:0xffdc91});trim.push({x:inner,y:y+h*.70,z:dz,sx:.12,sy:.86,sz:1.12,color:0x7a6554});if(j!==1)windows.push({x:inner,y:y+1.36,z:dz,sx:.10,sy:1.20,sz:1.50,color:0xd0e6e3})}
  doors.push({x:inner,y:y+1.15,z,sx:.13,sy:2.3,sz:1.22,color:0x855e43});windows.push({x,y:y+h*.60,z:z+depth*.5+.03,sx:1.25,sy:.88,sz:.08,color:0xffdb96});
  if(i%2===0){const l=placed(world,c,side*20.7,d+2);lamp(l,3.65);if(i%4===0){let g=placed(world,c,side*22.7,d-3,.8);stall(g)}}
 }
 batch(world,BOX,standard(0xffffff),walls);batch(world,BOX,standard(0xffffff),roofs);batch(world,BOX,standard(0xffffff),trim);batch(world,BOX,basic(0xffffff),windows);batch(world,BOX,standard(0xffffff),doors);
 for(let d=12;d<c.length;d+=38){for(let i=0;i<5;i++){let x=-18+i*9;let y=ground(c,x,d)+.06;box(world,CREAM,x,y,-d,4.5,.04,.70)}}
 return {tick(){}}
}
function city(world,c,r,resources){
 const tile=groundTile('city');resources.push(tile);
 roadStrip(world,c,-20.5,20.5,new MeshStandardMaterial({map:tile,color:0xc3cedf,roughness:.28,metalness:.15}));for(let side of [-1,1])roadStrip(world,c,side*20.5,side*24.2,standard(0x465269,.36),.055);
 const buildings=[],tops=[],windows=[],neon=[],edges=[],signs=['GLOW','ORBIT','NIGHT','LUMEN','PIXEL','NOVA','STAR','WAVE'],colors=['#ff73be','#60f3ff','#b58cff','#ffc069','#79ffad'];
 for(let side of [-1,1])for(let row=0;row<2;row++)for(let d=row?-7:-1,i=0;d<c.length+72;d+=row?15:12,i++){
  let x=side*(row?45+r()*6:29+r()*2),w=row?11+r()*5:8.6+r()*2,dep=row?13:10.7,y=ground(c,x,d),h=(row?17:10)+r()*(row?29:20),z=-d;
  const palette=[0x263855,0x30344c,0x222d4b,0x323a62,0x39446b],col=palette[(i+row+(side>0?1:0))%palette.length];buildings.push({x,y:y+h/2,z,sx:w,sy:h,sz:dep,color:col});tops.push({x,y:y+h+.14,z,sx:w+.25,sy:.28,sz:dep+.25,color:0x3f5776});if(i%4===0)tops.push({x,y:y+h+2.5,z,sx:.16,sy:5,sz:.16,color:0x7890b4});
  let inner=x-side*(w/2+.035);const wc=[0x80d7f6,0xffc17a,0x91f1e4,0xe892db,0x8ab3fb];for(let yy=2.2;yy<h-.8;yy+=2.3){for(let j=0;j<3;j++){if(r()>.31)windows.push({x:inner,y:y+yy,z:z+(j-1)*2.75,sx:.035,sy:.93,sz:1.16,color:wc[(j+i+Math.floor(yy))%wc.length]});if(r()>.37)windows.push({x:x+(j-1)*w*.27,y:y+yy,z:z+dep/2+.035,sx:1.05,sy:.91,sz:.035,color:wc[(j+i)%wc.length]})}}
  if(!row){const neonColor=colors[(i+(side>0?2:0))%colors.length],sign=neonMaterial(signs[(i+(side>0?3:0))%signs.length],neonColor);let height=Math.min(h-1,4.8+i%3*1.35);
   mesh(world,PLANE,sign,inner-side*.09,y+height,z+1.9,3.9,2.6,1,side<0?Math.PI/2:-Math.PI/2);mesh(world,PLANE,sign,x-side*w*.19,y+height,z+dep*.5+.12,3.7,2.3,1);
   edges.push({x:inner,y:y+h*.5,z:z+dep*.5-.04,sx:.09,sy:h*.85,sz:.12,color:new Color(neonColor).getHex()});
   if(i%3===0){let l=placed(world,c,side*21.2,d+2);lamp(l,4.4,true)}
  }
 }
 batch(world,BOX,standard(0xffffff,.42,.12),buildings);batch(world,BOX,standard(0xffffff,.28,.2),tops);batch(world,BOX,basic(0xffffff),windows);batch(world,BOX,basic(0xffffff),edges);
 // Road-facing neon pylons are placed beyond the boulder's reachable lane,
 // with larger original lettering that remains legible on a small screen.
 for(let side of [-1,1])for(let d=46,i=0;d<c.length+35;d+=42,i++){
  const x=side*24.2,y=ground(c,x,d),z=-d,tone=colors[(i+(side>0?1:0))%colors.length],name=signs[(i+(side>0?3:0))%signs.length];
  box(world,METAL,x,y+2.35,z,.38,4.7,.38);box(world,METAL,x,y+6.0,z,5.65,3.72,.33);
  mesh(world,PLANE,neonMaterial(name,tone),x,y+6,z+.19,5.45,3.5,1);
 }
 // Road paint and elongated coloured highlights imitate wet neon reflections.
 const stripe=[],glints=[];for(let d=0;d<c.length+25;d+=6){stripe.push({x:0,y:ground(c,0,d)+.042,z:-d,sx:.18,sy:.019,sz:2.3,color:0xaac2da});for(let side of [-1,1]){stripe.push({x:side*18.7,y:ground(c,side*18.7,d)+.042,z:-d,sx:.11,sy:.018,sz:5.8,color:0x7090b2});let x=side*(5+r()*12),y=ground(c,x,d)+.07;glints.push({x,y,z:-d,sx:.3+r()*1.9,sy:.019,sz:1.1+r()*4.8,color:[0x734b80,0x3c758e,0x5265a3,0x8e526f][Math.floor(r()*4)]})}}
 batch(world,BOX,new MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.62}),stripe);batch(world,BOX,new MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.39}),glints);
 const skyMoon=mesh(world,BALL,basic(0xf5edcb),-9,23,-105,4.4,4.4,4.4),haloTex=texture(128,(ctx,n)=>{const g=ctx.createRadialGradient(n/2,n/2,n*.1,n/2,n/2,n*.5);g.addColorStop(0,'#dbe5ff56');g.addColorStop(1,'#b2ceff00');ctx.fillStyle=g;ctx.fillRect(0,0,n,n)});resources.push(haloTex);
 const halo=mesh(world,PLANE,new MeshBasicMaterial({map:haloTex,transparent:true,depthWrite:false}),-9,23,-104,17,17,1);
 const petalGeo=new PlaneGeometry(.24,.4);const petals=new InstancedMesh(petalGeo,new MeshBasicMaterial({color:0xffffff,side:DoubleSide,transparent:true,opacity:.88}),36);world.add(petals);const sparks=new InstancedMesh(BALL,new MeshBasicMaterial({color:0xffffff}),40);world.add(sparks);const dummy=new Object3D(),petalData=Array.from({length:36},()=>({x:(r()-.5)*27,d:r()*43,y:r()*11,phase:r()*6.28,spd:.5+r()}));
 for(let i=0;i<36;i++)petals.setColorAt(i,new Color(i%2?0xff8fb8:0xf6b1d7));for(let i=0;i<40;i++)sparks.setColorAt(i,new Color([0xff8fc9,0x9fefff,0xffd87f,0xab9dff][i%4]));let enabled=true;
 return {setParticles(on){enabled=on;petals.visible=on;sparks.visible=on},tick(t,position){const x0=position.x,d0=-position.z;skyMoon.position.set(x0*.12-10,ground(c,0,d0)+12.6,-d0-105);halo.position.copy(skyMoon.position);halo.position.z+=.5;if(!enabled)return;
  petalData.forEach((p,i)=>{const d=d0-7+((p.d+t*p.spd*1.6)%43),x=x0+p.x+Math.sin(t*.8+p.phase)*1.6,y=ground(c,x,d)+.9+((p.y+t*.7)%11);dummy.position.set(x,y,-d);dummy.rotation.set(t+p.phase,p.phase+t*.43,Math.sin(t+p.phase));dummy.scale.setScalar(.8+(i%4)*.15);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)});petals.instanceMatrix.needsUpdate=true;
  for(let i=0;i<40;i++){const n=i%20,k=i<20?0:1,life=(t*.23+k*.43)%1,a=n/20*Math.PI*2,rad=life*6.1,scale=Math.max(.001,(1-life)*.16);dummy.position.set(x0*.15+(k?9:-11)+Math.cos(a)*rad,ground(c,0,d0)+12+k*3+Math.sin(a)*rad-life*life*2,-d0-82-k*8);dummy.rotation.set(0,0,0);dummy.scale.setScalar(scale);dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix)}sparks.instanceMatrix.needsUpdate=true
 }}
}
function harbor(world,c,r,resources){
 const curve=d=>Math.sin(Math.max(0,d)*.033)*3.5,tile=groundTile('city');resources.push(tile);
 roadStrip(world,c,-19.8,19.8,new MeshStandardMaterial({map:tile,color:0xd4d9d4,roughness:.69}),.028,curve);
 for(let side of [-1,1])roadStrip(world,c,side*19.8,side*23.4,standard(0xe1c8a0),.065,curve);
 const waterTile=texture(128,(ctx,n)=>{ctx.fillStyle='#509ec2';ctx.fillRect(0,0,n,n);for(let i=0;i<55;i++){let x=r()*n,y=r()*n;ctx.strokeStyle=i%3?'#a8e5db50':'#2e719e55';ctx.lineWidth=1+r()*2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+9,y+2,x+20,y);ctx.stroke()}});waterTile.wrapS=waterTile.wrapT=1000;resources.push(waterTile);
 roadStrip(world,c,31,80,new MeshStandardMaterial({map:waterTile,color:0xffffff,roughness:.26,metalness:.06}),.08);
 const marks=[],walls=[],roofs=[],windows=[],trunks=[],leaves=[];
 for(let d=0;d<c.length+30;d+=6){let x=curve(d);marks.push({x,y:ground(c,x,d)+.052,z:-d,sx:.20,sy:.03,sz:2.85});for(let side of [-1,1])marks.push({x:x+side*18.6,y:ground(c,x+side*18.6,d)+.054,z:-d,sx:.13,sy:.03,sz:5.8})}
 for(let d=14;d<c.length;d+=39)for(let j=0;j<11;j++){let x=curve(d)+(j-5)*2.9;marks.push({x,y:ground(c,x,d)+.056,z:-d,sx:1.5,sy:.025,sz:2.25})}batch(world,BOX,WHITE,marks);
 for(let d=8,i=0;d<c.length+25;d+=12.8,i++){
  let x=-31+curve(d)*.55,y=ground(c,x,d),z=-d,h=4.1+r()*2.4,w=7.5,depth=9.2,col=[0xffd7a8,0xf4c49b,0xf9dcae,0xd8dab4][i%4];walls.push({x,y:y+h*.5,z,sx:w,sy:h,sz:depth,color:col});
  for(let s of [-1,1])roofs.push({x:x+s*w*.27,y:y+h+1,z,sx:w*.63,sy:.22,sz:depth+.55,rz:s*-.39,color:i%2?0xd5744a:0xc85f38});
  for(let q=0;q<3;q++)windows.push({x:x+w*.5+.02,y:y+h*.68,z:z+(q-1)*2.55,sx:.075,sy:.90,sz:1.08,color:0x86b3bd});
  windows.push({x,y:y+.99,z:z+depth*.5+.03,sx:1.4,sy:1.98,sz:.08,color:0xad7c5a});
  let tx=24.8+curve(d)*.25,ty=ground(c,tx,d),hh=4+r()*2.4;trunks.push({x:tx,y:ty+hh*.4,z:-d,sx:.22,sy:hh*.8,sz:.22});
  for(let j=0;j<3;j++){let a=j*2.094;leaves.push({x:tx+Math.cos(a)*1.0,y:ty+hh*.82+(j%2)*.65,z:-d+Math.sin(a)*.9,sx:1.7,sy:1.45,sz:1.55,color:0x76a75e})}
  if(i%3===0){let l=placed(world,c,22.8+curve(d)*.25,d+4);lamp(l,3.7);let b=placed(world,c,26.8,d+7,.85);specialProp({type:'parkbench'}).children.slice().forEach(o=>b.add(o))}
  if(i%7===0){let pool=placed(world,c,26.4,d+5,1);mesh(pool,new CylinderGeometry(3.15,3.15,.14,22),CREAM,0,.1,0,1,1,1.55);mesh(pool,new CylinderGeometry(2.77,2.77,.045,22),standard(0x76bdd8,.2),0,.191,0,1,1,1.55)}
 }
 batch(world,BOX,standard(0xffffff),walls);batch(world,BOX,standard(0xffffff),roofs);batch(world,BOX,basic(0xffffff),windows);batch(world,CYL,WOOD,trunks);batch(world,ROCK,standard(0xffffff),leaves);
 // Real modeled rotating fair wheel: rim, spokes, hanging gondolas and A-frame.
 const ferris=placed(world,c,28,66),hub=9.2,wheel=new Group();wheel.position.y=hub;ferris.add(wheel);const rimMat=standard(0xf2dfb0,.4,.12),paint=standard(0xcd744d);
 for(let z of [-.60,.60])mesh(wheel,new TorusGeometry(7.2,.19,7,52),rimMat,0,0,z);
 cyl(ferris,METAL,0,9.2,0,.32,2.3).rotation.x=Math.PI/2;
 for(let side of [-1,1]){box(ferris,paint,side*2.1,4.25,.8,.37,9.2,.42,0,side*.48);box(ferris,paint,side*2.1,4.25,-.8,.37,9.2,.42,0,side*.48)}
 const cars=[];for(let i=0;i<12;i++){let a=i*Math.PI/6,s=Math.sin(a),co=Math.cos(a);box(wheel,rimMat,s*3.5,co*3.5,0,.11,7.0,.11,0,-a);let g=new Group();g.position.set(s*7.2,co*7.2,0);wheel.add(g);box(g,METAL,0,-.48,0,.12,.96,.13);box(g,standard([0xd98750,0x74a8c9,0xe5d05e,0x91bc7c][i%4]),0,-1.15,0,1.25,1.1,1.05);box(g,CREAM,0,-.66,.02,1.38,.12,1.13);cars.push(g)}
 // A long suspension span over the waterfront, with cable catenaries.
 const bridge=placed(world,c,50,132),bg=standard(0x9e6f58,.55);box(bridge,bg,8,3.8,0,57,.45,3.6);
 for(let x of [-14,28]){for(let z of [-1.3,1.3])box(bridge,bg,x,8,z,.60,16.0,.60);box(bridge,bg,x,13,0,.65,.60,3.4)}
 for(let z of [-1.35,1.35]){let pts=[new Vector3(-20,5,z),new Vector3(-14,15.7,z),new Vector3(7,5.1,z),new Vector3(28,15.7,z),new Vector3(36,4.8,z)];mesh(bridge,new TubeGeometry(new CatmullRomCurve3(pts),48,.10,6,false),bg,0,0,0);for(let x=-12;x<28;x+=3){const y=5.2+Math.abs(x-7)*.42;box(bridge,bg,x,(y+4)/2,z,.085,Math.max(.2,y-4),.085)}}
 for(let d=42;d<c.length;d+=58){let booth=placed(world,c,27.4,d,1.25);stall(booth)}
 return {tick(t){wheel.rotation.z=t*.105;for(let g of cars)g.rotation.z=-wheel.rotation.z}}
}
export function decorateWorld(world,c){
 const resources=[],r=rng(c.seed+991);let a;
 if(c.theme.id==='farm')a=farm(world,c,r,resources);else if(c.theme.id==='forest')a=forest(world,c,r,resources);else if(c.theme.id==='town')a=town(world,c,r,resources);else if(c.theme.id==='city')a=city(world,c,r,resources);else if(c.theme.id==='harbor')a=harbor(world,c,r,resources);else return null;
 return {tick:a.tick||(()=>{}),setParticles:a.setParticles||(()=>{}),dispose(){for(let t of resources)t.dispose()}}
}
