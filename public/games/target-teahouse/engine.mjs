const raw=[
 [[2,3,4],['+','×']],[[6,2,3],['÷','+']],[[7,2,5],['−','×']],[[4,3,2],['×','+']],
 [[8,4,6],['÷','×']],[[5,1,4],['−','+']],[[2,4,3,5],['+','×','−']],[[12,3,2,5],['÷','×','+']],
 [[6,3,4,2],['+','−','×']],[[9,3,4,7],['÷','+','+']],[[8,2,4,3],['−','×','÷']],[[10,5,2,3],['÷','+','×']],
 [[7,4,2,6],['+','×','−']],[[11,3,4,2],['−','÷','+']],[[3,5,2,4],['×','−','+']],[[8,4,2,9],['+','÷','−']]
];
export function op(a,b,o){if(o==='+')return a+b;if(o==='−')return a-b;if(o==='×')return a*b;if(o==='÷'&&b!==0&&a%b===0)return a/b;return null}
export const levels=raw.map(([cards,ops])=>({cards,ops,target:cards.slice(1).reduce((total,v,i)=>op(total,v,ops[i]),cards[0])}));
export const create=(level=0)=>({level,used:[],total:null,operator:null,expression:[],history:[]});
export function pick(s,i){let l=levels[s.level];if(s.used.includes(i)||i<0||i>=l.cards.length||s.total!==null&&!s.operator)return s;let n=l.cards[i],total=s.total===null?n:op(s.total,n,s.operator);if(total===null)return s;return {...s,used:[...s.used,i],total,operator:null,expression:[...s.expression,...(s.operator?[s.operator]:[]),String(n)],history:[...s.history,{used:s.used,total:s.total,expression:s.expression,operator:s.operator}]}}
export function operator(s,o){return s.total!==null&&s.used.length<levels[s.level].cards.length&&['+','−','×','÷'].includes(o)?{...s,operator:o}:s}
export const won=s=>s.used.length===levels[s.level].cards.length&&s.total===levels[s.level].target;
export function undo(s){return s.history.length?{...s,...s.history.at(-1),history:s.history.slice(0,-1)}:s}
