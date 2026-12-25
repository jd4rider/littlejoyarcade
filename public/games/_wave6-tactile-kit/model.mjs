export const equal=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const copy=x=>JSON.parse(JSON.stringify(x));const cell=(l,i)=>Number.isInteger(i)&&i>=0&&i<l.w*l.h;const xy=(l,i)=>[i%l.w,Math.floor(i/l.w)];
export function adjacent(l,a,b){const [x,y]=xy(l,a),[u,v]=xy(l,b);return Math.abs(x-u)+Math.abs(y-v)===1}
export function footprint(l,i,o){if(!cell(l,i))return null;let [x,y]=xy(l,i),p=o.map(([a,b])=>[a+x,b+y]);return p.every(([a,b])=>a>=0&&a<l.w&&b>=0&&b<l.h)?p.map(([a,b])=>b*l.w+a):null}
export function crossings(pairs){let n=0;for(let i=0;i<pairs.length;i++)for(let j=0;j<i;j++){let [x,y]=pairs[i].slice().sort((a,b)=>a-b),[u,v]=pairs[j];n+=Number((x<u&&u<y)!==(x<v&&v<y))}return n}
export function area(l,p){let n=0;for(let i=0;i<p.length;i++){let [a,b]=xy(l,p[i]),[c,d]=xy(l,p[(i+1)%p.length]);n+=a*d-b*c}return Math.abs(n)/2}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const on=(a,b,c)=>cross(a,b,c)===0&&Math.min(a[0],b[0])<=c[0]&&c[0]<=Math.max(a[0],b[0])&&Math.min(a[1],b[1])<=c[1]&&c[1]<=Math.max(a[1],b[1]);
function intersect(a,b,c,d){let x=cross(a,b,c),y=cross(a,b,d),u=cross(c,d,a),v=cross(c,d,b);return (x*y<0&&u*v<0)||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b)}
export function pointIn(l,p,j){let q=xy(l,j),inside=false;for(let i=0;i<p.length;i++){let a=xy(l,p[i]),b=xy(l,p[(i+1)%p.length]);if(on(a,b,q))return 0;if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside?1:-1}
export function validPolygon(l,p){if(p.length!==4||new Set(p).size!==4)return false;let a=p.map(j=>xy(l,j));if(intersect(a[0],a[1],a[2],a[3])||intersect(a[1],a[2],a[3],a[0]))return false;for(let k=0;k<4;k++)if(cross(a[k],a[(k+1)%4],a[(k+2)%4])===0)return false;return area(l,p)===l.goal&&l.dots.every(i=>pointIn(l,p,i)===1)&&l.outs.every(i=>pointIn(l,p,i)===-1)}
export function tilt(l,b,d){let [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][d];b=b.slice();let changed=true;while(changed){changed=false;for(let i=0;i<b.length;i++){if(!['A','B','C'].includes(b[i]))continue;let [x,y]=xy(l,i);x+=dx;y+=dy;if(x>=0&&x<l.w&&y>=0&&y<l.h&&b[y*l.w+x]===''){b[y*l.w+x]=b[i];b[i]='';changed=true}}}return b}
export function gravity(l,b){b=b.slice();for(let x=0;x<l.w;x++)for(let y=l.h-2;y>=0;y--){let i=y*l.w+x;if(!['A','B','C'].includes(b[i]))continue;let j=i;while(j+l.w<b.length&&b[j+l.w]==='')j+=l.w;if(j!==i){b[j]=b[i];b[i]=''}}return b}
export function rectangle(l,i,j){if(!cell(l,i)||!cell(l,j))return null;let [x,y]=xy(l,i),[u,v]=xy(l,j);[x,u]=[Math.min(x,u),Math.max(x,u)];[y,v]=[Math.min(y,v),Math.max(y,v)];if(x===u||y===v)return null;return {x,y,u,v,path:Array.from({length:l.w*l.h},(_,k)=>k).filter(k=>{let [a,b]=xy(l,k);return a>=x&&a<=u&&b>=y&&b<=v&&(a===x||a===u||b===y||b===v)})}}
function straight(l,i,j){if(!cell(l,i)||!cell(l,j))return null;let [x,y]=xy(l,i),[u,v]=xy(l,j);if(x!==u&&y!==v)return null;return Array.from({length:Math.max(Math.abs(u-x),Math.abs(v-y))+1},(_,k)=>(y+k*Math.sign(v-y))*l.w+x+k*Math.sign(u-x))}
export function createState(l){return {cells:l.cells.slice(),pose:l.pose?.slice()||[],used:[],pairs:[],path:[],frames:[],chosen:null,moves:0,won:false,msg:'',effect:'select'}}
const result=(s,msg='',effect='select')=>{s.msg=msg;s.effect=effect;return s};const reject=(s,msg)=>result(s,msg,'blocked');const win=s=>{s.won=true;return result(s,'Challenge complete!','complete')};
const worked=(s,l,done)=>{s.moves++;return done?win(s):result(s,l.budget&&s.moves>=l.budget?'Budget used · undo to try again.':'','match')};
export function apply(g,l,prev,a){
 if(!a||prev.won)return null;const s=copy(prev),m=g.mode,{kind:k,i,j}=a;s.msg='';s.effect='select';
 if(k==='clear'&&m==='polygon'){s.path=[];return s}
 if(k==='select'){if(m==='pipette'&&[1,2,4].includes(i)||m==='comb'&&[0,1].includes(i)||['pegboard','edges','punch'].includes(m)&&l.items[i]&&!s.used.includes(i)){s.chosen=i;return s}return null}
 if(m==='rail'&&k==='move'){if(!cell(l,i)||!cell(l,j)||i===j||!s.cells[i]||Math.floor(i/l.w)!==Math.floor(j/l.w)||s.cells.slice(Math.min(i,j),Math.max(i,j)+1).some((t,q)=>t&&q+Math.min(i,j)!==i))return reject(s,'Move along one clear rail.');[s.cells[i],s.cells[j]]=[s.cells[j],s.cells[i]];return worked(s,l,equal(s.cells,l.goal))}
 if(['relief','scratch','pipette','dowel'].includes(m)&&k==='cell'&&cell(l,i)){
  if(l.budget&&s.moves>=l.budget)return reject(s,'Undo a move to regain the budget.');
  if(m==='relief'){const p=footprint(l,i,[[0,0],[1,0],[-1,0],[0,1],[0,-1]]);if(!p||p.some(j=>s.cells[j]>=3))return reject(s,'The stamp needs five squares below level three.');for(let j of p)s.cells[j]++}
  if(m==='scratch'){if(s.cells[i]>=2)return reject(s,'Bare lacquer cannot be scratched farther.');s.cells[i]++}
  if(m==='pipette'){if(!s.chosen)return reject(s,'Choose an ink first.');const p=[i,...(i%l.w<l.w-1?[i+1]:[])];if(p.every(j=>s.cells[j]&s.chosen))return reject(s,'Those cells already contain this pigment.');for(let j of p)s.cells[j]|=s.chosen}
  if(m==='dowel'){if(s.cells[i]!=='P')return reject(s,'Pull a dark support peg.');s.cells[i]='';s.cells=gravity(l,s.cells);return worked(s,l,equal(s.cells.map(c=>c==='P'?'':c),l.goal))}
  return worked(s,l,equal(s.cells,l.goal))
 }
 if(['pegboard','punch','edges'].includes(m)&&k==='place'){
  if(!l.items[i]||!cell(l,j))return null;if(l.budget&&s.moves>=l.budget)return reject(s,'No presses remain; undo to try again.');
  if(m==='edges'){if(s.used.includes(i)||s.cells[j]!==-1)return reject(s,'Choose an unused tile and empty slot.');const [x,y]=xy(l,j),e=l.items[i],near=[y>0?j-l.w:null,x<l.w-1?j+1:null,y<l.h-1?j+l.w:null,x>0?j-1:null];if(near.some((n,d)=>n===null?e[d]!==0:s.cells[n]!==-1&&l.items[s.cells[n]][(d+2)%4]!==e[d]))return reject(s,'Match neighbor edges and the ivory border.');s.cells[j]=i;s.used.push(i);s.chosen=null;return worked(s,l,s.used.length===l.items.length)}
  if(m==='pegboard'&&s.used.includes(i))return reject(s,'That tool is already hung.');const p=footprint(l,j,l.items[i].shape);if(!p)return reject(s,'The whole shape must fit.');
  if(m==='pegboard'){if(p.some(k=>!l.goal[k]||s.cells[k]))return reject(s,'Use marked free pegs only.');for(let k of p)s.cells[k]=l.items[i].color;s.used.push(i);s.chosen=null;return worked(s,l,s.used.length===l.items.length&&l.goal.every((v,k)=>!!v===!!s.cells[k]))}
  for(let k of p)s.cells[k]=1;s.chosen=null;return worked(s,l,equal(s.cells,l.goal))
 }
 if(m==='wrap'&&k==='item'){if(!l.items[i]||s.used.includes(i))return null;for(let j of l.items[i].path)s.cells[j]=l.items[i].color;s.used.push(i);return worked(s,l,s.used.length===l.items.length&&equal(s.cells,l.goal))}
 if(m==='puppet'&&k==='move'){
  const n=s.pose.indexOf(i);if(n<0||!cell(l,j)||j===l.center||s.pose.includes(j))return reject(s,'Drag a movable joint to an open point.');
  if(n%2===0){if(!adjacent(l,l.center,j))return reject(s,'The elbow must stay one link from the body.');let [x,y]=xy(l,i),[u,v]=xy(l,j),[a,b]=xy(l,s.pose[n+1]);a+=u-x;b+=v-y;let k=b*l.w+a;if(a<0||a>=l.w||b<0||b>=l.h||k===l.center||k===j||s.pose.some((v,z)=>z!==n&&z!==n+1&&v===k))return reject(s,'The rigid hand link would collide.');s.pose[n]=j;s.pose[n+1]=k}
  else{if(!adjacent(l,s.pose[n-1],j))return reject(s,'Keep the hand one link from the elbow.');s.pose[n]=j}return worked(s,l,equal(s.pose,l.goal))
 }
 if(m==='chords'&&k==='move'){if(!Number.isInteger(i)||!Number.isInteger(j)||Math.min(i,j)<0||Math.max(i,j)>=8||i===j||s.pairs.flat().some(v=>v===i||v===j))return reject(s,'Choose two unused pegs.');s.pairs.push([i,j]);return worked(s,l,s.pairs.length===4&&crossings(s.pairs)===l.goal)}
 if(m==='polygon'){if(k==='cell'&&cell(l,i)){if(s.path.includes(i)){if(s.path.at(-1)===i)s.path.pop();return s}if(s.path.length>=4)return reject(s,'Choose four corners, or Clear.');s.path.push(i);return s}if(k==='check')return validPolygon(l,s.path)?win(s):reject(s,'Check area, crossings and seed positions.')}
 if(m==='sand'&&k==='move'){if(!Number.isInteger(i)||!Number.isInteger(j)||i<0||i>=6||j<0||j>=6||Math.abs(i-j)!==1||s.cells[i]===0||s.cells[j]>=6)return reject(s,'Transfer one grain to a neighboring dune.');s.cells[i]--;s.cells[j]++;return worked(s,l,equal(s.cells,l.goal))}
 if(m==='tilt'&&k==='tilt'&&Number.isInteger(i)&&i>=0&&i<4){let b=tilt(l,s.cells,i);if(equal(b,s.cells))return reject(s,'Nothing moves in that direction.');s.cells=b;return worked(s,l,equal(s.cells,l.goal))}
 if(m==='comb'&&k==='move'){if(s.moves>=l.budget)return reject(s,'No strokes remain; undo to try again.');if(s.chosen===null)return reject(s,'Choose a comb.');const p=straight(l,i,j);if(!p||p.length<2)return reject(s,'Drag one straight row or column stroke.');for(let q=0;q<p.length;q++)s.cells[p[q]]=['AB','CD'][s.chosen][q%2];return worked(s,l,equal(s.cells,l.goal))}
 if(m==='frame'&&k==='move'){if(s.frames.length>=2)return reject(s,'Both frames are set. Undo to adjust one.');let r=rectangle(l,i,j);if(!r)return reject(s,'Choose opposite corners of a rectangle.');let a0=s.frames[0];if(a0&&!(r.x>a0.x&&r.y>a0.y&&r.u<a0.u&&r.v<a0.v))return reject(s,'The second frame must fit strictly inside the first.');for(let q of r.path)s.cells[q]=a0?'B':'A';s.frames.push(r);return worked(s,l,s.frames.length===2&&equal(s.cells,l.goal))}
 return null
}
export function replay(g,l,actions){let s=createState(l);for(const a of actions){const v=apply(g,l,s,a);if(!v)break;s=v}return s}
export function restore(g,raw){let v;try{v=JSON.parse(raw)}catch{}let level=Number.isInteger(v?.level)&&g.levels[v.level]?v.level:0,actions=Array.isArray(v?.actions)?v.actions.slice(0,3000).filter(a=>a&&typeof a.kind==='string'):[],done=Array.isArray(v?.done)?[...new Set(v.done.filter(i=>Number.isInteger(i)&&g.levels[i]))]:[];return {level,actions,done,state:replay(g,g.levels[level],actions)}}
