import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,rngRange,dist} from '../_action-kit/helpers.mjs'
export function create(seed){return {...basic(seed),anchor:{x:100,y:92},next:{x:264,y:93},x:28,y:191,L:126,angle:-.64,omega:1.22,attached:true,vx:0,vy:0,offset:0,catchFlash:0}}
function setPos(s){s.x=s.anchor.x+Math.sin(s.angle)*s.L;s.y=s.anchor.y+Math.cos(s.angle)*s.L}
export function step(s,i,dt){
 if(s.done)return;tick(s,dt);s.catchFlash=Math.max(0,s.catchFlash-dt);
 if(s.attached){s.omega+=(-5.2*Math.sin(s.angle)+.42)*dt;s.omega=clamp(s.omega,-2.8,2.8);s.angle+=s.omega*dt;setPos(s);if(i.pressed){s.vx=Math.cos(s.angle)*s.omega*s.L;s.vy=-Math.sin(s.angle)*s.omega*s.L;s.attached=false}}
 else{
 s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=130*dt;
 if(i.pressed){let dx=s.x-s.next.x,dy=s.y-s.next.y,d=Math.hypot(dx,dy);if(d<170&&d>40&&dy>18){s.attached=true;s.L=clamp(d,87,153);s.angle=Math.atan2(dx,dy);s.omega=clamp((s.vx*Math.cos(s.angle)-s.vy*Math.sin(s.angle))/s.L,-2.6,2.6);if(Math.abs(s.omega)<.6)s.omega=.7;let shift=s.next.x-100;s.offset+=shift;s.x-=shift;s.anchor={x:100,y:s.next.y};s.next={x:rngRange(s,239,275),y:rngRange(s,68,104)};s.score++;s.catchFlash=.5;setPos(s);burst(s,s.x,s.y,'#ffe2a0');if(s.score>=12)finish(s,true,'Every rooftop reached')}else{s.catchFlash=.15}}
 if(s.y>H-42||s.x<-45||s.x>W+70)finish(s,false,'You missed the next anchor')
 }
}
export function draw(c,s){gradient(c,'#604780','#f0ad82');dotField(c,0,s.time,'#fff6d93d');circle(c,293,66,37,'#ffdfa672');for(let i=-1;i<7;i++){let x=i*78-(s.offset*.3%78);let h=80+(i+11)*41%130;rect(c,x,H-h,67,h,2,i%2?'#435472':'#344465');for(let col=0;col<3;col++)for(let r=0;r<6;r++)rect(c,x+8+col*17,H-h+11+r*16,7,7,2,'#ffd2a36c')}
 const a=s.anchor,b=s.next;for(const p of[a,b]){line(c,p.x-28,p.y,p.x+28,p.y,'#bfcad8',5);line(c,p.x,p.y-22,p.x,p.y,'#7c819f',5);circle(c,p.x,p.y,9,p===b?'#ffd981':'#afbed4','#fff6d8',2)}
 if(!s.attached){circle(c,b.x,b.y,170,null,'#ffe3a84b',1);text(c,'CATCH ZONE',b.x,b.y+17,10,'#fff2bf','center')}
 if(s.attached)line(c,a.x,a.y,s.x,s.y,'#fff1d0',2.6);circle(c,s.x,s.y,11,'#f5d6b8','#fdf0d4',1);rect(c,s.x-9,s.y+7,18,21,7,'#465f91');line(c,s.x-8,s.y+23,s.x-14,s.y+31,'#e5bb96',3);line(c,s.x+8,s.y+23,s.x+14,s.y+31,'#e5bb96',3);circle(c,s.x-3,s.y-2,1.5,'#503d57');circle(c,s.x+3,s.y-2,1.5,'#503d57');meter(c,'ROOFTOPS',s.score,12,'#ffd783');text(c,s.attached?'RELEASE →':'TAP TO CATCH',345,23,12,'#ffedb3','right')
}
