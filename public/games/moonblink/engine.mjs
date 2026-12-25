import {W,H,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,star} from '../_action-100-kit/helpers.mjs'
const pos=k=>({x:48+(k%5)*66,y:96+Math.floor(k/5)*60})
function mote(s){let opts=[];for(let k=0;k<30;k++)if(k!==s.tile)opts.push(k);s.mote=opts[Math.floor(s.rng()*opts.length)]}
function hazard(s){s.axis=s.round%2;s.row=Math.floor(s.rng()*(s.axis?5:6));s.phase=0;s.round++}
export function create(seed){let s={...basic(seed),tile:27,mote:0,axis:0,row:0,phase:0,round:0,cd:0,lives:4,inv:0};mote(s);hazard(s);return s}
export function danger(s,k){return (s.axis?k%5:Math.floor(k/5))===s.row}
export function step(s,i,dt){if(s.done)return;tick(s,dt);s.cd=Math.max(0,s.cd-dt);s.inv=Math.max(0,s.inv-dt);s.phase+=dt*(.58+s.score*.013);if(s.phase>1)hazard(s)
 if(!s.cd){let x=s.tile%5,y=Math.floor(s.tile/5),next=s.tile;if(i.left)x--;else if(i.right)x++;else if(i.up)y--;else if(i.down)y++;if(x>=0&&x<5&&y>=0&&y<6)next=y*5+x;
 if(i.pressed&&!i.action){for(let k=0;k<30;k++){let p=pos(k);if(Math.abs(p.x-i.x)<31&&Math.abs(p.y-i.y)<28&&Math.abs(k%5-s.tile%5)+Math.abs(Math.floor(k/5)-Math.floor(s.tile/5))===1)next=k}}
 if(next!==s.tile){s.tile=next;s.cd=.12}if(s.tile===s.mote){s.score++;let p=pos(s.tile);burst(s,p.x,p.y,'#e6f6ad');mote(s)}}
 if(s.phase>.67&&danger(s,s.tile)&&!s.inv){s.lives--;s.inv=1;let p=pos(s.tile);burst(s,p.x,p.y,'#ffb4ca')}
 if(s.score>=20)finish(s,true,'All moon motes gathered');else if(s.lives<=0)finish(s,false,'The moonlight caught up')
}
export function draw(c,s){gradient(c,'#4d5895','#252b55');dotField(c,0,s.time,'#c6d4ff55');for(let k=0;k<30;k++){let p=pos(k),d=danger(s,k);rect(c,p.x-30,p.y-27,60,54,7,d?(s.phase>.67?'#f0bfd2':'#916c9d'):'#586897',d?'#ffe0dd':'#7989b9');if(d&&s.phase<.67)text(c,'!',p.x,p.y,16,'#f5b8c2','center');if(k===s.mote)star(c,p.x,p.y,13,'#feefab',s.time)}let p=pos(s.tile);c.save();if(s.inv&&Math.floor(s.inv*10)%2)c.globalAlpha=.5;circle(c,p.x,p.y,15,'#c4edff','#f0fcff',2);circle(c,p.x+4,p.y-3,9,'#94b5dc');c.restore();meter(c,'LIGHT WARNING',s.phase,1,'#ffc3d3');text(c,'♥'.repeat(Math.max(0,s.lives)),345,23,17,'#ffc9d3','right');text(c,'Blink only to neighboring tiles',180,434,12,'#ecebff','center')}
