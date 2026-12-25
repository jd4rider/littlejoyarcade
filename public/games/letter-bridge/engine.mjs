export const levels=[
['COLD','WARM',['CORD','CARD','WARD','WOLD','WORD','WORM','BOLD','WART']],
['CAT','DOG',['COT','DOT','COG','BAT','BAG','DIG']],
['HEAD','TAIL',['HEAL','TEAL','TELL','TALL','HEAT','REAR','REAL','DEAL']],
['SAND','ROCK',['BAND','BANK','BACK','RACK','BOND','BONE','BORE','CORE','CORK']],
['FISH','BIRD',['FIST','LIST','LIFT','LIFE','LINE','FINE','FIND','BIND','MIND','MINE','BINS']],
['MOON','STAR',['SOON','SOOT','BOOT','BOAT','BOAR','SCAR','SOAR','STIR','SPAR','MOOT','MOAT']],
['HAT','CUP',['HUT','CUT','CAT','CAP','COT','RAT','RUT']],
['PINE','ROSE',['LINE','LONE','LOSE','POSE','PINS','PANE']]
].map(([start,target,words])=>({start,target,bank:[...new Set([...words,start,target])]}));
export const close=(a,b)=>a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length===1;
export function path(level,from=level.start,blocked=[]){let q=[[from]],seen=new Set([from,...blocked]);while(q.length){let p=q.shift(),w=p.at(-1);if(w===level.target)return p;for(let x of level.bank)if(!seen.has(x)&&close(w,x)){seen.add(x);q.push([...p,x])}}return null}
export function create(level=0){return {level,steps:[levels[level].start]}}
export function choose(s,word){let l=levels[s.level];return l.bank.includes(word)&&close(s.steps.at(-1),word)&&!s.steps.includes(word)?{...s,steps:[...s.steps,word]}:s}
