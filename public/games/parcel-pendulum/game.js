import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'West Depot',x:75,w:84,len:140},{name:'East Depot',x:260,w:69,len:150},{name:'Narrow Mail',x:165,w:48,len:158}];
const ax=170,ay=57,floor=370,gravity=390;
export function init(i){return {i,l:levels[i],angle:-.85,av:0,t:0,fall:null,attempts:0,won:false,miss:0}}
function bob(s){return {x:ax+Math.sin(s.angle)*s.l.len,y:ay+Math.cos(s.angle)*s.l.len}}
export function drop(s){if(s.fall||s.won||s.miss>0)return false;const {x,y}=bob(s);s.fall={x,y,vx:Math.cos(s.angle)*s.l.len*s.av,vy:-Math.sin(s.angle)*s.l.len*s.av};s.attempts++;return true}
export function step(s,dt){s.t+=dt;if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0)s.fall=null;return}if(!s.fall){s.av+=(-gravity/s.l.len*Math.sin(s.angle)-.015*s.av)*dt;s.angle+=s.av*dt;return}
 let b=s.fall;b.vy+=gravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>=floor-12){b.y=floor-12;if(Math.abs(b.x-s.l.x)<s.l.w/2-9){s.won=true;b.vx=b.vy=0}else{s.miss=.8;b.vx=b.vy=0}}}
function pointer(s,type){if(type==='up')drop(s)}
function key(s,k,d,repeat){if(!d||repeat)return;if(k===' '||k==='Enter')drop(s)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#aea481','#55483e');for(let y=58;y<340;y+=33)for(let x=(Math.floor(y/33)%2)*-24;x<340;x+=52)p.box(x,y,49,29,2,y%2?'#8b7761':'#a08e70','#5d5149');p.poly([[0,59],[170,4],[340,59]],'#5b4b40','#d4b48a',2);p.bevel(12,44,313,15,5,'#d9b484','#987454','#624d3e');
 for(let j=0;j<4;j++){let x=j*81+17;p.box(x,90,56,83,7,'#526b68','#e1bd89',3);p.line([[x+28,92],[x+28,170]],'#d4bd9d',2);p.line([[x+2,130],[x+54,130]],'#d4bd9d',2)}
 p.bevel(17,370,302,34,5,'#debf84','#ad8255','#71503c');p.poly([[0,404],[340,404],[340,440],[0,440]],'#3e4549');for(let i=0;i<6;i++)p.line([[0,406+i*6],[340,406+i*6]],'#c7c2a91b');
 let x=s.l.x-s.l.w/2;p.shadow(s.l.x,368,s.l.w*.65,12);p.poly([[x-4,345],[x+s.l.w+4,345],[x+s.l.w-1,375],[x+1,375]],'#795a45','#ffe1aa',2);p.ell(s.l.x,345,s.l.w*.56,8,'#473e38','#f2d8a7',2);p.line([[x+7,365],[x+s.l.w-7,365]],'#d5ac72',3);p.badge('DEPOT',s.l.x,389,Math.min(90,s.l.w+10));
 const b=bob(s);p.rope(ax,ay,b.x,b.y);p.wheel(ax,ay,15,s.angle);const q=s.fall||b;if(!s.fall){let vx=Math.cos(s.angle)*s.l.len*s.av,vy=-Math.sin(s.angle)*s.l.len*s.av;for(let i=1;i<10;i++){const t=i*.086;p.ell(q.x+vx*t,q.y+vy*t+gravity*t*t/2,2.6-i*.13,2.6-i*.13,'#ffe2a59c')}}
 c.save();c.translate(q.x,q.y);c.rotate(s.fall?Math.atan2(q.vy,q.vx||1)*.10:s.angle*.25);p.crate(0,0,26,23,'#c59058');p.box(-3,-13,7,25,1,'#f1deab','#a98757',.7);p.box(4,-5,8,7,1,'#fff1ce','#c9ae82',.7);c.restore();
 p.badge(s.miss>0?'MISSED · TRY THE NEXT SWING':s.won?'DELIVERED':s.fall?'IN TRANSIT':'TAP TO RELEASE',170,22,245,s.miss>0?'#ffbd9a':'#ffe3b3');
}
export default {id:'parcel-pendulum',levels,init,step,pointer,key,render,edge:'#3a2c35',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' drops',hint:s=>s.fall?'Watch the parcel land…':'Tap anywhere or Space to release',result:s=>'Delivered in '+s.attempts+' drops!'};
