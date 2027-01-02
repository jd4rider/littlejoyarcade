import {Scene,Group,OrthographicCamera,WebGLRenderer,HemisphereLight,DirectionalLight,Mesh,MeshPhysicalMaterial,MeshBasicMaterial,LatheGeometry,Vector2,Vector3,PlaneGeometry,CanvasTexture,SRGBColorSpace,DoubleSide,MathUtils} from './three.min.mjs';
const rand=(a,b)=>a+Math.random()*(b-a);
const values=[1,5,20,100,'stack'];
const palette={1:['#b0f16a','#4ea83d','#1b7331'],5:['#81ed78','#179747','#114e39'],20:['#ffe153','#f49318','#237b42'],100:['#20bd9e','#08786c','#e5ab32'],stack:['#c8ff7d','#6fbf29','#32883b']};
function shape(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
// Original vector-style toy banknote textures; no real currency designs or commercial assets.
function noteTexture(v){
 const c=document.createElement('canvas');c.width=256;c.height=150;const x=c.getContext('2d'),[light,dark,border]=palette[v];
 const g=x.createLinearGradient(0,0,256,150);g.addColorStop(0,light);g.addColorStop(1,dark);
 shape(x,5,5,246,140,17);x.fillStyle='#15472f';x.fill();shape(x,10,10,236,130,14);x.fillStyle=border;x.fill();shape(x,17,17,222,116,11);x.fillStyle=g;x.fill();
 x.strokeStyle=v===100?'#ffd950':'#baff87';x.lineWidth=3;shape(x,23,23,210,104,9);x.stroke();
 x.fillStyle=v===100?'#08564e':'#23633d';x.beginPath();x.ellipse(128,75,53,48,0,0,Math.PI*2);x.fill();x.strokeStyle=v===100?'#ffc64d':'#d3ff9a';x.lineWidth=3;x.stroke();
 x.font='900 57px Arial';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.strokeStyle='#123b27';x.lineWidth=6;const label=v==='stack'?'$':String(v);x.strokeText(label,128,77);x.fillStyle=v===100?'#ffdb50':'#fffbea';x.fillText(label,128,77);
 x.font='900 23px Arial';x.fillStyle=v===100?'#ffe069':'#e8ffbb';for(const [a,b] of [[40,41],[218,110]]){x.strokeStyle='#124f30';x.lineWidth=4;x.strokeText('$',a,b);x.fillText('$',a,b)}for(const [a,b] of [[35,112],[221,37]]){x.beginPath();x.arc(a,b,7,0,Math.PI*2);x.fill();}
 const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t;
}
function shadeTexture(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(41,59,79,.38)');g.addColorStop(.4,'rgba(56,78,95,.24)');g.addColorStop(1,'rgba(75,91,102,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new CanvasTexture(c)}
const geo=(pts)=>new LatheGeometry(pts.map(([x,y])=>new Vector2(x,y)),64);
export function createScene(canvas,stage){
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=SRGBColorSpace;
 const scene=new Scene(),camera=new OrthographicCamera(-3,3,2.6,-2.6,.1,60);camera.position.set(0,7.2,12);camera.lookAt(0,.75,0);
 scene.add(new HemisphereLight(0xffffff,0x819abc,1.66));
 const sun=new DirectionalLight(0xfff8e9,2.42);sun.position.set(-4,8,5);scene.add(sun);
 const rim=new DirectionalLight(0xcdeaff,1.45);rim.position.set(5,5,-5);scene.add(rim);
 const machine=new Group();scene.add(machine);
 const bodyMat=new MeshPhysicalMaterial({color:0xdbe8ff,roughness:.23,metalness:.08,clearcoat:.9,clearcoatRoughness:.15});
 const edgeMat=new MeshPhysicalMaterial({color:0x9daecc,roughness:.32,metalness:.12});
 const base=new Mesh(geo([[0,0],[1.23,0],[1.41,.075],[1.47,.14],[1.44,.25],[1.33,.43],[1.12,.54],[.92,.58],[0,.58]]),bodyMat);machine.add(base);
 const edge=new Mesh(geo([[0,-.045],[1.25,-.045],[1.43,.01],[1.46,.065],[1.40,.1],[0,.1]]),edgeMat);machine.add(edge);
 const redGroup=new Group();machine.add(redGroup);redGroup.position.y=.43;
 const redMaterial=new MeshPhysicalMaterial({color:0xff1108,roughness:.19,metalness:.025,clearcoat:1,clearcoatRoughness:.09});
 const red=new Mesh(geo([[0,0],[.91,0],[.99,.10],[1.01,.68],[.99,.82],[.92,.97],[.74,1.06],[.48,1.12],[.2,1.145],[0,1.15]]),redMaterial);redGroup.add(red);
 // Broad painted specular glints give the toy its candy-coated look.
 const highlight=new Mesh(new PlaneGeometry(.31,.115),new MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.91,side:DoubleSide,depthWrite:false}));highlight.rotation.x=-Math.PI/2+.27;highlight.rotation.z=.38;highlight.position.set(-.43,1.117,.24);redGroup.add(highlight);
 const narrow=new Mesh(new PlaneGeometry(.13,.035),new MeshBasicMaterial({color:0xffe7d8,transparent:true,opacity:.62,side:DoubleSide}));narrow.rotation.x=-Math.PI/2+.32;narrow.rotation.z=-.45;narrow.position.set(-.68,1.027,.35);redGroup.add(narrow);
 const tex=shadeTexture(),shadowMat=new MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
 function shadow(w,h){const m=new Mesh(new PlaneGeometry(w,h),shadowMat);m.rotation.x=-Math.PI/2;m.position.y=-.09;scene.add(m);return m}
 shadow(4.5,3.9);
 const textures=Object.fromEntries(values.map(v=>[v,noteTexture(v)]));const notes=[];
 const noteGeo=new PlaneGeometry(1.36,.78,12,4);const p=noteGeo.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i);p.setZ(i,.12*Math.cos(u*5)+.035*Math.sin(v*8+u*6))}noteGeo.computeVertexNormals();
 const mats=Object.fromEntries(values.map(v=>[v,new MeshBasicMaterial({map:textures[v],transparent:true,alphaTest:.1,side:DoubleSide})]));
 let width=5,height=5,down=0,pressUntil=0,last=performance.now(),disposed=false,frame=0,canFly=true,baseNotes=[];
 function addNote(value,pos,permanent=false){
  const group=new Group();
  if(value==='stack'){for(let k=0;k<6;k++){const mesh=new Mesh(noteGeo,mats.stack);mesh.position.set(0,0,k*.032);group.add(mesh)}}else group.add(new Mesh(noteGeo,mats[value]));
  group.position.copy(pos);scene.add(group);
  const shade=shadow(1.65,1.08);const n={group,shade,value,permanent,age:rand(0,.8),life:rand(1.6,2.8),phase:rand(0,Math.PI*2),v:new Vector3(rand(-2.1,2.1),rand(1.8,3.5),rand(-1.1,1.1)),spin:rand(-2,2),base:pos.clone(),angle:rand(-.5,.5)};notes.push(n);return n;
 }
 function clear(n){scene.remove(n.group);scene.remove(n.shade);n.shade.geometry.dispose()}
 function resize(){
  const rect=stage.getBoundingClientRect(),w=Math.max(1,rect.width),h=Math.max(1,rect.height);const aspect=w/h;
  // Keep the red button large on both portrait and shallow iframe layouts.
  height=Math.max(3.9,5.25/aspect);width=height*aspect;if(width>10){height=10/aspect;width=10}
  camera.left=-width/2;camera.right=width/2;camera.top=height/2;camera.bottom=-height/2;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  machine.scale.setScalar(Math.min(1.22,Math.max(.70,height/3.75)));
  for(const n of baseNotes){const i=baseNotes.indexOf(n),d=i%2?-1:1;const row=Math.floor(i/2);n.base.set(d*(width*(.32+(row%2)*.048)),[1.6,.6,.28][row],[-1.55,.1,1.8][row]);n.group.scale.setScalar(Math.min(1,height/4.5)*(.83+row*.05));}
 }
 for(let i=0;i<6;i++){const n=addNote(values[(i+2)%values.length],new Vector3(),true);baseNotes.push(n)}
 const ro=new ResizeObserver(resize);ro.observe(stage);resize();
 function animate(t){
  if(disposed)return;frame=requestAnimationFrame(animate);const dt=Math.min(.04,(t-last)/1000);last=t;if(document.hidden)return;
  down=MathUtils.damp(down,t<pressUntil?.21:0,24,dt);redGroup.position.y=.43-down;redGroup.scale.y=1-down*.12;
  for(let i=notes.length-1;i>=0;i--){const n=notes[i];n.age+=dt;
   if(n.permanent){n.group.visible=canFly;n.shade.visible=canFly;n.group.position.copy(n.base);n.group.position.y+=(canFly?.15*Math.sin(t/760+n.phase):0);n.group.rotation.set(-.22+.15*Math.cos(t/840+n.phase),.32*Math.sin(t/1150+n.phase),n.angle+.15*Math.sin(t/820+n.phase));}
   else{n.v.y-=3.3*dt;n.group.position.addScaledVector(n.v,dt);n.group.rotation.set(n.age*1.2+n.phase,n.age*n.spin,n.angle+n.age*.7);if(n.group.position.y<.02){n.group.position.y=.02;n.v.y=Math.abs(n.v.y)*.32;n.v.x*=.85;n.v.z*=.85}if(n.age>n.life||Math.abs(n.group.position.x)>width){clear(n);notes.splice(i,1);continue}n.group.scale.setScalar(Math.min(1,n.age*8)*Math.min(1,(n.life-n.age)*3)*Math.min(1,height/4.5))}
   n.shade.position.x=n.group.position.x;n.shade.position.z=n.group.position.z;n.shade.scale.setScalar(.65+Math.min(1,n.group.position.y)*.35);
  }
  renderer.render(scene,camera);
 }
 frame=requestAnimationFrame(animate);
 function press(count=1,large=false,particles=true){
  pressUntil=performance.now()+85;canFly=particles;
  if(!particles)return;
  for(let i=0;i<Math.min(large?10:2,count*(large?6:1));i++){
   if(notes.length>48){const ix=notes.findIndex(n=>!n.permanent);if(ix>=0){clear(notes[ix]);notes.splice(ix,1)}}
   const value=values[Math.floor(Math.random()*values.length)],n=addNote(value,new Vector3(rand(-.35,.35),1.2,rand(-.1,.15)));
   n.age=0;n.v.x=(i%2?1:-1)*rand(.8,2.6);n.v.y=rand(1.7,3.5);n.v.z=rand(-2,1.8);
  }
 }
 return {press,particles(active){if(canFly===active)return;canFly=active;if(!active){for(let i=notes.length-1;i>=0;i--)if(!notes[i].permanent){clear(notes[i]);notes.splice(i,1)}}},dispose(){disposed=true;cancelAnimationFrame(frame);ro.disconnect();renderer.dispose()},};
}
