import {test} from 'vitest'
import assert from 'node:assert/strict';
test('all ten action game winning paths and gestures',async()=>{
const blank=()=>({x:180,y:300,hold:false,pressed:false,released:false,left:false,right:false,up:false,down:false,action:false})
const run=async(slug,choose,expect,seconds=90)=>{let {create,step}=await import('../public/games/'+slug+'/engine.mjs'),s=create(456),n=0;for(;n<seconds*120&&!s.done;n++){let i=Object.assign(blank(),choose(s,n));step(s,i,1/120)}console.log(slug,s.score,s.done,s.win,s.message,n/120);expect(s)};
await run('umbrella-updraft',(s)=>{let goal=s.items.filter(o=>!o.cloud).sort((a,b)=>b.y-a.y)[0];let i={x:goal?.x??180,hold:s.y>285||s.vy>50};i.left=s.x-i.x>6;i.right=i.x-s.x>6;return i},s=>assert.equal(s.win,true));
await run('reef-rescue',(s)=>{let f=s.fish.sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];return {hold:true,x:f?.x??180,y:s.oxygen<32?75:f?.y??140}},s=>assert.equal(s.win,true));
await run('rooftop-roper',(s)=>{let d=Math.hypot(s.x-s.next.x,s.y-s.next.y);return {pressed:s.attached?(s.angle>.44&&s.omega>.1):d<142&&s.y-s.next.y>20}},s=>assert.equal(s.win,true),140);
await run('tidal-dash',s=>{const g=s.gates.filter(o=>!o.checked).sort((a,b)=>b.y-a.y)[0];return {hold:true,x:g?.x??180}},s=>assert.equal(s.win,true));
await run('pinwheel-panic',s=>{let o=s.sparks.slice().sort((a,b)=>a.r-b.r)[0];let a=(o?.ang??0)-(o?.k??0)*Math.PI/2;return {hold:true,x:180+Math.cos(a)*90,y:255+Math.sin(a)*90}},s=>assert.equal(s.win,true));
await run('snowball-switch',s=>{let f=s.items.filter(o=>o.flake&&!o.hit&&o.y<s.y).sort((a,b)=>b.y-a.y)[0];return {hold:true,x:[68,180,292][f?.lane??1]}},s=>assert.equal(s.win,true));
await run('bubble-courier',s=>{let g=s.gates.filter(g=>g.x>s.x-24).sort((a,b)=>a.x-b.x)[0];let t=g?.y??230;return {hold:s.y+s.vy*.4<t}},s=>assert.equal(s.win,true));
{
 const {create,step,levels}=await import('../public/games/orbit-slings/engine.mjs');
 const {accel}=await import('../public/games/orbit-slings/engine.mjs');
 let s=create(111);
 for(let n=0;n<levels.length;n++){
   let best;
   for(let p=.38;p<=1.001&&!best;p+=.045){for(let a=-Math.PI;a<=0&&!best;a+=.018){let px=s.x-Math.cos(a)*p*54,py=s.y-Math.sin(a)*p*54;if(px<0||px>360||py>460)continue;
      let x=s.x,y=s.y,vx=Math.cos(a)*p*270,vy=Math.sin(a)*p*270;
      for(let i=0;i<9*120;i++){const [ax,ay]=accel(s,x,y);vx+=ax/120;vy+=ay/120;x+=vx/120;y+=vy/120;if(Math.hypot(x-s.dock.x,y-s.dock.y)<18){best={px,py};break}if(s.planets.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+8)||x< -15||x>375||y<24||y>475)break}
   }}
   assert.ok(best,'no manual touch solution for system '+n)
   step(s,{...blank(),pressed:true,hold:true,x:s.x,y:s.y},1/120);step(s,{...blank(),released:true,x:best.px,y:best.py},1/120);
   for(let i=0;i<1100&&s.flying&&!s.done;i++)step(s,blank(),1/120);
   assert.equal(s.score,n+1,'failed touch trajectory')
 }
 assert.equal(s.win,true);console.log('orbit-slings',s.score,'all systems solved with actual touch pullbacks')
}
await run('pocket-goalkeeper',s=>{let b=s.balls.slice().sort((a,b)=>(a.t-a.age)-(b.t-b.age))[0];return {hold:true,x:b?.goal??180}},s=>assert.equal(s.win,true));
await run('firework-factory',(s,n)=>{let t=s.targets.filter(o=>!o.hit).sort((a,b)=>a.life-b.life)[0];let tof=t?Math.hypot(t.x-180,t.y-425)/420:0;return t?{released:!s.shots.length,x:t.x+t.v*tof,y:t.y}:{}},s=>assert.equal(s.win,true));
for(const slug of ['umbrella-updraft','reef-rescue','tidal-dash','pinwheel-panic','snowball-switch','bubble-courier','pocket-goalkeeper','firework-factory']){
 const {create,step}=await import('../public/games/'+slug+'/engine.mjs');
 let s=create(777); for(let n=0;n<120*180&&!s.done;n++)step(s,blank(),1/120);
 // Some idle titles can get points by luck, but neglect cannot win the run.
 assert.equal(s.done,true,slug+' never ended');assert.equal(s.win,false,slug+' idle victory')
 assert.equal(create(888).score,0,slug+' retry not fresh')
}
{
 let {create,step}=await import('../public/games/orbit-slings/engine.mjs'),s=create(5),i=blank()
 step(s,{...i,pressed:true,hold:true,x:s.x,y:s.y},1/120);step(s,{...i,hold:false},1/120);assert.equal(s.flying,false,'cancel launched')
 step(s,{...i,pressed:true,action:true},1/120);assert.equal(s.flying,false,'zero-power action launched')
}
console.log('Failure/retry paths, orbit cancellation and zero-power launch verified')
{
 let {create,step}=await import('../public/games/rooftop-roper/engine.mjs'),s=create(5);
 step(s,{...blank(),pressed:true},1/120);for(let n=0;n<120*10&&!s.done;n++)step(s,blank(),1/120);
 assert.equal(s.done,true);assert.equal(s.win,false);assert.equal(create(8).score,0)
}
for(const slug of ['umbrella-updraft','reef-rescue','rooftop-roper','tidal-dash','pinwheel-panic','snowball-switch','bubble-courier','orbit-slings','pocket-goalkeeper','firework-factory']){
 const {create,step,draw}=await import('../public/games/'+slug+'/engine.mjs');
 const canvas=new Proxy({createLinearGradient(){return{addColorStop(){}}}}, {get(t,k){return k in t?t[k]:(()=>{})},set(t,k,v){t[k]=v;return true}});
 const s=create(42);draw(canvas,s,blank());
 for(let i=0;i<240&&!s.done;i++)step(s,blank(),1/120);
 draw(canvas,s,blank());
}
console.log('All ten draw paths checked before and during gameplay')
}, 60000)
