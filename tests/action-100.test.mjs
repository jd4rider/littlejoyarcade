import {describe,it} from 'vitest';
import assert from 'node:assert/strict'
export const blank=()=>({x:180,y:300,hold:false,pressed:false,released:false,left:false,right:false,up:false,down:false,action:false})
export const model=async slug=>import('../public/games/'+slug+'/engine.mjs')
export async function play(slug,choose,seconds=120,seed=456){let {create,step}=await model(slug),s=create(seed),n=0;for(;n<seconds*120&&!s.done;n++)step(s,{...blank(),...choose(s,n)},1/120);assert.equal(s.win,true,slug+' score='+s.score+' msg='+s.message);return s}
function guide(s,goal,hazards){let target=goal;for(let b of hazards){let dx=goal.x-s.x,dy=goal.y-s.y,t=Math.max(0,Math.min(1,((b.x-s.x)*dx+(b.y-s.y)*dy)/(dx*dx+dy*dy||1))),p={x:s.x+t*dx,y:s.y+t*dy};if(Math.hypot(b.x-p.x,b.y-p.y)<b.r+25){let l=Math.hypot(dx,dy)||1;let opts=[{x:b.x-dy/l*55,y:b.y+dx/l*55},{x:b.x+dy/l*55,y:b.y-dx/l*55}];target=opts.sort((a,z)=>Math.hypot(a.x-s.x,a.y-s.y)+Math.hypot(a.x-goal.x,a.y-goal.y)-Math.hypot(z.x-s.x,z.y-s.y)-Math.hypot(z.x-goal.x,z.y-goal.y))[0];break}}return {hold:true,x:target.x,y:target.y}}
export const cases={
 'hoop-loom':s=>guide(s,s.hoop,s.burrs),
 'orchard-seesaw':s=>{let side=s.caught?-s.caught.side:(s.fruit[0]?.side??1);return {left:side<0,right:side>0}},
 'pogo-post':s=>s.ground?{hold:s.charge<.9,released:s.charge>=.9}:{hold:true,x:s.nextX,y:s.nextY},
 'carousel-maze':s=>Math.abs(Math.atan2(Math.sin(s.rings[s.score]-s.route),Math.cos(s.rings[s.score]-s.route)))<.18?{pressed:true,action:true}:{hold:true,x:180+110*Math.cos(s.route),y:247+110*Math.sin(s.route)},
 'pulse-glass':s=>({pressed:s.phase>=.744}),
 'paw-pop':s=>({pressed:true,x:48+(s.mouse%4)*88,y:116+Math.floor(s.mouse/4)*88})
}
const center=d=>180+Math.sin(d*.014)*88+Math.sin(d*.027+1.7)*32
Object.assign(cases,{
'bounce-lantern':s=>{if(s.attached)return {pressed:true};let t=Math.abs((s.goalX-s.x)/s.vx),future=s.y+s.vy*t+153*t*t;return {hold:future>s.goalY+7}},
'curl-club':s=>{if(s.flying)return {};if(!s.drag)return{pressed:true,hold:true,x:s.x,y:s.y};let dx=s.target.x-s.x,dy=s.target.y-s.y,d=Math.hypot(dx,dy),p=Math.sqrt(2*49*d)/240;return{released:true,x:s.x-dx/d*p*64,y:s.y-dy/d*p*64}},
'moonblink':s=>{if(s.cd)return{};let danger=k=>(s.axis?k%5:Math.floor(k/5))===s.row&&s.phase>.58;let seen=new Set([s.tile]),q=[[s.tile,[]]],found;
while(q.length){let [k,path]=q.shift();if(k===s.mote){found=path[0];break}for(let d of[-1,1,-5,5]){let n=k+d;if(n<0||n>=30||Math.abs(n%5-k%5)+Math.abs(Math.floor(n/5)-Math.floor(k/5))!==1||seen.has(n)||danger(n))continue;seen.add(n);q.push([n,[...path,n]])}}
if(found===undefined&&danger(s.tile))found=[s.tile-1,s.tile+1,s.tile-5,s.tile+5].find(n=>n>=0&&n<30&&Math.abs(n%5-s.tile%5)+Math.abs(Math.floor(n/5)-Math.floor(s.tile/5))===1&&!danger(n));return found===undefined?{}:{pressed:true,x:48+(found%5)*66,y:96+Math.floor(found/5)*60}},
'frost-edge':s=>({hold:true,x:center(s.distance+s.speed*.12),y:365}),
'cup-juggler':s=>{let o=s.cups.map(p=>({p,t:(-p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+450*(371-p.y))))/225})).filter(o=>o.t>=0).sort((a,b)=>a.t-b.t)[0];let x=o?o.p.x+o.p.vx*o.t:180;while(x<17||x>343){if(x<17)x=34-x;if(x>343)x=686-x}return {hold:true,x}},
'pond-flick':s=>{if(s.hook)return {};let pool=s.fish.filter(f=>f.y>=s.y-10&&f.y<350).sort((a,b)=>Math.abs(a.x-s.x)+Math.abs(a.y-s.y)-Math.abs(b.x-s.x)-Math.abs(b.y-s.y));if(!pool.length)return{};let f=pool[0],t=(f.y-s.y)/135;return {hold:true,x:Math.max(25,Math.min(335,f.x+f.vx*Math.max(0,t)))}}
})
Object.assign(cases,{
'deep-ping':s=>{let g=s.gates.filter(g=>!g.hit).sort((a,b)=>b.y-a.y)[0];return {hold:true,x:g?.x??180,y:350,pressed:s.sonar<.1&&s.energy>=25,action:s.sonar<.1&&s.energy>=25}},
'silhouette-vane':s=>({hold:true,x:180+Math.cos(s.target)*105,y:245+Math.sin(s.target)*105}),
'conveyor-corners':s=>{let block=new Set([8,15,25,33]),q=[[s.tile,[]]],seen=new Set([s.tile]);while(q.length){let[k,path]=q.shift();if(k===s.mark){let n=path[0];return {pressed:true,x:35+(n%6)*58,y:83+Math.floor(n/6)*47}}for(let d of[-1,1,-6,6]){let n=k+d;if(n<0||n>=42||Math.abs(n%6-k%6)+Math.abs(Math.floor(n/6)-Math.floor(k/6))!==1||block.has(n)||seen.has(n))continue;seen.add(n);q.push([n,[...path,n]])}}return{}},
'lunar-landing':s=>{let h=388-s.y,desiredVy=Math.min(50,12+h*.23),vx=Math.max(-34,Math.min(34,(s.pad-s.x)*.8)),tilt=Math.max(-.5,Math.min(.5,(vx-s.vx)*.021));return {hold:s.vy>desiredVy||Math.abs(s.pad-s.x)>30&&Math.abs(s.vx)<15,x:180+tilt*140,y:200}},
'balloon-thread':s=>{let g=s.gates.filter(g=>!g.passed).sort((a,b)=>b.y-a.y)[0],x=(g?.x??180)-Math.sin(s.time*1.6)*92/9;return {hold:true,x,y:395}}
})
export async function fail(slug,seconds=180){
 const{create,step}=await model(slug);let s=create(777),bad={
 'pogo-post':s=>s.ground?{hold:s.charge<.13,released:s.charge>=.13}:{},
 'bounce-lantern':s=>s.attached?{pressed:true}:{hold:s.goalY>260},
 'curl-club':s=>s.flying?{}:s.drag?{released:true,x:s.x-64,y:s.y}:{pressed:true,hold:true,x:s.x,y:s.y},
 'pond-flick':()=>({hold:true,x:100}),
 'conveyor-corners':()=>({right:true})
 }[slug]||(()=>({}))
 for(let n=0;n<seconds*120&&!s.done;n++)step(s,{...blank(),...bad(s)},1/120)
 assert.equal(s.done,true,slug+' never finished');assert.equal(s.win,false,slug+' bad input won');assert.equal(create(888).score,0,slug+' restart not fresh');return s
}
describe('Action 100 skill games',()=>{
 for(const slug of Object.keys(cases)){
  it(slug+' has a complete winning path, failure and fresh retry',async()=>{const s=await play(slug,cases[slug]);assert.ok(s.done&&s.score>0);await fail(slug)})
  it(slug+' renders initial and active game states',async()=>{
    const{create,step,draw}=await model(slug),s=create(456)
    const c=new Proxy({createLinearGradient(){return{addColorStop(){}}}}, {get(t,k){return k in t?t[k]:(()=>{})},set(t,k,v){t[k]=v;return true}})
    draw(c,s,blank());for(let n=0;n<120&&!s.done;n++)step(s,{...blank(),...cases[slug](s,n)},1/120)
    draw(c,s,blank())
  })
 }
 it('Curl Club never launches on zero power or a cancelled drag',async()=>{const{create,step}=await model('curl-club'),s=create(1);step(s,{...blank(),pressed:true,action:true},1/120);assert.equal(s.flying,false);step(s,{...blank(),pressed:true,hold:true,x:s.x,y:s.y},1/120);step(s,blank(),1/120);assert.equal(s.flying,false)})
})
