import {boardModes,initBoard,legalBoard,stepBoard,boardScore} from './board.mjs';import {initCard,legalCard,stepCard,cardScore,rank,suit} from './cards.mjs';
export const initial=(g,level=0,seed=20261225)=>boardModes.includes(g.mode)?initBoard(g.mode,level,seed):initCard(g.mode,level,seed),legal=s=>boardModes.includes(s.mode)?legalBoard(s):legalCard(s),step=(s,a)=>boardModes.includes(s.mode)?stepBoard(s,a):stepCard(s,a);
export function bot(s){let a=legal(s);if(!a.length)return null;let p=s.turn;
 if(s.mode==='fish'){return [...a].sort((x,y)=>s.hands[p].filter(c=>rank(c)===y.r).length-s.hands[p].filter(c=>rank(c)===x.r).length)[0]}
 if(s.mode==='briscola'){const v=c=>({1:14,3:13,13:12,12:11,11:10}[rank(c)]||rank(c)),tr=suit(s.trump),lead=s.trick[0]?.c;
 let arr=a.map(x=>({x,c:s.hands[p][x.i]}));if(lead){let t=c=>(suit(c)===tr?100:suit(c)===suit(lead)?50:0)+v(c);let w=arr.filter(x=>t(x.c)>t(lead)).sort((x,y)=>t(x.c)-t(y.c));if(w.length&&v(lead)>=10)return w[0].x}
 return arr.sort((x,y)=>(suit(x.c)===tr?20:0)+v(x.c)-(suit(y.c)===tr?20:0)-v(y.c))[0].x}
 if(s.mode==='durak'){let playable=a.filter(x=>x.i!==undefined);if(!playable.length)return a[0];if(s.phase==='attack'&&s.table.length>=2){let end=a.find(x=>x.kind==='end');if(end)return end}return playable.sort((x,y)=>{let v=c=>(suit(c)===suit(s.trump)?20:0)+(rank(c)===1?14:rank(c));return v(s.hands[p][x.i])-v(s.hands[p][y.i])})[0]}
 if(s.mode==='sevens')return [...a].sort((x,y)=>Math.abs(rank(s.hands[p][y.i])-7)-Math.abs(rank(s.hands[p][x.i])-7))[0];
 if(s.mode==='pattern'&&a.some(x=>x.kind==='move'))a=a.filter(x=>x.kind==='move');
 let best=-Infinity,pick=a[0];for(let i=0;i<a.length;i++){let x=a[i],n=step(s,x);if(!n)continue;let v=(boardModes.includes(s.mode)?boardScore(n,p):cardScore(n,p));if(x.enemy?.length)v+=x.enemy.length;if(s.mode==='havannah'||s.mode==='achi'){let [r,c]=x.to?.split(',').map(Number)||[0,0],mid=s.mode==='achi'?1:0;v-=.03*(Math.abs(r-mid)+Math.abs(c-mid));for(const[dr,dc]of [[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]])if(s.b[(r+dr)+','+(c+dc)]===p)v+=.15}if(s.mode==='summit'&&x.kind==='build')v+=.1*s.height[x.to];if(s.mode==='pattern'&&x.to){let [r]=x.to.split(',').map(Number);v+=.03*(p===1?4-r:r)}
 v+=(((Math.imul(i+11,1103515245)^Math.imul(s.ply+1,12345))>>>0)%101)/10000;if(v>best){best=v;pick=x}}return pick}
export function hintMove(s){const a=legal(s);return a.find(x=>x.kind==='found')??a.find(x=>x.kind==='draw'||x.kind==='recycle'||x.kind==='redeal')??a[0]??null}
export function load(storage,g){try{let v=JSON.parse(storage.getItem('lja:'+g.id+':v1'));if(v?.state?.mode!==g.mode||![1,2].includes(v.state.turn)||!Number.isInteger(v.level)||v.level<0||v.level>2||!Number.isFinite(v.state.ply))return null;legal(v.state);return v}catch{return null}}
