export const clone=x=>JSON.parse(JSON.stringify(x)),opp=p=>3-p;
export const pos=(r,c)=>r+','+c,rc=k=>k.split(',').map(Number),add=(k,d,n=1)=>{let[r,c]=rc(k);return pos(r+d[0]*n,c+d[1]*n)};
export const D4=[[1,0],[-1,0],[0,1],[0,-1]],D8=[...D4,[1,1],[1,-1],[-1,1],[-1,-1]],HD=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
const A=(kind,from,to,ex={})=>({kind,from,to,...ex,id:[kind,from??'',to??'',ex.variant??'',ex.i??''].join(':')}),grid=(r,c)=>Object.fromEntries(Array.from({length:r*c},(_,i)=>[pos(Math.floor(i/c),i%c),0])),hex=R=>{let b={};for(let r=-R;r<=R;r++)for(let c=-R;c<=R;c++)if(Math.abs(r+c)<=R)b[pos(r,c)]=0;return b},base=(mode,b,ex={})=>({mode,b,turn:1,winner:0,ply:0,...ex});
export const patternCards=[{name:'Crane',ds:[[-2,0],[1,0]]},{name:'Reed',ds:[[-1,-1],[-1,1],[0,-1],[0,1]]},{name:'Brook',ds:[[0,-2],[-1,-1],[1,1]]},{name:'Kite',ds:[[-1,-2],[-1,2],[1,-1],[1,1]]},{name:'Stone',ds:[[-1,0],[0,-2],[0,2]]}];
export const boardModes=['oware','havannah','twixt','marble','summit','stack','pattern','achi'];
export function initBoard(mode,level=0,seed=0){
 if(mode==='oware')return base(mode,{}, {pits:Array(12).fill(4),score:[0,0,0],seen:{}});
 if(mode==='havannah')return base(mode,hex(3));
 if(mode==='twixt'){let b=grid(9,9);for(const k of ['0,0','0,8','8,0','8,8'])delete b[k];return base(mode,b,{links:[]})}
 if(mode==='marble'){let b=hex(3);for(const k in b){let r=rc(k)[0];if(r<=-2)b[k]=1;if(r>=2)b[k]=2}return base(mode,b,{caught:[0,0,0]})}
 if(mode==='summit'){let b=grid(5,5);for(const k of ['4,1','4,3'])b[k]=1;for(const k of ['0,1','0,3'])b[k]=2;return base(mode,b,{height:grid(5,5),phase:'move',worker:null})}
 if(mode==='stack'){let b=grid(6,6);for(const k of ['0,0','0,5','5,0','5,5'])delete b[k];for(const k in b){let[r,c]=rc(k);b[k]=r>=1&&r<=4?[(r+c)%2+1]:[]}return base(mode,b,{reserve:[0,0,0],caught:[0,0,0]})}
 if(mode==='pattern'){let b=grid(5,5);for(let c=0;c<5;c++){b[pos(4,c)]=c===2?3:1;b[pos(0,c)]=c===2?4:2}let cards=[0,1,2,3,4];if(level)cards=cards.slice(level).concat(cards.slice(0,level));return base(mode,b,{hands:[[],cards.slice(0,2),cards.slice(2,4)],center:cards[4],chosen:null})}
 if(mode==='achi')return base(mode,grid(3,3),{placed:[0,0,0],seen:{}});
 throw Error(mode)
}
const range=p=>Array.from({length:6},(_,i)=>i+(p===1?0:6)),sum=(pits,p)=>range(p).reduce((s,i)=>s+pits[i],0);
function sow(s,i){let p=s.turn,q=opp(p),pits=[...s.pits],n=pits[i],j=i;pits[i]=0;while(n){j=(j+1)%12;if(j===i)continue;pits[j]++;n--}let capture=[],k=j;while(range(q).includes(k)&&(pits[k]===2||pits[k]===3)){capture.push(k);k=(k+11)%12}let total=capture.reduce((a,k)=>a+pits[k],0);if(total===sum(pits,q))total=0;else for(const k of capture)pits[k]=0;return {pits,total}}
function oware(s){let p=s.turn,q=opp(p),feed=sum(s.pits,q)===0;return range(p).filter(i=>s.pits[i]&&(!feed||sum(sow(s,i).pits,q)>0)).map(i=>A('sow','pit'+i,null,{i,label:'Sow '+s.pits[i]}))}
function component(s,k,p,dirs=HD){let seen=new Set([k]),todo=[k];while(todo.length){let t=todo.pop();for(const d of dirs){let n=add(t,d);if(s.b[n]===p&&!seen.has(n)){seen.add(n);todo.push(n)}}}return seen}
const edges=(k,R=3)=>{let[r,c]=rc(k);return [r===-R,r===R,c===-R,c===R,r+c===-R,r+c===R].flatMap((v,i)=>v?[i]:[])};
function enclosed(s,p,group){let all=Object.keys(s.b);for(const candidate of all){if(edges(candidate).length)continue;let open=k=>Object.hasOwn(s.b,k)&&(!group.has(k)||k===candidate);let seen=new Set([candidate]),q=[candidate],out=false;while(q.length&&!out){let k=q.pop();if(edges(k).length){out=true;break}for(const d of HD){let t=add(k,d);if(open(t)&&!seen.has(t)){seen.add(t);q.push(t)}}}if(!out)return true}return false}
function havWin(s,k,p){let g=component(s,k,p),corners=0,sides=new Set;for(const t of g){let e=edges(t);if(e.length===2)corners++;else if(e.length===1)sides.add(e[0])}return corners>=2?'Bridge':sides.size>=3?'Fork':g.size>=6&&enclosed(s,p,g)?'Ring':''}
const K=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
function orient(a,b,c){let[x,y]=rc(a),[u,v]=rc(b),[q,r]=rc(c);return (u-x)*(r-y)-(v-y)*(q-x)}
function crosses(a,b,c,d){if([a,b].includes(c)||[a,b].includes(d))return false;return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0}
function twinWin(s,p){let nodes=Object.keys(s.b).filter(k=>s.b[k]===p),axis=p===1?0:1,q=nodes.filter(k=>rc(k)[axis]===0),seen=new Set(q);while(q.length){let k=q.pop();if(rc(k)[axis]===8)return true;for(const l of s.links.filter(l=>l.p===p&&(l.a===k||l.b===k))){let t=l.a===k?l.b:l.a;if(!seen.has(t)){seen.add(t);q.push(t)}}}return false}
function marl(s){let out=[],p=s.turn,q=opp(p),axes=[[1,0],[0,1],[1,-1]];for(const k in s.b)if(s.b[k]===p)for(const ax of axes)for(let n=1;n<=3;n++){if(n===1&&ax!==axes[0])continue;let group=Array.from({length:n},(_,i)=>add(k,ax,i));if(!group.every(t=>s.b[t]===p))continue;for(const d of HD){let inline=n===1||d.join(',')===ax.join(',')||d.join(',')===ax.map(x=>-x).join(','),enemy=[];
 if(inline){let lead=n===1?k:d.join(',')===ax.join(',')?group.at(-1):group[0],t=add(lead,d);while(s.b[t]===q){enemy.push(t);t=add(t,d)}if(enemy.length>=n||s.b[t]!==0&&!(enemy.length&&s.b[t]===undefined))continue}
 else if(!group.every(t=>s.b[add(t,d)]===0))continue;
 out.push(A('marble',k,add(k,d),{variant:group.join('|')+';'+d,label:(enemy.length?'Push '+enemy.length:'Slide '+n)+' '+d.join(','),group,enemy,d}))}}
 return out}
function canBuild(s,k,from){return D8.some(d=>{let t=add(k,d);return (s.b[t]===0||t===from)&&s.height[t]<4})}
function summit(s){let p=s.turn;if(s.phase==='build')return D8.map(d=>add(s.worker,d)).filter(t=>s.b[t]===0&&s.height[t]<4).map(t=>A('build',null,t,{label:'Build level '+(s.height[t]+1)}));return Object.keys(s.b).filter(k=>s.b[k]===p).flatMap(k=>D8.map(d=>add(k,d)).filter(t=>s.b[t]===0&&s.height[t]<4&&s.height[t]<=s.height[k]+1&&(s.height[t]===3||canBuild(s,t,k))).map(t=>A('move',k,t)))}
function stack(s){let p=s.turn,out=[];for(const k in s.b){let st=s.b[k];if(st.at(-1)===p)for(let n=1;n<=st.length;n++)for(const d of D4){let t=add(k,d,n);if(Object.hasOwn(s.b,t))out.push(A('stack',k,t,{variant:String(n),n,label:'Move top '+n}))}if(s.reserve[p])out.push(A('drop','reserve'+p,k,{label:'Drop reserve'}))}return out}
const team=n=>n===3?1:n===4?2:n;
function pattern(s){let p=s.turn,out=s.hands[p].filter(c=>c!==s.chosen).map(c=>A('card','pc'+c,null,{i:c,label:'Use '+patternCards[c].name}));if(s.chosen===null)return out;for(const k in s.b)if(team(s.b[k])===p)for(let d of patternCards[s.chosen].ds){if(p===2)d=d.map(n=>-n);let t=add(k,d);if(Object.hasOwn(s.b,t)&&team(s.b[t])!==p)out.push(A('move',k,t,{i:s.chosen}))}return out}
function achi(s){let p=s.turn;if(s.placed[p]<4)return Object.keys(s.b).filter(k=>s.b[k]===0).map(k=>A('place',null,k));return Object.keys(s.b).filter(k=>s.b[k]===p).flatMap(k=>{let [r,c]=rc(k);return ((r+c)%2?D4:D8).map(d=>add(k,d)).filter(t=>s.b[t]===0).map(t=>A('move',k,t))})}
const has3=(s,p)=>[[['0,0','0,1','0,2'],['1,0','1,1','1,2'],['2,0','2,1','2,2'],['0,0','1,0','2,0'],['0,1','1,1','2,1'],['0,2','1,2','2,2'],['0,0','1,1','2,2'],['0,2','1,1','2,0']]].flat().some(line=>line.every(k=>s.b[k]===p));
export function legalBoard(s){if(s.winner)return[];switch(s.mode){case'oware':return oware(s);case'havannah':return Object.keys(s.b).filter(k=>s.b[k]===0).map(k=>A('place',null,k));case'twixt':return Object.keys(s.b).filter(k=>{let[r,c]=rc(k);return s.b[k]===0&&(s.turn===1?c>0&&c<8:r>0&&r<8)}).map(k=>A('place',null,k));case'marble':return marl(s);case'summit':return summit(s);case'stack':return stack(s);case'pattern':return pattern(s);case'achi':return achi(s);default:return[]}}
function finishOware(s){for(let p=1;p<=2;p++)s.score[p]+=sum(s.pits,p);s.pits.fill(0);s.winner=s.score[1]===s.score[2]?3:s.score[1]>s.score[2]?1:2}
function turn(s){s.turn=opp(s.turn)}
function checkBlocked(s,p){if(!s.winner&&!legalBoard(s).length)s.winner=p}
export function stepBoard(old,a){let v=legalBoard(old).find(x=>x.id===a.id);if(!v)return null;a=v;let s=clone(old),p=s.turn,q=opp(p),b=s.b;s.ply++;
switch(s.mode){
case'oware':{let n=sow(s,a.i);s.pits=n.pits;s.score[p]+=n.total;if(s.score[p]>=25){s.winner=p;break}if(s.score[1]===24&&s.score[2]===24){s.winner=3;break}turn(s);let code=s.turn+':'+s.pits.join(',');s.seen[code]=(s.seen[code]||0)+1;if(!oware(s).length||s.seen[code]>=3||s.ply>=400)finishOware(s);break}
case'havannah':b[a.to]=p;{let w=havWin(s,a.to,p);if(w){s.winner=p;s.reason=w}else if(Object.values(b).every(Boolean))s.winner=3;else turn(s)}break;
case'twixt':b[a.to]=p;for(const d of K){let t=add(a.to,d);if(b[t]===p&&!s.links.some(l=>crosses(a.to,t,l.a,l.b)))s.links.push({a:a.to,b:t,p})}if(twinWin(s,p))s.winner=p;else{turn(s);if(!legalBoard(s).length)s.winner=3}break;
case'marble':for(const k of [...a.group,...a.enemy])b[k]=0;for(const k of a.group)b[add(k,a.d)]=p;for(const k of a.enemy){let t=add(k,a.d);if(Object.hasOwn(b,t))b[t]=q;else s.caught[p]++}if(s.caught[p]>=4)s.winner=p;else{turn(s);checkBlocked(s,p)}break;
case'summit':if(a.kind==='move'){b[a.from]=0;b[a.to]=p;if(s.height[a.to]===3)s.winner=p;else{s.worker=a.to;s.phase='build'}}else{s.height[a.to]++;s.phase='move';s.worker=null;turn(s);checkBlocked(s,p)}break;
case'stack':{let moved;if(a.kind==='drop'){s.reserve[p]--;moved=[p]}else moved=b[a.from].splice(-a.n);b[a.to].push(...moved);while(b[a.to].length>5){let n=b[a.to].shift();if(n===p)s.reserve[p]++;else s.caught[p]++}turn(s);checkBlocked(s,p);break}
case'pattern':if(a.kind==='card'){s.chosen=a.i;break}{let mover=b[a.from],target=b[a.to];b[a.from]=0;b[a.to]=mover;let i=s.hands[p].indexOf(s.chosen);s.hands[p][i]=s.center;s.center=s.chosen;s.chosen=null;if(target===(q===1?3:4)||mover===(p===1?3:4)&&a.to===(p===1?'0,2':'4,2'))s.winner=p;else{turn(s);let has=false;for(let c of s.hands[s.turn]){let n={...s,chosen:c};if(pattern(n).some(a=>a.kind==='move'))has=true}if(!has)s.winner=p}}break;
case'achi':if(a.kind==='place')s.placed[p]++;else b[a.from]=0;b[a.to]=p;if(has3(s,p))s.winner=p;else{turn(s);let code=s.turn+':'+Object.values(b).join('');s.seen[code]=(s.seen[code]||0)+1;if(s.seen[code]>=3||s.ply>=120)s.winner=3;else checkBlocked(s,p)}break;
}return s}
export function boardScore(s,p){let q=opp(p);if(s.winner)return s.winner===p?1e6:s.winner===q?-1e6:0;switch(s.mode){case'oware':return s.score[p]-s.score[q];case'marble':return 10*(s.caught[p]-s.caught[q]);case'summit':return Object.keys(s.b).reduce((n,k)=>n+(s.b[k]===p?s.height[k]*3:s.b[k]===q?-s.height[k]*3:0),0);case'stack':return s.caught[p]-s.caught[q]+.2*(s.reserve[p]-s.reserve[q]);case'pattern':return Object.values(s.b).reduce((n,v)=>n+(team(v)===p?1:team(v)===q?-1:0),0);case'twixt':return s.links.filter(l=>l.p===p).length-s.links.filter(l=>l.p===q).length;default:return Object.values(s.b).filter(v=>v===p).length-Object.values(s.b).filter(v=>v===q).length}}
