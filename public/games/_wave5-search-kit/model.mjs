import {byId} from './data.mjs?v=1.2.0';
import {BONUS_WORDS,BONUS_POINTS} from '../fern-word-hunt/bonus.mjs?v=1.2.0';
export {BONUS_POINTS};
const bonusSets=Object.fromEntries(Object.entries(BONUS_WORDS).map(([name,words])=>[name,new Set(words)]));
export const isFern=g=>g.id==='fern-word-hunt';
export const traceModes=new Set(['search','compass','mirror','maze','knight','boggle','quilt']);
const straightModes=new Set(['search','compass','mirror']);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]);
const isCell=(l,i)=>Number.isInteger(i)&&i>=0&&i<l.w*l.h;
export const stringFor=(l,path)=>path.map(i=>l.cells[i]).join('');
const coords=(l,i)=>[i%l.w,Math.floor(i/l.w)];
function neighbor(l,a,b,mode){const [x,y]=coords(l,a),[u,v]=coords(l,b),dx=Math.abs(x-u),dy=Math.abs(y-v);return mode==='knight'?dx*dy===2:mode==='boggle'?Math.max(dx,dy)===1:dx+dy===1}
export function straightPath(l,a,b){if(!isCell(l,a)||!isCell(l,b))return null;const [x,y]=coords(l,a),[u,v]=coords(l,b),dx=u-x,dy=v-y;if(dx&&dy&&Math.abs(dx)!==Math.abs(dy))return null;return Array.from({length:Math.max(Math.abs(dx),Math.abs(dy))+1},(_,i)=>(y+i*Math.sign(dy))*l.w+x+i*Math.sign(dx))}
export function stencilPath(l,anchor,turn){if(anchor==null)return [];const [x,y]=coords(l,anchor);if(x+2>=l.w||y+2>=l.h)return [];let d=l.offsets.map(a=>a.slice());for(let j=0;j<turn;j++)d=d.map(([u,v])=>[2-v,u]);return d.map(([u,v])=>(y+v)*l.w+x+u)}
export function createState(l){return {cells:l.cells?.slice()||[],path:[],found:[],bonusFound:[],locked:[],half:null,selected:null,marks:[],tokens:[],piles:l.stacks?.map(a=>a.slice())||[],output:'',turn:0,anchor:null,moves:0,won:false,message:'',effect:'select'}}
const deep=x=>JSON.parse(JSON.stringify(x));
const result=(s,msg,effect='select')=>{s.message=msg;s.effect=effect;return s};
const win=(s,msg='Board complete!')=>{s.won=true;return result(s,msg,'complete')};
const reject=(s,msg)=>result(s,msg,'blocked');
function transformWin(g,l,s){if(g.mode==='rails'){const initials=Array.from({length:l.h},(_,i)=>s.cells[i*l.w]).join('');return initials===l.clue}return same(s.cells,l.goal)}
export function apply(g,l,previous,a){
 if(!a||typeof a.kind!=='string'||previous.won&&!(isFern(g)&&['cell','clear','check'].includes(a.kind)))return null;
 const s=deep(previous),mode=g.mode,i=a.i,kind=a.kind;s.message='';s.effect='select';
 if(kind==='clear'){
   if(traceModes.has(mode)){s.path=[];return result(s,'Path cleared.')}
   if(mode==='beacon'||mode==='sieve'){s.marks=[];return result(s,'Selections cleared.')}
   if(['swap','rails','chunks','stencil'].includes(mode)){s.selected=null;if(mode==='chunks'){s.output='';s.tokens=[]}if(mode==='stencil')s.anchor=null;return result(s,'Selection cleared.')}
   return null;
 }
 if(traceModes.has(mode)){
   if(kind==='cell'){
     if(!isCell(l,i)||l.cells[i]==='#')return null;
     if(mode==='quilt'&&s.locked.some(p=>p.includes(i)))return reject(s,'Already sewn. Undo to free that patch.');
     if(straightModes.has(mode)){
       if(s.path.length===0){s.path=[i];return result(s,'Start selected.')}
       let line=straightPath(l,s.path[0],i);if(!line)return result(s,'Keep your path straight.','blocked');s.path=line;return s
     }
     if(!s.path.length){if(mode==='maze'&&i!==l.start)return reject(s,'Begin at the entrance.');s.path=[i];return s}
     if(i===s.path.at(-1))return s;
     if(s.path.at(-2)===i){s.path.pop();return s}
     if(s.path.includes(i)||!neighbor(l,s.path.at(-1),i,mode))return reject(s,mode==='knight'?'Leap like a knight.':'Choose a connected unused tile.');
     s.path.push(i);return s
   }
   if(kind==='check'){
      if(s.path.length<2)return reject(s,'Choose more letters.');
      const p=s.path.slice(),str=stringFor(l,p);s.path=[];
      if(mode==='mirror'){
         if(s.half===null){let j=l.targets.findIndex((t,j)=>!s.found.includes(j)&&same(p,t.path));if(j<0)return reject(s,'Trace an unfound word left of the mirror.');s.half=j;return result(s,'Now trace its reflected twin.','match')}
         let j=s.half,t=l.targets[j];if(!same(p,t.pair))return reject(s,'That is not the matching reflection.');
         s.half=null;s.found.push(j);s.locked.push(t.path.slice(),t.pair.slice());s.moves++;if(s.found.length===l.targets.length)return win(s);return result(s,'Mirror matched!','match')
      }
      let j=l.targets.findIndex((t,j)=>!s.found.includes(j)&&(
        mode==='compass'?same(p,t.path):
        mode==='maze'?str===t.word&&p[0]===l.start&&p.at(-1)===l.end:
        mode==='search'?str===t.word||[...str].reverse().join('')===t.word:
        str===t.word
      ));
      if(j<0){
        if(isFern(g)){
          // A required word (including its reverse) never counts as a bonus.
          const rev=[...str].reverse().join(''),target=l.targets.some(t=>t.word===str||t.word===rev);
          if(target)return reject(s,'Already found that target.');
          const known=l.practiceBonus?new Set(l.practiceBonus):bonusSets[l.name],word=known?.has(str)?str:known?.has(rev)?rev:null;
          if(word){
            if(s.bonusFound.includes(word))return reject(s,word+' already earned its bonus.');
            s.bonusFound.push(word);s.moves++;
            return result(s,word+'! +'+BONUS_POINTS+' bonus points','match');
          }
          return reject(s,'Not a target or extra dictionary word.');
        }
        return reject(s,mode==='boggle'?'Not in this board’s dictionary, or already found.':'That path does not match a new target.');
      }
      s.found.push(j);s.locked.push(p);s.moves++;
      if(mode==='boggle'&&s.found.length>=l.goal||mode!=='boggle'&&s.found.length===l.targets.length&& (mode!=='quilt'||new Set(s.locked.flat()).size===l.w*l.h))return win(s);
      return result(s,mode==='boggle'?'Found '+str+'!':'Word found!','match');
   }
   return null
 }
 if(['slide','columns','swap','turn','rails'].includes(mode)){
    if(kind!=='cell'&&!(mode==='rails'&&kind==='row'))return null;
    let j=mode==='rails'?(kind==='row'?i:Math.floor(i/l.w)):i;
    if(mode==='rails'?(!Number.isInteger(j)||j<0||j>=l.h):!isCell(l,j))return null;
    if(mode==='slide'){const k=s.cells.indexOf('');if(!neighbor(l,j,k,'orth'))return reject(s,'Only a tile next to the gap slides.');[s.cells[j],s.cells[k]]=[s.cells[k],s.cells[j]]}
    if(mode==='columns'){const x=j%l.w,old=Array.from({length:l.h},(_,y)=>s.cells[y*l.w+x]);for(let y=0;y<l.h;y++)s.cells[y*l.w+x]=old[(y+l.h-1)%l.h]}
    if(mode==='swap'||mode==='rails'){
      if(s.selected===null){s.selected=j;return s}
      if(s.selected===j){s.selected=null;return s}
      if(mode==='swap'&&!neighbor(l,s.selected,j,'orth')){s.selected=j;return result(s,'Select an adjacent tile.')}
      if(mode==='swap')[s.cells[j],s.cells[s.selected]]=[s.cells[s.selected],s.cells[j]];
      else for(let x=0;x<l.w;x++){const a=s.selected*l.w+x,b=j*l.w+x;[s.cells[a],s.cells[b]]=[s.cells[b],s.cells[a]]}
      s.selected=null
    }
    if(mode==='turn'){const [x,y]=coords(l,j);if(x===l.w-1||y===l.h-1)return reject(s,'Choose the top-left corner of a 2×2 block.');const a=[j,j+1,j+l.w+1,j+l.w],old=a.map(k=>s.cells[k]);for(let k=0;k<4;k++)s.cells[a[k]]=old[(k+3)%4]}
    s.moves++;if(transformWin(g,l,s))return win(s);return result(s,'','match')
 }
 if(mode==='chunks'){
   if(kind!=='token'||!Number.isInteger(i)||i<0||i>=l.chunks.length||s.tokens.includes(i))return null;
   const target=l.words.join(''),word=l.chunks[i],off=s.output.length%l.w;
   if(word.length>l.w-off||target.slice(s.output.length,s.output.length+word.length)!==word)return reject(s,'That crate does not fit the next word space.');
   s.tokens.push(i);s.output+=word;s.moves++;if(s.output===target)return win(s);return result(s,'Crate fitted.','match')
 }
 if(mode==='stack'){
   if(kind!=='stack'||!Number.isInteger(i)||!s.piles[i]?.length)return null;
   const tile=s.piles[i][0];if(tile!==l.goal[s.output.length])return reject(s,'That front letter does not match the next space.');
   s.output+=s.piles[i].shift();s.moves++;if(s.output===l.goal)return win(s);return result(s,'Letter placed.','match')
 }
 if(mode==='beacon'){
   if(kind==='cell'&&isCell(l,i)){
      const row=Math.floor(i/l.w);if(s.marks.includes(i))s.marks=s.marks.filter(j=>j!==i);else{s.marks=s.marks.filter(j=>Math.floor(j/l.w)!==row);s.marks.push(i)}return s
   }
   if(kind==='check'){const marks=s.marks.slice().sort((a,b)=>a-b);const totals=Array.from({length:l.w},(_,x)=>marks.filter(j=>j%l.w===x).length);if(marks.length===l.h&&same(totals,l.counts)&&stringFor(l,marks)===l.goal)return win(s);return reject(s,'Check the clue word and every column total.')}
   return null
 }
 if(mode==='sieve'){
    if(kind==='cell'&&isCell(l,i)&&l.cells[i]!=='#'){s.marks=s.marks.includes(i)?s.marks.filter(j=>j!==i):[...s.marks,i];return s}
    if(kind==='check'){const phrase=l.cells.filter((c,j)=>c!=='#'&&!s.marks.includes(j)).join('');if(phrase===l.goal)return win(s);return reject(s,'The leftover letters do not spell the phrase yet.')}
    return null
 }
 if(mode==='stencil'){
    if(kind==='rotate'){s.turn=(s.turn+1)%4;return s}
    if(kind==='cell'&&isCell(l,i)){if(!stencilPath(l,i,s.turn).length)return reject(s,'The whole stencil needs to fit inside the board.');s.anchor=i;return s}
    if(kind==='check'){const p=stencilPath(l,s.anchor,s.turn);if(p.length&&stringFor(l,p)===l.goal)return win(s);return reject(s,'Read the numbered holes and adjust the stencil.')}
 }
 return null
}
export function answerActions(g,l){
 if(traceModes.has(g.mode)){
   const arr=[];
   for(const t of l.targets.slice(0,g.mode==='boggle'?l.goal:l.targets.length)){
     for(const i of t.path)arr.push({kind:'cell',i});
     arr.push({kind:'check'});
     if(g.mode==='mirror'){for(const i of t.pair)arr.push({kind:'cell',i});arr.push({kind:'check'})}
   }
   return arr
 }
 return l.solution
}
export function replay(g,l,actions){let s=createState(l);for(const a of actions){const next=apply(g,l,s,a);if(!next)break;s=next}return s}
const cleanActions=value=>Array.isArray(value)?value.slice(0,4000).filter(a=>a&&typeof a.kind==='string'):[];
export function restore(g,raw){
 let v;try{v=JSON.parse(raw)}catch{}
 const level=Number.isInteger(v?.level)&&g.levels[v.level]?v.level:0,l=g.levels[level],
 actions=cleanActions(v?.actions),done=Array.isArray(v?.done)?[...new Set(v.done.filter(i=>Number.isInteger(i)&&g.levels[i]))]:[];
 const rounds=isFern(g)?g.levels.map((_,i)=>i===level?actions:cleanActions(v?.rounds?.[i])):null;
 return {level,actions,done,state:replay(g,l,actions),rounds}
}
