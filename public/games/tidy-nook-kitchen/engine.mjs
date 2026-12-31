export const COUNT=768, CAPACITY=7, QUOTA=5, PILES=16, SAVE='lja:tidy-nook-kitchen:v1';
export const THINGS=[
 {name:'Rubber glove',short:'Rubber glove',plural:'Gloves',emoji:'🧤',color:'#e8a855',light:'#f9d27f'},
 {name:'Soda can',short:'Soda can',plural:'Soda cans',emoji:'🥤',color:'#cb6762',light:'#ffaca0'},
 {name:'Vegetable',short:'Vegetable',plural:'Vegetables',emoji:'🥕',color:'#79ae6b',light:'#bde099'},
 {name:'Dish sponge',short:'Sponge',plural:'Sponges',emoji:'🧽',color:'#dfbf53',light:'#ffdf8a'},
 {name:'Dinner plate',short:'Plate',plural:'Plates',emoji:'🍽️',color:'#75a4d5',light:'#d4ebf9'},
 {name:'Mug',short:'Mug',plural:'Mugs',emoji:'☕',color:'#9669b5',light:'#cdb1e3'},
 {name:'Jam jar',short:'Jam jar',plural:'Jam jars',emoji:'🫙',color:'#bf75a4',light:'#f2b7d5'},
 {name:'Soap bottle',short:'Soap',plural:'Soap bottles',emoji:'🧴',color:'#4eb9a8',light:'#a8e5da'},
 {name:'Milk carton',short:'Carton',plural:'Cartons',emoji:'🥛',color:'#7897c1',light:'#c8def2'},
 {name:'Bread roll',short:'Bread',plural:'Bread rolls',emoji:'🥐',color:'#bd8b51',light:'#f5cd9a'},
 {name:'Wooden spoon',short:'Spoon',plural:'Spoons',emoji:'🥄',color:'#a67755',light:'#ddbd8c'},
 {name:'Mixing bowl',short:'Bowl',plural:'Bowls',emoji:'🥣',color:'#d58b62',light:'#ffcca2'},
];
export const THEMES=[
 {name:'Sunbeam Kitchen',wall:'#f2ddb4',floor:'#e1b995',cabinet:'#70a999',counter:'#faf0d9',trim:'#597d77',accent:'#f48871'},
 {name:'Clover Cottage',wall:'#dfebc4',floor:'#e7c998',cabinet:'#829b68',counter:'#eaf0d9',trim:'#52705b',accent:'#d89b64'},
 {name:'Rose Pantry',wall:'#f2d6d8',floor:'#d8b4a6',cabinet:'#ae879c',counter:'#fff0e1',trim:'#795c70',accent:'#f4b975'},
 {name:'Bluebell Bakehouse',wall:'#cfe4eb',floor:'#c6cabf',cabinet:'#6e9db5',counter:'#f8f1df',trim:'#50788e',accent:'#f3ae77'},
 {name:'Honeycomb Galley',wall:'#f3e0a1',floor:'#e6c5a2',cabinet:'#c89b58',counter:'#fff4d5',trim:'#896b46',accent:'#8eb99c'},
 {name:'Sea Glass Nook',wall:'#cef0dc',floor:'#d7ceb0',cabinet:'#60aca8',counter:'#e9f5e9',trim:'#427e80',accent:'#dda078'},
 {name:'Lavender Loft',wall:'#e9ddf1',floor:'#d5c5cc',cabinet:'#9e8bbd',counter:'#f9edee',trim:'#71618d',accent:'#ebb780'},
 {name:'Maple Hearth',wall:'#f4dfc7',floor:'#d9b18c',cabinet:'#b08065',counter:'#fff3db',trim:'#7f644f',accent:'#8ab6a0'}
];
function rng(seed){let x=(seed+1)*2654435761>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
const range=n=>Array.from({length:n},(_,i)=>i),pick=(r,a)=>a[Math.floor(r()*a.length)],shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export const top=(s,slot)=>s.piles[slot]?.at(-1)??-1;
export const left=s=>s.piles.reduce((n,p)=>n+p.length,0);
export const progress=s=>Math.round(100*s.collected/s.total);
export const visible=s=>s.piles.flatMap((p,slot)=>p.length?[{slot,type:p.at(-1),depth:p.length}]:[]);
export const dailyIndex=(date=new Date())=>Math.floor(date.getTime()/864e5)%COUNT;
function bins(order){return order.slice(0,3).map(type=>({type,count:0}))}
function newState(order){return {bins:bins(order),queue:order.slice(3),tray:[],collected:0,failed:false,won:false,total:order.length*QUOTA}}
function active(s,type){return s.bins.findIndex(b=>b?.type===type)}
// Fill a current bin, switch that bin immediately when it reaches quota,
// and automatically send any staged items that now match the new bin.
function add(s,type,events){const i=active(s,type);if(i<0)return false;const b=s.bins[i];b.count++;s.collected++;events.push({kind:'bin',bin:i,type,count:b.count});if(b.count===QUOTA){events.push({kind:'full',bin:i,type});s.bins[i]=s.queue.length?{type:s.queue.shift(),count:0}:null}return true}
function drain(s,events){let i=0;while(i<s.tray.length){let type=s.tray[i];if(active(s,type)>=0){s.tray.splice(i,1);events.push({kind:'drain',type,slot:i});add(s,type,events);i=0}else i++}}
function accept(s,type,events){if(add(s,type,events)){drain(s,events);return true}if(s.tray.length>=CAPACITY)return false;const slot=s.tray.length;s.tray.push(type);events.push({kind:'stash',type,slot});return true}
/* Generate a legal collection sequence first, using the same bin cascade as
   the live game. Randomly interleave staged future groups (always leaving at
   least one space free), then distribute sequence items into layered piles.
   Reverse each pile so the sequence is a constructive visible-tap witness. */
export function roomAt(index){if(!Number.isInteger(index)||index<0||index>=COUNT)throw RangeError('Kitchen index out of range');let r=rng(index+64127),n=6+Math.min(6,Math.floor(index/112)+index%2),order=shuffle(r,range(THINGS.length)).slice(0,n);if(index===0)order=[0,1,2,3,4,5];
 const theme=(index+Math.floor(index/8))%THEMES.length,counts=Object.fromEntries(order.map(t=>[t,QUOTA])),temp=newState(order),sequence=[];let pos=0;
 while(sequence.length<temp.total){
  let avail=order.filter(t=>counts[t]>0&&active(temp,t)>=0),future=order.filter(t=>counts[t]>0&&active(temp,t)<0&&temp.queue.includes(t)),stash=future.length&&temp.tray.length<CAPACITY-1&&(pos===0||r()<.29);
  const type=pick(r,stash?future:avail);if(type===undefined)throw Error('No remaining legal item');counts[type]--;let e=[];if(!accept(temp,type,e))throw Error('Constructive sequence overflow');sequence.push(type);pos++;
 }
 if(temp.collected!==temp.total||temp.tray.length)throw Error('Constructive sequence did not clear');
 let locations=shuffle(r,range(PILES)),piles=range(PILES).map(()=>[]),witness=[],max=Math.ceil(sequence.length/PILES)+1;
 // Spread the first few items over different locations before stacking.
 for(let i=0;i<sequence.length;i++){let options=locations.filter(j=>piles[j].length<max),j=i<locations.length?locations[i]:pick(r,options);piles[j].push(sequence[i]);witness.push(j)}
 for(let p of piles)p.reverse();
 // Per-location signed offsets preserve nonoverlapping hit targets while varying layout.
 let jitter=range(PILES).map(()=>[(r()-.5)*.25,(r()-.5)*.14,(r()-.5)*.24]);
 return {index,theme,order,piles,jitter,witness,total:sequence.length}
}
export function start(index){let room=roomAt(index);return {index,theme:room.theme,piles:room.piles.map(p=>[...p]),...newState(room.order),moves:0,last:''}}
export function restore(index,s){let init=start(index);if(!s||s.index!==index||!Array.isArray(s.piles)||s.piles.length!==PILES||!s.piles.every(p=>Array.isArray(p)&&p.every(t=>Number.isInteger(t)&&THINGS[t]))||!Array.isArray(s.bins)||s.bins.length!==3||!s.bins.every(b=>b===null||THINGS[b?.type]&&Number.isInteger(b.count)&&b.count>=0&&b.count<QUOTA)||!Array.isArray(s.queue)||!s.queue.every(t=>THINGS[t])||!Array.isArray(s.tray)||s.tray.length>CAPACITY||!s.tray.every(t=>THINGS[t])||!Number.isInteger(s.collected)||s.collected<0||s.collected+left(s)+s.tray.length!==init.total||s.total!==init.total||!Number.isInteger(s.moves)||s.moves<0)return init;
 return {...s,failed:s.tray.length===CAPACITY&&!s.won,won:s.collected===s.total&&left(s)===0&&s.tray.length===0}
}
export function take(s,slot){const type=top(s,slot);if(s.won||s.failed||type<0)return {ok:false,events:[],type:-1};
 let events=[];if(!accept(s,type,events))return {ok:false,events:[],type};s.piles[slot].pop();s.moves++;
 s.won=s.collected===s.total&&left(s)===0&&s.tray.length===0;s.failed=!s.won&&s.tray.length>=CAPACITY;
 s.last=s.won?'Everything is sparkling clean!':s.failed?'The tray is full. Undo a pickup or retry.':events[0]?.kind==='stash'?THINGS[type].name+' is waiting in the tray.':THINGS[type].name+' sorted neatly.';
 if(events.some(e=>e.kind==='full')&&!s.won)s.last='Bin complete! A fresh target appeared.';return {ok:true,events,type,won:s.won,failed:s.failed}
}
export function hint(s){if(s.won||s.failed)return -1;let visibleItems=visible(s),direct=visibleItems.find(({type})=>active(s,type)>=0);if(direct)return direct.slot;let best=-1,steps=Infinity;for(let {slot} of visibleItems){const p=s.piles[slot];let j=p.findLastIndex(t=>active(s,t)>=0);if(j<0)continue;let n=p.length-1-j;if(n<steps&&n<CAPACITY-s.tray.length){steps=n;best=slot}}return best}
