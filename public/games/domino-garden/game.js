import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
const directions=[[1,0],[0,1],[-1,0],[0,-1]],ox=33,oy=65,size=45;
export const levels=[
 {name:'Bud Walk',path:[[0,0],[1,0],[2,0],[2,1],[2,2],[3,2],[4,2],[4,3]],loose:[1,2,4,5,6]},
 {name:'Garden Bend',path:[[0,3],[1,3],[1,2],[1,1],[2,1],[3,1],[3,2],[4,2],[5,2],[5,3],[5,4]],loose:[1,2,3,5,6,8,9]},
 {name:'Bloom Maze',path:[[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[1,3],[1,4],[2,4],[3,4],[3,3],[4,3],[5,3],[5,4],[5,5]],loose:[1,2,4,5,6,8,9,10,12,13]}
];
function direction(a,b){return directions.findIndex(([x,y])=>a[0]+x===b[0]&&a[1]+y===b[1])}
export function init(i){let l=levels[i],dominos=l.path.map((p,j)=>{let next=l.path[j+1],correct=next?direction(p,next):0,loose=l.loose.includes(j);return {x:p[0],y:p[1],dir:loose?(correct+j%3+1)%4:correct,correct,loose,fallen:false,age:0}});return {i,l,dominos,running:false,clock:0,index:-1,won:false,failed:false,rotations:0,focus:l.loose[0]}}
export function rotate(s,i){if(s.running||s.won||!s.dominos[i]?.loose)return false;if(s.failed){for(let d of s.dominos){d.fallen=false;d.age=0}s.failed=false}s.dominos[i].dir=(s.dominos[i].dir+1)%4;s.rotations++;return true}
export function start(s){if(s.running||s.won)return false;for(let d of s.dominos){d.fallen=false;d.age=0}s.failed=false;s.index=0;s.dominos[0].fallen=true;s.running=true;s.clock=0;return true}
export function step(s,dt){for(let d of s.dominos)if(d.fallen)d.age=Math.min(1,d.age+dt*4);if(!s.running)return;s.clock+=dt;if(s.clock<.19)return;s.clock=0;const cur=s.dominos[s.index];let [dx,dy]=directions[cur.dir];let next=s.dominos.findIndex(d=>d.x===cur.x+dx&&d.y===cur.y+dy&&!d.fallen);if(next<0){s.running=false;s.failed=true;return}let d=s.dominos[next];d.fallen=true;s.index=next;if(next===s.dominos.length-1){s.running=false;if(s.dominos.every(d=>d.fallen))s.won=true;else s.failed=true}}
function hit(p){return [Math.round((p.x-ox)/size),Math.round((p.y-oy)/size)]}
function pointer(s,t,p){if(t!=='up')return;if(p.y>365){start(s);return}let [x,y]=hit(p),i=s.dominos.findIndex(d=>d.x===x&&d.y===y);if(i>=0){rotate(s,i);s.focus=i}}
function key(s,k,d,r){if(!d||r)return;const a=s.l.loose;let j=a.indexOf(s.focus);if(k==='ArrowLeft'||k==='ArrowUp')s.focus=a[(j+a.length-1)%a.length];if(k==='ArrowRight'||k==='ArrowDown')s.focus=a[(j+1)%a.length];if(k==='Enter')rotate(s,s.focus);if(k===' ')start(s)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#93b98b','#3f7157');p.bevel(12,42,312,303,5,'#b7d39e','#76a36e','#4c7253','#365a4e');for(let x=0;x<7;x++)for(let y=0;y<6;y++){let px=ox+x*size,py=oy+y*size;p.ell(px,py,17,11,'#96bb7f49');p.ell(px,py,2,2,'#d8e7b79e')}
 for(let i=0;i<10;i++){p.flower(19+i*34,351-(i%3)*3,.72,i%2?'#f5c8c8':'#ffe7a5')}
 for(let i=0;i<s.dominos.length;i++){let d=s.dominos[i],x=ox+d.x*size,y=oy+d.y*size;
  if(i===s.dominos.length-1){const open=s.won?1:d.fallen?Math.max(.35,d.age):.22;for(let j=0;j<6;j++){let a=j*Math.PI/3,rx=x+Math.cos(a)*11*open,ry=y+Math.sin(a)*11*open;p.ell(rx,ry,7*open+2,6*open+2,d.fallen?'#ffe3a1':'#abc889','#6c965e')}p.sphere(x,y,5,d.fallen?'#fff2a6':'#dbd78d',d.fallen?'#d5a855':'#9da86c','#618052');continue}
  // A projected slab tips around its planted bottom edge. The direction
  // arrows remain readable in their original grid slots as the chain falls.
  const [dx,dy]=directions[d.dir],tilt=d.fallen?Math.PI*.5*Math.min(1,d.age):0,travel=Math.sin(tilt)*25,rise=Math.cos(tilt)*25,ax=dx*travel,ay=dy*travel-rise,bx=-dy*9+dx*4,by=dx*6;
  p.shadow(x+ax*.35,y+Math.max(0,ay)*.35,14,7);
  const light=d.loose?'#f4dba7':'#c4e2a1',face=d.loose?'#c79d67':'#82ac79',dark=d.loose?'#916541':'#507d5e';
  p.poly([[x-bx,y-by],[x+bx,y+by],[x+bx+ax,y+by+ay],[x-bx+ax,y-by+ay]],p.grad(x,y,x+ax+1,y+ay+1,[[0,dark],[.36,face],[1,light]]),s.focus===i?'#fff4b5':'#4c674c',s.focus===i?2:1.1);
  p.poly([[x-bx+ax,y-by+ay],[x+bx+ax,y+by+ay],[x+bx+ax+3,y+by+ay-3],[x-bx+ax+3,y-by+ay-3]],light,'#6e895c');
  c.save();c.translate(x,y);c.rotate(d.dir*Math.PI/2);p.line([[-6,0],[8,0],[3,-4]],'#4c513a',2.2);p.line([[8,0],[3,4]],'#4c513a',2.2);c.restore();
  if(i===0)p.text('START',x,y-31,8,'#fff2b9');
 }
 p.bevel(80,372,175,41,5,s.running?'#9fb9a1':'#f3e4a6',s.running?'#6d9c83':'#cbd588','#537d55');p.text(s.running?'TIPPING…':s.failed?'TRY CHAIN AGAIN':'START CHAIN',167,392,14,s.running?'#f6ffe6':'#345337');
 p.badge(s.failed?'CHAIN STOPPED · TURN A TILE':s.won?'EVERY BLOOM OPEN':'TURN GOLDEN DOMINOES',170,20,240,s.failed?'#ffd5a1':'#e5eed2');
}
export default {id:'domino-garden',levels,init,step,pointer,key,render,edge:'#253d36',lowerScore:true,score:s=>s.rotations,metric:s=>s.rotations+' turns',hint:s=>s.running?'Follow the tipping chain…':'Tap gold tiles · arrows + Enter · Space starts',result:s=>s.rotations+' turns to bloom the garden!'};
