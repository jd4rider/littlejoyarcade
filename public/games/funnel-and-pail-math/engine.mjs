export const LANES=4, CAPACITY=4, MAX_LEVEL=12, KEY='lja:funnel-and-pail-math:v1';
export const SPEEDS=Object.freeze([
 {name:'Calm',time:16.0,description:'Extra thinking time'},
 {name:'Easy',time:13.0,description:'Gentle practice'},
 {name:'Steady',time:10.5,description:'A comfortable pace'},
 {name:'Swift',time:8.6,description:'Quick thinking'},
 {name:'Rapid',time:7.0,description:'Fast practice'},
 {name:'Rocket',time:5.8,description:'A real challenge'},
]);
export const OPS=Object.freeze([{id:'mixed',label:'Mixed',symbol:'✦'},{id:'add',label:'Addition',symbol:'+'},{id:'subtract',label:'Subtraction',symbol:'−'},{id:'multiply',label:'Multiplication',symbol:'×'},{id:'divide',label:'Division',symbol:'÷'}]);
const operationIds=OPS.slice(1).map(x=>x.id);
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const normalizeSettings=value=>({speed:Number.isInteger(value?.speed)?clamp(value.speed,0,SPEEDS.length-1):2,op:OPS.some(o=>o.id===value?.op)?value.op:'mixed'});
export const scoreKey=value=>{const s=normalizeSettings(value);return s.op+':'+s.speed};
export function normalizeSave(raw){const settings=normalizeSettings(raw?.settings),bests={};for(let o of OPS)for(let i=0;i<SPEEDS.length;i++){let key=o.id+':'+i,n=Number(raw?.bests?.[key]);if(Number.isFinite(n)&&n>=0)bests[key]=Math.floor(Math.min(99999999,n))}return {settings,bests}}
export function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
const roll=(s,n)=>Math.floor(random(s)*n),choose=(s,items)=>items[roll(s,items.length)];
export function travelTime(s){return SPEEDS[s.settings.speed].time*Math.max(.56,1-.04*(s.level-1))}
export function makeEquation(s){
 const op=s.settings.op==='mixed'?choose(s,operationIds):s.settings.op,level=s.level;
 let a,b,answer,symbol;
 if(op==='add'){let max=Math.min(40,9+Math.floor((level-1)*3.2));a=roll(s,max+1);b=roll(s,max+1);answer=a+b;symbol='+'}
 else if(op==='subtract'){let max=Math.min(70,12+Math.floor((level-1)*5.2));a=roll(s,max+1);b=roll(s,a+1);answer=a-b;symbol='−'}
 else if(op==='multiply'){let max=Math.min(12,5+Math.floor((level-1)*.8));a=roll(s,max+1);b=roll(s,max+1);answer=a*b;symbol='×'}
 else {let max=Math.min(12,5+Math.floor((level-1)*.8));b=2+roll(s,Math.max(1,max-1));answer=roll(s,max+1);a=b*answer;symbol='÷'}
 return {op,a,b,answer,symbol,text:a+' '+symbol+' '+b};
}
export function create(settings={},seed=42){
 return {settings:normalizeSettings(settings),seed:seed>>>0,level:1,score:0,streak:0,bestStreak:0,correct:0,missed:0,wrong:0,elapsed:0,fullCount:0,buckets:[0,0,0,0],maxPerLane:2,drops:[],spawnClock:.18,nextLane:0,nextId:1,spawned:0,done:false,events:[]};
}
export function eligibleLane(s,lane){
 const d=s.drops.filter(x=>x.lane===lane);
 return s.buckets[lane]<CAPACITY&&d.length<clamp(s.maxPerLane||2,1,2)&&d.every(x=>x.y>=.39);
}
export function spawn(s){
 if(s.done)return null;
 let lane=-1;for(let i=0;i<LANES;i++){let j=(s.nextLane+i)%LANES;if(eligibleLane(s,j)){lane=j;break}}
 if(lane<0)return null;
 let eq=makeEquation(s);
 // Avoid identical visible expressions when possible, while preserving legitimate duplicate answers.
 for(let tries=0;tries<5&&s.drops.some(x=>x.text===eq.text);tries++)eq=makeEquation(s);
 const drop={...eq,id:s.nextId++,lane,y:0,travel:travelTime(s)};
 s.drops.push(drop);s.spawned++;s.nextLane=(lane+1)%LANES;
 s.events.push({type:'spawn',drop:{...drop}});
 return drop;
}
function miss(s,d){
 if(s.buckets[d.lane]>=CAPACITY)return;
 s.missed++;s.streak=0;
 s.buckets[d.lane]=Math.min(CAPACITY,s.buckets[d.lane]+1);
 const full=s.buckets[d.lane]===CAPACITY;
 if(full)s.fullCount++;
 s.events.push({type:'miss',drop:{...d},fill:s.buckets[d.lane],full});
 if(full)s.drops=s.drops.filter(x=>x.lane!==d.lane);
 if(s.fullCount===LANES){s.done=true;s.events.push({type:'over'})}
}
export function submit(s,raw){
 if(s.done)return {kind:'over'};
 const text=String(raw).trim();if(!/^\d{1,3}$/.test(text))return {kind:'empty'};
 const answer=Number(text);let choices=s.drops.filter(d=>d.answer===answer&&s.buckets[d.lane]<CAPACITY);
 choices.sort((a,b)=>(1-a.y)*a.travel-(1-b.y)*b.travel||a.id-b.id);
 if(!choices.length){s.streak=0;s.wrong++;let result={kind:'wrong',answer};s.events.push({type:'wrong',answer});return result}
 const d=choices[0];s.drops=s.drops.filter(x=>x.id!==d.id);s.correct++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);
 const points=10+Math.round((1-clamp(d.y,0,1))*10)+Math.min(10,Math.floor(s.streak/3)*2);s.score+=points;
 let old=s.level;s.level=Math.min(MAX_LEVEL,1+Math.floor(s.correct/8));
 const result={kind:'correct',drop:{...d},points,levelUp:s.level>old,level:s.level,streak:s.streak};
 s.events.push({type:'correct',...result});if(result.levelUp)s.events.push({type:'level',level:s.level});return result;
}
function stepSmall(s,dt){
 if(s.done)return;s.elapsed+=dt;
 for(let d of s.drops)d.y+=dt/d.travel;
 const landed=s.drops.filter(d=>d.y>=1).sort((a,b)=>a.id-b.id);
 if(landed.length){let ids=new Set(landed.map(d=>d.id));s.drops=s.drops.filter(d=>!ids.has(d.id));for(let d of landed){miss(s,d);if(s.done)break}}
 if(s.done)return;
 s.spawnClock-=dt;
 if(s.spawnClock<=0){const d=spawn(s);if(!d)s.spawnClock=.16;else if(s.spawned<4)s.spawnClock=clamp(travelTime(s)/14,.42,.85);else s.spawnClock=Math.max(.65,travelTime(s)/4.7)}
}
export function advance(s,seconds){
 if(s.done||!Number.isFinite(seconds)||seconds<=0)return;
 let left=Math.min(seconds,5);while(left>1e-8&&!s.done){const dt=Math.min(left,1/30);stepSmall(s,dt);left-=dt}
}
export function liveEquations(s){return [...s.drops].sort((a,b)=>a.lane-b.lane||b.y-a.y)}
