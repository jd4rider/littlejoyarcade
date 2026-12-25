const back=[4,2,3,5,6,3,2,4],val=[0,1,3,3.2,5,9,100],owner=v=>v>0?1:v<0?2:0,sign=p=>p===1?1:-1,xy=i=>[i%8,i>>3],inside=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
export function initial(){return {b:[...back.map(x=>-x),...Array(8).fill(-1),...Array(32).fill(0),...Array(8).fill(1),...back],turn:1,castles:[true,true,true,true],ep:-1,half:0,history:[],end:false,winner:0,reason:''}}
const orth=[[1,0],[-1,0],[0,1],[0,-1]],diag=[[1,1],[1,-1],[-1,1],[-1,-1]],knight=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]];
function pseudo(s,i,attack=false){let b=s.b,v=b[i],p=owner(v),kind=Math.abs(v),[x,y]=xy(i),out=[];if(!p)return out;let push=(xx,yy,flags={})=>{if(!inside(xx,yy))return false;let to=yy*8+xx,t=b[to];if(owner(t)===p){if(attack)out.push({from:i,to});return false}if(Math.abs(t)===6&&!attack)return false;out.push({from:i,to,...flags});return !t};
if(kind===1){let d=p===1?-1:1;for(let dx of [-1,1])if(attack||inside(x+dx,y+d)&&(owner(b[(y+d)*8+x+dx])===3-p||(y+d)*8+x+dx===s.ep))push(x+dx,y+d,{ep:(y+d)*8+x+dx===s.ep});if(!attack&&inside(x,y+d)&&!b[(y+d)*8+x]){push(x,y+d);if(y===(p===1?6:1)&&!b[(y+2*d)*8+x])push(x,y+2*d,{double:true})}if(!attack)out=out.flatMap(a=>(a.to<8||a.to>=56)?[2,3,4,5].map(k=>({...a,promote:k,label:'Promote to '+({2:'knight',3:'bishop',4:'rook',5:'queen'}[k])})): [a]);return out}
let dirs=kind===2?knight:kind===3?diag:kind===4?orth:[...orth,...diag];for(let [dx,dy]of dirs)for(let n=1;n<=(kind===2||kind===6?1:7);n++)if(!push(x+dx*n,y+dy*n))break;
if(kind===6&&!attack){let row=p===1?7:0,base=row*8,rights=p===1?0:2;if(i===base+4&&!checked(s,p)){if(s.castles[rights]&&b[base+7]===4*sign(p)&&!b[base+5]&&!b[base+6]&&!attacked(s,base+5,3-p)&&!attacked(s,base+6,3-p))out.push({from:i,to:base+6,rook:[base+7,base+5]});if(s.castles[rights+1]&&b[base]===4*sign(p)&&!b[base+1]&&!b[base+2]&&!b[base+3]&&!attacked(s,base+3,3-p)&&!attacked(s,base+2,3-p))out.push({from:i,to:base+2,rook:[base,base+3]})}}
return out}
function attacked(s,i,p){return s.b.some((v,j)=>owner(v)===p&&pseudo(s,j,true).some(a=>a.to===i))}
export const checked=(s,p)=>attacked(s,s.b.indexOf(6*sign(p)),3-p);
function raw(s,a){let n={...s,b:s.b.slice(),castles:s.castles.slice(),turn:3-s.turn,ep:-1,half:s.half+1},v=s.b[a.from],t=s.b[a.to],p=owner(v);n.b[a.to]=a.promote?sign(p)*a.promote:v;n.b[a.from]=0;if(a.ep)n.b[a.to+(p===1?8:-8)]=0;if(a.double)n.ep=(a.from+a.to)/2;if(a.rook){n.b[a.rook[1]]=n.b[a.rook[0]];n.b[a.rook[0]]=0}if(Math.abs(v)===6){n.castles[p===1?0:2]=false;n.castles[p===1?1:3]=false}for(let [i,right]of [[63,0],[56,1],[7,2],[0,3]])if(a.from===i||a.to===i)n.castles[right]=false;if(Math.abs(v)===1||t||a.ep)n.half=0;return n}
function moves(s){return s.b.flatMap((v,i)=>owner(v)===s.turn?pseudo(s,i).filter(a=>!checked(raw(s,a),s.turn)):[])}
export const actions=s=>s.end?[]:moves(s);
const hash=s=>s.b.join(',')+'|'+s.turn+'|'+s.castles.map(Number).join('')+'|'+s.ep;
function insufficient(s){let a=s.b.flatMap((v,i)=>v&&Math.abs(v)!==6?[{v:Math.abs(v),i}]:[]);return !a.length||a.length===1&&[2,3].includes(a[0].v)||a.length>0&&a.every(x=>x.v===3)&&a.every(x=>(x.i%8+(x.i>>3))%2===(a[0].i%8+(a[0].i>>3))%2)}
export function apply(s,a){let m=actions(s).find(v=>v.from===a.from&&v.to===a.to&&v.promote===a.promote);if(!m)return null;let n=raw(s,m);n.history=[...s.history,hash(s)];let l=moves(n),repeated=n.history.filter(h=>h===hash(n)).length>=2;if(!l.length){n.end=true;n.winner=checked(n,n.turn)?s.turn:0;n.reason=n.winner?'Checkmate':'Stalemate'}else if(insufficient(n)){n.end=true;n.winner=0;n.reason='Insufficient material'}else if(n.half>=100||repeated){n.end=true;n.winner=0;n.reason=repeated?'Threefold repetition':'Fifty-move draw'}return n}
export const difficulties=Object.freeze(['novice','casual','skilled','expert']);
// Positive score means White has the advantage. Values favor safe development, then center control.
function evaluate(s){let total=0;for(let i=0;i<64;i++){let v=s.b[i];if(!v)continue;let kind=Math.abs(v),p=owner(v),[x,y]=xy(i),center=7-(Math.abs(x-3.5)+Math.abs(y-3.5)),advance=p===1?6-y:y-1;
 let position=kind===1?advance*.075+center*.035:kind===2||kind===3?center*.09:kind===4?advance*.025:kind===5?center*.025:0;
 total+=sign(p)*(val[kind]+position)}return total}
function order(s,a){let kind=Math.abs(s.b[a.from]),victim=Math.abs(s.b[a.to]),center=7-Math.abs(a.to%8-3.5)-Math.abs((a.to>>3)-3.5);return val[victim]*10+(a.ep?10:0)+(a.promote?val[a.promote]*8:0)+(a.rook?1.5:0)+center*.08-val[kind]*.02}
function searchScore(s,depth,alpha,beta,budget){
 budget.nodes++;
 if(depth===0||budget.nodes>=budget.max)return sign(s.turn)*evaluate(s)
 let candidates=moves(s);if(!candidates.length)return checked(s,s.turn)?-10000-depth:0;
 if(insufficient(s)||s.half>=100)return 0;
 candidates.sort((a,b)=>order(s,b)-order(s,a));
 let best=-Infinity;
 for(const a of candidates){
  let score=-searchScore(raw(s,a),depth-1,-beta,-alpha,budget);
  best=Math.max(best,score);alpha=Math.max(alpha,score);
  if(alpha>=beta||budget.nodes>=budget.max)break
 }
 return best
}
// Novice deliberately overlooks tactics and varies its choices. Casual is a simple positional/capture
// player; Skilled considers a reply; Expert searches an extra ply within a predictable node budget.
export function ai(s,difficulty='novice',random=Math.random){
 const candidates=actions(s);if(!candidates.length)return undefined;
 const level=difficulties.includes(difficulty)?difficulty:'novice';
 if(level==='novice'&&random()<.72)return candidates[Math.min(candidates.length-1,Math.floor(Math.max(0,random())*candidates.length))];
 const depth=level==='expert'?3:level==='skilled'?2:1;
 candidates.sort((a,b)=>order(s,b)-order(s,a));
 let best=candidates[0],bestScore=-Infinity;
 for(const a of candidates){
  // A per-root budget keeps every candidate reasonably comparable in wide positions.
  const budget={nodes:0,max:level==='expert'?900:180};
  let next=raw(s,a);
  let score=depth===1?sign(s.turn)*evaluate(next)+.12*order(s,a):-searchScore(next,depth-1,-Infinity,-bestScore,budget);
  // Detect immediate mate even at depth one.
  if(checked(next,next.turn)&&moves(next).length===0)score=10000;
  if(score>bestScore){best=a;bestScore=score}
 }
 return best
}
export function view(s){let blackGlyph=['','♟','♞','♝','♜','♛','♚'],whiteGlyph=['','♙','♘','♗','♖','♕','♔'];return{cols:8,cells:s.b.map((v,i)=>({id:i,text:v?(v>0?whiteGlyph:blackGlyph)[Math.abs(v)]:'',piece:Math.abs(v),side:v>0?'white':v<0?'black':'empty',cls:'chess '+((i%8+(i>>3))%2?'dark':'light')+' '+(v>0?'white':v<0?'black':'empty'),label:String.fromCharCode(97+i%8)+(8-(i>>3))+(v?' '+(v>0?'White':'Black')+' '+['','pawn','knight','bishop','rook','queen','king'][Math.abs(v)]:'' )})),status:s.end?s.reason+(s.winner?' · '+(s.winner===1?'White':'Black')+' wins!':' · draw'):(s.turn===1?'White':'Black')+' to move'+(checked(s,s.turn)?' · CHECK!':''),score:'♔ White · ♚ Black'}}
