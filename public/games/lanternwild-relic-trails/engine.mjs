export const SAVE_KEY='lja:lanternwild-relic-trails:v1';
export const REGION_ORDER=['grove','ruins','lake'];
export const REGIONS={
 village:{
  name:'Hearthwood Village',short:'Hearthwood',sky:'#bcdde1',ground:'#789a65',path:'#c4b18a',block:'#587f50',
  map:['##.G.##','#..B..#','#.#.#.#','G..N..G','#.#.#.#','#..S..#','##...##'],
  spawn:[3,5],npc:{id:'lark',name:'Keeper Lark',x:3,z:3,color:'#d99b65',tag:'Lark'},
  gates:[{id:'grove-gate',x:0,z:3,to:'grove',label:'Grove',color:'#70be83'},{id:'ruins-gate',x:6,z:3,to:'ruins',label:'Ruins',color:'#dfb765'},{id:'lake-gate',x:3,z:0,to:'lake',label:'Lake',color:'#79b5df'}],
  beacon:{id:'beacon',x:3,z:1,label:'Beacon'}
 },
 grove:{
  name:'Amberwood Grove',short:'Amberwood',sky:'#cce3bf',ground:'#759b60',path:'#c9b989',block:'#4b7e56',
  map:['TT...TT','T..A..T','.I...I.','.T.T.T.','...N...','T..S..T','TT.G.TT'],
  spawn:[3,5],npc:{id:'moss',name:'Moss Sprite',x:3,z:4,color:'#73c98b',tag:'Moss'},
  gates:[{id:'return-grove',x:3,z:6,to:'village',label:'Village',color:'#e3cda1'}],
  items:[{id:'bloom-left',x:1,z:2,label:'Bloom seed',color:'#f8aa94'},{id:'bloom-right',x:5,z:2,label:'Bloom seed',color:'#f8aa94'}],
  altar:{id:'grove-altar',x:3,z:1,label:'Grove shrine',color:'#aee69e'},relic:'Verdant Heart',relicIcon:'🌿',
  quest:'Gather two bloom seeds, then harmonize the grove shrine.',
  greeting:'Welcome, little traveler! Two bloom seeds have drifted from the shrine. Find them and help its spirit remember the old harmony.',
  itemName:'bloom seeds',pattern:['Stone','Ember','Shade']
 },
 ruins:{
  name:'Sunspill Ruins',short:'Sunspill',sky:'#f5d5b3',ground:'#b39b79',path:'#dec6a2',block:'#897c70',
  map:['R..A..R','.IR.RI.','..R.R..','N.....R','.R.R.R.','..S....','RR.G.RR'],
  spawn:[2,5],npc:{id:'rune',name:'Archivist Rune',x:0,z:3,color:'#d0a7e3',tag:'Rune'},
  gates:[{id:'return-ruins',x:3,z:6,to:'village',label:'Village',color:'#e3cda1'}],
  items:[{id:'shard-left',x:1,z:1,label:'Sun shard',color:'#ffd47b'},{id:'shard-right',x:5,z:1,label:'Sun shard',color:'#ffd47b'}],
  altar:{id:'ruins-altar',x:3,z:0,label:'Sun shrine',color:'#ffd37c'},relic:'Sunstone',relicIcon:'☀️',
  quest:'Recover two sun shards, then harmonize the ancient ward.',
  greeting:'The old stonework holds a sunlit secret. Return the two sun shards and awaken the shrine. Its ward responds to patient magic.',
  itemName:'sun shards',pattern:['Shade','Stone','Ember','Stone']
 },
 lake:{
  name:'Mistwater Isle',short:'Mistwater',sky:'#a8cde8',ground:'#87c4b0',path:'#b8d5bc',block:'#4b93b8',
  map:['WW.A.WW','W.....W','.I.W.I.','W..W..W','W..N..W','W..S..W','WW.G.WW'],
  spawn:[3,5],npc:{id:'wisp',name:'River Wisp',x:3,z:4,color:'#8ddff0',tag:'Wisp'},
  gates:[{id:'return-lake',x:3,z:6,to:'village',label:'Village',color:'#e3cda1'}],
  items:[{id:'pearl-left',x:1,z:2,label:'Dew pearl',color:'#b4e6ff'},{id:'pearl-right',x:5,z:2,label:'Dew pearl',color:'#b4e6ff'}],
  altar:{id:'lake-altar',x:3,z:0,label:'Mist shrine',color:'#9fe0ff'},relic:'Moon Pearl',relicIcon:'🌙',
  quest:'Find two dew pearls on the island paths, then harmonize the last shrine.',
  greeting:'The lake remembers the moon! Bring the two dew pearls from its shores. Calm the last ward to carry home the Moon Pearl.',
  itemName:'dew pearls',pattern:['Ember','Shade','Stone','Ember','Shade']
 }
};
export const SPELLS=[
 {id:'bloom',name:'Bloom',symbol:'🌿',calms:'Stone',color:'#95dfac'},
 {id:'ripple',name:'Ripple',symbol:'💧',calms:'Ember',color:'#8bd8fc'},
 {id:'glow',name:'Glow',symbol:'✨',calms:'Shade',color:'#ffe19d'}
];
export const DIRECTIONS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const isBlocked=c=>!c||'#TRW'.includes(c);
const clone=s=>structuredClone(s);
export const canWalk=(region,x,z)=>!!REGIONS[region]&&Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&z<7&&x<7&&!isBlocked(REGIONS[region].map[z][x]);
export const maxFocus=s=>3+s.relics.length;
export const level=s=>1+s.relics.length;
export const hasRelic=(s,region)=>s.relics.includes(region);
export const collectedCount=(s,region)=>REGIONS[region].items?.filter(x=>s.items.includes(x.id)).length??0;
export function regionUnlocked(s,region){
 if(region==='village')return true;const i=REGION_ORDER.indexOf(region);
 return i>=0&&s.intro&&REGION_ORDER.slice(0,i).every(x=>hasRelic(s,x));
}
export function newState(){return {version:1,region:'village',x:3,z:5,intro:false,accepted:[],items:[],relics:[],moves:0,trial:null,finished:false}}
export function restore(raw){
 const s=newState();if(!raw||raw.version!==1)return s;
 s.intro=raw.intro===true;
 s.accepted=REGION_ORDER.filter(x=>Array.isArray(raw.accepted)&&raw.accepted.includes(x)&&s.intro);
 const allItems=REGION_ORDER.flatMap(x=>REGIONS[x].items.map(i=>({region:x,id:i.id})));
 s.items=allItems.filter(x=>Array.isArray(raw.items)&&raw.items.includes(x.id)&&s.accepted.includes(x.region)).map(x=>x.id);
 for(const region of REGION_ORDER){if(s.intro&&Array.isArray(raw.relics)&&raw.relics.includes(region)&&REGION_ORDER.slice(0,REGION_ORDER.indexOf(region)).every(x=>s.relics.includes(x))&&s.accepted.includes(region)&&collectedCount(s,region)===2)s.relics.push(region);else break}
 s.finished=raw.finished===true&&s.relics.length===3;
 s.moves=Number.isSafeInteger(raw.moves)?Math.min(1000000,Math.max(0,raw.moves)):0;
 if(regionUnlocked(s,raw.region)){s.region=raw.region;if(canWalk(s.region,raw.x,raw.z)){s.x=raw.x;s.z=raw.z}else [s.x,s.z]=REGIONS[s.region].spawn}
 const t=raw.trial;
 if(t&&REGION_ORDER.includes(t.region)&&regionUnlocked(s,t.region)&&s.accepted.includes(t.region)&&collectedCount(s,t.region)===2&&!hasRelic(s,t.region)&&Number.isInteger(t.turn)&&t.turn>=0&&t.turn<=30&&Number.isInteger(t.harmony)&&t.harmony>=0&&t.harmony<REGIONS[t.region].pattern.length&&Number.isInteger(t.focus)&&t.focus>0&&t.focus<=maxFocus(s)&&Number.isInteger(t.breaths)&&t.breaths>=0&&t.breaths<=1)s.trial={region:t.region,turn:t.turn,harmony:t.harmony,focus:t.focus,breaths:t.breaths};
 return s;
}
export function allObjects(s){
 const r=REGIONS[s.region];
 const out=[{...r.npc,type:'npc',label:r.npc.tag},...r.gates.map(g=>({...g,type:'gate'}))];
 if(r.items)out.push(...r.items.filter(x=>!s.items.includes(x.id)).map(x=>({...x,type:'item'})));
 if(r.altar)out.push({...r.altar,type:'altar'});
 if(r.beacon)out.push({...r.beacon,type:'beacon'});
 return out;
}
export function nearby(s){
 const rank={item:0,npc:1,gate:2,altar:3,beacon:4};
 return allObjects(s).map(x=>({...x,distance:Math.abs(s.x-x.x)+Math.abs(s.z-x.z)})).filter(x=>x.distance<=1).sort((a,b)=>a.distance-b.distance||rank[a.type]-rank[b.type])[0]??null;
}
export function step(s,dir){
 if(!DIRECTIONS[dir])return {state:s,status:'blocked'};
 const [dx,dz]=DIRECTIONS[dir],x=s.x+dx,z=s.z+dz;
 if(!canWalk(s.region,x,z))return {state:s,status:'blocked'};
 const n=clone(s);n.x=x;n.z=z;n.moves++;
 return {state:n,status:'moved'};
}
const dialog=(state,title,text,status='dialog')=>({state,status,title,text});
export function interact(s,id=null){
 // Explicit choice accepts another nearby object, never remote interactions.
 const obj=id?allObjects(s).find(x=>x.id===id&&Math.abs(s.x-x.x)+Math.abs(s.z-x.z)<=1):nearby(s);
 if(!obj)return dialog(s,'Explore the trail','Walk near a glowing item, gate, shrine or traveler to interact.','blocked');
 const n=clone(s),r=REGIONS[s.region];
 if(obj.type==='npc'){
  if(s.region==='village'){
   if(!n.intro){n.intro=true;return dialog(n,'Keeper Lark · Quest accepted','Our beacon has lost its three relics. Start at the green Grove gate. Find the spirits, help them, and bring their light home.')}
   if(n.finished)return dialog(n,'Keeper Lark','The beacon shines again! The trails are yours to explore.');
   if(n.relics.length===3)return dialog(n,'Keeper Lark','All three relics are home. Bring them to the beacon on the northern path.');
   return dialog(n,'Keeper Lark','Your next trail is '+REGIONS[REGION_ORDER[n.relics.length]].name+'. Walk to its unlocked gate and enter.');
  }
  if(!n.accepted.includes(s.region)){n.accepted.push(s.region);return dialog(n,obj.name+' · Quest accepted',r.greeting)}
  if(hasRelic(n,s.region))return dialog(n,obj.name,'Your harmony has restored this shrine. Carry the relic to the village beacon.');
  return dialog(n,obj.name,collectedCount(n,s.region)<2?'Find both '+r.itemName+'. They glow along the trail.': 'You found both! Approach the shrine, then use the three calming spells.');
 }
 if(obj.type==='gate'){
  if(!regionUnlocked(n,obj.to))return dialog(s,'Gate sleeping',!n.intro?'Speak with Keeper Lark first.':'Restore the earlier shrine to unlock this trail.','blocked');
  n.region=obj.to;[n.x,n.z]=REGIONS[obj.to].spawn;
  return {state:n,status:'travel',title:REGIONS[obj.to].name,text:'Entered '+REGIONS[obj.to].name+'.'};
 }
 if(obj.type==='item'){
  if(!n.accepted.includes(s.region))return dialog(s,'A little treasure','Ask '+r.npc.name+' about this trail first.','blocked');
  if(n.items.includes(obj.id))return dialog(s,'Already gathered','This item has already been collected.','blocked');
  n.items.push(obj.id);return {state:n,status:'collect',title:obj.label,text:'Collected '+obj.label+' · '+collectedCount(n,s.region)+'/2'};
 }
 if(obj.type==='altar'){
  if(hasRelic(n,s.region))return dialog(n,r.relic,'The shrine is restored. Its light follows you.');
  if(!n.accepted.includes(s.region)||collectedCount(n,s.region)<2)return dialog(s,'Sleeping shrine','Speak with '+r.npc.name+' and gather both '+r.itemName+' first.','blocked');
  if(!n.trial||n.trial.region!==s.region)n.trial={region:s.region,turn:0,harmony:0,focus:maxFocus(n),breaths:1};
  return {state:n,status:'trial',title:r.altar.label,text:'Harmonize its ward.'};
 }
 if(obj.type==='beacon'){
  if(n.finished)return dialog(n,'The restored beacon','All three lights glow warmly above Hearthwood.');
  if(n.relics.length<3)return dialog(s,'Hearthwood beacon','The beacon needs all three trail relics. '+n.relics.length+'/3 returned.','blocked');
  n.finished=true;n.trial=null;return {state:n,status:'finish',title:'Beacon restored!',text:'All three relics shine again. Hearthwood names you its Beacon Keeper.'};
 }
 return {state:s,status:'blocked',text:'Nothing to interact with.'};
}
export function currentWard(s){if(!s.trial)return null;const r=REGIONS[s.trial.region];return r.pattern[s.trial.turn%r.pattern.length]}
export function cast(s,spell){
 const t=s.trial;if(!t||s.region!==t.region)return {state:s,status:'blocked',text:'Approach an active shrine.'};
 const r=REGIONS[t.region],altar=r.altar;if(Math.abs(s.x-altar.x)+Math.abs(s.z-altar.z)>1)return {state:s,status:'blocked',text:'Stand beside the shrine.'};
 const n=clone(s),q=n.trial;
 if(spell==='breathe'){
  if(q.breaths<=0||q.focus>=maxFocus(n))return {state:s,status:'blocked',text:q.breaths<=0?'You have used your one breath.':'Focus is already full.'};
  q.focus=Math.min(maxFocus(n),q.focus+2);q.breaths--;q.turn++;
  return {state:n,status:'breathe',text:'Take a quiet breath. Focus restored.'};
 }
 const p=SPELLS.find(x=>x.id===spell);if(!p)return {state:s,status:'blocked',text:'Choose a calming spell.'};
 const right=p.calms===currentWard(s);q.focus-=right?1:2;q.turn++;
 if(right)q.harmony++;
 if(q.harmony>=r.pattern.length){
  n.relics.push(t.region);n.trial=null;
  return {state:n,status:'relic',title:r.relicIcon+' '+r.relic+' found!',text:'The shrine shines again. Your level rises to '+level(n)+'.'+(n.relics.length<3?' A new trail gate is unlocked in the village.':' Return to the village beacon!')};
 }
 if(q.focus<=0){n.trial=null;return {state:n,status:'retry',title:'Take a quiet break',text:'Your focus is spent. The shrine is unharmed; interact again to retry its trial.'}}
 return {state:n,status:right?'match':'miss',text:right?'The ward harmonizes!':'That spell does not calm this ward. Focus lost.'};
}
export function objective(s){
 if(s.finished)return 'Beacon restored · explore freely';
 if(s.region==='village'){
  if(!s.intro)return 'Talk to Keeper Lark';
  if(s.relics.length===3)return 'Bring the three relics to the beacon';
  return 'Travel to '+REGIONS[REGION_ORDER[s.relics.length]].short;
 }
 const r=REGIONS[s.region];
 if(!s.accepted.includes(s.region))return 'Talk to '+r.npc.name;
 if(hasRelic(s,s.region))return 'Return to Hearthwood Village';
 const count=collectedCount(s,s.region);if(count<2)return 'Gather '+r.itemName+' · '+count+'/2';
 return 'Harmonize the '+r.short+' shrine';
}
