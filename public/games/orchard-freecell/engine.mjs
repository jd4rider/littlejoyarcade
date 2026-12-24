import{deck,rank,suit,follows,run}from './cards.mjs';
export function initial(calm=true,seed=Date.now()){let a=deck(seed,calm),cols=Array.from({length:8},()=>[]);for(let i=0;i<a.length;i++)cols[i%8].push(a[i]);if(calm)cols.forEach(c=>c.reverse());return {cols,free:[null,null,null,null],foundation:[0,0,0,0],calm,seed,turn:1,end:false}}
export function moving(s,from){if(from.type==='free')return s.free[from.i]===null?[]:[s.free[from.i]];if(from.type==='col'){let a=s.cols[from.i].slice(from.j);return run(a)?a:[]}return []}
export function capacity(s,to){return (s.free.filter(x=>x===null).length+1)*2**s.cols.filter((c,i)=>!c.length&&!(to.type==='col'&&i===to.i)).length}
export function move(s,from,to){if(s.end)return null;let a=moving(s,from);if(!a.length)return null;if(to.type===from.type&&to.i===from.i)return null;
if(to.type==='foundation'){if(a.length!==1||suit(a[0])!==to.i||rank(a[0])!==s.foundation[to.i]+1)return null}
else if(to.type==='free'){if(a.length!==1||s.free[to.i]!==null)return null}
else if(to.type==='col'){let t=s.cols[to.i].at(-1);if((t!==undefined&&!follows(a[0],t))||a.length>capacity(s,to))return null}else return null;
let n=JSON.parse(JSON.stringify(s));if(from.type==='free')n.free[from.i]=null;else n.cols[from.i].splice(from.j);if(to.type==='foundation')n.foundation[to.i]++;else if(to.type==='free')n.free[to.i]=a[0];else n.cols[to.i].push(...a);n.end=n.foundation.every(x=>x===13);return n}
