// A simplified, authored selection of documented feeding relationships.
// Arrows represent energy transfer from a food organism to its eater.
// A missing arrow is NOT a claim that the feeding interaction never occurs.
const n=(id,name,icon,role,x,y)=>({id,name,icon,role,x,y,producer:role==='Producer'})
const e=(food,eater,clue)=>({food,eater,clue})
export const webs=[
 {name:'Desert Trail',habitat:'Sonoran Desert',color:'#f1c46b',art:'desert',species:[
  n('grass','Grass','🌾','Producer',18,83),n('hopper','Grasshopper','🦗','Consumer',77,72),n('lizard','Spiny lizard','🦎','Consumer',28,42),n('bird','Roadrunner','🐦','Consumer',76,14)
 ],links:[e('grass','hopper','Grasshoppers feed on grasses.'),e('hopper','lizard','Spiny lizards hunt small insects such as grasshoppers.'),e('lizard','bird','Roadrunners hunt lizards.')],removed:'hopper',lesson:'With grasshoppers removed, the lizard and roadrunner lose the modeled energy route. Real desert animals may use other foods.'},
 {name:'Prairie Branches',habitat:'Mixed-grass prairie',color:'#cde28a',art:'prairie',species:[
  n('grass','Grasses','🌾','Producer',50,84),n('hopper','Grasshopper','🦗','Consumer',18,51),n('rabbit','Rabbit','🐇','Consumer',82,51),n('lark','Meadowlark','🐦','Consumer',15,12),n('eagle','Golden eagle','🦅','Consumer',50,12),n('coyote','Coyote','🐺','Consumer',85,12)
 ],links:[e('grass','hopper','Grasshoppers get energy by eating grasses.'),e('grass','rabbit','Rabbits graze on grasses.'),e('hopper','lark','Meadowlarks eat insects such as grasshoppers.'),e('rabbit','eagle','Golden eagles prey on rabbits.'),e('hopper','coyote','Coyotes may also eat insects.'),e('rabbit','coyote','Coyotes hunt small mammals, including rabbits.')],removed:'rabbit',lesson:'In this model, the eagle loses its food path. The coyote still has insects as an alternate path; alternative food does not mean populations are unchanged.'},
 {name:'Mountain Chain',habitat:'Mountain meadow',color:'#a6d8a3',art:'mountain',species:[
  n('grass','Grass','🌱','Producer',18,84),n('hopper','Grasshopper','🦗','Consumer',78,83),n('frog','Frog','🐸','Consumer',48,56),n('snake','Snake','🐍','Consumer',18,24),n('hawk','Hawk','🦅','Consumer',79,15)
 ],links:[e('grass','hopper','Grasshoppers eat grass.'),e('hopper','frog','Frogs consume insects such as grasshoppers.'),e('frog','snake','Some snakes prey on frogs.'),e('snake','hawk','Some hawks eat snakes.')],removed:'frog',lesson:'With frogs removed, snake and hawk lose the modeled energy route. Food chains are parts of larger food webs.'},
 {name:'Prairie Colony',habitat:'Prairie dog town',color:'#e5ca8e',art:'prairie',species:[
  n('grass','Grasses','🌾','Producer',23,85),n('forbs','Flowering forbs','🌼','Producer',77,85),n('dog','Prairie dog','🐿️','Consumer',23,50),n('bison','Bison','🦬','Consumer',77,50),n('ferret','Black-footed ferret','🐾','Consumer',23,15),n('coyote','Coyote','🐺','Consumer',77,15)
 ],links:[e('grass','dog','Prairie dogs graze grasses.'),e('forbs','dog','Prairie dogs also eat flowering plants called forbs.'),e('grass','bison','Bison graze grasses.'),e('forbs','bison','Bison can feed on nutritious forbs.'),e('dog','ferret','Black-footed ferrets depend heavily on prairie dogs for food.'),e('dog','coyote','Coyotes can prey on prairie dogs.')],removed:'dog',lesson:'Ferrets and coyotes lose their modeled energy routes when prairie dogs are removed. The bison still has plants in this selected web.'},
 {name:'Open Ocean',habitat:'Sunlit ocean',color:'#8bd9fa',art:'ocean',species:[
  n('phyto','Phytoplankton','🟢','Producer',20,85),n('copepod','Copepods','🦐','Consumer',77,73),n('anchovy','Anchovies','🐟','Consumer',49,48),n('tuna','Tuna','🐠','Consumer',20,13),n('bird','Seabird','🐦','Consumer',79,13)
 ],links:[e('phyto','copepod','Copepods graze tiny phytoplankton.'),e('copepod','anchovy','Anchovies feed on plankton, including small crustaceans.'),e('anchovy','tuna','Larger fish such as tuna eat smaller fish, including anchovies.'),e('anchovy','bird','Fish-eating seabirds can catch anchovies.')],removed:'anchovy',lesson:'Removing anchovies disconnects tuna and seabird in this model. Marine predators may seek different prey, but energy transfer can change.'},
 {name:'Under the Sea Ice',habitat:'Antarctic Ocean',color:'#b4dff9',art:'ice',species:[
  n('phyto','Phytoplankton','🟢','Producer',23,85),n('ice','Sea-ice algae','❄️','Producer',77,85),n('krill','Antarctic krill','🦐','Consumer',50,49),n('penguin','Penguin','🐧','Consumer',16,13),n('whale','Baleen whale','🐋','Consumer',50,13),n('seal','Krill-eating seal','🦭','Consumer',84,13)
 ],links:[e('phyto','krill','Antarctic krill eat phytoplankton.'),e('ice','krill','Krill can graze algae beneath sea ice.'),e('krill','penguin','Many Antarctic penguins eat krill.'),e('krill','whale','Baleen whales such as humpbacks consume krill.'),e('krill','seal','Krill are a major food for some Antarctic seals.')],removed:'ice',lesson:'The krill still have a phytoplankton route in this simplified model, so no remaining consumer loses all modeled paths. Loss of ice algae can still reduce real food availability.'},
 {name:'Kelp Forest',habitat:'Pacific kelp forest',color:'#7ed6b7',art:'kelp',species:[
  n('kelp','Giant kelp','🌿','Producer',23,85),n('algae','Other algae','🟢','Producer',77,85),n('urchin','Sea urchin','🟣','Consumer',23,49),n('snail','Grazing snail','🐚','Consumer',77,49),n('otter','Sea otter','🦦','Consumer',50,14)
 ],links:[e('kelp','urchin','Sea urchins graze kelp.'),e('algae','snail','Grazing marine snails eat algae.'),e('urchin','otter','Sea otters eat sea urchins.'),e('snail','otter','Sea otters also eat other invertebrates, including snails.')],removed:'urchin',lesson:'The sea otter still has the modeled snail pathway. It does not lose every food route here, although changes in an ecosystem affect real populations.'}
];
export const edgeKey=(a,b)=>a+'>'+b
export const species=(w,id)=>w.species.find(x=>x.id===id)
export const edgeList=w=>w.links.map(x=>edgeKey(x.food,x.eater))
export const validEdges=(w,keys)=>Array.isArray(keys)&&new Set(keys).size===keys.length&&keys.every(k=>edgeList(w).includes(k))
export function connect(w,keys,food,eater){if(!species(w,food)||!species(w,eater)||food===eater)return {ok:false,reason:'same'}
 const k=edgeKey(food,eater);if(keys.includes(k))return {ok:false,reason:'repeat'}
 let link=w.links.find(x=>x.food===food&&x.eater===eater);if(!link)return {ok:false,reason:w.links.some(x=>x.food===eater&&x.eater===food)?'reverse':'not-modeled'}
 let built=[...keys,k];return {ok:true,built,link,complete:built.length===w.links.length}
}
export const missing=(w,built)=>w.links.find(x=>!built.includes(edgeKey(x.food,x.eater)))
export function survivingPaths(w,removed=w.removed){
 let reached=new Set(w.species.filter(x=>x.producer&&x.id!==removed).map(x=>x.id));let changed=true
 while(changed){changed=false;for(let {food,eater} of w.links)if(food!==removed&&eater!==removed&&reached.has(food)&&!reached.has(eater)){reached.add(eater);changed=true}}
 return reached
}
export function cutOff(w,removed=w.removed){const reached=survivingPaths(w,removed);return w.species.filter(x=>x.id!==removed&&!x.producer&&!reached.has(x.id)).map(x=>x.id)}
export function assess(w,picks){let a=cutOff(w);return Array.isArray(picks)&&new Set(picks).size===picks.length&&picks.length===a.length&&picks.every(x=>a.includes(x))}
