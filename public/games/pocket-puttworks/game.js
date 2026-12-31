import {W,H,clamp,dist,circle,box,line,text,glow,background,DT} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[
 {name:'Loft',start:[78,350],cup:[296,318],surfaces:[[0,358,98],[141,325,199]],bell:null},
 {name:'Bank Shot',start:[78,366],cup:[288,268],surfaces:[[0,374,102],[123,330,69],[207,275,133]],bell:null,wall:[318,144,268]},
 {name:'Bell Gate',start:[78,366],cup:[296,366],surfaces:[[0,374,340]],bell:[156,270],gate:[222,245,374]}
];
const R=7, G=420, maxSpeed=330;
export function init(i){const l=levels[i];return {i,l,x:l.start[0],y:l.start[1],vx:0,vy:0,lie:[...l.start],still:0,rest:true,strokes:0,won:false,bell:false,drag:null,aim:null}}
function hitWall(s,x,y1,y2,ox){if(s.y+R<y1||s.y-R>y2)return;if(ox<=x-R&&s.x>x-R&&s.vx>0){s.x=x-R;s.vx*=-.65}else if(ox>=x+R&&s.x<x+R&&s.vx<0){s.x=x+R;s.vx*=-.65}}
export function launch(s,dx,dy){if(!s.rest||s.won)return false;let speed=Math.hypot(dx,dy);if(speed<8)return false;const k=Math.min(4.4,maxSpeed/speed);s.vx=dx*k;s.vy=dy*k;s.rest=false;s.still=0;s.strokes++;s.aim=null;s.drag=null;return true}
export function step(s,dt){if(s.rest||s.won)return;const ox=s.x,oy=s.y;s.vy+=G*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.x<R){s.x=R;s.vx=Math.abs(s.vx)*.6}if(s.x>W-R){s.x=W-R;s.vx=-Math.abs(s.vx)*.6}
 if(s.l.wall)hitWall(s,...s.l.wall,ox);if(s.l.gate&&!s.bell)hitWall(s,...s.l.gate,ox);
 if(s.l.bell&&!s.bell&&dist(s.x,s.y,...s.l.bell)<23)s.bell=true;
 let supported=false;
 for(const [x,y,w] of s.l.surfaces){if(oy+R<=y+.5&&s.y+R>=y&&s.vy>=0&&s.x>=x+2&&s.x<=x+w-2){s.y=y-R;s.vy=s.vy>45?-s.vy*.30:0;s.vx*=.78;if(s.y===y-R&&s.vy===0)supported=true;break}}
 if(supported)s.vx*=Math.pow(.05,dt);
 const [cx,cy]=s.l.cup;if((!s.l.bell||s.bell)&&dist(s.x,s.y,cx,cy)<13&&s.vy>=-10){s.x=cx;s.y=cy;s.vx=s.vy=0;s.rest=true;s.won=true;return}
 if(supported&&Math.abs(s.vx)<12){s.still+=dt;if(s.still>.12){s.rest=true;s.vx=s.vy=0;s.lie=[s.x,s.y]}}else s.still=0;
 if(s.y>H+8){s.x=s.lie[0];s.y=s.lie[1];s.vx=s.vy=0;s.rest=true;s.still=0}
}
function pull(s,x,y){const dx=s.x-x,dy=s.y-y;const m=Math.hypot(dx,dy);const k=m>75?75/m:1;return {dx:dx*k,dy:dy*k}}
function pointer(s,type,p){if(!s.rest)return;if(type==='down'&&dist(p.x,p.y,s.x,s.y)<32){s.drag=p;s.aim={dx:0,dy:0}}else if(s.drag&&type==='move'){s.aim=pull(s,p.x,p.y)}else if(s.drag&&type==='up'){const a=pull(s,p.x,p.y);launch(s,a.dx,a.dy);s.drag=null;s.aim=null}else if(type==='cancel'){s.drag=null;s.aim=null}}
function key(s,k,down){if(!down||!s.rest)return;if(k==='Escape'){s.aim=null;return}if(k===' '||k==='Enter'){if(s.aim)launch(s,s.aim.dx,s.aim.dy);return}const a=s.aim||{dx:36,dy:-43};if(k==='ArrowLeft')a.dx-=5; if(k==='ArrowRight')a.dx+=5;if(k==='ArrowUp')a.dy-=5;if(k==='ArrowDown')a.dy+=5;const m=Math.hypot(a.dx,a.dy);if(m>75){a.dx*=75/m;a.dy*=75/m}s.aim=a}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#97bda8','#377c65');p.ell(290,51,28,28,'#ffe8b6');p.hills(['#8caf89','#6c9c78','#3f856d'],[174,245,337]);for(let i=0;i<7;i++)p.oak(12+i*58,348+(i%3)*9,78+(i%3)*13);
 for(const [x,y,w] of s.l.surfaces){p.poly([[x,y],[x+w,y],[x+w,440],[x,440]],p.grad(x,y,x+w,440,[[0,'#d0a16e'],[.55,'#986a47'],[1,'#674b3b']]),'#654b3b');p.poly([[x,y],[x+w,y],[x+w,Math.min(440,y+13)],[x,Math.min(440,y+13)]],'#6d984e','#b7d180');p.line([[x,y+1],[x+w,y+1]],'#e0eab2',2);for(let j=x+10;j<x+w;j+=23){p.line([[j,y+21],[j-6,y+32]],'#f8d6a543',1.4);p.ell(j-3,y+37,4,2,'#78523c42')}}
 if(s.l.wall){let [x,a,b]=s.l.wall;p.bevel(x,a,10,b-a,4,'#e8d1aa','#b29b73','#7f6c53')}
 if(s.l.gate){let [x,a,b]=s.l.gate;p.bevel(x,a,8,s.bell?20:b-a,3,s.bell?'#cde3b8':'#e4b677',s.bell?'#78a482':'#b9804f','#6e583d')}
 if(s.l.bell){let [x,y]=s.l.bell;p.sphere(x,y,13,s.bell?'#dbfbd6':'#fff0b1',s.bell?'#8fd7a2':'#efc960',s.bell?'#44725c':'#805833');p.ell(x,y+6,14,3,'#946a3b','#f2df9f');p.text(s.bell?'✓':'♪',x,y,15,'#63432e')}
 const [cx,cy]=s.l.cup;p.ell(cx,cy+6,12,6,'#493d32','#e4d19a',1.5);p.ell(cx,cy+5,9,3,'#0d2728');p.line([[cx,cy+3],[cx,cy-37]],'#f3e2b3',2.2);let sway=v.decor?Math.sin(v.t*4)*3:0;p.poly([[cx,cy-37],[cx+26,cy-29+sway],[cx,cy-20]],p.grad(cx,cy-37,cx+26,cy-20,[[0,'#fff0a4'],[.5,'#d5a85b'],[1,'#b17642']]),'#e9d09c');
 if(s.aim){const {dx,dy}=s.aim,m=Math.hypot(dx,dy),k=Math.min(4.4,maxSpeed/(m||1));let vx=dx*k,vy=dy*k;p.line([[s.x,s.y],[s.x-dx,s.y-dy]],'#ffe0a0',2);for(let j=1;j<12;j++){let t=j*.06;p.ell(s.x+vx*t,s.y+vy*t+G*t*t/2,3-j*.13,3-j*.13,'#ffffffa6')}p.ell(s.x-dx,s.y-dy,8,8,'#edd5a233','#f5d28e')}
 p.sphere(s.x,s.y,R+1,'#fffdf1','#e6e6d7','#a7bab4','#f4f0d5');for(let j=0;j<4;j++){let a=j*1.7;p.ell(s.x+Math.sin(a)*3,s.y+Math.cos(a)*3,.75,.65,'#889a9560')}if(s.rest&&!s.aim&&!s.won)p.text('PULL BACK',s.x,Math.max(18,s.y-21),10,'#fff1d2');p.badge('POCKET GOLF LINKS',170,23,164,'#e7f6cf');if(s.l.bell)p.badge(s.bell?'GATE OPEN':'RING THE BELL TO OPEN THE GATE',170,48,255,s.bell?'#b6f7c9':'#ffe1a7');
}
export default {id:'pocket-puttworks',levels,init,step,pointer,key,render,edge:'#18352f',lowerScore:true,score:s=>s.strokes,metric:s=>s.strokes+' strokes',hint:s=>s.rest?'Drag ball back opposite your aim · arrows + Space':'Ball in motion…',result:s=>s.strokes+' strokes to the cup!',instructions:'Pull back and release.'};
