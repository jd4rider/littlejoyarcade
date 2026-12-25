import {describe,it,expect} from 'vitest';
import {games,byId} from '../public/games/_wave5-search-kit/data.mjs';
import {createState,apply,answerActions,replay,restore,straightPath,stencilPath,traceModes} from '../public/games/_wave5-search-kit/model.mjs';
describe('Seventeen original search and spatial letter games',()=>{
 for(const g of games)for(const l of g.levels)it(g.name+' · '+l.name+' can be solved with legal player actions',()=>{
  let s=createState(l);for(const a of answerActions(g,l)){s=apply(g,l,s,a);expect(s).not.toBeNull();expect(s.effect).not.toBe('blocked');if(s.won)break}
  expect(s.won).toBe(true);expect(restore(g,JSON.stringify({level:g.levels.indexOf(l),actions:answerActions(g,l),done:[g.levels.indexOf(l)]})).state.won).toBe(true);
 })
 it('all titles and saves differ and every title has at least four levels',()=>{expect(games).toHaveLength(17);expect(new Set(games.map(g=>g.id)).size).toBe(17);expect(new Set(games.map(g=>g.mode)).size).toBe(17);expect(games.every(g=>g.levels.length>=4)).toBe(true)})
 it('classic straight paths include all eight compass directions',()=>{const g=byId['fern-word-hunt'],seen=new Set;for(const l of g.levels)for(const t of l.targets){const [a,b]=t.path;const d=[Math.sign(b%l.w-a%l.w),Math.sign(Math.floor(b/l.w)-Math.floor(a/l.w))];seen.add(d.join(','));expect(straightPath(l,a,t.path.at(-1))).toEqual(t.path);expect(t.path.map(i=>l.cells[i]).join('')).toBe(t.word)}expect(seen.size).toBe(8)})
 it('mirrored words need matching right-hand reflected copies',()=>{const g=byId['mirror-garden-words'],l=g.levels[0],t=l.targets[0];let s=replay(g,l,[...t.path.map(i=>({kind:'cell',i})),{kind:'check'}]);expect(s.found).toHaveLength(0);expect(s.half).toBe(0);expect(t.pair).toEqual(t.path.map(i=>Math.floor(i/l.w)*l.w+l.w-1-i%l.w));s=replay(g,l,[...t.path.map(i=>({kind:'cell',i})),{kind:'check'},...t.pair.map(i=>({kind:'cell',i})),{kind:'check'}]);expect(s.found).toEqual([0])})
 it('knight boards require exact chess jumps',()=>{const g=byId['knight-ink'],l=g.levels[0],p=l.targets[0].path;let s=apply(g,l,createState(l),{kind:'cell',i:p[0]});const x=p[0]%l.w,y=Math.floor(p[0]/l.w),i=y*l.w+(x===0?1:x-1);const v=apply(g,l,s,{kind:'cell',i});expect(v.effect).toBe('blocked');expect(v.path).toEqual(s.path);for(let j=1;j<p.length;j++)expect(Math.abs(p[j]%l.w-p[j-1]%l.w)*Math.abs(Math.floor(p[j]/l.w)-Math.floor(p[j-1]/l.w))).toBe(2)})
 it('quilt words cover every tile exactly once',()=>{const g=byId['word-quilt-patches'];for(const l of g.levels){const s=replay(g,l,answerActions(g,l));expect(s.locked.flat()).toHaveLength(l.w*l.h);expect(new Set(s.locked.flat()).size).toBe(l.w*l.h);let one=replay(g,l,[...l.targets[0].path.map(i=>({kind:'cell',i})),{kind:'check'}]);expect(apply(g,l,one,{kind:'cell',i:l.targets[0].path[0]}).effect).toBe('blocked')}})
 it('boggle requires distinct words and never exposes a target list as a requirement',()=>{const g=byId['bramble-word-thicket'];for(const l of g.levels){expect(l.targets.length).toBeGreaterThanOrEqual(10);const t=l.targets[0],sol=[...t.path.map(i=>({kind:'cell',i})),{kind:'check'}],s=replay(g,l,[...sol,...sol]);expect(s.found).toEqual([0]);expect(s.won).toBe(false);expect(s.effect).toBe('blocked')}})
 it('slide, turn and column transforms preserve letter inventory',()=>{for(const id of ['sliding-script','turning-ink-blocks','column-cadence','cross-letter-swap']){const g=byId[id];for(const l of g.levels){expect([...l.cells].sort()).toEqual([...l.goal].sort());let s=createState(l);for(const a of answerActions(g,l)){if(s.won)break;s=apply(g,l,s,a);expect([...s.cells].sort()).toEqual([...l.goal].sort())}}}})
 it('letter stencil requires orientation and anchor together',()=>{const g=byId['stencil-secrets'];for(const l of g.levels){const s=replay(g,l,answerActions(g,l)),p=stencilPath(l,s.anchor,s.turn);expect(p.map(i=>l.cells[i]).join('')).toBe(l.goal);expect(stencilPath(l,l.w*l.h-1,0)).toEqual([])}})
 it('beacon validates both the totals and clue word',()=>{const g=byId['letter-beacon-grid'];for(const l of g.levels){const s=replay(g,l,answerActions(g,l));expect(l.counts).toEqual(Array.from({length:l.w},(_,x)=>s.marks.filter(i=>i%l.w===x).length));expect(s.marks.slice().sort((a,b)=>a-b).map(i=>l.cells[i]).join('')).toBe(l.goal)}})
 it('sieve fixes reading order without altering letters',()=>{const g=byId['phrase-sieve'];for(const l of g.levels){const s=replay(g,l,answerActions(g,l));expect(l.cells.filter((c,i)=>c!=='#'&&!s.marks.includes(i)).join('')).toBe(l.goal)}})
 it('maze routes are genuinely orthogonal and avoid walls',()=>{const g=byId['hearth-phrase-maze'];for(const l of g.levels){const p=l.targets[0].path;expect(p[0]).toBe(l.start);expect(p.at(-1)).toBe(l.end);for(let j=1;j<p.length;j++)expect(Math.abs(p[j]%l.w-p[j-1]%l.w)+Math.abs(Math.floor(p[j]/l.w)-Math.floor(p[j-1]/l.w))).toBe(1);expect(p.map(i=>l.cells[i]).join('')).toBe(l.targets[0].word)}})
 it('restore discards malformed level/save inputs and handles undo by replay',()=>{let g=games[0],l=g.levels[0];expect(restore(g,'broken').level).toBe(0);expect(restore(g,JSON.stringify({level:900,done:[-1,0,0]})).done).toEqual([0]);let a=answerActions(g,l);expect(replay(g,l,a).won).toBe(true);expect(replay(g,l,a.slice(0,-1)).won).toBe(false)})
})

import {BONUS_WORDS,BONUS_POINTS} from '../public/games/fern-word-hunt/bonus.mjs';
describe('Fern Word Hunt bonus scoring',()=>{
 const g=byId['fern-word-hunt'],l=g.levels[0],acts=path=>[...path.map(i=>({kind:'cell',i})),{kind:'check'}];
 function findWord(level,word){for(let a=0;a<level.w*level.h;a++)for(let b=0;b<level.w*level.h;b++){let p=straightPath(level,a,b);if(p&&p.map(i=>level.cells[i]).join('')===word)return p}throw Error('Missing path '+word)}
 it('awards each extra word once without completing required words',()=>{
  const air=findWord(l,'AIR'),s=replay(g,l,acts(air));
  expect(BONUS_POINTS).toBe(10);expect(s.bonusFound).toEqual(['AIR']);expect(s.found).toEqual([]);expect(s.won).toBe(false);expect(s.message).toContain('+10');
  const fox=findWord(l,'FOX');const repeat=replay(g,l,[...acts(air),...acts(air),...acts(fox),...acts(fox.slice().reverse())]);expect(repeat.bonusFound).toEqual(['AIR','FOX']);expect(repeat.message).toContain('already earned');
 })
 it('does not award required targets or nonsense',()=>{
  let s=replay(g,l,[...acts(l.targets[0].path),...acts(l.targets[0].path.slice().reverse())]);
  expect(s.found).toEqual([0]);expect(s.bonusFound).toEqual([]);
  let invalid;for(let a=0;a<l.w*l.h&&!invalid;a++)for(let b=0;b<l.w*l.h&&!invalid;b++){let p=straightPath(l,a,b);if(p?.length===3){let w=p.map(i=>l.cells[i]).join(''),r=[...w].reverse().join('');if(!BONUS_WORDS[l.name].includes(w)&&!BONUS_WORDS[l.name].includes(r)&&!l.targets.some(t=>[w,r].includes(t.word)))invalid=p}}
  s=replay(g,l,acts(invalid));expect(s.bonusFound).toEqual([]);expect(s.effect).toBe('blocked')
 })
 it('continues to earn bonuses after all target words are complete',()=>{
  const p=findWord(l,'AIR');const done=replay(g,l,[...answerActions(g,l),...acts(p)]);
  expect(done.won).toBe(true);expect(done.found).toHaveLength(l.targets.length);expect(done.bonusFound).toEqual(['AIR'])
 })
 it('all offline extra words occur exactly as allowed straight paths',()=>{
  for(const level of g.levels){let observed=new Set;for(let a=0;a<level.w*level.h;a++)for(let b=0;b<level.w*level.h;b++){let p=straightPath(level,a,b);if(p)observed.add(p.map(i=>level.cells[i]).join(''))}
   let words=BONUS_WORDS[level.name];expect(words.length).toBeGreaterThan(20);expect(new Set(words).size).toBe(words.length);
   for(const word of words){expect(observed.has(word)).toBe(true);expect(word.length).toBeGreaterThanOrEqual(3);expect(level.targets.some(t=>[word,[...word].reverse().join('')].includes(t.word))).toBe(false)}
  }
 })
 it('restores legacy actions, completed boards and extra points across saved boards',()=>{
  const bonus=acts(findWord(l,'AIR')),legacy=restore(g,JSON.stringify({level:0,actions:bonus,done:[]}));expect(legacy.state.bonusFound).toEqual(['AIR']);expect(legacy.rounds[0]).toEqual(bonus);
  const next=g.levels[1],extra=acts(findWord(next,'BOX')),restored=restore(g,JSON.stringify({level:1,actions:extra,done:[],rounds:[bonus,extra]}));expect(restored.state.bonusFound).toEqual(['BOX']);expect(replay(g,l,restored.rounds[0]).bonusFound).toEqual(['AIR']);expect(replay(g,l,bonus.slice(0,-1)).bonusFound).toEqual([])
 })
 it('keeps bonuses exclusive to Fern',()=>{
  const other=byId['atlas-letter-trails'];expect(restore(other,null).rounds).toBeNull();expect(replay(other,other.levels[0],answerActions(other,other.levels[0])).bonusFound).toEqual([])
 })
})
