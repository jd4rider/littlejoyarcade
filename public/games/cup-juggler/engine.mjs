import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,controlX,rngRange} from '../_action-100-kit/helpers.mjs'
function cup(s,k){return{x:rngRange(s,70,290),y:150-k*54,vx:rngRange(s,-86,86),vy:-35-k*30,rot:s.rng()*TAU,c:k%3}}
export function create(seed){let s={...basic(seed),x:180,y:385,miss:0,cups:[]};for(let k=0;k<2;k++)s.cups.push(cup(s,k));return s}
export function step(s,i,dt){if(s.done)return;tick(s,dt);controlX(s,i,dt,32,328,360);while(s.cups.length<(s.score>=8?3:2))s.cups.push(cup(s,s.cups.length));
 for(let k=0;k<s.cups.length;k++){let o=s.cups[k],old=o.y;o.vy+=225*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.rot+=o.vx*.017*dt;if(o.x<17||o.x>343){o.x=clamp(o.x,17,343);o.vx*=-1}
 if(o.vy>0&&old<=s.y-14&&o.y>=s.y-14&&Math.abs(o.x-s.x)<55){o.y=s.y-14;o.vy=-rngRange(s,276,319);o.vx=clamp(o.vx+(o.x-s.x)*1.7,-95,95);s.score++;burst(s,o.x,o.y,'#ffe1a3',9)}
 if(o.y>472){s.miss++;s.cups[k]=cup(s,k)}
 }
 if(s.score>=30)finish(s,true,'A magnificent juggling act');else if(s.miss>=5)finish(s,false,'Time to pick up the cups')
}
export function draw(c,s){gradient(c,'#986a87','#4f536f');dotField(c,0,s.time,'#f3d0d14f');for(let j=0;j<5;j++){circle(c,36+j*72,77,24,'#d2ab6631');line(c,36+j*72,0,36+j*72,77,'#e1ba8c66',1)}for(const o of s.cups){c.save();c.translate(o.x,o.y);c.rotate(o.rot);c.beginPath();c.moveTo(-13,-13);c.lineTo(13,-13);c.lineTo(9,13);c.lineTo(-9,13);c.closePath();c.fillStyle=['#fbac97','#bddfc4','#c9b8e5'][o.c];c.fill();line(c,-13,-13,13,-13,'#fff1ce',3);line(c,-9,8,9,8,'#ffffff76',2);c.restore()}rect(c,s.x-45,s.y-8,90,16,8,'#f5c891','#ffe9b8');rect(c,s.x-7,s.y+7,14,27,6,'#c78b79');meter(c,'BOUNCES',s.score,30,'#ffdda3');text(c,'Drop '+s.miss+'/5',345,23,12,'#ffe8db','right');text(c,'Catch cups before the floor',180,438,12,'#f8dfd9','center')}
