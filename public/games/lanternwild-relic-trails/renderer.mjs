import {REGIONS,allObjects,regionUnlocked,hasRelic} from './engine.mjs';
const TILE=1.18,TAU=Math.PI*2;
export const worldPos=(x,z)=>[(x-3)*TILE,(z-3)*TILE];
const hex=s=>{if(!s)return[.5,.5,.5];if(Array.isArray(s))return s;const n=parseInt(s.replace('#',''),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
const mul=(c,n)=>hex(c).map(x=>Math.max(0,Math.min(1,x*n)));
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const light=norm([-.52,.88,.65]),shade=(n)=>.56+.44*Math.max(0,dot(n,light));
function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),n=1/(near-far);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*n,-1,0,0,2*far*near*n,0]}
function lookAt(eye,target){const z=norm(sub(eye,target)),x=norm(cross([0,1,0],z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]}
function multiply(a,b){const m=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)m[c*4+r]+=a[k*4+r]*b[c*4+k];return m}
function transform(m,[x,y,z]){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]]}
class Mesh{
 constructor(){this.v=[]}
 tri(a,b,c,color){const n=norm(cross(sub(b,a),sub(c,a))),col=hex(color);for(const p of [a,b,c])this.v.push(...p,...n,...col)}
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
 box(x,y,z,w,h,d,color){
  if(!w||!h||!d)return;const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,t=y+h;
  const A=[l,y,b],B=[r,y,b],C=[r,y,f],D=[l,y,f],E=[l,t,b],F=[r,t,b],G=[r,t,f],H=[l,t,f];
  this.quad(E,H,G,F,color);this.quad(D,C,G,H,mul(color,.94));this.quad(B,A,E,F,mul(color,.87));this.quad(A,D,H,E,mul(color,.95));this.quad(C,B,F,G,mul(color,.9));this.quad(A,B,C,D,mul(color,.72));
 }
 cylinder(x,y,z,r0,r1,h,color,n=8,rot=0){
  const b=[],t=[];for(let i=0;i<n;i++){const a=i*TAU/n+rot;b.push([x+Math.cos(a)*r0,y,z+Math.sin(a)*r0]);t.push([x+Math.cos(a)*r1,y+h,z+Math.sin(a)*r1])}
  for(let i=0;i<n;i++){const j=(i+1)%n,c=mul(color,1+(i%3-1)*.035);if(r1===0)this.tri(b[j],b[i],t[i],c);else if(r0===0)this.tri(b[i],t[i],t[j],c);else this.quad(b[j],b[i],t[i],t[j],c);if(r1>0)this.tri([x,y+h,z],t[j],t[i],color);if(r0>0)this.tri([x,y,z],b[i],b[j],mul(color,.8))}
 }
 sphere(x,y,z,rx,ry,rz,color,n=8,m=5){
  const rings=[];for(let k=0;k<=m;k++){const p=-Math.PI/2+k*Math.PI/m,ring=[];for(let i=0;i<n;i++){const a=i*TAU/n;ring.push([x+Math.cos(p)*Math.cos(a)*rx,y+Math.sin(p)*ry,z+Math.cos(p)*Math.sin(a)*rz])}rings.push(ring)}
  for(let k=0;k<m;k++)for(let i=0;i<n;i++){let j=(i+1)%n,c=mul(color,1+(i%3-1)*.025);if(k===0)this.tri(rings[k][i],rings[k+1][i],rings[k+1][j],c);else if(k===m-1)this.tri(rings[k][j],rings[k][i],rings[k+1][i],c);else this.quad(rings[k][j],rings[k][i],rings[k+1][i],rings[k+1][j],c)}
 }
 crystal(x,y,z,r,h,color){
  this.cylinder(x,y,z,0,r,h*.44,mul(color,.94),6,Math.PI/6);
  this.cylinder(x,y+h*.44,z,r,r*.8,h*.18,color,6,Math.PI/6);
  this.cylinder(x,y+h*.62,z,r*.8,0,h*.38,mul(color,1.13),6,Math.PI/6);
 }
 roof(x,y,z,w,h,d,color){
  const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h;
  this.quad([l,y,b],[x,t,b],[x,t,f],[l,y,f],color);
  this.quad([x,t,b],[r,y,b],[r,y,f],[x,t,f],mul(color,.89));
  this.tri([l,y,f],[x,t,f],[r,y,f],mul(color,.93));this.tri([r,y,b],[x,t,b],[l,y,b],mul(color,.82));
 }
 data(){return new Float32Array(this.v)}
}
function tree(m,x,z,theme,size=1,offset=0){
 const trunk='#8f6b50',pal=theme==='grove'?['#4f955c','#72b573','#a7d384']:['#538c68','#78b180','#a4c78c'];
 m.cylinder(x,.04,z,.13*size,.10*size,.63*size,trunk,6);
 if(offset%2){m.sphere(x,.94*size,z,.43*size,.52*size,.38*size,pal[0],7,4);m.sphere(x-.16*size,1.04*size,z-.09*size,.32*size,.35*size,.31*size,pal[1],7,4);m.sphere(x+.08*size,1.22*size,z+.03*size,.27*size,.29*size,.27*size,pal[2],7,4)}
 else {m.cylinder(x,.34*size,z,.44*size,0,.78*size,pal[0],7);m.cylinder(x,.65*size,z,.36*size,0,.72*size,pal[1],7);m.cylinder(x,.93*size,z,.24*size,0,.60*size,pal[2],7)}
}
function flowers(m,x,z,color='#f8c9ac',n=3){
 for(let i=0;i<n;i++){let xx=x+Math.sin(i*2.4)*.16,zz=z+Math.cos(i*2.4)*.15,y=.04+.07*(i%2);m.cylinder(xx,.04,zz,.018,.014,y+.08,'#56895a',4);m.sphere(xx,y+.13,zz,.065,.044,.065,color,5,3)}
}
function cottage(m,x,z,color='#f2d3a1',roof='#bd7867'){
 m.box(x,.06,z,.83,.64,.8,color);m.roof(x,.70,z,.99,.40,.94,roof);
 m.box(x,.07,z+.407,.23,.36,.025,'#795b48');m.box(x-.26,.42,z+.41,.19,.16,.025,'#98c9dd');m.box(x+.25,.42,z+.41,.19,.16,.025,'#98c9dd');m.box(x-.26,.42,z+.428,.024,.16,.015,'#ead7bf');m.box(x+.26,.42,z+.428,.02,.16,.015,'#ead7bf');m.box(x+.26,.75,z-.19,.14,.34,.14,'#8e7265')
}
function ruin(m,x,z,variant=0){
 m.box(x,.04,z,.78,.13,.72,'#8f877c');if(variant%3===0){m.cylinder(x,.17,z,.23,.21,.72,'#b4a898',6);m.cylinder(x,.89,z,.32,.29,.14,'#c9bca7',6)}
 else if(variant%3===1){m.box(x-.09,.14,z,.64,.43,.48,'#b2a591');m.box(x+.20,.14,z+.23,.28,.26,.29,'#948875')}
 else {m.cylinder(x,.17,z,.31,.20,.43,'#b5ad9f',5);m.box(x-.26,.15,z+.12,.26,.18,.30,'#8b867d')}
}
function water(m,x,z,i){
 m.box(x,-.11,z,TILE*.985,.095,TILE*.985,i%2?'#6daeba':'#74b8cb');
 for(let k=0;k<2;k++)m.box(x+((i+k)%3-1)*.19,-.01,z+(k-.5)*.31,.38,.014,.025,'#a9d9dc');
 if(i%5===0){m.cylinder(x+.21,-.015,z-.16,.20,.18,.035,'#76b38d',7);m.sphere(x+.22,.06,z-.16,.07,.04,.07,'#f2c1d4',5,3)}
}
function worldMesh(region){
 const r=REGIONS[region],m=new Mesh();
 m.box(0,-.45,0,TILE*7+.12,.31,TILE*7+.12,mul(r.ground,.65));m.box(0,-.52,0,TILE*7-.12,.08,TILE*7-.12,mul(r.ground,.5));
 for(let z=0;z<7;z++)for(let x=0;x<7;x++){
  const c=r.map[z][x],[wx,wz]=worldPos(x,z),i=(x*17+z*31)%23,variation=1+((i%7)-3)*.018;
  if(c==='W'){water(m,wx,wz,i);continue}
  const blocked='#TR'.includes(c);
  m.box(wx,-.13,wz,TILE*.985,.17,TILE*.985,mul(blocked?r.ground:r.path,variation));
  if(c==='#'){
   if(region==='village'&&(x===0&&z===0||x===6&&z===6||x===6&&z===0||x===0&&z===6))cottage(m,wx,wz,x%2?'#e9c3a1':'#f0d0a0',z===0?'#b97868':'#9a7968');
   else if(i%4===0){m.box(wx,.04,wz,.58,.23,.62,'#9f987e');flowers(m,wx-.16,wz-.13,'#e8d3a6',3)}
   else tree(m,wx,wz,'village',.82+(i%4)*.08,i);
  }else if(c==='T'){tree(m,wx,wz,'grove',.94+(i%4)*.08,i);if(i%2)flowers(m,wx+.34,wz+.3,'#f5acb5',3)}
  else if(c==='R'){ruin(m,wx,wz,i)}
  else {
   if(region==='ruins'){
    m.box(wx,-.001,wz,.88,.03,.90,mul('#c8b39b',variation));if(i%3===0){m.box(wx+.37,.04,wz-.40,.16,.10,.14,'#aa9980');m.box(wx-.38,.04,wz+.33,.1,.07,.12,'#96916f')}
   }else if(region==='lake'){
    m.box(wx,.035,wz,TILE*.91,.04,TILE*.91,mul('#b2cfa9',variation));if(i%3===0)flowers(m,wx-.37,wz+.38,'#f4da94',2)
   }else if(c==='.'&&i%3===0)flowers(m,wx+.39,wz-.37,region==='grove'?'#f8bbca':'#f6df9d',3);
  }
 }
 return m.data();
}
function shadow(m,x,z,r=.22,y=.043,color='#59654b'){m.cylinder(x,y,z,r,r,.006,color,10)}
function person(m,x,z,color,t=0,player=false,dir='down'){
 const base=m.v.length,bob=player?Math.sin(t*5)*.013:Math.sin(t*2)*.018,head='#f1c99d';
 shadow(m,x,z,.27);
 m.box(x-.105,.052,z,.135,.18,.18,'#594f4d');m.box(x+.105,.052,z,.135,.18,.18,'#594f4d');
 m.cylinder(x,.19+bob,z,.24,.14,.43,color,7,Math.PI/7);
 m.box(x-.23,.36+bob,z,.10,.22,.12,mul(color,.9));m.box(x+.23,.36+bob,z,.10,.22,.12,mul(color,.9));
 m.sphere(x,.78+bob,z,.185,.21,.17,head,8,5);
 // Small face marks follow the direction of travel, but stay fixed for NPCs.
 const d=dir==='up'?[0,-1]:dir==='left'?[-1,0]:dir==='right'?[1,0]:[0,1],side=[d[1],-d[0]];
 for(const v of [-.066,.066])m.box(x+d[0]*.155+side[0]*v,.80+bob,z+d[1]*.155+side[1]*v,.043,.041,.043,'#3e4b50');
 m.cylinder(x,.92+bob,z,.22,.22,.055,player?'#efc67e':mul(color,.8),8);
 m.cylinder(x,.97+bob,z,.18,player?.10:0,player?.18:.27,player?'#d9a85f':color,7);
 if(player){m.box(x-d[0]*.17,.28+bob,z-d[1]*.17,.20,.27,.16,'#b88b62');m.box(x,.52+bob,z,.29,.08,.28,'#ffe0a0');for(let i=base;i<m.v.length;i+=9){m.v[i]=x+(m.v[i]-x)*1.18;m.v[i+1]*=1.18;m.v[i+2]=z+(m.v[i+2]-z)*1.18}}
}
function gate(m,g,s){
 const [x,z]=worldPos(g.x,g.z),open=regionUnlocked(s,g.to),c=open?g.color:'#8f9297';
 m.box(x,.035,z,.93,.06,.80,'#c9ba9b');
 for(const dx of [-.37,.37]){
  m.box(x+dx,.10,z,.20,1.10,.22,mul(c,.8));m.box(x+dx,1.12,z,.27,.15,.29,c);
  m.crystal(x+dx,1.27,z,.11,.31,c);
 }
 m.box(x,1.13,z,.89,.16,.24,c);m.crystal(x,1.29,z,.15,.36,open?'#fff0a7':'#afb0ae');
 if(open){m.box(x,.07,z,.47,.04,.52,mul(c,1.1));m.cylinder(x,.115,z,.20,.20,.02,c,10);}
 else {for(let i of [-1,0,1])m.box(x+i*.14,.14,z,.055,.83,.08,'#686a70')}
}
function altar(m,o,s,t){
 const [x,z]=worldPos(o.x,o.z),done=o.type==='beacon'?s.finished:hasRelic(s,s.region),c=o.color??'#ffe1a0';
 m.cylinder(x,.04,z,.45,.40,.17,'#a29d83',8);
 m.cylinder(x,.20,z,.31,.22,.49,done?'#b3d19d':'#b8ac96',6,Math.PI/6);
 m.cylinder(x,.67,z,.32,.31,.13,'#dfd4b1',7);
 for(let j=0;j<3;j++){let a=j*TAU/3;const xx=x+Math.cos(a)*.36,zz=z+Math.sin(a)*.36;m.crystal(xx,.22,zz,.075,.18,done?'#a2dcb3':c)}
 const y=o.type==='beacon'?1.02:.9;
 m.crystal(x,y+Math.sin(t*2)*.08,z,o.type==='beacon'?.28:.21,o.type==='beacon'?.78:.55,done?'#eaf9ad':c);
 if(o.type==='beacon'&&s.finished){m.cylinder(x,.75,z,.36,.36,.045,'#fff2a1',12);m.crystal(x,1.75+Math.sin(t*2)*.07,z,.13,.36,'#fcf4b4')}
}
function item(m,o,t){
 const [x,z]=worldPos(o.x,o.z),y=.24+Math.sin(t*3+o.x)*.07;shadow(m,x,z,.20,.045,'#b9a981');
 m.cylinder(x,.055,z,.19,.24,.09,'#e3d19e',9);
 if(o.id.startsWith('bloom')){m.cylinder(x,y,z,.026,.023,.23,'#639c69',5);for(let i=0;i<5;i++){const a=i*TAU/5;m.sphere(x+Math.cos(a)*.10,y+.24,z+Math.sin(a)*.10,.10,.07,.10,o.color,5,3)}m.sphere(x,y+.28,z,.10,.07,.10,'#ffe4a0',6,4)}
 else if(o.id.startsWith('pearl')){m.sphere(x,y+.16,z,.17,.17,.17,o.color,8,5);m.sphere(x-.045,y+.22,z+.09,.065,.055,.035,'#edf9ff',5,3)}
 else m.crystal(x,y,z,.17,.42,o.color);
}
function dynamicMesh(s,display,t,dir){
 const m=new Mesh();
 for(const o of allObjects(s)){
  if(o.type==='npc'){const [x,z]=worldPos(o.x,o.z);person(m,x,z,o.color,t+(o.x+o.z)*.3,false);m.crystal(x,.47,z+.34,.065,.22,'#f8d79b')}
  else if(o.type==='gate')gate(m,o,s);
  else if(o.type==='altar'||o.type==='beacon')altar(m,o,s,t);
  else if(o.type==='item')item(m,o,t);
 }
 const [x,z]=worldPos(display.x,display.z);person(m,x,z,'#438b87',t,true,dir);
 return m.data();
}
const vert=`
attribute vec3 aPos;
attribute vec3 aNormal;
attribute vec3 aColor;
uniform mat4 uVP;
varying vec3 vColor;
void main(){
 vec3 light=normalize(vec3(-.52,.88,.65));
 float l=.56+.44*max(0.0,dot(normalize(aNormal),light));
 vColor=aColor*l; gl_Position=uVP*vec4(aPos,1.0);
}`;
const frag=`
precision mediump float;
varying vec3 vColor;
void main(){gl_FragColor=vec4(vColor,1.0);}
`;
function shader(gl,t,src){const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh}
function glProgram(gl){const p=gl.createProgram(),v=shader(gl,gl.VERTEX_SHADER,vert),f=shader(gl,gl.FRAGMENT_SHADER,frag);gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.deleteShader(v);gl.deleteShader(f);return p}
export class Diorama{
 constructor(canvas,{forceCanvas=false}={}){
  this.canvas=canvas;this.gl=null;this.ctx=null;this.region='';this.staticData=null;this.vp=null;this.pixelWidth=0;this.pixelHeight=0;this.lastDyn=null;
  if(!forceCanvas)try{
   const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:false});
   if(gl){this.gl=gl;this.program=glProgram(gl);this.attrs=['aPos','aNormal','aColor'].map(n=>gl.getAttribLocation(this.program,n));this.uVP=gl.getUniformLocation(this.program,'uVP');this.staticBuffer=gl.createBuffer();this.dynamicBuffer=gl.createBuffer();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);this.mode='webgl'}
  }catch(error){console.warn('WebGL unavailable; using projected geometry fallback.',error);if(this.gl){const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);this.canvas=replacement;this.gl=null}}
  if(!this.gl){this.ctx=this.canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('No canvas renderer');this.mode='canvas'}
  this.canvas.dataset.renderer=this.mode;
 }
 resize(){
  const dpr=Math.min(1.65,window.devicePixelRatio||1),w=Math.max(1,Math.round(this.canvas.clientWidth*dpr)),h=Math.max(1,Math.round(this.canvas.clientHeight*dpr));
  if(w!==this.pixelWidth||h!==this.pixelHeight){this.canvas.width=w;this.canvas.height=h;this.pixelWidth=w;this.pixelHeight=h;if(this.gl)this.gl.viewport(0,0,w,h)}
 }
 draw(s,display,t,dir='down'){
  this.resize();
  const r=REGIONS[s.region];if(this.region!==s.region){this.region=s.region;this.staticData=worldMesh(s.region);if(this.gl){this.gl.bindBuffer(this.gl.ARRAY_BUFFER,this.staticBuffer);this.gl.bufferData(this.gl.ARRAY_BUFFER,this.staticData,this.gl.STATIC_DRAW)}}
  const [px,pz]=worldPos(display.x,display.z),aspect=this.pixelWidth/Math.max(1,this.pixelHeight);
  // A gently following camera keeps the traveler legible and the diorama grounded.
  const tx=px*.63,tz=pz*.50,dist=aspect<1.2?10.0:9.15;
  this.vp=multiply(perspective(Math.PI*38/180,aspect,.1,45),lookAt([tx,7.6,tz+dist],[tx,0,tz-.65]));
  const dyn=dynamicMesh(s,display,t,dir);this.lastDyn=dyn;
  if(this.gl){
   const gl=this.gl,sky=hex(r.sky);gl.clearColor(...sky,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.uniformMatrix4fv(this.uVP,false,this.vp);
   const bind=(buf,dataLen)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buf);for(let i=0;i<3;i++){gl.enableVertexAttribArray(this.attrs[i]);gl.vertexAttribPointer(this.attrs[i],3,gl.FLOAT,false,36,i*12)}gl.drawArrays(gl.TRIANGLES,0,dataLen/9)};
   bind(this.staticBuffer,this.staticData.length);gl.bindBuffer(gl.ARRAY_BUFFER,this.dynamicBuffer);gl.bufferData(gl.ARRAY_BUFFER,dyn,gl.DYNAMIC_DRAW);bind(this.dynamicBuffer,dyn.length);
  }else this.drawProjected(r.sky,this.staticData,dyn);
 }
 project(x,y,z){
  const p=transform(this.vp,[x,y,z]);if(p[3]<=0)return null;
  return {x:(p[0]/p[3]*.5+.5)*this.canvas.clientWidth,y:(-.5*p[1]/p[3]+.5)*this.canvas.clientHeight,z:p[2]/p[3]};
 }
 drawProjected(sky,...arrays){
  const c=this.ctx,w=this.pixelWidth,h=this.pixelHeight;const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,sky);bg.addColorStop(1,'#d0ddcc');c.fillStyle=bg;c.fillRect(0,0,w,h);
  const paint=batch=>{
   const triangles=[];
   for(const arr of batch)for(let i=0;i<arr.length;i+=27){
    const p=[];let z=0,valid=true;
    for(let k=0;k<3;k++){const q=transform(this.vp,[arr[i+k*9],arr[i+k*9+1],arr[i+k*9+2]]);if(q[3]<=0){valid=false;break}const x=(q[0]/q[3]*.5+.5)*w,y=(-q[1]/q[3]*.5+.5)*h;p.push([x,y]);z+=q[2]/q[3]}
    if(!valid)continue;
    if(p.every(x=>x[0]<0)||p.every(x=>x[0]>w)||p.every(x=>x[1]<0)||p.every(x=>x[1]>h))continue;
    const l=shade([arr[i+3],arr[i+4],arr[i+5]]),col=[arr[i+6],arr[i+7],arr[i+8]].map(x=>Math.round(x*l*255));triangles.push({p,z,col});
   }
   triangles.sort((a,b)=>b.z-a.z);
   for(const a of triangles){c.fillStyle='rgb('+a.col.join(',')+')';c.beginPath();c.moveTo(...a.p[0]);c.lineTo(...a.p[1]);c.lineTo(...a.p[2]);c.closePath();c.fill()}
  };
  // The two terrain foundation boxes are underneath every other mesh.
  // Paint them first so their very large faces cannot occlude small tiles
  // in the software painter's depth sort.
  const foundation=648;
  paint([arrays[0].subarray(0,foundation)]);
  paint([arrays[0].subarray(foundation),...arrays.slice(1)]);
 }
}
