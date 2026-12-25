import {describe,it,expect} from 'vitest'
import {CAT,analyze,solve,contiguous,reflect} from '../public/games/catnap-logic/engine.mjs'
import {campaign,daily} from '../public/games/catnap-logic/levels.mjs'
import {challenge as cat,CHALLENGE_SIZES,CHALLENGE_COUNT} from '../public/games/catnap-logic/challenges.mjs'
import {challenge as flower,CHALLENGE_TIERS,CHALLENGE_COUNT as GARDENS} from '../public/games/petal-parade/challenges.js'
import {LEVELS} from '../public/games/petal-parade/levels.js'
import {move,full,copy,readProgress,saveProgress} from '../public/games/petal-parade/engine.js'
import {readChallenges,saveChallenges,validState} from '../public/games/petal-parade/challenge-progress.js'
function canonical(b){let best='~';for(let f=0;f<2;f++)for(let t=0;t<4;t++){let m=new Map;const s=reflect(b,t,!!f).regions.map(x=>{if(!m.has(x))m.set(x,m.size);return m.get(x)}).join('');if(s<best)best=s}return best}
const pattern=s=>{let m=new Map;return s.map(c=>{if(!m.has(c))m.set(c,m.size);return m.get(c)}).join('')}
function signature(b){let pairs=[];for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const a=b[i],c=b[j],x=a.length+':'+pattern(a.concat(c)),y=c.length+':'+pattern(c.concat(a));pairs.push(x<y?x:y)}return b.map(a=>a.length+':'+pattern(a)).sort().join('|')+';'+pairs.sort().join('|')}
describe('Catnap 1,500 new puzzles',()=>{
 for(const n of CHALLENGE_SIZES)it(`validates each of 250 unique ${n}×${n} connected challenges and rejects equivalent transformations`,()=>{
  const seen=new Set(campaign.filter(x=>x.n===n).map(canonical))
  for(let i=1;i<=CHALLENGE_COUNT;i++){const b=cat(n,i),k=canonical(b);expect(seen.has(k)).toBe(false);seen.add(k)
   expect(contiguous(b)).toBe(true);const answers=solve(b,2);expect(answers).toHaveLength(1)
   expect(analyze(b,b.regions.map((_,j)=>answers[0].includes(j)?CAT:0)).won).toBe(true)
  }
 })
 it('keeps the campaign and UTC daily separate, with stable challenge ids',()=>{
  expect(campaign).toHaveLength(20);const a=cat(8,173),snapshot=a.regions.slice();a.regions[0]=99;expect(cat(8,173).regions).toEqual(snapshot);expect(cat(8,173).key).toBe('8:173')
  expect(daily(new Date('2026-12-25T00:00Z')).key).toBe('2026-12-25')
  expect(()=>cat(4,1)).toThrow();expect(()=>cat(6,251)).toThrow()
 })
})
describe('Petal 1,500 new gardens',()=>{
 for(let tier=0;tier<CHALLENGE_TIERS.length;tier++)it(`plays every one of 500 ${CHALLENGE_TIERS[tier]} witnesses through exact tail moves and validates no transformed duplicate`,()=>{
  const seen=new Set(LEVELS.filter(l=>l.cap===(tier===0?3:4)).map(l=>signature(l.board)))
  for(let id=1;id<=GARDENS;id++){const l=flower(tier,id),key=signature(l.board);expect(seen.has(key)).toBe(false);seen.add(key)
   const colors=new Set(l.board.flat());let b=copy(l.board),col=[]
   expect(b.some(x=>full(x,l.cap))).toBe(false);expect(validState(l,{board:b,moves:0,collected:[]})).toBe(true)
   for(const [i,j,start] of l.solution){const m=move(b,i,j,l.cap,start);expect(m).toBeTruthy();b=m.board;col.push(...m.collected)}
   expect(b.every(a=>a.length===0)).toBe(true);expect(new Set(col)).toEqual(colors);expect(col).toHaveLength(colors.size)
  }
 })
 it('preserves campaign saves exactly and isolates challenge progress',()=>{
  const map=new Map,storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)},old={unlocked:7,selected:4,best:{1:3,2:6}}
  saveProgress(storage,old);let progress=readChallenges(storage);expect(progress.mode).toBe('campaign');progress.mode='challenge';progress.tier=2;progress.id=499
  const l=flower(2,499),m=move(l.board,...l.solution[0].slice(0,2),l.cap,l.solution[0][2]);progress.active[l.key]={board:m.board,moves:1,collected:m.collected};
  saveChallenges(storage,progress);expect(readProgress(storage,16)).toEqual(old);const restored=readChallenges(storage);expect(restored).toEqual(progress);expect(validState(l,restored.active[l.key])).toBe(true)
  restored.active[l.key].board[0].push(99);expect(validState(l,restored.active[l.key])).toBe(false);
  expect(flower(0,1).key).toBe('0:1');expect(LEVELS).toHaveLength(16);expect(()=>flower(2,501)).toThrow()
 })
})
