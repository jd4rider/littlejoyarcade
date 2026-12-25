import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Meadow Glow',rings:[[112,320],[225,230],[164,117]],wind:6},{name:'Cliff Air',rings:[[245,328],[110,245],[250,133]],wind:-8},{name:'Evening Lanterns',rings:[[92,329],[248,250],[105,170],[238,92]],wind:11}];
export function init(i){return {i,l:levels[i],x:170,y:395,vx:0,vy:0,heat:.34,burn:false,steer:0,started:false,won:false,passed:0,time:0,keys:new Set()}}
export function control(s,burn,steer=0){s.burn=burn;s.steer=clamp(steer,-1,1);s.started=true}
export function step(s,dt){if(!s.started||s.won)return;s.time+=dt;s.heat=clamp(s.heat+(s.burn?.65:-.32)*dt,0,1);s.vy+=(.48-s.heat)*210*dt-s.vy*2.4*dt;s.vx+=(s.steer*150+s.l.wind-s.vx*2.6)*dt;s.x=clamp(s.x+s.vx*dt,24,316);s.y=clamp(s.y+s.vy*dt,46,399);if(s.y===46||s.y===399)s.vy=0;
 let r=s.l.rings[s.passed];if(r&&Math.hypot(s.x-r[0],s.y-r[1])<25){s.passed++;if(s.passed===s.l.rings.length)s.won=true}
}
function pointer(s,t,p){if(t==='down'||t==='move')control(s,true,(p.x-s.x)/45);if(t==='up'||t==='cancel')control(s,false,0)}
function key(s,k,d){if(d)s.keys.add(k);else s.keys.delete(k);control(s,s.keys.has(' ')||s.keys.has('Enter')||s.keys.has('ArrowUp'),+s.keys.has('ArrowRight')-s.keys.has('ArrowLeft'))}
function render(c,s){background(c,'#a391ba','#41405c');for(let i=0;i<10;i++){let x=(i*67+34)%340,y=40+i*34;circle(c,x,y,13,'#e8e1ee15');circle(c,x+13,y-3,19,'#e8e1ee15')}
 for(let i=0;i<s.l.rings.length;i++){let [x,y]=s.l.rings[i],done=i<s.passed;glow(c,x,y,34,done?'#b2d9a746':'#ffdf9f55');circle(c,x,y,25,'#0000',done?'#bce3c2':'#f9d9a1');circle(c,x,y,20,'#0000',done?'#bce3c277':'#ffe6b499');if(done)text(c,'✓',x,y,'#d0ebc5','bold 15px system-ui');if(i===s.passed)text(c,'NEXT',x,y-34,'#ffe7c5','bold 10px system-ui')}
 c.save();c.translate(s.x,s.y);c.beginPath();c.ellipse(0,-9,16,21,0,0,Math.PI*2);c.fillStyle='#e9bdca';c.fill();c.strokeStyle='#f7dfda';c.lineWidth=2;c.stroke();line(c,-10,-25,-8,8,'#f4dfc9',2);line(c,10,-25,8,8,'#f4dfc9',2);line(c,-7,8,-5,17,'#e6d1b9',1);line(c,7,8,5,17,'#e6d1b9',1);box(c,-7,16,14,11,'#b08d7b',3,'#f4cda5');if(s.burn){glow(c,0,10,22,'#ffda8d9a');circle(c,0,12,4,'#ffe1a2')}c.restore();
 box(c,70,414,200,10,'#292d4e',5);box(c,70,414,200*s.heat,10,'#ecb9b5',5);text(c,s.passed+'/'+s.l.rings.length+' RINGS · WARM AIR',170,20,'#f5e6ef','bold 12px system-ui')
}
export default {id:'thermal-tower',levels,init,step,pointer,key,render,edge:'#41405c',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>s.started?Math.round(s.heat*100)+'% heat':'Ready',hint:s=>'Hold burner and steer · arrows + Space',result:s=>Math.ceil(s.time)+' seconds up the tower!'};
