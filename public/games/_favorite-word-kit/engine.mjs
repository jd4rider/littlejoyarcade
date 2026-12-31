import {THEMES,PAIRS,RHYME,RACKS,LADDER_WORDS,PHRASES,GAMES} from './content.mjs';
import {BANK} from '../meadow-wheel/bank.mjs';

export const COUNT=256;
export const range=n=>Array.from({length:n},(_,i)=>i);
export const rng=seed=>()=>{let t=seed+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
export function shuffle(a,random){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=(a,r)=>a[Math.floor(r()*a.length)];
const take=(a,n,r)=>shuffle(a,r).slice(0,n);
const THEMELIST=Object.keys(THEMES),WORDS=[...new Set(Object.values(THEMES).flat())];
const alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export function canMake(word,rack){const s=[...rack];for(const c of word){const i=s.indexOf(c);if(i<0)return false;s.splice(i,1)}return true}
export const distance=(a,b)=>a.length!==b.length?Infinity:[...a].reduce((n,c,i)=>n+(c!==b[i]),0);
export function neighbors(i,n,hex=false){const x=i%n,y=Math.floor(i/n),offset=y%2;
const d=hex?[[-1,0],[1,0],[-1+offset,-1],[offset,-1],[-1+offset,1],[offset,1]]:[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
return d.map(([dx,dy])=>[x+dx,y+dy]).filter(([x,y])=>x>=0&&y>=0&&x<n&&y<n).map(([x,y])=>y*n+x)}
export function legalTrace(path,n,hex){if(!path.length||new Set(path).size!==path.length||path.some(i=>i<0||i>=n*n))return false;if(path.length===1)return true;if(hex)return path.slice(1).every((i,k)=>neighbors(path[k],n,true).includes(i));const [a,b]=path,dx=b%n-a%n,dy=Math.floor(b/n)-Math.floor(a/n);
return Math.abs(dx)<=1&&Math.abs(dy)<=1&&!!(dx||dy)&&path.every((i,k)=>i%n===a%n+dx*k&&Math.floor(i/n)===Math.floor(a/n)+dy*k)}
function nontrivialLetters(word,r){let a;do{a=shuffle(word,r)}while(a.join('')===word&&new Set(word).size>1);return a}
function themed(r,filter=()=>true,min=1){const keys=THEMELIST.filter(k=>THEMES[k].filter(filter).length>=min);const theme=pick(keys,r);return {theme,words:THEMES[theme].filter(filter)}}
function tracePuzzle(hex,r){
 const n=hex?5:6,{theme,words}=themed(r,w=>w.length>=3&&w.length<=(hex?5:6),4);
 for(let attempt=0;attempt<40;attempt++){
  const targets=take(words,4,r),board=Array(n*n).fill(''),paths=[];
  for(const w of targets){
   let path;
   if(hex){
    function walk(p){if(p.length===w.length)return p;const options=shuffle(p.length?neighbors(p.at(-1),n,true):range(n*n),r);
    for(const k of options)if(!p.includes(k)&&!board[k]){const res=walk([...p,k]);if(res)return res}}
    path=walk([]);
   }else{
    for(const i of shuffle(range(n*n),r)){for(const j of shuffle(neighbors(i,n),r)){const dx=j%n-i%n,dy=Math.floor(j/n)-Math.floor(i/n),p=range(w.length).map(k=>[i%n+dx*k,Math.floor(i/n)+dy*k]);if(p.every(([x,y])=>x>=0&&y>=0&&x<n&&y<n&&!board[y*n+x])){path=p.map(([x,y])=>y*n+x);break}}if(path)break}
   }
   if(!path)break;paths.push(path);path.forEach((i,j)=>board[i]=w[j]);
  }
  if(paths.length===targets.length){for(let i=0;i<board.length;i++)if(!board[i])board[i]=pick('AAEEIOORSTLNMDCH',r);return {n,theme,targets,board,paths,hex}}
 }
 throw Error('trace generation failed');
}
function paired(kind,r){const source=PAIRS[kind],pairs=[];
 for(const p of shuffle(source,r)){if(pairs.some(q=>q[0]===p[0]||q[1]===p[1]||source.some(z=>(z[0]===q[0]&&z[1]===p[1])||(z[0]===p[0]&&z[1]===q[1]))))continue;pairs.push(p);if(pairs.length===5)break}
 const left=shuffle(pairs.map(p=>p[0]),r),right=shuffle(pairs.map(p=>p[1]),r);return {pairs,left,right};
}
const ladderWords=[...new Set(LADDER_WORDS)];
const links=Object.fromEntries(ladderWords.map(w=>[w,ladderWords.filter(v=>distance(w,v)===1)]));
function ladder(r){const start=pick(ladderWords.filter(x=>links[x].length),r),q=[[start]],seen=new Set([start]),paths=[];
 while(q.length){const p=q.shift();if(p.length>=4)paths.push(p);if(p.length===6)continue;for(const w of shuffle(links[p.at(-1)],r))if(!seen.has(w)){q.push([...p,w]);seen.add(w)}}
 if(!paths.length)return ladder(r);
 const path=pick(paths,r),end=path.at(-1),options=shuffle([...path.slice(1,-1),...take(ladderWords.filter(w=>!path.includes(w)),Math.min(5,9-path.length),r),end],r);
 return {start,end,path,options};
}
const masks=w=>w.replace(/[AEIOU]/g,'_');
function vowelPuzzle(r){const {theme,words}=themed(r,w=>/[AEIOU]/.test(w)&&w.length>=4,5);const candidates=words.filter(w=>words.filter(v=>masks(v)===masks(w)).length===1);
return {theme,words:take(candidates,Math.min(4,candidates.length),r)}}
function phrase(r){const [theme,template]=pick(PHRASES,r),mapping={animal:'Animals',bird:'Birds',tree:'Woodland',fruit:'Fruit',fruit2:'Fruit',craft:'Crafts',tool:'Tools',mountain:'Mountain',furniture:'Furniture',transport:'Transport',water:'Water',insect:'Insects',flower:'Garden',space:'Space',kitchen:'Kitchen',book:'Library',stone:'Weathered stones'};
let last='';const words=template.replace(/{(\w+)}/g,(_,k)=>{const w=pick(THEMES[mapping[k]].filter(w=>w!==last),r);last=w;return w}).split(' ');return {theme,words,tiles:shuffle(words.map((word,id)=>({word,id})),r)}}
function groups(r){let sets=[];const keys=shuffle(THEMELIST,r);
 for(const k of keys){const eligible=THEMES[k].filter(w=>!sets.some(s=>THEMES[s.theme].includes(w)));if(eligible.length<4||sets.some(s=>s.words.some(w=>THEMES[k].includes(w))))continue;sets.push({theme:k,words:take(eligible,4,r)});if(sets.length===4)break}
 return {sets,tiles:shuffle(sets.flatMap(x=>x.words),r)};
}
function domino(r){let path=[pick(WORDS,r)];function extend(){if(path.length===6)return true;for(const w of shuffle(WORDS.filter(w=>w[0]===path.at(-1).at(-1)&&!path.includes(w)),r)){path.push(w);if(extend())return true;path.pop()}return false}
 if(!extend())return domino(r);
 return {start:path[0],path,tiles:shuffle(path,r)};
}
function loom(r){const keys=THEMELIST.flatMap(theme=>[4,5,6].map(len=>({theme,words:THEMES[theme].filter(w=>w.length===len)}))).filter(x=>x.words.length>=3);
 const {theme,words}=pick(keys,r),targets=take(words,3,r),columns=range(targets[0].length).map(i=>shuffle(targets.map(w=>w[i]),r));return {theme,targets,columns}}
export function puzzle(kind,index){const r=rng((index+1)*9001+GAMES.findIndex(g=>g.kind===kind)*789221);
 switch(kind){
 case'hex':case'search':return tracePuzzle(kind==='hex',r);
 case'wheel':{const x=pick(RACKS,r),goals=take(x.words.filter(w=>w!==x.rack),5,r);return {rack:shuffle(x.rack,r),words:[x.rack,...goals],bonus:x.words.filter(w=>w!==x.rack&&!goals.includes(w))}}
 case'cross':{const [rack,layout]=BANK[(index*31+17)%BANK.length],words=layout.map(([word,x,y,d])=>({word,x,y,d,clue:nontrivialLetters(word,r).join('')}));return {rack:shuffle(rack,r),words}}
 case'ladder':return ladder(r);
 case'rhyme':{const buckets=take(RHYME,3,r).map(row=>({anchor:row[0],words:take(row.slice(1),2,r)}));return {buckets,tiles:shuffle(buckets.flatMap(b=>b.words),r)}}
 case'compound':case'opposite':case'synonym':return paired(kind,r);
 case'syllable':{const p=paired(kind,r).pairs;return {pairs:p,tiles:shuffle(p.flatMap(([a,b],i)=>[{text:a,id:i*2},{text:b,id:i*2+1}]),r)}}
 case'vowels':return vowelPuzzle(r);
 case'swaps':{const {theme,words}=themed(r,w=>w.length>=4&&w.length<=8,3),targets=take(words,3,r);return {theme,targets,tiles:targets.map(w=>nontrivialLetters(w,r))}}
 case'code':{const {theme,words}=themed(r,w=>w.length>=4&&w.length<=8,3),answer=take(words,3,r).join(' '),shift=1+Math.floor(r()*25);return {theme,answer,shift,cipher:caesar(answer,shift)}}
 case'sentence':return phrase(r);
 case'alpha':{const {theme,words}=themed(r,()=>true,8),target=take(words,8,r).sort();return {theme,target,tiles:shuffle(target,r)}}
 case'groups':return groups(r);
 case'domino':return domino(r);
 case'remove':case'insert':return {pairs:take(PAIRS[kind],5,r)};
 case'loom':return loom(r);
 default:throw Error('unknown game '+kind)
 }
}
export function caesar(string,shift){return [...string].map(c=>alpha.includes(c)?alpha[(alpha.indexOf(c)+shift+260)%26]:c).join('')}
export function init(p,kind){
 const s={path:[],done:[],round:0,selected:null,typed:'',turns:0,bonus:[],message:'',used:[],shift:0,cross:0};
 if(kind==='ladder')s.path=[p.start];
 if(kind==='domino')s.path=[p.start];
 if(kind==='swaps')s.tiles=[...p.tiles[0]];
 return s
}
export function finished(p,k,s){
 switch(k){case'hex':case'search':case'wheel':return p.words?p.words.every(w=>s.done.includes(w)):p.targets.every(w=>s.done.includes(w));
 case'cross':return s.done.length===p.words.length;
 case'ladder':return s.path.at(-1)===p.end;
 case'rhyme':return s.done.length===p.tiles.length;
 case'compound':case'opposite':case'synonym':case'syllable':return s.done.length===p.pairs.length;
 case'vowels':return s.round===p.words.length;
 case'swaps':return s.round===p.targets.length;
 case'code':return caesar(p.cipher,s.shift)===p.answer;
 case'sentence':return s.path.length===p.words.length&&s.path.map(i=>p.tiles[i].word).join(' ')===p.words.join(' ');
 case'alpha':return s.path.length===p.target.length;
 case'groups':return s.done.length===p.sets.length;
 case'domino':return s.path.length===p.path.length;
 case'remove':case'insert':return s.round===p.pairs.length;
 case'loom':return s.done.length===p.targets.length;
 }}
const set=(s,k,v)=>({...s,[k]:v});
const ok=(s,msg='Lovely!')=>({...s,turns:s.turns+1,message:msg});
const reject=(s,msg='Try another.')=>({...s,message:msg});
export function nextPath(path,i){if(path.at(-1)===i)return path;if(path.at(-2)===i)return path.slice(0,-1);if(path.includes(i))return path;return [...path,i]}
export function move(p,k,s,a){
 const n=structuredClone(s),i=a.i;
 if(finished(p,k,s))return s;
 if(a.type==='clear'){if(['hex','search','wheel','cross','syllable','loom','groups','sentence'].includes(k)){n.path=[];return n}if(k==='vowels')n.typed='';else n.selected=null;return n}
 if(a.type==='undo'){
  if(k==='domino'||k==='ladder'){if(n.path.length>1)n.path.pop()}else if(k==='sentence'||k==='wheel'||k==='cross'||k==='hex'||k==='search'||k==='loom'||k==='syllable')n.path.pop();else if(k==='vowels')n.typed=n.typed.slice(0,-1);
  return n;
 }
 if(k==='hex'||k==='search'){
  if(a.type==='tile'&&Number.isInteger(i)&&i>=0&&i<p.board.length){const path=nextPath(n.path,i);if(legalTrace(path,p.n,p.hex))n.path=path;return n}
  if(a.type==='submit'){let w=n.path.map(i=>p.board[i]).join('');n.path=[];if(!p.hex&&!p.targets.includes(w))w=[...w].reverse().join('');if(p.targets.includes(w)&&!n.done.includes(w)){n.done.push(w);return ok(n,w+' found!')}return reject(n,'Trace an unfound clue word.')}
 }
 if(k==='wheel'||k==='cross'){
  if(a.type==='clue'&&k==='cross'&&i>=0&&i<p.words.length&&!n.done.includes(i)){n.cross=i;n.path=[];return n}
  if(a.type==='tile'&&i>=0&&i<p.rack.length){n.path=nextPath(n.path,i);return n}
  if(a.type==='submit'){const w=n.path.map(i=>p.rack[i]).join('');n.path=[];if(k==='wheel'){
   if(p.words.includes(w)&&!n.done.includes(w)){n.done.push(w);return ok(n,w+' bloomed!')}
   if(p.bonus.includes(w)&&!n.bonus.includes(w)){n.bonus.push(w);return ok(n,'Bonus +'+w.length*10+'!')}return reject(n,'Find another wreath word.')}
   if(w===p.words[n.cross].word&&!n.done.includes(n.cross)){n.done.push(n.cross);n.cross=p.words.findIndex((_,i)=>!n.done.includes(i));return ok(n,w+' filled!')}return reject(n,'The letters do not fit this clue.');
  }
 }
 if(k==='ladder'&&a.type==='word'&&p.options.includes(a.word)&&!n.path.includes(a.word)){if(distance(n.path.at(-1),a.word)===1){n.path.push(a.word);return ok(n,'One letter changed!')}return reject(n,'Change exactly one letter.')}
 if(k==='rhyme'){
  if(a.type==='word'&&p.tiles.includes(a.word)&&!n.done.includes(a.word)){n.selected=a.word;return n}
  if(a.type==='bucket'&&n.selected){const word=n.selected;n.selected=null;if(p.buckets[i]?.words.includes(word)){n.done.push(word);return ok(n,word+' rhymes!')}return reject(n,'Listen to the final sound.')}
 }
 if(['compound','opposite','synonym'].includes(k)){
  if(a.type==='left'&&p.left.includes(a.word)&&!n.done.includes(a.word)){n.selected=a.word;return n}
  if(a.type==='right'&&n.selected){const word=n.selected;n.selected=null;if(p.pairs.some(pair=>pair[0]===word&&pair[1]===a.word)){n.done.push(word);return ok(n,k==='compound'?word+a.word:word+' ↔ '+a.word)}return reject(n,'That pair does not fit.')}
 }
 if(k==='syllable'){
  if(a.type==='tile'&&p.tiles.some(t=>t.id===i)&&!n.used.includes(i)&&!n.path.includes(i)&&n.path.length<2){n.path.push(i);return n}
  if(a.type==='submit'){const [a,b]=n.path;n.path=[];if(Number.isInteger(a)&&a%2===0&&b===a+1){n.used.push(a,b);n.done.push(a/2);return ok(n,p.pairs[a/2].join(''))}return reject(n,'Place the two word chunks in order.')}
 }
 if(k==='vowels'&&n.round<p.words.length){const word=p.words[n.round],missing=[...word].filter(c=>'AEIOU'.includes(c));
  if(a.type==='vowel'&&'AEIOU'.includes(a.word)&&n.typed.length<missing.length){n.typed+=a.word;return n}
  if(a.type==='submit'){if(n.typed===missing.join('')){n.typed='';n.round++;return ok(n,word+' restored!')}n.typed='';return reject(n,'Try a different combination.')}
 }
 if(k==='swaps'&&a.type==='tile'&&i>=0&&i<n.tiles.length){if(n.selected===null){n.selected=i;return n}const old=n.selected;n.selected=null;
  if(Math.abs(i-old)!==1)return reject(n,'Tap two adjacent tiles.');[n.tiles[i],n.tiles[old]]=[n.tiles[old],n.tiles[i]];n.turns++;
  if(n.tiles.join('')===p.targets[n.round]){const w=p.targets[n.round];n.round++;n.tiles=p.tiles[n.round]?[...p.tiles[n.round]]:[];return ok(n,w+' untangled!')}return n;
 }
 if(k==='code'&&a.type==='turn'){n.shift=(n.shift+a.delta+26)%26;n.turns++;return n}
 if(k==='sentence'){
  if(a.type==='tile'&&i>=0&&i<p.tiles.length&&!n.path.includes(i)){n.path.push(i);return n}
 }
 if(k==='alpha'&&a.type==='word'&&p.tiles.includes(a.word)&&!n.path.includes(a.word)){if(a.word===p.target[n.path.length]){n.path.push(a.word);return ok(n)}return reject(n,'Find the alphabetically earliest remaining word.')}
 if(k==='groups'){
  if(a.type==='tile'&&i>=0&&i<p.tiles.length&&!n.done.some(k=>p.sets[k].words.includes(p.tiles[i]))){if(n.path.includes(i))n.path=n.path.filter(x=>x!==i);else if(n.path.length<4)n.path.push(i);return n}
  if(a.type==='submit'){const words=n.path.map(i=>p.tiles[i]),g=p.sets.findIndex(x=>words.length===4&&words.every(w=>x.words.includes(w)));n.path=[];if(g>=0&&!n.done.includes(g)){n.done.push(g);return ok(n,p.sets[g].theme+' grouped!')}return reject(n,'Those four do not form a family.')}
 }
 if(k==='domino'&&a.type==='word'&&p.tiles.includes(a.word)&&!n.path.includes(a.word)){if(n.path.at(-1).at(-1)===a.word[0]){n.path.push(a.word);return ok(n,'Linked!')}return reject(n,'Match the last letter to the next first letter.')}
 if(k==='remove'&&a.type==='tile'){const [word,target]=p.pairs[n.round];if(i>=0&&i<word.length&&word.slice(0,i)+word.slice(i+1)===target){n.round++;return ok(n,target+' revealed!')}return reject(n,'Remove a different letter.')}
 if(k==='insert'){const [word,target]=p.pairs[n.round];if(a.type==='letter'&&alpha.includes(a.word)){n.selected=a.word;return n}
  if(a.type==='gap'&&n.selected){const w=word.slice(0,i)+n.selected+word.slice(i);n.selected=null;if(w===target){n.round++;return ok(n,target+' created!')}return reject(n,'Place the letter in the correct gap.')}
 }
 if(k==='loom'){
  const available=id=>Number.isInteger(id)&&id>=0&&id<p.columns.length*3&&!n.used.includes(id);
  if(a.type==='tile'&&available(i)&&Math.floor(i/3)===n.path.length){n.path.push(i);return n}
  if(a.type==='submit'){const w=n.path.map(id=>p.columns[Math.floor(id/3)][id%3]).join('');if(p.targets.includes(w)&&!n.done.includes(w)&&n.path.length===p.columns.length){n.done.push(w);n.used.push(...n.path);n.path=[];return ok(n,w+' woven!')}n.path=[];return reject(n,'Make a word from the theme.')}
 }
 return s
}
export function solutionActions(p,k){
 let actions=[];const tile=i=>({type:'tile',i}),submit={type:'submit'};
 switch(k){
 case'hex':case'search':for(const path of p.paths)actions.push(...path.map(tile),submit);break;
 case'wheel':case'cross':{const words=k==='cross'?p.words.map(w=>w.word):p.words;for(const [i,w] of words.entries()){if(k==='cross')actions.push({type:'clue',i});const used=[];for(const c of w){const j=p.rack.findIndex((v,j)=>v===c&&!used.includes(j));used.push(j);actions.push(tile(j))}actions.push(submit)}break}
 case'ladder':case'domino':actions=p.path.slice(1).map(word=>({type:'word',word}));break;
 case'rhyme':p.buckets.forEach((b,i)=>b.words.forEach(word=>actions.push({type:'word',word},{type:'bucket',i})));break;
 case'compound':case'opposite':case'synonym':actions=p.pairs.flatMap(([a,b])=>[{type:'left',word:a},{type:'right',word:b}]);break;
 case'syllable':actions=p.pairs.flatMap((_,i)=>[tile(i*2),tile(i*2+1),submit]);break;
 case'vowels':actions=p.words.flatMap(w=>[...[...w].filter(c=>'AEIOU'.includes(c)).map(word=>({type:'vowel',word})),submit]);break;
 case'swaps':p.tiles.forEach((tiles,r)=>{const list=[...tiles],w=p.targets[r];for(let i=0;i<list.length;i++){let j=list.findIndex((v,j)=>j>=i&&v===w[i]);while(j>i){actions.push(tile(j-1),tile(j));[list[j-1],list[j]]=[list[j],list[j-1]];j--}}});break;
 case'code':actions=range(p.shift).map(()=>({type:'turn',delta:-1}));break;
 case'sentence':{const ids=[];for(const w of p.words){const i=p.tiles.findIndex((t,i)=>t.word===w&&!ids.includes(i));ids.push(i)}actions=ids.map(tile);break}
 case'alpha':actions=p.target.map(word=>({type:'word',word}));break;
 case'groups':actions=p.sets.flatMap(s=>[...s.words.map(w=>tile(p.tiles.indexOf(w))),submit]);break;
 case'remove':actions=p.pairs.map(([a,b])=>tile([...a].findIndex((_,i)=>a.slice(0,i)+a.slice(i+1)===b)));break;
 case'insert':actions=p.pairs.flatMap(([a,b])=>{const i=[...b].findIndex((_,i)=>b.slice(0,i)+b.slice(i+1)===a);return [{type:'letter',word:b[i]},{type:'gap',i}]});break;
 case'loom':{const used=[];for(const w of p.targets){for(const [i,c] of [...w].entries()){const j=p.columns[i].findIndex((v,j)=>v===c&&!used.includes(i*3+j));const id=i*3+j;used.push(id);actions.push(tile(id))}actions.push(submit)}break}
 }
 return actions
}
export function restore(p,k,raw){let s=init(p,k);if(Array.isArray(raw))for(const a of raw.slice(0,1000))if(a&&typeof a.type==='string')s=move(p,k,s,a);return s}
