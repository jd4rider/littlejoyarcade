import {clamp,circle,line,box,text,glow,background,dist} from '../physics-100-kit/kit.js?fx=1';
export const levels=[
{name:'Iron Garden',start:[62,345],dock:[280,79],obstacles:[[175,221,35]],route:[[95,270],[108,180],[200,117],[280,79]]},
{name:'Copper Arch',start:[52,340],dock:[285,70],obstacles:[[118,220,37],[230,183,31]],route:[[46,155],[125,111],[285,70]]},
{name:'North Star',start:[58,350],dock:[284,76],obstacles:[[90,238,33],[189,165,38],[272,275,31]],route:[[167,329],[161,251],[126,159],[119,90],[284,76]]}];
export function init(i){let l=levels[i];return {i,l,x:l.start[0],y:l.start[1],vx:0,vy:0,mx:l.start[0],my:l.start[1],pol:1,started:false,time:0,won:false,held:false}}
export function magnet(s,x,y){s.mx=clamp(x,17,323);s.my=clamp(y,42,390);s.started=true}
export function step(s,dt){if(!s.started||s.won)return;s.time+=dt;let dx=s.mx-s.x,dy=s.my-s.y,d=Math.hypot(dx,dy),a=Math.min(250,1050/(d+9));if(d<20)a*=d/20;s.vx+=(d?dx/d*a*s.pol:0)*dt;s.vy+=(d?dy/d*a*s.pol:0)*dt;
 // Viscous tabletop motion: stronger close to magnet, slow farther away.
 s.vx*=Math.pow(.18,dt);s.vy*=Math.pow(.18,dt);s.x=clamp(s.x+s.vx*dt,14,326);s.y=clamp(s.y+s.vy*dt,38,390);
 for(let [x,y,r] of s.l.obstacles){let dx=s.x-x,dy=s.y-y,m=Math.hypot(dx,dy);if(m<r+10&&m>0){let ux=dx/m,uy=dy/m;s.x=x+ux*(r+10);s.y=y+uy*(r+10);let dot=s.vx*ux+s.vy*uy;if(dot<0){s.vx-=dot*ux*1.15;s.vy-=dot*uy*1.15}}}
 if(dist(s.x,s.y,...s.l.dock)<16)s.won=true;
}
function pointer(s,t,p){if(t==='down'){if(p.y>402){s.pol*=-1;return}s.held=true;magnet(s,p.x,p.y)}if(t==='move'&&s.held)magnet(s,p.x,p.y);if(t==='up'||t==='cancel')s.held=false}
function key(s,k,d){if(!d)return;if(k===' '||k==='Enter'){s.pol*=-1;return}let x=s.mx+(+(k==='ArrowRight')-+(k==='ArrowLeft'))*14,y=s.my+(+(k==='ArrowDown')-+(k==='ArrowUp'))*14;magnet(s,x,y)}
function render(c,s){background(c,'#776284','#33344d');box(c,8,33,324,365,'#4c526d',14,'#d9bbd8');for(let i=0;i<12;i++)for(let j=0;j<11;j++)circle(c,20+27*i,50+30*j,.8,'#dfd5e544');
 for(let [x,y,r] of s.l.obstacles){glow(c,x,y,r*1.5,'#211f4066');circle(c,x,y,r,'#77758a','#c5b1c8');for(let k=0;k<6;k++){let a=k*Math.PI/3;circle(c,x+Math.cos(a)*(r-6),y+Math.sin(a)*(r-6),2,'#514d67')}}
 let [x,y]=s.l.dock;glow(c,x,y,50,'#e6c0e67c');circle(c,x,y,18,'#2d4e60','#f2d0d9');circle(c,x,y,9,'#aedbe0');text(c,'DOCK',x,y+29,'#ede6e9','bold 10px system-ui');
 for(let r=22;r<61;r+=13)circle(c,s.mx,s.my,r,'#0000',s.pol===1?'#eab5c838':'#adbdfb38');
 box(c,s.mx-13,s.my-11,26,22,s.pol===1?'#e587a4':'#8eabe6',5,'#fae3e5');text(c,s.pol===1?'+':'−',s.mx,s.my,'#46384e','bold 17px system-ui');
 const g=c.createRadialGradient(s.x-4,s.y-4,1,s.x,s.y,10);g.addColorStop(0,'#f6faf6');g.addColorStop(.7,'#b9c1d6');g.addColorStop(1,'#5c6b89');circle(c,s.x,s.y,9,g,'#535d7b');
 box(c,88,405,164,28,s.pol===1?'#edb3c9':'#a7b7ee',8);text(c,s.pol===1?'ATTRACT + · TAP TO FLIP':'REPEL − · TAP TO FLIP',170,419,'#33344d','bold 11px system-ui');
 text(c,'MAGNETIC FIELD',170,18,'#f3e2ed','bold 12px system-ui')
}
export default {id:'compass-coil',levels,init,step,pointer,key,render,edge:'#33344d',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>Math.floor(s.time)+' sec',hint:s=>'Drag magnet to guide the bead · Space flips polarity',result:s=>Math.ceil(s.time)+' seconds to dock!'};
