import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';export const rooms=[
['Workshop',['🔧','🔑','🔦','📏','🧲','🪛','🪚','🧰','🪣','📎','🧤','🧹']],
['Kitchen',['🥄','🍋','🍎','🧂','🥣','🥑','🍞','☕','🍯','🫖','🍴','🥕']],
['Reading room',['📚','📕','📘','✏️','🖊️','🕯️','📎','⏰','🧸','🪴','🔖','🖼️']],
['Artist studio',['🎨','🖌️','✂️','🧵','📐','🖍️','🧶','📏','🧷','📎','🪡','🧺']],
['Seaside cabin',['🐚','🪸','⭐','🦀','🐠','🧭','⚓','🦩','🪨','🏖️','⛵','🪁']],
['Garden shed',['🌻','🪴','🍄','🧤','🪣','🌿','🦋','🌷','🌰','🍎','🐝','🍐']]
];
export function create(level=0){let r=rng(level*35+91),items=shuffled(rooms[level][1],r),targets=shuffled(items,r).slice(0,5);return {level,items,targets,found:[],misses:0}}
export function find(s,v){return s.found.includes(v)?s:s.targets.includes(v)?{...s,found:[...s.found,v]}:{...s,misses:s.misses+1}}
export const won=s=>s.found.length===s.targets.length;
