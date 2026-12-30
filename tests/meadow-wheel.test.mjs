import {it,expect} from 'vitest'
import {COUNT,levelAt,fresh,allCells,cellsFor,canMake,tryWord,revealHint,revealed,restoreRound,complete,extendPath,wordFor,dailyIndex,bonusPoints} from '../public/games/meadow-wheel/engine.mjs'
import {WORDS,HINT_WORDS} from '../public/games/nectar-hex/lexicon.mjs'
const familiar=new Set(HINT_WORDS),dictionary=WORDS;
it('verifies every unique rack and physically connected crossword; all words are familiar, buildable and every run is intentional',()=>{
 const seen=new Set();expect(COUNT).toBe(1024);
 for(let i=0;i<COUNT;i++){
  const l=levelAt(i),map=new Map(),dirs=new Map(),connected=new Set([l.words[0].word]);
  expect(l.letters.length).toBeGreaterThanOrEqual(4);expect(l.letters.length).toBeLessThanOrEqual(7);
  expect(seen.has(l.letters)).toBe(false);seen.add(l.letters);
  expect(l.words.length).toBeGreaterThanOrEqual(3);expect(l.width).toBeLessThanOrEqual(8);expect(l.height).toBeLessThanOrEqual(8);
  expect(new Set(l.words.map(w=>w.word)).size).toBe(l.words.length);
  for(const w of l.words){expect(familiar.has(w.word)).toBe(true);expect(canMake(w.word,l.letters)).toBe(true);for(const c of cellsFor(w)){const k=c.x+':'+c.y;expect(c.x>=0&&c.x<l.width&&c.y>=0&&c.y<l.height).toBe(true);if(map.has(k))expect(map.get(k)).toBe(c.letter);map.set(k,c.letter);expect(dirs.get(k)?.has(w.dir)).not.toBe(true);if(!dirs.has(k))dirs.set(k,new Set());dirs.get(k).add(w.dir)}}
  for(const ch of new Set(l.letters))expect(Math.max(...l.words.map(w=>w.word.split(ch).length-1))).toBe(l.letters.split(ch).length-1)
  for(let pass=0;pass<l.words.length;pass++)for(const a of l.words.filter(w=>connected.has(w.word)))for(const b of l.words)if(cellsFor(a).some(c=>cellsFor(b).some(d=>c.x===d.x&&c.y===d.y)))connected.add(b.word)
  expect(connected.size).toBe(l.words.length);
  for(const [key,dirsHere] of dirs){const [x,y]=key.split(':').map(Number);if(map.has(x+1+':'+y))expect(dirsHere.has('A')&&dirs.get(x+1+':'+y).has('A')).toBe(true);if(map.has(x+':'+(y+1)))expect(dirsHere.has('D')&&dirs.get(x+':'+(y+1)).has('D')).toBe(true)}
  for(const w of l.words){const dx=w.dir==='A'?1:0,dy=w.dir==='D'?1:0;expect(map.has((w.x-dx)+':'+(w.y-dy))).toBe(false);expect(map.has((w.x+w.word.length*dx)+':'+(w.y+w.word.length*dy))).toBe(false)}
  const r=fresh();for(const w of l.words)expect(['match','complete']).toContain(tryWord(r,l,w.word));expect(complete(r,l)).toBe(true);expect(revealed(r,l).size).toBe(allCells(l).length)
 }
},30000)
it('bonus dictionary, duplicate prevention, hints, restored state and daily trail',()=>{
 const l=levelAt(0),r=fresh();const b=dictionary.find(w=>w.length>=3&&canMake(w,l.letters)&&!l.words.some(v=>v.word===w));expect(b).toBeTruthy();expect(tryWord(r,l,b)).toBe('bonus');expect(bonusPoints(r)).toBe(b.length*10);expect(tryWord(r,l,b)).toBe('repeat');const hint=revealHint(r,l);expect(revealed(r,l).has(hint.x+':'+hint.y)).toBe(true);expect(r.found).toEqual([]);const w=l.words[0].word;tryWord(r,l,w);expect(restoreRound({...r,found:[w,w,'ZZZ'],bonus:[b,b,'ZZZ'],hints:[...r.hints,'999:0']},l)).toEqual(r);expect(dailyIndex(new Date('2026-12-29T00:00Z'))).toBe(dailyIndex(new Date('2026-12-29T22:00Z')));expect(dailyIndex(new Date('2026-12-30T00:00Z'))).toBe((dailyIndex(new Date('2026-12-29T00:00Z'))+1)%COUNT)
})
it('uses each physical tile once and permits backtracking with duplicates',()=>{expect(extendPath([0,1],2)).toEqual([0,1,2]);expect(extendPath([0,1,2],1)).toEqual([0,1]);expect(extendPath([0,1,2],0)).toEqual([0,1,2]);expect(wordFor([0,1,2],'PEPPER')).toBe('PEP');expect(canMake('PPPP','PEPPER')).toBe(false)})
import {readFileSync} from 'node:fs'
it('locks touch gestures in the game and the portal iframe without affecting other routes',()=>{
 const css=readFileSync(new URL('../public/games/meadow-wheel/style.css',import.meta.url),'utf8');
 const game=readFileSync(new URL('../public/games/meadow-wheel/game.mjs',import.meta.url),'utf8');
 const portal=readFileSync(new URL('../src/pages/Play.tsx',import.meta.url),'utf8');
 expect(css).toContain('.play,#bowl,.letter{touch-action:none');
 expect(css).toContain('-webkit-touch-callout:none');
 expect(game).toContain('touchOptions={capture:true,passive:false}');
 expect(game).toContain("document.addEventListener('touchcancel'");
 expect(portal).toContain("game?.id === 'meadow-wheel'");
 expect(portal).toContain("delete document.documentElement.dataset.ljaLockPlay");
})
