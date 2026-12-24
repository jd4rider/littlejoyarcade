export const maps=[
 {rows:['S...*','..T#.','*..T.','.#...','.T.*E'],budget:18},
 {rows:['S#.*.','..T..','T#T#.','*....','...*E'],budget:18},
 {rows:['S.T#*','..T..','#*T#.','...T.','..*#E'],budget:20}
];
export const terrain=s=>maps[s.level].rows.join('').split('');
export function initial(level=0){let t=maps[level].rows.join('').split('');return {level,pos:t.indexOf('S'),steps:maps[level].budget,seen:[],turn:1,end:false,win:false}}
export function neighbors(s){let x=s.pos%5,y=s.pos/5|0,t=terrain(s);let dx=y%2?1:-1;return [[x-1,y],[x+1,y],[x,y-1],[x+dx,y-1],[x,y+1],[x+dx,y+1]].filter(([x,y])=>x>=0&&x<5&&y>=0&&y<5&&t[y*5+x]!=='#').map(([x,y])=>y*5+x)}
export function move(s,i){if(s.end||!neighbors(s).includes(i))return null;let t=terrain(s),cost=t[i]==='T'?2:1;if(cost>s.steps)return null;let n={...s,pos:i,steps:s.steps-cost,seen:s.seen.slice()};if(t[i]==='*'&&!n.seen.includes(i))n.seen.push(i);n.win=t[i]==='E'&&n.seen.length===3;n.end=n.win||n.steps===0||neighbors(n).every(j=>(t[j]==='T'?2:1)>n.steps);return n}
export function solution(level){let s=initial(level),q=[[s,[]]],best=new Map();while(q.length){q.sort((a,b)=>b[0].steps-a[0].steps);let [v,path]=q.shift();if(v.win)return path;let key=v.pos+':'+v.seen.slice().sort().join('.');if(v.end||(best.get(key)??-1)>=v.steps)continue;best.set(key,v.steps);for(let i of neighbors(v)){let n=move(v,i);if(n)q.push([n,[...path,i]])}}return null}
