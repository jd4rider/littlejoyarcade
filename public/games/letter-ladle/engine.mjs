import {LEVELS} from './levels.mjs';
export {LEVELS};
export const SAVE='lja:letter-ladle:v1';
export function cellsFor(w){return [...w.word].map((letter,i)=>({x:w.x+(w.dir==='A'?i:0),y:w.y+(w.dir==='D'?i:0),letter}))}
export function allCells(level){const map=new Map();for(const word of level.words)for(const c of cellsFor(word))map.set(c.x+':'+c.y,c);return [...map.values()]}
export function canMake(word,letters){const bank=[...letters];for(const c of word){let i=bank.indexOf(c);if(i===-1)return false;bank.splice(i,1)}return true}
export function fresh(){return {found:[],bonus:[],hints:[]}}
export function restoreRound(raw,level){const valid=allCells(level).map(c=>c.x+':'+c.y);
 const uniq=(arr,allowed)=>Array.isArray(arr)?[...new Set(arr.filter(x=>allowed.includes(x)))]:[];
 return {found:uniq(raw?.found,level.words.map(w=>w.word)),bonus:uniq(raw?.bonus,level.bonus),hints:uniq(raw?.hints,valid)}
}
export const complete=(round,level)=>level.words.every(w=>round.found.includes(w.word));
export function revealed(round,level){const set=new Set(round.hints);for(const w of level.words)if(round.found.includes(w.word))for(const c of cellsFor(w))set.add(c.x+':'+c.y);return set}
export function tryWord(round,level,word){
 if(word.length<3)return 'short';
 if(!canMake(word,level.letters))return 'invalid';
 if(round.found.includes(word)||round.bonus.includes(word))return 'repeat';
 if(level.words.some(w=>w.word===word)){round.found.push(word);return complete(round,level)?'complete':'match'}
 if(level.bonus.includes(word)){round.bonus.push(word);return 'bonus'}
 return 'other';
}
export function revealHint(round,level){const open=revealed(round,level);for(const w of level.words){if(round.found.includes(w.word))continue;const c=cellsFor(w).find(c=>!open.has(c.x+':'+c.y));if(c){round.hints.push(c.x+':'+c.y);return c}}return null}
export function shuffled(letters,random=Math.random){const a=[...letters];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function extendPath(path,index){
 if(path.at(-1)===index)return path;
 if(path.at(-2)===index)return path.slice(0,-1);
 if(path.includes(index))return path;
 return [...path,index];
}
export function wordFor(path,letters){return path.map(n=>letters[n]).join('')}
