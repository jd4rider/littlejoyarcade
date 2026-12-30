import {BANK} from './bank.mjs';
import {WORDS} from '../nectar-hex/lexicon.mjs';
export const SAVE='lja:meadow-wheel:v1';
export const COUNT=BANK.length;
const dictionary=new Set(WORDS);
export const SCENES=['Golden Hour','Morning Meadow','Alpine Mirror','Rosewood Dusk','Moonlit Cove','Autumn Trail'];
export function cellsFor(w){return [...w.word].map((letter,i)=>({x:w.x+(w.dir==='A'?i:0),y:w.y+(w.dir==='D'?i:0),letter}))}
export function allCells(level){const map=new Map();for(const w of level.words)for(const c of cellsFor(w))map.set(c.x+':'+c.y,c);return [...map.values()]}
export function canMake(word,letters){const bank=[...letters];for(const c of word){let i=bank.indexOf(c);if(i===-1)return false;bank.splice(i,1)}return true}
export function levelAt(index){const [letters,layout]=BANK[index];const words=layout.map(([word,x,y,d])=>({word,x,y,dir:d?'D':'A'}));const cells=allCells({words});const scene=Math.floor(index/8)%SCENES.length;return {letters,words,width:Math.max(...cells.map(c=>c.x))+1,height:Math.max(...cells.map(c=>c.y))+1,scene,name:SCENES[scene]}}
export const dailyIndex=(date=new Date())=>((Math.floor(date.getTime()/86400000)%COUNT)+COUNT)%COUNT;
export const fresh=()=>({found:[],bonus:[],hints:[]});
export function restoreRound(raw,level){const valid=new Set(allCells(level).map(c=>c.x+':'+c.y));const main=new Set(level.words.map(w=>w.word));const uniq=(arr,verify)=>Array.isArray(arr)?[...new Set(arr.filter(x=>typeof x==='string'&&verify(x)))]:[];return {found:uniq(raw?.found,w=>main.has(w)),bonus:uniq(raw?.bonus,w=>!main.has(w)&&dictionary.has(w)&&canMake(w,level.letters)),hints:uniq(raw?.hints,k=>valid.has(k))}}
export const complete=(round,level)=>level.words.every(w=>round.found.includes(w.word));
export const bonusPoints=round=>round.bonus.reduce((sum,w)=>sum+w.length*10,0);
export function revealed(round,level){const set=new Set(round.hints);for(const w of level.words)if(round.found.includes(w.word))for(const c of cellsFor(w))set.add(c.x+':'+c.y);return set}
export function tryWord(round,level,word){if(word.length<3)return 'short';if(!canMake(word,level.letters))return 'invalid';if(round.found.includes(word)||round.bonus.includes(word))return 'repeat';if(level.words.some(w=>w.word===word)){round.found.push(word);return complete(round,level)?'complete':'match'}if(dictionary.has(word)){round.bonus.push(word);return 'bonus'}return 'other'}
export function revealHint(round,level){const open=revealed(round,level);for(const w of level.words){if(round.found.includes(w.word))continue;const c=cellsFor(w).find(c=>!open.has(c.x+':'+c.y));if(c){round.hints.push(c.x+':'+c.y);return c}}return null}
export function shuffled(letters,random=Math.random){const a=[...letters];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function extendPath(path,index){if(path.at(-1)===index)return path;if(path.at(-2)===index)return path.slice(0,-1);if(path.includes(index))return path;return [...path,index]}
export function wordFor(path,letters){return path.map(n=>letters[n]).join('')}
