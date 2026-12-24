import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,approach,star,rngRange} from '../_action-kit/helpers.mjs'
const lanes=[68,180,292]
export function create(seed){return {...basic(seed),x:180,y:360,lane:1,items:[],next:0,life:3,inv:0,keyDir:0}}
export function step(s,i,dt){
 if(s.done)return;tick(s,dt);s.inv=Math.max(0,s.inv-dt);if(i.hold||i.pressed)s.lane=clamp(Math.floor(i.x/120),0,2);let d=Number(i.right)-Number(i.left);if(d&&s.keyDir!==d)s.lane=clamp(s.lane+d,0,2);s.keyDir=d;s.x=approach(s.x,lanes[s.lane],460*dt);
 s.next-=dt;if(s.next<=0){const lane=Math.floor(s.rng()*3);s.items.push({lane,y:-25,flake:true});if(s.time>2){const others=[0,1,2].filter(j=>j!==lane);s.items.push({lane:others[Math.floor(s.rng()*2)],y:-25,flake:false,tree:s.rng()>.4})}s.next=Math.max(.38,.84-s.score*.01)}
 const speed=150+s.score*2.7;for(const o of s.items){let prev=o.y;o.y+=speed*dt;if(!o.hit&&prev<s.y&&o.y>=s.y){o.hit=true;if(Math.abs(s.x-lanes[o.lane])<27){if(o.flake){s.score++;burst(s,s.x,s.y,'#e5fbff')}else if(s.inv<=0){s.life--;s.inv=1.15;burst(s,s.x,s.y,'#b5c4d5')}}}}
 s.items=s.items.filter(o=>o.y<493);if(s.score>=25)finish(s,true,'Your snowball made it');else if(!s.life)finish(s,false,'The pines got in the way')
}
function tree(c,x,y){rect(c,x-4,y-1,8,20,2,'#876e69');for(let j=0;j<3;j++){c.beginPath();c.moveTo(x,y-36+j*12);c.lineTo(x-18+j*-3,y-7+j*11);c.lineTo(x+18+j*3,y-7+j*11);c.closePath();c.fillStyle=j%2?'#3f8c87':'#256a73';c.fill();line(c,x-10,y-18+j*11,x+10,y-18+j*11,'#d8f0ef',4)}}
export function draw(c,s){gradient(c,'#91b6cb','#e6f2f1');for(let x of[0,116,236,350]){c.fillStyle='#b0d1db';c.fillRect(x,0,10,H)}
 for(let j=0;j<14;j++){let y=(j*36+s.time*130)%H;line(c,18,y,342,y+3,'#ffffff9b',2)}for(let j=0;j<8;j++){let y=(j*71+s.time*185)%H;circle(c,7,y,3,'#ffffff');circle(c,354,y+10,3,'#eefeff')}
 for(const o of s.items){const x=lanes[o.lane],y=o.y;if(o.flake){circle(c,x,y,12,'#c9e9ff','#fff',2);for(let j=0;j<6;j++)line(c,x,y,x+Math.cos(j*Math.PI/3)*9,y+Math.sin(j*Math.PI/3)*9,'#5aa8c5',2)}else if(o.tree)tree(c,x,y);else{circle(c,x,y,18,'#7898a5');circle(c,x-5,y-7,13,'#d3e8e9')}}
 const R=16+s.score*.28;c.save();if(s.inv&&Math.floor(s.inv*12)%2)c.globalAlpha=.4;circle(c,s.x+4,s.y+8,R,'#6c9fac65');circle(c,s.x,s.y,R,'#f7ffff','#a6d9e6',2);for(let j=0;j<5;j++){let a=s.time*5+j*1.25;circle(c,s.x+Math.cos(a)*R*.55,s.y+Math.sin(a)*R*.55,3,'#c5e5ec')}c.restore();meter(c,'SNOWFLAKES',s.score,25,'#d3faff');text(c,'♥'.repeat(Math.max(0,s.life)),345,23,18,'#d66c83','right')
}
