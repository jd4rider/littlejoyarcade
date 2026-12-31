// Original, procedural miniature worlds. Simulation coordinates are untouched:
// every target and moving object remains anchored to the model's normalized path.
const W=360,H=230,PI=Math.PI,TAU=PI*2,cl=(x,a,b)=>Math.max(a,Math.min(b,x))
export const sceneNames={ramp:'Woodland Run',bounce:'Candy Pavilion',jet:'Moon Garden',spring:'Marshmallow Lab',pendulum:'Copper Observatory',mirror:'Sun Pavilion',magnet:'Velvet Workshop',lever:'Plum Orchard',pulley:'Rainbow Depot',float:'Lotus Pond',brake:'Gingerbread Speedway',glide:'Wildflower Meadow',pinball:'Toffee Arcade',cable:'Amber Alpine Valley',drip:'Bluebell Waterworks',counter:'Maple Timber Mill',spiral:'Mint Marble Garden',balloon:'Apricot Highland',sifter:'Cocoa Kitchen',switch:'Starlit Railway'}
function painter(c){
 const grad=(x,y,x2,y2,stops)=>{let g=c.createLinearGradient(x,y,x2,y2);for(let [p,col] of stops)g.addColorStop(p,col);return g}
 const shine=(x,y,r,light,base,dark)=>{let g=c.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);g.addColorStop(0,light);g.addColorStop(.38,base);g.addColorStop(1,dark);return g}
 const poly=(pts,fill,stroke,w=1.5)=>{c.beginPath();for(let i=0;i<pts.length;i++)i?c.lineTo(...pts[i]):c.moveTo(...pts[i]);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.stroke()}}
 const line=(pts,stroke,w=1,dash=[])=>{if(!pts.length)return;c.save();c.beginPath();for(let i=0;i<pts.length;i++)i?c.lineTo(...pts[i]):c.moveTo(...pts[i]);c.strokeStyle=stroke;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.setLineDash(dash);c.stroke();c.restore()}
 const box=(x,y,w,h,r,fill,stroke,lw=1.2)=>{c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 const ell=(x,y,rx,ry,fill,stroke,lw=1)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}}
 const dot=(x,y,r,fill,stroke)=>ell(x,y,r,r,fill,stroke)
 const arc=(x,y,r,start,end,stroke,w=1)=>{c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
 const text=(s,x,y,sz=8,col='#f9efe0')=>{c.fillStyle=col;c.font='700 '+sz+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)}
 const bg=(sky,ground)=>{c.fillStyle=grad(0,0,0,H,[[0,sky],[1,ground]]);c.fillRect(0,0,W,H)}
 const path=points=>points.map(([x,y])=>[x*W,y*H])
 const withTransform=(x,y,angle,fn)=>{c.save();c.translate(x,y);c.rotate(angle);fn();c.restore()}
 const sample=(fn,n=50)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 return {c,grad,shine,poly,line,box,ell,dot,arc,text,bg,path,withTransform,sample}
}
function hills(p,colors,heights){for(let i=0;i<colors.length;i++){const h=heights[i];let pts=[[0,H],[0,h],...p.sample(t=>[t*W,h+Math.sin(t*PI*(2+i*.6)+i)*13+Math.sin(t*TAU*2+i)*6],32),[W,H]];p.poly(pts,colors[i])}}
function mountains(p,near=false){const col=near?'#435d53':'#66829a';p.poly([[0,147],[43,77],[81,117],[134,36],[173,98],[217,60],[263,117],[302,44],[360,113],[360,H],[0,H]],col);for(let [x,y] of [[134,36],[302,44],[217,60]])p.poly([[x-23,y+37],[x,y],[x+22,y+35],[x+8,y+29],[x,y+20],[x-11,y+31]],'#edeee3b8')}
function cloud(p,x,y,s=1){p.ell(x,y,21*s,7*s,'#f7f5e0a0');p.ell(x-10*s,y-4*s,12*s,8*s,'#fff7e3b5');p.ell(x+3*s,y-7*s,15*s,11*s,'#fff7e3bd')}
function stars(p,phase=0){for(let i=0;i<32;i++){let x=(i*67+17)%350+5,y=(i*37+13)%110+5,r=.5+(i%4===0?.7:0);p.dot(x,y,r,i%5===0?'#fff3bb':'#e0f3ff87');if(i%9===0){let q=phase?2+.6*Math.sin(phase+i):2;p.line([[x-q,y],[x+q,y]],'#ffefb95a');p.line([[x,y-q],[x,y+q]],'#ffefb95a')}}}
function tree(p,x,y,h,col='#35694f'){p.box(x-3,y-h*.49,5,h*.49,2,'#66503a');p.poly([[x,y-h],[x-h*.3,y-h*.35],[x-h*.15,y-h*.4],[x-h*.38,y-h*.18],[x+h*.38,y-h*.18],[x+h*.15,y-h*.4],[x+h*.3,y-h*.35]],col)}
function flower(p,x,y,col='#f9e5ca',s=1){for(let j=0;j<5;j++){let a=j*TAU/5;p.ell(x+Math.cos(a)*4*s,y+Math.sin(a)*4*s,3*s,2.2*s,col)}p.dot(x,y,1.8*s,'#f9c46c')}
function lily(p,x,y,s=1,bloom=false){p.c.save();p.c.translate(x,y);p.c.scale(s,s);p.ell(0,1,13,4,'#073c4b48');p.ell(0,0,13,6,'#5cba77','#99c77d');p.poly([[0,0],[12,-5],[12,1]],'#2b7d66');p.line([[0,0],[-11,1]],'#95d79a',.8);if(bloom){for(let j=0;j<5;j++){let x=(j-2)*4;p.poly([[0,0],[x-3,-10+Math.abs(j-2)*2],[x,-16+Math.abs(j-2)*3],[x+4,-8]],j%2?'#f7bad6':'#f180b0','#ffeacc',.7)}p.dot(0,-6,2.4,'#ffdf91')}p.c.restore()}
function water(p,y,phase,deep='#1a657c',light='#8ed7c8'){p.c.save();p.c.beginPath();p.c.rect(0,y,W,H-y);p.c.clip();p.c.fillStyle=p.grad(0,y,0,H,[[0,light],[.48,'#469eab'],[1,deep]]);p.c.fillRect(0,y,W,H-y);for(let i=0;i<6;i++){let yy=y+8+i*(H-y-5)/6;let pts=p.sample(t=>[W*t,yy+2.2*Math.sin(t*TAU*3+phase+i*.8)],60);p.line(pts,i%2?'#e3f8d246':'#c0e7e88a',1)}for(let i=0;i<12;i++){let x=(i*73+phase*7)%W,y2=y+12+(i*29)%Math.max(1,H-y-14);p.line([[x,y2],[x+7+(i%4)*3,y2]],'#ddfff36b',1.2)}p.c.restore()}
function woodenBoard(p,x,y,w,h,col='#a97745'){p.box(x,y,w,h,3,col,'#614b36');for(let j=1;j<5;j++)p.line([[x+w*j/5,y+2],[x+w*j/5,y+h-2]],'#e4bc8058');p.line([[x+4,y+2],[x+w-4,y+2]],'#ffe3a69c',1.4)}
function crate(p,x,y,w,h,color='#b9824d'){p.box(x-w/2,y-h/2,w,h,2,color,'#704927');p.line([[x-w/2+2,y+h/2-2],[x+w/2-2,y-h/2+2]],'#f2cf91',2);p.line([[x-w/2+3,y-h/2+3],[x+w/2-3,y-h/2+3]],'#fde3af',1.2)}
function cup(p,x,y,s=1,color='#c7914e'){p.c.save();p.c.translate(x,y);p.c.scale(s,s);p.ell(0,7,16,4,'#101a3257');p.poly([[-16,-3],[-11,8],[11,8],[16,-3]],color,'#ffdb99');p.ell(0,-3,16,5,'#634a40','#ffe8ac',1.8);p.ell(0,-3,12,2.8,'#f9d97d72');p.c.restore()}
function whirl(p,x,y,r,phase,col='#e9fff19e'){for(let i=0;i<3;i++)p.arc(x,y,r+i*3,phase+i*.3,phase+PI*.9+i*.3,col,.9)}
function glassOrb(p,x,y,r,base,light,dark){p.dot(x,y,r,p.shine(x,y,r,light,base,dark),'#f5eadb9e');p.ell(x-r*.31,y-r*.4,r*.26,r*.14,'#fff8e5b5')}
function targetsAsCups(p,level,col){for(let [x,y] of level.targets)cup(p,x*W,cl(y*H+8,9,222),.85,col)}
function rail(p,pts,color='#bc946c'){p.line(pts,'#202e365e',10);p.line(pts,color,7);p.line(pts,'#eadbc3',2);for(let i=2;i<pts.length-2;i+=5){const [x,y]=pts[i],dx=pts[i+1][0]-pts[i-1][0],dy=pts[i+1][1]-pts[i-1][1],len=Math.hypot(dx,dy)||1;p.line([[x-dy/len*6,y+dx/len*6],[x+dy/len*6,y-dx/len*6]],'#816a4b',2)}}
function sceneLabel(p,name,sub='',dark=false){p.box(7,6,Math.min(140,name.length*5.3+14),16,6,dark?'#102e3dbb':'#102332bc');p.text(name,7+Math.min(140,name.length*5.3+14)/2,14,8,'#fff2d4');if(sub)p.text(sub,302,14,7,'#fff0cb')}

export function drawWorld(c,g,result,a,b,level,frame,time,decor=true){
 const p=painter(c),phase=decor?time:0,path=p.path(result.paths[0]),target=level.targets[0],tx=target[0]*W,ty=target[1]*H
 switch(g.draw){
 case 'ramp':{
  p.bg('#8ab09b','#304c3a');p.dot(287,34,22,'#f6de9fa1');hills(p,['#5c8970','#3f7257','#294e40'],[111,143,184]);for(let i=0;i<9;i++)tree(p,12+i*45,190+(i%3)*9,57+(i*23)%65,i%2?'#285840':'#39745a')
  const ramp=path.map(([x,y])=>[x,y+10]);for(let i=5;i<ramp.length;i+=13){let [x,y]=ramp[i];p.line([[x,y],[x,205]],'#79543c',5);p.line([[x,y+6],[x+8,203]],'#b08459',2)}
  p.line(ramp,'#573b2b',14);p.line(ramp,'#cb9d64',9);p.line(ramp,'#f2d8a2',2);for(let i=0;i<path.length;i+=9){let [x,y]=ramp[i];p.line([[x-4,y-3],[x+4,y+3]],'#855e39',1.1)}
  p.ell(tx,ty+8,18,7,'#785336','#d6ad6e',2);for(let j=0;j<9;j++)p.line([[tx-15+j*3,ty+4],[tx-12+j*3,ty+10]],'#c69851',1.3)
  break}
 case 'bounce':{
  p.bg('#e7b7d5','#9b6fa4');for(let i=0;i<7;i++){p.box(i*55-11,37,44,115,20,i%2?'#ffd2df6d':'#fde9c86d');p.dot(i*55+10,44,7,i%2?'#ef82a4':'#f7d391')}
  p.box(8,163,344,45,16,'#725783','#f9d2dd',2);p.box(11,166,338,17,9,p.grad(0,166,0,183,[[0,'#ffd7ec'],[1,'#e885b5']]),'#fff1e5');for(let i=0;i<11;i++)p.line([[16+i*31,170],[26+i*31,178]],'#fff1ef',3);for(let i=0;i<8;i++)p.ell(34+i*44,198,8,3,'#ffbcdb')
  targetsAsCups(p,level,'#d2a465');break}
 case 'jet':{
  p.bg('#112745','#3c6080');stars(p,phase);p.dot(294,40,25,'#fff1c3');p.dot(302,35,24,'#263d5c');hills(p,['#344e64','#244a50'],[115,154]);p.ell(168,203,178,30,'#153d5b','#91d4d9',1.5);water(p,187,phase,'#1b415f','#539bad');p.box(13,190,65,15,6,'#678fa1','#bfe6da');p.box(27,170,22,28,5,'#507683','#c9ede3');const theta=(.18+a*.35)*PI;p.withTransform(43,198,-theta,()=>{p.box(-1,-5,18,10,3,'#73b9bd','#d3f6e5');p.box(12,-7,5,14,2,'#b2e2d6','#fff2ca')});for(let [x,y] of [[107,201],[240,212],[310,196]])lily(p,x,y,1,true);targetsAsCups(p,level,'#7cb4be');break}
 case 'spring':{
  p.bg('#e2b7bd','#9f6e9b');for(let i=0;i<6;i++){p.box(i*64+8,35,43,41,8,'#f9d4d14c','#fff1de62');p.dot(i*64+30,55,8,'#fbd9bda8')}
  p.box(9,165,342,36,12,'#c38c99','#ffe4d6');for(let i=0;i<9;i++)p.box(14+i*39,174,23,7,2,'#eab4b8');p.box(13,63,13,101,4,'#a17b84','#ffe3d4')
  const [px,py]=path[frame];const start=24,end=Math.max(30,px-14),coil=[];for(let i=0;i<=24;i++){let t=i/24;coil.push([start+(end-start)*t,108+(py-14-108)*t+Math.sin(i*PI/2)*7*(1-t*.5)])}p.line(coil,'#825c6e',5);p.line(coil,'#ffd7c3',2.5);cup(p,tx,cl(ty+10,10,222),1.0,'#df9fb9');break}
 case 'pendulum':{
  p.bg('#1b3049','#34495d');stars(p,phase);for(let r of [49,79,110])p.arc(180,31,r,.07,PI-.07,'#e3bf8d25',1);for(let i=0;i<13;i++){let t=.18+i*(PI-.36)/12,x=180+145*Math.cos(t),y=31+145*Math.sin(t);p.line([[x,y],[x-5*Math.cos(t),y-5*Math.sin(t)]],'#d7b6838c',1)}
  p.box(100,12,160,12,5,p.grad(0,10,0,24,[[0,'#f0cd8b'],[1,'#936338']]),'#ffebbd');p.dot(180,30,8,'#bd8751','#ffe5ad');p.ell(180,213,113,8,'#101f2f','#937b54');p.dot(tx,ty,10,'#916f48','#f8dab2');break}
 case 'mirror':{
  p.bg('#a9d6df','#438e82');p.dot(35,29,21,'#ffe6a7');for(let i=0;i<8;i++){let ang=i*TAU/8;p.line([[35+24*Math.cos(ang),29+24*Math.sin(ang)],[35+31*Math.cos(ang),29+31*Math.sin(ang)]],'#fff3be',2)}
  hills(p,['#91b9a0','#5b9b81'],[101,138]);water(p,145,phase,'#377d75','#91cdbf');for(let i=0;i<5;i++)lily(p,29+i*79,188+(i%2)*20,.9,true)
  const mx=(.18+.64*a)*W,my=.51*H;p.box(mx-5,my+1,11,34,3,'#a0b9b4','#e9ebd5');p.ell(mx,my+35,15,4,'#274d4b','#d7e4ba');p.withTransform(mx,my,(.5-b)*.75,()=>{p.box(-34,-6,68,12,4,'#745f46','#f8dba7');p.box(-30,-3,60,6,3,p.grad(-30,-3,30,3,[[0,'#c7e6eb'],[.45,'#fff5d4'],[1,'#7cb3c7']]),'#d9fffa');p.line([[-23,-2],[3,2]],'#fff',1.5)});lily(p,tx,ty+5,1,true);break}
 case 'magnet':{
  p.bg('#3b526b','#233b54');for(let x=0;x<W;x+=24)p.line([[x,33],[x,217]],'#aac8dc1d');for(let y=33;y<H;y+=24)p.line([[0,y],[W,y]],'#aac8dc1d');p.box(7,188,346,30,10,'#1c3245','#b7d1df');for(let i=0;i<13;i++)p.dot(15+i*26,205,2,'#53728c')
  const mx=(.16+a*.68)*W;for(let r of [41,59,77]){p.c.beginPath();p.c.ellipse(mx,181,r,Math.max(10,r*.56),0,PI,TAU);p.c.strokeStyle='#faafbd9c';p.c.lineWidth=1;p.c.setLineDash([3,4]);p.c.stroke();p.c.setLineDash([])}
  p.c.save();p.c.translate(mx,175);p.arc(0,-3,19,0,PI,'#b84b5d',12);p.box(-25,-18,12,20,2,'#d45a68','#ffb2ae');p.box(13,-18,12,20,2,'#497bae','#b6dfff');p.box(-25,-18,12,6,1,'#f1dbd4');p.box(13,-18,12,6,1,'#f1dbd4');p.text('N',-19,-9,6);p.text('S',19,-9,6);p.c.restore();for(let [x,y] of level.targets)p.ell(x*W,y*H+8,14,4,'#a3cbd05e','#e9efcf');break}
 case 'lever':{
  p.bg('#b0c6a0','#6e7b61');hills(p,['#a9b99a','#7d9c75','#5c8669'],[109,145,181]);for(let i=0;i<5;i++){let x=22+i*80;p.box(x-3,125,7,71,3,'#76513d');for(let j=0;j<5;j++){let xx=x+Math.sin(j*1.7)*17,yy=119-Math.cos(j*1.4)*16;p.dot(xx,yy,18,'#6f9a75');p.dot(xx+5,yy+6,4,'#ba7fb6')}}
  p.poly([[180,125],[160,181],[200,181]],'#b79065','#e5ce99',2);p.dot(180,125,6,'#f8e1b1','#9a7148');for(let [x,y] of level.targets)p.ell(x*W,y*H+9,12,4,'#f9e5bc44','#d9c28c');break}
 case 'pulley':case 'counter':{
  const maple=g.draw==='counter';p.bg(maple?'#705d57':'#577f94',maple?'#302b31':'#253f58');for(let i=0;i<6;i++)p.line([[i*65,28],[i*65,219]],maple?'#be966345':'#b0d0dd32',3);p.box(10,18,340,13,4,maple?'#a77a4d':'#a4bbc4','#ebd4a8');p.box(22,29,11,183,3,maple?'#854f35':'#658293');p.box(327,29,11,183,3,maple?'#854f35':'#658293');p.box(15,205,330,17,3,maple?'#9c6b3f':'#658093','#d5c5ab')
  for(let x of [99,261]){p.box(x-37,43,74,154,5,maple?'#3b35333d':'#152b3f44',maple?'#b78c5a88':'#99c7d38d');for(let j=0;j<4;j++)p.line([[x-31,67+j*34],[x+31,67+j*34]],'#f3ddb92a',1)}
  p.line([[result.paths[0][0][0]*W,30],[180,30],[result.paths[1][0][0]*W,30]],'#ebd7b5',3.5);p.dot(180,30,17,p.shine(180,30,17,'#ffedbb','#ba8658','#624d40'),'#ffddb0');for(let i=0;i<4;i++){let t=i*PI/2+frame*.12;p.line([[180+5*Math.cos(t),30+5*Math.sin(t)],[180+14*Math.cos(t),30+14*Math.sin(t)]],'#785b42',2.5)}p.dot(180,30,5,'#dfbc82','#fff1c2');for(let [x,y] of level.targets)p.box(x*W-23,cl(y*H+17,35,199),46,6,2,'#d5a86a','#fbe9bd');break}
 case 'float':{
  p.bg('#a5cfc6','#406d75');hills(p,['#769d81','#54826d'],[37,52]);water(p,47,phase,'#225c74','#78baa9');p.ell(-5,202,74,46,'#719c6a');p.ell(-12,207,61,34,'#a8ba7c');for(let i=0;i<7;i++){let x=5+i*7,y=210-(i%3)*5;p.line([[x,y],[x-4,y-22]],'#4f8057',2);p.ell(x-4,y-23,2,7,'#b99056')}
  for(let [x,y,s,bloom] of [[55,89,.7,true],[132,52,.7,false],[167,177,1.1,true],[45,174,.9,true],[242,208,.7,false],[286,62,.65,false]])lily(p,x,y+(decor?Math.sin(phase+x)*1.5:0),s,bloom)
  // Dock is fixed in the pond while the ferry settles beside it; reflected timbers
  // extend into the water and the actual goal height stays visible at the end.
  p.box(311,49,43,151,4,'#173f4d44');for(let y=57;y<200;y+=30){p.box(311,y,7,19,3,'#74523b');p.box(344,y,7,19,3,'#74523b');p.line([[315,y+20],[315,y+31]],'#d3b48863',2)}
  woodenBoard(p,315,46,43,156,'#a8784e');for(let y=54;y<201;y+=16)p.line([[317,y],[356,y]],'#614c37',1.6);for(let y of [53,111,195]){p.box(309,y-5,8,10,2,'#e0c28b','#84633e');p.dot(312,y-3,1.4,'#795c3e')}
  p.text('DOCK',337,62,7,'#fff2ca');p.line([[tx-27,ty],[304,ty]],'#ffedb98f',1,[4,4]);break}
 case 'brake':{
  p.bg('#b8d0ca','#698a95');hills(p,['#a0bbac','#769e97'],[100,136]);for(let i=0;i<5;i++){let x=17+83*i;p.box(x,98,42,47,5,'#bd8564','#f2d6b0');p.poly([[x-4,99],[x+21,77],[x+46,99]],'#af7061','#e5b68b');p.box(x+12,113,18,30,3,'#f6d3aa')}
  p.box(4,153,352,52,10,'#3c4d59','#bfc8bd');p.line([[5,176],[355,176]],'#f8e4a9',2,[9,10]);p.box(tx-17,151,34,20,3,'#d9b87536','#ffe6b1');p.line([[tx-17,152],[tx-17,173]],'#f8edb5',2);break}
 case 'glide':{
  p.bg('#acd4e4','#6aa9a3');p.dot(297,38,23,'#ffedb7');for(let i=0;i<3;i++)cloud(p,((56+i*129+phase*6)%405)-20,47+i*20,.8+i*.15);hills(p,['#93bda3','#79ac86','#4d916c'],[128,153,190]);for(let i=0;i<13;i++){let x=12+i*27,y=204+(i%3)*5;p.line([[x,y+5],[x,y]],'#b2db83',1.4);flower(p,x,y,i%2?'#f9c4d7':'#fff0c9',.7)}p.ell(tx,ty+7,19,6,'#f5d77d78','#ffeab6');break}
 case 'pinball':{
  p.bg('#261c3f','#44375b');p.box(14,10,332,211,24,p.grad(0,10,0,220,[[0,'#a5627f'],[1,'#533a71']]),'#ffb6cb',2);p.box(28,20,304,186,12,p.grad(28,20,332,206,[[0,'#4a315c'],[.45,'#805284'],[1,'#45345e']]),'#e6b86e',3);for(let j=0;j<4;j++)p.line([[32,54+j*36],[327,54+j*36]],'#ffda9b24',1)
  p.line([[29,20],[331,20],[331,207],[29,207],[29,20]],'#fe9ca4',3);for(let i=0;i<9;i++){p.dot(36+i*36,15,3,'#ffdf90');p.dot(36+i*36,213,3,'#ffba97')}p.ell(tx,ty,10,7,'#231d38','#f4d38d',2);break}
 case 'cable':{
  p.bg('#93b6c9','#466c63');mountains(p);hills(p,['#6e967e','#426a57'],[149,187]);for(let i=0;i<8;i++)tree(p,9+i*50,216,35+(i*19)%45,'#35594d')
  const e=level.env;p.line(p.sample(t=>{let x=.1+.84*t;return[x*W,(.25+(b*.35+.04)*Math.sin(PI*t)+(.03+.05*e)*x)*H]},80),'#57606b',5);p.line(p.sample(t=>{let x=.1+.84*t;return[x*W,(.25+(b*.35+.04)*Math.sin(PI*t)+(.03+.05*e)*x)*H]},80),'#efdfbc',2)
  for(let x of [24,340]){p.line([[x,65],[x,208]],'#526875',6);p.line([[x-15,207],[x,71],[x+15,207]],'#8ea1a4',2);p.box(x-14,59,28,10,3,'#b3b6a5','#eee4b7')}p.box(tx-20,cl(ty+34,32,211),40,6,3,'#ae8059','#f0d2a0');break}
 case 'drip':{
  p.bg('#d2c4e6','#567998');for(let i=0;i<5;i++){p.ell(20+i*82,40,18,15,'#a899c43a');flower(p,20+i*82,32,'#aaa7e0',1.2)}
  p.line(path,'#456381',24);p.line(path,'#98d6e5',18);p.line(path.map(([x,y])=>[x-4,y-3]),'#f1fcfc9a',3);p.box(35,10,47,27,8,p.grad(35,10,82,37,[[0,'#e9fbff'],[1,'#74a8c8']]),'#c4f2e7');p.box(52,33,17,9,3,'#83c2d7','#edfdf3');targetsAsCups(p,level,'#85adcf');break}
 case 'spiral':{
  p.bg('#264e64','#2f716d');p.ell(180,118,157,102,'#193d50','#b6e3cf',3);p.ell(180,119,146,91,p.grad(32,27,328,210,[[0,'#9ccebc'],[.47,'#427d88'],[1,'#315362']]),'#d6efdb',1.5);const track=p.sample(t=>{let angle=t*8.8*PI,r=.33*(1-(.25+.58*a)*t);return[180+r*W*Math.cos(angle),.51*H+r*H*Math.sin(angle)]},175);p.line(track,'#234b5d',10);p.line(track,'#83cdbb',7);p.line(track,'#dbf3d2',1.5);p.dot(tx,ty,7,'#365e6a','#f6dba1');break}
 case 'balloon':{
  p.bg('#9abbd9','#f4c596');p.dot(290,30,24,'#ffebba');for(let i=0;i<4;i++)cloud(p,((i*92+28+phase*5)%405)-20,40+i*29,.6+i*.13);mountains(p);hills(p,['#91a997','#668c73'],[166,198]);for(let i=0;i<7;i++)tree(p,18+i*58,224,24+(i*13)%28,'#557663')
  woodenBoard(p,tx-24,cl(ty+12,12,215),48,7,'#b68a62');p.line([[tx-18,cl(ty+19,19,222)],[tx-18,226]],'#755c48',2);p.line([[tx+18,cl(ty+19,19,222)],[tx+18,226]],'#755c48',2);break}
 case 'sifter':{
  p.bg('#c6a894','#724d53');for(let j=0;j<3;j++)for(let i=0;i<8;i++)p.box(i*46-4,43+j*34,44,31,4,'#f1d7be4c','#fbe3be7d');p.box(5,191,350,31,8,'#8e6348','#ebcda3');p.line([[10,200],[350,200]],'#e6b79094',2);const yy=85+a*23,ang=(a-.5)*.22+Math.sin(frame*.18)*b*.035;p.withTransform(180,yy,ang,()=>{p.ell(0,0,143,27,'#8e6d58','#f9d9b6',2);p.c.save();p.c.beginPath();p.c.ellipse(0,0,137,20,0,0,TAU);p.c.clip();for(let j=-140;j<=140;j+=9)p.line([[j,-22],[j,22]],'#f3cca688',1.2);for(let j=-14;j<=14;j+=7)p.line([[-142,j],[142,j]],'#f3cca688',1.2);p.c.restore();p.ell(0,3,142,27,null,'#b58c65',4);p.box(131,-5,38,11,4,'#9f6e4c','#dcbc86')});targetsAsCups(p,level,'#cfa67a');break}
 case 'switch':{
  p.bg('#203859','#425c75');stars(p,phase);p.dot(304,42,17,'#f9e3b5');hills(p,['#425c64','#294d50'],[125,178]);for(let i=0;i<8;i++)tree(p,14+i*48,219,30+(i*11)%24,'#284844')
  for(let turn of [0,.25,.5,.75,1]){const tr=p.sample(t=>[(.09+.8*t)*W,(.52+(turn-.5)*.82*cl((t-.34)/.66,0,1))*H],64);rail(p,tr,'#667a80')}
  // Selected rail only: the active model branch, without exposing the stop distance.
  const selected=p.sample(t=>[(.09+.8*t)*W,(.52+(a-.5)*.82*cl((t-.34)/.66,0,1))*H],64);rail(p,selected,'#d7b988');p.box(tx-14,ty-20,27,9,3,'#cba678','#ffe7b4');p.text('STOP',tx,ty-15,6,'#443e36');break}
 }
 sceneLabel(p,sceneNames[g.draw])
}

function acorn(p,x,y,angle){p.withTransform(x,y,angle,()=>{p.ell(0,1,10,13,p.shine(0,1,14,'#fbe4bb','#c68a46','#674327'),'#f4d3a3',1);p.ell(0,-6,12,7,'#7c552e','#ceaa76');for(let i=0;i<6;i++)p.line([[-9+i*3,-9],[-7+i*3,-4]],'#bd8d50',.8);p.line([[1,-12],[4,-16]],'#916238',2);p.ell(-3,1,2,5,'#ffe1a987')})}
function jewel(p,x,y,phase){p.withTransform(x,y,phase*.55,()=>{const pts=[[-12,-4],[-7,-13],[7,-13],[12,-4],[9,7],[0,13],[-9,7]];p.poly(pts,p.grad(-10,-12,10,13,[[0,'#fff1e7'],[.33,'#ff8ac0'],[1,'#a55494']]),'#ffe6e9');p.poly([[-7,-13],[0,-7],[-12,-4]],'#ffeef6');p.poly([[0,-7],[7,-13],[12,-4],[5,1]],'#f9bad9');p.poly([[0,-7],[5,1],[0,13],[-5,0]],'#cf6ba2');p.poly([[-12,-4],[-5,0],[0,13],[-9,7]],'#8f467e');p.line([[-7,-13],[0,-7],[7,-13]],'#fffcf8',1)})}
function waterDrop(p,x,y,angle=.0,s=1){p.withTransform(x,y,angle,()=>{p.c.scale(s,s);p.c.beginPath();p.c.moveTo(0,-11);p.c.bezierCurveTo(2,-5,8,0,8,5);p.c.bezierCurveTo(8,15,-8,15,-8,5);p.c.bezierCurveTo(-8,0,-2,-5,0,-11);p.c.fillStyle=p.shine(0,3,12,'#e6ffff','#6acbdc','#2679b2');p.c.fill();p.c.strokeStyle='#e3faffbf';p.c.lineWidth=1.2;p.c.stroke();p.ell(-3,3,1.7,3,'#ffffffc4')})}
function cart(p,x,y,angle,spin,color='#d88b55',train=false){p.withTransform(x,y,angle,()=>{
 p.ell(0,10,20,4,'#17293563');p.box(-19,-7,36,13,4,color,'#ffe1a0');p.box(-14,-12,15,8,2,train?'#7898ab':'#e8bb7f','#f8dfb0');if(train){p.box(2,-12,15,11,4,'#c9ab6c','#f5e3b1');p.box(10,-21,5,12,1,'#425363','#c9b785');p.dot(18,-4,3,'#fff1a3')}else{p.box(-10,-10,10,5,2,'#d9ecdd','#f4e3b3');p.dot(17,-1,2,'#fff5d4')}
 for(let wx of [-12,11]){p.dot(wx,6,6,'#263b49','#e6d7b3');p.arc(wx,6,3,spin,spin+PI,'#f3c780',1.8);p.dot(wx,6,1.2,'#b9cbd0')}
})}
function plum(p,x,y,s=1,col='#a16cb6'){p.c.save();p.c.translate(x,y);p.c.scale(s,s);p.ell(0,2,11,12,p.shine(0,2,13,'#eec7eb',col,'#513463'),'#f3c8df9c');p.line([[0,-9],[3,-16]],'#72593e',2);p.poly([[3,-14],[13,-16],[9,-9],[3,-11]],'#7dba79','#a9d89e');p.ell(-3,-1,2.6,4.8,'#ffe0f28c');p.c.restore()}
function ferry(p,x,y,a,b,angle,phase,decor){
 // Exact path anchor is the boat's center, not the decorative mast or wake.
 const width=30+8*b
 if(decor){for(let i=0;i<3;i++){let r=(phase*13+i*10)%30;let alpha=(1-r/30)*.45;p.ell(x-width/2-r,y+7+r*.14,8+r,2+r*.1,null,'rgba(210,248,237,'+alpha.toFixed(2)+')',1.1)}}
 p.ell(x,y+12,width+2,6,'#123e4a44')
 p.withTransform(x,y,angle,()=>{
  // Twin adjustable sealed floats are distinguishable below the wooden hull.
  for(let sign of [-1,1]){let rx=8+b*8;p.box(sign*(14+b*3)-rx,8,rx*2,5+b*5,4,'#e6c77d','#775e43');p.line([[sign*(14+b*3)-rx+3,9],[sign*(14+b*3)+rx-3,9]],'#fff0af',1)}
  p.c.beginPath();p.c.moveTo(-width,-4);p.c.quadraticCurveTo(-width+5,11,-width+13,13);p.c.lineTo(width-13,13);p.c.quadraticCurveTo(width+2,8,width+5,-4);p.c.closePath();p.c.fillStyle=p.grad(0,-5,0,13,[[0,'#d9995b'],[.48,'#a96b3d'],[1,'#63452f']]);p.c.fill();p.c.strokeStyle='#513c2c';p.c.lineWidth=1.7;p.c.stroke()
  p.ell(0,-4,width,5,'#f5c58a','#ffe5b4',1.6);p.ell(0,-4,width-4,3,'#815b3f');p.line([[-width+8,4],[width-7,4]],'#f3c789',1.4);p.line([[-width+13,9],[width-13,9]],'#cd9761',1)
  p.box(-17,-7,34,7,2,'#d9b280','#8f603c');for(let i=0;i<1+Math.round(a*4);i++){let cx=-12+(i%3)*11,cy=-9-Math.floor(i/3)*9;crate(p,cx,cy,10,9,i%2?'#c68f51':'#e8c084')}
  // A lotus blossom on the bow and an identifiable ferry pennant.
  p.line([[-width+9,-5],[-width+9,-24]],'#f4e0b6',1.7);p.poly([[-width+9,-24],[-width+26,-19],[-width+9,-15]],'#f6a8c6','#ffe3de',.8);p.dot(width-8,-5,3,'#a9e49b');flower(p,width-8,-8,'#f8abc8',.8)
 })
}
function paperPlane(p,x,y,angle){p.withTransform(x,y,angle,()=>{p.poly([[-21,-11],[24,0],[-18,13],[-7,1]],'#f3f6e5','#c8dfca',1);p.poly([[-21,-11],[24,0],[-5,0]],'#fffced');p.poly([[-5,0],[24,0],[-18,13]],'#a9c4bd');p.poly([[-5,0],[-4,5],[-18,13]],'#dbe5d6');p.line([[-5,0],[24,0]],'#91b0ad',.8)})}
function balloon(p,x,y,phase,a){p.withTransform(x,y,Math.sin(phase)*.018,()=>{
 p.ell(0,5,13,3,'#46535d52')
 // Keep the basket anchored even at high lift, fitting the envelope into
 // the remaining sky instead of clipping it off-screen.
 const lift=Math.min(1+a*.16,Math.max(.075,(y-18)/47)),envelopeY=-(14+20*lift);p.c.save();p.c.translate(0,envelopeY);p.c.scale(lift,lift);p.c.beginPath();p.c.moveTo(-9,16);p.c.bezierCurveTo(-30,0,-24,-25,0,-27);p.c.bezierCurveTo(24,-25,30,0,9,16);p.c.quadraticCurveTo(0,20,-9,16);p.c.fillStyle=p.grad(-23,-24,23,22,[[0,'#f5c17b'],[.48,'#ed9b7d'],[.8,'#c85e75'],[1,'#8b4863']]);p.c.fill();p.c.strokeStyle='#ffe2b6';p.c.lineWidth=1.3;p.c.stroke();p.c.beginPath();p.c.moveTo(0,-26);p.c.bezierCurveTo(-16,-12,-12,10,0,18);p.c.bezierCurveTo(13,9,16,-12,0,-26);p.c.fillStyle='#fbe0a0';p.c.fill();p.c.strokeStyle='#d99573';p.c.stroke();p.line([[0,-26],[0,18]],'#fff4cf',.7);p.c.restore()
 p.line([[-9*lift,envelopeY+16*lift],[-8,-5]],'#f5e0bd',1.6);p.line([[9*lift,envelopeY+16*lift],[8,-5]],'#f5e0bd',1.6);p.box(-11,-6,22,12,3,'#bd8b55','#f6dcae');for(let i=0;i<5;i++)p.line([[-8+i*4,-4],[-8+i*4,4]],'#e8bb77',1);p.line([[-10,-2],[10,-2]],'#785534',1);p.dot(0,-10,2,'#ffd174')
})}

export function drawMover(c,g,result,a,b,frame,i,time,decor=true){
 const p=painter(c),path=result.paths[i],pt=path[frame],x=pt[0]*W,y=pt[1]*H
 const before=path[Math.max(0,frame-1)],after=path[Math.min(path.length-1,frame+1)],dx=(after[0]-before[0])*W,dy=(after[1]-before[1])*H
 const angle=Math.atan2(dy,dx||.001),phase=decor?time:0,spin=frame*.3
 switch(g.draw){
 case 'ramp':acorn(p,x,y,frame*.19);break
 case 'bounce':jewel(p,x,y,spin);break
 case 'jet':case 'drip':{
  if(g.draw==='jet'&&frame>0){const start=Math.max(0,frame-27),trail=p.path(path.slice(start,frame+1));p.line(trail,'#c4f7f77a',5);p.line(trail,'#9ce8eb',2);for(let j=start;j<frame;j+=5){let [xx,yy]=path[j];p.dot(xx*W,yy*H,2.8,'#d8ffffde')}}
  waterDrop(p,x,y,angle+PI/2,.77);break}
 case 'spring':p.withTransform(x,y,Math.sin(frame*.12)*.12,()=>{p.box(-12,-13,24,26,7,p.grad(-12,-13,12,13,[[0,'#fff7e5'],[.5,'#f8d3bf'],[1,'#cc9fab']]),'#fff4e2');p.ell(-4,-3,1.5,2,'#7c5262');p.ell(4,-3,1.5,2,'#7c5262');p.arc(0,0,4,.3,PI-.3,'#865868',1.2);p.ell(-7,1,2.5,1.3,'#f4a1aa');p.ell(7,1,2.5,1.3,'#f4a1aa')});break
 case 'pendulum':p.line([[180,30],[x,y]],'#f2d2a1',2);glassOrb(p,x,y,13,'#cd8a4c','#ffdb9c','#694638');p.arc(x,y,8,spin,spin+PI*1.45,'#f6c988',1.2);p.dot(x,y,3,'#d9b275');break
 case 'mirror':{let trace=p.path(path.slice(0,frame+1));p.line(trace,'#fff3ab55',8);p.line(trace,'#fff2b3',3);p.dot(x,y,4,'#fffad4');if(decor&&frame>0)whirl(p,x,y,5,phase,'#fff0b28f');break}
 case 'magnet':glassOrb(p,x,y,10,i?'#9aaec6':'#c3cbd0','#fff7e7','#46576b');p.arc(x,y,7,spin,spin+PI,'#e8f0f1',1);break
 case 'lever':{if(i===0){const other=result.paths[1][frame];p.line([[x,y+11],[other[0]*W,other[1]*H+11]],'#684f3d',11);p.line([[x,y+8],[other[0]*W,other[1]*H+8]],'#e1bc85',7)}plum(p,x,y,.85+(i?b:a)*.4,i?'#a46eac':'#925eaa');break}
 case 'pulley':case 'counter':p.line([[x,30],[x,y-12]],'#f5ddb4',2);if(g.draw==='counter'&&i===1){p.box(x-13,y-14,26,28,4,p.grad(x-13,y-14,x+13,y+14,[[0,'#ccd4c9'],[1,'#637283']]),'#e9dac0');p.text('WT',x,y,8,'#334554');p.dot(x,y-9,2,'#f9e1b5')}else{crate(p,x,y,23+7*(i?b:a),21+5*(i?b:a),i?'#ccaf70':'#c8905a');if(g.draw==='pulley')p.box(x-7,y-3,14,6,1,'#f9dfaa')}break
 case 'float':ferry(p,x,y,a,b,cl(angle*.15+(decor?Math.sin(phase*2)*.022:0),-.12,.12),phase,decor);break
 case 'brake':cart(p,x,y,0,spin,'#be8853');break
 case 'glide':paperPlane(p,x,y,cl(angle,-.6,.65));if(decor&&frame>1){for(let j=0;j<3;j++)p.line([[x-25-j*8,y+5+j*2],[x-30-j*8,y+5+j*2]],'#e7f4df99',1)}break
 case 'pinball':glassOrb(p,x,y,11,'#de8a50','#ffe4a2','#8f503b');p.arc(x,y,7,spin,spin+PI*1.5,'#f3c58d',2);break
 case 'cable':p.line([[x,y],[x,y+14]],'#e9debc',2.5);p.dot(x,y,4,'#576575','#e4d9b1');p.withTransform(x,y+19,cl(angle*.12,-.12,.12),()=>{p.box(-17,-7,34,25,6,'#d6985f','#ffebc6');p.box(-13,-3,12,11,2,'#527e92','#d9efe8');p.box(2,-3,11,11,2,'#527e92','#d9efe8');p.line([[-15,14],[15,14]],'#795c44',2)});break
 case 'spiral':glassOrb(p,x,y,11,'#72cbb0','#eaffdf','#326477');p.arc(x,y,7,spin,spin+PI*1.8,'#e5f7d0',2);break
 case 'balloon':balloon(p,x,y,phase,a);break
 case 'sifter':glassOrb(p,x,y,10,i?'#c19058':'#8e513b',i?'#ffe0a8':'#e0af76','#51362f');p.arc(x,y,7,spin,spin+PI*1.1,'#d8ab74',1.3);break
 case 'switch':cart(p,x,y,angle,spin,'#dcac66',true);if(decor&&frame>1){for(let j=0;j<3;j++)p.ell(x-11-j*5,y-29-j*4-Math.sin(phase+j)*2,3+j*2,2+j,'#e8e9d979')}break
 }
}
