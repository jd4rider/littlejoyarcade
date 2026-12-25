import {clamp,circle,line,box,text,glow,background,dist} from '../physics-100-kit/kit.js?fx=1';
const G=360,ax=44,ay=138,bx=200,floor=382,R=8;
export const levels=[{name:'Courtyard',cup:263,w:60},{name:'Upper Terrace',cup:295,w:47},{name:'Workshop',cup:235,w:43}];
export function init(i){return {i,l:levels[i],end:218,x:ax,y:88,vx:0,vy:0,speed:0,along:0,phase:'ready',attempts:0,won:false,miss:0,drag:false}}
export function slope(s,y){if(s.phase!=='ready')return;s.end=clamp(y,ay+15,350)}
export function drop(s){if(s.phase!=='ready')return false;s.phase='fall';s.x=ax+7;s.y=88;s.vy=0;s.attempts++;return true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.phase='ready';s.x=ax;s.y=88;s.vx=s.vy=0}return}if(s.phase==='ready')return;
 const dx=bx-ax,dy=s.end-ay,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
 if(s.phase==='fall'){s.vy+=G*dt;s.y+=s.vy*dt;if(s.y+R>=ay+7*dy/dx){s.along=7/ux;s.speed=s.vy*uy;s.phase='roll'}}
 if(s.phase==='roll'){s.speed+=(G*uy-9)*dt;s.along+=s.speed*dt;s.x=ax+ux*s.along;s.y=ay+uy*s.along-R;if(s.along>=len){s.phase='air';s.x=bx;s.y=s.end-R;s.vx=ux*s.speed;s.vy=uy*s.speed}}
 else if(s.phase==='air'){s.vy+=G*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;if(s.y>=floor-R){s.won=Math.abs(s.x-s.l.cup)<s.l.w/2-4;s.miss=s.won?0:.8;s.y=floor-R}}
}
function pointer(s,t,p){if(s.phase!=='ready')return;if(t==='down')s.drag=dist(p.x,p.y,bx,s.end)<55||p.y<335;if(s.drag&&(t==='down'||t==='move'))slope(s,p.y);if(t==='up'){if(p.y>360&&!s.drag)drop(s);s.drag=false}if(t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowUp')slope(s,s.end-7);if(k==='ArrowDown')slope(s,s.end+7);if(k===' '||k==='Enter')drop(s)}
function render(c,s){background(c,'#6a916d','#2d4438');for(let i=0;i<8;i++){line(c,16+i*43,0,16+i*43,440,'#d9ebbb18',1)}
 box(c,19,126,45,25,'#b9a27e',5);box(c,0,floor,340,58,'#6a5942');line(c,0,floor,340,floor,'#ddc89a',4);
 line(c,ax,ay,bx,s.end,'#614c3e',12);line(c,ax,ay,bx,s.end,'#e6c38c',7);circle(c,ax,ay,5,'#263b32');circle(c,bx,s.end,13,'#ddb365','#fff3b6');text(c,'↕',bx,s.end,'#403929','bold 15px system-ui');
 let x=s.l.cup,w=s.l.w;box(c,x-w/2,floor-35,w,37,'#786350',5,'#eee2b3');box(c,x-w/2+5,floor-34,w-10,29,'#263e36',5);glow(c,x,floor-20,43,'#eac68255');text(c,'CUP',x,floor+14,'#e8d1af','bold 10px system-ui');
 circle(c,s.x+2,s.y+3,R,'#203e33');circle(c,s.x,s.y,R,'#e8eccb','#688e73');circle(c,s.x-3,s.y-3,2,'#fff');
 if(s.phase==='ready'){box(c,88,398,164,34,'#d2db9b',7,'#f9edbd');text(c,'DROP MARBLE',170,415,'#293a30','bold 13px system-ui');text(c,'DRAG THE RAMP END',170,30,'#f2e9c7','bold 12px system-ui')}else text(c,s.miss>0?'MISSED · TRY A NEW SLOPE':'FOLLOW THE MARBLE',170,30,'#f2e9c7','bold 12px system-ui');
}
export default {id:'ramp-rill',levels,init,step,pointer,key,render,edge:'#2d4438',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' drops',hint:s=>s.phase==='ready'?'Drag the ramp end · tap DROP or Space':'Rolling through the ramp…',result:s=>s.attempts+' drops to reach the cup!'};
