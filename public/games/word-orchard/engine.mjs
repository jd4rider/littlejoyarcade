// Original orchard boards: each target is a contiguous, orthogonally connected path.
const groups=[
 ['PEAR','LIME','NUTS','ROSE'],['BLOM','MINT','FERN','SEED'],
 ['BIRD','NEST','RAIN','WIND'],['BAKE','CAKE','PIES','TEAS'],
 ['MOON','STAR','DAWN','NOON'],['FROG','TOAD','POND','REED'],
 ['CORN','BEAN','KALE','PEAS'],['WAVE','FISH','CRAB','KELP']
];
groups[1][0]='BUDS';
const layouts=[
 [[0,1,5,4],[2,3,7,6],[8,9,13,12],[10,11,15,14]],
 [[0,4,8,12],[1,2,6,5],[3,7,11,15],[9,10,14,13]],
 [[0,1,2,3],[4,8,9,5],[6,7,11,10],[12,13,14,15]],
 [[0,4,5,1],[2,6,10,11],[3,7,15,14],[8,9,13,12]]
];
// Use verified orthogonal partitions, flip and reverse paths to mix the letters.
layouts[3]=[[0,1,5,4],[2,3,7,6],[8,12,13,9],[10,14,15,11]];
export const levels=groups.map((words,k)=>{let grid=Array(16).fill('');let paths=layouts[k%layouts.length];paths.forEach((p,j)=>{if((k+j)%2)p=[...p].reverse();p.forEach((i,l)=>grid[k>=4?15-i:i]=words[j][l])});return {letters:grid.join(''),words}});
export function neighbor(a,b){return Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1}
export function findPath(letters,word){function walk(path){let k=path.length;if(k===word.length)return path;for(let i=0;i<letters.length;i++)if(letters[i]===word[k]&&!path.includes(i)&&(!k||neighbor(path.at(-1),i))){let r=walk([...path,i]);if(r)return r}return null}return walk([])}
levels.forEach(l=>{if(!l.words.every(w=>findPath(l.letters,w)))throw new Error('Invalid orchard')});
export function extend(path,i){if(path.at(-1)===i)return path;if(path.at(-2)===i)return path.slice(0,-1);if(path.includes(i)||path.length&&!neighbor(path.at(-1),i))return path;return [...path,i]}
export function wordAt(level,path){return path.map(i=>levels[level].letters[i]).join('')}
export function submit(s,path){let w=wordAt(s.level,path);return levels[s.level].words.includes(w)&&!s.found.includes(w)?{...s,found:[...s.found,w]}:s}
