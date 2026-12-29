import {VERIFIED_SEEDS} from './verified-levels.mjs?v=1.2';
import {CROWD_SEEDS} from './crowd-levels.mjs?v=1.3';
export const WIDTH=320, HEIGHT=510, CLASSIC_LEVELS=128, ORIGINAL_LEVELS=320, MEGA_LEVELS=ORIGINAL_LEVELS+VERIFIED_SEEDS.length, LEVELS=MEGA_LEVELS+CROWD_SEEDS.length, STEP=1000/60;
export const PRESS={x:160,y:465,radius:25,left:131,right:189,feedY:419,feedDepth:26,feedWidth:112};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(n)=>{n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return (n^n>>>16)>>>0};
const LEGACY_FRUIT_COUNT=5;
export const fruitStyles=[
  {name:'Orange', rind:'#e28320', flesh:'#ffb244', pale:'#ffe6a0', dark:'#ec731f', leaf:'#63a14a'},
  {name:'Watermelon',rind:'#347f53',flesh:'#ed5577',pale:'#ffe4b9',dark:'#b71f48',leaf:'#7eb837'},
  {name:'Kiwi',rind:'#9b6c42',flesh:'#a4cf54',pale:'#f1f5be',dark:'#4c752d',leaf:'#7ca952'},
  {name:'Lemon',rind:'#e6aa22',flesh:'#f9d84d',pale:'#fff6a9',dark:'#e1a22c',leaf:'#79b65b'},
  {name:'Plum',rind:'#78426e',flesh:'#f794b4',pale:'#ffe2cf',dark:'#af4877',leaf:'#5aab69'},
  {name:'Apple',rind:'#dc3434',flesh:'#f8d397',pale:'#fff5d0',dark:'#bd6f28',leaf:'#5bad55'},
];
// Thousands bank: geometry is chosen by seed, with no changes to the first 320 IDs.
// Different physical fruit sizes, packing, gate widths, offsets, heights and
// single/double funnels create the puzzles. Only fully solved seeds are listed.
export function levelCandidate(seed,number=ORIGINAL_LEVELS+1){
  const h=hash(seed+704071),family=seed%4, count=[3+(h%3),4+(h%4),5+(h%4),4+(h%4)][family];
  const two=family===1||family===3||(family===2&&h%4!==0)||(family===0&&h%5===0);
  const width=(family===0?85:family===3?73:78)+((h>>>4)%14), gx=160+((h>>>10)%37-18), sy=225+((h>>>16)%12);
  const gates=[{y:sy,width,x:gx,depth:42+((h>>>19)%7)}];
  if(two)gates.push({y:333+((h>>>23)%11),width:Math.min(width-9,(family===3?54:60)+((h>>>7)%13)),x:160+((h>>>12)%57-28),depth:40+((h>>>28)%5)});
  const big=hash(h+83),rx=Math.max(Math.ceil(width/2)+5,46+big%6),ry=44+((big>>>7)%8);
  const shift=(big>>>12)%7-3,fruits=[{x:gx+shift,y:168+(big>>>16)%6-3,rx,ry,type:1,phase:((big>>>22)%19)/38}];
  const slots=[{x:62,y:119,rx:29,ry:29},{x:258,y:121,rx:28,ry:28},{x:160,y:49,rx:25,ry:26},
    {x:61,y:42,rx:25,ry:26},{x:257,y:41,rx:26,ry:25},{x:65,y:184,rx:22,ry:23},{x:255,y:183,rx:22,ry:22}];
  // Vary the order of the six outer/upper locations so smaller puzzles are not
  // merely scaled copies of one layout; the bottom corners stay late in dense piles.
  const order=(h&1)?[1,0,3,2,4,6,5]:[0,1,2,4,3,5,6];
  for(let i=0;i<count-1;i++){const id=order[i],q=slots[id],rr=hash(h+37*i+791),rX=q.rx+((rr>>>3)%9-4),rY=q.ry+((rr>>>9)%9-4);
    fruits.push({x:q.x+((rr>>>15)%9-4),y:q.y+((rr>>>21)%9-4),rx:rX,ry:rY,type:(seed+i*3+rr%5)%LEGACY_FRUIT_COUNT,phase:(rr%19)/38});}
  return {number,gates,fruits,limit:count*7+8,theme:['Open orchard','Double crush','Mixed harvest','Narrow squeeze'][family],pile:true};
}
// A physically huge central melon stops the crowd. Smaller convex fruit
// occupy two upper rows and edge lanes before gravity packs them behind it.
export function crowdCandidate(seed,number=MEGA_LEVELS+1){
  const h=hash(seed+930551),many=seed===1?22:16+h%9,rx=seed===1?121:116+((h>>>4)%8),ry=94+((h>>>9)%7),
    mx=160+((h>>>13)%5-2),my=172+((h>>>17)%4);
  const gates=[{x:160+((h>>>19)%19-9),y:237+((h>>>6)%8),width:92+((h>>>14)%12),depth:43+((h>>>22)%4)}];
  if(seed!==1&&seed%4!==0)gates.push({x:160+((h>>>8)%33-16),y:335+((h>>>18)%8),width:64+((h>>>24)%12),depth:40+((h>>>29)%4)});
  const fruits=[{x:mx,y:my,rx,ry,type:1,phase:(h%17)/36}];
  const top=[],lower=[],edges=[];
  for(let j=0;j<8;j++){top.push({x:27+38*j,y:18,edge:false});lower.push({x:27+38*j,y:53,edge:false});}
  for(let j=0;j<4;j++){edges.push({x:20,y:92+j*34,edge:true});edges.push({x:300,y:93+j*34,edge:true});}
  const slots=[...lower,...top,...edges];
  for(let j=0;j<many;j++){const q=slots[j],r=hash(h+101*j+11),size=q.edge?10+(r%3):12+(r%4),t=(seed+j)%11===0?0:5;
    fruits.push({x:q.x+(q.edge?0:((r>>>7)%3-1)),y:q.y+((r>>>9)%3-1),rx:size,ry:size+((r>>>14)%3-1),type:t,phase:((r>>>17)%19)/40});}
  return {number,gates,fruits,limit:many*3+24,theme:['Big Squeeze','Apple avalanche','Melon mountain','Orchard cascade'][seed%4],pile:true,crowd:true};
}
export function levelFor(number){const n=clamp(Math.floor(Number(number)||1),1,LEVELS);
  if(n>MEGA_LEVELS)return crowdCandidate(CROWD_SEEDS[n-MEGA_LEVELS-1],n);
  if(n>ORIGINAL_LEVELS)return levelCandidate(VERIFIED_SEEDS[n-ORIGINAL_LEVELS-1],n);
  const k=n-1,r=hash(k+239);
  if(n>CLASSIC_LEVELS){
    const index=n-CLASSIC_LEVELS-1, seed=hash(index+4751), width=index===0?88:77+seed%12;
    const gates=[{y:215+((seed>>>7)%8),width,x:160+((seed>>>12)%21-10),depth:43},
      {y:335+((seed>>>3)%8),width:Math.min(width-9,61+((seed>>>19)%10)),x:160+((seed>>>23)%25-12),depth:43}];
    // A large fruit blocks the opening while differently-sized fruit pile up behind it.
    // Distinct geometry, not just different colors, is deterministic for every level.
    const spots=[{x:160,y:166,rx:47+(seed%4),ry:45+(seed>>>6)%5},
      {x:65,y:112,rx:26,ry:27},{x:255,y:116,rx:28,ry:25},
      {x:160,y:91,rx:24,ry:25},{x:61,y:40,rx:26,ry:25},
      {x:254,y:42,rx:25,ry:27},{x:159,y:34,rx:23,ry:23}];
    const order=[0,1,2,3,4,5,6], count=index===0?6:4+seed%4,fruits=order.slice(0,count).map((j,i)=>{
      const q=spots[j],rr=hash(seed+11*i+31),t=i===0?1:(index+i*2)%LEGACY_FRUIT_COUNT;
      return {x:q.x+(i===0?((rr>>>10)%5-2):((rr>>>10)%7-3)),y:q.y+((rr>>>16)%5-2),
        rx:q.rx+(i?rr%5-2:0),ry:q.ry+(i?(rr>>>5)%5-2:0),type:t,phase:(rr%17)/34};
    });
    return {number:n,gates,fruits,limit:count*6+8,theme:index===0?'Piled high':index%3===0?'Grand harvest':index%3===1?'Orchard crush':'Juicy layers',pile:true};
  }
  const two=k>=4 && (k%5!==0), second=k>=2 && k%7!==5;
  const firstWidth=k===0?79:76+(r%12), lastWidth=second?Math.min(firstWidth-8,57+((r>>>5)%12)):firstWidth;
  const gateList=[{y:173,width:firstWidth,x:160+(k===0?0:((r>>>11)%19-9)),depth:51}];
  if(second)gateList.push({y:304,width:lastWidth,x:160+((r>>>16)%25-12),depth:51});
  // Every large fruit exceeds the smallest aperture. Two fruits are physically spaced before the drop.
  const fruitCount=two?2:1, fruits=[];
  for(let i=0;i<fruitCount;i++){const rr=hash(r+i+3),rx=k===0?55:49+(rr%8),ry=k===0?55:48+((rr>>>6)%9);
    fruits.push({x:two?(i===0?83:237):160+((r>>>22)%15-7),y:two?64+(i*8):68,rx:rx,ry:ry,type:k===0?1:(k+i+(rr%3))%LEGACY_FRUIT_COUNT,phase:(rr%17)/34});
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
export function createGame(M,number=1){return createGameForLevel(M,levelFor(number));}
export function createGameForLevel(M,level){
  const engine=M.Engine.create({enableSleeping:false,positionIterations:9,velocityIterations:6,constraintIterations:2});engine.gravity.y=0.9;engine.gravity.scale=.001;
  const world=engine.world, walls=[],pieces=[],events=[],processing=[],puree=fruitStyles.map(()=>0);
  const addStatic=(poly)=>{const v=shape(M,poly,{isStatic:true,friction:.015,frictionStatic:0,restitution:.05});walls.push(v);M.Composite.add(world,v);};
  addStatic([vec(-23,-110),vec(6,-110),vec(6,HEIGHT+100),vec(-23,HEIGHT+100)]);
  addStatic([vec(314,-110),vec(343,-110),vec(343,HEIGHT+100),vec(314,HEIGHT+100)]);
  for(const g of level.gates)for(const p of gateWalls(g))addStatic(p);
  const feeder={x:PRESS.x,y:PRESS.feedY,width:PRESS.feedWidth,depth:PRESS.feedDepth};
  for(const p of gateWalls(feeder))addStatic(p);
  // The real collision bodies rotate in opposite directions. The narrow central
  // nip is a physical intake, not a score trigger tied to cut count or size.
  const rotors=[PRESS.left,PRESS.right].map(x=>M.Bodies.polygon(x,PRESS.y,16,PRESS.radius,{isStatic:true,friction:.08,frictionStatic:0,restitution:0,label:'juicer roller'}));
  M.Composite.add(world,rotors);
  const half=PRESS.feedWidth/2;
  addStatic([vec(6,PRESS.feedY+PRESS.feedDepth),vec(PRESS.x-half,PRESS.feedY+PRESS.feedDepth),vec(PRESS.x-half,HEIGHT+15),vec(6,HEIGHT+15)]);
  addStatic([vec(PRESS.x+half,PRESS.feedY+PRESS.feedDepth),vec(314,PRESS.feedY+PRESS.feedDepth),vec(314,HEIGHT+15),vec(PRESS.x+half,HEIGHT+15)]);
  const makePiece=(points,type,source,cuts=0,vel=vec(0,0),angular=0)=>{
    const b=shape(M,points,{friction:.012,frictionStatic:0,frictionAir:.012,restitution:.035,density:.0017,slop:.025,label:'fruit'});
    M.Body.setVelocity(b,vel);M.Body.setAngularVelocity(b,angular);const item={body:b,type,source,cuts,mass:area(points),initialAngle:b.angle};pieces.push(item);M.Composite.add(world,b);return item;};
  for(let i=0;i<level.fruits.length;i++){const f=level.fruits[i];makePiece(ellipse(f),f.type,i);}
  const total=pieces.reduce((sum,p)=>sum+p.mass,0);let collected=0,moves=level.limit,ticks=0,lastCut=-100,lastFlow=0,phase='playing',nudges=3,finalized=false,rotorAngle=0;
  const finalGate=level.gates.at(-1), exitY=finalGate.y+finalGate.depth+10;
  function rotorContact(b){return rotors.some(r=>{
    const dx=Math.max(b.bounds.min.x-r.position.x,0,r.position.x-b.bounds.max.x),dy=Math.max(b.bounds.min.y-r.position.y,0,r.position.y-b.bounds.max.y);
    if(dx*dx+dy*dy>(PRESS.radius+3)**2)return false;
    const point=r.position,verts=b.vertices;let near=Infinity,inside=true,sign=0;
    for(let i=0;i<verts.length;i++){const a=verts[i],q=verts[(i+1)%verts.length],c=cross(a,q,point);if(Math.abs(c)>1e-7){const k=Math.sign(c);if(sign&&sign!==k)inside=false;sign=k;}
      const x=q.x-a.x,y=q.y-a.y,denom=x*x+y*y,t=clamp(((point.x-a.x)*x+(point.y-a.y)*y)/(denom||1),0,1);near=Math.min(near,Math.hypot(point.x-a.x-t*x,point.y-a.y-t*y));}
    return inside||near<=PRESS.radius+1.8;
  });}
  function intake(p){const b=p.body,center=vec(b.position.x,b.position.y);
    processing.push({mass:p.mass,type:p.type,position:center,points:b.vertices.map(v=>vec(v.x-center.x,v.y-center.y)),angle:0,age:0,duration:18+Math.min(16,Math.floor(Math.sqrt(p.mass)*.18))});
    lastFlow=ticks;events.push({type:'grind',x:center.x,y:center.y,fruit:p.type});disposePiece(p);
  }
  function disposePiece(p){const i=pieces.indexOf(p);if(i>=0)pieces.splice(i,1);M.Composite.remove(world,p.body);}
  function step(){if(phase!=='playing'&&phase!=='settling')return;
    rotorAngle+=.09;M.Body.setAngle(rotors[0],-rotorAngle);M.Body.setAngle(rotors[1],rotorAngle);
    for(const p of pieces){const b=p.body;
      if(b.bounds.min.y>exitY-1 && b.position.y>PRESS.feedY-23){
        // Motor's inward/downward traction is a real force on an arriving rigid polygon.
        M.Body.applyForce(b,b.position,{x:clamp((PRESS.x-b.position.x)*.00012,-.0035,.0035)*b.mass,y:.0012*b.mass});
      }
    }
    M.Engine.update(engine,STEP);ticks++;
    for(const p of [...pieces]){const b=p.body;
      // Only fruit which fully cleared the actual last gate can be processed. The
      // rotor collision or central nip feeds its complete conserved mass to the puree.
      const nip=b.bounds.max.y>PRESS.y-7&&b.bounds.min.y<PRESS.y+18&&b.bounds.min.x<PRESS.x+13&&b.bounds.max.x>PRESS.x-13;
      if(b.bounds.min.y>exitY-1&&(rotorContact(b)||nip))intake(p);
    }
    for(let i=processing.length-1;i>=0;i--){const p=processing[i];p.age++;if(p.age>=p.duration){puree[p.type]+=p.mass;collected+=p.mass;lastFlow=ticks;events.push({type:'collect',x:PRESS.x,y:HEIGHT-22,fruit:p.type});processing.splice(i,1);}}
    if(!pieces.length&&!processing.length){phase='won';if(!finalized){events.push({type:'win'});finalized=true;}return;}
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
  return {engine,level,walls,rotors,pieces,processing,puree,events,total,step,cut,nudge,get rotorAngle(){return rotorAngle;},get collected(){return collected;},get moves(){return moves;},get ticks(){return ticks;},get phase(){return phase;},get nudges(){return nudges;},get percent(){return Math.min(100,Math.floor((collected/total)*100+.00001));}};
}
