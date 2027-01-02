// All distances in toy-world metres, all coins fictional. Seeded courses are local.
export const SAVE_KEY='lja:boulder-stampede:v1';
export const COURSE_COUNT=1000;
export const CAP=25;
export const ROCK_TIERS=[
 {name:'Weathered Stone',color:'#a1967c',roundness:.06},
 {name:'River Granite',color:'#96acba',roundness:.41},
 {name:'Mossy Jade',color:'#7cb26d',roundness:.59},
 {name:'Magma Basalt',color:'#ff7850',roundness:.76},
 {name:'Glacier Quartz',color:'#84d8eb',roundness:.88},
 {name:'Golden Meteor',color:'#efc45b',roundness:.99}
];
export const SLING_TIERS=[
 {name:'Wood & Hemp',color:'#c5a16c'},
 {name:'Racing Weave',color:'#e37b59'},
 {name:'Nylon Braid',color:'#58a5d4'},
 {name:'Vulcanized Rubber',color:'#6e797b'},
 {name:'Steel & Kevlar',color:'#80c5d9'},
 {name:'Titanium Pulse',color:'#7aefdf'}
];
export function tierIndex(level){return Math.min(5,Math.floor(clamp(level||0,0,CAP)/5))}
export function dragLane(start,dx,width){return clamp(start+dx/Math.max(100,width)*52,-20,20)}

export const THEMES=[
 {name:'Sunbeam Valley',sky:0x95d9ef,fog:0xc6e6c1,grass:0x97c74e,dark:0x5d9938,path:0xbcd877,tree:0x5ca431,hill:0x7eaf5f},
 {name:'Amber Highlands',sky:0xb7d9f7,fog:0xe2d9ac,grass:0xc8b358,dark:0x9ba446,path:0xe0c988,tree:0xab772d,hill:0xb3ab63},
 {name:'Pine Ridge',sky:0x9bcae7,fog:0xbdd8ce,grass:0x74ac59,dark:0x497d45,path:0xa9c49a,tree:0x337b49,hill:0x78967d},
 {name:'Snowmelt Pass',sky:0xb6d9f1,fog:0xe9edf1,grass:0xc9d9cf,dark:0x93af9a,path:0xefeee0,tree:0x397953,hill:0xa4b2bd}
];
export const TYPES={
 crate:{radius:1.25,hard:2.6,coins:8,loss:.94},
 fence:{radius:1.6,hard:3.5,coins:13,loss:.93},
 barrel:{radius:.9,hard:4,coins:10,loss:.96},
 shed:{radius:2.35,hard:9,coins:28,loss:.86},
 tower:{radius:1.65,hard:17,coins:38,loss:.80}
};
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export function courseFor(number){
 const id=clamp(Math.floor(number)||1,1,COURSE_COUNT),random=rng(id*89989+917),length= id===1?245:Math.round(255+random()*155+Math.min(35,id*.1));
 const phase=id===1?0:random()*6.283,theme=THEMES[Math.floor((id-1)/4)%THEMES.length], props=[];
 for(let d=22,i=0;d<length-14;d+=10+random()*9,i++){
  let type=i===0?'crate':i===1?'fence':i%7===5?'shed':i%9===7?'tower':['crate','barrel','fence'][Math.floor(random()*3)];
  let x=i<2?0:(random()-.5)*23;if(i%4===2)x*=.35;
  props.push({id:props.length,x,d,type,rotation:(random()-.5)*.65});
  if(i%3===0&&i>0)props.push({id:props.length,x:clamp(x+(x>0?-5:5),-16,16),d:d+2.5,type:'crate',rotation:random()});
 }
 return {id,length,phase,theme,props,seed:id*89989+917};
}
// Broad, slightly irregular downhill valley: the start apron is level in the
// lateral direction and the far hills are gentle enough for rolling to work.
export function ground(c,x,d){
 const t=Math.max(0,d), blend=Math.min(1,Math.max(0,t/20));
 const wave=Math.sin(t*.057+c.phase)-Math.sin(c.phase);
 return 6-.073*t+blend*(wave*.85+Math.sin(t*.112)*.3)+Math.max(0,Math.abs(x)-8)**1.25*.035+(Math.sin(x*.16+t*.021)*.19)*blend;
}
export function slope(c,x,d){return (ground(c,x,d+.35)-ground(c,x,d-.35))/.7}
export function fresh(){return {coins:0,course:1,size:0,power:0,income:0,totalRuns:0,best:0,totalSmashes:0,finished:0}}
export function restore(raw){let s=fresh();if(!raw||typeof raw!=='object')return s;for(let k of Object.keys(s)){let n=raw[k];let mx=k==='course'?COURSE_COUNT:['size','power','income'].includes(k)?CAP:1e9;let lo=k==='course'?1:0;if(Number.isInteger(n)&&n>=lo&&n<=mx)s[k]=n}return s}
export function stats(s){const rockTier=tierIndex(s.size),slingTier=tierIndex(s.power);return {radius:1.05+s.size*.085,launch:15+s.power*1.18+slingTier*.55,drag:(2.8-Math.min(1.72,s.size*.068))*(1-rockTier*.025),mass:1+s.size*.2,income:1+s.income*.1,rockTier,slingTier,roundness:ROCK_TIERS[rockTier].roundness}}
export function cost(s,k){if(!['size','power','income'].includes(k)||s[k]>=CAP)return Infinity;return Math.round(10*Math.pow(k==='income'?1.5:1.25,s[k]))}
export function upgrade(s,k){let p=cost(s,k);return Number.isFinite(p)&&s.coins>=p?{...s,[k]:s[k]+1,coins:s.coins-p}:null}
export function launch(s,c,power=1,aim=0){
 const a=stats(s),p=clamp(power,.15,1),ang=clamp(aim,-.39,.39),v=a.launch*(.38+.62*p);
 return {x:0,d:0,vx:v*Math.sin(ang),vd:v*Math.cos(ang),radius:a.radius,elapsed:0,coins:0,smashes:0,hit:new Set(),events:[],finished:false,done:false,travel:0};
}
function nearSegment(px,py,ax,ay,bx,by){let dx=bx-ax,dy=by-ay,t=((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy||1);t=clamp(t,0,1);return Math.hypot(px-ax-dx*t,py-ay-dy*t)}
export function step(s,c,r,dt,steer=0){
 if(r.done)return r;dt=clamp(dt,0,.1);if(!dt)return r;
 r.elapsed+=dt;r.events=[];const oldX=r.x,oldD=r.d,a=stats(s);
 const drag=a.drag*Math.pow(a.radius/r.radius,.66); r.vd+=(-9.81*slope(c,r.x,r.d)-drag)*dt;
 r.vd=Math.max(0,r.vd);
 // A held touch sets a fixed desired lane rather than a one-frame nudge.
 // Fast proportional lane tracking keeps the steering physical and smooth.
 if((steer&&typeof steer==='object'&&Number.isFinite(steer.target))||(typeof steer==='number'&&steer!==0)){
  const cap=Math.min(13.5,Math.max(2.5,3.3+r.vd*.78));
  const desired=typeof steer==='object'?clamp((clamp(steer.target,-20,20)-r.x)*3.6,-cap,cap):clamp(steer,-1,1)*cap;
  r.vx+=(desired-r.vx)*Math.min(1,dt*9.8);
 }else r.vx*=Math.exp(-1.8*dt);
 r.x+=r.vx*dt;r.d+=r.vd*dt;
 if(Math.abs(r.x)>20){r.x=clamp(r.x,-20,20);r.vx*=-.46;r.vd*=.98}
 r.travel+=Math.hypot(r.x-oldX,r.d-oldD);
 for(const p of c.props){
  if(r.hit.has(p.id)||Math.abs(p.d-r.d)>8+Math.abs(r.d-oldD))continue;
  const t=TYPES[p.type];
  if(nearSegment(p.x,p.d,oldX,oldD,r.x,r.d)>r.radius+t.radius)continue;
  r.hit.add(p.id);const strength=a.mass*Math.pow(r.radius/a.radius,2)*Math.hypot(r.vd,r.vx);
  if(strength>=t.hard){r.coins+=t.coins;r.smashes++;r.radius=Math.min(a.radius*1.8,r.radius+(p.type==='shed'||p.type==='tower'?.14:.085));r.events.push({kind:'smash',prop:p,radius:r.radius});r.vd*=1-(1-t.loss)/(1+s.size*.05+(r.radius/a.radius-1)*.5);r.vx*=.94}
  else{r.events.push({kind:'bump',prop:p});r.vd*=.68;r.vx+=(r.x>=p.x?1:-1)*1.8}
 }
 if(r.d>=c.length){r.d=c.length;r.finished=true;r.done=true}
 else if(r.vd<.45||r.elapsed>65){r.done=true}
 return r;
}
export function result(s,c,r){
 const distance=Math.floor(Math.max(0,r.d)),coins=Math.max(1,Math.floor((Math.floor(distance*.20)+r.coins+(r.finished?100:0))*stats(s).income));
 return {coins,distance,smashes:r.smashes,finished:r.finished,state:{...s,coins:Math.min(1e9,s.coins+coins),best:Math.max(s.best,distance),totalRuns:s.totalRuns+1,totalSmashes:s.totalSmashes+r.smashes,finished:s.finished+(r.finished?1:0),course:Math.min(COURSE_COUNT,s.course+(r.finished?1:0))}};
}
