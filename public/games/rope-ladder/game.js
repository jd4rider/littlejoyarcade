import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'Canopy',anchors:[[62,171],[163,162],[270,172]],len:82},{name:'High Rise',anchors:[[60,239],[167,217],[279,195]],len:88},{name:'Cloud Trail',anchors:[[53,179],[146,155],[235,168],[300,139]],len:83}];
const G=300;
export function init(i){return {i,l:levels[i],index:0,angle:-1.03,av:0,flight:null,won:false,leaps:0,miss:0}}
function pose(s){let [x,y]=s.l.anchors[s.index],r=s.l.len;return {x:x+Math.sin(s.angle)*r,y:y+Math.cos(s.angle)*r}}
export function release(s){if(s.flight||s.won||s.miss>0)return false;let b=pose(s),r=s.l.len;s.flight={...b,vx:Math.cos(s.angle)*r*s.av,vy:-Math.sin(s.angle)*r*s.av};s.leaps++;return true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.flight=null;s.angle=-1.03;s.av=0}return}
 if(!s.flight){s.av+=(-G/s.l.len*Math.sin(s.angle)-.015*s.av)*dt;s.angle+=s.av*dt;return}
 let b=s.flight;b.vy+=G*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;let [x,y]=s.l.anchors[s.index+1];let cy=y+s.l.len;
 if(dist(x,cy,b.x,b.y)<20){s.index++;s.flight=null;s.angle=-1.03;s.av=0;if(s.index===s.l.anchors.length-1)s.won=true;return}
 if(b.x<-15||b.x>355||b.y>430||b.y<20)s.miss=.5}
function pointer(s,t){if(t==='up')release(s)}function key(s,k,d,r){if(d&&!r&&(k===' '||k==='Enter'))release(s)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#9fbfc7','#2d6c70');p.ell(286,46,24,24,'#f6e4b0');p.mountains();p.hills(['#648f81','#3d7b66','#2b605d'],[259,322,382]);for(let i=0;i<9;i++)p.pine(10+i*41,438,51+(i*17)%58,'#2b514e');p.poly([[0,0],[340,0],[340,23],[0,36]],'#503f36');for(let i=0;i<9;i++){let x=17+i*40;p.line([[x,12],[x-5,39]],'#785b44',4);p.ell(x-4,32,19,10,'#59875b')}
 for(let i=0;i<s.l.anchors.length;i++){let [x,y]=s.l.anchors[i];p.rope(x,5,x,y);p.sphere(x,y,8,'#ffdfac','#bd955b','#80543c');if(i===s.index){let q=pose(s);p.rope(x,y,q.x,q.y);p.ell(q.x,q.y,8,8,'#785a3d','#f7d29d',2)}else{let cy=y+s.l.len;p.rope(x,y,x,cy);p.ell(x,cy,14,14,'#285a5c99',i===s.index+1?'#ffe4a1':'#92ccbd',2.8);p.ell(x,cy,9,9,null,'#c8eece',1);p.text(i<s.index?'✓':i===s.index+1?'NEXT':'+',x,cy,9,i===s.index+1?'#ffe59a':'#bcdad0')}}
 const b=s.flight||pose(s);if(!s.flight){let vx=Math.cos(s.angle)*s.l.len*s.av,vy=-Math.sin(s.angle)*s.l.len*s.av;for(let j=0;j<11;j++){let t=j*.074;p.ell(b.x+vx*t,b.y+vy*t+G*t*t/2,2.2,2.2,'#fff4c4a0')}}
 c.save();c.translate(b.x,b.y);c.rotate(s.flight?Math.atan2(s.flight.vy,s.flight.vx||1)*.12:s.angle*.34);p.shadow(0,16,11,4);p.line([[-5,-3],[-11,-13],[-7,-18]],'#e9b97f',3);p.line([[5,-3],[11,-13],[7,-18]],'#e9b97f',3);p.box(-7,1,14,17,5,p.grad(-7,1,7,18,[[0,'#f8c080'],[.5,'#d9875f'],[1,'#975643']]),'#713d3a');p.line([[-4,16],[-8,26]],'#526877',4);p.line([[4,16],[9,26]],'#526877',4);p.box(-12,24,8,5,2,'#5a423b');p.box(7,24,8,5,2,'#5a423b');p.sphere(0,-6,10,'#ffe8c0','#e4b58a','#a77b5e','#f9d8ae');p.ell(-3,-7,1.3,1.6,'#4f483c');p.ell(4,-7,1.3,1.6,'#4f483c');p.poly([[-10,-9],[-8,-17],[2,-19],[10,-12],[8,-9]],'#ba6c4f','#644039');p.line([[-10,-9],[11,-9]],'#efb37f',2);c.restore();
 p.badge('RING '+(s.index+1)+' / '+s.l.anchors.length,170,25,154);if(s.miss>0)p.badge('MISSED · BACK TO LAST ROPE',170,51,226,'#ffdfae');
}
export default {id:'rope-ladder',levels,init,step,pointer,key,render,edge:'#233b43',lowerScore:true,score:s=>s.leaps,metric:s=>s.leaps+' leaps',hint:s=>s.flight?'In the air…':'Tap or Space to leap from the swing',result:s=>s.leaps+' leaps through the ropes!'};
