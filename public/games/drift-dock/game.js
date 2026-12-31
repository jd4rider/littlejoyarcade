import {clamp} from '../physics-100-kit/kit.js?fx=1';
import {driftDock} from '../_water-polish/water.mjs?v=1';
export const levels=[{name:'Quiet Cove',gates:[[110,116],[220,226],[330,172]],wind:.20},{name:'West Harbor',gates:[[110,235],[230,106],[350,239]],wind:-.26},{name:'Blue Passage',gates:[[100,100],[205,240],[310,120],[415,240]],wind:.30}];
export function init(i){return {i,l:levels[i],x:170,dist:0,heading:0,target:0,trim:.8,speed:0,vx:0,started:false,won:false,passed:0,miss:0,time:0,keys:new Set()}}
export function control(s,heading,trim=s.trim){s.target=clamp(heading,-1,1);s.trim=clamp(trim,.25,1);s.started=true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.dist=0;s.x=170;s.heading=s.vx=s.speed=s.passed=s.time=0;s.started=false}return}if(!s.started)return;s.time+=dt;
 s.heading+=(s.target-s.heading)*3*dt;
 const thrust=(1-Math.abs(s.trim-(.78+s.l.wind*.3)))*84;
 s.speed+=(thrust*Math.cos(s.heading*.70)-s.speed*2)*dt;
 s.vx+=(s.heading*150+s.l.wind*28-s.vx*2)*dt;s.x=clamp(s.x+s.vx*dt,23,317);s.dist+=Math.max(8,s.speed)*dt;
 let next=s.l.gates[s.passed];if(next&&s.dist>=next[0]){if(Math.abs(s.x-next[1])<37){s.passed++;if(s.passed===s.l.gates.length)s.won=true}else s.miss=.9}
}
function pointer(s,t,p){if(t==='down'||t==='move')control(s,(p.x-170)/110,clamp((400-p.y)/240,.25,1))}
function key(s,k,d){if(d)s.keys.add(k);else s.keys.delete(k);if(d&&k==='ArrowUp')s.trim=clamp(s.trim+.08,.25,1);if(d&&k==='ArrowDown')s.trim=clamp(s.trim-.08,.25,1);control(s,+s.keys.has('ArrowRight')-s.keys.has('ArrowLeft'),s.trim)}
const render=driftDock;
export default {id:'drift-dock',levels,init,step,pointer,key,render,edge:'#294656',lowerScore:true,score:s=>Math.ceil(s.time),metric:s=>s.started?Math.floor(s.time)+' sec':'Ready',hint:s=>s.started?'Steer into next marked gate':'Drag to steer and trim · arrow keys',result:s=>Math.ceil(s.time)+' seconds across the harbor!'};
