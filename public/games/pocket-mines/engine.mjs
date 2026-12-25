import {rng,shuffled} from '../_casual-kit/common.mjs?fx=1';
export const around=(i,n)=>{let a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let y=Math.floor(i/n)+dy,x=i%n+dx;if((dx||dy)&&x>=0&&x<n&&y>=0&&y<n)a.push(y*n+x)}return a};
export function create(seed,n=6){return {seed,n,count:n===6?6:10,mines:null,seen:[],flags:[],lost:false}}
export function reveal(s,i){if(s.lost||s.seen.includes(i)||s.flags.includes(i)||won(s))return s;let mines=s.mines||shuffled(Array.from({length:s.n*s.n},(_,j)=>j).filter(j=>j!==i&&!around(i,s.n).includes(j)),rng(s.seed)).slice(0,s.count);if(mines.includes(i))return {...s,mines,lost:true};let seen=new Set(s.seen),q=[i];while(q.length){let j=q.pop();if(seen.has(j)||s.flags.includes(j)||mines.includes(j))continue;seen.add(j);if(!around(j,s.n).some(k=>mines.includes(k)))q.push(...around(j,s.n))}return {...s,mines,seen:[...seen]}}
export function flag(s,i){if(s.lost||s.seen.includes(i)||won(s))return s;return {...s,flags:s.flags.includes(i)?s.flags.filter(j=>j!==i):[...s.flags,i]}}
export function won(s){return !s.lost&&s.seen.length===s.n*s.n-s.count}
