import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#527155','#294337');box(c,12,42,316,303,'#b4cd8b33',12,'#abcda255');for(let x=0;x<7;x++)for(let y=0;y<6;y++){let px=ox+x*size,py=oy+y*size;circle(c,px,py,3,'#dbedbd25');}
 for(let i=0;i<s.dominos.length;i++){let d=s.dominos[i],x=ox+d.x*size,y=oy+d.y*size;
 if(i===s.dominos.length-1){glow(c,x,y,30,d.fallen?'#f5e57999':'#d9e29c44');for(let j=0;j<6;j++){let a=j*Math.PI/3;circle(c,x+Math.cos(a)*11,y+Math.sin(a)*11,7,d.fallen?'#f0d57c':'#a8bb8a')}circle(c,x,y,6,'#bc8c58');continue}
 if(d.fallen){let r=8*d.age+5;for(let j=0;j<5;j++){let a=j*Math.PI*2/5;circle(c,x+Math.cos(a)*r,y+Math.sin(a)*r,5*d.age+2,'#efc784')}circle(c,x,y,5,'#e5a84d')}
 c.save();c.translate(x,y);c.rotate(d.dir*Math.PI/2);let long=d.fallen?32:24,shift=d.fallen?d.age*7:0;box(c,-long/2+shift,-10,long,20,d.loose?'#e6cda1':'#8fae82',4,s.focus===i?'#fff7b0':'#5a7057');line(c,-4+shift,0,7+shift,0,'#534932',2);line(c,7+shift,0,2+shift,-4,'#534932',2);line(c,7+shift,0,2+shift,4,'#534932',2);c.restore();
 if(i===0)text(c,'START',x,y-22,'#f5e5b5','bold 8px system-ui')
 }
 box(c,80,372,180,46,s.running?'#688e79':'#d9dda5',10,'#f9edc0');text(c,s.running?'TIPPING…':s.failed?'TRY CHAIN AGAIN':'START CHAIN',170,394,s.running?'#edf7da':'#344f3f','bold 14px system-ui');
 text(c,s.failed?'CHAIN STOPPED: TURN ANOTHER TILE':s.won?'EVERY BLOOM OPEN':'TURN GOLDEN DOMINOES',170,22,s.failed?'#ffd5a1':'#e5eed2','bold 10px system-ui');
}
export default {id:'domino-garden',levels,init,step,pointer,key,render,edge:'#253d36',lowerScore:true,score:s=>s.rotations,metric:s=>s.rotations+' turns',hint:s=>s.running?'Follow the tipping chain…':'Tap gold tiles · arrows + Enter · Space starts',result:s=>s.rotations+' turns to bloom the garden!'};
