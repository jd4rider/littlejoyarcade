import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Coral Window',gates:[[100,152],[205,278],[310,205]]},{name:'Kelp Canyon',gates:[[100,288],[195,112],[300,271],[405,189]]},{name:'Pearl Cavern',gates:[[90,126],[180,292],[280,125],[390,260]]}];
export function init(i){return {i,l:levels[i],y:220,vy:0,ballast:.5,target:.5,dist:0,passed:0,started:false,won:false,miss:0,time:0,hold:false}}
export function control(s,target){s.target=clamp(target,0,1);s.started=true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.dist=0;s.y=220;s.vy=0;s.ballast=s.target=.5;s.passed=0;s.started=false;s.time=0}return}if(!s.started)return;s.time+=dt;s.ballast+=(s.target-s.ballast)*4*dt;s.vy+=(s.ballast-.5)*330*dt-s.vy*2.2*dt;s.y=clamp(s.y+s.vy*dt,65,381);s.dist+=32*dt;if(s.y===65||s.y===381)s.vy=0;
 const next=s.l.gates[s.passed];if(next&&s.dist>=next[0]){if(Math.abs(s.y-next[1])<48){s.passed++;if(s.passed===s.l.gates.length)s.won=true}else s.miss=.85}
}
function pointer(s,t,p){if(t==='down'||t==='move')control(s,p.y<220?0:1);if(t==='up'||t==='cancel')control(s,.5)}
function key(s,k,d){if(k==='ArrowUp')control(s,d?0:.5);if(k==='ArrowDown')control(s,d?1:.5);if(d&&(k===' '||k==='Enter'))control(s,.5)}
function render(c,s){background(c,'#478c9c','#244657');for(let i=0;i<12;i++){let x=(i*44-s.dist*.8)%340+30;circle(c,x,65+(i*49)%320,2+i%3,'#bbf2e72b')}
 for(let i=s.passed;i<s.l.gates.length;i++){let [d,y]=s.l.gates[i],x=79+(d-s.dist);if(x<55||x>380)continue;box(c,x-15,39,30,y-54-39,'#37645e',9,'#79b6a0');box(c,x-15,y+54,30,406-(y+54),'#37645e',9,'#79b6a0');glow(c,x,y,57,'#f6ec9f22');line(c,x,y-54,x,y+54,'#c7efb555',1);text(c,'GATE',x,y,'#d5eccf','bold 9px system-ui')}
 box(c,54,s.y-14,50,28,'#e4ba7b',13,'#ffe4b7');circle(c,88,s.y,8,'#506e82','#f8dfb1');circle(c,88,s.y,4,'#b3e0dd');box(c,77,s.y-22,10,9,'#dbb47c',3);line(c,51,s.y,43,s.y,'#b9e6df',3);box(c,7,40,8,366,'#193746',4);box(c,7,40+366*(1-s.ballast),8,366*s.ballast,'#d9dda2',4);text(c,'BALLAST',170,18,'#d6f1df','bold 12px system-ui');text(c,s.miss>0?'REEF CONTACT · RETRY':'HOLD TOP ↑ · HOLD BOTTOM ↓',170,425,'#d7efdd','bold 11px system-ui')
}
export default {id:'ballast-bay',levels,init,step,pointer,key,render,edge:'#244657',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>s.started?Math.round(s.ballast*100)+'% tank':'Ready',hint:s=>s.started?'Rise or dive toward the next gate':'Hold top/bottom · keyboard arrows',result:s=>Math.ceil(s.time)+' seconds through the reef!'};
