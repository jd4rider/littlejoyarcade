// Original 2.5D scene primitives. These projected bevels and lightweight
// materials are drawn in each game's existing 340×440 logical playfield;
// all simulation, collision and input coordinates remain exactly the same.
const TAU=Math.PI*2,PI=Math.PI,limit=(x,a,b)=>Math.max(a,Math.min(b,x));
export function art(c){
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);for(let [a,b] of stops)g.addColorStop(a,b);return g};
 const rad=(x,y,r,x2,y2,r2,stops)=>{let g=c.createRadialGradient(x,y,r,x2,y2,r2);for(let [a,b] of stops)g.addColorStop(a,b);return g};
 const line=(p,col,w=1,dash=[])=>{if(!p.length)return;c.save();c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap='round';c.lineJoin='round';c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore()};
 const poly=(p,fill,stroke=null,w=1)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke()}};
 const ell=(x,y,rx,ry,fill,stroke=null,w=1)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}};
 const box=(x,y,w,h,r,fill,stroke=null,lw=1)=>{c.beginPath();c.roundRect(x,y,Math.max(1,w),Math.max(1,h),Math.max(0,Math.min(r,w/2,h/2)));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
 const text=(s,x,y,size=12,col='#fff4d8')=>{c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.font='700 '+size+'px system-ui';c.fillText(s,x,y)};
 const bg=(a,b)=>{c.fillStyle=grad(0,0,0,440,[[0,a],[1,b]]);c.fillRect(0,0,340,440)};
 const shadow=(x,y,rx,ry,opacity=.35)=>ell(x,y,rx,ry,rad(x,y,0,x,y,Math.max(rx,ry),[[0,'rgba(14,26,38,'+opacity+')'],[.6,'rgba(14,26,38,'+opacity*.65+')'],[1,'#0d172000']]));
 const sphere=(x,y,r,highlight,base,dark,stroke=null)=>{shadow(x+1,y+r*.72,r*1.14,r*.40);ell(x,y,r,r,rad(x-r*.39,y-r*.51,1,x,y,r*1.13,[[0,highlight],[.34,base],[.75,base],[1,dark]]),stroke||dark,1);ell(x-r*.30,y-r*.40,r*.18,r*.10,'#ffffff77')};
 const bevel=(x,y,w,h,depth,top,front,side,edge='#594b40')=>{shadow(x+w*.5,y+h+depth*.62,w*.55,depth*.85);poly([[x,y],[x+depth,y-depth*.72],[x+w+depth,y-depth*.72],[x+w,y]],top,edge);poly([[x+w,y],[x+w+depth,y-depth*.72],[x+w+depth,y+h-depth*.72],[x+w,y+h]],side,edge);box(x,y,w,h,2,front,edge);line([[x+2,y+2],[x+w-2,y+2]],'#ffe9bc69',1.2)};
 function hills(colors,heights,shift=0){for(let k=0;k<colors.length;k++){const y=heights[k],pts=[[0,440],[0,y],...Array.from({length:45},(_,i)=>{const x=i*340/44;return[x,y+Math.sin((x+shift*(k+1))*.012+k)*17+Math.sin(x*.035+k)*7]}),[340,440]];poly(pts,colors[k])}}
 function pine(x,y,h,col='#386b51'){box(x-3,y-h*.48,6,h*.48,1,'#72523d');poly([[x,y-h],[x-h*.27,y-h*.42],[x-h*.15,y-h*.38],[x-h*.37,y-h*.15],[x+h*.37,y-h*.15],[x+h*.14,y-h*.38],[x+h*.27,y-h*.42]],col)}
 function oak(x,y,h,fruit=false){box(x-5,y-h*.66,10,h*.66,2,'#77523d');line([[x,y-h*.45],[x-16,y-h*.75]],'#84634a',3);for(let i=0;i<5;i++){let a=i*TAU/5,xx=x+Math.cos(a)*h*.20,yy=y-h*.75+Math.sin(a)*h*.18;ell(xx,yy,h*.24,h*.19,i%2?'#588c54':'#679e5d');if(fruit)ell(xx+3,yy+6,3.5,3.5,i%2?'#df7251':'#f6ad58')}}
 function mountains(){poly([[0,242],[50,128],[83,168],[136,73],[184,178],[232,103],[269,166],[310,62],[340,126],[340,440],[0,440]],'#688aa0');for(let [x,y] of [[136,73],[232,103],[310,62]])poly([[x-23,y+47],[x,y],[x+24,y+49],[x+9,y+38],[x,y+23],[x-9,y+39]],'#edf0e8c4')}
 function cloud(x,y,s=1){ell(x,y,25*s,8*s,'#fff4dc90');ell(x-10*s,y-6*s,13*s,10*s,'#fff5e2b8');ell(x+8*s,y-7*s,17*s,12*s,'#fff4dfc4')}
 function flower(x,y,s=1,col='#ffd8a7'){for(let j=0;j<5;j++){let a=j*TAU/5;ell(x+4*s*Math.cos(a),y+4*s*Math.sin(a),3.2*s,2.7*s,col)}ell(x,y,2*s,2*s,'#d89656')}
 function water(x,y,w,h,t=0,deep='#1b596e'){c.save();c.beginPath();c.roundRect(x,y,w,h,6);c.clip();c.fillStyle=grad(0,y,0,y+h,[[0,'#80cabb'],[.52,'#3d93a1'],[1,deep]]);c.fillRect(x,y,w,h);for(let j=0;j<9;j++){let yy=y+8+j*(h-9)/9;line(Array.from({length:46},(_,i)=>[x+i*w/45,yy+2.2*Math.sin(i*.42+t+j)]),'#e9fff33d',1.4)}for(let j=0;j<18;j++){let xx=x+(j*97+t*13)%w,yy=y+((j*53)%Math.max(1,h-5));line([[xx,yy],[xx+8+j%4*2,yy]],'#c0f4e871',1)}c.restore()}
 function wheel(x,y,r,rot=0,tire='#23313e'){ell(x,y,r,r,tire,'#a28a64',1.5);ell(x,y,r*.72,r*.72,rad(x-r*.3,y-r*.3,1,x,y,r,[[0,'#ebd3a2'],[.55,'#ae7c4b'],[1,'#5a4638']]),'#f5d9b0');for(let i=0;i<6;i++){let a=i*TAU/6+rot;line([[x+Math.cos(a)*r*.18,y+Math.sin(a)*r*.18],[x+Math.cos(a)*r*.62,y+Math.sin(a)*r*.62]],'#6f533b',2)}ell(x,y,r*.16,r*.16,'#efe1ac')}
 function crate(x,y,w,h,color='#be8853'){bevel(x-w/2,y-h/2,w,h,Math.min(7,w*.14),'#e6bc83',color,'#805737');line([[x-w/2+3,y+h/2-3],[x+w/2-3,y-h/2+3]],'#e6bf87',2.2);line([[x-w/2+4,y-h/2+4],[x+w/2-4,y+h/2-4]],'#6e4d35',1.2)}
 function rope(x1,y1,x2,y2){line([[x1,y1],[x2,y2]],'#72583b',4.7);line([[x1-.7,y1],[x2-.7,y2]],'#d3b584',2);line([[x1,y1],[x2,y2]],'#f7e6bc',.7,[4,3])}
 function badge(s,x,y,w=180,col='#fff0cb'){box(x-w/2,y-12,w,24,7,'#152c3db4','#e1dcaf46');text(s,x,y,11,col)}
 return {c,grad,rad,line,poly,ell,box,text,bg,shadow,sphere,bevel,hills,pine,oak,mountains,cloud,flower,water,wheel,crate,rope,badge,limit}
}
