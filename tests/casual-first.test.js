import {test} from 'vitest'
import assert from 'node:assert/strict';
import * as pairs from '../public/games/postcard-pairs/engine.mjs';
import * as mines from '../public/games/pocket-mines/engine.mjs';
import * as nook from '../public/games/number-nook/engine.mjs';
import * as frogs from '../public/games/garden-hoppers/engine.mjs';
test('casual-first game rule regressions',()=>{
for(let n of [4,6]){let s=pairs.create(9,n);while(s.matched.length<s.cards.length){let i=s.cards.findIndex((_,i)=>!s.matched.includes(i));let j=s.cards.findIndex((v,j)=>j!==i&&v===s.cards[i]);s=pairs.flip(pairs.flip(s,i),j)}assert.equal(s.turns,n*n/2)}
for(let n of [6,8])for(let i=0;i<n*n;i++){let s=mines.reveal(mines.create(i,n),i);assert.ok(!s.lost&&s.seen.includes(i));assert.ok(!s.mines.some(j=>j===i||mines.around(i,n).includes(j)));for(let j=0;j<n*n;j++)if(!s.mines.includes(j))s=mines.reveal(s,j);assert.ok(mines.won(s))}
assert.deepEqual(nook.merge([2,2,2,2]),{out:[4,4,0,0],points:8});assert.deepEqual(nook.merge([2,2,4,0]),{out:[4,4,0,0],points:4});assert.ok(nook.stuck({tiles:[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]}));let game=nook.create(8);for(let d of ['left','up','down','right']){let next=nook.slide(game,d);assert.ok(next.score>=game.score);game=next}
let f=frogs.create('pocket');f=frogs.jump(f,16,18);assert.equal(f.pegs.length,2);f=frogs.jump(f,18,32);assert.deepEqual(f.pegs,[32]);assert.equal(frogs.undo(f).pegs.length,2);assert.equal(frogs.options(frogs.create()).length,4);
console.log('First four: all deterministic game logic checks passed');
})
