const raw=[['SUNNY DAY','Good weather'],['BLUE SKY','Look up'],['GARDEN PATH','A walk outdoors'],['WARM TEA','A comforting drink'],['PAPER PLANE','Fold and fly'],['OCEAN BREEZE','From the sea'],['HAPPY PLACE','Where you relax'],['LITTLE JOY','A small delight'],['FRESH BREAD','From the bakery'],['CAMPFIRE TALES','Stories outdoors'],['AUTUMN LEAVES','A seasonal change'],['RAINY MORNING','An umbrella day'],['POCKET WATCH','A tiny timepiece'],['SILVER MOON','In the night sky'],['HIDDEN TREASURE','A secret discovery'],['MOUNTAIN TRAIL','An uphill walk'],['WILD FLOWERS','Growing in a meadow'],['SWEET DREAMS','A bedtime wish']];
export const levels=raw.map(([answer,clue])=>({answer,clue}));
export const create=(level=0)=>({level,vowels:[]});
const vowels='AEIOU';export function fill(s,v){return vowels.includes(v)&&s.vowels.length<[...levels[s.level].answer].filter(c=>vowels.includes(c)).length?{...s,vowels:[...s.vowels,v]}:s}
export function render(s){let j=0;return [...levels[s.level].answer].map(c=>vowels.includes(c)?s.vowels[j++]||'＿':c).join('')}
export const won=s=>render(s)===levels[s.level].answer;
