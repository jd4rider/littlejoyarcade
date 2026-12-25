import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Light Box',goal:225,load:.12},{name:'Bookcase',goal:175,load:.23},{name:'Heavy Cabinet',goal:145,load:.28}];
export function init(i){return {i,l:levels[i],pressure:0,control:0,y:333,vy:0,hold:0,started:false,won:false,time:0}}
export function valve(s,n){s.control=clamp(n,-1,1);if(n!==0)s.started=true}
export function step(s,dt){if(s.won)return;if(s.started)s.time+=dt;s.pressure=clamp(s.pressure+s.control*.52*dt,0,1);let target=clamp(333-(s.pressure-s.l.load)*276,82,333);s.vy+=(target-s.y)*10*dt-s.vy*4.2*dt;s.y=clamp(s.y+s.vy*dt,74,341);
 if(Math.abs(s.y-s.l.goal)<7&&Math.abs(s.vy)<6){s.hold+=dt;if(s.hold>.9)s.won=true}else s.hold=0
}
function pointer(s,t,p){if(t==='down'||t==='move')valve(s,p.x<170?1:-1);if(t==='up'||t==='cancel')valve(s,0)}
function key(s,k,d){if(k==='ArrowUp')valve(s,d?1:0);if(k==='ArrowDown')valve(s,d?-1:0)}
function render(c,s){background(c,'#759c9c','#31454c');box(c,43,48,254,313,'#a7ceca22',12,'#c9e3d9');box(c,127,81,86,257,'#47565f',9,'#a4c3c1');box(c,139,90,62,241,'#9fcacb22',5,'#bfd8d5');box(c,141,s.y,58,333-s.y,'#a9deda88',5);box(c,132,s.y-5,76,12,'#c6d8cf',4,'#4b6468');line(c,170,s.y-5,170,s.y-43,'#c6d8cf',8);box(c,116,s.y-49,108,22,'#d8bd9b',6,'#f3dfb6');line(c,87,s.l.goal,253,s.l.goal,'#fff1b3',2);text(c,'MARK',263,s.l.goal,'#feefba','bold 10px system-ui');for(let n=0;n<11;n++)line(c,222,85+n*23,232,85+n*23,'#c2dad7a0',1);
 box(c,45,371,116,45,'#b5dcc6',8);box(c,179,371,116,45,'#d7bead',8);text(c,'PUMP ↑',103,393,'#385a58','bold 14px system-ui');text(c,'VENT ↓',237,393,'#6c514b','bold 14px system-ui');
 box(c,62,15,216,10,'#273e47',5);box(c,62,15,216*s.pressure,10,'#c4e8cd',5);text(c,s.hold>0?'HOLDING THE MARK':'ADJUST PRESSURE',170,36,'#e4f1e1','bold 11px system-ui')
}
export default {id:'pressure-patch',levels,init,step,pointer,key,render,edge:'#31454c',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>Math.round(s.pressure*100)+'%',hint:s=>'Hold PUMP / VENT · up/down keys',result:s=>Math.ceil(s.time)+' seconds to align the lift!'};
