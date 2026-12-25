import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
export const levels=[{name:'West Depot',x:75,w:84,len:140},{name:'East Depot',x:260,w:69,len:150},{name:'Narrow Mail',x:165,w:48,len:158}];
const ax=170,ay=57,floor=370,gravity=390;
export function init(i){return {i,l:levels[i],angle:-.85,av:0,t:0,fall:null,attempts:0,won:false,miss:0}}
function bob(s){return {x:ax+Math.sin(s.angle)*s.l.len,y:ay+Math.cos(s.angle)*s.l.len}}
export function drop(s){if(s.fall||s.won||s.miss>0)return false;const {x,y}=bob(s);s.fall={x,y,vx:Math.cos(s.angle)*s.l.len*s.av,vy:-Math.sin(s.angle)*s.l.len*s.av};s.attempts++;return true}
export function step(s,dt){s.t+=dt;if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0)s.fall=null;return}if(!s.fall){s.av+=(-gravity/s.l.len*Math.sin(s.angle)-.015*s.av)*dt;s.angle+=s.av*dt;return}
 let b=s.fall;b.vy+=gravity*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>=floor-12){b.y=floor-12;if(Math.abs(b.x-s.l.x)<s.l.w/2-9){s.won=true;b.vx=b.vy=0}else{s.miss=.8;b.vx=b.vy=0}}}
function pointer(s,type){if(type==='up')drop(s)}
function key(s,k,d,repeat){if(!d||repeat)return;if(k===' '||k==='Enter')drop(s)}
function render(c,s){background(c,'#775846','#342b37');
 for(let i=0;i<7;i++)box(c,i*58-8,18,35,8,'#92726488',2);
 box(c,18,370,304,34,'#b08b63',5);box(c,0,402,340,38,'#473c42',0);
 let x=s.l.x-s.l.w/2;glow(c,s.l.x,352,85,'#ffcd7444');box(c,x,343,s.l.w,34,'#513b39',5,'#efd0a0');box(c,x+4,367,s.l.w-8,7,'#dba46b',3);line(c,x+2,343,x-4,374,'#f6bc7b',4);line(c,x+s.l.w-2,343,x+s.l.w+4,374,'#f6bc7b',4);text(c,'DEPOT',s.l.x,389,'#ffe1b8','bold 10px system-ui');
 const b=bob(s);line(c,ax,ay,b.x,b.y,'#d8c696',3);circle(c,ax,ay,13,'#d9a364','#f0d6a9');circle(c,ax,ay,4,'#663f36');
 const p=s.fall||b;if(!s.fall){let vx=Math.cos(s.angle)*s.l.len*s.av,vy=-Math.sin(s.angle)*s.l.len*s.av;for(let q=1;q<10;q++){const t=q*.086;circle(c,p.x+vx*t,p.y+vy*t+gravity*t*t/2,2.6-q*.13,'#f9d98988')}}
 box(c,p.x-13,p.y-12,26,24,'#e2aa70',4,'#ffe0ae');line(c,p.x,p.y-12,p.x,p.y+12,'#995932',3);box(c,p.x-5,p.y-4,10,6,'#fff1d3',1);
 text(c,s.miss>0?'MISSED · TRY THE NEXT SWING':s.won?'DELIVERED':s.fall?'IN TRANSIT':'TAP TO RELEASE',170,22,s.miss>0?'#ffac8a':'#ffddaa','bold 11px system-ui');
}
export default {id:'parcel-pendulum',levels,init,step,pointer,key,render,edge:'#3a2c35',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' drops',hint:s=>s.fall?'Watch the parcel land…':'Tap anywhere or Space to release',result:s=>'Delivered in '+s.attempts+' drops!'};
