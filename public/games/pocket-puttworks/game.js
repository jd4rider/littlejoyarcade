import {W,H,clamp,dist,circle,box,line,text,glow,background,DT} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){
 background(c,'#284e3f','#112e2b');
 for(let x=22;x<340;x+=42){line(c,x,0,x,406,'#7ea68e18',1);line(c,0,x,340,x,'#7ea68e18',1)}
 for(const [x,y,w] of s.l.surfaces){box(c,x,y,w,H-y,'#725844',5,'#937358');box(c,x,y,w,7,'#95b75d',3);for(let j=x+8;j<x+w;j+=17)line(c,j,y+14,j-8,y+26,'#a1815a55');}
 if(s.l.wall){let [x,a,b]=s.l.wall;box(c,x,a,12,b-a,'#b19b72',3)}
 if(s.l.gate){let [x,a,b]=s.l.gate;box(c,x,a,8,s.bell?20:b-a,s.bell?'#729d78':'#be855a',3)}
 if(s.l.bell){let [x,y]=s.l.bell;glow(c,x,y,35,s.bell?'#80e5a277':'#f8d67977');circle(c,x,y,13,s.bell?'#8fd7a2':'#efc960','#f6e2b1');box(c,x-13,y+2,26,8,'#ab7845',4);text(c,s.bell?'✓':'♪',x,y-2,'#644120','bold 16px system-ui')}
 const [cx,cy]=s.l.cup;circle(c,cx,cy+6,11,'#192922','#e1c78b');line(c,cx,cy+4,cx,cy-37,'#e8dba5',2);c.fillStyle='#edb85c';c.beginPath();c.moveTo(cx,cy-37);c.lineTo(cx+25,cy-29);c.lineTo(cx,cy-20);c.fill();
 if(s.aim){const {dx,dy}=s.aim;const m=Math.hypot(dx,dy),k=Math.min(4.4,maxSpeed/(m||1));let vx=dx*k,vy=dy*k;line(c,s.x,s.y,s.x-dx,s.y-dy,'#f5d28e',2);for(let j=1;j<12;j++){let t=j*.06;circle(c,s.x+vx*t,s.y+vy*t+G*t*t/2,3-j*.13,'#ffffff99')}circle(c,s.x-dx,s.y-dy,8,'#edd5a233','#f5d28e')}
 glow(c,s.x,s.y,27,'#ffffb933');circle(c,s.x,s.y,R,'#f4efdd','#d4ddc0');circle(c,s.x-2,s.y-2,2,'#fff');if(s.rest&&!s.aim&&!s.won)text(c,'PULL BACK',s.x,Math.max(18,s.y-21),'#e5e7c5','bold 10px system-ui');
 text(c,'GOLF WORKSHOP',170,23,'#c8dcb7','bold 11px system-ui');
 if(s.l.bell)text(c,s.bell?'GATE OPEN':'RING THE BELL TO OPEN THE GATE',170,43,s.bell?'#9debaf':'#f8dc90','bold 10px system-ui');
}
export default {id:'pocket-puttworks',levels,init,step,pointer,key,render,edge:'#18352f',lowerScore:true,score:s=>s.strokes,metric:s=>s.strokes+' strokes',hint:s=>s.rest?'Drag ball back opposite your aim · arrows + Space':'Ball in motion…',result:s=>s.strokes+' strokes to the cup!',instructions:'Pull back and release.'};
