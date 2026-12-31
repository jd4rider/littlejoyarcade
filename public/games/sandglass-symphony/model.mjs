export const LEVELS=2048,CAP=4;
export const COLORS=['#f58231','#12bdd1','#a668e0','#f14e9c','#f5dca4','#67cb8e','#4c84ec','#eaa947'];
export const MARKS=['◆','●','✦','♥','◈','▲','■','✚'];
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}}
function pick(a,r){return a[Math.floor(r()*a.length)]}
export function generate(level){level=Math.max(1,Math.min(LEVELS,Math.trunc(level)||1));const n=Math.min(8,4+Math.floor((level-1)/384));const r=rng(Math.imul(level,2654435761));let best;
 for(let attempt=0;attempt<25;attempt++){
  const bottles=Array.from({length:n+2},(_,i)=>i<n?Array(CAP).fill(i):[]),witness=[],seen=new Set([JSON.stringify(bottles)]);
  for(let j=0;j<28+n*15;j++){
   const choices=[];
   for(let a=0;a<bottles.length;a++){const A=bottles[a];if(!A.length)continue;const c=A.at(-1),run=A.slice().reverse().findIndex(x=>x!==c);const len=run<0?A.length:run;
    for(let b=0;b<bottles.length;b++){const B=bottles[b];if(a===b||B.at(-1)===c)continue;
     for(let k=1;k<=Math.min(len,CAP-B.length);k++){if(k===len&&k!==A.length)continue;if(k===CAP&&B.length===0)continue;
      // Reverse pour: the legal forward pour must transfer exactly k, not extra.
      const next=bottles.map(v=>[...v]);next[b].push(...next[a].splice(-k));const sig=JSON.stringify(next);
      if(!seen.has(sig))choices.push({a,b,k,sig,weight:B.length?5:1})
     }
    }
   }
   if(!choices.length)break;
   const weighted=choices.flatMap(c=>Array(c.weight).fill(c)),ch=pick(weighted,r);
   const A=bottles[ch.a],B=bottles[ch.b];B.push(...A.splice(-ch.k));witness.unshift({from:ch.b,to:ch.a,count:ch.k});seen.add(ch.sig);
  }
  const mixed=bottles.filter(b=>new Set(b).size>1).length,score=mixed*10+bottles.filter(b=>b.length&&b.length<CAP).length;
  if(!best||score>best.score)best={level,n,bottles,witness,score};
  if(mixed>=n-1&&bottles.some(b=>!b.length))break;
 }
 return best;
}
export function stateFor(level){const p=generate(level);return{level:p.level,bottles:p.bottles.map(b=>[...b]),jar:[],moves:0,hints:0}}
export function pourCount(s,from,to){const A=s.bottles[from],B=s.bottles[to];if(!A?.length||from===to||!B||B.length>=CAP||B.length&&A.at(-1)!==B.at(-1))return 0;let k=0;for(let i=A.length-1;i>=0&&A[i]===A.at(-1)&&k<CAP-B.length;i--)k++;return k}
export function fullColor(b){return b?.length===CAP&&b.every(x=>x===b[0])?b[0]:null}
export function pour(s,from,to){const k=pourCount(s,from,to);if(!k)return null;const bottles=s.bottles.map(b=>[...b]);bottles[to].push(...bottles[from].splice(-k));return{...s,bottles,moves:s.moves+1}}
export function collect(s,from){const c=fullColor(s.bottles[from]);if(c===null||s.jar.includes(c))return null;const bottles=s.bottles.map(b=>[...b]);bottles[from]=[];return{...s,bottles,jar:[...s.jar,c],moves:s.moves+1}}
export const won=s=>s.jar.length===Math.min(8,4+Math.floor((s.level-1)/384));
export function hint(s){
 for(let i=0;i<s.bottles.length;i++)if(fullColor(s.bottles[i])!==null)return{from:i,to:'jar'};
 const options=[];for(let a=0;a<s.bottles.length;a++)for(let b=0;b<s.bottles.length;b++){let k=pourCount(s,a,b);if(!k)continue;let A=s.bottles[a],B=s.bottles[b];if(!B.length&&k===A.length)continue;options.push({from:a,to:b,rank:(B.length?10:0)+(B.length+k===CAP&&B.every(x=>x===A.at(-1))?8:0)+(A.length===k?3:0)})}
 options.sort((a,b)=>b.rank-a.rank);return options[0]??null;
}
export function verify(level){const p=generate(level);let s=stateFor(level);for(const m of p.witness){if(pourCount(s,m.from,m.to)!==m.count)return false;s=pour(s,m.from,m.to);if(!s)return false}for(let i=0;i<s.bottles.length;i++){if(s.bottles[i].length){s=collect(s,i);if(!s)return false}}return s.jar.length===p.n;}
