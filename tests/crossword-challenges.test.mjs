import {describe,it,expect} from 'vitest';
import {games,slots} from '../public/games/_crossword5-kit/data.mjs';
import {extraBoards,extraClues} from '../public/games/_crossword5-kit/challenges.mjs';
import {coordinates,letter,numbers,fixed,initial,expected,pool,apply,fillSlot,swapCells,solved,hint,progress,loadState} from '../public/games/_crossword5-kit/engine.mjs';
const signature=(g,b)=>b.rows?g.mode==='drop'?b.rows.map(r=>r.join('')).join('/'):Array.from(new Set(slots(b).map(s=>s.word))).sort().join('|'):b.entries.map(x=>x.answer).sort().join('|');
describe('additional genuine crossword challenge banks',()=>{
 for(const g of games)it(g.name+' generated distinct answer sets, valid clues and complete legal solutions',()=>{
  const seen=new Set(),boards=extraBoards(g.mode);expect(boards.length).toBeGreaterThanOrEqual(50);
  for(const raw of boards){
   const b={...raw,challenge:true},sig=signature(g,b);expect(seen.has(sig)).toBe(false);seen.add(sig);
   // Legacy boards may happen to share an answer set with a challenge by chance, so check no exact duplicate.
   expect(g.boards.some(o=>JSON.stringify(o.rows??o.entries)===JSON.stringify(b.rows??b.entries))).toBe(false);
   const exp=expected(g,b),sl=slots(b);let cells=initial(g,b);expect(solved(g,b,cells)).toBe(false);
   if(b.rows&&g.mode!=='drop'){for(const s of sl){expect(extraClues[s.word],g.id+' '+s.word).toBeTruthy();expect(s.clue).not.toMatch(/^Word of \d+ letters$/)}}
   if(g.mode==='fill')for(const s of sl){const n=fillSlot(g,b,cells,s.id,s.word);expect(n).not.toBeNull();cells=n}
   else if(g.mode==='swap'){for(let k=0;k<100&&!solved(g,b,cells);k++){const n=hint(g,b,cells);expect(n).not.toBeNull();cells=n}}
   else for(const [k,v] of Object.entries(exp)){if(cells[k]===v)continue;const n=apply(g,b,cells,k,v);expect(n).not.toBeNull();cells=n}
   expect(solved(g,b,cells)).toBe(true);
   expect(progress(g,b,cells)).toBe(Object.keys(exp).length);
   if(g.mode==='acrostic'){expect(b.entries.map(e=>e.answer[0]).join('')).toBe(b.reveal);expect(b.theme).toBe(extraClues[b.reveal])}
   if(g.mode==='weave')expect(b.rows.map((r,i)=>r[i]).join('')).toBe(b.reveal);
   if(g.mode==='rebus'){const k=coordinates(b).find(k=>letter(b,k).length===2);expect(sl.filter(s=>s.cells.includes(k))).toHaveLength(2)}
   if(g.mode==='bar'){expect(b.barsH.length).toBeGreaterThan(0);expect(b.barsV.length).toBeGreaterThan(0);expect(sl.some(s=>s.cells.length===2)).toBe(true)}
   if(g.mode==='square')for(let i=0;i<b.rows.length;i++)expect(b.rows[i].join('')).toBe(b.rows.map(r=>r[i]).join(''));
   if(g.mode==='cryptic')for(const e of b.entries){const m=e.clue.match(/ from ([A-Z]+) rearranged/);expect(m).not.toBeNull();expect([...m[1]].sort().join('')).toBe([...e.answer].sort().join(''));expect(m[1]).not.toBe(e.answer)}
   if(g.mode==='reverse')for(const e of b.entries){expect(extraClues[[...e.answer].reverse().join('')]).toBe(e.extra);expect([...e.answer].reverse().join('')).not.toBe(e.answer)}
   if(g.mode==='spooner')for(const e of b.entries){const [a,d]=e.clue.split(' ');const c=d[0]+a.slice(1),f=a[0]+d.slice(1);expect(c+f).toBe(e.answer);expect(extraClues[c]).toBeTruthy();expect(extraClues[f]).toBeTruthy()}
  }
 },60000);
 it('campaign and challenge save keys remain independent',()=>{
  for(const g of games){const challengeGame={...g,id:g.id+':challenge',boards:extraBoards(g.mode).map(b=>({...b,challenge:true}))};
   const c=initial(g,g.boards[1]),saved={level:1,cells:c},cg=initial(g,challengeGame.boards.at(-1)),fresh={level:challengeGame.boards.length-1,cells:cg};
   const storage={getItem:key=>JSON.stringify(key==='lja:'+g.id+':v1'?saved:fresh)};
   expect(loadState(storage,g)).toEqual(saved);expect(loadState(storage,challengeGame)).toEqual(fresh);
  }
 });
});
