import {shapeType} from './content.mjs';
export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const ceilGuarantee=r=>r.counts.reduce((n,x)=>n+Math.min(x,r.goal-1),0)+1;
export const weighted=r=>r.digits.reduce((n,d,i)=>n+d*r.weights[i],0);
export const baseValue=(r,digits)=>digits.reduce((n,v,i)=>n+v*r.base**(r.places-1-i),0);
export const addDate=(start,days)=>{const x=new Date(start+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+days);return x.toISOString().slice(0,10)};
export const monthShift=(year,month,delta)=>{const x=new Date(Date.UTC(year,month+delta,1));return [x.getUTCFullYear(),x.getUTCMonth()]};
export const dateKey=(year,month,day)=>new Date(Date.UTC(year,month,day)).toISOString().slice(0,10);
export const tableTotals=a=>({row:[a[0]+a[1],a[2]+a[3]],col:[a[0]+a[2],a[1]+a[3]]});
const names=['Pebblin','Crownkin','Mosslet','Dotfin','Skybud','Skydot','Wingtail','Cresttail'];
export function keyQuestion(route){if(!route.length)return 'Does it have wings?';if(route.length===1)return 'Does it have a tail?';if(route.length===2)return route[0]===route[1]?'Does it have a crest?':'Does it have spots?';return 'Identified: '+names[route[0]*4+route[1]*2+route[2]]}
const member=(type,letter)=>(type>>('ABC'.indexOf(letter)))&1;
export function statementHolds(types,[q,a,b]){
 if(q==='all')return types.every(t=>!member(t,a)||member(t,b));
 if(q==='no')return types.every(t=>!member(t,a)||!member(t,b));
 return types.some(t=>member(t,a)&&member(t,b));
}
export function entail(r){
 // Three representatives suffice for the at most three existential constraints
 // occurring in these two-premise, one-query exercises; membership can repeat.
 let yes=0,no=0;for(let a=0;a<8;a++)for(let b=0;b<8;b++)for(let c=0;c<8;c++){
  const types=[a,b,c];if(r.premises.every(p=>statementHolds(types,p))){if(statementHolds(types,r.query))yes++;else no++}
 }
 if(!yes&&!no)throw Error('Contradictory premises');
 return yes&&no?2:yes?0:1;
}
export function init(r,k){
 const s={pick:-1,slots:[],active:-1,split:-1,suffix:'',dots:[],digit:0,year:0,month:0,date:'',path:[],number:0,values:[],field:0};
 if(['articles','figure'].includes(k))s.slots=r.options.map(()=>-1);
 if(k==='stress')s.slots=[-1,-1];
 if(k==='syntax')s.slots=[-1,-1,-1];
 if(k==='pronouns')s.slots=r.references.map(()=>-1);
 if(k==='braille')s.dots=[...r.word].map(()=>[]);
 if(k==='date'){const d=new Date(r.start+'T00:00:00Z');s.year=d.getUTCFullYear();s.month=d.getUTCMonth()}
 if(k==='base')s.values=Array(r.places).fill(0);
 if(k==='table'){s.values=r.answer.map((x,i)=>i===r.fixed?x:0);s.field=r.fixed===0?1:0}
 return s;
}
export function move(r,k,s,a){
 const n=structuredClone(s),i=a.i,valid=(i,x)=>Number.isInteger(i)&&i>=0&&i<x.length;
 if(a.type==='clear')return init(r,k);
 if(['shapes','family','syl','checksum'].includes(k)&&a.type==='pick'){const max=k==='checksum'?10:k==='syl'?3:r.options.length;if(Number.isInteger(i)&&i>=0&&i<max){n.pick=i;return n}}
 if(k==='pig'){if(a.type==='split'&&Number.isInteger(i)&&i>=0&&i<r.word.length){n.split=i;return n}if(a.type==='suffix'&&['ay','way'].includes(a.value)){n.suffix=a.value;return n}}
 if(['stress','pronouns'].includes(k)&&a.type==='slot'&&valid(a.g,n.slots)&&i>=0&&i<(k==='stress'?2:r.options.length)){n.slots[a.g]=i;return n}
 if(k==='syntax'){if(a.type==='role'&&i>=0&&i<3){n.active=i;return n}if(a.type==='token'&&n.active>=0&&valid(i,r.tokens)){let old=n.slots.indexOf(i);if(old>=0)n.slots[old]=-1;n.slots[n.active]=i;return n}}
 if(['articles','figure'].includes(k)){if(a.type==='card'&&valid(i,n.slots)){n.active=i;return n}if(a.type==='bucket'&&n.active>=0&&i>=0&&i<(k==='articles'?2:4)){n.slots[n.active]=i;n.active=-1;return n}}
 if(k==='braille'&&a.type==='dot'&&valid(a.g,n.dots)&&i>=1&&i<=6){let at=n.dots[a.g].indexOf(i);if(at>=0)n.dots[a.g].splice(at,1);else n.dots[a.g].push(i);n.dots[a.g].sort((a,b)=>a-b);return n}
 if(k==='date'){if(a.type==='month'){[n.year,n.month]=monthShift(n.year,n.month,a.delta);return n}if(a.type==='day'&&i>=1&&i<=new Date(Date.UTC(n.year,n.month+1,0)).getUTCDate()){n.date=dateKey(n.year,n.month,i);return n}}
 if(k==='keys'){if(a.type==='branch'&&n.path.length<3&&(i===0||i===1)){n.path.push(i);return n}if(a.type==='undo'){n.path.pop();return n}}
 if(k==='holes'&&a.type==='step'){n.number=clamp(n.number+a.delta,0,r.counts.reduce((a,b)=>a+b,0));return n}
 if(k==='base'){if(a.type==='field'&&valid(i,n.values)){n.field=i;return n}if(a.type==='digit'&&i>=0&&i<r.base){n.values[n.field]=i;return n}}
 if(k==='table'){if(a.type==='field'&&valid(i,n.values)&&i!==r.fixed){n.field=i;return n}if(a.type==='step'){n.values[n.field]=clamp(n.values[n.field]+a.delta,0,Math.max(...tableTotals(r.answer).row,...tableTotals(r.answer).col));return n}}
 return s;
}
export function judge(r,k,s){
 let valid=false,why='Not quite. Check the clues and try again.';
 switch(k){
 case'shapes':valid=s.pick>=0&&same([...r.options[s.pick]].map(shapeType),r.profile);why='Match every letter’s shape and position.';break;
 case'pig':valid=s.split===r.split&&s.suffix===r.suffix;why='Move only the first consonant cluster, or none before a vowel.';break;
 case'stress':case'syntax':case'articles':case'pronouns':case'figure':valid=same(s.slots,r.answer);why='Check the choices in context.';break;
 case'braille':valid=s.dots.every((d,i)=>same(d,r.answer[i]));why='Review the dot pattern for each letter.';break;
 case'date':valid=s.date===addDate(r.start,r.offset);why='Count only the stated number of days from the start.';break;
 case'keys':valid=same(s.path,r.answer);why='Follow the three branches that match the creature traits.';break;
 case'family':valid=s.pick===r.answer;why='Trace the parent-child and sibling relationships.';break;
 case'holes':valid=s.number===ceilGuarantee(r);why='What is the worst-case number before a match is forced?';break;
 case'base':valid=baseValue(r,s.values)===r.target;why='Multiply each digit by its place value and add.';break;
 case'checksum':valid=s.pick>=0&&(weighted(r)+s.pick)%10===0;why='The weighted total plus your digit must end in zero.';break;
 case'table':{const a=tableTotals(r.answer),b=tableTotals(s.values);valid=same(a.row,b.row)&&same(a.col,b.col)&&s.values[r.fixed]===r.answer[r.fixed];why='Match every row and column total.';break}
 case'syl':valid=s.pick===entail(r);why='Imagine every arrangement consistent with both premises.';break;
 }
 return valid?{ok:true}:{ok:false,why};
}
export function solution(r,k){let s=init(r,k);switch(k){
 case'shapes':s.pick=r.options.findIndex(x=>same([...x].map(shapeType),r.profile));break;
 case'pig':s.split=r.split;s.suffix=r.suffix;break;
 case'stress':case'syntax':case'articles':case'pronouns':case'figure':s.slots=[...r.answer];break;
 case'braille':s.dots=r.answer.map(a=>[...a]);break;
 case'date':s.date=addDate(r.start,r.offset);{const d=new Date(s.date+'T00:00:00Z');s.year=d.getUTCFullYear();s.month=d.getUTCMonth()}break;
 case'keys':s.path=[...r.answer];break;
 case'family':s.pick=r.answer;break;
 case'holes':s.number=ceilGuarantee(r);break;
 case'base':{let n=r.target;for(let i=r.places-1;i>=0;i--){s.values[i]=n%r.base;n=Math.floor(n/r.base)}break}
 case'checksum':s.pick=(10-weighted(r)%10)%10;break;
 case'table':s.values=[...r.answer];break;
 case'syl':s.pick=entail(r);break;
 }return s}
