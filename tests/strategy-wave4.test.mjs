import {describe,it,expect} from 'vitest';
import {boards,advance,bot} from '../public/games/strategy-wave4-kit/boards.mjs';
import {cardGames,applyCard,cardHint} from '../public/games/strategy-wave4-kit/cards.mjs';
describe('Wave 4 strategy legal matches',()=>{
 for(let [id,g] of Object.entries(boards))it(id+' has legal start, real moves, rejection and terminal outcomes',()=>{
  let s=g.create(),moves=g.moves(s);expect(moves.length).toBeGreaterThan(0);
  expect(advance(g,s,{f:123456,t:-1})).toBeNull();
  for(let a of moves)expect(advance(g,s,a)).toBeTruthy();
  let i=0;const rng=()=>((i++*7919)%10007)/10007;
  for(let j=0;j<400&&!s.winner;j++){
   const a=bot(g,s,0,rng);expect(a).toBeTruthy();const t=advance(g,s,a);expect(t).toBeTruthy();expect(t).not.toEqual(s);s=t;
  }
  expect([1,2,3]).toContain(s.winner)
 })
 it('breakthrough wins reaching opposite rank',()=>{const g=boards['willow-breakthrough'];let s=g.create();s.b.fill(0);s.b[6]=1;s.b[35]=2;expect(advance(g,s,{f:6,t:0}).winner).toBe(1)})
 it('four-sun square wins',()=>{const g=boards['four-suns-teeko'];let s=g.create();s.b[0]=s.b[1]=s.b[5]=1;s.placed[1]=3;expect(advance(g,s,{f:-1,t:6}).winner).toBe(1)})
 it('amazon must plant after sliding',()=>{const g=boards['ivy-amazons'],s=g.create(),t=advance(g,s,g.moves(s)[0]);expect([t.turn,t.phase]).toEqual([1,'plant']);let n=advance(g,t,g.moves(t)[0]);expect([n.turn,n.phase]).toEqual([2,'move']);expect(n.b.filter(x=>x===4)).toHaveLength(1)})
 it('konane removes exactly the jumped enemy',()=>{const g=boards['lava-konane'],s=g.create(),a=g.moves(s)[0],t=advance(g,s,a);expect(t.b[a.j]).toBe(0);expect(t.b[a.t]).toBe(1);expect(t.b[a.f]).toBe(0)})
 it('wallrace consumes a hedge only if paths remain',()=>{const g=boards['garden-wallrace'],s=g.create(),a=g.moves(s).find(x=>x.wall);let t=advance(g,s,a);expect(t.stock[1]).toBe(2);expect(t.walls).toContain(a.wall);expect(advance(g,t,a)).toBeNull()})
});
describe('Wave 4 compact card challenges',()=>{
 for(let [id,g]of Object.entries(cardGames))it(id+' has a verified full legal solution and rejects invalid move',()=>{let s=g.create(),solution=cardHint(g,s,50000);expect(solution?.length).toBeGreaterThan(0);expect(applyCard(g,s,{f:'none',t:'none'})).toBeNull();for(let a of solution){expect(g.moves(s)).toContainEqual(a);s=applyCard(g,s,a);expect(s).toBeTruthy()}expect(s.won).toBe(true);expect(applyCard(g,s,solution[0])).toBeNull()})
});
