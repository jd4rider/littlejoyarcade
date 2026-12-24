function rng(seed){let a=seed>>>0||1;return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/2**32}}
export function layout(seed){let r=rng(seed),b=Array(36).fill(0);for(const [j,len]of [3,3,2,2,1].entries()){let options=[];for(let i=0;i<36;i++)for(let d of [1,6]){let cells=Array.from({length:len},(_,k)=>i+k*d);if(cells.some(c=>c>=36||(d===1&&Math.floor(c/6)!==Math.floor(i/6))||b[c]))continue;options.push(cells)}let cells=options[Math.floor(r()*options.length)];if(!cells)throw Error('layout');cells.forEach(c=>b[c]=j+1)}return b}
export function initial(seed=Date.now()){return {seed,boards:[layout(seed),layout(seed^0x51fe54a2)],visited:[Array(36).fill(false),Array(36).fill(false)],turn:1,end:false,winner:0}}
export function hits(s,p){return s.boards[p].filter((v,i)=>v&&s.visited[p][i]).length}
export function search(s,i){let target=s.turn===1?1:0;if(s.end||i<0||i>=36||s.visited[target][i])return null;let v=s.visited.map(a=>a.slice());v[target][i]=true;let n={...s,visited:v,end:false};if(hits(n,target)===11){n.end=true;n.winner=s.turn}else n.turn=3-s.turn;return n}
export function choose(s){const v=s.visited[0],options=v.map((a,i)=>i).filter(i=>!v[i]); // fair: no hidden layout peeking
let r=rng(s.seed+v.filter(Boolean).length*1781);return options[Math.floor(r()*options.length)]}
