import{A,btn,clone,opp,pos,rc,add,D4,D8,DIA,grid,base}from'./common.mjs';
export{clone,opp,pos,rc,add};
export const boardModes=['linked','kuba','quantik','laska','hare','rankjump','sim','hacken'];
export const forms=['●','■','▲','◆'];
export const treeEdges=[{id:'e0',from:'g',to:'a',color:0,x:0,y:3},{id:'e1',from:'a',to:'b',color:1,x:0,y:2},{id:'e2',from:'b',to:'c',color:2,x:0,y:1},{id:'e3',from:'a',to:'d',color:0,x:1,y:2},{id:'e4',from:'d',to:'e',color:1,x:1,y:1},{id:'e5',from:'d',to:'f',color:2,x:1,y:0},{id:'e6',from:'g',to:'h',color:2,x:2,y:3},{id:'e7',from:'h',to:'i',color:0,x:2,y:2},{id:'e8',from:'i',to:'j',color:1,x:2,y:1},{id:'e9',from:'g',to:'k',color:1,x:3,y:3},{id:'e10',from:'k',to:'l',color:0,x:3,y:2},{id:'e11',from:'l',to:'m',color:2,x:3,y:1},{id:'e12',from:'m',to:'n',color:0,x:3,y:0}];
export function initBoard(mode,l=0,seed=0){
if(mode==='linked'){let b={};for(let z of ['A','B'])for(let r=0;r<4;r++)for(let c=0;c<4;c++)b[z+','+r+','+c]=r===0?2:r===3?1:0;return base(mode,b,{phase:'passive',vector:null,passive:null,seen:{}})}
if(mode==='kuba'){let b=grid(7,7);for(let k in b){let[r,c]=rc(k);if(Math.abs(r-3)+Math.abs(c-3)<=2)b[k]=3;else if((r<=1&&c<=1)||(r>=5&&c>=5))b[k]=1;else if((r<=1&&c>=5)||(r>=5&&c<=1))b[k]=2}return base(mode,b,{score:[0,0,0],seen:{},last:null})}
if(mode==='quantik')return base(mode,grid(4,4,null),{stock:[[],[2,2,2,2],[2,2,2,2]],chosen:null});
if(mode==='laska'){let b={};for(let r=0;r<7;r++)for(let c=0;c<7;c++)if((r+c)%2===0)b[pos(r,c)]=r<=2?[2]:r>=4?[1]:[];return base(mode,b,{chain:null,visited:[],seen:{}})}
if(mode==='hare'){let b={};for(let x=0;x<5;x++)for(let y=0;y<3;y++)if(x>=1&&x<=3||y===1)b[pos(y,x)]=0;for(let k of ['1,0','0,1','2,1'])b[k]=1;b['1,4']=2;return base(mode,b,{vertical:0,seen:{}})}
if(mode==='rankjump'){let b=grid(5,6,null);for(let r of [0,1,3,4])for(let c=0;c<6;c++){let p=r<2?2:1,rank=(r===0||r===4)&&c===2?3:(r===0||r===4)&&[1,4].includes(c)?2:1;b[pos(r,c)]={p,rank}}return base(mode,b,{chain:null,seen:{}})}
if(mode==='sim'){let b={};for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)b[i+'-'+j]=0;return base(mode,b)}
if(mode==='hacken'){let b=Object.fromEntries(treeEdges.map(e=>[e.id,1]));return base(mode,b,{level:l})}
throw Error(mode)}
const prefix=k=>k.split(',')[0],ladd=(k,d,n=1)=>{let[z,r,c]=k.split(',');return z+','+(+r+d[0]*n)+','+(+c+d[1]*n)},same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function aggressive(b,k,d,n,p){let t=k,copy={...b},cap=0,pushed=false;for(let i=0;i<n;i++){let q=ladd(t,d);if(!Object.hasOwn(copy,q)||copy[q]===p)return null;if(copy[q]===opp(p)){let r=ladd(q,d);if(Object.hasOwn(copy,r)&&copy[r])return null;if(!Object.hasOwn(copy,r))cap++;else copy[r]=opp(p);pushed=true}copy[t]=0;copy[q]=p;t=q}return {b:copy,to:t,cap,pushed}}
function linked(s){let p=s.turn,a=[];if(s.phase==='aggressive'){let {d,n}=s.vector;for(let k in s.b)if(prefix(k)!==s.passive&&s.b[k]===p){let v=aggressive(s.b,k,d,n,p);if(v)a.push(A('push',k,v.to,{d,n,label:'Repeat '+n+' step(s)'}))}return a}
 for(let k in s.b)if(s.b[k]===p)for(let d of D8)for(let n=1;n<=2;n++){let t=ladd(k,d,n);if(s.b[t]!==0)break;let z=prefix(k);if(Object.keys(s.b).some(x=>prefix(x)!==z&&s.b[x]===p&&aggressive(s.b,x,d,n,p)))a.push(A('passive',k,t,{d,n,label:'Set '+n+' step(s)'}))}return a}
function kuba(s){let p=s.turn,out=[];for(let k in s.b)if(s.b[k]===p)for(let d of D4){let back=add(k,d.map(v=>-v));if(s.b[back])continue;let line=[k],t=add(k,d);while(s.b[t]){line.push(t);t=add(t,d)}let last=line.at(-1),off=!Object.hasOwn(s.b,t);if(off&&s.b[last]===p)continue;if(!Object.hasOwn(s.b,add(k,d)))continue;out.push(A('shove',k,add(k,d),{d,line,off,label:'Push '+line.length+' marble(s)'}))}return out}
function units(k){let[r,c]=rc(k);return [Array.from({length:4},(_,i)=>pos(r,i)),Array.from({length:4},(_,i)=>pos(i,c)),[0,1,2,3].map(i=>pos(Math.floor(r/2)*2+Math.floor(i/2),Math.floor(c/2)*2+i%2))]}
function formPlaces(s,f){let p=s.turn;return Object.keys(s.b).filter(k=>!s.b[k]&&units(k).every(a=>!a.some(t=>s.b[t]?.p===opp(p)&&s.b[t].f===f)))}
function quantik(s){let p=s.turn,out=[];for(let f=0;f<4;f++)if(s.stock[p][f]&&f!==s.chosen&&formPlaces(s,f).length)out.push(A('shape','shape'+f,null,{i:f,label:'Choose '+forms[f]}));if(s.chosen!==null)for(let t of formPlaces(s,s.chosen))out.push(A('place',null,t,{i:s.chosen}));return out}
const lp=v=>v>2?v-2:v,lk=v=>v>2,ldirs=(p,k)=>k?DIA:[[p===1?-1:1,1],[p===1?-1:1,-1]],top=st=>st?.at(-1);
function lcaps(s,k,p){let a=[];for(let d of ldirs(p,lk(top(s.b[k])))){let t=add(k,d,2),n=add(k,d);if(s.b[t]&&s.b[t].length===0&&s.b[n]?.length&&lp(top(s.b[n]))===opp(p)&&!s.visited.includes(n))a.push(A('jump',k,t,{cap:n}))}return a}
function laska(s){let p=s.turn,ks=Object.keys(s.b).filter(k=>s.b[k].length&&lp(top(s.b[k]))===p),caps=(s.chain?[s.chain]:ks).flatMap(k=>lcaps(s,k,p));if(caps.length)return caps;if(s.chain)return[];return ks.flatMap(k=>ldirs(p,lk(top(s.b[k]))).map(d=>add(k,d)).filter(t=>s.b[t]&&s.b[t].length===0).map(t=>A('move',k,t)))}
function hare(s){let p=s.turn,a=[];for(let k in s.b)if(s.b[k]===p){let[r,c]=rc(k),ds=(r+c)%2===1?D8:D4;for(let d of ds){if(p===1&&d[1]<0)continue;let t=add(k,d);if(s.b[t]===0)a.push(A('move',k,t,{vertical:d[1]===0}))}}return a}
function rd(k){let[r,c]=rc(k);return (r+c)%2?D4:D8}
function rcaps(s,k,p){let a=[];for(let d of rd(k)){let n=add(k,d),t=add(k,d,2);if(Object.hasOwn(s.b,t)&&!s.b[t]&&s.b[n]?.p===opp(p)&&s.b[n].rank<=s.b[k].rank)a.push(A('jump',k,t,{cap:n}))}return a}
function rankjump(s){let p=s.turn,ks=Object.keys(s.b).filter(k=>s.b[k]?.p===p),caps=(s.chain?[s.chain]:ks).flatMap(k=>rcaps(s,k,p));if(caps.length)return caps;if(s.chain)return[];return ks.flatMap(k=>rd(k).map(d=>add(k,d)).filter(t=>Object.hasOwn(s.b,t)&&!s.b[t]).map(t=>A('move',k,t)))}
const edge=(i,j)=>i<j?i+'-'+j:j+'-'+i;
function sim(s){let a=[];for(let[k,v]of Object.entries(s.b))if(!v){let[i,j]=k.split('-');a.push(A('edge','v'+i,'v'+j,{k}),A('edge','v'+j,'v'+i,{k}))}return a}
function hacken(s){let p=s.turn;return treeEdges.filter(e=>s.b[e.id]&&(e.color===0||e.color===p)).map(e=>A('cut',e.id,null,{label:'Cut branch'}))}
function disconnect(s){let seen=new Set(['g']),changed=true;while(changed){changed=false;for(let e of treeEdges)if(s.b[e.id]&&seen.has(e.from)&&!seen.has(e.to)){seen.add(e.to);changed=true}}for(let e of treeEdges)if(!seen.has(e.from))s.b[e.id]=0}
export function legalBoard(s){if(s.winner)return[];return({linked,kuba,quantik,laska,hare,rankjump,sim,hacken})[s.mode](s)}
const end=s=>{s.turn=opp(s.turn)},block=(s,p)=>{if(!s.winner&&!legalBoard(s).length)s.winner=p};
function repeat(s,extra=''){if(!s.seen||s.winner)return;let k=s.turn+':'+JSON.stringify(s.b)+':'+extra;s.seen[k]=(s.seen[k]||0)+1;if(s.seen[k]>=3||s.ply>=240)s.winner=3}
export function stepBoard(old,a){a=legalBoard(old).find(x=>x.id===a.id);if(!a)return null;let s=clone(old),p=s.turn,q=opp(p),b=s.b;s.ply++;
switch(s.mode){
case'linked':if(a.kind==='passive'){b[a.from]=0;b[a.to]=p;s.passive=prefix(a.from);s.vector={d:a.d,n:a.n};s.phase='aggressive';break}{let v=aggressive(b,a.from,a.d,a.n,p);s.b=v.b;s.phase='passive';s.vector=null;s.passive=null;if(['A','B'].some(z=>!Object.keys(s.b).some(k=>prefix(k)===z&&s.b[k]===q)))s.winner=p;else{end(s);block(s,p);repeat(s)}break}
case'kuba':{let last=a.line.at(-1),e=a.off?b[last]:0;for(let i=a.line.length-1;i>=0;i--){let k=a.line[i],t=add(k,a.d);if(Object.hasOwn(b,t))b[t]=old.b[k]}b[a.from]=0;s.last={from:a.from,d:a.d};if(e===3)s.score[p]++;if(s.score[p]>=5||!Object.values(b).includes(q))s.winner=p;else{if(!e)end(s);if(!legalBoard(s).length)s.winner=opp(s.turn);repeat(s)}break}
case'quantik':if(a.kind==='shape'){s.chosen=a.i;break}b[a.to]={p,f:a.i};s.stock[p][a.i]--;s.chosen=null;if(units(a.to).some(line=>line.every(k=>b[k])&&new Set(line.map(k=>b[k].f)).size===4))s.winner=p;else{end(s);block(s,p)}break;
case'laska':{let st=b[a.from];b[a.from]=[];b[a.to]=st;if(a.kind==='jump'){let cap=b[a.cap].pop();b[a.to].unshift(cap);s.visited.push(a.cap);if(lcaps(s,a.to,p).length){s.chain=a.to;break}}if(!lk(top(b[a.to]))&&rc(a.to)[0]===(p===1?0:6))b[a.to][b[a.to].length-1]=p+2;s.chain=null;s.visited=[];end(s);block(s,p);repeat(s);break}
case'hare':b[a.to]=p;b[a.from]=0;if(p===1)s.vertical=a.vertical?s.vertical+1:0;let hare=Object.keys(b).find(k=>b[k]===2),hounds=Object.keys(b).filter(k=>b[k]===1);if(rc(hare)[1]<Math.min(...hounds.map(k=>rc(k)[1]))||s.vertical>=10)s.winner=2;else{end(s);block(s,p);repeat(s,s.vertical)}break;
case'rankjump':{let pc=b[a.from];b[a.from]=null;b[a.to]=pc;if(a.kind==='jump'){let v=b[a.cap];b[a.cap]=null;if(v.rank===3){s.winner=p;break}if(rcaps(s,a.to,p).length){s.chain=a.to;break}}s.chain=null;end(s);block(s,p);repeat(s);break}
case'sim':b[a.k]=p;{let[i,j]=a.k.split('-').map(Number);if(Array.from({length:6},(_,k)=>k).some(k=>k!==i&&k!==j&&b[edge(i,k)]===p&&b[edge(j,k)]===p))s.winner=q;else end(s)}break;
case'hacken':b[a.from]=0;disconnect(s);end(s);block(s,p);break;
}return s}
export function boardScore(s,p){let q=opp(p);if(s.winner)return s.winner===p?1e6:s.winner===q?-1e6:0;switch(s.mode){case'linked':return Object.values(s.b).filter(v=>v===p).length-Object.values(s.b).filter(v=>v===q).length;case'kuba':return (s.score[p]-s.score[q])*10+Object.values(s.b).filter(v=>v===p).length-Object.values(s.b).filter(v=>v===q).length;case'laska':return Object.values(s.b).reduce((n,a)=>n+(a.length?(lp(top(a))===p?1:-1)*a.length:0),0);case'hare':{let h=Object.keys(s.b).find(k=>s.b[k]===2);return p===2?-rc(h)[1]+s.vertical/5:rc(h)[1]-s.vertical/5}case'rankjump':return Object.values(s.b).reduce((n,v)=>n+(v?(v.p===p?1:-1)*v.rank:0),0);default:return 0}}
