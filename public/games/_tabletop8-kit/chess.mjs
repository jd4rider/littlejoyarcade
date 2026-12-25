export const clone=x=>JSON.parse(JSON.stringify(x)),opp=p=>3-p;
export const pos=(r,c)=>r+','+c,rc=k=>k.split(',').map(Number),add=(k,d,n=1)=>{let[r,c]=rc(k);return pos(r+d[0]*n,c+d[1]*n)},D4=[[1,0],[-1,0],[0,1],[0,-1]],D8=[...D4,[1,1],[1,-1],[-1,1],[-1,-1]],DIA=D8.slice(4);
export const A=(kind,from,to,ex={})=>({kind,from,to,...ex,id:[kind,from??'',to??'',ex.variant??'',ex.i??''].join(':')}),grid=(R,C)=>Object.fromEntries(Array.from({length:R*C},(_,i)=>[pos(Math.floor(i/C),i%C),null]));
const own=(s,k,p)=>s.b[k]?.p===p,enemy=(s,k,p)=>s.b[k]&&s.b[k].p!==p,inb=(s,k)=>Object.hasOwn(s.b,k);
const P=(p,t,pr=false)=>({p,t,pr});
export function initChess(mode){let b=grid(mode==='shogi'?5:10,mode==='shogi'?5:9);if(mode==='shogi'){let row=['K','G','S','B','R'];for(let c=0;c<5;c++){b[pos(4,c)]=P(1,row[c]);b[pos(0,4-c)]=P(2,row[c])}b['3,0']=P(1,'P');b['1,4']=P(2,'P');return{mode,b,turn:1,winner:0,ply:0,hands:[{}, {}, {}],seen:{}}}
 let row=['R','H','E','A','K','A','E','H','R'];for(let c=0;c<9;c++){b[pos(9,c)]=P(1,row[c]);b[pos(0,c)]=P(2,row[c])}for(let c of [1,7]){b[pos(7,c)]=P(1,'C');b[pos(2,c)]=P(2,'C')}for(let c=0;c<9;c+=2){b[pos(6,c)]=P(1,'P');b[pos(3,c)]=P(2,'P')}return{mode,b,turn:1,winner:0,ply:0,seen:{}}}
function moves(s,k){let a=[],piece=s.b[k];if(!piece)return a;let {p,t,pr}=piece,f=p===1?-1:1,[r,c]=rc(k);
 const step=(d,ok=()=>true)=>{let x=add(k,d);if(inb(s,x)&&!own(s,x,p)&&ok(x))a.push(x)};
 const slide=ds=>{for(let d of ds)for(let x=add(k,d);inb(s,x);x=add(x,d)){if(own(s,x,p))break;a.push(x);if(enemy(s,x,p))break}};
 if(s.mode==='shogi'){let gold=[[f,0],[f,1],[f,-1],[0,1],[0,-1],[-f,0]];if(t==='K')D8.forEach(d=>step(d));else if(t==='G'||pr&&['P','S'].includes(t))gold.forEach(d=>step(d));else if(t==='P')step([f,0]);else if(t==='S')[[f,0],[f,1],[f,-1],[-f,1],[-f,-1]].forEach(d=>step(d));else if(t==='B'){slide(DIA);if(pr)D4.forEach(d=>step(d))}else if(t==='R'){slide(D4);if(pr)DIA.forEach(d=>step(d))}return a}
 const palace=x=>{let[y,z]=rc(x);return z>=3&&z<=5&&(p===1?y>=7:y<=2)};
 if(t==='K'){D4.forEach(d=>step(d,palace));for(let d of [[1,0],[-1,0]])for(let x=add(k,d);inb(s,x);x=add(x,d))if(s.b[x]){if(enemy(s,x,p)&&s.b[x].t==='K')a.push(x);break}}
 if(t==='A')DIA.forEach(d=>step(d,palace));
 if(t==='E')for(let d of DIA){let eye=add(k,d),x=add(k,d,2);if(inb(s,x)&&!s.b[eye]&&!own(s,x,p)&&(p===1?rc(x)[0]>=5:rc(x)[0]<=4))a.push(x)}
 if(t==='H')for(let d of [[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]){let leg=Math.abs(d[0])===2?[Math.sign(d[0]),0]:[0,Math.sign(d[1])];if(!s.b[add(k,leg)])step(d)}
 if(t==='R')slide(D4);
 if(t==='C')for(let d of D4){let screen=false;for(let x=add(k,d);inb(s,x);x=add(x,d)){if(!screen){if(s.b[x])screen=true;else a.push(x)}else if(s.b[x]){if(enemy(s,x,p))a.push(x);break}}}
 if(t==='P'){step([f,0]);if(p===1?r<=4:r>=5){step([0,1]);step([0,-1])}}
 return a}
export function inCheck(s,p){let king=Object.keys(s.b).find(k=>s.b[k]?.p===p&&s.b[k].t==='K');if(!king)return true;return Object.keys(s.b).some(k=>s.b[k]?.p===opp(p)&&moves(s,k).includes(king))}
function pseudo(s){let p=s.turn,out=[];for(const k of Object.keys(s.b))if(own(s,k,p)){let pc=s.b[k];for(const t of moves(s,k)){if(s.b[t]?.t==='K')continue;let promote=s.mode==='shogi'&&!pc.pr&&['P','S','B','R'].includes(pc.t)&&[rc(k)[0],rc(t)[0]].includes(p===1?0:4),mandatory=promote&&pc.t==='P'&&rc(t)[0]===(p===1?0:4);if(!mandatory)out.push(A('move',k,t,{variant:'plain',label:'Move '+pc.t}));if(promote)out.push(A('move',k,t,{variant:'promote',promote:true,label:'Promote '+pc.t}))}}
 if(s.mode==='shogi')for(const [t,n]of Object.entries(s.hands[p]))if(n>0)for(const k of Object.keys(s.b).filter(k=>!s.b[k])){let [r,c]=rc(k);if(t==='P'&&(r===(p===1?0:4)||Object.keys(s.b).some(z=>rc(z)[1]===c&&s.b[z]?.p===p&&s.b[z].t==='P'&&!s.b[z].pr)))continue;out.push(A('drop','hand'+p+t,k,{t,label:'Drop '+t}))}return out}
function apply(s,a){let n=clone(s),p=s.turn;if(a.kind==='drop'){n.b[a.to]=P(p,a.t);n.hands[p][a.t]--}else{let pc=n.b[a.from],cap=n.b[a.to];if(cap&&s.mode==='shogi')n.hands[p][cap.t]=(n.hands[p][cap.t]||0)+1;n.b[a.from]=null;n.b[a.to]={...pc,pr:pc.pr||!!a.promote}}return n}
export function legalChess(s,skipPawnMate=false){if(s.winner)return[];let p=s.turn;return pseudo(s).filter(a=>{let n=apply(s,a);if(inCheck(n,p))return false;if(s.mode==='shogi'&&a.kind==='drop'&&a.t==='P'&&!skipPawnMate&&inCheck(n,opp(p))){n.turn=opp(p);if(!legalChess(n,true).length)return false}return true})}
export function stepChess(old,a){a=legalChess(old).find(x=>x.id===a.id);if(!a)return null;let n=apply(old,a),p=old.turn;n.ply++;n.turn=opp(p);if(!legalChess(n).length)n.winner=p;else{let k=n.turn+':'+JSON.stringify(n.b)+':'+JSON.stringify(n.hands||[]);n.seen[k]=(n.seen[k]||0)+1;if(n.seen[k]>=(n.mode==='shogi'?4:3)||n.ply>=250)n.winner=3}return n}
const vals={K:1000,R:9,B:6,G:5,S:4,P:1,H:4,C:5,E:2,A:2};
export function chessScore(s,p){if(s.winner)return s.winner===p?1e6:s.winner===opp(p)?-1e6:0;let n=0;for(let pc of Object.values(s.b))if(pc)n+=(pc.p===p?1:-1)*(vals[pc.t]+(pc.pr?2:0));if(s.hands)for(let q=1;q<=2;q++)for(let[t,num]of Object.entries(s.hands[q]))n+=(q===p?1:-1)*vals[t]*num;return n}
export function chessBot(s){let a=legalChess(s);if(!a.length)return null;let p=s.turn;return [...a].sort((x,y)=>{let v=a=>{let n=apply(s,a);return chessScore(n,p)+(inCheck(n,opp(p))?3:0)+((Math.imul(a.id.length+s.ply,12345)>>>0)%100)/1000};return v(y)-v(x)})[0]}
