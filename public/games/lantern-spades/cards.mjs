export const suits=['♣','♦','♥','♠'];export const rank=c=>c%13+2;export const suit=c=>Math.floor(c/13);export const label=c=>['','','2','3','4','5','6','7','8','9','10','J','Q','K','A'][rank(c)]+suits[suit(c)];
export function shuffled(seed=Date.now()){let deck=Array.from({length:52},(_,i)=>i),r=seed>>>0||1;for(let i=51;i>0;i--){r=(Math.imul(r,1664525)+1013904223)>>>0;let j=r%(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}return deck}
export const copy=s=>JSON.parse(JSON.stringify(s));export const sort=a=>a.sort((a,b)=>a-b);
export function card(c,id='c'+c){return {id,text:label(c),cls:'card '+([1,2].includes(suit(c))?'red':''),label:label(c)}}
