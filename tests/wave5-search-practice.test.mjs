import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_wave5-search-kit/data.mjs'
import {practiceBoard,normalizeSeed,MAX_SEED} from '../public/games/_wave5-search-kit/practice.mjs'
import {answerActions,replay,apply,createState,straightPath,restore} from '../public/games/_wave5-search-kit/model.mjs'
import {BONUS_WORDS,BONUS_POINTS} from '../public/games/fern-word-hunt/bonus.mjs'
const seeds=[...Array.from({length:90},(_,i)=>i+1),...Array.from({length:38},(_,i)=>Math.floor(1+(MAX_SEED-1)*i/37))];
describe('Seeded replay boards preserve genuine legal gameplay',()=>{
 for(const g of games)it(g.id+' generates varied, deterministically solvable boards',()=>{
  const seen=new Set();
  for(const seed of seeds){let l=practiceBoard(g,seed),again=practiceBoard(g,seed);expect(l).toEqual(again);expect(l.seed).toBe(seed);
   let state=replay(g,l,answerActions(g,l));if(!state.won)throw new Error(g.id+' seed '+seed+' failed: '+state.message);
   expect(state.won).toBe(true);
   seen.add(JSON.stringify([l.cells,l.targets,l.words,l.goal,l.stacks,l.chunks,l.counts]));
  }
  expect(seen.size).toBeGreaterThanOrEqual(new Set(seeds).size-1)
 })
 it('clamps invalid seed numbers to the public range',()=>{expect(normalizeSeed(NaN)).toBe(1);expect(normalizeSeed(0)).toBe(1);expect(normalizeSeed(1000001)).toBe(MAX_SEED);expect(normalizeSeed(3.9)).toBe(3)})
 it('preserves Fern original board count and existing restore',()=>{let g=byId['fern-word-hunt'],l=g.levels[0],acts=answerActions(g,l);expect(g.levels).toHaveLength(66);expect(restore(g,JSON.stringify({level:0,actions:acts,done:[0]})).state.won).toBe(true);expect(BONUS_WORDS[l.name]).toContain('AIR')})
 it('Fern generated extras use only shipped words, are reachable, award points once and remain playable after target completion',()=>{
  let g=byId['fern-word-hunt'],l=practiceBoard(g,101),known=new Set([...Object.values(BONUS_WORDS).flat(),...games.flatMap(g=>g.levels.flatMap(l=>[...(l.words||[]),...(g.mode==='maze'?[]:(l.targets||[]).map(t=>t.word))]))]);
  expect(l.practiceBonus.length).toBeGreaterThan(0);
  let paths=new Map();for(let i=0;i<l.cells.length;i++)for(let j=0;j<l.cells.length;j++){let p=straightPath(l,i,j);if(p?.length>=3)paths.set(p.map(k=>l.cells[k]).join(''),p)}
  for(let w of l.practiceBonus){expect(known.has(w)).toBe(true);expect(paths.has(w)).toBe(true);expect(l.targets.some(t=>t.word===w||t.word===[...w].reverse().join(''))).toBe(false)}
  let w=l.practiceBonus[0],acts=paths.get(w).map(i=>({kind:'cell',i})).concat({kind:'check'}),state=replay(g,l,[...answerActions(g,l),...acts,...acts]);expect(state.won).toBe(true);expect(state.bonusFound).toHaveLength(1);expect(BONUS_POINTS).toBe(10)
 })
})
