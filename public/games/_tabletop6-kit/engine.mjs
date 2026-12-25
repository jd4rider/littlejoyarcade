import {boardModes,initBoard,legalBoard,stepBoard,boardScore,opp} from './board.mjs';
import {initCard,legalCard,stepCard,cardScore,suit,rank} from './cards.mjs';
export const initial=(g,level=0,seed=20261225)=>boardModes.includes(g.mode)?initBoard(g.mode,level,seed):initCard(g.mode,level,seed);
export const legal=s=>boardModes.includes(s.mode)?legalBoard(s):legalCard(s);
export const step=(s,a)=>boardModes.includes(s.mode)?stepBoard(s,a):stepCard(s,a);
const score=(s,p)=>boardModes.includes(s.mode)?boardScore(s,p):cardScore(s,p);
function value(c){let r=rank(c);return r===13?0:r===2?-2:r>=10?10:r}
export function bot(s){let a=legal(s);if(!a.length)return null;let p=s.turn;
 if(s.mode==='golf'){if(s.phase==='reveal')return a[0];if(s.phase==='draw')return a.find(x=>x.from==='waste'&&value(s.waste.at(-1))<=4)||a.find(x=>x.from==='stock')||a[0];if(value(s.drawn)>6){let x=a.find(x=>x.kind==='dropflip');if(x)return x}let h=a.find(x=>x.kind==='replace'&&!s.shown[p][x.i]);return h||a.filter(x=>x.kind==='replace').sort((x,y)=>value(s.grids[p][y.i])-value(s.grids[p][x.i]))[0]||a[0]}
 if(s.mode==='whist'){const v=c=>rank(c)===1?14:rank(c),lead=s.trick[0]?.c;const choose=a.map(x=>({x,c:s.hands[p][x.i]}));if(lead){const tv=c=>(suit(c)===s.trump?100:suit(c)===suit(lead)?50:0)+v(c),wins=choose.filter(t=>tv(t.c)>tv(lead)).sort((x,y)=>tv(x.c)-tv(y.c));if(wins.length)return wins[0].x}choose.sort((x,y)=>(suit(x.c)===s.trump?20:0)+v(x.c)-(suit(y.c)===s.trump?20:0)-v(y.c));return choose[0].x}
 let best=-Infinity,pick=a[0];for(let i=0;i<a.length;i++){let x=a[i],n=step(s,x);if(!n)continue;let v=score(n,p);
  if(s.mode==='scopa')v+=x.take?.length||0;
  if(x.caps?.length)v+=x.caps.length*2;
  if(s.mode==='pyramid'&&x.to)v+=Number(x.to.split(',')[0])*2+(x.kind==='raise'?2:0);
  if(s.mode==='floe'&&x.to)v+=(s.fish[x.to]||0)*.2;
  if(s.mode==='pente'||s.mode==='yavalath'){let[r,c]=x.to.split(',').map(Number),mid=s.mode==='pente'?4:0;v-=.03*(Math.abs(r-mid)+Math.abs(c-mid));for(const [dr,dc]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]])if(s.b[(r+dr)+','+(c+dc)]===p)v+=.25}
  // Stable tie-breaking varies with the turn to avoid repetitive first choices.
  v+=((Math.imul(i+11,1103515245)^Math.imul(s.ply+1,12345))>>>0)%101/10000;
  if(v>best){best=v;pick=x}
 }return pick
}
export function load(storage,g){try{let v=JSON.parse(storage.getItem('lja:'+g.id+':v1'));if(v?.state?.mode!==g.mode||![1,2].includes(v.state.turn)||!Number.isInteger(v.level)||v.level<0||v.level>2||!Number.isFinite(v.state.ply))return null;legal(v.state);return v}catch{return null}}
export function hintMove(s){const a=legal(s);if(s.mode==='yukon'&&s.level>0&&s.cols[0].includes('C1')){const tail=a.find(x=>x.kind==='tail'&&x.ci===0&&x.j===1&&x.i===(s.level===1?5:4));if(tail)return tail}if(s.mode==='monte'){const pair=a.find(x=>x.kind==='pair'&&['CD','HS'].includes([suit(s.grid[x.i]),suit(s.grid[x.j])].sort().join('')));if(pair)return pair}if(s.mode==='fourteen'){const pair=a.find(x=>x.kind==='pair'&&Math.floor(x.i/6)===Math.floor(x.j/6));if(pair)return pair}return a.find(x=>['found','low','high','pair'].includes(x.kind))??a[0]??null}
