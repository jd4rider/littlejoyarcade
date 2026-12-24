export const maps=[
 {rows:['D.B..','.#.#.','C...C','.###.','..C..'],energy:24},
 {rows:['D#..C','...#.','.#B..','C..#.','.#..C'],energy:27},
 {rows:['D..#C','.#...','C#B#.','...#.','..C..'],energy:28}
];
export function initial(level=0){let m=maps[level],tiles=m.rows.join('').split('');return {level,pos:tiles.indexOf('D'),cargo:0,energy:m.energy,done:[],turn:1,end:false,win:false}}
export const tiles=s=>maps[s.level].rows.join('').split('');
export function neighbors(s){let i=s.pos,t=tiles(s);return [[0,-1],[1,0],[0,1],[-1,0]].map(([x,y])=>[i%5+x,Math.floor(i/5)+y]).filter(([x,y])=>x>=0&&x<5&&y>=0&&y<5&&t[y*5+x]!=='#').map(([x,y])=>y*5+x)}
export function move(s,i){if(s.end||!neighbors(s).includes(i))return null;let t=tiles(s),n={...s,pos:i,energy:s.energy-1,done:s.done.slice()};if(t[i]==='B')n.cargo=3;if(t[i]==='C'&&n.cargo&&!n.done.includes(i)){n.done.push(i);n.cargo--}n.win=t[i]==='D'&&n.done.length===3;n.end=n.win||n.energy<=0;return n}
export function solution(level){let s=initial(level),q=[[s,[]]],seen=new Set();for(let k=0;k<q.length;k++){let [v,path]=q[k];if(v.win)return path;let key=[v.pos,v.cargo,v.done.slice().sort().join('.')].join(':');if(seen.has(key)||v.end)continue;seen.add(key);for(let i of neighbors(v)){let n=move(v,i);if(n)q.push([n,[...path,i]])}}return null}
