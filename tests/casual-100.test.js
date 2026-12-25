import {describe,it,expect} from 'vitest'
import * as ladder from '../public/games/letter-bridge/engine.mjs'
import * as cipher from '../public/games/cipher-lantern/engine.mjs'
import * as odd from '../public/games/odd-one-shelf/engine.mjs'
import * as vowel from '../public/games/vowel-voyage/engine.mjs'
import * as hue from '../public/games/hue-harbor/engine.mjs'
import * as clock from '../public/games/clock-cabin/engine.mjs'
import * as diff from '../public/games/sunny-differences/engine.mjs'
import * as hunt from '../public/games/curio-hunt/engine.mjs'
import * as target from '../public/games/target-teahouse/engine.mjs'
import * as frac from '../public/games/fraction-garden/engine.mjs'
import * as fold from '../public/games/folding-fables/engine.mjs'
import * as pat from '../public/games/pattern-pantry/engine.mjs'
import * as spin from '../public/games/block-spin/engine.mjs'
import * as det from '../public/games/detective-desk/engine.mjs'
import * as curtain from '../public/games/curtain-call/engine.mjs'
import * as atlas from '../public/games/atlas-stamps/engine.mjs'
describe('Second casual game pack: original puzzles and rules',()=>{
it('every ladder has a legal one-letter solution',()=>{for(let [i,l] of ladder.levels.entries()){let p=ladder.path(l);expect(p).toBeTruthy();let s=ladder.create(i);for(let w of p.slice(1))s=ladder.choose(s,w);expect(s.steps.at(-1)).toBe(l.target)}})
it('every substitution cipher decodes uniquely by its key',()=>{for(let i=0;i<cipher.phrases.length;i++){let s=cipher.create(i);for(let j=0;j<28&&!cipher.solved(s);j++)s=cipher.hint(s);expect(cipher.solved(s)).toBe(true);expect(new Set(Object.values(s.guess)).size).toBe(Object.keys(s.guess).length)}})
it('category rounds score one correct choice exactly once',()=>{for(let [i,l] of odd.levels.entries()){expect(l.items).toContain(l.odd);let s=odd.choose(odd.create(i),l.odd);expect(s.score).toBe(1);expect(odd.choose(s,l.odd)).toEqual(s)}})
it('vowel phrases reveal valid solutions and retain consonants',()=>{for(let [i,l] of vowel.levels.entries()){let s=vowel.create(i);for(let v of l.answer)if('AEIOU'.includes(v))s=vowel.fill(s,v);expect(vowel.won(s)).toBe(true)}})
it('all shade puzzles can be sorted by swaps',()=>{for(let i=0;i<hue.palettes.length;i++)for(let n of [6,10]){let s=hue.create(i,n);expect(hue.won(s)).toBe(false);for(let j=0;j<n;j++)if(s.tiles[j]!==j+1)s=hue.swap(hue.swap(s,j),s.tiles.indexOf(j+1));expect(hue.won(s)).toBe(true)}})
it('analog clock controls reach every target time and wrap',()=>{for(let [i,l] of clock.levels.entries()){let s=clock.create(i);for(let j=0;j<12&&s.h!==l[0];j++)s=clock.adjust(s,'h',1);for(let j=0;j<12&&s.m!==l[1];j++)s=clock.adjust(s,'m',5);expect(clock.won(s)).toBe(true)}expect(clock.adjust(clock.create(),'m',-5).m).toBe(55)})
it('difference scenes have three distinct actual changes',()=>{for(let i=0;i<diff.themes.length;i++){let s=diff.create(i);expect(new Set(s.changed).size).toBe(3);for(let j of s.changed){expect(diff.themes[i][1][j]).not.toBe(diff.themes[i][2][j]);s=diff.find(s,j)}expect(diff.won(s)).toBe(true)}})
it('every hidden object appears once and collection can complete',()=>{for(let i=0;i<hunt.rooms.length;i++){let s=hunt.create(i);expect(new Set(s.items).size).toBe(12);for(let v of s.targets){expect(s.items).toContain(v);s=hunt.find(s,v)}expect(hunt.won(s)).toBe(true)}})
it('all arithmetic orders are solvable with exact operations',()=>{for(let [i,l] of target.levels.entries()){expect(Number.isFinite(l.target)).toBe(true);let s=target.pick(target.create(i),0);for(let j=1;j<l.cards.length;j++)s=target.pick(target.operator(s,l.ops[j-1]),j);expect(target.won(s)).toBe(true);expect(target.undo(s).used.length).toBe(l.cards.length-1)}})
it('fraction rounds have exactly one equivalent answer',()=>{for(let [i,l] of frac.levels.entries()){let answers=l.options.map((_,j)=>j).filter(j=>frac.correct(l,j));expect(answers.length).toBe(1);expect(frac.choose(frac.create(i),answers[0]).score).toBe(1)}})
it('cube folding distinguishes normal uniqueness and overlap',()=>{expect(fold.foldable([[1,0],[0,1],[1,1],[2,1],[1,2],[1,3]])).toBe(true);expect(fold.foldable([[0,0],[1,0],[2,0],[3,0],[4,0],[5,0]])).toBe(false);expect(fold.foldable([[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]])).toBe(false);expect(fold.levels.filter(x=>x.fold).length).toBe(12);for(let [i,l] of fold.levels.entries())expect(fold.choose(fold.create(i),l.fold).score).toBe(1)})
it('pattern options include one declared correct answer',()=>{for(let [i,l] of pat.levels.entries()){expect(l.options.filter(v=>v===l.right).length).toBe(1);expect(pat.choose(pat.create(i),l.right).score).toBe(1)}})
it('all rotational pieces can be transformed into their target',()=>{for(let i=0;i<spin.levels.length;i++){let s=spin.create(i),p=spin.solution(s);expect(p).toBeTruthy();expect(p.length).toBeGreaterThan(0);for(let move of p)s=spin.apply(s,move);expect(spin.won(s)).toBe(true)}})
it('each detective case has exactly one matching profile',()=>{for(let [i,l] of det.levels.entries()){let opts=l.people.map((_,j)=>j).filter(j=>det.matches(l,j));expect(opts.length).toBe(1);expect(det.choose(det.create(i),opts[0]).score).toBe(1)}})
it('every theater seating puzzle is solvable and rejects collisions or blocked seats',()=>{for(let [i,l] of curtain.levels.entries()){let sol=curtain.solution(l);expect(sol).toBeTruthy();let s=curtain.create(i);let blocked=l.blocked[0];expect(curtain.place(s,Math.floor(blocked/curtain.COLS),blocked%curtain.COLS)).toEqual(s);for(let j=0;j<sol.length;j++){expect(s.selected).toBe(j);s=curtain.place(s,sol[j].r,sol[j].start)}expect(curtain.won(s)).toBe(true);expect(new Set(curtain.occupiedSeats(l,s.placements)).size).toBe(l.groups.reduce((n,g)=>n+g.size,0));expect(curtain.won(curtain.undo(s))).toBe(false);expect(curtain.won(curtain.remove(s,0))).toBe(false)}})
it('every geography round has one answer and a flag illustration',()=>{for(let [i,l] of atlas.levels.entries()){expect(l.options.filter(v=>v===l.answer).length).toBe(1);expect(l.flag.length).toBeGreaterThan(20);expect(atlas.choose(atlas.create(i),l.answer).score).toBe(1)}})
})
