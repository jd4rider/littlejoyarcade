import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,controlX,star,rngRange,dist} from '../_action-kit/helpers.mjs'
export function create(seed){return {...basic(seed),x:180,y:330,vy:0,life:3,inv:0,items:[],next:.45,lastCloud:-100,open:false}}
export function step(s,i,dt){
 if(s.done)return;tick(s,dt);s.inv=Math.max(0,s.inv-dt);controlX(s,i,dt,22,338,250);s.open=i.hold||i.action||i.up;s.vy=clamp(s.vy+(s.open?-270:320)*dt,-125,155);s.y+=s.vy*dt
 if(s.y<41){s.y=41;s.vy=36}if(s.y>427){s.y=427;s.vy=-65;if(s.inv<=0){s.life--;s.inv=1.3;burst(s,s.x,s.y,'#e09bb4')}}
 s.next-=dt;if(s.next<=0){let x=rngRange(s,38,322),cloud=s.time>3&&s.time-s.lastCloud>1.3&&s.rng()<.46;s.items.push({x,y:-22,r:cloud?23:13,cloud,drift:rngRange(s,-17,17)});if(cloud)s.lastCloud=s.time;s.next=Math.max(.38,.76-s.time*.005)}
 const speed=95+s.score*1.3;for(const o of s.items){o.y+=speed*dt;o.x=clamp(o.x+o.drift*dt,o.r,W-o.r);if(!o.hit&&dist(s,o)<o.r+15){o.hit=true;if(o.cloud){if(!s.inv){s.life--;s.inv=1.2;burst(s,s.x,s.y,'#d28ba5')}}else{s.score++;burst(s,o.x,o.y,'#ffe5a6')}}}
 s.items=s.items.filter(o=>!o.hit&&o.y<H+30);if(s.score>=18)finish(s,true,'The skyline is sparkling');else if(s.life<=0)finish(s,false,'The wind carried you away')
}
function cloud(c,x,y,r,col){circle(c,x-r*.68,y+2,r*.65,col);circle(c,x+r*.65,y+4,r*.72,col);circle(c,x,y-7,r,col);rect(c,x-r,y,r*2,11,6,col)}
export function draw(c,s){
 gradient(c,'#467db5','#efd9bf');dotField(c,13,s.time,'#ffffff44')
 for(let j=0;j<7;j++){let x=(j*81+25)%430-30,h=32+(j*43)%77;rect(c,x,H-h,54,h,4,j%2?'#516e91':'#385d82');for(let a=0;a<3;a++)for(let b=0;b<3;b++)rect(c,x+8+a*15,H-h+10+b*15,5,6,2,'#fce5a47d')}
 for(let j=0;j<6;j++){let y=(j*87+s.time*36)%H;line(c,0,y,360,y+10,'#ffffff12',1)}
 for(const o of s.items){if(o.cloud){cloud(c,o.x,o.y,o.r,'#52627d');for(let j=0;j<3;j++)line(c,o.x+12*j-12,o.y+16,o.x+12*j-15,o.y+23,'#93c8ee',2)}else{circle(c,o.x,o.y,14,'#fff1a12f');star(c,o.x,o.y,10,'#ffdd75',s.time)}}
 c.save();if(s.inv>0&&Math.floor(s.inv*12)%2)c.globalAlpha=.35;const {x,y}=s;circle(c,x,y+13,7,'#ffe2c6');rect(c,x-6,y+20,12,14,6,'#236788');line(c,x,y+25,x,y-7,'#79544d',2);c.beginPath();c.moveTo(x-2,y-5);if(s.open)c.arc(x,y-2,22,Math.PI,Math.PI*2);else{c.lineTo(x-7,y-22);c.lineTo(x+7,y-22);c.lineTo(x+2,y-5)}c.closePath();c.fillStyle='#fa928d';c.fill();if(s.open){line(c,x-19,y-2,x,y-22,'#ffe8c8',1.5);line(c,x,y-22,x+19,y-2,'#ffe8c8',1.5)}c.restore()
 meter(c,'GOLDEN DROPS',s.score,18,'#ffd36f');text(c,'♥'.repeat(Math.max(0,s.life)),344,23,20,'#ffb6ad','right')
}
