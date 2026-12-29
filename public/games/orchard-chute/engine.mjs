export const WIDTH=320, HEIGHT=450, LEVELS=128, STEP=1000/60;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n)=>{n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0};
export const fruitStyles=[
  {name:'Orange', rind:'#e28320', flesh:'#ffb244', pale:'#ffe6a0', dark:'#ec731f', leaf:'#63a14a'},
  {name:'Watermelon',rind:'#347f53',flesh:'#ed5577',pale:'#ffe4b9',dark:'#b71f48',leaf:'#7eb837'},
  {name:'Kiwi',rind:'#9b6c42',flesh:'#a4cf54',pale:'#f1f5be',dark:'#4c752d',leaf:'#7ca952'},
  {name:'Lemon',rind:'#e6aa22',flesh:'#f9d84d',pale:'#fff6a9',dark:'#e1a22c',leaf:'#79b65b'},
  {name:'Plum',rind:'#78426e',flesh:'#f794b4',pale:'#ffe2cf',dark:'#af4877',leaf:'#5aab69'},
];
export function levelFor(number){const n=clamp(Math.floor(Number(number)||1),1,LEVELS), k=n-1,r=hash(k+239);
  const two=k>=4 && (k%5!==0), second=k>=2 && k%7!==5;
  const firstWidth=k===0?79:76+(r%12), lastWidth=second?Math.min(firstWidth-8,57+((r>>>5)%12)):firstWidth;
  const gateList=[{y:173,width:firstWidth,x:160+(k===0?0:((r>>>11)%19-9)),depth:51}];
  if(second)gateList.push({y:304,width:lastWidth,x:160+((r>>>16)%25-12),depth:51});
  // Every large fruit exceeds the smallest aperture. Two fruits are physically spaced before the drop.
  const fruitCount=two?2:1, fruits=[];
  for(let i=0;i<fruitCount;i++){const rr=hash(r+i+3),rx=k===0?55:49+(rr%8),ry=k===0?55:48+((rr>>>6)%9);
    fruits.push({x:two?(i===0?83:237):160+((r>>>22)%15-7),y:two?64+(i*8):68,rx:rx,ry:ry,type:k===0?1:(k+i+(rr%3))%fruitStyles.length,phase:(rr%17)/34});
  }
  const limit=fruitCount*(second?7:5)+3;
  return {number:n,gates:gateList,fruits,limit,theme:k===0?'First squeeze':second?'Double drop':two?'Orchard pair':'Fresh harvest'};
}
export const vec=(x,y)=>({x,y});
export const cross=(a,b,p)=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);
export function signedArea(points){let a=0; for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length];a+=p.x*q.y-q.x*p.y;}return a/2;}
export const area=points=>Math.abs(signedArea(points));
export function centroid(points){let a=0,x=0,y=0;for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length],c=p.x*q.y-q.x*p.y; a+=c;x+=(p.x+q.x)*c;y+=(p.y+q.y)*c;}return Math.abs(a)<1e-7?vec(points[0].x,points[0].y):vec(x/(3*a),y/(3*a));}
export function ellipse(f){const points=[];for(let i=0;i<24;i++){const t=2*Math.PI*i/24+f.phase;points.push(vec(f.x+Math.cos(t)*f.rx,f.y+Math.sin(t)*f.ry));}return points;}
const same=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<1e-5;
function clean(poly){const out=[];for(const p of poly)if(!out.length||!same(out.at(-1),p))out.push(p);if(out.length>1&&same(out[0],out.at(-1)))out.pop();return out;}
function half(poly,a,b,sign){const out=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],u=cross(a,b,p)*sign,v=cross(a,b,q)*sign; if(u>=-1e-7)out.push(vec(p.x,p.y));if((u>1e-7&&v< -1e-7)||(u< -1e-7&&v>1e-7)){const t=u/(u-v);out.push(vec(p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t));}}return clean(out);}
export function splitPolygon(poly,a,b,minArea=72){
  const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;if(len2<64)return null;
  // The actual finite stroke must enter and leave the fruit; never extend a near-miss into a cut.
  const ts=[]; for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],u=cross(a,b,p),v=cross(a,b,q);if(u*v<0||Math.abs(u)<1e-7){const t=Math.abs(u)<1e-7?0:u/(u-v),ix=p.x+(q.x-p.x)*t,iy=p.y+(q.y-p.y)*t;ts.push(((ix-a.x)*dx+(iy-a.y)*dy)/len2);}}
  if(ts.length<2||Math.min(...ts)<-1e-5||Math.max(...ts)>1+1e-5||Math.max(...ts)-Math.min(...ts)<.001)return null;
  const left=half(poly,a,b,1),right=half(poly,a,b,-1);if(left.length<3||right.length<3||area(left)<minArea||area(right)<minArea)return null;
  return {left,right,normal:vec(-dy/Math.sqrt(len2),dx/Math.sqrt(len2))};
}
function shape(M,points,opts={}){const p=centroid(points);return M.Body.create({...opts,position:p,vertices:points.map(q=>vec(q.x,q.y))});}
export function gateWalls(g){const l=g.x-g.width/2,r=g.x+g.width/2,s=g.y,t=g.y+g.depth;return [
  [vec(6,s),vec(l,t),vec(l,t+10),vec(6,t+10)],
  [vec(314,s),vec(314,t+10),vec(r,t+10),vec(r,t)]
];}
export function createGame(M,number=1){
  const level=levelFor(number), engine=M.Engine.create({enableSleeping:false,positionIterations:9,velocityIterations:6,constraintIterations:2});engine.gravity.y=0.9;engine.gravity.scale=.001;
  const world=engine.world, walls=[],pieces=[],events=[];
  const addStatic=(poly)=>{const v=shape(M,poly,{isStatic:true,friction:.015,frictionStatic:0,restitution:.05});walls.push(v);M.Composite.add(world,v);};
  addStatic([vec(-23,-110),vec(6,-110),vec(6,HEIGHT+100),vec(-23,HEIGHT+100)]);
  addStatic([vec(314,-110),vec(343,-110),vec(343,HEIGHT+100),vec(314,HEIGHT+100)]);
  for(const g of level.gates)for(const p of gateWalls(g))addStatic(p);
  const makePiece=(points,type,source,cuts=0,vel=vec(0,0),angular=0)=>{
    const b=shape(M,points,{friction:.012,frictionStatic:0,frictionAir:.012,restitution:.035,density:.0017,slop:.025,label:'fruit'});
    M.Body.setVelocity(b,vel);M.Body.setAngularVelocity(b,angular);const item={body:b,type,source,cuts,mass:area(points),initialAngle:b.angle};pieces.push(item);M.Composite.add(world,b);return item;};
  for(let i=0;i<level.fruits.length;i++){const f=level.fruits[i];makePiece(ellipse(f),f.type,i);}
  const total=pieces.reduce((sum,p)=>sum+p.mass,0);let collected=0,moves=level.limit,ticks=0,lastCut=-100,lastFlow=0,phase='playing',nudges=3,finalized=false;
  function disposePiece(p){const i=pieces.indexOf(p);if(i>=0)pieces.splice(i,1);M.Composite.remove(world,p.body);}
  function step(){if(phase!=='playing'&&phase!=='settling')return;M.Engine.update(engine,STEP);ticks++;
    for(const p of [...pieces])if(p.body.bounds.min.y>HEIGHT-8){collected+=p.mass;lastFlow=ticks;events.push({type:'collect',x:p.body.position.x,y:HEIGHT-24,fruit:p.type});disposePiece(p);}
    if(!pieces.length){phase='won';if(!finalized){events.push({type:'win'});finalized=true;}return;}
    if(moves===0&&ticks-Math.max(lastCut,lastFlow)>210){let still=pieces.every(p=>Math.hypot(p.body.velocity.x,p.body.velocity.y)<.11&&Math.abs(p.body.angularVelocity)<.01);if(still||ticks-Math.max(lastCut,lastFlow)>540){phase='lost';events.push({type:'lose'});}}
  }
  function cut(a,b){if(phase!=='playing'||moves<=0)return {count:0,centers:[]};
    const cuts=[];for(const item of [...pieces]){const p=item.body.vertices.map(v=>vec(v.x,v.y));const split=splitPolygon(p,a,b);if(split)cuts.push({item,split});}
    if(!cuts.length)return {count:0,centers:[]};
    moves--;lastCut=ticks;const centers=[];
    for(const {item,split} of cuts){const b=item.body;centers.push({...b.position,type:item.type});const v=vec(b.velocity.x,b.velocity.y),spin=b.angularVelocity;disposePiece(item);
      const centerA=centroid(split.left),centerB=centroid(split.right);const outward=Math.sign((centerA.x-centerB.x)*split.normal.x+(centerA.y-centerB.y)*split.normal.y)||1;
      const impulse=.42, n=vec(split.normal.x*outward,split.normal.y*outward);
      const q1=makePiece(split.left,item.type,item.source,item.cuts+1,vec(v.x+n.x*impulse,v.y+n.y*impulse),spin-.018);
      const q2=makePiece(split.right,item.type,item.source,item.cuts+1,vec(v.x-n.x*impulse,v.y-n.y*impulse),spin+.018);
      // Tiny outward separation avoids the two coincident faces re-entering one another.
      M.Body.translate(q1.body,vec(n.x*.23,n.y*.23));M.Body.translate(q2.body,vec(-n.x*.23,-n.y*.23));
    }
    if(moves===0)phase='settling';events.push({type:'cut',count:cuts.length,centers});return {count:cuts.length,centers};
  }
  // Physical shake: make actual jammed fruit rotate and settle. It never deletes or teleports a piece.
  function nudge(){if((phase!=='playing'&&phase!=='settling')||nudges<=0)return false;nudges--;
    const direction=nudges%2===0?-1:1;for(const p of pieces){const b=p.body;M.Body.setVelocity(b,{x:clamp(b.velocity.x+direction*2,-4,4),y:Math.min(b.velocity.y,-2.3)});M.Body.setAngularVelocity(b,b.angularVelocity+direction*.065);}events.push({type:'nudge'});lastCut=ticks;return true;}
  return {engine,level,walls,pieces,events,total,step,cut,nudge,get collected(){return collected;},get moves(){return moves;},get ticks(){return ticks;},get phase(){return phase;},get nudges(){return nudges;},get percent(){return Math.min(100,Math.floor((collected/total)*100+.00001));}};
}
