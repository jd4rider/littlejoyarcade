export const SAVE_KEY='lja:prism-pulse-run:v1';
export const STAGE_COUNT=1000, LANE=2.40, SPEED=9.4, CAP=25;
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const FORMS=[
 {name:'Spark Popper',tag:'TOY POPPER',color:'#77bfff',pulse:'#ffd65a',body:0x4a8dd9,accent:0xffd45e,bonus:0,rate:0,reach:0},
 {name:'Twin Sparks',tag:'TWIN POPPERS',color:'#67e4da',pulse:'#50ffee',body:0x20abbb,accent:0x9bfdeb,bonus:0,rate:.3,reach:1},
 {name:'Zip Sprite',tag:'BURST TOY',color:'#ad92ff',pulse:'#ffb3eb',body:0x7d68d9,accent:0xfda1d7,bonus:1,rate:.6,reach:1},
 {name:'Nova Lance',tag:'LONG BEAM TOY',color:'#ff9b78',pulse:'#ffdf80',body:0xe47c4c,accent:0xffe4a7,bonus:2,rate:.8,reach:4},
 {name:'Cyclone Prism',tag:'ROTARY ENERGY TOY',color:'#94f277',pulse:'#a6ff71',body:0x3da482,accent:0xb8ff79,bonus:2,rate:1.6,reach:3},
 {name:'Aurora Array',tag:'TWIN CYCLONES',color:'#ff8cf4',pulse:'#fff2f6',body:0xa15cf0,accent:0xf8a9f1,bonus:3,rate:2,reach:5}
];
export const THEMES=[
 {name:'Skyline Sprint',sky:0x8bcaff,fog:0xb0dcff,rail:0x4996e7,track:0xe7eef7,stripe:0xb7c9df,city:0x72a9e6,glow:0xdaf8ff},
 {name:'Peach Sunset',sky:0xffb699,fog:0xffd5ae,rail:0xd17373,track:0xffefdf,stripe:0xe5c5ae,city:0xd48c89,glow:0xffecae},
 {name:'Mint Circuit',sky:0x8ee3cb,fog:0xc9f6db,rail:0x429e9a,track:0xe0f6e9,stripe:0xb4dccc,city:0x77bdb4,glow:0xd8ffab},
 {name:'Moonlight Metro',sky:0x323775,fog:0x625794,rail:0x6566d8,track:0x7d86af,stripe:0xa8abd0,city:0x514e91,glow:0xc3d5ff},
 {name:'Honey Highrise',sky:0xf8d88e,fog:0xffe7be,rail:0xb99147,track:0xfaf0d8,stripe:0xe2cda8,city:0xcdb275,glow:0xfffac5},
 {name:'Lavender Loop',sky:0xafaef3,fog:0xe4dcfa,rail:0x8273c9,track:0xf2eaff,stripe:0xcbbce4,city:0xa69bd3,glow:0xffe1fa},
 {name:'Coral Cloudway',sky:0xf2acae,fog:0xfdd7d5,rail:0xd77e9c,track:0xffeced,stripe:0xe8bfc8,city:0xdca0ac,glow:0xffe3a6},
 {name:'Aurora Arcade',sky:0x385b91,fog:0x82a8d0,rail:0x328fbb,track:0xa7c9db,stripe:0x7c9bbd,city:0x5984ac,glow:0xb6ffe4}
];
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export function fresh(){return {coins:0,stage:1,power:0,rhythm:0,reach:0,highestForm:0,selectedForm:0,runs:0,best:0,totalTargets:0,cleared:0}}
export function restore(raw){let s=fresh();if(!raw||typeof raw!=='object')return s;for(const k of Object.keys(s)){const n=raw[k],lo=k==='stage'?1:0,mx=k==='stage'?STAGE_COUNT:['power','rhythm','reach'].includes(k)?CAP:['highestForm','selectedForm'].includes(k)?FORMS.length-1:k==='cleared'?STAGE_COUNT:1e9;if(Number.isInteger(n)&&n>=lo&&n<=mx)s[k]=n} s.selectedForm=Math.min(s.highestForm,s.selectedForm);return s}
export function cost(s,k){if(!['power','rhythm','reach'].includes(k)||s[k]>=CAP)return Infinity;return Math.floor(15*1.29**s[k]);}
export function upgrade(s,k){const c=cost(s,k);return Number.isFinite(c)&&s.coins>=c?{...s,coins:s.coins-c,[k]:s[k]+1}:null}
export function equip(s,i){return Number.isInteger(i)&&i>=0&&i<=s.highestForm?{...s,selectedForm:i}:s}
export function stageFor(n){
 const id=clamp(Math.floor(n)||1,1,STAGE_COUNT),r=rng(id*87317+559),theme=THEMES[(id-1)%THEMES.length],rows=[],objects=[];
 let gid=0;const length=16+10*23+17, ramp=Math.min(5,Math.floor((id-1)/140));
 for(let i=0;i<10;i++){
  const d=16+i*23,goodLane=r()>.5?1:-1;
  const key=['power','form','rhythm','twin','reach','form','power','form','rhythm','form'][i];
  let goodVal=key==='form'||key==='twin'?1:1+(r()>.60?1:0);
  const badKey=['power','rhythm','reach'][Math.floor(r()*3)],negative=-(1+(r()>.65?1:0));
  const positive={id:gid++,kind:'gate',lane:goodLane,x:goodLane*LANE,d,key,value:goodVal,good:true};
  const negativeGate={id:gid++,kind:'gate',lane:-goodLane,x:-goodLane*LANE,d,key:badKey,value:negative,good:false};
  objects.push(positive,negativeGate);rows.push({d,goodLane,positive:positive.id,negative:negativeGate.id});
  const make=(lane,hard)=>({id:gid++,kind:i%3===2?'crate':'target',lane,x:lane*LANE,d:d+11,hp:Math.max(2,Math.round((i<2?3+i:4+i*.9)+r()*2+ramp)+hard),core:false});
  objects.push(make(goodLane,0),make(-goodLane,2));
 }
 // A shared finish line: two bonus prisms. They count toward the goal,
 // but no final blocker prevents crossing the track.
 for(let lane of [-1,1])objects.push({id:gid++,kind:'core',lane,x:lane*LANE,d:length-8,hp:16+ramp,core:true});
 return {id,length,theme,rows,objects,goal:7+Math.floor(ramp/2),seed:id*87317+559};
}
export function start(save,stage){return {x:0,target:0,d:0,form:save.selectedForm,twin:save.selectedForm===1||save.selectedForm===5,
 power:1+save.power*.30,rhythm:2.6+save.rhythm*.14,reach:16+save.reach*.34,charge:0,hits:0,targets:0,good:0,bad:0,
 tokens:0,bestForm:save.selectedForm,elapsed:0,cooldown:.04,objects:stage.objects.map(o=>({...o,remaining:o.hp??0,boost:0,charged:0,done:false})),events:[],done:false,won:false}}
export function stats(r){const form=FORMS[r.form];return {power:Math.max(.5,r.power+form.bonus),rhythm:clamp(r.rhythm+form.rate,1,15),reach:clamp(r.reach+form.reach,8,45),pulse:form.pulse,form:r.form,twin:r.twin||r.form===1||r.form===5}}
export function dragTarget(origin,dx,width){return clamp(origin+dx/Math.max(80,width)*9.6,-LANE,LANE)}
export function gateValue(o){return o.value+o.boost}
function evolve(r){if(r.form<FORMS.length-1){r.form++;r.bestForm=Math.max(r.form,r.bestForm);r.events.push({kind:'evolve',form:r.form})}}
function applyGate(r,o){const val=gateValue(o);if(o.key==='form'){for(let i=0;i<val;i++)evolve(r)}else if(o.key==='twin'){r.twin=true;if(r.form===0)evolve(r)}else if(o.key==='power')r.power=clamp(r.power+val*.72,.45,22);else if(o.key==='rhythm')r.rhythm=clamp(r.rhythm+val*.58,1,13);else if(o.key==='reach')r.reach=clamp(r.reach+val*2,8,40);
 if(val>0){r.good++;r.tokens+=5+val*2}else if(val<0)r.bad++;r.events.push({kind:'gate',id:o.id,x:o.x,d:o.d,value:val,key:o.key})}
function pulse(r){
 const a=stats(r);let nearest=null;
 for(const o of r.objects){if(o.done||o.d<r.d+.2||o.d-r.d>a.reach||Math.abs(r.x-o.x)>1.48)continue;if(!nearest||o.d<nearest.d)nearest=o;}
 r.events.push({kind:'pulse',x:r.x,d:r.d,toD:nearest?.d??r.d+a.reach,toX:nearest?.x??r.x,form:r.form,twin:a.twin});
 if(!nearest)return;
 const o=nearest;
 if(o.kind==='gate'){
  if(o.key==='twin'||o.key==='form')return;
  o.charged+=a.twin?2:1;
  const next=Math.min(o.good?2:Math.abs(o.value),Math.floor(o.charged/3));
  if(next!==o.boost){o.boost=next;r.events.push({kind:'charge',id:o.id,x:o.x,d:o.d,value:gateValue(o)})}
 }else{
  o.remaining=Math.max(0,o.remaining-a.power*(a.twin?1.6:1));r.hits++;
  r.events.push({kind:'hit',id:o.id,x:o.x,d:o.d,hp:o.remaining});
  if(o.remaining<=1e-8){o.done=true;r.targets++;r.tokens+=o.core?35:9;r.charge++;if(r.charge%4===0)evolve(r);r.events.push({kind:'break',id:o.id,x:o.x,d:o.d,object:o.kind,tokens:o.core?35:9})}
 }
}
export function step(r,stage,dt,target=r.target){
 if(r.done)return r;dt=clamp(dt,0,.08);r.events=[];if(!dt)return r;r.target=clamp(target,-LANE,LANE);
 const delta=r.target-r.x;r.x+=Math.sign(delta)*Math.min(Math.abs(delta),dt*11);
 const before=r.d;r.d=Math.min(stage.length,r.d+SPEED*dt);r.elapsed+=dt;
 for(const o of r.objects){
  if(o.done||o.d>r.d||o.d<=before)continue;
  o.done=true;if(o.kind==='gate'&&Math.abs(o.x-r.x)<1.78)applyGate(r,o);
 }
 r.cooldown-=dt;let loop=0;
 while(r.cooldown<=0&&loop++<3){pulse(r);r.cooldown+=1/stats(r).rhythm}
 if(r.d>=stage.length){r.done=true;r.won=r.targets>=stage.goal;r.events.push({kind:'finish',won:r.won})}
 return r;
}
export function reward(s,stage,r){const earned=r.tokens+(r.won?25:5),newBest=Math.max(s.highestForm,r.bestForm),newStage=r.won?Math.min(STAGE_COUNT,stage.id+1):stage.id;return {earned,state:{...s,coins:Math.min(1e9,s.coins+earned),stage:newStage,highestForm:newBest,selectedForm:Math.max(s.selectedForm,newBest),runs:s.runs+1,best:Math.max(s.best,r.targets),totalTargets:s.totalTargets+r.targets,cleared:Math.max(s.cleared,r.won?stage.id:0)}}}
