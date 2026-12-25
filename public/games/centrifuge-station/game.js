import {clamp,circle,line,box,text,glow,background,dist} from '../physics-100-kit/kit.js?fx=1';
const TAU=Math.PI*2;
export const levels=[{name:'Spindle',fixed:[2,0,1,0,0,0,0,0],mass:[1,1,1,1,2,1,1,1]},{name:'Laboratory',fixed:[0,2,0,1,0,0,0,0],mass:[1,1,1,1,1,2,1,1]},{name:'Precision Rotor',fixed:[1,0,0,2,0,1,0,0],mass:[1,1,1,1,1,1,1,2]}];
export function init(i){return {i,l:levels[i],slots:Array(8).fill(false),angle:0,wobble:0,v:0,moves:0,sel:0,hold:0,won:false}}
export function imbalance(s){let x=0,y=0;for(let i=0;i<8;i++){let a=i*TAU/8,m=s.l.fixed[i]+(s.slots[i]?s.l.mass[i]:0);x+=m*Math.cos(a);y+=m*Math.sin(a)}return [x,y]}
export function toggle(s,i){if(!s.won){s.slots[i]=!s.slots[i];s.sel=i;s.moves++;s.hold=0}}
export function step(s,dt){let m=Math.hypot(...imbalance(s)),target=Math.min(14,m*3);s.v+=(target-s.wobble)*12*dt-s.v*4*dt;s.wobble+=s.v*dt;s.angle+=dt*(.25+m*.05);if(m<.001&&s.moves>0&&Math.abs(s.wobble)<.8){s.hold+=dt;if(s.hold>.8)s.won=true}else s.hold=0}
function pos(s,i){let a=i*TAU/8+s.angle;return [170+Math.cos(a)*104,220+Math.sin(a)*104]}
function pointer(s,t,p){if(t==='up'){let best=28,i=-1;for(let j=0;j<8;j++){let d=dist(p.x,p.y,...pos(s,j));if(d<best){i=j;best=d}}if(i>=0)toggle(s,i)}}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft'||k==='ArrowUp')s.sel=(s.sel+7)%8;if(k==='ArrowRight'||k==='ArrowDown')s.sel=(s.sel+1)%8;if(k==='Enter'||k===' ')toggle(s,s.sel)}
function render(c,s){background(c,'#71849e','#34445a');let off=s.wobble*Math.sin(s.angle*8);circle(c,170+off,220,140,'#293b53','#d0d7e4');circle(c,170,220,122,'#647b94','#a8bfce');circle(c,170,220,31,'#9fb4c3','#e5e5df');circle(c,170,220,11,'#354b62','#d8dfdf');
 let vec=imbalance(s),a=s.angle;let vx=vec[0]*Math.cos(a)-vec[1]*Math.sin(a),vy=vec[0]*Math.sin(a)+vec[1]*Math.cos(a);line(c,170,220,170+vx*13,220+vy*13,'#e3c18b',3);
 for(let i=0;i<8;i++){let [x,y]=pos(s,i);line(c,170,220,x,y,'#4a6077',3);circle(c,x,y,23,s.slots[i]?'#bdc8a1':'#859bb1',s.sel===i?'#fff1b8':'#c7d7dc');text(c,''+(s.l.fixed[i]+(s.slots[i]?s.l.mass[i]:0)),x,y-3,'#34475a','bold 14px system-ui');text(c,'+'+s.l.mass[i],x,y+11,'#4e6377','bold 9px system-ui')}
 box(c,60,389,220,12,'#27354a',5);box(c,60,389,220*(1-Math.min(1,Math.hypot(...vec)/6)) ,12,'#d5dda7',5);text(c,'VECTOR IMBALANCE '+Math.hypot(...vec).toFixed(1),170,418,'#e4e9de','bold 11px system-ui');text(c,s.hold>0?'BALANCED · STEADY':'TAP ROTOR WEIGHTS',170,28,'#e4e9de','bold 12px system-ui')
}
export default {id:'centrifuge-station',levels,init,step,pointer,key,render,edge:'#34445a',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' changes',hint:s=>'Tap a rotor socket · arrows + Enter',result:s=>s.moves+' changes to balance!'};
