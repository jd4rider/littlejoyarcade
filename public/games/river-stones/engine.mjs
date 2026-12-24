export const starts=[[3,4,5],[2,5,7],[1,3,5,7]];
export function initial(n=0){return {p:starts[n].slice(),turn:1,end:false,level:n}}
export function move(s,i,count){if(s.end||!Number.isInteger(count)||count<1||count>s.p[i])return null;let p=s.p.slice();p[i]-=count;return{...s,p,turn:3-s.turn,end:p.every(x=>x===0)}}
export function choose(s){let x=s.p.reduce((a,b)=>a^b,0);for(let i=0;i<s.p.length;i++){let target=s.p[i]^x;if(target<s.p[i])return [i,s.p[i]-target]}let i=s.p.findIndex(x=>x>0);return [i,1]}
