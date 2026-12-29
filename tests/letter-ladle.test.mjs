import {describe,it,expect} from 'vitest'
import {LEVELS,fresh,allCells,cellsFor,canMake,tryWord,revealHint,revealed,restoreRound,complete,extendPath,wordFor,shuffled} from '../public/games/letter-ladle/engine.mjs'
describe('Letter Ladle',()=>{
 for(const l of LEVELS)it('makes a connected, unambiguous, solvable '+l.name+' recipe',()=>{
  expect(l.words.length).toBeGreaterThanOrEqual(4);expect(l.width).toBeLessThanOrEqual(8);expect(l.height).toBeLessThanOrEqual(8)
  const map=new Map(), dirs=new Map(),connected=new Set([l.words[0].word]);for(const w of l.words){expect(canMake(w.word,l.letters)).toBe(true);for(const c of cellsFor(w)){let k=c.x+':'+c.y;expect(c.x>=0&&c.x<l.width&&c.y>=0&&c.y<l.height).toBe(true);if(map.has(k))expect(map.get(k)).toBe(c.letter);map.set(k,c.letter);expect(dirs.get(k)?.has(w.dir)).not.toBe(true);if(!dirs.has(k))dirs.set(k,new Set());dirs.get(k).add(w.dir)}}
  for(let pass=0;pass<l.words.length;pass++){for(const a of l.words.filter(w=>connected.has(w.word)))for(const b of l.words)if(cellsFor(a).some(c=>cellsFor(b).some(d=>c.x===d.x&&c.y===d.y)))connected.add(b.word)}
  expect(connected.size).toBe(l.words.length);
  for(const w of l.words){const dx=w.dir==='A'?1:0,dy=w.dir==='D'?1:0;expect(map.has((w.x-dx)+':'+(w.y-dy))).toBe(false);expect(map.has((w.x+w.word.length*dx)+':'+(w.y+w.word.length*dy))).toBe(false)}
  const r=fresh();for(const w of l.words){const res=tryWord(r,l,w.word);expect(['match','complete']).toContain(res)}expect(complete(r,l)).toBe(true);expect(revealed(r,l).size).toBe(allCells(l).length);expect(revealHint(r,l)).toBe(null)
  for(const b of l.bonus){expect(canMake(b,l.letters)).toBe(true);expect(tryWord(r,l,b)).toBe('bonus');expect(tryWord(r,l,b)).toBe('repeat')}
 })
 it('uses each physical noodle once and supports backtracking',()=>{let p=extendPath([0,1],2);expect(p).toEqual([0,1,2]);expect(extendPath(p,0)).toEqual(p);expect(extendPath(p,1)).toEqual([0,1]);expect(wordFor([0,1,2],'PEPPER')).toBe('PEP');expect(canMake('PPPP','PEPPER')).toBe(false)})
 it('hints reveal but do not serve a word',()=>{const l=LEVELS[0],r=fresh();const c=revealHint(r,l);expect(revealed(r,l).has(c.x+':'+c.y)).toBe(true);expect(r.found).toEqual([]);expect(complete(r,l)).toBe(false)})
 it('safely restores past round state',()=>{const l=LEVELS[0],r=restoreRound({found:['SOUP','ZZZ','SOUP'],bonus:['FAKE'],hints:['0:200']},l);expect(r).toEqual({found:['SOUP'],bonus:[],hints:[]});expect(shuffled('PEPPER',()=>0).sort().join('')).toBe([...('PEPPER')].sort().join(''))})
})

import {readFileSync} from 'node:fs'
describe('Letter Ladle touch lock integration',()=>{
 it('locks the embedded document and opts out of native pan gestures',()=>{
  const css=readFileSync(new URL('../public/games/letter-ladle/style.css',import.meta.url),'utf8')
  const game=readFileSync(new URL('../public/games/letter-ladle/game.mjs',import.meta.url),'utf8')
  expect(css).toMatch(/body\{position:fixed;inset:0;[^}]*overflow:hidden/)
  expect(css).toMatch(/\.play,#bowl,\.letter\{touch-action:none/)
  expect(game).toContain("e.pointerType==='touch'")
  expect(game).toMatch(/touchOptions=\{capture:true,passive:false\}/)
  expect(game).toContain("bowl.addEventListener('touchstart'")
  expect(game).toContain("document.addEventListener('touchmove'")
  expect(game).toContain("document.addEventListener('touchcancel'")
 })
 it('preserves Letter Ladle in the scoped outer-document lock and removes it on exit',()=>{
  const portal=readFileSync(new URL('../src/pages/Play.tsx',import.meta.url),'utf8')
  const css=readFileSync(new URL('../src/index.css',import.meta.url),'utf8')
  expect(portal).toContain("game?.id === 'letter-ladle'")
  expect(portal).toContain("document.documentElement.dataset.ljaLockPlay = 'true'")
  expect(portal).toContain("delete document.documentElement.dataset.ljaLockPlay")
  expect(portal).toContain("scrolling={lockSwipeGame ? 'no' : undefined}")
  expect(css).toMatch(/html\[data-lja-lock-play="true"\] body \{ position: fixed; inset: 0;/)
 })
})
