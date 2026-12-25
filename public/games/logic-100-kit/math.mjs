import {btn,grid} from './runner.mjs?fx=1'
export const range=n=>Array.from({length:n},(_,i)=>i)
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
export const adj=(a,b,n)=>Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)===1
export const neighbors=(i,n,h=n)=>[i-n,i+n,i-1,i+1].filter(j=>j>=0&&j<n*h&&adj(i,j,n))
export function groups(values,n,pred,h=n){let todo=new Set(values.flatMap((v,i)=>pred(v,i)?[i]:[])),out=[];while(todo.size){let i=todo.values().next().value;todo.delete(i);let q=[i];for(let v of q)for(let j of neighbors(v,n,h))if(todo.delete(j))q.push(j);out.push(q)}return out}
export const row=(s,n,r)=>s.slice(r*n,(r+1)*n)
export const col=(s,n,c)=>s.filter((_,i)=>i%n===c)
export const latin=(s,n)=>range(n).every(i=>[row(s,n,i),col(s,n,i)].every(a=>a.every(v=>Number.isInteger(v)&&v>=1&&v<=n)&&new Set(a).size===n))
export const cyclic=(n,shifts)=>range(n*n).map(i=>((shifts[Math.floor(i/n)]+i%n)%n)+1)
export function keyPad(n,prefix='num'){return '<div class="keypad">'+range(n).map(i=>btn([prefix,i+1],i+1,'','Digit '+(i+1))).join('')+btn([prefix,0],'×','','Erase')+'</div>'}
export function numsInit(l){return {v:l.target.map((v,i)=>l.given?.includes(i)?v:0),at:-1}}
export function numsApply(s,a,l){if(a[0]==='cell'&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<s.v.length&&!l.given?.includes(a[1])){s.at=a[1];return s}if(a[0]==='num'&&s.at>=0&&!l.given?.includes(s.at)&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<=(l.max||l.n)){s.v[s.at]=a[1];return s}}
export const numsValid=(s,l)=>s&&Array.isArray(s.v)&&s.v.length===l.target.length&&s.v.every(v=>Number.isInteger(v)&&v>=0&&v<=(l.max||l.n))&&l.given?.every(i=>s.v[i]===l.target[i])!==false&&Number.isInteger(s.at)&&s.at>=-1&&s.at<s.v.length
export const numsMoves=l=>l.target.flatMap((v,i)=>l.given?.includes(i)?[]:[['cell',i],['num',v]])
export function numGrid(s,l,opts={}){const h=l.h||l.n,w=l.n;return grid(h,w,s.v.map((v,i)=>{let d=opts.decor?.(i)||'',className='cell '+(s.at===i?'active ':'')+(v?'filled ':'')+(opts.bad?.(i)?'bad ':'');return l.given?.includes(i)?'<div class="wall">'+d+'<span>'+v+'</span></div>':btn(['cell',i],d+'<span style="position:relative">'+(v||'·')+'</span>',className,'Square '+(i+1)+', '+(v||'empty'))}).join('')).replace('class="grid"','class="grid withkeys"')+keyPad(l.max||l.n)}
export function connected(nodes,edges){if(!nodes.length)return false;let q=[nodes[0]],seen=new Set(q);for(let v of q)for(let[u,w]of edges){let a=u===v?w:w===v?u:null;if(a!==null&&!seen.has(a)){seen.add(a);q.push(a)}}return nodes.every(v=>seen.has(v))}
export function pathMoves(start,target,neighborsFn,stepFn,key=(s)=>JSON.stringify(s),limit=100000){const q=[{s:start,p:[]}],seen=new Set([key(start)]);for(let i=0;i<q.length&&q.length<limit;i++){let {s,p}=q[i];if(target(s))return p;for(let a of neighborsFn(s)){let n=stepFn(JSON.parse(JSON.stringify(s)),a);if(!n)continue;let k=key(n);if(!seen.has(k)){seen.add(k);q.push({s:n,p:p.concat([a])})}}}return null}
