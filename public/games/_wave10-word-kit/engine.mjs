export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const rotate=p=>p.map(i=>(i%3)*3+2-Math.floor(i/3)).sort((a,b)=>a-b);
export function ruleAnswer(c){const [a,x]=c.left,[b,y]=c.right;return Number(c.rule==='larger'?b>a:c.rule==='smaller'?b<a:c.rule==='more sides'?y>x:y<x)}
export const direction={arriba:[0,-1],abajo:[0,1],izquierda:[-1,0],derecha:[1,0]};
export function movePoint(p,dir){const [dx,dy]=direction[dir],x=p%5+dx,y=Math.floor(p/5)+dy;return x<0||x>=5||y<0||y>=5?-1:y*5+x}
export const median=a=>a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;
export function fiveNumber(values){const mid=Math.floor(values.length/2);return [values[0],median(values.slice(0,mid)),values[mid],median(values.slice(mid+1)),values.at(-1)]}
export function readyPaths(expr,path=''){if(typeof expr==='number')return [];if(typeof expr[1]==='number'&&typeof expr[2]==='number')return [path||'root'];return [...readyPaths(expr[1],path+'L'),...readyPaths(expr[2],path+'R')]}
export function evaluate([op,a,b]){if(op==='+')return a+b;if(op==='−')return a-b;if(op==='×')return a*b;if(op==='÷')return a/b;throw Error('Unknown operator '+op)}
export function evalTree(e){return typeof e==='number'?e:evaluate([e[0],evalTree(e[1]),evalTree(e[2])])}
export function reduceAt(expr,path){if(path==='root'||path===''){if(typeof expr!=='number'&&typeof expr[1]==='number'&&typeof expr[2]==='number')return evaluate(expr);return expr}const copy=structuredClone(expr);const i=path[0]==='L'?1:2;copy[i]=reduceAt(copy[i],path.slice(1));return copy}
export function windowValid(r,i){return Number.isInteger(i)&&i>=0&&i+r.duration<=16&&r.cal.every(a=>Array.from({length:r.duration},(_,j)=>i+j).every(k=>a.some(([lo,hi])=>k>=lo&&k<hi)))}
export function init(r,k){
 const s={phase:0,pick:[],pos:0,slots:[],point:r.start??0,row:-1,value:-99,fields:[],field:0,expr:null,vector:[0,0,0],active:-1};
 if(['claims','notation','interval'].includes(k))s.slots=[-1,-1];
 if(k==='haiku'){s.slots=[-1,-1,-1];s.active=0}
 if(k==='rhyme')s.slots=[-1,-1,-1,-1];
 if(k==='pie')s.fields=['','',''];
 if(k==='box')s.fields=['','','','',''];
 if(k==='operations')s.expr=structuredClone(r.expr);
 if(k==='dimensions')s.vector=[1,1,1];
 if(k==='stem')s.slots=r.values.map(()=>-1);
 if(k==='forms')s.slots=r.fields.map(()=>-1);
 return s;
}
export function move(r,k,s,a){
 const n=structuredClone(s),i=a.i,valid=(i,x)=>Number.isInteger(i)&&i>=0&&i<x.length;
 if(a.type==='clear')return init(r,k);
 if(k==='rotation'){
  if(a.type==='hide'){n.phase=1;return n}if(a.type==='peek'){n.phase=0;n.pick=[];return n}
  if(a.type==='cell'&&n.phase===1&&i>=0&&i<9){const at=n.pick.indexOf(i);if(at<0)n.pick.push(i);else n.pick.splice(at,1);n.pick.sort((a,b)=>a-b);return n}
 }
 if(k==='rules'&&a.type==='side'&&n.pos<r.cards.length&&i===ruleAnswer(r.cards[n.pos])){n.pos++;return n}
 if(k==='haiku'&&a.type==='verse'&&i>=0&&i<3){n.active=i;return n}
 if(['claims','notation','interval','haiku','rhyme'].includes(k)&&a.type==='slot'&&valid(a.g,n.slots)){
  const pool=k==='notation'?(a.g===0?r.coeffs:Array(13)):k==='rhyme'?Array(2):r.groups[a.g];
  if(valid(i,pool)){n.slots[a.g]=i;if(k==='haiku')n.active=Math.min(2,a.g+1);return n}
 }
 if(k==='continuity'){
  if(a.type==='undo'){n.row=-1;n.value=-99;return n}
  if(a.type==='row'&&valid(i,r.lines)){n.row=i;return n}
  if(a.type==='replacement'&&valid(i,r.replacements)){n.value=i;return n}
 }
 if(k==='spanish'&&a.type==='dir'&&n.pos<r.commands.length&&a.value===r.commands[n.pos]){
  const p=movePoint(n.point,a.value);if(p>=0){n.point=p;n.pos++;return n}
 }
 if(['pie','box'].includes(k)){
  if(a.type==='field'&&valid(i,n.fields)){n.field=i;return n}
  if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){n.fields[n.field]=(n.fields[n.field]+i).slice(0,4);return n}
  if(a.type==='back'){n.fields[n.field]=n.fields[n.field].slice(0,-1);return n}
 }
 if(k==='operations'&&a.type==='op'&&readyPaths(n.expr).includes(a.value)){n.expr=reduceAt(n.expr,a.value);return n}
 if(k==='dimensions'&&a.type==='step'&&valid(i,n.vector)){n.vector[i]=clamp(n.vector[i]+a.delta,-3,3);return n}
 if(k==='window'&&a.type==='start'&&i>=0&&i<16){n.value=i;return n}
 if(k==='stem'){
  if(a.type==='card'&&valid(i,r.values)){n.active=i;return n}
  if(a.type==='stem'&&r.stems.includes(i)&&n.active>=0){n.slots[n.active]=i;n.active=-1;return n}
 }
 if(k==='forms'){
  if(a.type==='field'&&valid(i,n.slots)){n.active=i;return n}
  if(a.type==='card'&&n.active>=0&&valid(i,r.cards)){const old=n.slots.indexOf(i);if(old>=0)n.slots[old]=-1;n.slots[n.active]=i;n.active=-1;return n}
 }
 return s;
}
const numEq=(a,b)=>a!==''&&Number(a)===b;
export function judge(r,k,s){let valid=false,why='Check the clues and try again.';
 switch(k){
 case'rotation':valid=s.phase===1&&same(s.pick,rotate(r.pattern));why='Hide the pattern and turn it clockwise in your mind.';break;
 case'rules':valid=s.pos===r.cards.length;why='Apply each changing rule.';break;
 case'claims':valid=same(s.slots,r.answer);why='Consider whether this is a record, forecast or preference.';break;
 case'continuity':valid=s.row===r.bad&&s.value===r.answer;why='Find the conflicting sentence and repair its detail.';break;
 case'spanish':valid=s.pos===r.commands.length;why='Follow every Spanish direction in order.';break;
 case'haiku':valid=s.slots.every((x,i)=>x>=0&&r.groups[i][x].count===[5,7,5][i]);why='Count each line’s syllables: five, seven, five.';break;
 case'rhyme':valid=same(s.slots,r.answer);why='Equal end rhymes need the same letter.';break;
 case'pie':valid=s.fields.every((v,i)=>numEq(v,r.answer[i]));why='Multiply each fraction by the total.';break;
 case'box':valid=s.fields.every((v,i)=>numEq(v,fiveNumber(r.values)[i]));why='Check the ends, center and two half-medians.';break;
 case'operations':valid=typeof s.expr==='number'&&s.expr===evalTree(r.expr);why='Reduce all inner operations until one number remains.';break;
 case'notation':valid=s.slots[0]===r.answer&&s.slots[1]-6===r.exp;why='The coefficient must be at least one and less than ten.';break;
 case'dimensions':valid=same(s.vector,r.answer);why='Add or subtract matching exponents.';break;
 case'interval':valid=s.slots.every((x,i)=>x>=0&&r.groups[i][x]===r.answer[i]);why='Consider the extreme values that give each bound.';break;
 case'window':valid=windowValid(r,s.value);why='All three schedules must be free for the entire meeting.';break;
 case'stem':valid=s.slots.every((x,i)=>x===Math.floor(r.values[i]/10));why='Every number belongs in its own tens stem.';break;
 case'forms':valid=same(s.slots,r.answer);why='Check each filled field against the fictional note.';break;
 }
 return valid?{ok:true}:{ok:false,why};
}
export function solution(r,k){const s=init(r,k);switch(k){
 case'rotation':s.phase=1;s.pick=rotate(r.pattern);break;
 case'rules':s.pos=r.cards.length;break;
 case'claims':case'rhyme':case'forms':s.slots=[...r.answer];break;
 case'continuity':s.row=r.bad;s.value=r.answer;break;
 case'spanish':s.pos=r.commands.length;for(let d of r.commands)s.point=movePoint(s.point,d);break;
 case'haiku':s.slots=r.groups.map((a,i)=>a.findIndex(x=>x.count===[5,7,5][i]));break;
 case'pie':s.fields=r.answer.map(String);break;
 case'box':s.fields=fiveNumber(r.values).map(String);break;
 case'operations':s.expr=evalTree(r.expr);break;
 case'notation':s.slots=[r.answer,r.exp+6];break;
 case'dimensions':s.vector=[...r.answer];break;
 case'interval':s.slots=r.groups.map((a,i)=>a.indexOf(r.answer[i]));break;
 case'window':s.value=Array.from({length:16},(_,i)=>i).find(i=>windowValid(r,i));break;
 case'stem':s.slots=r.values.map(v=>Math.floor(v/10));break;
 }return s}
