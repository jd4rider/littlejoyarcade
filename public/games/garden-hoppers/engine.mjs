export const cells=Array.from({length:49},(_,i)=>i).filter(i=>{let y=Math.floor(i/7),x=i%7;return(y>=2&&y<=4)||(x>=2&&x<=4)});
export function create(layout='classic'){if(layout==='pocket'){let active=[16,17,18,23,24,25,30,31,32];return {layout,active,pegs:[16,17,25],moves:0,history:[]}}return {layout,active:cells,pegs:cells.filter(i=>i!==24),moves:0,history:[]}}
export function legal(s,from,to){if(!s.active.includes(to)||!s.pegs.includes(from)||s.pegs.includes(to))return false;let dx=to%7-from%7,dy=Math.floor(to/7)-Math.floor(from/7);return ((Math.abs(dx)===2&&dy===0)||(Math.abs(dy)===2&&dx===0))&&s.pegs.includes((from+to)/2)}
export function jump(s,from,to){return legal(s,from,to)?{...s,pegs:[...s.pegs.filter(i=>i!==from&&i!==(from+to)/2),to],moves:s.moves+1,history:[...s.history,s.pegs]}:s}
export function options(s){return s.pegs.flatMap(from=>s.active.filter(to=>legal(s,from,to)).map(to=>[from,to]))}
export function undo(s){return s.history.length?{...s,pegs:s.history.at(-1),moves:s.moves-1,history:s.history.slice(0,-1)}:s}
