import {A,clone,opp,pos,rc,add,D4,D8,grid} from './chess.mjs';
export {clone,opp,pos,rc,add,D4,D8};
const base=(mode,b,ex={})=>({mode,b,turn:1,winner:0,ply:0,...ex}),emptyGrid=(R,C)=>Object.fromEntries(Object.keys(grid(R,C)).map(k=>[k,0])),btn=(kind,label)=>A(kind,null,null,{label});
export const boardModes=['neutron','dara','togyz','tower','lgame','turkish'];
const shapes=()=>{let out=[];for(let f of [1,-1])for(let r=0;r<4;r++){let a=[[0,0],[1,0],[2,0],[2,1]].map(([x,y])=>[x,y*f]);for(let n=0;n<r;n++)a=a.map(([x,y])=>[y,-x]);let m=Math.min(...a.map(z=>z[0])),n=Math.min(...a.map(z=>z[1]));a=a.map(([x,y])=>[x-m,y-n]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]);if(!out.some(z=>JSON.stringify(z)===JSON.stringify(a)))out.push(a)}return out};
export const LSHAPES=shapes(),towerColor=k=>{let[r,c]=rc(k);return (r+5*c)%6};
export function initBoard(mode,level=0,seed=0){
if(mode==='neutron'){let b=emptyGrid(5,5);for(let c=0;c<5;c++){b[pos(4,c)]=1;b[pos(0,c)]=2}b['2,2']=3;return base(mode,b,{phase:'stone',first:true,seen:{}})}
if(mode==='dara')return base(mode,emptyGrid(5,6),{placed:[0,0,0],phase:'place',seen:{}});
if(mode==='togyz')return base(mode,{}, {pits:Array(18).fill(9),score:[0,0,0],tuz:[null,null,null],seen:{}});
if(mode==='tower'){let b=grid(6,6);for(let c=0;c<6;c++){b[pos(5,c)]={p:1,col:towerColor(pos(5,c))};b[pos(0,c)]={p:2,col:towerColor(pos(0,c))}}return base(mode,b,{forced:null,pass:0})}
if(mode==='lgame'){let b=emptyGrid(4,4);for(let k of ['0,0','1,0','2,0','2,1'])b[k]=1;for(let k of ['1,3','2,3','3,3','3,2'])b[k]=2;for(let k of ['0,3','3,0'])b[k]=3;return base(mode,b,{phase:'shape',orientation:null,seen:{}})}
if(mode==='turkish'){let b=emptyGrid(8,8);for(let r of [1,2,5,6])for(let c=0;c<8;c++)b[pos(r,c)]=r>4?1:2;return base(mode,b,{chain:null,lastDir:null,seen:{}})}
throw Error(mode)}
const own=(s,p=s.turn)=>Object.keys(s.b).filter(k=>s.b[k]===p),vacant=s=>Object.keys(s.b).filter(k=>s.b[k]===0),end=s=>{s.turn=opp(s.turn)};
function slides(s,k){let a=[];for(let d of D8){let t=k;while(s.b[add(t,d)]===0)t=add(t,d);if(t!==k)a.push(t)}return a}
function neutron(s){let k=Object.keys(s.b).find(k=>s.b[k]===3),p=s.turn;return s.phase==='neutron'?slides(s,k).map(t=>A('neutral',k,t)):own(s,p).flatMap(k=>slides(s,k).map(t=>A('stone',k,t)))}
function line(s,k,p){let max=1;for(let d of [[1,0],[0,1]]){let n=1;for(let sign of [-1,1])for(let i=1;s.b[add(k,d.map(v=>v*sign),i)]===p;i++)n++;max=Math.max(max,n)}return max}
function dara(s){let p=s.turn,q=opp(p);if(s.phase==='place')return vacant(s).filter(k=>line({...s,b:{...s.b,[k]:p}},k,p)<3).map(k=>A('place',null,k));if(s.phase==='capture'){let all=own(s,q),a=all.filter(k=>line(s,k,q)!==3);return(a.length?a:all).map(k=>A('capture',null,k))}return own(s,p).flatMap(k=>D4.map(d=>add(k,d)).filter(t=>s.b[t]===0&&line({...s,b:{...s.b,[k]:0,[t]:p}},t,p)<=3).map(t=>A('move',k,t)))}
const range=p=>Array.from({length:9},(_,i)=>i+(p===1?0:9)),sum=(s,p)=>range(p).reduce((n,i)=>n+s.pits[i],0);
function togyz(s){return range(s.turn).filter(i=>s.pits[i]>0).map(i=>A('sow','pit'+i,null,{i,label:'Sow '+s.pits[i]}))}
function sowT(s,i){let p=s.turn,q=opp(p),n=s.pits[i],j=i;s.pits[i]=n===1?0:1;if(n>1)n--;while(n--){j=(j+1)%18;let owner=s.tuz.indexOf(j);if(owner>=1)s.score[owner]++;else s.pits[j]++}if(range(q).includes(j)&&!s.tuz.includes(j)){let count=s.pits[j];if(count===3&&s.tuz[p]===null&&j%9!==8&&(s.tuz[q]===null||s.tuz[q]%9!==j%9)){s.tuz[p]=j;s.score[p]+=count;s.pits[j]=0}else if(count>0&&count%2===0){s.score[p]+=count;s.pits[j]=0}}}
function finishT(s){for(let p=1;p<=2;p++)s.score[p]+=sum(s,p);s.pits.fill(0);s.winner=s.score[1]===s.score[2]?3:s.score[1]>s.score[2]?1:2}
function tower(s){let p=s.turn,a=[];for(let k in s.b)if(s.b[k]?.p===p&&(s.forced===null||s.b[k].col===s.forced)){let f=p===1?-1:1;for(let d of [[f,0],[f,-1],[f,1]])for(let t=add(k,d);Object.hasOwn(s.b,t)&&!s.b[t];t=add(t,d))a.push(A('race',k,t))}return a.length?a:[btn('pass','Forced tower blocked · pass')]}
function placements(s,orientation=null){let p=s.turn,a=[],old=own(s,p).sort().join('|');for(let i=0;i<LSHAPES.length;i++){if(orientation!==null&&i!==orientation)continue;for(let r=0;r<4;r++)for(let c=0;c<4;c++){let cells=LSHAPES[i].map(d=>pos(r+d[0],c+d[1]));if(cells.every(k=>s.b[k]===0||s.b[k]===p)&&cells.sort().join('|')!==old)a.push({i,anchor:pos(r,c),cells})}}return a}
function lgame(s){if(s.phase==='neutral'){let a=[btn('end','Skip blocker move')];for(let k of own(s,3))for(let t of vacant(s))a.push(A('neutral',k,t));return a}
 let all=placements(s),a=[...new Set(all.map(x=>x.i))].filter(i=>i!==s.orientation).map(i=>A('orientation','or'+i,null,{i,label:'Orientation '+(i+1)}));if(s.orientation!==null)for(let x of all.filter(x=>x.i===s.orientation))a.push(A('place',null,x.anchor,{variant:String(x.i),cells:x.cells}));return a}
const player=v=>v>2?v-2:v,king=v=>v>2,tdirs=(p,k)=>k?D4:[[p===1?-1:1,0],[0,1],[0,-1]];
function tcaps(b,k,p,last=null){let a=[],pc=b[k];for(let d of tdirs(p,king(pc))){if(last&&d.join(',')===last.split(',').map(v=>-Number(v)).join(','))continue;
 if(!king(pc)){let n=add(k,d),t=add(k,d,2);if(b[n]&&player(b[n])===opp(p)&&b[t]===0)a.push({from:k,to:t,cap:n,dir:d.join(',')})}
 else{let t=add(k,d);while(b[t]===0)t=add(t,d);if(b[t]&&player(b[t])===opp(p)){let cap=t;for(t=add(t,d);b[t]===0;t=add(t,d))a.push({from:k,to:t,cap,dir:d.join(',')})}}
 }return a}
function afterCap(b,a){return {...b,[a.from]:0,[a.cap]:0,[a.to]:b[a.from]}}
function bestCapture(b,k,p,last,memo){let key=k+':'+last+':'+Object.values(b).join('');if(memo.has(key))return memo.get(key);let n=0;for(let a of tcaps(b,k,p,last))n=Math.max(n,1+bestCapture(afterCap(b,a),a.to,p,a.dir,memo));memo.set(key,n);return n}
function turkish(s){let p=s.turn,ks=Object.keys(s.b).filter(k=>s.b[k]&&player(s.b[k])===p),caps=(s.chain?[s.chain]:ks).flatMap(k=>tcaps(s.b,k,p,s.lastDir));if(caps.length){let memo=new Map,best=Math.max(...caps.map(a=>a.count=1+bestCapture(afterCap(s.b,a),a.to,p,a.dir,memo)));return caps.filter(a=>a.count===best).map(a=>A('jump',a.from,a.to,{...a,label:'Capture · '+a.count+' maximum'}))}
 if(s.chain)return[];let out=[];for(let k of ks)for(let d of tdirs(p,king(s.b[k]))){let t=add(k,d);while(s.b[t]===0){out.push(A('move',k,t));if(!king(s.b[k]))break;t=add(t,d)}}return out}
export function legalBoard(s){if(s.winner)return[];return ({neutron,dara,togyz,tower,lgame,turkish})[s.mode](s)}
function block(s,p){if(!s.winner&&!legalBoard(s).length)s.winner=p}
function repeat(s,extra=''){if(!s.seen)return;let k=s.turn+':'+JSON.stringify(s.b)+':'+extra;s.seen[k]=(s.seen[k]||0)+1;if(s.seen[k]>=3||s.ply>=300)s.winner=3}
export function stepBoard(old,a){a=legalBoard(old).find(x=>x.id===a.id);if(!a)return null;let s=clone(old),p=s.turn,q=opp(p),b=s.b;s.ply++;
 switch(s.mode){
 case'neutron':b[a.to]=b[a.from];b[a.from]=0;if(a.kind==='neutral'){let r=rc(a.to)[0];if(r===0||r===4)s.winner=r===4?1:2;else{s.phase='stone';if(!neutron(s).length)s.winner=q}}else{s.first=false;s.phase='neutron';end(s);block(s,p);if(!s.winner)repeat(s,s.phase)}break;
 case'dara':if(a.kind==='place'){b[a.to]=p;s.placed[p]++;if(s.placed[1]+s.placed[2]===24)s.phase='move';end(s);block(s,p)}else if(a.kind==='capture'){b[a.to]=0;if(own(s,q).length<3)s.winner=p;else{s.phase='move';end(s);block(s,p)}}else{b[a.from]=0;b[a.to]=p;if(line(s,a.to,p)===3){s.phase='capture';if(!own(s,q).length)s.winner=p}else{end(s);block(s,p);if(!s.winner)repeat(s,s.phase)}}break;
 case'togyz':sowT(s,a.i);if(s.score[p]>=82||s.score[q]>=82)s.winner=s.score[p]>=82?p:q;else if(s.score[1]===81&&s.score[2]===81)s.winner=3;else{end(s);let key=s.turn+':'+s.pits.join(',')+':'+s.tuz.join(',');s.seen[key]=(s.seen[key]||0)+1;if(!togyz(s).length||s.seen[key]>=3||s.ply>=600)finishT(s)}break;
 case'tower':if(a.kind==='pass'){let k=Object.keys(b).find(k=>b[k]?.p===p&&b[k].col===s.forced);s.forced=k?towerColor(k):null;s.pass++;if(s.pass>=6)s.winner=3;else end(s)}else{b[a.to]=b[a.from];b[a.from]=null;s.forced=towerColor(a.to);s.pass=0;if(rc(a.to)[0]===(p===1?0:5))s.winner=p;else end(s)}break;
 case'lgame':if(a.kind==='orientation'){s.orientation=a.i;break}if(a.kind==='place'){for(let k of own(s,p))b[k]=0;for(let k of a.cells)b[k]=p;s.phase='neutral';s.orientation=null;break}if(a.kind==='neutral'){b[a.from]=0;b[a.to]=3}s.phase='shape';end(s);if(!placements(s).length)s.winner=p;else repeat(s,s.phase);break;
 case'turkish':{let pc=b[a.from];b[a.from]=0;b[a.to]=pc;if(a.kind==='jump'){b[a.cap]=0;if(tcaps(b,a.to,p,a.dir).length){s.chain=a.to;s.lastDir=a.dir;break}}if(pc<=2&&rc(a.to)[0]===(p===1?0:7))b[a.to]=p+2;s.chain=null;s.lastDir=null;end(s);block(s,p);if(!s.winner)repeat(s);break}
 }return s}
export function boardScore(s,p){let q=opp(p);if(s.winner)return s.winner===p?1e6:s.winner===q?-1e6:0;
switch(s.mode){case'neutron':{let k=Object.keys(s.b).find(k=>s.b[k]===3);return p===1?rc(k)[0]:4-rc(k)[0]}case'togyz':return s.score[p]-s.score[q];case'dara':return own(s,p).length-own(s,q).length;case'tower':return Object.keys(s.b).reduce((n,k)=>n+(s.b[k]?.p===p?(p===1?5-rc(k)[0]:rc(k)[0]):0),0);case'turkish':return Object.values(s.b).reduce((n,v)=>n+(v?(player(v)===p?1:-1)*(king(v)?3:1):0),0);default:return 0}}
