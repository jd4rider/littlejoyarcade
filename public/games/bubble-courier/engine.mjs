import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,rngRange} from '../_action-kit/helpers.mjs'
export function create(seed){return {...basic(seed),x:103,y:230,vy:-15,gates:[],next:0,life:3,inv:0,held:false,lastGap:230}}
export function step(s,i,dt){
 if(s.done)return;tick(s,dt);s.inv=Math.max(0,s.inv-dt);s.held=i.hold||i.action||i.down;s.vy=clamp(s.vy+(s.held?250:-210)*dt,-123,137);s.y+=s.vy*dt;
 if(s.y<36||s.y>427){s.y=clamp(s.y,36,427);s.vy*= -.55;if(!s.inv){s.life--;s.inv=1.35;burst(s,s.x,s.y,'#f9ccd5')}}
 s.next-=dt;if(s.next<=0){s.lastGap=clamp(s.lastGap+rngRange(s,-90,90),90,370);s.gates.push({x:390,y:s.lastGap,gap:Math.max(63,104-s.score*1.2),hit:false,passed:false});s.next=1.4}
 for(const g of s.gates){let old=g.x;g.x-=(118+s.score*1.6)*dt;let overlap=Math.abs(g.x-s.x)<29;
 if(overlap&&Math.abs(g.y-s.y)>g.gap-20&&!g.hit){g.hit=true;if(!s.inv){s.life--;s.inv=1.35;burst(s,s.x,s.y,'#ffc5e2')}}
 if(!g.passed&&old>=s.x&&g.x<s.x){g.passed=true;if(!g.hit){s.score++;burst(s,s.x,s.y,'#f9edba')}}
 }s.gates=s.gates.filter(g=>g.x>-35);
 if(s.score>=18)finish(s,true,'Parcel delivered intact');else if(s.life<=0)finish(s,false,'The glasshouse needs another delivery')
}
export function draw(c,s){gradient(c,'#8ba0db','#efd2e4');dotField(c,0,s.time,'#fff7f078');for(let j=0;j<6;j++){let x=((j*92-s.time*25)%W+W)%W;rect(c,x,0,4,H,1,'#a4b7d17d');line(c,x,65,x+80,20,'#fff4fa42',2)}
 for(const g of s.gates){const x=g.x,y=g.y,a=y-g.gap,b=y+g.gap;rect(c,x-13,0,26,a,6,'#287f8cb0','#f0f4fe9c');rect(c,x-13,b,26,H-b,6,'#287f8cb0','#f0f4fe9c');line(c,x-11,a,x+11,a,'#f5ffdf',4);line(c,x-11,b,x+11,b,'#f5ffdf',4);for(let j=0;j<6;j++){let yy=j*70+15;if(yy<a-15||yy>b+15){circle(c,x-18,yy,9,'#7cb7a1');circle(c,x+16,yy+12,8,'#8dc6b0')}}}
 c.save();if(s.inv&&Math.floor(s.inv*14)%2)c.globalAlpha=.35;circle(c,s.x,s.y,21,'#c7f8f24d','#eafffd',2.5);c.beginPath();c.arc(s.x,s.y,17,Math.PI,Math.PI*1.5);c.strokeStyle='#fff';c.lineWidth=3;c.stroke();rect(c,s.x-9,s.y-5,18,15,3,'#e9b277','#fce8c5');line(c,s.x,s.y-5,s.x,s.y+9,'#f8e1b0',3);c.restore()
 meter(c,'ARCHES CLEARED',s.score,18,'#f7e4ba');text(c,'♥'.repeat(Math.max(0,s.life)),345,23,18,'#aa507d','right');text(c,s.held?'▼ Sinking':'▲ Floating',103,s.y+32,11,'#4c456d','center')
}
