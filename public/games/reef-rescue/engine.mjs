import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,approach,rngRange,dist} from '../_action-kit/helpers.mjs'
export function create(seed){return {...basic(seed),x:180,y:100,oxygen:100,life:3,inv:0,fish:[],jelly:[],next:0,jn:1.3,facing:1}}
export function step(s,i,dt){
 if(s.done)return;tick(s,dt);s.inv=Math.max(0,s.inv-dt);let dx=Number(i.right)-Number(i.left),dy=Number(i.down)-Number(i.up);if(dx)s.x+=dx*180*dt;if(dy)s.y+=dy*165*dt;if(!dx&&!dy&&i.hold){dx=i.x-s.x;s.x=approach(s.x,i.x,200*dt);s.y=approach(s.y,i.y,200*dt)}if(dx)s.facing=Math.sign(dx);s.x=clamp(s.x,21,339);s.y=clamp(s.y,52,430);
 s.oxygen=clamp(s.oxygen+(s.y<104?39:-5.7)*dt,0,100);s.next-=dt;if(s.next<=0&&s.fish.length<7){s.fish.push({x:rngRange(s,25,335),y:rngRange(s,145,411),w:rngRange(s,-12,12),a:s.rng()*6.28});s.next=.62}
 s.jn-=dt;if(s.jn<=0){s.jelly.push({x:rngRange(s,30,330),y:486,dx:rngRange(s,-20,20),v:rngRange(s,27,52),a:s.rng()*6.28});s.jn=Math.max(.6,1.75-s.score*.04)}
 for(const f of s.fish){f.x=clamp(f.x+(f.w+Math.sin(s.time*3+f.a)*12)*dt,22,338);if(dist(s,f)<26){f.hit=true;s.score++;burst(s,f.x,f.y,'#ffdb91')}}
 s.fish=s.fish.filter(f=>!f.hit);for(const o of s.jelly){o.y-=o.v*dt;o.x=clamp(o.x+o.dx*dt,20,340);if(s.inv<=0&&dist(s,o)<23){s.life--;s.inv=1.4;burst(s,s.x,s.y,'#ffc0dd')}}
 s.jelly=s.jelly.filter(o=>o.y>118);
 if(s.score>=15)finish(s,true,'All tiny fish are safe');else if(s.life<=0||s.oxygen<=0)finish(s,false,s.oxygen<=0?'You ran out of air':'Too many jellyfish stings')
}
export function draw(c,s){gradient(c,'#5fc5cf','#113f69');dotField(c,-12,s.time,'#c4effb46');c.fillStyle='#b5f9e52f';c.fillRect(0,33,W,62);for(let j=0;j<6;j++){let x=j*65-25;line(c,x,100,x+90,100,'#dcfbea77',3)}
 for(let j=0;j<9;j++){let x=(j*47)%W;c.strokeStyle=j%2?'#da8676':'#6eae9d';c.lineWidth=5;c.beginPath();c.moveTo(x,H);c.quadraticCurveTo(x-14,H-34,x-9,H-50-(j*13)%25);c.stroke();line(c,x-3,H-24,x+18,H-50,c.strokeStyle,4)}
 for(const f of s.fish){c.save();c.translate(f.x,f.y);circle(c,0,0,9,'#f8d28b');c.beginPath();c.moveTo(-6,0);c.lineTo(-17,-8);c.lineTo(-17,8);c.closePath();c.fillStyle='#f88c76';c.fill();circle(c,4,-2,1.8,'#224761');c.restore()}
 for(const o of s.jelly){c.beginPath();c.arc(o.x,o.y,14,Math.PI,2*Math.PI);c.lineTo(o.x+14,o.y+5);c.lineTo(o.x-14,o.y+5);c.closePath();c.fillStyle='#ee9dd6';c.fill();for(let k=0;k<4;k++){const dx=-10+k*7;c.beginPath();c.moveTo(o.x+dx,o.y+4);c.quadraticCurveTo(o.x+dx+Math.sin(s.time*4+k)*9,o.y+13,o.x+dx,o.y+23);c.strokeStyle='#ffd1e1';c.lineWidth=2;c.stroke()}}
 const{x,y}=s;c.save();if(s.inv>0&&Math.floor(s.inv*10)%2)c.globalAlpha=.35;c.translate(x,y);c.scale(s.facing,1);rect(c,-19,-10,38,20,10,'#f3bc46','#f9e98d');rect(c,-3,-19,10,10,3,'#e5a63f');circle(c,8,0,7,'#174b79','#d5f9ff',2);line(c,-18,-4,-24,-10,'#f6d989',3);line(c,-18,4,-24,10,'#f6d989',3);c.restore()
 meter(c,'AIR',s.oxygen,100,'#84fff0');text(c,'♥'.repeat(Math.max(0,s.life)),345,23,18,'#ffc6e4','right');text(c,'↑ Surface to refill',180,80,10,'#efffff','center')
}
