import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';
export const themes=[
 ['Garden',['🌻','🌷','🦋','🍄','🐦','🪴','🌿','🐝','🍎'],['🌹','🌼','🐞','🌰','🦉','🌵','🍀','🐛','🍐']],
 ['Beach',['🐚','⛵','🐠','🪸','🦀','🏖️','🍉','🦩','⭐'],['🪨','🚤','🐡','🌿','🦞','☂️','🍋','🐦','☀️']],
 ['Bakery',['🥐','🍞','🧁','🍪','🥨','🍰','🥧','🍩','🫖'],['🥯','🥖','🍮','🍫','🧇','🎂','🍎','🍬','☕']],
 ['Study',['📘','🖊️','🕯️','🔑','⏰','🖼️','📐','🪴','🧸'],['📕','✏️','💡','🔒','⌚','🪞','📏','🌵','🐈']],
 ['Picnic',['🧺','🍇','🥪','🥤','🍓','🧃','🍏','🍯','🦋'],['🎒','🍒','🥐','🍵','🍑','🧋','🍊','🫙','🐝']],
 ['Winter',['⛄','🧤','🧣','🛷','🌲','🏠','❄️','🦌','🌙'],['🧸','🧦','🧢','⛸️','🌳','🏡','⭐','🐕','☀️']]
];
export function create(level=0){let changed=shuffled(Array.from({length:9},(_,i)=>i),rng(level*17+7)).slice(0,3);return {level,changed,found:[],wrong:0}}
export function find(s,i){return s.found.includes(i)?s:s.changed.includes(i)?{...s,found:[...s.found,i]}:{...s,wrong:s.wrong+1}}
export const won=s=>s.found.length===s.changed.length;
