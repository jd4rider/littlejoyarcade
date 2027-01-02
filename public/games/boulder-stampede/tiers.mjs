// Original procedural upgrade forms; no external textures or models.
import {Group,Mesh,MeshStandardMaterial,BoxGeometry,CylinderGeometry,ConeGeometry,TorusGeometry,PlaneGeometry,IcosahedronGeometry,BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,DoubleSide,CatmullRomCurve3,TubeGeometry,Vector3} from './three.min.mjs';
import {rng,ROCK_TIERS,tierIndex,ground} from './engine.mjs?v=2';
const C=(r,g,b)=>'rgb('+Math.round(r)+','+Math.round(g)+','+Math.round(b)+')';
const v=(x,y,z)=>new Vector3(x,y,z);
function texture(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
function crackNetwork(ctx,n,glowOnly=false){
 const random=rng(992173),cols=7,rows=6,points=[];
 for(let y=0;y<=rows;y++){let a=[];for(let x=0;x<=cols;x++)a.push([n*x/cols+(x===0||x===cols?0:(random()-.5)*26),n*y/rows+(y===0||y===rows?0:(random()-.5)*27)]);points.push(a)}
 ctx.fillStyle=glowOnly?'#000':'#21252b';ctx.fillRect(0,0,n,n);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const a=points[y][x],b=points[y][x+1],c=points[y+1][x+1],d=points[y+1][x];
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.lineTo(...d);ctx.closePath();
  if(!glowOnly){const k=23+random()*22;ctx.fillStyle=C(k,k+2,k+5);ctx.fill()}
  ctx.lineJoin='bevel';ctx.strokeStyle=glowOnly?'#ab1a00':'#8d2a0a';ctx.lineWidth=6;ctx.stroke();
  ctx.strokeStyle=glowOnly?'#ff6a12':'#ff5b13';ctx.lineWidth=3.3;ctx.stroke();
  if(random()>.32){ctx.strokeStyle=glowOnly?'#ffcf54':'#ffb431';ctx.lineWidth=1.1;ctx.stroke()}
 }
}
function rockTexture(t){
 return texture(256,(ctx,n)=>{
  const random=rng(123789+t*773),colors=[[161,156,142],[162,180,186],[93,139,74],[35,38,42],[158,216,231],[210,159,48]],base=colors[t];
  if(t===3){crackNetwork(ctx,n);return}
  const g=ctx.createLinearGradient(0,0,n,n);g.addColorStop(0,C(base[0]+24,base[1]+24,base[2]+20));g.addColorStop(1,C(base[0]-27,base[1]-27,base[2]-24));ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
  if(t===1){ctx.lineWidth=4;for(let i=-4;i<12;i++){ctx.beginPath();ctx.moveTo(-18,i*31);ctx.bezierCurveTo(65,i*31-23,139,i*31+22,n+18,i*31-17);ctx.strokeStyle=i%3===0?'#667c8585':'#e4edeb99';ctx.lineWidth=i%3===0?9:3;ctx.stroke()}}
  if(t===2){
   for(let i=0;i<44;i++){let x=random()*n,y=random()*n,r=12+random()*35;let a=ctx.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,i%3?'#b4d45cbb':'#2f622aab');a.addColorStop(1,'#517b3500');ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2)}
   for(let i=0;i<6;i++){ctx.beginPath();let y=i*46+17;ctx.moveTo(0,y);for(let x=0;x<=n;x+=14)ctx.lineTo(x,y+Math.sin(x*.025+i)*18+(random()-.5)*9);ctx.strokeStyle='#d5e8aeab';ctx.lineWidth=2.5;ctx.stroke()}
  }
  if(t===4){for(let i=0;i<48;i++){let x=random()*n,y=random()*n,w=22+random()*55,h=18+random()*60;ctx.beginPath();ctx.moveTo(x,y-h*.55);ctx.lineTo(x+w*.55,y);ctx.lineTo(x+w*.17,y+h*.65);ctx.lineTo(x-w*.48,y+h*.26);ctx.closePath();ctx.fillStyle=i%3===0?'#eefdfd88':i%3===1?'#469ec588':'#75bfdc70';ctx.fill();ctx.strokeStyle='#d9f9fbc0';ctx.lineWidth=.8;ctx.stroke()}}
  if(t===5){for(let i=0;i<27;i++){const x=random()*n,y=random()*n,r=5+random()*15;let a=ctx.createRadialGradient(x-r*.23,y-r*.25,1,x,y,r);a.addColorStop(0,'#725120');a.addColorStop(.62,'#a27821');a.addColorStop(.80,'#fff2a2');a.addColorStop(1,'#d5a83e00');ctx.fillStyle=a;ctx.fillRect(x-r,y-r,r*2,r*2)}}
  for(let i=0;i<(t===4?360:3400);i++){let x=random()*n,y=random()*n,r=.3+random()*(t===2?2.6:1.5),k=random()>.5;ctx.fillStyle=k?'#fffbea36':'#26333a27';ctx.beginPath();ctx.ellipse(x,y,r,r*.7,random()*6.28,0,6.28);ctx.fill()}
 });
}
export function makeRockForm(level){
 const tier=tierIndex(level),round=ROCK_TIERS[tier].roundness,detail=[3,5,4,4,3,5][tier],g=new IcosahedronGeometry(1,detail),p=g.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),rough=(1-round)*.10;
  let n=1+rough*(Math.sin(x*8+y*5+z*4)+.64*Math.cos(y*12-z*7+x*3)+.8*Math.sin(z*9+x*7));
  if(tier===4)n+=.055*Math.pow(Math.abs(Math.sin(x*7+y*9-z*3)),5);
  if(tier===5)n-=.028*Math.pow(Math.abs(Math.sin(x*26+y*17+z*14)),15);
  p.setXYZ(i,x*n,y*n*(.89+round*.105),z*n);
  let shade=.87+.10*Math.sin(x*9+y*7-z*6)+.035*Math.cos(y*35+x*31+z*19);
  if(tier===4)shade=.83+.16*Math.abs(Math.sin(x*13+y*8+z*3));
  colors.push(shade,shade+.016,shade+.02)
 }
 g.setAttribute('color',new Float32BufferAttribute(colors,3));g.computeVertexNormals();
 // Rounded forms blend radial normals with the actual sculpted facets;
 // glacier quartz intentionally keeps its many crisp crystalline faces.
 const normals=g.attributes.normal,smooth=[.08,.62,.73,.67,.18,.93][tier],radial=v(0,0,0),normal=v(0,0,0);
 for(let i=0;i<p.count;i++){radial.set(p.getX(i),p.getY(i)/(.89+round*.105),p.getZ(i)).normalize();normal.set(normals.getX(i),normals.getY(i),normals.getZ(i)).lerp(radial,smooth).normalize();normals.setXYZ(i,normal.x,normal.y,normal.z)}
 normals.needsUpdate=true;
 const map=rockTexture(tier),emissiveMap=tier===3?texture(256,(ctx,n)=>crackNetwork(ctx,n,true)):null;
 const material=new MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:[.045,.016,.038,.049,.024,.026][tier],color:0xffffff,roughness:[.95,.48,.76,.70,.27,.33][tier],metalness:[0,.035,.04,.1,.16,.22][tier],...(tier===3?{emissive:0xff7528,emissiveMap,emissiveIntensity:1.6}:{})});
 return {tier,geometry:g,material,dispose(){g.dispose();map.dispose();emissiveMap?.dispose();material.dispose()}};
}
const postPalette=[[0x9b6036,0xc28a4d,0x70452d],[0x8c482b,0xc9794b,0xc2aa81],[0xb89566,0xd9cc96,0x487d9a],[0x47555d,0xe9b442,0x25313a],[0x8d9ba2,0xc8e1df,0x386987],[0x567b8b,0x88edda,0x293c54]];
const bandColors=[['#e9c68f','#ab824d'],['#f5dfb3','#d74136'],['#e7e9d9','#387eb1'],['#353c3d','#dfba41'],['#397ca4','#a8e0ec'],['#26334a','#5dffd8']];
function bandTexture(t){return texture(128,(ctx,n)=>{
 const [a,b]=bandColors[t];ctx.fillStyle=a;ctx.fillRect(0,0,n,n);
 if(t===0){for(let x=0;x<n;x+=5){ctx.fillStyle='#8f603526';ctx.fillRect(x,0,1,n)}}
 else if(t===1||t===2||t===4){const stripe=t===1?10:7;for(let x=-n;x<2*n;x+=stripe*2){ctx.fillStyle=b;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+stripe,0);ctx.lineTo(x+stripe+n*.32,n);ctx.lineTo(x+n*.32,n);ctx.fill()}for(let y=0;y<n;y+=5){ctx.fillStyle='#ffffff35';ctx.fillRect(0,y,n,1)}}
 else{ctx.fillStyle=b;ctx.fillRect(0,15,n,t===5?8:3);ctx.fillRect(0,n-18,n,t===5?8:3);if(t===5)ctx.fillRect(0,n/2-2,n,4);for(let x=0;x<n;x+=9){ctx.fillStyle='#ffffff13';ctx.fillRect(x,0,2,n)}}
 })}
function put(group,g,m,x,y,z,sx=1,sy=1,sz=1){let o=new Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);group.add(o);return o}
function box(group,m,x,y,z,sx,sy,sz){return put(group,new BoxGeometry(1,1,1),m,x,y,z,sx,sy,sz)}
function cylinder(group,m,x,y,z,rad,height,segments=12){return put(group,new CylinderGeometry(rad,rad,height,segments),m,x,y,z)}
function ring(group,m,x,y,z,r,t,vertical=false){let a=put(group,new TorusGeometry(r,t,7,24),m,x,y,z);if(!vertical)a.rotation.x=Math.PI/2;return a}
export function makeSlingKit(level,c){
 const tier=tierIndex(level),[bodyColor,trimColor,anchorColor]=postPalette[tier],posts=new Group(),postX=3.85+tier*.145,h=2.35+tier*.16,anchorH=h-.36,d=-.1;
 const body=new MeshStandardMaterial({color:bodyColor,roughness:tier<3?.8:.39,metalness:tier<3?.04:.25}),trim=new MeshStandardMaterial({color:trimColor,roughness:.43,metalness:.2,...(tier===5?{emissive:0x47ffe0,emissiveIntensity:.35}:{})}),anchor=new MeshStandardMaterial({color:anchorColor,roughness:.48,metalness:.2});
 for(const side of [-1,1]){
  const x=side*postX,y=ground(c,x,d);
  if(tier<=2){
   cylinder(posts,body,x,y+h/2,-d,tier===0?.27:.32,h,tier===1?8:16);cylinder(posts,trim,x,y+h-.02,-d,.35,.18,12);
   for(let k=0;k<2;k++)ring(posts,tier===0?anchor:trim,x,y+anchorH+k*.14,-d,.34,.055);
   if(tier===1){cylinder(posts,anchor,x,y+.14,-d,.42,.26,8);for(let k=0;k<3;k++)ring(posts,trim,x,y+.33+k*.20,-d,.32,.032)}
   if(tier===2){const brace=box(posts,body,x+side*.48,y+.70,-d,.22,1.45,.25);brace.rotation.z=side*.50;box(posts,anchor,x,y+.09,-d,.84,.16,.72);box(posts,anchor,x,y+anchorH,-d,.81,.26,.51);ring(posts,trim,x,y+anchorH,-d+.32,.23,.075,true)}
  } else {
   box(posts,body,x,y+h/2,-d,.55,h,.55);box(posts,trim,x,y+h-.09,-d,.78,.18,.78);box(posts,anchor,x,y+.08,-d,1.05,.16,1.0);
   for(let j=0;j<4;j++)put(posts,new CylinderGeometry(.075,.075,.045,6),trim,x+((j%2)*2-1)*.39,y+.19,-d+((j<2?1:-1)*.38)).rotation.x=Math.PI/2;
   box(posts,trim,x,y+anchorH,-d,.84,.40,.67);cylinder(posts,anchor,x,y+anchorH,-d+.36,.27,.20,12).rotation.x=Math.PI/2;ring(posts,trim,x,y+anchorH,-d+.48,.24,.06,true);
   if(tier===3){box(posts,trim,x,y+h*.43,-d+.286,.57,.16,.025);box(posts,anchor,x,y+h*.23,-d+.29,.21,.55,.04)}
   if(tier>=4){const brace=box(posts,body,x+side*.41,y+h*.28,-d,.23,h*.57,.25);brace.rotation.z=side*.41;ring(posts,anchor,x,y+anchorH,-d-.40,.37,.085,true)}
   if(tier===5){box(posts,trim,x,y+h*.48,-d+.284,.08,h*.56,.024);ring(posts,trim,x,y+anchorH+.44,-d+.30,.20,.07,true);box(posts,trim,x+side*.40,y+.22,-d,.45,.11,.64)}
  }
 }
 const map=bandTexture(tier),material=new MeshStandardMaterial({color:0xffffff,map,roughness:tier===3?.92:tier>3?.38:.65,metalness:tier>3?.12:0,side:DoubleSide,...(tier===5?{emissive:0x265b56,emissiveIntensity:.65}:{})});
 function geometry(points,pull=0){
  const curve=new CatmullRomCurve3(points),tension=1-.19*pull;
  if(tier<3)return new TubeGeometry(curve,32,(tier===0?.13:tier===1?.145:.16)*tension,9,false);
  const path=curve.getPoints(32),pos=[],uv=[],idx=[],halfH=(tier===3?.22:.25)*tension,halfW=.065;
  for(let i=0;i<path.length;i++){let a=path[i],b=path[Math.min(i+1,path.length-1)],prev=path[Math.max(0,i-1)],t=b.clone().sub(prev).normalize(),normal=v(-t.z,0,t.x).normalize();
   for(let k=0;k<4;k++){const dy=k<2?-halfH:halfH,side=k===0||k===3?1:-1;let q=a.clone().addScaledVector(normal,side*halfW);q.y+=dy;pos.push(q.x,q.y,q.z);uv.push(i/(path.length-1),k/3)}
   if(i){let a=(i-1)*4,b=i*4;for(let k=0;k<4;k++){let l=(k+1)%4;idx.push(a+k,b+k,a+l,b+k,b+l,a+l)}}
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
 }
 return {tier,posts,postX,anchorH,d,material,geometry,dispose(){posts.traverse(o=>o.geometry?.dispose());body.dispose();trim.dispose();anchor.dispose();material.dispose();map.dispose()}};
}
