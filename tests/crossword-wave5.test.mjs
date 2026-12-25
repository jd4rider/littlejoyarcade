import {describe,it,expect} from 'vitest';
import {games,slots} from '../public/games/_crossword5-kit/data.mjs';
import {coordinates,letter,numbers,fixed,initial,expected,pool,apply,fillSlot,swapCells,solved,hint,progress,loadState} from '../public/games/_crossword5-kit/engine.mjs';
describe('original crossword and word deduction pack',()=>{
 it('has 17 distinct mechanics and unique IDs',()=>{expect(games).toHaveLength(17);expect(new Set(games.map(x=>x.mode)).size).toBe(17);expect(new Set(games.map(x=>x.id)).size).toBe(17)});
 for(const g of games)for(let i=0;i<g.boards.length;i++)it(g.name+' puzzle '+(i+1)+' has a complete legal solve',()=>{
 const b=g.boards[i],exp=expected(g,b);let cells=initial(g,b);expect(solved(g,b,cells)).toBe(false);
 if(g.mode==='fill'){for(const s of slots(b)){expect(s.clue.length).toBeGreaterThan(0);let next=fillSlot(g,b,cells,s.id,s.word);expect(next).not.toBeNull();cells=next}}
 else if(g.mode==='swap'){for(let k=0;k<100&&!solved(g,b,cells);k++){let next=hint(g,b,cells);expect(next).not.toBeNull();cells=next}}
 else if(g.mode==='square'){for(const k of Object.keys(exp)){if(cells[k]===exp[k])continue;const next=apply(g,b,cells,k,exp[k]);expect(next).not.toBeNull();cells=next}}
 else if(b.rows){for(const k of Object.keys(exp)){if(cells[k]===exp[k])continue;const next=apply(g,b,cells,k,exp[k]);expect(next).not.toBeNull();cells=next}}
 else {for(const [k,v]of Object.entries(exp))cells=apply(g,b,cells,k,v)}
 expect(solved(g,b,cells)).toBe(true);expect(progress(g,b,cells)).toBe(Object.keys(exp).length);
 if(b.rows&&g.mode!=='drop'){for(const s of slots(b))expect(s.clue).not.toMatch(/^Word of/)}
 if(g.mode==='acrostic')expect(b.entries.map(e=>e.answer[0]).join('')).toBe(b.reveal);
 if(g.mode==='weave')expect(b.rows.map((row,i)=>row[i]).join('')).toBe(b.reveal);
 if(g.mode==='spooner')for(const e of b.entries){const [a,b]=e.clue.split(' ');expect(b[0]+a.slice(1)+a[0]+b.slice(1)).toBe(e.answer)}
 });
 it('codeword duplicates share one value',()=>{const g=games[0],b=g.boards[0],ns=numbers(b),f=fixed(g,b),k=coordinates(b).find(k=>!(k in f)),out=apply(g,b,initial(g,b),k,'Z');expect(Object.keys(ns).filter(t=>ns[t]===ns[k]).every(t=>out[t]==='Z')).toBe(true)});
 it('fill-in allows a legal trial and rejects an incompatible crossing',()=>{const g=games.find(x=>x.mode==='fill'),b=g.boards[0],s=slots(b),trial=fillSlot(g,b,initial(g,b),s[0].id,s[1].word);expect(trial).not.toBeNull();expect(fillSlot(g,b,trial,s[3].id,s[3].word)).toBeNull()});
 it('barred bistro has internal borders and shorter independent entries',()=>{const g=games.find(x=>x.mode==='bar');expect(g.boards.every(b=>b.barsH.length&&b.barsV.length&&slots(b).some(s=>s.cells.length===2))).toBe(true)});
 it('rejects ineligible vowel and fixed changes',()=>{const g=games.find(x=>x.mode==='vowels'),b=g.boards[0],c=initial(g,b),k=coordinates(b).find(k=>!(k in c));expect(apply(g,b,c,k,'Z')).toBeNull();expect(apply(g,b,c,Object.keys(c)[0],'A')).toBeNull()});
 it('rebus entries genuinely have multiple letters in one shared cell',()=>{const g=games.find(x=>x.mode==='rebus');for(const b of g.boards){const k=coordinates(b).find(k=>letter(b,k).length===2);expect(slots(b).filter(s=>s.cells.includes(k))).toHaveLength(2)}});
 it('dropquote enforces its column inventory',()=>{const g=games.find(x=>x.mode==='drop'),b=g.boards[0],c=initial(g,b);expect(apply(g,b,c,'0,0','Z')).toBeNull();let p=pool(g,b,c,'0');expect(p.S).toBe(2)});
 it('inventory cannot overspend any letter',()=>{const g=games.find(x=>x.mode==='inventory'),b=g.boards[0],c=initial(g,b);expect(apply(g,b,c,'0,0','Z')).toBeNull();const p=pool(g,b,c);expect(Object.values(p).reduce((a,b)=>a+b,0)).toBe(coordinates(b).length)});
 it('swap preserves multiset and disallows blocked positions',()=>{const g=games.find(x=>x.mode==='swap'),b=g.boards[0],c=initial(g,b),n=swapCells(b,c,'0,0','0,1');expect(Object.values(n).sort()).toEqual(Object.values(c).sort());expect(swapCells(b,c,'8,0','0,1')).toBeNull()});
 it('all puzzle boards can finish via repeated legal hints',()=>{for(const g of games)for(const b of g.boards){let c=initial(g,b);for(let i=0;i<200&&!solved(g,b,c);i++){const n=hint(g,b,c);expect(n).not.toBeNull();c=n}expect(solved(g,b,c)).toBe(true)}});
 it('invalid persistence is discarded and fixed clues survive corruption',()=>{const g=games[0],b=g.boards[0],f=fixed(g,b),k=Object.keys(f)[0];const fake={getItem:()=>JSON.stringify({level:0,cells:{[k]:'Z','9,9':'Q'}})};expect(loadState(fake,g).cells[k]).toBe(f[k]);expect(loadState(fake,g).cells['9,9']).toBeUndefined()});
});
