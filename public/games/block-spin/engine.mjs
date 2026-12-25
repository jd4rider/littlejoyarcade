export const shapes=[
 [[0,0],[0,1],[0,2],[1,2]],
 [[0,0],[1,0],[1,1],[2,1]],
 [[0,0],[1,0],[2,0],[1,1],[1,2]],
 [[0,0],[0,1],[1,1],[1,2],[2,2]],
 [[0,0],[0,1],[1,0],[2,0],[2,1],[2,2]],
 [[0,0],[1,0],[2,0],[0,1],[0,2],[1,2]]
];
export function normalize(p){let a=Math.min(...p.map(v=>v[0])),b=Math.min(...p.map(v=>v[1]));return p.map(([x,y])=>[x-a,y-b]).sort((u,v)=>u[1]-v[1]||u[0]-v[0])}
export const rot=p=>normalize(p.map(([x,y])=>[-y,x]));export const mirror=p=>normalize(p.map(([x,y])=>[-x,y]));export const same=(a,b)=>JSON.stringify(normalize(a))===JSON.stringify(normalize(b));
export const levels=Array.from({length:18},(_,i)=>{let target=normalize(shapes[i%shapes.length]),canMirror=i>=9,source=target;if(canMirror&&i%2)source=mirror(source);for(let k=0;k<i%3+1;k++)source=rot(source);if(same(source,target))source=rot(source);if(same(source,target))source=mirror(source);return {target,source,canMirror:canMirror||same(rot(source),target)===false&&same(mirror(source),target)}})
export const create=(level=0)=>({level,p:levels[level].source,moves:0});export function apply(s,kind){return kind==='rotate'?{...s,p:rot(s.p),moves:s.moves+1}:kind==='mirror'&&levels[s.level].canMirror?{...s,p:mirror(s.p),moves:s.moves+1}:s}
export const won=s=>same(s.p,levels[s.level].target);
export function solution(s){let q=[[s,[]]],seen=new Set();while(q.length){let [x,p]=q.shift();if(won(x))return p;let key=JSON.stringify(x.p);if(seen.has(key))continue;seen.add(key);for(let v of ['rotate','mirror'])q.push([apply(x,v),[...p,v]])}return null}
