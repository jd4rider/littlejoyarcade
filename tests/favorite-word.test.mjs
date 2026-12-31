import {describe,it,expect} from 'vitest';
import {GAMES,PAIRS} from '../public/games/_favorite-word-kit/content.mjs';
import {COUNT,puzzle,init,move,finished,restore,solutionActions,legalTrace,canMake,distance,caesar} from '../public/games/_favorite-word-kit/engine.mjs';
describe('Favorite word collection',()=>{
 it('contains twenty separate rule sets, IDs and save namespaces',()=>{expect(GAMES.length).toBe(20);expect(new Set(GAMES.map(g=>g.id)).size).toBe(20);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(20)});
 for(const g of GAMES)it(g.name+': all 256 levels are deterministic, distinct, initially incomplete and solvable through ordinary legal actions',()=>{
  const distinct=new Set();
  for(let i=0;i<COUNT;i++){
   const p=puzzle(g.kind,i);distinct.add(JSON.stringify(p));expect(p).toEqual(puzzle(g.kind,i));
   let s=init(p,g.kind);expect(finished(p,g.kind,s)).toBe(false);
   const trace=solutionActions(p,g.kind);
   for(const a of trace)s=move(p,g.kind,s,a);
   expect(finished(p,g.kind,s)).toBe(true);expect(restore(p,g.kind,trace)).toEqual(s);
   if(g.kind==='hex'||g.kind==='search')for(const [j,path] of p.paths.entries()){expect(legalTrace(path,p.n,p.hex)).toBe(true);expect(path.map(i=>p.board[i]).join('')).toBe(p.targets[j]);}
   if(g.kind==='wheel')expect([...p.words,...p.bonus].every(w=>canMake(w,p.rack))).toBe(true);
   if(g.kind==='ladder')expect(p.path.slice(1).every((w,j)=>distance(w,p.path[j])===1)).toBe(true);
   if(g.kind==='domino')expect(p.path.slice(1).every((w,j)=>w[0]===p.path[j].at(-1))).toBe(true);
  }
  expect(distinct.size).toBe(COUNT)
 },20000);
 it('rejects jumping across a trace and illegal diagonal hex directions',()=>{expect(legalTrace([0,8],5,true)).toBe(false);expect(legalTrace([0,5,10],5,true)).toBe(true);expect(legalTrace([0,6,12],6,false)).toBe(true);expect(legalTrace([0,1,7],6,false)).toBe(false)});
 it('letter insertion and removal pairs have real one-character witnesses',()=>{for(const [a,b] of PAIRS.remove)expect([...a].some((_,i)=>a.slice(0,i)+a.slice(i+1)===b)).toBe(true);for(const [a,b] of PAIRS.insert)expect([...b].some((_,i)=>b.slice(0,i)+b.slice(i+1)===a)).toBe(true)});
 it('caesar dial has a complete reversible alphabet',()=>{for(let i=1;i<26;i++)expect(caesar(caesar('BLOSSOM CLOUD',i),-i)).toBe('BLOSSOM CLOUD')});
});
