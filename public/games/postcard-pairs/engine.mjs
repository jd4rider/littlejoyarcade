import {rng,shuffled} from '../_casual-kit/common.mjs?fx=1';
export const symbols=['🌵','🗼','🏝️','🚂','🎡','🦋','🦩','⛵','🏔️','🪁','🍒','🌻','☂️','🏰','🌙','🦉','🦢','🍄'];
export function create(seed,n=4){const r=rng(seed);let faces=shuffled(symbols,r).slice(0,n*n/2);return {seed,n,cards:shuffled([...faces,...faces],r),matched:[],open:[],turns:0}}
export function flip(s,i){if(s.matched.includes(i)||s.open.includes(i)||i<0||i>=s.cards.length)return s;let open=s.open.length===2?[]:[...s.open];open.push(i);let matched=[...s.matched],turns=s.turns;if(open.length===2){turns++;if(s.cards[open[0]]===s.cards[open[1]]){matched.push(...open);open=[]}}return {...s,open,matched,turns}}
