export const N=4;export function initial(){return {h:Array(20).fill(0),v:Array(20).fill(0),boxes:Array(16).fill(0),turn:1,end:false}}
export function edges(s){return ['h','v'].flatMap(k=>s[k].map((v,i)=>({k,i})).filter(x=>!s[x.k][x.i]))}
export function sides(s,i){let r=i>>2,c=i%4;return [s.h[r*4+c],s.h[(r+1)*4+c],s.v[r*5+c],s.v[r*5+c+1]]}
export function move(s,k,i){if(s.end||!['h','v'].includes(k)||s[k][i]!==0)return null;let n={...s,h:s.h.slice(),v:s.v.slice(),boxes:s.boxes.slice()};n[k][i]=s.turn;let count=0;n.boxes.forEach((v,j)=>{if(!v&&sides(n,j).every(Boolean)){n.boxes[j]=s.turn;count++}});n.turn=count?s.turn:3-s.turn;n.end=n.boxes.every(Boolean);return n}
export function choose(s){return edges(s).sort((a,b)=>rank(b)-rank(a))[0];function rank(m){let n=move(s,m.k,m.i),win=n.boxes.filter(x=>x===s.turn).length-s.boxes.filter(x=>x===s.turn).length;return win*20-n.boxes.filter((v,i)=>!v&&sides(n,i).filter(Boolean).length===3).length}}
