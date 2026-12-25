export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const spell=(word,suffix,op)=>({keep:word,double:word+word.at(-1),'drop-e':word.slice(0,-1),'ie-y':word.slice(0,-2)+'y','y-i':word.slice(0,-1)+'i'}[op]??'')+suffix;
export const railPath=i=>[0,1,2,1][i%4];
export function railDecode(cipher,lengths){
 if(lengths.some(x=>!Number.isInteger(x)||x<0)||lengths.reduce((a,b)=>a+b,0)!==cipher.length)return '';
 const chunks=[],at=[0,0,0];let j=0;for(let n of lengths){chunks.push(cipher.slice(j,j+n));j+=n}
 let txt='';for(let i=0;i<cipher.length;i++){let k=railPath(i);txt+=chunks[k][at[k]++]??'·'}return txt;
}
export const timeConvert=r=>{const raw=r.h*60+r.m+r.to-r.from,day=Math.floor(raw/1440),minute=(raw%1440+1440)%1440;return [day,Math.floor(minute/60),minute%60]};
export const graphSpeed=r=>(r.points[r.interval+1][1]-r.points[r.interval][1])/(r.points[r.interval+1][0]-r.points[r.interval][0]);
export const signedValues=r=>r.steps.reduce((a,v)=>{a.push(a.at(-1)+v);return a},[r.start]).slice(1);
export function init(r,k){
 const s={pick:[],slots:[],operation:'',values:[],field:0,strings:[],rail:[0,0],number:'',value:-1,zone:[9,-1,-1],path:[],current:r.start??0};
 if(['degrees','question'].includes(k))s.slots=[-1,-1];
 if(k==='passive')s.slots=[-1,-1,-1];
 if(k==='spanish')s.values=r.answer.map(()=>0);
 if(k==='mult'||k==='fraction')s.strings=r.answer.map(()=> '');
 return s;
}
export function move(r,k,s,a){
 const n=structuredClone(s),i=a.i,valid=(i,x)=>Number.isInteger(i)&&i>=0&&i<x.length;
 if(a.type==='clear')return init(r,k);
 if(['silent','capital'].includes(k)&&a.type==='pick'){
  const pool=k==='silent'?[...r.word]:r.tokens;
  if(valid(i,pool)&&!(k==='silent'&&'aeiou'.includes(pool[i]))){const old=n.pick.indexOf(i);if(old<0)n.pick.push(i);else n.pick.splice(old,1);n.pick.sort((a,b)=>a-b);return n}
 }
 if(['degrees','passive','question'].includes(k)&&a.type==='slot'&&valid(a.g,n.slots)&&valid(i,r.groups[a.g])){n.slots[a.g]=n.slots[a.g]===i?-1:i;return n}
 if(k==='suffix'&&a.type==='operation'&&['keep','double','drop-e','ie-y','y-i'].includes(a.value)){n.operation=a.value;return n}
 if(k==='rail'&&a.type==='step'&&valid(i,n.rail)){const other=n.rail[1-i];n.rail[i]=clamp(n.rail[i]+a.delta,0,r.n-other);return n}
 if(k==='spanish'&&a.type==='step'&&valid(i,n.values)){n.values[i]=clamp(n.values[i]+a.delta,0,20);return n}
 if(['graph','percent','map'].includes(k)){
  if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){n.number=(n.number+i).slice(0,5);return n}
  if(a.type==='back'){n.number=n.number.slice(0,-1);return n}
 }
 if(k==='power'&&a.type==='value'&&i>=1&&i<=8){n.value=i;return n}
 if(k==='zone'&&a.type==='zone'&&valid(a.g,n.zone)&&([[-1,0,1],Array.from({length:24},(_,j)=>j),[0,15,30,45]][a.g]).includes(i)){n.zone[a.g]=i;return n}
 if(['mult','fraction'].includes(k)){
  if(a.type==='field'&&valid(i,n.strings)){n.field=i;return n}
  if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){n.strings[n.field]=(n.strings[n.field]+i).slice(0,6);return n}
  if(a.type==='back'){n.strings[n.field]=n.strings[n.field].slice(0,-1);return n}
 }
 if(k==='integer'){
  if(a.type==='point'&&n.path.length<r.steps.length&&i===n.current+r.steps[n.path.length]){n.path.push(i);n.current=i;return n}
  if(a.type==='undo'&&n.path.length){n.path.pop();n.current=n.path.at(-1)??r.start;return n}
 }
 return s;
}
const strEq=(a,b)=>a!==''&&Number(a)===b;
export function judge(r,k,s){let valid=false,why='Check the clues and try again.';
 switch(k){
 case'silent':valid=same(s.pick,r.answer);why='Review which consonants are not pronounced.';break;
 case'degrees':case'passive':case'question':valid=same(s.slots,r.answer);why='Check agreement and word forms in context.';break;
 case'suffix':valid=s.operation===r.answer;why='Check the spelling change before attaching the suffix.';break;
 case'capital':valid=same(s.pick,r.answer);why='Capitalize names and the beginning of the sentence.';break;
 case'rail':valid=same([...s.rail,r.n-s.rail[0]-s.rail[1]],r.answer)&&railDecode(r.cipher,r.answer)===r.plain;why='Match the exact lengths of the three zigzag rails.';break;
 case'spanish':valid=same(s.values,r.answer);why='Compare each number word with the selected quantity.';break;
 case'graph':case'percent':case'map':valid=strEq(s.number,r.answer);why=k==='graph'?'Divide change in distance by change in time.':k==='percent'?'Apply the percentage to the original amount.':'Multiply the ruler difference by the map scale.';break;
 case'power':valid=s.value===r.answer;why='Check the repeated factors.';break;
 case'zone':valid=same(s.zone,r.answer);why='Apply both UTC offsets and check the day rollover.';break;
 case'mult':case'fraction':valid=s.strings.length===r.answer.length&&s.strings.every((x,i)=>strEq(x,r.answer[i]));why=k==='mult'?'Check the ones and tens partial products, then add.':'Check the common denominator, both numerators and reduced result.';break;
 case'integer':valid=same(s.path,signedValues(r));why='Follow every signed move on the number line.';break;
 }
 return valid?{ok:true}:{ok:false,why};
}
export function solution(r,k){const s=init(r,k);switch(k){
 case'silent':case'capital':s.pick=[...r.answer];break;
 case'degrees':case'passive':case'question':s.slots=[...r.answer];break;
 case'suffix':s.operation=r.answer;break;
 case'rail':s.rail=r.answer.slice(0,2);break;
 case'spanish':s.values=[...r.answer];break;
 case'graph':case'percent':case'map':s.number=String(r.answer);break;
 case'power':s.value=r.answer;break;
 case'zone':s.zone=[...r.answer];break;
 case'mult':case'fraction':s.strings=r.answer.map(String);break;
 case'integer':s.path=signedValues(r);s.current=s.path.at(-1);break;
 }return s}
