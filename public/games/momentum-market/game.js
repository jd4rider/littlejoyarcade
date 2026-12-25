import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Small Delivery',target:255,w:40,mass:2},{name:'Produce Stall',target:295,w:37,mass:4},{name:'Book Depot',target:238,w:29,mass:3}];
const masses=[1,2,4],drag=72;
export function init(i){return {i,l:levels[i],mass:1,push:40,x:37,y:159,v:0,u:0,attempts:0,phase:'ready',won:false,miss:0,dragging:false}}
export function choose(s,m,p=s.push){if(s.phase==='ready'){s.mass=clamp(m,0,2);s.push=clamp(p,15,90)}}
export function launch(s){if(s.phase!=='ready')return false;s.x=37;s.y=159;s.v=s.push*2.4;s.u=0;s.phase='rolling';s.attempts++;return true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.phase='ready';s.x=37;s.y=159;s.v=s.u=0}return}if(s.phase==='ready')return;
 if(s.phase==='rolling'){s.x+=s.v*dt;s.v=Math.max(0,s.v-8*dt);if(s.v===0&&s.x+44<s.y){s.miss=.8;return}if(s.x+44>=s.y){let m=masses[s.mass],n=s.l.mass,V=s.v;s.u=2*m/(m+n)*V;s.v=(m-n)/(m+n)*V;s.x=s.y-44;s.phase='impact'}}
 else if(s.phase==='impact'){s.x+=s.v*dt;s.v+=(-Math.sign(s.v)*16)*dt;if(Math.abs(s.v)<1)s.v=0;s.y+=s.u*dt;s.u=Math.max(0,s.u-drag*dt);if(s.u===0||s.y>331){s.won=Math.abs(s.y-s.l.target)<s.l.w/2;if(!s.won)s.miss=.85;return}}
}
function pointer(s,t,p){if(s.phase!=='ready')return;if(t==='down'&&p.y<300)s.dragging=true;if(s.dragging&&(t==='down'||t==='move'))choose(s,s.mass,clamp((p.x-30)/3.1,15,90));if(t==='up'){if(!s.dragging){if(p.y>396)launch(s);else if(p.y>340)choose(s,clamp(Math.floor((p.x-20)/100),0,2))}s.dragging=false}if(t==='cancel')s.dragging=false}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')choose(s,(s.mass+2)%3);if(k==='ArrowRight')choose(s,(s.mass+1)%3);if(k==='ArrowUp')choose(s,s.mass,s.push+4);if(k==='ArrowDown')choose(s,s.mass,s.push-4);if(k===' '||k==='Enter')launch(s)}
function render(c,s){background(c,'#a69673','#453d33');box(c,18,66,304,252,'#c9b28122',11,'#e7d4a666');for(let y=80;y<300;y+=34)line(c,25,y,315,y,'#ebdabc22',1);
 line(c,14,250,326,250,'#513f35',8);line(c,15,250,326,250,'#c6ad8d',3);for(let x=20;x<320;x+=17)line(c,x,250,x-5,263,'#725949',2);
 box(c,s.l.target-s.l.w/2,257,s.l.w,14,'#d0d49f',4,'#edf0be');text(c,'STOP',s.l.target,281,'#ffedc3','bold 10px system-ui');
 function cart(x,m,col){box(c,x-22,224,44,23,col,6,'#f3d2a5');circle(c,x-13,248,6,'#463b36','#d0ab8b');circle(c,x+13,248,6,'#463b36','#d0ab8b');text(c,m+' kg',x,235,'#4e4438','bold 11px system-ui')}cart(s.x,masses[s.mass],'#c79167');cart(s.y,s.l.mass,'#a5ba91');
 if(s.phase==='ready'){line(c,36,169,36+s.push*2.6,169,'#e5cf9b',5);circle(c,36+s.push*2.6,169,10,'#e5cf9b','#84694d');text(c,'DRAG PUSH METER',170,137,'#f4e5bd','bold 11px system-ui')}
 for(let i=0;i<3;i++){let x=70+i*100;box(c,x-44,350,88,32,s.mass===i?'#e8ce93':'#a59074',6,'#f1dbad');text(c,masses[i]+' kg',x,366,'#514535','bold 13px system-ui')}
 box(c,91,402,158,29,'#e8ce93',7);text(c,'RELEASE CART',170,417,'#514535','bold 12px system-ui');text(c,s.miss>0?'MISSED · TRY A DIFFERENT PUSH':'PUSH '+Math.round(s.push)+'%',170,29,'#f1e1bb','bold 12px system-ui')
}
export default {id:'momentum-market',levels,init,step,pointer,key,render,edge:'#453d33',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' pushes',hint:s=>s.phase==='ready'?'Choose mass and push · Space releases':'Watch momentum transfer…',result:s=>s.attempts+' pushes to the stop zone!'};
