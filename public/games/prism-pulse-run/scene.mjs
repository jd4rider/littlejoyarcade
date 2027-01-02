import {Scene,Color,Fog,PerspectiveCamera,WebGLRenderer,Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,BoxGeometry,PlaneGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,IcosahedronGeometry,HemisphereLight,DirectionalLight,CanvasTexture,SRGBColorSpace,DoubleSide,InstancedMesh,Object3D,Vector3} from './three.min.mjs';
import {FORMS,LANE,rng,stats,gateValue,clamp} from './engine.mjs?v=1';
const PI=Math.PI, TAU=PI*2;
const boxG=new BoxGeometry(1,1,1),cylG=new CylinderGeometry(1,1,1,16),ballG=new SphereGeometry(1,20,14),gemG=new IcosahedronGeometry(1,0),planeG=new PlaneGeometry(1,1);
const basic=c=>new MeshBasicMaterial({color:c}),mat=(color,roughness=.53,metalness=.05)=>new MeshStandardMaterial({color,roughness,metalness});
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
const box=(g,m,x,y,z,sx,sy,sz)=>mesh(g,boxG,m,x,y,z,sx,sy,sz);
const ball=(g,m,x,y,z,sx,sy,sz)=>mesh(g,ballG,m,x,y,z,sx,sy,sz);
const drum=(g,m,x,y,z,r,len,ry=r)=>{const q=mesh(g,cylG,m,x,y,z, r,len,ry);q.rotation.x=PI/2;return q};
function ring(g,m,x,y,z,r,w=.07){const o=mesh(g,new TorusGeometry(r,w,8,24),m,x,y,z);return o}
function textureCanvas(w,h){const can=document.createElement('canvas');can.width=w;can.height=h;const t=new CanvasTexture(can);t.colorSpace=SRGBColorSpace;return {can,t,ctx:can.getContext('2d')}}
function titlePanel(w,h,bg){const p=textureCanvas(w,h);const m=new MeshBasicMaterial({map:p.t,side:DoubleSide});return {...p,m,bg}}
function drawPanel(p,label,value,sub='',color='#ffffff'){
 const {ctx,can,t,bg}=p,w=can.width,h=can.height;ctx.clearRect(0,0,w,h);const gr=ctx.createLinearGradient(0,0,0,h);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#ffffff22';for(let y=14;y<h;y+=32)ctx.fillRect(0,y,w,14);ctx.strokeStyle='#ffffffad';ctx.lineWidth=8;ctx.strokeRect(9,9,w-18,h-18);ctx.strokeStyle='#121c4f4d';ctx.lineWidth=5;ctx.strokeRect(17,17,w-34,h-34);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#14284e88';ctx.fillRect(10,12,w-20,h*.24);ctx.fillStyle='#fff';ctx.font='900 '+Math.floor(w/(label.length>11?10:8.6))+'px system-ui';ctx.fillText(label,w/2,h*.155,w-28);
 ctx.font='1000 '+Math.floor(h*(value.length>8?.26:.39))+'px system-ui';ctx.lineJoin='round';ctx.strokeStyle='#16334f';ctx.lineWidth=10;ctx.strokeText(value,w/2,h*.53,w-38);ctx.fillStyle=color;ctx.fillText(value,w/2,h*.53,w-38);
 if(sub){ctx.fillStyle='#1736549c';ctx.fillRect(15,h*.76,w-30,h*.15);ctx.font='800 '+Math.floor(w/12)+'px system-ui';ctx.fillStyle='#fff';ctx.fillText(sub,w/2,h*.835,w-35)}t.needsUpdate=true;
}
const GATELABEL={power:'POWER',rhythm:'PULSE RATE',reach:'REACH',form:'EVOLVE',twin:'DUAL PULSE'};
function gateText(o){const v=gateValue(o);return {label:GATELABEL[o.key],value:o.key==='form'?'NEXT':o.key==='twin'?'TWIN':v>0?'+'+v:String(v),sub:o.key==='form'?'NEW FORM':o.key==='twin'?'2 × PULSE':v>=0?'CHARGE UP':'TRADE-OFF'}}
function instances(parent,g,m,items){const o=new Object3D(),a=new InstancedMesh(g,m,items.length);items.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.scale.set(p.sx,p.sy,p.sz);o.rotation.set(0,p.ry||0,0);o.updateMatrix();a.setMatrixAt(i,o.matrix);if(p.color!=null)a.setColorAt(i,new Color(p.color))});a.instanceMatrix.needsUpdate=true;parent.add(a);return a}
function makeToy(parent,index,twin=false){
 const root=new Group();parent.add(root);const rotor=[];const f=FORMS[index],body=mat(f.body,.37,.12),dark=mat(0x24375d,.43,.1),light=mat(0xf1f7ff,.29,.12),accent=mat(f.accent,.3,.12),energy=new MeshStandardMaterial({color:f.accent,emissive:f.accent,emissiveIntensity:.65,roughness:.3});
 const dual=twin||index===1||index===5,units=dual?[-.76,.76]:[0];
 for(const offset of units){
  const g=new Group();root.add(g);g.position.x=offset;g.scale.setScalar(dual?.73:1);const kind=index===1?0:index===5?4:index;
  // Toy design: rounded oversized energy pods, soft shapes and vivid safety colours.
  if(kind===0){
   box(g,dark,0,.23,.40,.41,.85,.50);box(g,accent,0,.08,.46,.46,.13,.57);ball(g,body,0,.70,-.09,.50,.47,.98);box(g,body,0,.77,-.16,.80,.58,1.30);
   drum(g,light,0,.79,-1.00,.25,.85);drum(g,accent,0,.79,-1.48,.34,.28);drum(g,energy,0,.79,-1.64,.19,.04);
   box(g,accent,0,1.06,.12,.23,.12,.77);for(const s of [-1,1])ball(g,energy,s*.41,.80,.1,.05,.12,.17);
  }else if(kind===2){
   ball(g,body,0,.68,-.25,.57,.54,1.14);box(g,dark,0,.29,.56,.47,.59,.42);box(g,body,0,.77,-.32,.93,.62,1.85);
   for(const s of [-1,1]){box(g,accent,s*.49,.72,-.26,.12,.25,.87);ball(g,light,s*.47,.93,.28,.09,.22,.37);drum(g,energy,s*.31,.88,-1.31,.09,.28)}
   drum(g,accent,0,.77,-1.39,.38,.25);ring(g,light,0,.77,-1.54,.25,.06);drum(g,energy,0,.77,-1.56,.18,.035);
   ball(g,accent,0,1.18,.34,.28,.16,.38);
  }else if(kind===3){
   ball(g,body,0,.69,.60,.57,.52,.86);box(g,dark,0,.30,.65,.43,.58,.45);box(g,body,0,.74,-.10,.81,.57,1.85);
   drum(g,light,0,.78,-1.22,.22,1.65);for(let z of [-.75,-1.20,-1.64])ring(g,accent,0,.78,z,.24,.065);drum(g,accent,0,.78,-2.11,.37,.30);drum(g,energy,0,.78,-2.27,.22,.06);
   for(let s of [-1,1]){box(g,accent,s*.41,.77,-.06,.11,.16,1.30);ball(g,energy,s*.38,1.01,.60,.12,.15,.24)}ball(g,light,0,1.14,.02,.23,.15,.48)
  }else{
   box(g,dark,0,.29,.40,.64,.61,.60);ball(g,body,0,.75,.14,.69,.63,.95);drum(g,accent,0,.82,-.54,.52,.55);ball(g,energy,0,1.29,.12,.31,.19,.23);
   const spin=new Group();g.add(spin);spin.position.set(0,.82,-.82);rotor.push(spin);
   for(let k=0;k<5;k++){let a=k/5*TAU,x=Math.cos(a)*.29,y=Math.sin(a)*.29;drum(spin,light,x,y,-.40,.12,.84);drum(spin,accent,x,y,-.87,.15,.16);drum(spin,energy,x,y,-.96,.084,.05)}
   drum(spin,body,0,0,-.67,.15,.50);ring(spin,accent,0,0,-.58,.45,.09);
  }
  // A colourful rear energy gauge facing the camera, not real controls.
  ball(g,dark,0,.72,.76,.25,.21,.09);ball(g,energy,0,.72,.82,.16,.13,.035);
 }
 return {root,rotor}
}
export function makeScene(canvas,stage){
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(1.45,devicePixelRatio||1));renderer.outputColorSpace=SRGBColorSpace;
 const sc=new Scene();sc.background=new Color(stage.theme.sky);sc.fog=new Fog(stage.theme.fog,48,124);
 const camera=new PerspectiveCamera(52,1,.1,176);sc.add(new HemisphereLight(0xffffff,0x819bd2,2.65));let sun=new DirectionalLight(0xfff5dc,2.55);sun.position.set(-9,18,12);sc.add(sun);let rim=new DirectionalLight(0xd5f5ff,1.2);rim.position.set(9,7,-16);sc.add(rim);
 const world=new Group();sc.add(world);const random=rng(stage.seed+42),rail=mat(stage.theme.rail,.48),track=mat(stage.theme.track,.9),stripe=mat(stage.theme.stripe,.86),white=mat(0xf8fdff,.78),trim=mat(0x7185af,.48),bright=basic(stage.theme.glow);
 box(world,track,0,-.45,-stage.length/2,10,.85,stage.length+50);
 const stripes=[],rails=[],markers=[],buildings=[],windows=[],clouds=[],supports=[];
 for(let d=-26;d<stage.length+22;d+=4){
  stripes.push({x:0,y:.01,z:-d,sx:9.25,sy:.05,sz:1.65});
  markers.push({x:0,y:.047,z:-d,sx:.10,sy:.025,sz:1.7});
  for(let side of [-1,1]){rails.push({x:side*4.82,y:.24,z:-d,sx:.34,sy:.42,sz:4.1});markers.push({x:side*4.34,y:.06,z:-d,sx:.14,sy:.032,sz:3.8});if(Math.round(d)%12===2)supports.push({x:side*4.55,y:-6,z:-d,sx:.31,sy:12,sz:.31})}
 }
 instances(world,boxG,stripe,stripes);instances(world,boxG,rail,rails);instances(world,boxG,white,markers);instances(world,boxG,trim,supports);
 for(let i=0;i<120;i++){
  let d=-15+random()*(stage.length+80),side=i%2?1:-1,x=side*(10+random()*29),h=5+random()*17,ww=3.5+random()*7;
  buildings.push({x,y:-8-h*.20,z:-d,sx:ww,sy:h,sz:3.5+random()*7,color:new Color(stage.theme.city).lerp(new Color(0xffffff),random()*.38).getHex()});
  if(i%3===0)for(let j=0;j<3;j++)windows.push({x:x-side*(ww/2+.02),y:-8-h*.20+h*.28-j*1.65,z:-d,sx:.045,sy:.43,sz:2,color:stage.theme.glow});
  if(i<36){const cy=7+random()*12;clouds.push({x:x*1.15,y:cy,z:-d,sx:3+random()*4,sy:.55+random()*.9,sz:1.8+random()*2,color:0xffffff})}
 }
 instances(world,boxG,mat(0xffffff,.77),buildings);instances(world,boxG,basic(0xffffff),windows);instances(world,ballG,mat(0xffffff,.99),clouds);
 // Bright floating finish arch, checker stripe and end podium.
 let end=new Group();world.add(end);end.position.z=-stage.length;for(let x of [-4.35,4.35])box(end,rail,x,2.2,0,.52,4.4,.58);
 box(end,bright,0,4.3,0,9.2,.48,.64);const e=titlePanel(512,128,['#356aa4','#174b84']);drawPanel(e,'FINISH','★','','#ffe88d');mesh(end,planeG,e.m,0,4.26,.35,8,.94,1);
 for(let i=0;i<12;i++)box(end,i%2?trim:white,(i-5.5)*.77,.06,0,.76,.055,.9);
 const targetMat=mat(0xe66b2b,.43),targetRim=mat(0xf6b341,.39),targetWhite=mat(0xfff8e1,.62),targetRed=mat(0xf7583c,.50),grey=mat(0x536d8d,.56),coreMat=mat(0x56cee2,.25,.22),coreGlow=new MeshStandardMaterial({color:0x8ceeff,emissive:0x31defc,emissiveIntensity:.58,roughness:.4}),crateMat=mat(0xf5bd62,.67),crateDark=mat(0xc98a32,.67);
 let items=new Map();
 for(const o of stage.objects){
  let g=new Group();world.add(g);g.position.set(o.x,0,-o.d);let panel=null,hitParts=null;
  if(o.kind==='gate'){
   let col=o.key==='form'||o.key==='twin'?0x32afdf:o.good?0x38d66f:0xef6076,frame=mat(col,.40),edge=mat(0xeafcff,.47);
   for(const x of [-1.92,1.92]){box(g,grey,x,1.75,0,.18,3.50,.24);box(g,frame,x,1.82,.145,.13,3.50,.09);box(g,edge,x,.13,0,.42,.24,.43)}
   box(g,frame,0,3.57,0,4.02,.25,.28);
   panel=titlePanel(384,340,o.key==='form'||o.key==='twin'?['#40d7e7','#237dd5']:o.good?['#46eb88','#12a64f']:['#ff607b','#d9284e']);
   let v=gateText({...o,boost:0});drawPanel(panel,v.label,v.value,v.sub);mesh(g,planeG,panel.m,0,1.78,.12,3.68,3.27,1);
  }else{
   let h=o.kind==='core'?1.6:o.kind==='crate'?1.1:1.3;box(g,grey,0,.14,0,1.65,.28,1);
   if(o.kind==='target'){
    box(g,grey,0,.62,0,.18,1.04,.20);drum(g,targetRim,0,1.58,0,.80,.26);drum(g,targetWhite,0,1.58,.14,.70,.07);drum(g,targetRed,0,1.58,.185,.55,.07);drum(g,targetWhite,0,1.58,.23,.39,.07);drum(g,targetRed,0,1.58,.27,.23,.07);drum(g,targetWhite,0,1.58,.31,.10,.07);
   }else if(o.kind==='crate'){
    box(g,crateDark,0,.81,0,1.67,1.43,1.20);box(g,crateMat,0,.81,.63,1.48,1.28,.07);
    for(let s of [-1,1]){box(g,crateDark,s*.67,.81,.70,.14,1.43,.08);box(g,crateDark,0,.81+s*.59,.70,1.49,.14,.08);let brace=box(g,crateDark,0,.81,.72,.17,1.67,.08);brace.rotation.z=s*.70}
    drum(g,targetRed,0,.83,.80,.42,.08);drum(g,targetWhite,0,.83,.86,.29,.07);drum(g,targetRed,0,.83,.90,.13,.06)
   }else{
    box(g,trim,0,.39,0,1.75,.39,1.35);let prism=mesh(g,gemG,coreMat,0,1.56,0,.99,1.03,.99);prism.rotation.y=.36;ring(g,coreGlow,0,1.56,.62,.78,.10);ball(g,coreGlow,0,1.56,.85,.38,.38,.08);
   }
   panel=titlePanel(256,110,['#314c76','#152f55']);drawPanel(panel,o.kind==='core'?'BONUS':'TARGET',String(o.hp),'','#fff2a0');mesh(g,planeG,panel.m,0,o.kind==='crate'?1.83:2.62,.18,1.46,.63,1);hitParts=g;
  }
  items.set(o.id,{g,panel,hitParts,lastValue:null,flash:0,original:o});
 }
 const player=new Group();sc.add(player);let toy=makeToy(player,0),toySignature='0/false',recoil=0;
 const shadow=textureCanvas(128,128),gr=shadow.ctx.createRadialGradient(64,64,5,64,64,64);gr.addColorStop(0,'#102b5b88');gr.addColorStop(.54,'#102b5b4a');gr.addColorStop(1,'#102b5b00');shadow.ctx.fillStyle=gr;shadow.ctx.fillRect(0,0,128,128);shadow.t.needsUpdate=true;
 const shade=mesh(sc,planeG,new MeshBasicMaterial({map:shadow.t,transparent:true,depthWrite:false}),0,.055,1,2.4,2.8,1);shade.rotation.x=-PI/2;
 const projectiles=[],fragments=[],pulseMats=FORMS.map(f=>new MeshBasicMaterial({color:f.pulse}));let last=0,frame=0,disposed=false,current=null,pfx=true,lastDraw=0,toyDual=false;
 function changeToy(form,twin){const sig=form+'/'+twin;if(toySignature===sig)return;if(toy){player.remove(toy.root);const m=new Set();toy.root.traverse(o=>{if(o.isMesh)m.add(o.material)});for(const v of m)v.dispose();}toy=makeToy(player,form,twin);toySignature=sig;toyDual=twin}
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 const ro=new ResizeObserver(size);ro.observe(canvas);size();
 function setState(run,profile){current=run;let x=run?.x||0,d=run?.d||0;world.position.z=d;let form=run?.form??profile.selectedForm,twin=run?stats(run).twin:(form===1||form===5);
  changeToy(form,twin);player.position.x=x;shade.position.x=x;shade.position.z=-3.7;
  if(run)for(const o of run.objects){let v=items.get(o.id);if(!v)continue;v.g.visible=!o.done&&o.d-d>-9&&o.d-d<96;
   let value=o.kind==='gate'?gateValue(o):Math.ceil(o.remaining);
   if(value!==v.lastValue){if(o.kind==='gate'){let text=gateText(o);drawPanel(v.panel,text.label,text.value,text.sub)}else drawPanel(v.panel,o.core?'BONUS':'TARGET',String(value),'','#fff2a0');v.lastValue=value}
  }else for(const entry of items.values())entry.g.visible=entry.original.d<96;
 }
 function spawnPulse(ev){
  recoil=.14;const f=FORMS[ev.form],s=ev.twin?[-.47,.47]:[0];
  for(const dx of s){let a=mesh(sc,ballG,pulseMats[ev.form],ev.x+dx,1.64,-5.1,.115,.115,.22);let tail=mesh(sc,ballG,pulseMats[ev.form],ev.x+dx,1.64,-4.85,.064,.064,.48);
   projectiles.push({a,tail,x:ev.x+dx,toX:ev.toX,d:ev.d+5.1,toD:ev.toD,age:0,duration:clamp((ev.toD-ev.d)/60,.065,.30),form:ev.form})}
 }
 function breakProps(ev){if(!pfx)return;const tone=ev.object==='crate'?[crateMat,crateDark,targetWhite]:ev.object==='core'?[coreGlow,coreMat,white]:[targetRed,targetWhite,targetRim];
  for(let i=0;i<12&&fragments.length<80;i++){const s=.08+random()*.15,o=mesh(sc,i%3===0?gemG:boxG,tone[i%3],ev.x,1.2+random()*.65,current.d-ev.d,s,s,s);fragments.push({o,vx:(random()-.5)*6,vy:1.3+random()*4,z:ev.d,vz:(random()-.5)*5,age:0,ttl:.4+random()*.48})}
 }
 function events(list,enabled){pfx=enabled;for(const e of list){if(e.kind==='pulse')spawnPulse(e);else if(e.kind==='hit'){let v=items.get(e.id);if(v)v.flash=.10}else if(e.kind==='break')breakProps(e)}}
 function draw(t){if(disposed)return;let dt=Math.min(.08,(t-last)/1000||0);last=t;frame=requestAnimationFrame(draw);if(document.hidden||t-lastDraw<22)return;dt=Math.min(.075,(t-lastDraw)/1000||0);lastDraw=t;
  let aspect=camera.aspect,compact=canvas.clientHeight<350,camX=(current?.x||0)*.17;
  // Behind the toy, frame the full two-lane runway without hiding the model.
  const back=aspect>1.15?8.3:8.8,cy=compact?5.40:5.10;
  camera.position.set(camX,cy,back);camera.lookAt(camX*.42,1.07,-11);camera.updateMatrixWorld();
  recoil=Math.max(0,recoil-dt*.95);toy.root.position.set(0,(compact?.74:.36)+Math.sin(t*.004)*.035,(compact?-4.1:-3.7)+recoil);toy.root.scale.setScalar(toyDual?(compact?1.38:1.25):(compact?1.92:1.66));toy.root.rotation.z=(current?.target-current?.x||0)*-.026;toy.root.rotation.y=current?(current.target-current.x)*-.035:-.23;
  for(const spin of toy.rotor)spin.rotation.z+=dt*(current&&!current.done?12:1.2);
  for(const entry of items.values())if(entry.flash>0){entry.flash-=dt;if(entry.hitParts){entry.hitParts.scale.setScalar(1+Math.max(0,entry.flash)*1.4);if(entry.flash<=0)entry.hitParts.scale.setScalar(1)}}
  const d=current?.d||0;
  for(let i=projectiles.length-1;i>=0;i--){const p=projectiles[i];p.age+=dt;let f=clamp(p.age/p.duration,0,1);const x=p.x+(p.toX-p.x)*f,z=d-(p.d+(p.toD-p.d)*f);p.a.position.set(x,1.57,z);p.tail.position.set(x,1.57,z+.30);if(p.age>=p.duration){sc.remove(p.a,p.tail);projectiles.splice(i,1)}}
  for(let i=fragments.length-1;i>=0;i--){let p=fragments[i];p.age+=dt;p.o.position.x+=p.vx*dt;p.vy-=10*dt;p.o.position.y+=p.vy*dt;p.z+=p.vz*dt;p.o.position.z=d-p.z;p.o.rotation.x+=dt*5;p.o.rotation.z+=dt*4;if(p.age>=p.ttl||p.o.position.y<-.4||!pfx){sc.remove(p.o);fragments.splice(i,1)}}
  renderer.render(sc,camera)
 }
 frame=requestAnimationFrame(draw);
 return {setState,events,dispose(){disposed=true;cancelAnimationFrame(frame);ro.disconnect();let geo=new Set(),mats=new Set();sc.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material)});for(const g of geo)if(![boxG,cylG,ballG,gemG,planeG].includes(g))g.dispose();for(const m of mats){m.map?.dispose();m.dispose()}renderer.dispose();renderer.forceContextLoss?.()}}
}
