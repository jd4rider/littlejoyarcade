import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,rngRange,star} from '../_action-100-kit/helpers.mjs'
const cx=180,cy=245,ad=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
function target(s){s.target=rngRange(s,-Math.PI,Math.PI);s.turn=rngRange(s,-.65,.65);s.timeLeft=3.5-s.score*.045;s.match=0}
export function create(seed){let s={...basic(seed),angle:-Math.PI/2,target:0,turn:0,miss:0,match:0,timeLeft:0};target(s);return s}
export function step(s,i,dt){if(s.done)return;tick(s,dt);s.timeLeft-=dt;s.target+=s.turn*dt;let d=Number(i.right)-Number(i.left);if(i.hold)s.angle=Math.atan2(i.y-cy,i.x-cx);else s.angle+=d*3.5*dt;if(Math.abs(ad(s.angle,s.target))<.22)s.match+=dt;else s.match=Math.max(0,s.match-dt*1.8)
 if(s.match>=.38){s.score++;burst(s,cx+Math.cos(s.target)*108,cy+Math.sin(s.target)*108,'#ffe6a8',17);target(s)}else if(s.timeLeft<=0){s.miss++;target(s)}
 if(s.score>=18)finish(s,true,'All the shadows align');else if(s.miss>=5)finish(s,false,'The light shifts again')
}
function vane(c,a,col,shadow=false){c.save();c.translate(cx,cy);c.rotate(a);c.beginPath();c.moveTo(117,0);c.lineTo(18,-22);c.lineTo(-55,-12);c.lineTo(-39,0);c.lineTo(-55,12);c.lineTo(18,22);c.closePath();c.fillStyle=col;c.fill();if(!shadow){line(c,-42,0,98,0,'#fff1c7',3);circle(c,0,0,13,'#c9a174','#ffeac0',2)}c.restore()}
export function draw(c,s){gradient(c,'#896f89','#49395e');dotField(c,0,s.time,'#e6cbb74c');circle(c,cx,cy,142,'#d9b77a27','#efcda77a',2);for(let k=0;k<24;k++){let a=k*TAU/24;line(c,cx+Math.cos(a)*131,cy+Math.sin(a)*131,cx+Math.cos(a)*139,cy+Math.sin(a)*139,'#f5dfc6',1.6)}vane(c,s.target,'#39304e9e',true);vane(c,s.angle,'#f2bf85');c.beginPath();c.arc(cx,cy,145,-Math.PI/2,-Math.PI/2+TAU*s.match/.38);c.strokeStyle='#e6f3a7';c.lineWidth=4;c.stroke();meter(c,'TIME',s.timeLeft,3.5,'#f4d39f');text(c,'Miss '+s.miss+'/5',345,23,12,'#f3dbe6','right');text(c,'Align brass tip with dark shadow',180,433,13,'#f9ebd6','center')}
