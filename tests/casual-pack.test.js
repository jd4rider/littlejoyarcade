import {test} from 'vitest'
import assert from 'node:assert/strict';
import * as pairs from '../public/games/postcard-pairs/engine.mjs';
import * as mines from '../public/games/pocket-mines/engine.mjs';
import * as nook from '../public/games/number-nook/engine.mjs';
import * as frogs from '../public/games/garden-hoppers/engine.mjs';
import * as orchard from '../public/games/word-orchard/engine.mjs';
import * as sudoku from '../public/games/starlight-sudoku/engine.mjs';
import * as buttonsGame from '../public/games/button-boutique/engine.mjs';
import * as jelly from '../public/games/jelly-jigsaw/engine.mjs';
import * as crossword from '../public/games/sunday-crossword/engine.mjs';
import * as anagram from '../public/games/anagram-attic/engine.mjs';
test('ten casual rules and puzzle regressions',()=>{
for(let n of [4,6]){let s=pairs.create(9,n);while(s.matched.length<s.cards.length){let i=s.cards.findIndex((_,i)=>!s.matched.includes(i));let j=s.cards.findIndex((v,j)=>j!==i&&v===s.cards[i]);s=pairs.flip(pairs.flip(s,i),j)}assert.equal(s.turns,n*n/2)}
for(let n of [6,8])for(let i=0;i<n*n;i++){let s=mines.reveal(mines.create(i,n),i);assert.ok(!s.lost&&s.seen.includes(i));assert.ok(!s.mines.some(j=>j===i||mines.around(i,n).includes(j)));for(let j=0;j<n*n;j++)if(!s.mines.includes(j))s=mines.reveal(s,j);assert.ok(mines.won(s))}
assert.deepEqual(nook.merge([2,2,2,2]),{out:[4,4,0,0],points:8});assert.deepEqual(nook.merge([2,2,4,0]),{out:[4,4,0,0],points:4});assert.ok(nook.stuck({tiles:[2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]}));let game=nook.create(8);for(let d of ['left','up','down','right']){let next=nook.slide(game,d);assert.ok(next.score>=game.score);game=next}
let f=frogs.create('pocket');f=frogs.jump(f,16,18);assert.equal(f.pegs.length,2);f=frogs.jump(f,18,32);assert.deepEqual(f.pegs,[32]);assert.equal(frogs.undo(f).pegs.length,2);assert.equal(frogs.options(frogs.create()).length,4);
console.log('First four: all deterministic game logic checks passed');
for(let level=0;level<orchard.levels.length;level++){let state={level,found:[]};for(let w of orchard.levels[level].words){let path=orchard.findPath(orchard.levels[level].letters,w);assert.ok(path);assert.equal(new Set(path).size,path.length);assert(path.slice(1).every((i,k)=>orchard.neighbor(path[k],i)));state=orchard.submit(state,path)}assert.equal(state.found.length,4)}
for(let n of [4,6,9])for(let k=0;k<8;k++){let s=sudoku.create(k,n);assert.equal(sudoku.countSolutions(s.given,n),1);for(let i=0;i<n*n;i++)assert.ok(!sudoku.peers(i,n).some(j=>s.solution[j]===s.solution[i]));assert.ok(!sudoku.won(s));s.board=[...s.solution];assert.ok(sudoku.won(s))}
for(let i=0;i<100;i++){let s=buttonsGame.create(i),set=buttonsGame.sets(s.cards)[0];assert.ok(set);assert.equal(new Set(s.cards).size,9);assert.ok(buttonsGame.isSet(set.map(i=>s.cards[i])));assert.equal(buttonsGame.check(s,set).score,1)}
for(let level=0;level<4;level++)for(let n of [3,4]){let s=jelly.create(7,level,n);for(let i=0;i<n*n;i++){let j=s.tiles.indexOf(i);s=jelly.swap(s,i,j)}assert.ok(jelly.won(s));assert.ok(!jelly.won(jelly.undo(s)))}
for(let level=0;level<crossword.puzzles.length;level++){let s=crossword.create(level);crossword.puzzles[level].entries.forEach((e,k)=>e.cells.forEach(i=>s=crossword.put(s,k,i,crossword.puzzles[level].answer[i])));assert.ok(crossword.won(s))}
for(let level=0;level<anagram.puzzles.length;level++){let s=anagram.create(level,42);for(let char of anagram.puzzles[level][0])s=anagram.select(s,s.tiles.findIndex((v,i)=>v===char&&!s.chosen.includes(i)));assert.ok(s.solved)}
console.log('Remaining six: deterministic logic checks passed');
})
