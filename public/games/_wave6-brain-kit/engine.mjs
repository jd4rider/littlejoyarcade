export const durationNames={1:'Eighth',2:'Quarter',3:'Dotted quarter',4:'Half',6:'Dotted half',8:'Whole'};
export const PRIMES=[2,3,5,7,11,13],inputRows=[[0,0],[0,1],[1,0],[1,1]],clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const climb=xs=>xs.slice(1).reduce((n,v,i)=>n+Math.max(0,v-xs[i]),0);
export function addition(r){const digits=Math.max(String(r.a).length,String(r.b).length),a=String(r.a).padStart(digits+1,'0').split('').map(Number),b=String(r.b).padStart(digits+1,'0').split('').map(Number),sum=String(r.a+r.b).padStart(digits+1,'0').split('').map(Number);let carry=0,carries=Array(digits).fill(0);for(let i=digits;i>0;i--){carry=Math.floor((a[i]+b[i]+carry)/10);carries[i-1]=carry}return {a,b,sum,carries,digits}}
export function gate(op,a,b){return Number(!!({and:a&&b,or:a||b,xor:a!==b,nand:!(a&&b),nor:!(a||b),andnot:a&&!b,notor:!a||b,xnor:a===b}[op]))}
export function stats(xs){const sort=xs.slice().sort((a,b)=>a-b);return {mean:xs.reduce((n,x)=>n+x,0)/xs.length,median:sort.length%2?sort[(sort.length-1)/2]:(sort[sort.length/2-1]+sort[sort.length/2])/2}}
export function posIndex([x,y],size){const mid=(size-1)/2;return (mid-y)*size+x+mid}
export function init(r,k){const s={pick:[],slots:[],values:[],phase:0,active:-1,staff:0,carry:[],sum:[],field:'sum',index:0,factors:[]};
 if(k==='memory')s.slots=r.icons.map(()=>-1);if(k==='staff')s.staff=r.start;if(k==='carry'){const a=addition(r);s.carry=a.carries.map(()=>-1);s.sum=a.sum.map(()=>-1);s.index=a.digits}if(k==='divide')s.values=[0,0];if(k==='scale')s.values=[0];if(k==='logic')s.slots=inputRows.map(()=>-1);if(k==='hist')s.slots=r.values.map(()=>-1);if(k==='tense')s.slots=r.groups.map(()=>-1);if(k==='function')s.slots=[-1,-1];if(k==='atoms')s.values=Object.keys(r.atoms).map(()=>0);return s}
export const remaining=(r,s)=>s.factors.reduce((n,v)=>n/v,r.n),totalDuration=(r,s)=>s.pick.reduce((n,i)=>n+r.cards[i],0);
export function move(r,k,s,a){const n=structuredClone(s),i=a.i,valid=(i,arr)=>Number.isInteger(i)&&i>=0&&i<arr.length;
 if(a.type==='clear')return init(r,k);
 if(k==='memory'){if(a.type==='hide'){n.phase=1;return n}if(a.type==='peek'){n.phase=0;n.slots.fill(-1);return n}if(a.type==='slot'&&n.phase===1&&valid(a.g,n.slots)&&valid(i,r.names)){if(n.slots[a.g]===i)n.slots[a.g]=-1;else{const old=n.slots.indexOf(i);if(old>=0)n.slots[old]=-1;n.slots[a.g]=i}return n}}
 if(k==='staff'&&a.type==='step'){n.staff=clamp(n.staff+a.delta,0,8);return n}
 if(['measure','coords','orbits'].includes(k)&&a.type==='pick'){const pool=k==='measure'?r.cards:k==='coords'?Array(r.size*r.size):r.options;if(!valid(i,pool))return s;const old=n.pick.indexOf(i);if(old>=0)n.pick.splice(old,1);else if(k==='coords'&&n.pick.length>=r.points.length)return s;else n.pick.push(i);return n}
 if(k==='carry'){if(a.type==='field'&&['carry','sum'].includes(a.field)&&valid(i,n[a.field])){n.field=a.field;n.index=i;return n}if(a.type==='digit'&&Number.isInteger(i)&&i>=0&&i<=9){if(n.field==='carry'&&i>1)return s;n[n.field][n.index]=i;return n}}
 if(k==='factor'){if(a.type==='factor'&&PRIMES.includes(i)&&remaining(r,s)>1&&remaining(r,s)%i===0){n.factors.push(i);return n}if(a.type==='undo'&&n.factors.length){n.factors.pop();return n}}
 if(['divide','scale','atoms'].includes(k)&&a.type==='step'&&valid(i,n.values)){const max=k==='divide'?(i===0?Math.ceil(r.total/r.capacity)+2:r.capacity-1):k==='scale'?12:Math.max(12,...Object.values(r.atoms).map(x=>x*r.count))+2;n.values[i]=clamp(n.values[i]+a.delta,0,max);return n}
 if(k==='function'&&a.type==='slot'&&valid(a.g,n.slots)&&valid(i,a.g===0?r.rules:r.outputs)){n.slots[a.g]=n.slots[a.g]===i?-1:i;return n}
 if(k==='logic'&&a.type==='cycle'&&valid(i,n.slots)){n.slots[i]=n.slots[i]===1?-1:n.slots[i]+1;return n}
 if(k==='hist'){if(a.type==='card'&&valid(i,r.values)){n.active=n.active===i?-1:i;return n}if(a.type==='bin'&&valid(i,r.bins)&&n.active>=0){n.slots[n.active]=i;n.active=-1;return n}}
 if(k==='tense'&&a.type==='slot'&&r.groups?.[a.g]?.[i]!==undefined){n.slots[a.g]=n.slots[a.g]===i?-1:i;return n}
 if(['median','contour'].includes(k)&&a.type==='pick'&&valid(i,k==='median'?r.options:r.routes)){n.pick=n.pick[0]===i?[]:[i];return n}
 return s}
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
export function judge(r,k,s){let valid=false,why='Check your work and try again.';
 switch(k){
 case'memory':valid=s.phase===1&&same(s.slots,r.answer);why=s.phase?'Match each parcel to its remembered address.':'Hide the address key before delivering.';break;
 case'staff':valid=s.staff===r.answer;why='Check the line or space for that pitch.';break;
 case'measure':valid=totalDuration(r,s)===r.units;why='Fill exactly '+r.units+' eighth-note units.';break;
 case'carry':{const a=addition(r);valid=same(a.carries,s.carry)&&same(a.sum,s.sum);why='Check every carry and sum digit.';break}
 case'factor':valid=remaining(r,s)===1;why='Keep dividing by prime factors until one remains.';break;
 case'divide':valid=s.values[0]*r.capacity+s.values[1]===r.total&&s.values[1]<r.capacity;why='Full carriages plus loose parcels must equal the load.';break;
 case'scale':valid=r.a*s.values[0]+r.b===r.total;why='The two totals still differ.';break;
 case'coords':valid=same(s.pick,r.points.map(p=>posIndex(p,r.size)));why='Check both coordinates AND order.';break;
 case'function':valid=s.slots[0]===r.answer[0]&&r.outputs[s.slots[1]]===r.answer[1];why='Check the rule and the new output.';break;
 case'logic':valid=same(s.slots,inputRows.map(([a,b])=>gate(r.op,a,b)));why='Review the four input combinations.';break;
 case'hist':valid=s.slots.every((b,i)=>b>=0&&r.values[i]>=r.bins[b][0]&&r.values[i]<=r.bins[b][1]);why='Every measurement must fit its assigned interval.';break;
 case'median':{if(!s.pick.length)break;const v=stats(r.vals.map((x,i)=>i===r.index?r.options[s.pick[0]]:x));valid=v.mean===r.mean&&v.median===r.median;why='Both the mean and median must match.';break}
 case'tense':valid=same(s.slots,r.answer);why='Check the time clues and verb forms.';break;
 case'atoms':valid=same(s.values,Object.values(r.atoms).map(v=>v*r.count));why='Multiply every subscript by the molecule count.';break;
 case'orbits':valid=same(s.pick,r.answer);why='Review the order of the orbits.';break;
 case'contour':valid=s.pick.length===1&&climb(r.routes[s.pick[0]])===Math.min(...r.routes.map(climb));why='Add only the uphill changes.';break}
 return valid?{ok:true}:{ok:false,why}}
export function solution(r,k){let s=init(r,k);switch(k){
 case'memory':s.phase=1;s.slots=[...r.answer];break;case'staff':s.staff=r.answer;break;
 case'measure':for(let mask=1;mask<1<<r.cards.length;mask++){s.pick=r.cards.map((_,i)=>i).filter(i=>mask>>i&1);if(judge(r,k,s).ok)break}break;
 case'carry':{const a=addition(r);s.carry=a.carries;s.sum=a.sum;break}
 case'factor':for(const p of PRIMES)while(remaining(r,s)%p===0)s.factors.push(p);break;
 case'divide':s.values=[Math.floor(r.total/r.capacity),r.total%r.capacity];break;
 case'scale':s.values=[(r.total-r.b)/r.a];break;
 case'coords':s.pick=r.points.map(p=>posIndex(p,r.size));break;
 case'function':s.slots=[r.answer[0],r.outputs.indexOf(r.answer[1])];break;
 case'logic':s.slots=inputRows.map(([a,b])=>gate(r.op,a,b));break;
 case'hist':s.slots=r.values.map(v=>r.bins.findIndex(([a,b])=>v>=a&&v<=b));break;
 case'median':s.pick=[r.options.indexOf(r.replacement)];break;
 case'tense':s.slots=[...r.answer];break;
 case'atoms':s.values=Object.values(r.atoms).map(v=>v*r.count);break;
 case'orbits':s.pick=[...r.answer];break;
 case'contour':s.pick=[r.routes.map(climb).indexOf(Math.min(...r.routes.map(climb)))];break}return s}
