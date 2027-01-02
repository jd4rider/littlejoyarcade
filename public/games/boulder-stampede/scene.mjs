import {Scene,Group,PerspectiveCamera,WebGLRenderer,HemisphereLight,DirectionalLight,Mesh,MeshStandardMaterial,MeshBasicMaterial,PlaneGeometry,BoxGeometry,SphereGeometry,IcosahedronGeometry,CylinderGeometry,ConeGeometry,TorusGeometry,BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,DoubleSide,MathUtils,Vector3,Quaternion,Color,InstancedMesh,Object3D,Fog,CatmullRomCurve3,TubeGeometry} from './three.min.mjs';
import {rng,ground,stats,TYPES} from './engine.mjs';
const v=(x,y,z)=>new Vector3(x,y,z);
const mat=(color,roughness=.87)=>new MeshStandardMaterial({color,roughness});
const boxG=new BoxGeometry(1,1,1),cylG=new CylinderGeometry(1,1,1,12),coneG=new ConeGeometry(1,1,9),sphereG=new IcosahedronGeometry(1,1),ballG=new SphereGeometry(1,12,8);
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
function texCanvas(size,draw){let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
const woodMat=mat(0x9b6036),woodDark=mat(0x70452d),woodLight=mat(0xc28a4d),stoneMat=mat(0x8c938d),stoneLight=mat(0xb3b8b1),roofMat=mat(0xb34a37),metalMat=mat(0x414b48,.45),goldMat=mat(0xf9b82b,.31),goldLight=mat(0xffdf75,.27),white=mat(0xfffaf0),red=mat(0xd04b39);
function rockGeometry(roundness=0){
 const geo=new IcosahedronGeometry(1,4),a=geo.attributes.position,colors=[];
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),n=1+(1-roundness*.85)*(.085*Math.sin(x*8+y*5+z*4)+.055*Math.cos(y*12-z*7+x*3)+.067*Math.sin(z*9+x*7));
  a.setXYZ(i,x*n,y*n*(.89+roundness*.10),z*n);let shade=.88+.11*Math.sin(x*12+y*8-z*5)+.045*Math.cos(y*35+x*31+z*19);
  const vein=Math.abs(Math.sin(y*19+x*10+z*9 + 1.2*Math.sin(x*9)))<.10?.15:0;colors.push(shade+vein,shade*.99+vein,shade*.93+vein);
 }
 geo.setAttribute('color',new Float32BufferAttribute(colors,3));geo.computeVertexNormals();return geo;
}
function rockSurface(){
 const r=rng(123789);return texCanvas(256,(ctx,n)=>{
  ctx.fillStyle='#a5a297';ctx.fillRect(0,0,n,n);
  for(let k=0;k<5000;k++){let x=r()*n,y=r()*n,rx=.5+r()*6,ry=.5+r()*4,t=Math.round(105+r()*95);ctx.fillStyle='rgba('+t+','+(t-1)+','+(t-5)+','+(.05+r()*.17)+')';ctx.beginPath();ctx.ellipse(x,y,rx,ry,r()*6.28,0,6.28);ctx.fill()}
  for(let i=0;i<30;i++){ctx.strokeStyle='rgba(220,217,201,.12)';ctx.lineWidth=.75+r()*1.2;let x=r()*n,y=r()*n;ctx.beginPath();ctx.moveTo(x,y);for(let k=0;k<7;k++){x+=r()*16-6;y+=r()*12-4;ctx.lineTo(x,y)}ctx.stroke()}
 });
}
function terrain(c){
 const n=48,m=Math.ceil((c.length+95)/3.3),width=112,first=-36,last=c.length+58,verts=[],colors=[],idx=[],g=new Color(c.theme.grass),dark=new Color(c.theme.dark),path=new Color(c.theme.path);
 for(let j=0;j<=m;j++){const d=first+(last-first)*j/m;for(let i=0;i<=n;i++){
  const x=(i/n-.5)*width;verts.push(x,ground(c,x,d),-d);
  let blend=(Math.sin(x*.54+d*.33)*Math.cos(d*.23-x*.12)+1)*.15;let col=g.clone().lerp(dark,blend);
  let lane=Math.max(0,1-Math.abs(x+2*Math.sin(d*.042))/5)*.27; if(d<7&&Math.abs(x)<11)lane=.22;col.lerp(path,lane);
  colors.push(col.r,col.g,col.b);
 }}
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,d=a+n+1,e=d+1;idx.push(a,b,d,b,e,d)}
 // Facing the sky: z decreases as course distance increases.
 const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(verts,3));geometry.setAttribute('color',new Float32BufferAttribute(colors,3));geometry.setIndex(idx);geometry.computeVertexNormals();return geometry;
}
function propModel(p){
 const g=new Group(),m=(a,b,c,x,y,z,m=woodMat)=>mesh(g,boxG,m,x,y,z,a,b,c);
 if(p.type==='crate'){
  m(1.85,1.72,1.70,0,.86,0,woodLight);
  for(let i=-1;i<=1;i++){m(.08,1.64,1.76,i*.52,.86,0,woodMat);m(1.92,.09,1.80,0,.86+i*.72,0,woodDark)}
  for(const z of [-.89,.89]){let a=m(.19,2.13,.12,0,.86,z,woodDark);a.rotation.z=.76;let b=m(.19,2.13,.12,0,.86,z,woodDark);b.rotation.z=-.76}
 }else if(p.type==='fence'){
  for(let x of [-1.65,0,1.65])m(.28,1.40,.34,x,.7,0,woodDark);
  for(let y of [.44,1.03])m(3.55,.19,.23,0,y,0,woodLight);
 }else if(p.type==='barrel'){
  let a=mesh(g,new CylinderGeometry(.68,.62,1.55,12),woodMat,0,.77,0);for(let y of [.2,.77,1.35])mesh(g,new TorusGeometry(.65,.065,6,12),metalMat,0,y,0).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){let q=i*Math.PI/4;let o=m(.065,1.48,.065,Math.sin(q)*.648,.77,Math.cos(q)*.648,woodDark);o.rotation.y=q}
 }else if(p.type==='shed'){
  m(3.7,2.75,3.4,0,1.38,0,woodMat);
  m(1.35,2.12,.09,0,1.06,1.75,woodDark);m(.70,.70,.10,-1.15,1.78,1.75,metalMat);m(.70,.70,.10,1.15,1.78,1.75,metalMat);
  for(let x of [-1.82,-1.2,-.6,0,.6,1.2,1.82])for(let z of [-1.74,1.74])m(.09,2.74,.12,x,1.37,z,woodLight);
  for(let side of [-1,1]){let roof=m(2.39,.19,3.85,side*1.02,3.22,0,roofMat);roof.rotation.z=side*-.47;for(let z of [-1.75,-.85,.05,.95,1.75]){let r=m(2.38,.10,.085,side*1.02,3.32,z,woodDark);r.rotation.z=side*-.47}}
 }else{
  for(let i=0;i<4;i++) {const w=2.5-i*.27;let a=m(w,.83,w*.85,0,.42+i*.83,0,i%2?stoneLight:stoneMat);a.rotation.y=i*.08;for(let s of [-1,1])m(.05,.12,w*.8,s*w*.48,.83*i+.43,0,stoneLight)}
  m(1.65,.30,1.60,0,3.48,0,stoneLight);
 }
 return g;
}
function mountain(parent,c,x,d,r,h){const a=mesh(parent,sphereG,mat(c.theme.hill),x,ground(c,x,d)-h*.42,-d,r,h,r*.72);a.rotation.y=x;return a}
function instance(parent,geometry,material,points){
 const inst=new InstancedMesh(geometry,material,points.length),dummy=new Object3D();
 points.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(p.rx||0,p.ry||0,p.rz||0);dummy.scale.set(p.sx,p.sy,p.sz);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);if(p.color!==undefined)inst.setColorAt(i,new Color(p.color))});inst.instanceMatrix.needsUpdate=true;parent.add(inst);return inst;
}
export function makeScene(canvas,c,s){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.35,devicePixelRatio||1));renderer.outputColorSpace=SRGBColorSpace;
 const world=new Scene();world.background=new Color(c.theme.sky);world.fog=new Fog(c.theme.fog,60,155);
 const camera=new PerspectiveCamera(59,1,.1,320);
 world.add(new HemisphereLight(0xffffff,0x6c8240,2.5));let sun=new DirectionalLight(0xfff1c5,2.6);sun.position.set(-19,30,12);world.add(sun);
 let rim=new DirectionalLight(0xc9e5ff,.6);rim.position.set(10,22,-35);world.add(rim);
 mesh(world,terrain(c),new MeshStandardMaterial({vertexColors:true,roughness:.98}),0,0,0);
 const random=rng(c.seed+77),props=new Map(),debris=[],trees=[],crowns=[],pines=[],branches=[],grass=[],stones=[],clouds=[];
 for(let i=0;i<13;i++){const side=i%2?1:-1,x=side*(40+random()*45),d=15+i*29;mountain(world,c,x,d,26+random()*26,14+random()*18)}
 for(let i=0;i<11;i++){let x=(random()-.5)*180,d=25+random()*250;let g=new Group();g.position.set(x,30+random()*8,-d);world.add(g);for(let j=0;j<5;j++)mesh(g,ballG,new MeshBasicMaterial({color:0xf5fbf7}),j*2.7,Math.sin(j)*.85,0,3.2,1.25+random()*.6,1.6);clouds.push(g)}
 for(let i=0;i<120;i++){let d=10+random()*(c.length+30),sign=random()<.5?-1:1,x=sign*(9+random()*28),h=2.9+random()*3.9,base=ground(c,x,d),pine=random()>.48;
  trees.push({x,y:base+h*.40,z:-d,sx:h*.09,sy:h*.8,sz:h*.09,ry:random()*6.28});
  if(pine){for(let j=0;j<3;j++){let f=1-j*.19;pines.push({x,y:base+h*(.48+j*.17),z:-d,sx:h*.33*f,sy:h*.46*f,sz:h*.33*f,ry:random()*6.28,color:random()>.5?c.theme.tree:0x7aaf45})}}
  else {for(let j=0;j<3;j++){let a=j*2.094;crowns.push({x:x+Math.sin(a)*h*.20,y:base+h*.88+(j%2)*h*.07,z:-d+Math.cos(a)*h*.14,sx:h*.39,sy:h*.28,sz:h*.35,ry:random()*6.28,color:c.theme.tree})}}
 }
 instance(world,cylG,woodMat,trees);instance(world,coneG,mat(0xffffff),pines);instance(world,sphereG,mat(0xffffff),crowns);
 // Small irregular rocks and tufts: individually tinted, inexpensive instances.
 for(let i=0;i<320;i++){let d=8+random()*(c.length+30),x=(random()-.5)*65,z=-d,k=.16+random()*.78;if(Math.abs(x)<6)continue;stones.push({x,y:ground(c,x,d)+k*.28,z,sx:k,sy:k*.67,sz:k*.8,ry:random()*6.28,color:random()>.5?0x8f9988:0xa9ae98})}
 instance(world,sphereG,mat(0xffffff),stones);
 const blade=new BufferGeometry();blade.setAttribute('position',new Float32BufferAttribute([-.075,0,0,.075,0,0,.03,.62,.06,-.07,.34,.045],3));blade.setIndex([0,1,2,0,2,3]);blade.computeVertexNormals();
 for(let i=0;i<4750;i++){let d=i<1200?-10+random()*37:-8+random()*(c.length+20),x=(random()-.5)*53;if(d<10&&Math.abs(x)<7)continue;if(Math.abs(x)<4&&random()<.85)continue;let h=.4+random()*.85;grass.push({x,y:ground(c,x,d)+.01,z:-d,sx:h,sy:h,sz:h,ry:random()*6.28,rz:(random()-.5)*.44,color:random()>.55?c.theme.dark:c.theme.grass})}
 instance(world,blade,new MeshStandardMaterial({color:0xffffff,side:DoubleSide,roughness:1}),grass);
 for(const p of c.props){let m=propModel(p);m.position.set(p.x,ground(c,p.x,p.d),-p.d);m.rotation.y=p.rotation;world.add(m);props.set(p.id,m)}
 const launcher=new Group();world.add(launcher);const postD=-.1;
 for(let side of [-1,1]){const x=side*3.85,y=ground(c,x,postD);
  mesh(launcher,new CylinderGeometry(.27,.31,2.35,16),woodMat,x,y+1.15,-postD);
  mesh(launcher,new CylinderGeometry(.30,.30,.15,16),woodLight,x,y+2.31,-postD);
  for(let k=0;k<2;k++)mesh(launcher,new TorusGeometry(.29,.06,6,18),woodDark,x,y+1.92+k*.13,-postD).rotation.x=Math.PI/2;
 }
 const stripe=texCanvas(128,(ctx,n)=>{for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#d34435':'#fff0d3';ctx.fillRect(i*n/12,0,n/12+1,n)}});
 const cream=mat(0xf1ca90,.65),ropeMesh=mesh(launcher,new TubeGeometry(new CatmullRomCurve3([v(-3.85,8,0),v(0,7,2),v(3.85,8,0)]),22,.135,8,false),cream,0,0,0);
 const shadowTex=texCanvas(128,(ctx,n)=>{let a=ctx.createRadialGradient(n/2,n/2,1,n/2,n/2,n/2);a.addColorStop(0,'#1725289c');a.addColorStop(.45,'#18252774');a.addColorStop(1,'#16232600');ctx.fillStyle=a;ctx.fillRect(0,0,n,n)});
 const shadowMaterial=new MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
 const shadow=mesh(world,new PlaneGeometry(1,1),shadowMaterial,0,0,0,4,4,1);shadow.rotation.x=-Math.PI/2;
 const tex=rockSurface(),rock=mesh(world,rockGeometry(),new MeshStandardMaterial({vertexColors:true,map:tex,bumpMap:tex,bumpScale:.045,color:0xdad6c6,roughness:.88}),0,0,0); rock.rotation.set(.2,.2,.3);
 const finish=new Group();world.add(finish);finish.position.set(0,ground(c,0,c.length),-c.length);
 for(let x of [-4.9,4.9]){mesh(finish,cylG,white,x,2.6,0,.10,5.2,.1);mesh(finish,sphereG,goldMat,x,5.25,0,.23,.23,.23)}
 const flagGeo=new PlaneGeometry(3.4,1.65,16,7);const flag=mesh(finish,flagGeo,new MeshStandardMaterial({color:0xec774e,roughness:.85,side:DoubleSide}),-3.1,4.25,0);
 const flag2=mesh(finish,flagGeo.clone(),new MeshStandardMaterial({color:0xec774e,roughness:.85,side:DoubleSide}),6.7,4.25,0);
 for(let i=0;i<12;i++)mesh(finish,boxG,i%2?white:red,(i-5.5)*.82,.06,0,.81,.12,.95);
 const coinG=new CylinderGeometry(.34,.34,.09,24),coinRing=new TorusGeometry(.25,.03,6,24),coinFace=new CylinderGeometry(.105,.105,.015,6);
 let raf,disposed=false,oldD=0,oldX=0,lastPos=v(0,0,0),viewX=0,viewD=0,currentRadius=stats(s).radius,renderRadius=stats(s).radius,rockLevel=0,lastT=0,drawtime=0,mode='ready',shake=0;
 const aim=v(0,0,0),desiredPos=v(0,0,0),desiredLook=v(0,0,0),q=new Quaternion();
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(size);ro.observe(canvas);size();
 function ropes(x,d,r){let y=ground(c,x,d)+r*.6;let pts=[v(-3.85,ground(c,-3.85,postD)+2.0,-postD),v(-r*.56+x,y,-d+r*.75),v(x,y-.04,-d+r*.92),v(r*.56+x,y,-d+r*.75),v(3.85,ground(c,3.85,postD)+2,-postD)];ropeMesh.geometry.dispose();ropeMesh.geometry=new TubeGeometry(new CatmullRomCurve3(pts),26,.13,8,false)}
 function setRock(x,d,r,rolling){const y=ground(c,x,d)+r*.94;rock.position.set(x,y,-d);renderRadius=rolling?MathUtils.lerp(renderRadius,r,.19):r;rock.scale.setScalar(renderRadius);
  if(rolling){let dx=x-oldX,dz=-(d-oldD),dist=Math.hypot(dx,dz);if(dist>.0001){q.setFromAxisAngle(v(dz,0,-dx).normalize(),dist/r);rock.quaternion.premultiply(q)}}
  shadow.position.set(x,ground(c,x,d)+.035,-d);shadow.scale.set(r*3.05,r*3.05,1);oldX=x;oldD=d;currentRadius=r;lastPos.copy(rock.position);
 }
 function look(x,d,r,immediate=false){const aspect=camera.aspect,wide=aspect>1.2,isRolling=mode==='roll';
  const back=isRolling?(wide?7.8:6.1)+r*1.45:(wide?9.5:9.0)+r*1.25,height=isRolling?3.8+r*.8:(wide?5.4:5.25)+r*.62;let y=ground(c,x,d);
  const fov=isRolling?57:50;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  desiredPos.set(x*.65,y+height,-d+back);
  desiredLook.set(x*.92,y+.95+r*.46,-d-(isRolling?7.0:5.5));
  if(immediate)camera.position.copy(desiredPos);else camera.position.lerp(desiredPos,.16);
  if(shake>.02)camera.position.x+=Math.sin(drawtime*65)*shake*.15;
  camera.lookAt(desiredLook);
 }
 function preview(power=0,ang=0,state=s){s=state;mode='ready';launcher.visible=true;cream.map=s.power>=5?stripe:null;cream.color.setHex(s.power>=5?0xffffff:0xf1ca90);cream.needsUpdate=true;rock.material.color.setHex(s.size>=15?0x877d9f:s.size>=10?0xb49c79:s.size>=5?0xbcc5bc:0xdad6c6);if(rockLevel!==s.size){rock.geometry.dispose();rock.geometry=rockGeometry(s.size/25);rockLevel=s.size}const r=stats(s).radius,d=-.9-power*3.1,x=-ang*5.7;setRock(x,d,r,false);ropes(x,d,r);look(0,0,r,true)}
 function rolling(r){if(mode!=='roll')ropes(0,.6,currentRadius*.22);mode='roll';launcher.visible=r.d<12;setRock(r.x,r.d,r.radius,true);look(r.x,r.d,renderRadius)}
 function fragment(x,y,z,material,scale,velocity,life,coin=false){let m;if(coin){m=new Group();mesh(m,coinG,goldMat,0,0,0);mesh(m,coinRing,goldLight,0,.06,0).rotation.x=Math.PI/2;mesh(m,coinFace,goldLight,0,.056,0);m.scale.setScalar(scale);m.rotation.x=Math.PI/2;world.add(m)}else{m=mesh(world,boxG,material,x,y,z,scale*.75,scale*.45,scale);m.rotation.set(random()*6.28,random()*6.28,random()*6.28)}
  m.position.set(x,y,z);debris.push({m,velocity,spin:v(random()*6,random()*6,random()*6),age:0,life,coin});
 }
 function smash(p,particles){const m=props.get(p.id);if(m)m.visible=false;shake=.8;
  const stone=p.type==='tower',color=stone?stoneMat:woodLight,y=ground(c,p.x,p.d)+.4;
  if(particles)for(let j=0;j<Math.min(p.type==='shed'?16:10,100-debris.length);j++){let scale=.20+random()*.53;fragment(p.x,y+random()*1.5,-p.d,color,scale,v((random()-.5)*8,3+random()*5,(random()-.5)*8),1.4+random()*1.1)}
  if(particles)for(let i=0;i<4;i++)fragment(p.x,y+.5,-p.d,goldMat,.82,v((random()-.5)*2.8,4+random()*3,(random()-.5)*2),1.25+random()*.4,true)
 }
 function payout(particles){if(!particles)return;for(let i=0;i<18;i++)fragment(lastPos.x,lastPos.y+currentRadius*.8,lastPos.z,goldMat,.7+random()*.4,v((random()-.5)*4,5+random()*5,(random()-.5)*4),1.4+random()*.7,true)}
 function animate(t){if(disposed)return;if(document.hidden||(lastT&&t-lastT<28)){raf=requestAnimationFrame(animate);return}let dt=lastT?Math.min(.09,(t-lastT)/1000):0;lastT=t;drawtime=t/1000;shake*=Math.exp(-dt*5);
  for(let i=debris.length-1;i>=0;i--){const a=debris[i];a.age+=dt;let p=a.m.position;a.velocity.y-=dt*(a.coin?5:11);p.addScaledVector(a.velocity,dt);a.m.rotation.x+=a.spin.x*dt;a.m.rotation.z+=a.spin.z*dt;const floor=ground(c,p.x,-p.z)+.12;if(!a.coin&&p.y<floor){p.y=floor;a.velocity.y=Math.abs(a.velocity.y)*.34;a.velocity.x*=.77;a.velocity.z*=.77}if(a.age>a.life){world.remove(a.m);debris.splice(i,1)}}
  for(let f of [flag,flag2]){const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2.3+t*.004)*.22*(p.getX(i)+1.7)/3.4);p.needsUpdate=true}
  renderer.render(world,camera);raf=requestAnimationFrame(animate)
 }
 function reset(newState){for(const m of props.values())m.visible=true;for(const a of debris)world.remove(a.m);debris.length=0;rock.rotation.set(.2,.2,.3);shake=0;preview(0,0,newState)}
 preview();raf=requestAnimationFrame(animate);
 return {preview,rolling,smash,payout,reset,bump(){shake=.45},dispose(){disposed=true;cancelAnimationFrame(raf);ro.disconnect();world.traverse(o=>{if(o.geometry&&![boxG,cylG,coneG,sphereG,ballG].includes(o.geometry))o.geometry.dispose()});tex.dispose();shadowTex.dispose();stripe.dispose();renderer.dispose()}};
}
