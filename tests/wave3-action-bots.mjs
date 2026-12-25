import {games} from '../public/games/_wave3-action-kit/games.mjs'
import {createBase,tick,clamp,dist} from '../public/games/_wave3-action-kit/core.mjs'
export const init=(id,seed=456)=>{const g=games[id],s=createBase(g,seed);Object.assign(s,g.init(s));return s}
const aim=(x,y)=>({pointer:true,hold:true,x,y}),tap=(x=180,y=200)=>({pointer:true,pressed:true,x,y})
const gate=s=>s.gates.filter(p=>!p.checked).sort((a,b)=>b.y-a.y)[0]
const reflect=x=>{while(x<15||x>345){if(x<15)x=30-x;if(x>345)x=690-x}return x}
export const bots={
'bramble-bobsled':s=>aim(gate(s)?.x??180,300),
'glacier-paddles':s=>{const b=s.b;if(b.vy<=0)return aim(180,330);let t=(324-b.y)/b.vy;let x=reflect(b.x+b.vx*Math.max(0,t));let off=x<100?20:x>260?-20:(s.ai<x?-35:35);return aim(clamp(x-off,38,322),330)},
'pumpkin-pinball':s=>{let b=s.b;return{left:b.y>278&&b.vy>0&&b.x<180,right:b.y>278&&b.vy>0&&b.x>=180}},
'canoe-cadence':(s,n)=>{let g=s.gates.find(g=>!g.checked),goal=g?.x??180;if(n%36===0){let delta=goal-s.x-s.vx*.6;let side=Math.abs(delta)>30?(delta>0?-1:1):s.prev===1?-1:1;return tap(side<0?75:285,280)}return{}},
'icy-reel':s=>({hold:s.phase==='bite'||(s.phase==='reel'&&s.tension<.7)}),
'kettle-keeper':s=>({hold:s.heat<s.band}),
'thimble-thread':s=>{let p=s.points?.[s.idx];if(!p)return{};return {...aim(p.x,p.y),pressed:s.idx===0&&!s.active}},
'cargo-chute':s=>{if(s.parcel||s.cool>0)return{};let t=(-5+Math.sqrt(25+2*205*238))/205,px=s.plane+s.dir*42*t,tx=180+Math.sin((s.t+t)*.9)*93;return Math.abs(px-tx)<25?tap():{}},
'skate-pump':s=>({hold:Math.cos(s.d*.021)>.12}),
'moonlight-moth':s=>{let f=s.flower,target=f;for(let k=0;k<2;k++){let h={x:180+Math.sin(s.t*.8+k*2)*115,y:130+Math.cos(s.t*.63+k*2)*78};let vx=f.x-s.x,vy=f.y-s.y,den=vx*vx+vy*vy||1,t=clamp(((h.x-s.x)*vx+(h.y-s.y)*vy)/den,0,1),p={x:s.x+vx*t,y:s.y+vy*t};if(dist(h,p)<46&&dist(s,h)<100){let len=Math.hypot(vx,vy)||1;let q1={x:clamp(h.x-vy/len*63,12,348),y:clamp(h.y+vx/len*63,12,358)},q2={x:clamp(h.x+vy/len*63,12,348),y:clamp(h.y-vx/len*63,12,358)};target=dist(s,q1)+dist(f,q1)<dist(s,q2)+dist(f,q2)?q1:q2;break}}return aim(target.x,target.y)},
'seagrass-sonar':s=>s.cool?{}:s.ping?tap(s.ping.x+Math.cos(s.angle)*s.d,s.ping.y+Math.sin(s.angle)*s.d):tap(180,180),
'cable-brake':s=>({hold:s.target-s.pos < s.v*s.v/300+6}),
'wisp-warden':s=>{let w=s.wisps.find(p=>!p.home);if(!w)return{};let dx=w.x-180,dy=w.y-46,d=Math.hypot(dx,dy)||1;return aim(w.x+dx/d*38,w.y+dy/d*38)},
'chameleon-canopy':s=>tap(55+s.target*83,301),
'cobblestone-clamber':s=>tap(s.cols[s.next],144),
'orchard-elevator':s=>tap(296,71+(s.loaded?s.dest:s.source)*83),
'aurora-umbra':s=>aim(s.sun.x,s.sun.y),
'geyser-garden':s=>{let k=s.p.findIndex((p,i)=>p>.62&&!s.cool[i]);return k<0?{}:tap(64+k*116,282)},
'tea-toss':s=>{if(s.ball||s.wait>0)return{};let dy=100,vy=-dy*3.2,t=(-vy+Math.sqrt(vy*vy-4*190*(242-166)))/(2*190),dx=(s.mug-180)/t/2.6;let x=180-dx,y=222+dy;if(!s.drag)return {...aim(x,y),pressed:true};if(s.aim.x!==x||s.aim.y!==y)return aim(x,y);return {pointer:true,x,y,released:true}},
'snail-switchback':s=>{let p=s.obs.filter(p=>!p.checked).sort((a,b)=>b.y-a.y)[0];return p&&p.lane===s.lane?tap():{}},
 'jellyfish-jet':s=>{if(s.cool)return{};let p=s.target;for(let z of s.coral){let dx=p.x-s.x,dy=p.y-s.y,den=dx*dx+dy*dy||1,t=clamp(((z.x-s.x)*dx+(z.y-s.y)*dy)/den,0,1);if(dist(z,{x:s.x+t*dx,y:s.y+t*dy})<44&&dist(s,z)<130){let l=Math.hypot(dx,dy)||1,q1={x:clamp(z.x-dy/l*57,22,338),y:clamp(z.y+dx/l*57,22,338)},q2={x:clamp(z.x+dy/l*57,22,338),y:clamp(z.y-dx/l*57,22,338)};p=dist(s,q1)+dist(p,q1)<dist(s,q2)+dist(p,q2)?q1:q2;break}}let dx=p.x-s.x-s.vx*.45,dy=p.y-s.y-s.vy*.45,n=Math.hypot(dx,dy);if(n<12)return{};return tap(clamp(s.x-dx/n*35,0,360),clamp(s.y-dy/n*35,0,400))},
'night-relay':s=>!s.passed&&Math.abs(60+s.phase*240-(300-s.phase*240))<48?tap():{},
'sprout-sprinkler':s=>{let p=s.plants.filter((p,j)=>!s.cool[j]).sort((a,b)=>a.need-b.need)[0];return p?aim(p.x,105):{}},
'harbor-semaphore':s=>s.queue.length?tap(60+s.queue[0].k*120,300):{},
'marshmallow-flip':s=>{let [a,b]=s.heat;if(s.heat[s.side]>=.7&&s.heat[1-s.side]<.68){if(!s.held)return{hold:true};return{released:true}}return{}},
'loft-luggage':s=>s.route!==s.bag.k?tap(60+s.bag.k*120,300):{},
'puffin-dive':s=>{let f=s.fish.filter(f=>!f.caught&&f.x>=165).sort((a,b)=>a.x-b.x)[0];if(s.oxygen<.3)return{};if(!f)return{};let desired=f.y;return {hold:s.y+s.v*.24<desired}},
'reef-current':s=>{let p=s.carrying?{x:180,y:55}:s.target;return aim(p.x,p.y)},
'pinecone-parry':s=>{let p=s.cones.filter(p=>!p.checked).sort((a,b)=>a.r-b.r)[0];return p?aim(180+Math.cos(p.a)*95,185+Math.sin(p.a)*95):{}},
'puddle-painter':s=>{let p=s.spots?.find(p=>!p.bad&&p.paint<1);return p?aim(p.x,p.y):{}},
'hedgehog-huddle':s=>{let p=s.obs.filter(p=>!p.checked).sort((a,b)=>a.x-b.x)[0];if(!p)return{};if(p.k===0)return {hold:true};let t=(p.x-92)/(118+s.hits*3);return t>.23?{hold:true}:s.jump>0?{}:{released:true}},
'cottage-clippers':s=>{let p=s.leaves.find(p=>!p.bud&&!p.cut);return p?tap(p.x,p.y):{}},
'walnut-waterwheel':s=>{let p=s.drops.find(p=>!p.checked);if(!p)return{};let t=(104-p.y)/129;let angle=s.a+Math.PI/2;let mod=(angle%(Math.PI/3)+Math.PI/3)%(Math.PI/3);let remaining=(Math.PI/3-mod)%(Math.PI/3);return{hold:remaining<s.w*t-.11||mod<.1}},
'breezy-skiff':s=>aim(180+s.wind*130,200)
}
export function play(id,seed=456,bot=bots[id]){const s=init(id,seed),g=games[id];for(let n=0;n<Math.ceil(g.limit*100)+10&&!s.done;n++){const i={x:180,y:200,pointer:false,hold:false,pressed:false,released:false,left:false,right:false,up:false,down:false,...bot(s,n)};g.step(s,i,.01);tick(s,.01);s.events.length=0}return s}
