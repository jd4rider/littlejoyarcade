import {byId} from './data.mjs';
export const matches=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
export const unordered=(a,b)=>matches([...a].sort((x,y)=>x-y),[...b].sort((x,y)=>x-y));
export const createState=l=>({kind:l.kind,stage:['gallery','reverse'].includes(l.kind)?'study':l.kind==='proof'?'spot':'play',pick:[],paired:[],left:null,wrong:0,won:false,notice:'',cue:''});
const clone=s=>({...s,pick:[...s.pick],paired:[...s.paired],cue:'',notice:''});
const win=(s,l)=>({...s,won:true,notice:l.explain,cue:'complete'});
const bad=(s,m)=>({...s,wrong:s.wrong+1,notice:m,cue:'blocked'});
const select=(s,m='')=>({...s,notice:m,cue:'select'});
export function apply(l,state,action){
 const s=clone(state),{kind:k,index:i}=action;const valid=n=>Number.isInteger(n)&&n>=0&&n<l.options.length;
 if(s.won)return null;
 if(k==='ready'&&s.stage==='study'){s.stage='play';return select(s,'Now answer from memory.')}
 if(s.stage==='study')return null;
 if(k==='clear'&&['multi','sequence','reverse','compose','sum'].includes(l.kind)){s.pick=[];return select(s)}
 if(k==='undo'&&['sequence','reverse','compose'].includes(l.kind)){if(!s.pick.length)return null;s.pick.pop();return select(s)}
 if(l.kind==='proof'){
  if(k==='spot'&&s.stage==='spot'&&Number.isInteger(i)&&i>=0&&i<l.words.length){if(i!==l.typo)return bad(s,'That word is correctly spelled. Try another.');s.stage='correct';return {...s,notice:'Good catch! Choose the correct spelling.',cue:'match'}}
  if(k==='pick'&&s.stage==='correct'&&valid(i))return i===l.answer?win(s,l):bad(s,'That spelling is not quite right. Try again.');
  return null
 }
 if(l.kind==='pairs'){
  const n=l.left.length;
  if(!Number.isInteger(i)||i<0||i>=n)return null;
  if(k==='left'&&!s.paired.includes(i)){s.left=s.left===i?null:i;return select(s,'Choose its opposite.')}
  if(k==='right'&&s.left!==null&&!s.paired.some(j=>l.answer[j]===i)){
    const left=s.left;s.left=null;if(l.answer[left]!==i)return bad(s,'Those words are not opposites. Try another pair.');
    s.paired.push(left);return s.paired.length===n?win(s,l):{...s,notice:'Matched!',cue:'match'}
  }return null
 }
 if((l.kind==='choice'||l.kind==='gallery')&&k==='pick'&&valid(i))return i===l.answer?win(s,l):bad(s,'Not quite. Try another answer.');
 if(k==='pick'&&valid(i)){
  if(['multi','sum'].includes(l.kind)){s.pick=s.pick.includes(i)?s.pick.filter(n=>n!==i):[...s.pick,i];return select(s)}
  if(['sequence','compose','reverse'].includes(l.kind)){
   if(l.kind==='sequence'&&s.pick.includes(i)){s.pick=s.pick.filter(n=>n!==i);return select(s)}
   if(s.pick.length>=Math.max(l.answer.length,12))return bad(s,'Builder is full. Undo or clear a tile.');
   s.pick.push(i);return select(s)
  }
 }
 if(k==='check'){
   let ok=false;
   if(l.kind==='multi')ok=unordered(s.pick,l.answer);
   else if(l.kind==='sum')ok=s.pick.length===l.count&&s.pick.reduce((n,j)=>n+l.values[j],0)===l.target;
   else if(['sequence','compose','reverse'].includes(l.kind))ok=matches(s.pick,l.answer);
   else return null;
   return ok?win(s,l):bad(s,l.kind==='sum'?'Check your total and coin count.':l.kind==='multi'?'Check the selected group.':'Check the token order. You can undo or clear.');
 }
 return null
}
export function answerActions(l){
 if(l.kind==='pairs')return l.answer.flatMap((a,i)=>[{kind:'left',index:i},{kind:'right',index:a}]);
 if(l.kind==='proof')return [{kind:'spot',index:l.typo},{kind:'pick',index:l.answer}];
 if(l.kind==='choice')return [{kind:'pick',index:l.answer}];
 if(l.kind==='gallery')return [{kind:'ready'},{kind:'pick',index:l.answer}];
 if(l.kind==='sum'){
  for(let mask=0;mask<2**l.values.length;mask++){
   const picked=l.values.flatMap((_,i)=>mask&(1<<i)?[i]:[]);
   if(picked.length===l.count&&picked.reduce((a,i)=>a+l.values[i],0)===l.target)return [...picked.map(index=>({kind:'pick',index})),{kind:'check'}];
  }return []
 }
 return [...(l.kind==='reverse'?[{kind:'ready'}]:[]),...l.answer.map(index=>({kind:'pick',index})),{kind:'check'}];
}
export function validate(l,s){
 if(!s||s.kind!==l.kind||typeof s.won!=='boolean'||!Array.isArray(s.pick)||!Array.isArray(s.paired)||!Number.isInteger(s.wrong)||s.wrong<0||typeof s.notice!=='string'||!['study','play','spot','correct'].includes(s.stage))return false;
 if(s.pick.some(i=>!Number.isInteger(i)||i<0||i>=(l.options?.length??0))||s.paired.some(i=>!Number.isInteger(i)||i<0||i>=(l.left?.length??0)))return false;
 if(s.left!==null&&(!Number.isInteger(s.left)||s.left<0||s.left>=(l.left?.length??0)))return false;
 return true
}
export function restore(id,raw){
 const g=byId[id],fallback={level:0,state:createState(g.levels[0]),done:[]};
 try{const data=JSON.parse(raw);if(!Number.isInteger(data.level)||!g.levels[data.level]||!validate(g.levels[data.level],data.state)||!Array.isArray(data.done))return fallback;
 return {level:data.level,state:data.state,done:[...new Set(data.done.filter(i=>Number.isInteger(i)&&!!g.levels[i]))]};}catch{return fallback}
}
