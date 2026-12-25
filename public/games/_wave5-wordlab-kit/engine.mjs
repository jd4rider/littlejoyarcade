export const ALPHABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const wordWeight=s=>[...s.toUpperCase()].reduce((a,c)=>a+Math.max(0,ALPHABET.indexOf(c)+1),0);
export const covered=xs=>new Set(xs.join('').toUpperCase().replace(/[^A-Z]/g,''));
export const grows=(a,b)=>{if(b.length!==a.length+1)return false;let cs=b.split('');for(const l of a){let i=cs.indexOf(l);if(i<0)return false;cs.splice(i,1)}return true};
export const palindrome=s=>s===s.split('').reverse().join('');
export const initial=(r,kind)=>({selection:[],slots:r.groups?.map(()=>-1)||[],word:'',prefix:Math.min(1,r.first?.length||0),suffix:Math.max(0,(r.second?.length||1)-1)});
export const chosen=(r,s)=>s.selection.map(i=>r.options[i]);
export function move(r,kind,s,a){
 let n=structuredClone(s);
 if(a.type==='clear')return initial(r,kind);
 if(a.type==='pick'&&r.options&&Number.isInteger(a.i)&&a.i>=0&&a.i<r.options.length){
  if(['chain','intensity','pangram','weights'].includes(kind)){
   const ix=n.selection.indexOf(a.i);
   if(ix>=0)n.selection.splice(ix,1);
   else if(kind==='weights'&&n.selection.length>=r.count||kind==='pangram'&&n.selection.length>=r.budget)return s;
   else n.selection.push(a.i);
  }else n.selection=[a.i];
 }else if(a.type==='slot'&&r.groups?.[a.g]?.[a.i]!==undefined)n.slots[a.g]=n.slots[a.g]===a.i?-1:a.i;
 else if(a.type==='letter'&&kind==='spell'&&/^[A-Z]$/.test(a.key)&&n.word.length<12)n.word+=a.key;
 else if(a.type==='back'&&kind==='spell')n.word=n.word.slice(0,-1);
 else if(a.type==='prefix'&&kind==='blend')n.prefix=Math.min(r.first.length,Math.max(1,a.value));
 else if(a.type==='suffix'&&kind==='blend')n.suffix=Math.min(r.second.length-1,Math.max(0,a.value));
 else return s;
 return n;
}
export function judge(r,kind,s){
 const pick=chosen(r,s);
 if(r.groups){
  if(s.slots.some(i=>i<0))return {ok:false,why:'Fill every space first.'};
  if(kind==='growth'){
    const words=s.slots.map((x,i)=>r.groups[i][x]);let prev=r.base;
    for(const w of words){if(!grows(prev,w))return {ok:false,why:prev+' must grow by one letter.'};prev=w}
    return prev===r.target?{ok:true}:{ok:false,why:'Reach the final word '+r.target+'.'};
  }
  if(kind==='lipogram'){
    const words=s.slots.map((x,i)=>r.groups[i][x]);if(words.some(w=>w.toUpperCase().includes(r.ban)))return {ok:false,why:'Avoid the forbidden letter '+r.ban+'.'};return {ok:true};
  }
  return s.slots.every((x,i)=>x===r.answer[i])?{ok:true}:{ok:false,why:'Check the choices in context.'};
 }
 if(kind==='spell')return s.word===r.answer?{ok:true}:{ok:false,why:'Not quite. Try another spelling.'};
 if(kind==='blend')return r.first.slice(0,s.prefix)+r.second.slice(s.suffix)===r.answer?{ok:true}:{ok:false,why:'Move the seam to make the familiar blend.'};
 if(kind==='pangram')return covered(pick).size===26&&pick.length<=r.budget?{ok:true}:{ok:false,why:'Some alphabet letters are still missing.'};
 if(kind==='weights')return pick.length===r.count&&pick.reduce((a,w)=>a+wordWeight(w),0)===r.target?{ok:true}:{ok:false,why:'Match both the number of words and total weight.'};
 if(kind==='chain'||kind==='intensity')return s.selection.length===r.answer.length&&s.selection.every((x,i)=>x===r.answer[i])?{ok:true}:{ok:false,why:kind==='chain'?'Check the last two letters at each join.':'Try a different order from mild to extreme.'};
 return s.selection[0]===r.answer?{ok:true}:{ok:false,why:'Try another possibility.'};
}
export function solution(r,kind){
 const s=initial(r,kind);
 if(r.groups)s.slots=[...r.answer];
 else if(kind==='spell')s.word=r.answer;
 else if(kind==='blend'){for(let a=1;a<=r.first.length;a++)for(let b=0;b<r.second.length;b++)if(r.first.slice(0,a)+r.second.slice(b)===r.answer){s.prefix=a;s.suffix=b;return s}}
 else if(kind==='pangram'||kind==='weights'){
  for(let mask=1;mask<1<<r.options.length;mask++){s.selection=r.options.map((_,i)=>i).filter(i=>mask>>i&1);if(judge(r,kind,s).ok)return s}
 }else if(Array.isArray(r.answer))s.selection=[...r.answer];
 else s.selection=[r.answer];
 return s;
}
