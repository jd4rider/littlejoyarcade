export const SAVE_KEY='lja-metro-mice-best';
export const BRANCH={swiss:0,cheddar:1,blu:2};
export const plans=[
 {name:'Training Yard',real:false,headway:0,service:[[0,0],[1,1],[0,2]]},
 {name:'Lunch Line',real:true,headway:7,service:[[0,0],[1,1],[0,2],[0,1],[1,0],[1,2]]},
 {name:'Rush Hour',real:true,headway:4,service:[[1,2],[0,0],[0,2],[1,1],[0,1],[1,0],[1,2],[0,0],[1,1]]},
 {name:'Midnight Express',real:true,headway:3,service:[[0,2],[1,0],[0,1],[0,2],[1,1],[1,0],[0,2],[1,2],[0,0],[1,1],[0,0],[1,2]]}
];
export function start(level=0,total=0){
 const plan=plans[level];
 const r={level,total,plan,beat:0,entered:0,trains:[],queue:[[],[]],open:[true,false],s1:false,s2:false,delivered:0,strikes:0,peakQueue:0,events:[],phase:'play'};
 if(!plan.real){const [i,d]=plan.service[r.entered++];r.queue[i].push({d,id:r.entered})}
 return r;
}
export function step(r){
 if(r.phase!=='play')return r;
 r.beat++;r.events=[];
 for(let i=r.trains.length-1;i>=0;i--){
  const t=r.trains[i]; t.pos++;
  if(t.pos===7&&t.branch===null){if(r.s1)t.branch='swiss'}
  if(t.pos===9&&t.branch===null)t.branch=r.s2?'blu':'cheddar';
  if(t.pos===(t.branch==='swiss'?12:14)){
    if(t.d===BRANCH[t.branch]){r.delivered++;r.total++;r.events.push('delivered')}
    else {r.strikes++;r.events.push('wrong')}
    r.trains.splice(i,1);
  }
 }
 if(r.plan.real ? (r.beat-1)%r.plan.headway===0 : !r.trains.length&&!r.queue.some(q=>q.length)){
   if(r.entered<r.plan.service.length){const [i,d]=r.plan.service[r.entered++];r.queue[i].push({d,id:r.entered});}
 }
 for(let line=0;line<2;line++){
   if(r.open[line]&&r.queue[line].length&&!r.trains.some(t=>t.line===line&&t.pos<3)){
    r.trains.push({...r.queue[line].shift(),line,pos:0,branch:null});
   }
 }
 if(r.trains.some((t,i)=>t.pos>=4&&t.pos<=9&&r.trains.some((o,j)=>j>i&&o.pos>=4&&Math.abs(t.pos-o.pos)<=1&&(o.branch===null||t.branch===null||o.branch===t.branch)))){
   r.events.push('collision');r.phase='failed';return r;
 }
 const queued=r.queue[0].length+r.queue[1].length;
 r.peakQueue=Math.max(r.peakQueue,queued);
 if(queued>4&&r.plan.real){r.events.push('overflow');r.phase='failed';}
 if(r.strikes>=(!r.plan.real?1:2))r.phase='failed';
 else if(r.phase==='play'&&r.entered>=r.plan.service.length&&!queued&&!r.trains.length)r.phase='cleared';
 return r;
}
