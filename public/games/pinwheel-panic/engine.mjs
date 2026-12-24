import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,rngRange,star} from '../_action-kit/helpers.mjs'
const cx=180,cy=255,R=68,COL=['#ffd86b','#fe8ea7','#72e5cf','#94a6ff'],MARK=['◆','●','▲','■'],norm=a=>((a%TAU)+TAU)%TAU
export function create(seed){return {...basic(seed),angle:-Math.PI/4,lives:4,next:.5,sparks:[],combo:0}}
export function step(s,i,dt){if(s.done)return;tick(s,dt);if(i.hold)s.angle=Math.atan2(i.y-cy,i.x-cx)-Math.PI/4;let d=Number(i.right)-Number(i.left);s.angle+=d*2.7*dt;s.next-=dt;if(s.next<=0){s.sparks.push({ang:rngRange(s,-Math.PI,Math.PI),r:250,k:Math.floor(s.rng()*4)});s.next=Math.max(.63,1.23-s.score*.02)}
 for(const o of s.sparks){o.r-=(90+s.score*1.6)*dt;if(o.r<=R+6&&!o.hit){o.hit=true;const k=Math.floor(norm(o.ang-s.angle)/(TAU/4));const x=cx+Math.cos(o.ang)*R,y=cy+Math.sin(o.ang)*R;if(k===o.k){s.score++;s.combo++;burst(s,x,y,COL[k])}else{s.lives--;s.combo=0;burst(s,x,y,'#f79994')}}}
 s.sparks=s.sparks.filter(o=>!o.hit);if(s.score>=24)finish(s,true,'The crystal shines clear');else if(s.lives<=0)finish(s,false,'The crystal needs a new shield')
}
export function draw(c,s){gradient(c,'#4c386f','#1a2347');dotField(c,15,s.time,'#b7d0f53c');for(let j=0;j<4;j++){circle(c,cx,cy,84+j*44,null,'#dad2ff1c',1)}
 for(let k=0;k<4;k++){let a=s.angle+k*TAU/4;c.beginPath();c.arc(cx,cy,R,a+.035,a+TAU/4-.035);c.arc(cx,cy,29,a+TAU/4-.035,a+.035,true);c.closePath();c.fillStyle=COL[k];c.fill();let u=a+TAU/8;text(c,MARK[k],cx+Math.cos(u)*48,cy+Math.sin(u)*48,18,'#25314e','center')}
 circle(c,cx,cy,20,'#e4dff8','#fff5c8',2);star(c,cx,cy,14,'#a8c6f6',s.time*.5);circle(c,cx,cy,7,'#fef9d7');
 for(const o of s.sparks){let x=cx+Math.cos(o.ang)*o.r,y=cy+Math.sin(o.ang)*o.r;line(c,x,y,x+Math.cos(o.ang)*26,y+Math.sin(o.ang)*26,COL[o.k]+'88',5);circle(c,x,y,13,COL[o.k],'#ffffff9c',1.3);text(c,MARK[o.k],x,y,13,'#25314e','center')}
 meter(c,'MATCHED SPARKS',s.score,24,'#b7f6cf');text(c,'♥'.repeat(Math.max(0,s.lives)),345,23,18,'#f7a6b3','right');text(c,'Rotate to match the symbol',180,435,12,'#d5d9f6','center')
}
