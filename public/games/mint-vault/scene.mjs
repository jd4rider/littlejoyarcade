import {Scene,Group,PerspectiveCamera,WebGLRenderer,HemisphereLight,DirectionalLight,Mesh,MeshStandardMaterial,MeshBasicMaterial,BoxGeometry,PlaneGeometry,CylinderGeometry,TorusGeometry,BufferGeometry,Float32BufferAttribute,CanvasTexture,SRGBColorSpace,DoubleSide,Vector3,Color} from './three.min.mjs';
import {NOTES,CAP,TRAYS,mergeable,runLength} from './engine.mjs';
const SLOT_X=1.57,SLOT_Z=2.9,LEFT=-2.92,START=-4.35;
export const trayPos=i=>[LEFT+(i%5)*SLOT_X,START+Math.floor(i/5)*SLOT_Z];
const reserveX=-4.77;
const posNote=(i,j)=>{const [x,z]=trayPos(i);return [x,.30+j*.046,z-.84+j*.415]};
const v=(x,y,z)=>new Vector3(x,y,z);
const standard=(color,roughness=.5,metalness=.02)=>new MeshStandardMaterial({color,roughness,metalness});
function mesh(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o}
function roundGeometry(w,h,d,r,bevel=.03){
 const pos=[],inds=[],rings=[[-h/2,w/2-bevel,d/2-bevel,Math.max(.01,r-bevel)],[-h/2+bevel,w/2,d/2,r],[h/2-bevel,w/2,d/2,r],[h/2,w/2-bevel,d/2-bevel,Math.max(.01,r-bevel)]];
 const seg=5,n=4*(seg+1);
 for(const [y,a,b,c] of rings){for(let j=0;j<4;j++){const angle=j*Math.PI/2,cx=Math.cos(angle+Math.PI/4)*(a-c)*Math.SQRT2,cz=Math.sin(angle+Math.PI/4)*(b-c)*Math.SQRT2;for(let k=0;k<=seg;k++){let t=angle+k/seg*Math.PI/2;pos.push(cx+Math.cos(t)*c,y,cz+Math.sin(t)*c)}}}
 for(let j=0;j<3;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;inds.push(a,c,b,b,c,d)}
 const first=pos.length/3;pos.push(0,-h/2,0,0,h/2,0);
 for(let j=0;j<n;j++){inds.push(first,j,(j+1)%n,first+1,3*n+(j+1)%n,3*n+j)}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(inds);g.computeVertexNormals();return g
}
function texture(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
function noteTexture(note){
 return texture(256,184,(c,w,h)=>{let gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,note.face);gr.addColorStop(.72,note.edge);gr.addColorStop(1,note.face);c.fillStyle=gr;c.fillRect(0,0,w,h);
 c.lineWidth=9;c.strokeStyle=note.deep;c.beginPath();c.roundRect(4,4,w-8,h-8,16);c.stroke();
 c.lineWidth=3;c.strokeStyle='#ffffffb5';c.beginPath();c.roundRect(14,14,w-28,h-28,12);c.stroke();c.strokeStyle=note.deep+'80';
 for(let side of [-1,1])for(let i=0;i<3;i++){c.beginPath();c.ellipse(w/2+side*78,91,16+i*6,34+i*5,side*.22,0,Math.PI*2);c.stroke()}
 // Original fantasy banknote ornamental seal, no real currency design.
 c.fillStyle='#fff5de';c.beginPath();c.moveTo(52,50);c.lineTo(76,50);c.quadraticCurveTo(78,40,91,40);c.lineTo(165,40);c.quadraticCurveTo(178,40,180,50);c.lineTo(204,50);c.lineTo(204,134);c.lineTo(180,134);c.quadraticCurveTo(178,144,165,144);c.lineTo(91,144);c.quadraticCurveTo(78,144,76,134);c.lineTo(52,134);c.closePath();c.fill();c.fillStyle=note.face;c.beginPath();c.arc(128,92,35,0,Math.PI*2);c.fill();c.lineWidth=4;c.strokeStyle=note.deep;c.stroke();
 c.font='900 56px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=8;c.strokeStyle=note.deep;c.strokeText(note.value,128,92);c.fillStyle='#fff';c.fillText(note.value,128,92);
 c.font='800 24px system-ui';c.fillStyle='#fff8de';c.fillText('✦',24,26);c.fillText('✦',w-24,h-24);c.strokeStyle='#ffffff3f';c.lineWidth=2;for(let i=0;i<4;i++){c.beginPath();c.moveTo(30,22+i*7);c.lineTo(105,22+i*7);c.stroke();c.beginPath();c.moveTo(w-105,h-22-i*7);c.lineTo(w-30,h-22-i*7);c.stroke()}
 })
}
const THEMES=[['#e5edf2','#ffffff','#b6c2cf'],['#c6efe7','#d9fff2','#8dc7bb'],['#f8d9e9','#fff0f8','#d6adc1'],['#d4e1fb','#ecf1ff','#a2afda'],['#ffe8c0','#fff3d6','#daba85'],['#e0e8e6','#fafdfb','#b0c2c0'],['#e9defa','#fbf4ff','#b7a9d7'],['#bccff1','#edf3ff','#849ac2']];
export function makeScene(canvas,overlay,themeIndex,reducedMotion=false){
 const renderer=new WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=SRGBColorSpace;
 const scene=new Scene(),colors=THEMES[themeIndex%THEMES.length];scene.background=new Color(colors[0]);
 scene.add(new HemisphereLight(0xffffff,0x8594a7,2.2));const sun=new DirectionalLight(0xfff6df,2.2);sun.position.set(-5,14,6);scene.add(sun);const rim=new DirectionalLight(0xc6eaff,.85);rim.position.set(7,7,-10);scene.add(rim);
 const camera=new PerspectiveCamera(29,1,.1,250);
 const board=new Group(),cash=new Group(),flying=new Group();scene.add(board,cash,flying);
 const baseMat=standard(colors[1],.4),sideMat=standard(0xe0e7ef,.45),trayMat=standard(0xf7fbff,.45),wellMat=standard(0xbfcbd8,.52),ribMat=standard(0xe9eff6,.65),goldMat=standard(0xffd05b,.3,.37),rubyMat=standard(0xd83951,.35),redDark=standard(0x9e1f37,.4),coinMat=standard(0xffcf3a,.32,.34);
 const noteG=roundGeometry(1.30,.126,.97,.10,.028),noteFace=new PlaneGeometry(1.245,.915),noteM=NOTES.map(n=>standard(n.edge,.35,.015)),textures=NOTES.map(noteTexture),faceM=textures.map(t=>new MeshBasicMaterial({map:t})),coinG=new CylinderGeometry(.19,.19,.065,20);
 const slotG=roundGeometry(1.49,.29,2.71,.21,.09),insetG=roundGeometry(1.31,.12,2.49,.13,.035),rimG=roundGeometry(1.53,.11,2.76,.24,.045),ribG=roundGeometry(1.16,.035,.082,.032,.009),reserveG=roundGeometry(1.53,.31,11.19,.20,.08),reserveInset=roundGeometry(1.33,.12,10.96,.15,.035);
 const baseG=roundGeometry(9.49,.49,11.67,.37,.11),baseTop=roundGeometry(9.47,.18,11.65,.36,.07);
 const shadowT=texture(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'#4b62765e');g.addColorStop(.62,'#40566b29');g.addColorStop(1,'#40566b00');c.fillStyle=g;c.fillRect(0,0,w,h)}),shadowM=new MeshBasicMaterial({map:shadowT,transparent:true,depthWrite:false}),shadowG=new PlaneGeometry(1,1);
 const baseShadow=mesh(board,shadowG,shadowM,-.85,-.40,.33,11.9,13.1,1);baseShadow.rotation.x=-Math.PI/2;
 mesh(board,baseG,sideMat,-.85,-.14,0);mesh(board,baseTop,baseMat,-.85,.065,0);
 const rims=[],rimMat=[];
 for(let i=0;i<TRAYS;i++){let [x,z]=trayPos(i),g=new Group();g.position.set(x,0,z);board.add(g);
  const sh=mesh(g,shadowG,shadowM,.06,.151,.12,1.95,3.05,1);sh.rotation.x=-Math.PI/2;
  mesh(g,slotG,trayMat,0,.24,0);let m=standard(0xe9f0f7,.45);rimMat.push(m);rims.push(mesh(g,rimG,m,0,.377,0));mesh(g,insetG,wellMat,0,.44,0);
  for(let j=0;j<11;j++)mesh(g,ribG,ribMat,0,.511,-1.07+j*.21)
 }
 mesh(board,reserveG,trayMat,reserveX,.24,0);mesh(board,reserveInset,wellMat,reserveX,.44,0);
 for(let j=0;j<51;j++)mesh(board,ribG,ribMat,reserveX,.511,-5.33+j*.21);
 // Small 3D chest sits in front of the vertical bank queue.
 const chest=new Group();chest.position.set(reserveX,.62,4.88);board.add(chest);const chestG=roundGeometry(1.30,.54,.91,.14,.06),lidG=roundGeometry(1.30,.18,.91,.10,.04);
 mesh(chest,chestG,rubyMat,0,.26,0);mesh(chest,roundGeometry(1.17,.12,.79,.10,.04),redDark,0,.55,0);
 for(let x of [-.39,.39]){mesh(chest,new BoxGeometry(.14,.48,.05),goldMat,x,.28,.463);mesh(chest,new BoxGeometry(.14,.15,.91),goldMat,x,.66,0)}
 const lid=new Group();lid.position.set(0,.58,-.45);chest.add(lid);mesh(lid,lidG,rubyMat,0,0,.45);for(let x of [-.39,.39])mesh(lid,new BoxGeometry(.14,.06,.9),goldMat,x,.115,.45);mesh(chest,new BoxGeometry(.28,.25,.09),goldMat,0,.35,.48);mesh(chest,new CylinderGeometry(.038,.038,.03,10),redDark,0,.34,.54).rotation.x=Math.PI/2;
 const treasure=new Group();chest.add(treasure);for(let i=0;i<12;i++){let q=mesh(treasure,coinG,coinMat,-.37+(i%4)*.25,.59+Math.floor(i/4)*.06,-.20+((i*3)%5)*.09);q.rotation.z=(i%3-.8)*.20}
 const allTex=[shadowT,...textures];let depthScale=1,state=null,selected=-1,hinted=null,active=[],raf=0,disposed=false,dirty=true,chestOpen=0,targetChest=0,finishAnim;
 const notes=new Map();
 function bill(color,x,y,z,parent=cash){const group=new Group();group.position.set(x,y+.275,z);parent.add(group);mesh(group,noteG,noteM[color],0,0,0);let f=mesh(group,noteFace,faceM[color],0,.066,0);f.rotation.x=-Math.PI/2;return group}
 function clear(g){while(g.children.length)g.remove(g.children[0])}
 function draw(s,selectedIndex=-1,hint=null,omit=null){state=s;selected=selectedIndex;hinted=hint;clear(cash);notes.clear();
  for(let i=0;i<TRAYS;i++){
   let a=s.trays[i],n=runLength(a);rimMat[i].color.set(i===selected?0x21c7f1:hint?.from===i||hint?.to===i?0xf4b93e:mergeable(a)?0x7bd687:0xe9f0f7);
   const ms=[];for(let j=0;j<a.length;j++){if(omit?.some(o=>o.i===i&&j>=o.start))continue;let [x,y,z]=posNote(i,j);const g=bill(a[j],x, y+(i===selected&&j>=a.length-n?.10:0),z);ms.push(g)}notes.set(i,ms)
  }
  const flat=s.reserve.flat();const total=flat.length;for(let i=0;i<total;i++){const color=flat[total-i-1],z=-5.12+i*Math.min(.67,8.8/Math.max(1,total-1));if(omit?.some(o=>o.i===-1&&i>=total-o.count))continue;bill(color,reserveX,.31+i*.017,z)}
  dirty=true
 }
 function project(x,y,z){let q=v(x,y,z*depthScale).project(camera);return [(q.x*.5+.5)*canvas.clientWidth,(-q.y*.5+.5)*canvas.clientHeight]}
 function placeOverlay(){if(!canvas.clientWidth||!canvas.clientHeight)return;
  for(let i=0;i<TRAYS;i++){const [x,z]=trayPos(i),p=project(x,.48,z),a=project(x-.735,.48,z-1.30),b=project(x+.735,.48,z+1.30),c=project(x+.735,.48,z-1.30),d=project(x-.735,.48,z+1.30);let minx=Math.min(...[a,b,c,d].map(q=>q[0])),maxx=Math.max(...[a,b,c,d].map(q=>q[0])),miny=Math.min(...[a,b,c,d].map(q=>q[1])),maxy=Math.max(...[a,b,c,d].map(q=>q[1]));overlay(i,{x:minx,y:miny,w:maxx-minx,h:maxy-miny,cx:p[0],cy:p[1]})}
  let a=project(reserveX-.75,.48,-5.45),b=project(reserveX+.75,.48,4.36),c=project(reserveX+.75,.48,-5.45),d=project(reserveX-.75,.48,4.36);overlay(-1,{x:Math.min(a[0],c[0],d[0],b[0]),y:Math.min(a[1],b[1],c[1],d[1]),w:Math.max(a[0],b[0],c[0],d[0])-Math.min(a[0],b[0],c[0],d[0]),h:Math.max(a[1],b[1],c[1],d[1])-Math.min(a[1],b[1],c[1],d[1])})
 }
 function size(){let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;const compact=innerHeight<390&&innerWidth<500;depthScale=compact?.65:1;board.scale.z=cash.scale.z=flying.scale.z=depthScale;camera.fov=compact?20:29;camera.updateProjectionMatrix();
  // Fit the physical board into the real available view, even short phones.
  let dist=compact?28:25;for(let n=0;n<20;n++){camera.position.set(-.85,dist*(compact||camera.aspect<=1.2?.86:.68),dist*(compact||camera.aspect<=1.2?.515:.733));camera.lookAt(-.85,0,.0);camera.updateMatrixWorld(true);let limit=0;for(let x of [-5.72,4.07])for(let z of [-5.96,5.96]){let p=v(x,.1,z*depthScale).project(camera);limit=Math.max(limit,Math.abs(p.x),Math.abs(p.y))}if(limit>.97)dist*=limit/.96;else if(limit<.91)dist*=limit/.94;else break}placeOverlay();dirty=true
 }
 function animate(before,after,event,instant=false){
  if(instant||reducedMotion){draw(after);return Promise.resolve()}
  return new Promise(resolve=>{finishAnim=resolve;let moving=[],omit=[];
   if(event.kind==='move'){let from=event.from,k=event.notes.length,start=before.trays[from].length-k;omit.push({i:from,start});for(let j=0;j<k;j++){let a=posNote(from,start+j),b=posNote(event.to,event.start+j);moving.push({color:event.notes[j],a,b,wait:j*25})}}
   else if(event.kind==='deal'){let n=event.notes.length,len=before.reserve.flat().length;omit.push({i:-1,count:n});for(let j=0;j<n;j++)moving.push({color:event.notes[j],a:[reserveX,.31,-5.12+(len-j-1)*Math.min(.67,8.8/Math.max(1,len-1))],b:posNote(event.to,j),wait:j*30})}
   else if(event.kind==='merge'){targetChest=1;event.groups.forEach((g,i)=>{omit.push({i:g.from,start:0});for(let j=0;j<g.notes.length;j++)moving.push({color:g.notes[j],a:posNote(g.from,j),b:[reserveX,.75,4.88],wait:i*32+j*22})})}
   draw(before,-1,null,omit);let start=performance.now(),max=0;for(let m of moving){m.mesh=bill(m.color,...m.a,flying);m.start=start+m.wait;m.duration=event.kind==='merge'?420:330;max=Math.max(max,m.wait+m.duration)}
   active=moving;finishAnim=()=>{clear(flying);active=[];draw(after);targetChest=0;resolve()};endAt=start+max+20
  })
 }
 let endAt=0;
 function frame(t){if(disposed)return;raf=requestAnimationFrame(frame);
  if(active.length){for(let m of active){const u=Math.max(0,Math.min(1,(t-m.start)/m.duration)),e=u*u*(3-2*u);m.mesh.position.set(m.a[0]+(m.b[0]-m.a[0])*e,m.a[1]+(m.b[1]-m.a[1])*e+.275+Math.sin(u*Math.PI)*1.5,m.a[2]+(m.b[2]-m.a[2])*e);m.mesh.rotation.y=Math.sin(u*Math.PI)*.25;if(u>=1)m.mesh.visible=false}dirty=true;if(t>=endAt){const fn=finishAnim;finishAnim=null;fn?.()}}
  if(Math.abs(chestOpen-targetChest)>.005){chestOpen+=(targetChest-chestOpen)*.16;lid.rotation.x=-chestOpen*1.18;treasure.visible=chestOpen>.12;dirty=true}else{chestOpen=targetChest;lid.rotation.x=-chestOpen*1.18;treasure.visible=chestOpen>.12}
  if(dirty){renderer.render(scene,camera);dirty=false}
 }
 const ro=new ResizeObserver(size);ro.observe(canvas);size();raf=requestAnimationFrame(frame);
 return {draw,animate,dispose(){disposed=true;ro.disconnect();cancelAnimationFrame(raf);finishAnim?.();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});for(let t of allTex)t.dispose()},resize:size}
}
