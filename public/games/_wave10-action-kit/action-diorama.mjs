// Original miniature scenes for thirteen non-direct skill games. Every object
// is drawn from the existing live simulation; controls, saves and rules are
// untouched. Ground contact shadows, beveled geometry and layered perspective
// produce a lightweight 2.5D display without a new graphics dependency.
const PI=Math.PI,TAU=PI*2,W=480,H=260,clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const path=(c,f,fill,stroke,w=1)=>{c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}};
const poly=(c,p,fill,stroke,w=1)=>path(c,q=>{q.moveTo(...p[0]);for(let v of p.slice(1))q.lineTo(...v);q.closePath()},fill,stroke,w);
const line=(c,x,y,X,Y,col,w=1)=>path(c,p=>{p.moveTo(x,y);p.lineTo(X,Y)},null,col,w);
const rect=(c,x,y,w,h,r,fill,stroke)=>path(c,q=>q.roundRect(x,y,Math.max(.001,w),Math.max(.001,h),Math.max(0,Math.min(r,w/2,h/2))),fill,stroke,1);
const ell=(c,x,y,r,R,fill,stroke,angle=0)=>path(c,q=>q.ellipse(x,y,Math.max(.001,r),Math.max(.001,R),angle,0,TAU),fill,stroke,1);
const dot=(c,x,y,r,fill,stroke)=>ell(c,x,y,r,r,fill,stroke);
const grad=(c,x,y,X,Y,...cols)=>{let g=c.createLinearGradient(x,y,X,Y);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
const rad=(c,x,y,r,...cols)=>{let g=c.createRadialGradient(x-r*.32,y-r*.38,.1,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g};
const bg=(c,a,b)=>{c.fillStyle=grad(c,0,0,30,H,a,b);c.fillRect(0,0,W,H)};
const txt=(c,s,x,y,size=13,ink='#fff4da',align='center')=>{c.fillStyle=ink;c.font='800 '+size+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)};
const label=(c,s,x,y,w,col='#183447cf',ink='#fff4d5')=>{rect(c,x-w/2,y-10,w,20,7,col,'#fff2b04d');txt(c,s,x,y,11,ink)};
const obj=(c,x,y,a,fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()};
const shadow=(c,x,y,r,R,col='#142b3f48')=>ell(c,x,y,r,R,col);
const cube=(c,x,y,w,h,z,top,front,side)=>{
 // Top, near/front and right faces are projected with consistent depth.
 poly(c,[[x,y],[x+z,y-z*.52],[x+w+z,y-z*.52],[x+w,y]],top,'#263b4260');
 poly(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],front,'#263b4260');
 poly(c,[[x+w,y],[x+w+z,y-z*.52],[x+w+z,y+h-z*.52],[x+w,y+h]],side,'#263b4260');
};
const sphere=(c,x,y,r,a,b,d)=>dot(c,x,y,r,rad(c,x,y,r,a,b,d),'#172a3c68');
function bar(c,x,y,w,h,val,color,track='#19364b'){rect(c,x,y,w,h,4,track,'#f6f2dd44');if(val>0)rect(c,x+2,y+2,Math.max(.1,(w-4)*clamp(val,0,1)),Math.max(.1,h-4),3,color)}
function frame(c){path(c,p=>p.roundRect(1,1,W-2,H-2,11),null,'#f4ead16c',1.2)}
function cloud(c,x,y,k=1){obj(c,x,y,0,()=>{ell(c,-17*k,3*k,20*k,9*k,'#fffc');ell(c,0,-6*k,22*k,15*k,'#fffdf1d9');ell(c,19*k,2*k,17*k,8*k,'#fffc')})}
function tree(c,x,y,k=1){shadow(c,x+9*k,y+1,17*k,6*k);rect(c,x-3*k,y-39*k,7*k,40*k,2,'#895d3d');for(let i=0;i<3;i++)ell(c,x+(i-1)*11*k,y-(43+Math.sin(i*2)*7)*k,19*k,21*k,['#6c9e61','#93bc70','#72aa63'][i],'#638c567a')}
function mountain(c,a,b,h){path(c,p=>{p.moveTo(0,H);p.lineTo(0,h);for(let x=0;x<=W;x+=20)p.lineTo(x,h+Math.sin(x*.018+a)*21+Math.sin(x*.055+a)*8);p.lineTo(W,H);p.closePath()},b)}
function soccerBall(c,x,y,r,angle=0){obj(c,x,y,angle,()=>{sphere(c,0,0,r,'#ffffff','#f4efdc','#9fb4b7');let pent=(px,py,R)=>poly(c,Array.from({length:5},(_,i)=>[px+Math.sin(i*TAU/5)*R,py-Math.cos(i*TAU/5)*R]),'#354c57');pent(0,0,r*.32);pent(-r*.72,-r*.25,r*.22);pent(r*.65,r*.44,r*.20);line(c,-r*.23,-r*.27,-r*.55,-r*.20,'#415761',.8);line(c,.16*r,.25*r,.49*r,.37*r,'#415761',.8)})}
function penalty(c,s,t){
 bg(c,'#87bfd1','#e2dfb6');for(let i=0;i<5;i++)cloud(c,((i*103+31+t*3)%530)-30,20+i%2*13,.7);
 mountain(c,.2,'#a9c596',84);for(let i=0;i<10;i++)tree(c,10+i*52,118,.63);
 // Field perspective and goal frame; lane and keeper's high/low zones are
 // the same coordinates that the original kick model evaluates.
 poly(c,[[78,92],[402,92],[480,260],[0,260]],'#69a872');for(let i=0;i<7;i++)poly(c,[[78+i*46,92],[101+i*46,92],[i*77+39,260],[i*77,260]],'#b4d19a29');
 for(let [y,x1,x2] of [[102,69,411],[231,21,459]])line(c,x1,y,x2,y,'#e2f3c9',2.2);
 let k=Math.floor(s.age*1.7+s.offset)%4,[lane,hi]=[[0,0],[1,0],[2,1],[1,1]][k],xs=[130,240,350],goalY=42;
 rect(c,89,goalY,302,100,3,'#c7eced30','#edf6e8');for(let x=94;x<=388;x+=18)line(c,x,goalY,x,142,'#e6f4e491',1);for(let y=50;y<142;y+=15)line(c,89,y,391,y,'#e6f4e491',1);
 poly(c,[[89,42],[96,36],[398,36],[391,42]],'#f8f2d8');line(c,89,42,89,142,'#fff8e7',6);line(c,391,42,391,142,'#fff8e7',6);line(c,89,42,391,42,'#fff8e7',6);
 for(let x of [185,295])line(c,x,42,x,141,'#e7f2dc85',1.3);
 let tx=xs[s.lane],ty=s.high?64:115;ell(c,tx,ty,18,12,'#ffe8af36','#ffe9a6');dot(c,tx,ty,3,'#ffefc1');
 let px=xs[lane],py=hi?68:114;shadow(c,px,py+24,20,6);obj(c,px,py,hi?.1:0,()=>{for(let d of [-1,1]){line(c,d*5,6,d*12,25,'#254b62',6);line(c,d*6,-8,d*23,-17,'#e6b17a',6);dot(c,d*24,-17,6,'#fff8d0','#56777a')}rect(c,-11,-10,22,23,6,'#4d7d96','#33596e');dot(c,0,-21,10,'#e7b582','#9b6b4b');ellipseHair(c);dot(c,-3,-21,1.2,'#283e45');dot(c,3,-21,1.2,'#283e45')});
 let p=s.flight>0?clamp(1-s.flight/(s.high?.52:.32),0,1):0,bx=240+(tx-240)*p,by=215+(ty-215)*p-Math.sin(p*PI)*(s.high?24:6),r=13-p*5;shadow(c,bx,221-(221-143)*p,Math.max(3,r),4);soccerBall(c,bx,by,r,t*2*p);
 label(c,s.high?'CHIP':'DRIVE',413,230,77,'#1f5b49');frame(c)
}
function ellipseHair(c){path(c,p=>{p.arc(0,-22,10,PI,TAU);p.lineTo(-10,-22)},'#765746')}
function frisbee(c,s,t,extra){
 bg(c,'#85c8d9','#f5edb9');for(let i=0;i<5;i++)cloud(c,((i*115+42-t*13)%590+590)%590-55,20+i%3*38,.85);mountain(c,.5,'#c4d4a8',189);mountain(c,2.2,'#86b67d',213);
 let x=60+s.gate*371,y=208-s.h*45,gy=208-s.target*45;
 // Goal is an upright solid metal ring with a base, aligned to target height.
 line(c,431,gy+28,431,241,'#a08055',5);ell(c,431,241,16,5,'#668560');
 path(c,p=>p.ellipse(431,gy,15,28,-.10,0,TAU),null,'#94764c',11);path(c,p=>p.ellipse(428,gy-1,15,28,-.10,0,TAU),null,'#ffe28b',7);
 for(let i=1;i<4;i++)line(c,27,208-i*45,408,208-i*45,'#fffbee69',1);
 obj(c,x,y,-(s.mode-1)*.17,()=>{ell(c,0,4,24,8,'#b8744f','#91634e');ell(c,0,0,24,7,grad(c,-20,-6,22,7,'#fff0af','#f29b5e','#d27954'),'#e3b57c');ell(c,0,-1,18,4,'#f9cf83','#fdf1b9');if(extra)for(let k=0;k<3;k++)path(c,p=>p.ellipse(0,0,15-k*4,3-k*.6,0,t*TAU*s.spin+k,t*TAU*s.spin+k+1.9),null,'#fff7dbad',1.3)});
 if(extra)for(let i=0;i<4;i++)line(c,x-26-i*10,y+2+Math.sin(i+t*4)*4,x-34-i*10,y+1+Math.sin(i+t*4)*4,'#e4f6eaa1',1.1);
 label(c,'NOSE '+['DOWN','LEVEL','UP'][s.mode],62,240,99);frame(c)
}
function rail(c,points,color='#6c7473'){
 for(let i=1;i<points.length;i++){let [x,y]=points[i-1],[X,Y]=points[i],l=Math.hypot(X-x,Y-y),nx=(Y-y)/l*4,ny=-(X-x)/l*4;for(let a=4;a<l;a+=12){let p=a/l,px=x+(X-x)*p,py=y+(Y-y)*p;line(c,px-nx*1.7,py-ny*1.7,px+nx*1.7,py+ny*1.7,'#8b6849',4)}for(let d of [-1,1])line(c,x+d*nx,y+d*ny,X+d*nx,Y+d*ny,color,2)}
}
function minecart(c,x,y,color,a){shadow(c,x,y+10,23,8);obj(c,x,y,a,()=>{for(let d of [-1,1]){dot(c,d*12,12,5,'#2d3b40','#657574')}poly(c,[[-23,-7],[-16,-14],[19,-14],[24,-7],[18,10],[-18,10]],color,'#374e4b');poly(c,[[-18,-8],[-13,-12],[15,-12],[19,-8]],'#314a47','#bdcaaf');poly(c,[[-16,0],[-13,-10],[-1,-11],[4,-7],[11,-11],[17,-6],[16,1]],'#b9bd84','#82955f');line(c,-17,5,17,5,'#f4deab91',1.4)})}
function mine(c,s,t){
 bg(c,'#354d4b','#26373f');poly(c,[[0,32],[57,13],[105,26],[154,4],[222,25],[278,3],[350,24],[418,15],[480,28],[480,0],[0,0]],'#637965');
 for(let i=0;i<17;i++){let x=(i*97)%480,y=12+(i*43)%239;if(i%2)poly(c,[[x,y+8],[x-8,y+3],[x-4,y-5],[x+6,y-7],[x+12,y+3]],'#637e60','#3f5754');else ell(c,x,y,5,3,'#97ad6d')}
 let ys=[78,184],merge=130;for(let i=0;i<2;i++)rail(c,[[0,ys[i]],[284,ys[i]],[355,merge]],i===s.route?'#f7d98f':'#829190');rail(c,[[355,merge],[480,merge]],'#a5b6ad');
 for(let i=0;i<2;i++){let a=s.carts[i],pos=a.pos;if(a.state==='cross'){let q=clamp((pos-.8)/.55,0,1),x=284+q*177,y=ys[i]+(merge-ys[i])*Math.min(1,q*2.4);minecart(c,x,y,i?'#60949b':'#bf8859',Math.atan2(merge-ys[i],71)*Math.max(0,1-q*2.4))}else{let x=20+pos/.8*264;minecart(c,x,ys[i],i?'#60949b':'#bf8859',0);if(a.state==='wait')label(c,'WAIT',x,ys[i]-29,45,'#764841')}}
 line(c,327,126,312,144,'#413e3a',5);obj(c,312,144,s.route?PI*.24:-PI*.24,()=>{line(c,0,0,0,28,'#b9b694',4);dot(c,0,28,5,'#fdce88')});label(c,'ROUTE '+(s.route?'RIGHT':'LEFT'),381,230,108);frame(c)
}
function dune(c,s,t,extra){
 bg(c,'#f4d39b','#ae7954');poly(c,[[0,44],[78,4],[152,47],[480,49],[480,0],[0,0]],'#fae6ba');dot(c,426,32,20,'#fff1b8');let tile=41,ox=137,oy=25;
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){let i=x+y*5,a=ox+x*tile,b=oy+y*tile;
  if(y===0){cube(c,a,b,tile-2,tile-2,7,'#f5dca3','#dac692','#b19d78');continue}
  if(s.dirt[i]){cube(c,a,b,tile-2,tile-2,6,'#e8b17a','#bd8658','#9b6b4e');for(let j=0;j<3;j++)line(c,a+3+j*7,b+9+j*7,a+16+j*7,b+11+j*7,'#e8b5816b',1)}
  else{rect(c,a,b,tile-2,tile-2,3,'#5b4848','#8e6552');line(c,a+4,b+4,a+tile-7,b+4,s.stability[i]<.5?'#fd9d74':'#cc9e71',3);if(s.stability[i]<.5){line(c,a+10,b+2,a+15,b+13,'#ed8568',1.5);line(c,a+18,b+3,a+15,b+13,'#ed8568',1.5)}else if(s.stability[i]>1.15){line(c,a+5,b+5,a+5,b+tile-4,'#e4b27c',4);line(c,a+tile-7,b+5,a+tile-7,b+tile-4,'#d5a474',4)}}
  if(!s.have&&s.gem[0]===x&&s.gem[1]===y){let cx=a+20,cy=b+20;dot(c,cx,cy,15,'#f7c77b44');obj(c,cx,cy,-.5,()=>{line(c,-10,0,10,0,'#fff0c1',7);for(let d of [-1,1]){dot(c,d*10,-3,4,'#ffedb3');dot(c,d*10,3,4,'#ffedb3')}})}
 }
 let px=ox+s.p[0]*tile+20,py=oy+s.p[1]*tile+20;shadow(c,px,py+11,13,5);rect(c,px-6,py+2,12,14,4,'#52798a','#305365');dot(c,px,py-6,8,'#edc393','#ac7954');path(c,p=>p.arc(px,py-8,9,PI,TAU), '#ffe19b','#ad7955');line(c,px-11,py-7,px+10,py-7,'#e0a65e',3);line(c,px+6,py-3,px+16,py+10,'#a67d59',3);line(c,px+9,py-6,px+20,py-9,'#d2d9cf',4);
 label(c,s.have?'FOSSIL FOUND':'DIG SITE',65,232,95,'#785a46');label(c,'SURFACE',401,29,84,'#a78a5b');frame(c)
}
function bonsaiTip(a,b){let oa=(a-2)*.42,ob=oa+(b-2)*.42;return[3+Math.sin(oa)*1.2+Math.sin(ob)*1.2,4-Math.cos(oa)*1.2-Math.cos(ob)*1.2]}
function bonsai(c,s,t,extra){
 bg(c,'#d7dfb1','#87ae94');poly(c,[[0,216],[480,216],[480,260],[0,260]],'#a79a75');for(let i=0;i<6;i++)line(c,i*100,216,i*100-33,260,'#807b6254');for(let k=0;k<4;k++)ell(c,70+k*110,36,18,22,'#edeee780');
 const point=p=>[240+(p[0]-3)*72,205+(p[1]-4)*72],o=(s.a-2)*.42,j=[3+Math.sin(o)*1.2,4-Math.cos(o)*1.2],A=point([3,4]),B=point(j),C=point(bonsaiTip(s.a,s.b)),T=point(bonsaiTip(...s.target));
 for(let i=0;i<9;i++)line(c,5+i*60,20,5+i*60,210,'#eff9ce20');dot(c,T[0],T[1],12,'#f8d77d5c','#fff2a2');line(c,T[0]-18,T[1],T[0]+18,T[1],'#fff3ac',1);line(c,T[0],T[1]-18,T[0],T[1]+18,'#fff3ac',1);
 path(c,p=>{p.moveTo(...A);p.quadraticCurveTo(B[0]-.8,B[1]+12,...B);p.quadraticCurveTo(C[0]+4,C[1]+12,...C)},null,'#694d42',17);path(c,p=>{p.moveTo(A[0]-3,A[1]);p.quadraticCurveTo(B[0]-4,B[1]+9,B[0]-3,B[1]);p.quadraticCurveTo(C[0],C[1]+10,C[0]-2,C[1])},null,'#bc935d',6);
 for(let [x,y,r] of [[B[0]-17,B[1]-5,15],[B[0]+19,B[1]-10,13],[C[0]-12,C[1]-4,16],[C[0]+13,C[1]-5,14],[C[0],C[1]-15,13]]){let q=extra?Math.sin(t*2+x)*1.5:0;ell(c,x+q,y,r,r*.7,'#538b5b','#3c684b');ell(c,x-3+q,y-3,r*.73,r*.44,'#a7c675')}
 dot(c,B[0],B[1],5,'#eac77c','#755c47');dot(c,C[0],C[1],5,'#fff3c1','#8c975d');shadow(c,240,242,60,11);poly(c,[[182,205],[298,205],[288,241],[193,241]],grad(c,182,205,298,241,'#c88667','#a56a52','#704f4c'),'#6e5347');ell(c,240,205,58,10,'#614d40','#eac193');ell(c,240,208,46,7,'#8c784d');
 label(c,'TARGET TIP',413,28,92,'#4e8b65');frame(c)
}
function lemon(c,s,t){
 bg(c,'#e8d5a2','#b4927b');for(let y=22;y<240;y+=28)line(c,0,y,480,y,'#d5bb9770');poly(c,[[0,207],[480,207],[480,260],[0,260]],'#b09676');shadow(c,240,229,180,13);cube(c,205,177,70,46,12,'#87958b','#5f7777','#466165');poly(c,[[213,180],[240,126],[267,180]],'#8c9c91','#485e64',2);
 let a=-s.angle,L=161,px=240,py=123,P=(u,v=0)=>[px+Math.cos(a)*u-Math.sin(a)*v,py+Math.sin(a)*u+Math.cos(a)*v];let targetY=py+Math.sin(s.target)*L;
 line(c,39,targetY,113,targetY,'#fff1a5',3);label(c,'TARGET',71,targetY-15,71,'#84664f');obj(c,px,py,a,()=>{cube(c,-L,-7,L*2,14,5,'#d1bf8e','#99784f','#675f52');for(let x=15;x<157;x+=14)line(c,x,-7,x,0,'#f6dd969b');let z=18+s.arm*129;cube(c,z-17,-22,34,20,7,'#bdc8c4','#849a9a','#516c75')});
 let B=P(-L,4),bx=B[0],by=B[1]+16;line(c,B[0],B[1],bx-20,by+12,'#7a684d',2);line(c,B[0],B[1],bx+20,by+12,'#7a684d',2);poly(c,[[bx-24,by+10],[bx+24,by+10],[bx+18,by+32],[bx-18,by+32]],'#bd8f56','#6b5e4c');for(let i=0;i<3;i++)sphere(c,bx-12+i*12,by+8,8,'#fff2a7','#eac857','#b58b40');line(c,bx-24,by+12,bx+24,by+12,'#eacb8c',2);
 dot(c,px,py,9,'#e7ce91','#77684e');label(c,s.brake?'BRAKE ON':'BRAKE OFF',403,34,99,s.brake?'#48766a':'#89664e');frame(c)
}
function popcorn(c,s,t,extra){
 bg(c,'#e5be91','#966b61');for(let y=18;y<190;y+=31)line(c,0,y,480,y,'#f3d5b294');for(let x=25;x<480;x+=61)line(c,x,0,x,190,'#c49b8688');poly(c,[[0,192],[480,192],[480,260],[0,260]],'#977663');shadow(c,243,231,119,17);cube(c,119,205,242,35,13,'#899998','#535f65','#404951');ell(c,240,207,80,12,'#2f4249','#929da0');
 if(s.on)for(let i=0;i<9;i++){let x=181+i*15,h=10+(extra?Math.sin(i+t*12)*6:0);poly(c,[[x-6,205],[x+h*.15,205-h],[x+6,205]],'#fc9a63');poly(c,[[x-2,205],[x,205-h*.65],[x+2,205]],'#ffe6a2')}
 path(c,p=>{p.moveTo(155,103);p.quadraticCurveTo(153,178,183,193);p.quadraticCurveTo(240,211,297,193);p.quadraticCurveTo(327,178,325,103);p.closePath()},grad(c,155,103,325,193,'#d5e1dc','#a9c0bd','#5c8587'),'#446c71',2);ell(c,240,103,86,20,'#6b8f8c','#e1e4d6');rect(c,128,118,37,8,3,'#575e57');rect(c,315,118,37,8,3,'#575e57');
 for(let i=0;i<22;i++){let x=171+(i*31)%139,y=98+(i*17)%23,boost=extra&&s.heat>.56&&s.heat<.84?Math.max(0,Math.sin(s.pop*5+i))*11:0;dot(c,x,y-boost,5+i%2,'#f8e6b0','#d3b07b');dot(c,x-3,y-2-boost,2.4,'#fff5d0')}
 if(s.vent&&extra)for(let i=0;i<5;i++){let y=74-((i*17+t*22)%55);ell(c,268+Math.sin(t*2+i)*11,y,8+i*1.1,5+i*.5,'#fcf6e756')}
 else if(!s.vent){ell(c,240,82,87,18,'#cad6d2','#63868b');ell(c,240,77,79,13,'#e0e5d8');rect(c,231,60,18,15,4,'#607878')}
 for(let [x,val,name,color] of [[56,s.heat,'HEAT','#eca66c'],[424,s.pressure,'STEAM','#a2d7d3']]){rect(c,x-25,47,50,145,8,'#516964','#ead3aa');rect(c,x-10,59,20,99,8,'#2a4245');rect(c,x-8,157-96*clamp(val,0,1),16,96*clamp(val,0,1),7,color);txt(c,name,x,175,10);txt(c,Math.round(val*100)+'%',x,38,11)}
 label(c,s.vent?'VENT OPEN':'VENT SHUT',395,224,93,'#665a4f');frame(c)
}
function chute(c,s,t,extra){
 bg(c,'#8bc4e5','#e8e9bf');for(let i=0;i<5;i++)cloud(c,((i*112+30+Math.sin(i+t*.7)*9)%550),21+i%3*47,.65);mountain(c,.3,'#b3cbad',186);mountain(c,2.4,'#87a97c',222);
 let target=62+s.target*89;ell(c,target,232,46,14,'#edf1a884','#f8ebaa');line(c,target,197,target,231,'#70674e',2);poly(c,[[target,197],[target+23,201],[target,208]],'#f2d385','#ac9259');
 let x=62+s.x*89,y=62+clamp(s.y,0,4)*39;let lean=clamp(s.v*.15,-.28,.28);shadow(c,x,232,17,5,'#59765857');obj(c,x,y,lean,()=>{
  if(s.canopy){path(c,p=>{p.moveTo(-39,-18);p.bezierCurveTo(-35,-65,35,-65,39,-18);p.quadraticCurveTo(0,-25,-39,-18);p.closePath()},grad(c,-37,-47,37,-18,'#f3d182','#f3997a','#c35e5e'),'#a35f5b');for(let d of [-1,0,1]){path(c,p=>{p.moveTo(0,-51);p.quadraticCurveTo(d*23,-36,d*24,-20)},null,'#f9d8a8',1.2);line(c,d*35,-19,0,12,'#f8f3df',1.1)}}
  else{rect(c,-7,-21,14,17,5,'#d78969','#985b57')}
  dot(c,0,4,6,'#eed3a0','#9c7656');rect(c,-6,10,12,15,4,'#596e88');for(let d of [-1,1]){line(c,d*5,13,d*8,20,'#7c927b',3);line(c,d*3,23,d*6,34,'#3c556f',4)}
 });
 label(c,'WIND '+(s.wind>0?'→':'←'),419,20,91,'#477b9c');frame(c)
}
function glass(c,s,t,extra){
 bg(c,'#263c4c','#785d70');for(let i=0;i<4;i++){rect(c,36+i*115,19,55,75,10,'#d28b6933','#f7c39c36');rect(c,44+i*115,27,39,57,8,'#f8b57514')};poly(c,[[0,215],[480,215],[480,260],[0,260]],'#735a58');shadow(c,239,237,120,10);rect(c,61,208,357,22,4,'#9d8480','#c4aaa0');
 let x=250,y=126,r=15+s.radius*63,T=15+s.target*63;
 path(c,p=>p.arc(x,y,T,0,TAU),null,'#ffe59a',2);if(s.temp>.55)dot(c,x,y,r+18,'#eec18c23');
 let asym=1+s.lopsided*.32,rx=r*asym,ry=r/asym;obj(c,x,y,s.mode===3?t*1.5:0,()=>{ell(c,0,0,rx,ry,rad(c,-r*.17,-r*.23,r*1.4,'#f5ecffc5','#afcce9ae','#768abf81','#4c6087'),'#c9ecffd6');ell(c,-rx*.25,-ry*.36,rx*.20,ry*.13,'#f5fffcab');path(c,p=>p.ellipse(0,0,rx*.84,ry*.37,.35,0,TAU),null,'#eff4ff39',1.3)});
 line(c,35,128,x-rx,128,'#b0bcb4',6);line(c,35,126,x-rx,126,'#f3e2c3',1.5);if(s.mode===1){poly(c,[[370,184],[348,154],[378,136],[388,184]],'#f19063');poly(c,[[377,182],[364,157],[382,158]],'#ffdd88');rect(c,353,184,55,16,3,'#585f63')}
 if(s.mode===2&&extra)for(let i=0;i<5;i++)line(c,47+i*15,120,58+i*15,120,'#c3ececcc',1.2);
 label(c,['COOLING','HEATING','BLOWING','TURNING'][s.mode],88,36,109,'#53576d');label(c,'HEAT '+Math.round(s.temp*100)+'%',392,36,104,'#6f5463');frame(c)
}
function wool(c,s,t,extra){
 bg(c,'#b9c4c9','#8b889d');for(let y=32;y<236;y+=35)line(c,0,y,480,y,'#ddd9db52');poly(c,[[0,217],[480,217],[480,260],[0,260]],'#958a83');shadow(c,240,230,188,12);
 cube(c,52,211,371,19,8,'#a8a8a0','#686f75','#4c5b64');line(c,45,130,435,130,'#566c79',7);let X=89,w=60,centery=130;
 for(let i=0;i<5;i++){let x=X+i*w,r=12+clamp(s.layers[i],0,1)*33,color=s.layers[i]>=.6&&s.layers[i]<=.8?'#e8d499':'#b39ad0';rect(c,x,centery-r,w-3,r*2,3,grad(c,x,centery-r,x,centery+r,'#f1dcf0',color,'#796b9c'),'#68667e');ell(c,x+w-3,centery,8,r,'#9482b3','#d6c3e8');for(let j=0;j<8;j++){let off=extra&&s.running?(t*27)%8:0;path(c,p=>{p.moveTo(x+j*7,centery-r+off);p.quadraticCurveTo(x+j*7+5,centery,x+j*7,centery+r-2)},null,'#f6e7f391',1.1)}txt(c,Math.round(s.layers[i]*100)+'%',x+w/2,centery+r+21,11,'#fff5e0')}
 for(let x of [X-8,X+5*w+2]){ell(c,x,centery,14,52,'#af9169','#d8be91');ell(c,x-2,centery-2,9,45,'#dcc19a','#897a68')}
 let guide=X+s.pos*w+w/2;line(c,62,46,414,46,'#607b83',5);rect(c,guide-10,37,20,18,4,'#e1c797','#876b72');path(c,p=>{p.moveTo(guide,55);p.quadraticCurveTo(guide+7,81,guide,centery-(12+s.layers[s.pos]*33))},null,'#f5d6e9',3);label(c,s.running?'MOTOR RUNNING':'MOTOR STOPPED',365,26,124,'#5b627c');frame(c)
}
function switchboard(c,s,t,extra){
 bg(c,'#374c52','#1d3546');cube(c,24,25,420,205,13,'#899b86','#536f68','#3c524e');let outs=[s.bits[0]&s.bits[1],s.bits[1]|s.bits[2],s.bits[0]^s.bits[2]],ys=[66,127,188];
 for(let i=0;i<3;i++){let x=63,y=ys[i],on=s.bits[i];rect(c,x-17,y-17,34,34,6,'#38534c','#99baa1');line(c,x,y+7,x+(on?8:-8),y-10,on?'#fae3a5':'#aac6bf',5);dot(c,x+(on?8:-8),y-10,5,on?'#f9db89':'#719baa');txt(c,'IN '+(i+1)+': '+on,113,y,10,'#e5f4ce')}
 let pairs=[[0,1],[1,2],[0,2]];
 for(let j=0;j<3;j++){let y=ys[j],out=outs[j],target=s.target[j];for(let n of pairs[j]){let sy=ys[n];path(c,p=>{p.moveTo(82,sy);p.lineTo(158+n*13,sy);p.lineTo(158+n*13,y+(n===pairs[j][0]?-5:5));p.lineTo(208,y+(n===pairs[j][0]?-5:5))},null,s.bits[n]?'#e8c982':'#91b5ac',2.4)}
  cube(c,210,y-16,65,32,6,'#babe97','#879e82','#596f67');txt(c,['AND','OR','XOR'][j],242,y,12,'#243f40');line(c,281,y,329,y,out?'#ffe3a0':'#8aa8a4',3);sphere(c,344,y,11,out?'#ffefaa':'#8ebbb1',out?'#eac56c':'#628c89',out?'#a67b46':'#435b61');txt(c,String(out),344,y,10,'#35585a');rect(c,377,y-12,42,24,5,out===target?'#8fc28c':'#c6a272','#f2e4b6');txt(c,'T '+target,398,y,10,'#2f4f4c');
  if(extra&&s.phase<.65&&out)dot(c,283+clamp(1-s.phase/.65,0,1)*42,y,3,'#fff7bb') }
 frame(c)
}
function labyrinth(c,s,t){
 bg(c,'#25354e','#101f35');let tile=43,ox=132,oy=20;
 for(let y=0;y<5;y++)for(let x=0;x<5;x++){let a=ox+x*tile,b=oy+y*tile,p=[x,y],wall=s.flash>0&&s.walls.some(w=>w[0]===x&&w[1]===y),exit=x===s.exit[0]&&y===s.exit[1];
  rect(c,a,b,tile-1,tile-1,3,s.flash>0?(x+y)%2?'#4f6270':'#627581':'#24374b','#8394a446');
  if(wall){cube(c,a+3,b+9,tile-10,tile-15,7,'#aab0a5','#7b8888','#506578');for(let i=0;i<3;i++)line(c,a+6,b+15+i*7,a+tile-10,b+15+i*7,'#b4b9ae77',1)}
  if(exit){rect(c,a+8,b+6,26,30,4,'#d5b46a','#fbe2a1');rect(c,a+12,b+10,18,25,3,'#6a604d');dot(c,a+26,b+24,2,'#ffe8a5')}}
 let x=ox+s.p[0]*tile+tile/2,y=oy+s.p[1]*tile+tile/2;dot(c,x,y,32,rad(c,x,y,32,'#ffecaf51','#ffdf8d00'));shadow(c,x,y+9,11,4);rect(c,x-7,y-2,14,17,4,'#8ea5ae','#42566b');dot(c,x,y-8,7,'#e8c698','#8a6a6a');line(c,x+7,y-1,x+13,y+3,'#e7c59c',3);rect(c,x+10,y+1,9,10,3,'#ffe8a5','#b8955c');dot(c,x+14,y+5,2,'#fff4cc');
 for(let i=0;i<s.charges;i++){rect(c,29+i*41,217,26,21,5,'#f3cf7bb3','#fdf0b6');dot(c,42+i*41,228,5,'#ffeab1')}label(c,s.study?'STUDY':s.flash>0?'REVEALED':'DARK',405,24,88,'#52647c');frame(c)
}
function clock(c,s,t){
 bg(c,'#4f596b','#342f49');for(let i=0;i<7;i++){let x=i*80;rect(c,x,17,66,230,7,'#6f718c39','#abb5ba24')};shadow(c,239,228,106,17);dot(c,240,135,101,'#6c524b','#b2946d');dot(c,240,126,100,rad(c,240,126,100,'#fff1b1','#bb925f','#71584c'),'#f3cd90');dot(c,240,126,85,'#465664','#ead3a3');dot(c,240,126,74,'#68727c','#c1b18b');
 for(let i=0;i<8;i++){let a=(i/8)*TAU-PI/2,x=240+Math.cos(a)*79,y=126+Math.sin(a)*79;obj(c,x,y,a+PI/2,()=>{rect(c,-5,-7,10,14,3,i===s.target?'#ffe4a0':'#af916d','#f5dcb0')});txt(c,String(i+1),240+Math.cos(a)*61,126+Math.sin(a)*61,13,i===s.target?'#ffe9a4':'#eceddc')}
 let a=(s.angle/8)*TAU-PI/2;line(c,240,126,240+Math.cos(a)*68,126+Math.sin(a)*68,'#f3c574',7);dot(c,240+Math.cos(a)*70,126+Math.sin(a)*70,5,'#fff0c6','#ad8c64');dot(c,240,126,12,'#d5c1a1','#8a7a6c');label(c,s.mode?'BRAKE ON':'FREE SPIN',404,32,107,'#535f72');label(c,'V '+s.velocity.toFixed(2),75,32,89,'#535f72');frame(c)
}
const scenes={'petal-penalties':penalty,'frisbee-fox':frisbee,'moss-minecart':mine,'dune-tunneler':dune,'bonsai-bender':bonsai,'lemon-lever-lift':lemon,'poppy-popcorn':popcorn,'wind-chute':chute,'glassblower-glow':glass,'wool-wind-up':wool,'clockwork-switchboard':switchboard,'lightstep-labyrinth':labyrinth,'clocktower-tumbler':clock};
export const actionDioramaIds=Object.freeze(Object.keys(scenes));
export function drawActionDiorama(id,c,s,time=0,extra=true){const scene=scenes[id];if(!scene)throw Error('Unknown action diorama');c.save();c.clearRect(0,0,W,H);c.beginPath();c.rect(0,0,W,H);c.clip();try{scene(c,s,extra?time:0,extra)}finally{c.restore()}}
export function attachActionDiorama(board,cells,id,effects){
 if(!scenes[id])return null;
 const canvas=document.createElement('canvas');canvas.width=W*2;canvas.height=H*2;canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Illustrated live playfield');
 Object.assign(canvas.style,{width:'min(99cqw,182.77cqh)',height:'min(53.625cqw,99cqh)',maxWidth:'100%',maxHeight:'100%',display:'block',pointerEvents:'none'});
 let c=canvas.getContext('2d');if(!c)return null;c.scale(2,2);
 cells.style.display='none';cells.setAttribute('aria-hidden','true');board.insertBefore(canvas,board.querySelector('.overlay'));const overlay=board.querySelector('.overlay');if(overlay){overlay.style.background='linear-gradient(180deg,#17283c8f,#122035df)';overlay.style.textShadow='0 2px 4px #132a3c'}
 return state=>drawActionDiorama(id,c,state,Math.max(0,Number.isFinite(state.left)?120-state.left:0),effects.particlesEnabled());
}
