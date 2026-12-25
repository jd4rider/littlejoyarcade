export const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export const busValid=(r,i,j)=>{const a=r.a[i],b=r.b[j];return !!a&&!!b&&a[0]>=r.earliest&&b[0]>=a[1]+r.transfer&&b[1]<=r.deadline};
export const unitCosts=r=>r.options.map(([q,t])=>t/q);
export const fairPair=(r,a,b)=>a!==b&&!!r.trials[a]&&!!r.trials[b]&&r.trials[a].every((v,i)=>i===r.factor?v!==r.trials[b][i]:v===r.trials[b][i]);
export const cueAction=(r,pos)=>r.plans.find(([cue])=>cue===r.deck[pos])?.[1]??3;
export const phaseIndex=([a,b])=>['solid:liquid','liquid:solid','liquid:gas','gas:liquid','solid:gas','gas:solid'].indexOf(a+':'+b);
export function init(r,k){
 const s={pick:[],slots:[],text:'',mistakes:0,row:-1,number:'',values:[],field:0,phase:0,pos:0,value:-1};
 if(['context','idiom','transit','phase'].includes(k))s.slots=[-1,-1];
 if(k==='atom')s.values=['','',''];
 return s;
}
export function move(r,k,s,a){
 const n=structuredClone(s),i=a.i,valid=(i,x)=>Number.isInteger(i)&&i>=0&&i<x.length;
 if(a.type==='clear')return init(r,k);
 if(['evidence','boundary','control','food','rocks'].includes(k)&&a.type==='pick'){
  const pool=k==='evidence'?r.lines:k==='boundary'?Array(r.text.length-1):k==='control'?r.trials:k==='food'?r.options:[...r.layers,'X'];
  if(!valid(i,pool))return s;const ix=n.pick.indexOf(i);
  if(ix>=0)n.pick.splice(ix,1);else if(['evidence','control'].includes(k)&&n.pick.length>=2)return s;else n.pick.push(i);
  if(['evidence','boundary','control'].includes(k))n.pick.sort((a,b)=>a-b);return n;
 }
 if(['context','idiom','transit','phase'].includes(k)&&a.type==='slot'&&valid(a.g,n.slots)){
  const pool=k==='transit'?(a.g===0?r.a:r.b):k==='phase'?Array(6):r.groups[a.g];if(valid(i,pool)){n.slots[a.g]=i;return n}
 }
 if(k==='typing'){
  if(a.type==='letter'&&typeof a.value==='string'&&/^[A-Z ]$/.test(a.value)&&n.text.length<r.text.length){if(a.value===r.text[n.text.length])n.text+=a.value;else n.mistakes++;return n}
  if(a.type==='back'){n.text=n.text.slice(0,-1);return n}
 }
 if(k==='prices'){
  if(a.type==='package'&&valid(i,r.options)){n.row=i;return n}
  if(a.type==='price'&&unitCosts(r).includes(i)){n.value=i;return n}
 }
 if(k==='audit'&&a.type==='row'&&valid(i,r.rows)){n.row=i;return n}
 if(['audit','liquid'].includes(k)){
  if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){n.number=(n.number+i).slice(0,4);return n}
  if(a.type==='back'){n.number=n.number.slice(0,-1);return n}
 }
 if(k==='moon'&&i>=0&&i<8&&a.type==='moon'){n.value=i;return n}
 if(k==='atom'){
  if(a.type==='field'&&valid(i,n.values)){n.field=i;return n}
  if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){n.values[n.field]=(n.values[n.field]+i).slice(0,3);return n}
  if(a.type==='back'){n.values[n.field]=n.values[n.field].slice(0,-1);return n}
 }
 if(k==='errands'){
  if(a.type==='hide'){n.phase=1;return n}
  if(a.type==='peek'){n.phase=0;n.pos=0;return n}
  if(a.type==='action'&&n.phase===1&&n.pos<r.deck.length&&i===cueAction(r,n.pos)){n.pos++;return n}
 }
 return s;
}
const numberEq=(a,b)=>a!==''&&Number(a)===b;
export function judge(r,k,s){
 let valid=false,why='Check the clues and revise.';
 switch(k){
 case'evidence':case'boundary':valid=same(s.pick,r.answer);why=k==='evidence'?'Choose the two direct pieces of evidence.':'Read the reconstructed words and place the spaces.';break;
 case'context':case'idiom':valid=same(s.slots,r.answer);why='Use the whole passage, not just one word.';break;
 case'typing':valid=s.text===r.text;why='Finish copying the dispatch, including spaces.';break;
 case'transit':valid=busValid(r,s.slots[0],s.slots[1]);why='Check departure, connection time and latest arrival.';break;
 case'prices':{let costs=unitCosts(r);valid=s.row>=0&&costs[s.row]===Math.min(...costs)&&s.value===costs[s.row];why='Divide cost by number of items, then compare.';break}
 case'audit':valid=s.row===r.answer&&numberEq(s.number,r.rows[r.answer][0]*r.rows[r.answer][1]);why='Check which row has the wrong multiplication.';break;
 case'liquid':valid=numberEq(s.number,r.answer);why='Read the bottom point between the marked ticks.';break;
 case'control':valid=s.pick.length===2&&fairPair(r,s.pick[0],s.pick[1]);why='Only the test factor may differ between trials.';break;
 case'food':valid=same(s.pick,r.answer);why='Start at the producer and follow food-energy transfer.';break;
 case'rocks':valid=same(s.pick.map(i=>[...r.layers,'X'][i]),r.answer);why='Use lower-to-upper order and when X cut the layers.';break;
 case'moon':valid=s.value===r.answer;why='Start at new moon on the right and move counterclockwise.';break;
 case'atom':valid=s.values.every((v,i)=>numberEq(v,r.answer[i]));why='Protons = Z, neutrons = A − Z, electrons = Z.';break;
 case'errands':valid=s.phase===1&&s.pos===r.deck.length;why='Respond to every cue in the hidden plan.';break;
 case'phase':valid=same(s.slots,r.pairs.map(phaseIndex));why='Read the starting and ending states on both arrows.';break;
 }
 return valid?{ok:true}:{ok:false,why};
}
export function solution(r,k){const s=init(r,k);switch(k){
 case'evidence':case'boundary':case'food':s.pick=[...r.answer];break;
 case'context':case'idiom':s.slots=[...r.answer];break;
 case'typing':s.text=r.text;break;
 case'transit':for(let i=0;i<r.a.length;i++)for(let j=0;j<r.b.length;j++)if(busValid(r,i,j)){s.slots=[i,j];return s}break;
 case'prices':{const costs=unitCosts(r);s.row=costs.indexOf(Math.min(...costs));s.value=costs[s.row];break}
 case'audit':s.row=r.answer;s.number=String(r.rows[r.answer][0]*r.rows[r.answer][1]);break;
 case'liquid':s.number=String(r.answer);break;
 case'control':s.pick=[...r.answer];break;
 case'rocks':s.pick=r.answer.map(x=>[...r.layers,'X'].indexOf(x));break;
 case'moon':s.value=r.answer;break;
 case'atom':s.values=r.answer.map(String);break;
 case'errands':s.phase=1;s.pos=r.deck.length;break;
 case'phase':s.slots=r.pairs.map(phaseIndex);break;
 }return s}
