import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';
const neg=v=>v.map(x=>-x),str=v=>v.join(','),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
// Each tile has an orthonormal frame: right, down, outward normal.
// Folding across each connected edge rotates that frame by exactly 90 degrees.
function turn([r,d,n],i){return i===0?[neg(n),d,r]:i===1?[n,d,neg(r)]:i===2?[r,neg(n),d]:[r,n,neg(d)]}
export function foldable(cells){if(cells.length!==6)return false;let map=new Map(cells.map((c,i)=>[str(c),i]));if(map.size!==6)return false;let frames=new Map([[0,[[1,0,0],[0,1,0],[0,0,1]]]]),q=[0];while(q.length){let i=q.shift(),c=cells[i],f=frames.get(i);dirs.forEach(([dx,dy],k)=>{let j=map.get(str([c[0]+dx,c[1]+dy]));if(j===undefined)return;let next=turn(f,k);if(frames.has(j)){if(str(frames.get(j).flat())!==str(next.flat()))frames.set(-1,[])}else{frames.set(j,next);q.push(j)}})}if(frames.size!==6||frames.has(-1))return false;return new Set([...frames.values()].map(x=>str(x[2]))).size===6}
function normalize(cells){let minx=Math.min(...cells.map(c=>c[0])),miny=Math.min(...cells.map(c=>c[1]));return cells.map(([x,y])=>[x-minx,y-miny]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])}
function grow(r){let cells=[[0,0]];while(cells.length<6){let [x,y]=cells[Math.floor(r()*cells.length)],d=dirs[Math.floor(r()*4)],c=[x+d[0],y+d[1]];if(!cells.some(p=>str(p)===str(c)))cells.push(c)}return normalize(cells)}
const r=rng(5932),yes=[],no=[],seen=new Set();for(let i=0;i<3000&&(yes.length<12||no.length<12);i++){let cells=grow(r),key=cells.map(str).join(';');if(seen.has(key))continue;seen.add(key);let a=foldable(cells)?yes:no;if(a.length<12)a.push({cells,fold:foldable(cells)})}
export const levels=shuffled([...yes,...no],rng(236));if(levels.length!==24)throw Error('Could not find enough nets');
export const create=(level=0,score=0)=>({level,score,picked:null});export function choose(s,v){return s.picked!==null?s:{...s,picked:v,score:s.score+(levels[s.level].fold===v?1:0)}}
