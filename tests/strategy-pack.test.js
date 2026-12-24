import { describe,it,expect } from 'vitest'
import * as reversi from '../public/games/meadow-reversi/engine.mjs'
import * as checkers from '../public/games/acorn-checkers/engine.mjs'
import * as squares from '../public/games/garden-squares/engine.mjs'
import * as nim from '../public/games/river-stones/engine.mjs'
import * as klondike from '../public/games/postcard-solitaire/engine.mjs'
import * as freecell from '../public/games/orchard-freecell/engine.mjs'
import { suit } from '../public/games/postcard-solitaire/cards.mjs'
import * as fleet from '../public/games/harbor-fleet/engine.mjs'
import * as farm from '../public/games/cabbage-patch/engine.mjs'
import * as cafe from '../public/games/cafe-caravan/engine.mjs'
import * as trail from '../public/games/tiny-trail/engine.mjs'
describe('strategy pack',()=>{
 it('reversi follows sandwiched moves and completes a game',()=>{let s=reversi.initial();expect(reversi.legal(s.b,1)).toHaveLength(4);expect(reversi.move(s,0)).toBeNull();for(let i=0;i<70&&!s.end;i++)s=reversi.move(s,reversi.choose(s));expect(s.end).toBe(true)})
 it('checkers requires chained jumps and crowns',()=>{let s=checkers.initial();expect(checkers.legal(s)).toHaveLength(7);let b=Array(64).fill(0);b[42]=1;b[35]=2;b[21]=2;s={b,turn:1,chain:-1,end:false};expect(checkers.legal(s)[0].capture).toBe(35);s=checkers.move(s,42,28);expect(s.chain).toBe(28);s=checkers.move(s,28,14);expect(s.end).toBe(true);let cc=Array(64).fill(0);cc[10]=1;cc[40]=2;expect(checkers.move({b:cc,turn:1,chain:-1,end:false},10,1).b[1]).toBe(3)})
 it('dots and boxes grants a bonus turn for a closed square',()=>{let s=squares.initial();expect(squares.edges(s)).toHaveLength(40);for (const [k,i]of [['h',0],['h',4],['v',0],['v',1]])s=squares.move(s,k,i);expect(s.boxes[0]).toBe(2);expect(s.turn).toBe(2);while(!s.end){let m=squares.choose(s);s=squares.move(s,m.k,m.i)}expect(s.boxes.filter(Boolean)).toHaveLength(16)})
 it('Nim AI plays zero XOR whenever possible',()=>{for(let i=0;i<3;i++){let s=nim.initial(i);while(!s.end){let n=nim.move(s,...nim.choose(s));expect(n).not.toBeNull();if(s.p.reduce((a,b)=>a^b,0)!==0)expect(n.p.reduce((a,b)=>a^b,0)).toBe(0);s=n}}})
 for(const [name,e]of [['Klondike',klondike],['FreeCell',freecell]])it(name+' calm deal has a complete solution',()=>{let s=e.initial(),n=0;while(!s.end&&n++<500){let moved=false;for(let i=0;i<s.cols.length;i++){let j=s.cols[i].length-1;if(j<0)continue;let v=e.move(s,{type:'col',i,j},{type:'foundation',i:suit(s.cols[i][j])});if(v){s=v;moved=true;break}}if(!moved&&e===klondike){if(s.waste.length){let v=e.move(s,{type:'waste'},{type:'foundation',i:suit(s.waste.at(-1))});if(v){s=v;continue}}s=e.draw(s);expect(s).not.toBeNull()}else if(!moved)throw Error('stalled')}expect(s.end).toBe(true)})
 it('FreeCell holds only one card per reserve',()=>{let s=freecell.initial(false,123),n=freecell.move(s,{type:'col',i:0,j:s.cols[0].length-1},{type:'free',i:0});expect(n.free[0]).toBe(s.cols[0].at(-1));expect(freecell.move(n,{type:'col',i:1,j:s.cols[1].length-1},{type:'free',i:0})).toBeNull()})
 it('fleet placement and a complete search win',()=>{for(let i=0;i<500;i++)expect(fleet.layout(i).filter(Boolean)).toHaveLength(11);let s=fleet.initial(123);while(!s.end){let i=s.turn===1?s.boards[1].findIndex((v,i)=>v&&!s.visited[1][i]):fleet.choose(s);s=fleet.search(s,i)}expect(s.winner).toBe(1)})
 it('garden harvest goal is achievable',()=>{let s=farm.initial();while(!s.end){for(let i=0;i<6;i++)s=farm.harvest(s,i)||s;for(let i=0;i<6;i++)if(s.day+2<=12)s=farm.plant(s,i,0)||s;for(let i=0;i<6;i++)s=farm.water(s,i)||s;s=farm.nextDay(s)}expect(s.coins).toBeGreaterThanOrEqual(60)})
 for(const [name,e]of [['Cafe Caravan',cafe],['Tiny Trail',trail]])for(let i=0;i<3;i++)it(name+' map '+(i+1)+' has a winning route',()=>{let path=e.solution(i);expect(path).not.toBeNull();let s=e.initial(i);for(let j of path)s=e.move(s,j);expect(s.win).toBe(true)})
})
