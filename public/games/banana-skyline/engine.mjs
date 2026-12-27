export const W=320,H=258,GRAVITY=170,DT=1/120,KEY='lja:banana-skyline:v1',LIMIT=10000,CRATER_RADIUS=19;
export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function rng(seed){let t=seed>>>0;return ()=>{t=(Math.imul(t,1664525)+1013904223)>>>0;return t/4294967296}}
export function dailySeed(date=new Date()){return Number(date.toISOString().slice(0,10).replaceAll('-',''))>>>0}
export function makeSkyline(seed=1){
 const random=rng(seed),buildings=[],palette=['#484a76','#5c5786','#385c79','#77618d','#40556f','#655479'];
 let x=5;
 for(let i=0;i<7;i++){const w=i===6?315-x:39+Math.floor(random()*6);const y=144+Math.floor(random()*53)-(i===0||i===6?18:0);buildings.push({x,y,w,h:H-y,color:palette[i%palette.length]});x+=w+3}
 const last=buildings[6],first=buildings[0];
 return {seed,wind:Math.round((random()-.5)*24),buildings,craters:[],players:[{x:first.x+first.w/2,y:first.y-14},{x:last.x+last.w/2,y:last.y-14}]};
}
// Tiny fixed roof ledges keep the cartoon rivals standing, even if a nearby
// banana scoops away some of their building. The same geometry is drawn.
export function perches(board){
 return [0,1].flatMap(side=>{const b=board.buildings[side===0?0:board.buildings.length-1],p=board.players[side];return [{x:p.x-5,y:b.y,w:10,h:H-b.y,color:b.color,cap:false},{x:p.x-11,y:b.y,w:22,h:8,color:b.color,cap:true}]});
}
// Solid collision matches the visible union of circular cut-outs. A small
// padding represents the arcade banana's center clearance; no invisible
// rectangular collision remains in a scooped-away roof or wall.
export function roofSolid(board,x,y,padding=2){
 const solid=board.buildings.some(b=>x>b.x-padding&&x<b.x+b.w+padding&&y>=b.y-padding&&y<=b.y+b.h+padding);
 if(!solid)return false;
 if(!board.craters?.length)return true;
 if(perches(board).some(p=>x>p.x-padding&&x<p.x+p.w+padding&&y>=p.y-padding&&y<=p.y+p.h+padding))return true;
 return !board.craters.some(c=>Math.hypot(x-c.x,y-c.y)<c.r-padding);
}
export function carve(board,x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||!roofSolid(board,x,y))return null;
 const craters=board.craters??(board.craters=[]);
 if(craters.some(c=>Math.hypot(x-c.x,y-c.y)<3))return null;
 const crater={x,y,r:CRATER_RADIUS};craters.push(crater);return crater;
}
export function launch(board,side,angle,power){
 const p=board.players[side],a=clamp(angle,15,85)*Math.PI/180,dir=side===0?1:-1,v=clamp(power,10,100)*2.5+Math.max(0,clamp(power,10,100)-88)*4;
 return {x:p.x+dir*10,y:p.y-1,vx:dir*Math.cos(a)*v,vy:-Math.sin(a)*v,t:0,side,status:'flying'};
}
function segdist(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(ax+t*dx-x,ay+t*dy-y)}
export function step(board,p,dt=DT){
 if(p.status!=='flying')return p;dt=clamp(dt,0,.03);
 const oldx=p.x,oldy=p.y;p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx+=board.wind*dt;p.vy+=GRAVITY*dt;
 const target=board.players[1-p.side];
 if(segdist(target.x,target.y,oldx,oldy,p.x,p.y)<13){p.status='hit';return p}
 if(p.t>9||p.x<-12||p.x>W+12||p.y>H+10){p.status='miss';return p}
 if(roofSolid(board,p.x,p.y)){p.status='roof';return p}
 return p;
}
export function simulate(board,side,angle,power){const p=launch(board,side,angle,power);for(let i=0;i<1200&&p.status==='flying';i++)step(board,p);return p}
export function findShot(board,side){
 // Build-time/CPU search only; player's manual controls receive no target solution.
 let best=null;
 for(let a=37;a<=85;a+=4)for(let v=45;v<=100;v+=2){const p=simulate(board,side,a,v);if(p.status==='hit')return{angle:a,power:v};const q=board.players[1-side],d=Math.hypot(p.x-q.x,p.y-q.y);if(!best||d<best.d)best={angle:a,power:v,d}}
 for(let a=15;a<=85;a++)for(let v=30;v<=100;v++){const p=simulate(board,side,a,v);if(p.status==='hit')return {angle:a,power:v}}
 return best;
}
export function createMatch(seed=1,mode='cpu',level=1){return {board:makeSkyline(seed),seed,mode,level,turn:0,scores:[0,0],shots:0,round:1,status:'aim',projectile:null,events:[]}}
export function fire(match,angle,power){if(match.status!=='aim')return false;match.projectile=launch(match.board,match.turn,angle,power);match.shots++;match.status='flight';return true}
export function advance(match,dt=DT){
 if(match.status!=='flight')return;
 const p=step(match.board,match.projectile,dt);
 if(p.status==='flying')return;
 if(p.status==='hit'){match.scores[match.turn]++;match.events.push({type:'hit',side:match.turn,x:p.x,y:p.y});match.status=match.scores[match.turn]>=3?'won':'point'}
 else{const crater=p.status==='roof'?carve(match.board,p.x,p.y):null;match.events.push({type:'miss',side:match.turn,x:clamp(p.x,0,W),y:clamp(p.y,0,H),crater});match.status='miss'}
}
export function nextTurn(match){if(match.status!=='point'&&match.status!=='miss')return false;match.turn=1-match.turn;if(match.status==='point'){
 match.round++;match.board=makeSkyline((match.seed+Math.imul(match.round-1,2654435761))>>>0);
 }match.projectile=null;match.status='aim';return true}
export function cpuShot(board,level,shots,hard=false){
 const aim=findShot(board,1),r=rng((board.seed^Math.imul(shots+1,7919))>>>0);
 if(hard&&shots>1)return aim;
 // Gentle CPU makes mistakes; higher levels tighten the range.
 const spread=Math.max(3,13-Math.min(10,level));
 return {angle:clamp(aim.angle+Math.round((r()-.5)*spread*2),15,85),power:clamp(aim.power+Math.round((r()-.5)*spread*2),10,100)};
}
export function readSave(x){const n=v=>Number.isFinite(v)?Math.max(0,Math.floor(v)):0;return {level:clamp(n(x?.level)||1,1,LIMIT),wins:n(x?.wins),duels:n(x?.duels),dailyDate:typeof x?.dailyDate==='string'?x.dailyDate:'',dailyWon:!!x?.dailyWon}}
