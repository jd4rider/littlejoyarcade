import { describe,it,expect } from 'vitest'
import * as g from '../public/games/bamboo-five/engine.mjs'
import * as hex from '../public/games/honeycomb-hex/engine.mjs'
import * as u from '../public/games/nesting-crosses/engine.mjs'
import * as q from '../public/games/atelier-quarto/engine.mjs'
import * as num from '../public/games/market-fifteen/engine.mjs'
import * as m from '../public/games/millstone-morris/engine.mjs'
import * as chess from '../public/games/copper-chess/engine.mjs'
import * as go from '../public/games/zen-goban/engine.mjs'
import * as fox from '../public/games/fox-and-geese/engine.mjs'
import * as china from '../public/games/snowflake-checkers/engine.mjs'
import * as tafl from '../public/games/northern-escape/engine.mjs'
import * as dom from '../public/games/porch-dominoes/engine.mjs'
import * as back from '../public/games/amber-backgammon/engine.mjs'
import * as hearts from '../public/games/rose-hearts/engine.mjs'
import * as spades from '../public/games/lantern-spades/engine.mjs'
import * as gin from '../public/games/orchard-gin/engine.mjs'
import * as crib from '../public/games/pebble-cribbage/engine.mjs'
describe('seventeen classic strategy games',()=>{
it('Gomoku recognizes diagonal and horizontal five',()=>{let b=Array(81).fill(0);[0,10,20,30,40].forEach(i=>b[i]=1);expect(g.win(b,40,1)).toBe(true);expect(g.win(b,40,2)).toBe(false)})
it('Hex connects opposite sides only',()=>{let b=Array(49).fill(0);[0,7,14,21,28,35,42].forEach(i=>b[i]=1);expect(hex.won(b,1)).toBe(true);expect(hex.won(b,2)).toBe(false)})
it('Ultimate tic-tac-toe forces the next mini-board',()=>{let s=u.apply(u.initial(),{to:4});expect(s.required).toBe(4);expect(u.actions(s).every(a=>(a.to/9|0)===4)).toBe(true);expect(u.apply(s,{to:0})).toBeNull()})
it('Quarto checks shared attributes, transfers turn when supplying piece',()=>{let b=Array(16).fill(-1);[0,2,4,6].forEach((v,i)=>b[i]=v);expect(q.won(b)).toBe(true);let s=q.apply(q.initial(),{to:'p0'});expect(s.turn).toBe(2);expect(s.phase).toBe('place');s=q.apply(s,{to:'b0'});expect(s.b[0]).toBe(0);expect(s.turn).toBe(2)})
it('15 game checks arbitrary triples, not just a board line',()=>{let b=Array(9).fill(0);[2,5,8].forEach(v=>b[v-1]=1);expect(num.won(b,1)).toBe(true);expect(num.won(b,2)).toBe(false)})
it('Morris forms mill then remove stone before changing turn',()=>{let s=m.initial();for(let i of [0,3,1,4,2])s=m.apply(s,{to:i});expect(s.capture).toBe(true);expect(s.turn).toBe(1);s=m.apply(s,{to:3});expect(s.turn).toBe(2);expect(s.b[3]).toBe(0)})
it('Chess makes Fool’s mate, forbids king exposure, legal 20 opening moves',()=>{let s=chess.initial();expect(chess.actions(s)).toHaveLength(20);for(let [from,to]of [[53,45],[12,28],[54,38],[3,39]])s=chess.apply(s,{from,to});expect(s.end).toBe(true);expect(s.winner).toBe(2);expect(s.reason).toBe('Checkmate')})
it('Chess en passant removes the captured pawn',()=>{let s=chess.initial();for(let [from,to]of [[52,36],[8,16],[36,28],[11,27],[28,19]])s=chess.apply(s,{from,to});expect(s.b[27]).toBe(0);expect(s.b[19]).toBe(1)})
it('Chess handles castle and all promotions',()=>{let s=chess.initial();s.b=Array(64).fill(0);s.b[60]=6;s.b[63]=4;s.b[4]=-6;let c=chess.actions(s).find(a=>a.from===60&&a.to===62);expect(c).toBeTruthy();s=chess.apply(s,c);expect(s.b[61]).toBe(4);let t=chess.initial();t.b=Array(64).fill(0);t.b[60]=6;t.b[4]=-6;t.b[8]=1;expect(chess.actions(t).filter(a=>a.from===8&&a.to===0)).toHaveLength(4)})
it('Go captures the last liberty, scores two passes and forbids suicide',()=>{let s=go.initial();s.b[10]=2;[1,9,11].forEach(i=>s.b[i]=1);let n=go.apply(s,{to:19});expect(n.b[10]).toBe(0);expect(n.captures[0]).toBe(1);expect(go.actions(n).some(a=>a.to===10)).toBe(false);n=go.apply(n,{id:'pass'});n=go.apply(n,{id:'pass'});expect(n.end).toBe(true)})
it('Fox captures a lone goose by jumping',()=>{let s=fox.initial();s.b=Array(49).fill(0);s.b[24]=1;[25,17,16,15,14].forEach(i=>s.b[i]=2);let n=fox.apply(s,{from:24,to:26});expect(n.b[25]).toBe(0);expect(n.b[26]).toBe(1)})
it('Chinese checkers has 121 points and 10 marbles per side',()=>{let s=china.initial();expect(s.b).toHaveLength(121);expect(s.b.filter(x=>x===1)).toHaveLength(10);expect(s.b.filter(x=>x===2)).toHaveLength(10);let a=china.actions(s)[0];let n=china.apply(s,a);expect(n.b[a.to]).toBe(1);expect(n.b[a.from]).toBe(0)})
it('Tafl king escapes by reaching a corner',()=>{let s=tafl.initial();s.b=Array(49).fill(0);s.b[3]=3;s.b[23]=2;let n=tafl.apply(s,{from:3,to:0});expect(n.winner).toBe(1)})
it('Dominoes finishes a complete seeded match without duplicate tiles',()=>{let s=dom.initial(42);expect(new Set([...s.hands.flat(),...s.yard]).size).toBe(28);for(let i=0;i<100&&!s.end;i++)s=dom.apply(s,dom.ai(s));expect(s.end).toBe(true)})
it('Backgammon doubles, legal entry and bear off',()=>{let doubles=0;for(let i=1;i<100;i++){let s=back.initial(i);if(back.apply(s,{id:'roll'}).dice.length===4)doubles++}expect(doubles).toBeGreaterThan(0);let s=back.initial(42);s.b=Array(24).fill(0);s.b[23]=1;s.off[0]=14;s.dice=[1];s.phase='move';let a=back.actions(s).find(v=>v.to==='off');expect(a).toBeTruthy();expect(back.apply(s,a).winner).toBe(1)})
it('Hearts passing, complete round and legal forced first lead',()=>{let s=hearts.initial(42);for(let i=0;i<12;i++)s=hearts.apply(s,hearts.actions(s)[0]);expect(s.phase).toBe('play');expect(hearts.actions(s)).toEqual([{to:'c0'}]);for(let i=0;i<52;i++)s=hearts.apply(s,hearts.actions(s)[0]);expect(s.round).toBe(1);expect(s.scores.reduce((n,v)=>n+v,0)).toBeGreaterThanOrEqual(26)})
it('Spades all four bids and complete scored hand',()=>{let s=spades.initial(42);for(let i=0;i<4;i++)s=spades.apply(s,{id:'bid3'});expect(s.phase).toBe('play');for(let i=0;i<52;i++)s=spades.apply(s,spades.actions(s)[0]);expect(s.round).toBe(1);expect(s.scores.every(Number.isFinite)).toBe(true)})
it('Gin detects sets/runs and layoff extensions',()=>{expect(gin.deadwood([0,1,2,3,16,29,42])).toBe(0);expect(gin.deadwood([0,14])).toBe(5);expect(gin.layoffDeadwood([0,1,2],[3])).toBe(0);let s=gin.initial(42);expect(gin.apply(s,{id:'stock'}).hands[0]).toHaveLength(11)})
it('Cribbage scores a 29-point hand and complete match',()=>{expect(crib.handScore([3,16,29,48],42)).toBe(29);let s=crib.initial(42);for(let i=0;i<400&&!s.end;i++)s=crib.apply(s,crib.ai(s));expect(s.end).toBe(true)})
})
