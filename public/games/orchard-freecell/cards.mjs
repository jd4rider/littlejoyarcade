export const suits=['♠','♥','♣','♦'];export const rank=c=>c%13+1;export const suit=c=>Math.floor(c/13);export const red=c=>suit(c)%2===1;export const label=c=>(['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][rank(c)])+suits[suit(c)];
export function deck(seed=Date.now(),calm=false){let a=Array.from({length:52},(_,i)=>i);if(calm)return a.sort((x,y)=>rank(x)-rank(y)||suit(x)-suit(y));let rnd=seed>>>0||1;for(let i=51;i>0;i--){rnd=(Math.imul(rnd,1664525)+1013904223)>>>0;let j=rnd%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
export const follows=(lower,upper)=>rank(lower)+1===rank(upper)&&red(lower)!==red(upper);
export function run(a){return a.every((v,i)=>i===0||follows(v,a[i-1]))}
