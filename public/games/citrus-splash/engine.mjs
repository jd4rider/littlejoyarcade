export const W=320,H=420,KEY='lja:citrus-splash:v1',MODES=['classic','rush','zen','daily'];
export const FRUITS=[
 {name:'Watermelon',skin:'#348c63',light:'#b8da70',flesh:'#ff627e',seed:'#4a243a',shape:'melon'},
 {name:'Orange',skin:'#ed8626',light:'#ffdb72',flesh:'#ffc644',seed:'#fff0b3',shape:'orange'},
 {name:'Kiwi',skin:'#9e6b40',light:'#d6b76d',flesh:'#a6df60',seed:'#3e422d',shape:'kiwi'},
 {name:'Plum',skin:'#7d4bb0',light:'#e0aafa',flesh:'#f6be73',seed:'#9c613d',shape:'plum'},
 {name:'Apple',skin:'#e34a59',light:'#ffab89',flesh:'#ffefbd',seed:'#794b3a',shape:'apple'},
 {name:'Lemon',skin:'#f5c936',light:'#fff5a0',flesh:'#ffe987',seed:'#fff9c7',shape:'lemon'}
];
function rand(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
export function daySeed(date=new Date()){return Number(date.toISOString().slice(0,10).replaceAll('-',''))}
export function create(mode='classic',seed=1){if(!MODES.includes(mode))mode='classic';return {mode,seed:seed>>>0,rng:seed>>>0,t:0,score:0,lives:3,round:1,next:0.2,volley:0,items:[],id:0,combo:0,comboBest:0,chainAt:-99,fruit:0,status:'live',events:[],missed:0}}
export function readSave(x){const bounded=n=>Number.isFinite(n)?Math.max(0,Math.min(999999999,Math.floor(n))):0;return {classic:bounded(x?.classic),rush:bounded(x?.rush),zen:bounded(x?.zen),dailyDate:typeof x?.dailyDate==='string'?x.dailyDate:'',daily:bounded(x?.daily),runs:bounded(x?.runs)}}
export function record(save,s,date=new Date()){const key=date.toISOString().slice(0,10);if(s.mode==='daily'){if(save.dailyDate!==key){save.dailyDate=key;save.daily=0}save.daily=Math.max(save.daily,s.score)}else save[s.mode]=Math.max(save[s.mode],s.score);return save}
export function remaining(s){return s.mode==='rush'||s.mode==='daily'?Math.max(0,60-s.t):Infinity}
export function distanceToSegment(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-(ax+t*dx),y-(ay+t*dy))}
function event(s,type,item,extra={}){s.events.push({type,x:item.x,y:item.y,kind:item.kind,...extra})}
function harm(s,item){s.combo=0;if(s.mode==='classic'){s.lives--;if(s.lives<=0){s.lives=0;s.status='lost'}}else if(s.mode==='rush'||s.mode==='daily')s.score=Math.max(0,s.score-15);event(s,'hazard',item)}
function spawn(s){
 const d=Math.min(18,s.round-1),n=Math.min(5,2+Math.floor(d/4)+(rand(s)<.35?1:0)),offset=(rand(s)-.5)*20;
 for(let i=0;i<n;i++){
  const r=22+rand(s)*6,x=43+(W-86)*(i/(n-1))+offset;
  const apex=65+rand(s)*150,vy=-Math.sqrt(2*650*(H+r-apex));
  const kind=Math.floor(rand(s)*FRUITS.length);
  s.items.push({id:++s.id,x,y:H+r,r,vx:(W/2-x)*(.23+rand(s)*.23)+(rand(s)-.5)*42,vy,spin:(rand(s)-.5)*3,angle:rand(s)*Math.PI*2,kind,age:0,delay:i*.12,cut:false});
 }
 if(s.mode!=='zen'&&s.volley>=2&&rand(s)<Math.min(.60,.18+d*.035)){
  const x=50+rand(s)*(W-100),r=19;
  s.items.push({id:++s.id,x,y:H+r,r,vx:(W/2-x)*.24,vy:-Math.sqrt(2*650*(H+r-(110+rand(s)*90))),spin:1.4,angle:0,kind:-1,age:0,delay:.2,cut:false});
 }
 s.volley++;s.next=Math.max(1.05,2.15-d*.055);
}
export function slice(s,ax,ay,bx,by){
 if(s.status!=='live'||![ax,ay,bx,by].every(Number.isFinite)||Math.hypot(bx-ax,by-ay)<4)return [];
 const hits=s.items.filter(i=>!i.cut&&i.age>=i.delay&&i.y>-i.r&&i.y<H+i.r*.3&&distanceToSegment(i.x,i.y,ax,ay,bx,by)<=i.r*.86);
 const dx=bx-ax,dy=by-ay;hits.sort((a,b)=>((a.x-b.x)*dx+(a.y-b.y)*dy));
 const results=[];
 for(const i of hits){if(s.status!=='live')break;i.cut=true;
  if(i.kind===-1){harm(s,i);results.push('hazard');continue}
  s.combo=s.t-s.chainAt<=.34?s.combo+1:1;s.chainAt=s.t;s.comboBest=Math.max(s.comboBest,s.combo);s.fruit++;
  const gain=10+Math.min(30,Math.max(0,s.combo-1)*5);s.score+=gain;event(s,'cut',i,{gain,combo:s.combo,r:i.r,angle:i.angle});results.push('cut');
 }
 s.items=s.items.filter(i=>!i.cut);return results;
}
export function advance(s,dt){
 if(s.status!=='live'||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(.05,dt);s.t+=dt;s.round=1+Math.floor(s.t/12);
 if(remaining(s)<=0){s.status='won';return}
 if(s.t-s.chainAt>.34)s.combo=0;
 s.next-=dt;if(s.next<=0)spawn(s);
 for(const i of s.items){i.age+=dt;if(i.age<i.delay)continue;i.x+=i.vx*dt;i.y+=i.vy*dt;i.vy+=650*dt;i.angle+=i.spin*dt;
  if(i.x<i.r){i.x=i.r;i.vx=Math.abs(i.vx)}else if(i.x>W-i.r){i.x=W-i.r;i.vx=-Math.abs(i.vx)}
  if(i.y>H+i.r+3&&i.vy>0){i.cut=true;if(i.kind>=0){s.missed++;if(s.mode==='classic'&&s.status==='live'){s.lives--;s.combo=0;event(s,'miss',i);if(s.lives<=0){s.lives=0;s.status='lost'}}}}
 }
 s.items=s.items.filter(i=>!i.cut);
}
