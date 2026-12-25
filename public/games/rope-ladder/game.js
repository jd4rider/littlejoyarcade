import {W,H,clamp,dist,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#668c8c','#24464f');for(let i=0;i<7;i++){let y=365+i*11;line(c,0,y,340,y+12,'#aac7be15',1)}for(let i=0;i<s.l.anchors.length;i++){let [x,y]=s.l.anchors[i];line(c,x,0,x,y,'#c9b98b88',2);circle(c,x,y,8,'#f2c984','#65533c');if(i===s.index){let p=pose(s);line(c,x,y,p.x,p.y,'#ead0a0',3);circle(c,p.x,p.y,7,'#c18f68','#fae1b4')}else{let cy=y+s.l.len;line(c,x,y,x,cy,i<s.index?'#9cbaab66':'#e8d5a488',2);glow(c,x,cy,31,i===s.index+1?'#ffe59a66':'#d4ede633');circle(c,x,cy,13,'#283e44',i===s.index+1?'#ffe59a':'#a7cbbf');text(c,i<s.index?'✓':i===s.index+1?'NEXT':'+',x,cy,i===s.index+1?'#ffe59a':'#bcdad0','bold 8px system-ui')}}
 const b=s.flight||pose(s);if(!s.flight){let vx=Math.cos(s.angle)*s.l.len*s.av,vy=-Math.sin(s.angle)*s.l.len*s.av;for(let i=0;i<11;i++){let t=i*.074;circle(c,b.x+vx*t,b.y+vy*t+G*t*t/2,2.2,'#ffffff88')}}
 glow(c,b.x,b.y,27,'#fff1bb33');circle(c,b.x,b.y,10,'#f1d9a4','#9c7153');circle(c,b.x-2,b.y-1,1.4,'#6f563d');circle(c,b.x+3,b.y-1,1.4,'#6f563d');box(c,b.x-7,b.y+6,14,12,'#ef996d',4);
 text(c,'RING '+(s.index+1)+' / '+s.l.anchors.length,170,25,'#ededd4','bold 13px system-ui');if(s.miss>0)text(c,'MISSED · BACK TO LAST ROPE',170,47,'#ffdbad','bold 11px system-ui');
}
export default {id:'rope-ladder',levels,init,step,pointer,key,render,edge:'#233b43',lowerScore:true,score:s=>s.leaps,metric:s=>s.leaps+' leaps',hint:s=>s.flight?'In the air…':'Tap or Space to leap from the swing',result:s=>s.leaps+' leaps through the ropes!'};
