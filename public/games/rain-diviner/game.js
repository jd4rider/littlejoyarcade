import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
const G=275, source=170,py=172;
export const levels=[{name:'Mint',cup:90,w:58},{name:'Rose',cup:258,w:56},{name:'Fern',cup:291,w:51}];
export function init(i){return {i,l:levels[i],angle:0,phase:'ready',drops:[],spawn:0,clock:0,filled:0,attempts:0,won:false,drag:false}}
export function guide(s,angle){if(s.phase==='ready')s.angle=clamp(angle,-.95,.95)}
export function start(s){if(s.phase==='pour'||s.won)return false;s.phase='pour';s.drops=[];s.spawn=s.clock=s.filled=0;s.attempts++;return true}
export function step(s,dt){if(s.phase!=='pour'||s.won)return;s.clock+=dt;if(s.spawn<24&&s.clock>=s.spawn*.105){s.drops.push({x:source+(s.spawn%5-2)*2.2,y:50,vx:0,vy:25,hit:false});s.spawn++}
 let a=s.angle,uy=Math.sin(a),ux=Math.cos(a);
 for(let p of s.drops){if(p.done)continue;let oy=p.y;p.vy+=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
 const sy=py+(p.x-source)*Math.tan(a);if(!p.hit&&oy<sy&&p.y>=sy&&Math.abs(p.x-source)<70*ux){p.hit=true;p.y=sy;let v=Math.abs(p.vy)*.85;p.vx=uy*v*1.35;p.vy=45+Math.abs(uy)*22}
 if(p.y>=374){p.done=true;if(Math.abs(p.x-s.l.cup)<s.l.w/2)s.filled++}if(p.x<0||p.x>340)p.done=true}
 if(s.spawn===24&&s.drops.every(p=>p.done)){if(s.filled>=20){s.won=true;s.phase='won'}else s.phase='ready'}
}
function pointer(s,t,p){if(s.phase!=='ready')return;if(t==='down'&&p.y<350)s.drag=true;if(s.drag&&(t==='down'||t==='move'))guide(s,clamp((p.y-py)/87,-.95,.95));if(t==='up'){if(p.y>395&&!s.drag)start(s);s.drag=false}if(t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft'||k==='ArrowUp')guide(s,s.angle-.09);if(k==='ArrowRight'||k==='ArrowDown')guide(s,s.angle+.09);if(k===' '||k==='Enter')start(s)}
function render(c,s){background(c,'#6f9eaa','#294958');box(c,20,24,300,394,'#5a93a044',8,'#c9e3dc88');box(c,153,32,34,28,'#9babb1',7,'#e6e4d4');circle(c,170,59,6,'#bce6eb','#ddf9f1');
 for(let i=0;i<14;i++)line(c,26,70+i*25,314,70+i*25,'#d0eee51f',1)
 const a=s.angle,dx=70*Math.cos(a),dy=70*Math.sin(a);line(c,170-dx,py-dy,170+dx,py+dy,'#445b68',12);line(c,170-dx,py-dy,170+dx,py+dy,'#d7c097',7);circle(c,170+dx,py+dy,10,'#dbe2ad','#fff5ce');circle(c,170-dx,py-dy,8,'#e6d2a0');circle(c,170,py,5,'#4b5965');
 let x=s.l.cup,w=s.l.w;box(c,x-w/2,372,w,35,'#be926d',7,'#efcb9f');if(s.filled)box(c,x-w/2+5,402-25*s.filled/24,w-10,25*s.filled/24,'#9ce2ef',3);text(c,''+s.filled+'/20',x,414,'#e6f4ea','bold 11px system-ui');
 for(let p of s.drops)if(!p.done){circle(c,p.x,p.y,3,'#bce6f5','#d7f5f5');line(c,p.x,p.y-8,p.x,p.y-4,'#b4e8ef55',1)}
 if(s.phase==='ready'){box(c,105,405,130,26,'#c6dfb5',7);text(c,'POUR · START',170,418,'#31545d','bold 11px system-ui');text(c,s.attempts?'ADJUST ANGLE AND TRY AGAIN':'ANGLE THE RAIN GUIDE',170,82,'#d9f3e3','bold 11px system-ui')}else text(c,'COLLECT THE DROPS',170,83,'#e1f1eb','bold 11px system-ui')
}
export default {id:'rain-diviner',levels,init,step,pointer,key,render,edge:'#294958',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' pours',hint:s=>s.phase==='ready'?'Drag paddle end · tap POUR or Space':'Water is flowing…',result:s=>s.filled+' droplets in the cup!'};
