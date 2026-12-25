import {rng,shuffled} from '../_casual-kit/common.mjs?fx=1';
export const traits=i=>[Math.floor(i/9),Math.floor(i/3)%3,i%3];
export function isSet(ids){if(ids.length!==3||new Set(ids).size!==3)return false;return [0,1,2].every(k=>{let a=new Set(ids.map(i=>traits(i)[k]));return a.size===1||a.size===3})}
export function sets(cards){let out=[];for(let a=0;a<cards.length;a++)for(let b=a+1;b<cards.length;b++)for(let c=b+1;c<cards.length;c++)if(isSet([cards[a],cards[b],cards[c]]))out.push([a,b,c]);return out}
export function create(seed,round=1,score=0){let r=rng(seed),deck=shuffled(Array.from({length:27},(_,i)=>i),r),cards=deck.slice(0,9);while(!sets(cards).length){deck=shuffled(deck,r);cards=deck.slice(0,9)}return {seed:Math.floor(r()*4294967296),round,score,cards}}
export function check(s,indices){if(!isSet(indices.map(i=>s.cards[i])))return s;return create(s.seed,s.round+1,s.score+1)}
