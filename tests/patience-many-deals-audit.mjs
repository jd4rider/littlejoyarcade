// Optional exhaustive proof audit (not part of everyday Vitest CI).
// Run from repo root: node tests/patience-many-deals-audit.mjs
import{pathToFileURL}from'node:url';
import{DEAL_COUNT,EXTRA_DEALS}from'../public/games/_patience-replay/deals.mjs';
import*as w8 from'../public/games/_tabletop8-kit/engine.mjs';
import*as w10 from'../public/games/_tabletop10-kit/engine.mjs';
import{games as g8}from'../public/games/_tabletop8-kit/data.mjs';
import{games as g10}from'../public/games/_tabletop10-kit/data.mjs';
const suits=['C','D','H','S'],permutations=a=>!a.length?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
const perm=permutations(suits);
export function fingerprint(s){
 const rankOnly=['aceskings','bristol','nestor'].includes(s.mode);
 // Ignore column order, reserve order, and globally renamed suits; these are
 // equivalent layouts, not separate puzzles. Stock order remains meaningful.
 return (rankOnly?[suits]:perm).map(a=>{
  const f=c=>!c?'_':(rankOnly?'':a[suits.indexOf(c[0])])+c.slice(1).split('#')[0];
  return JSON.stringify({cols:s.cols.map(c=>c.map(f).join(',')).sort(),stock:s.stock?.map(f),reserve:s.reserve?.map(f).sort(),start:s.start,bases:s.bases&&suits.map(c=>s.bases[suits[a.indexOf(c)]])})
 }).sort()[0]
}
export async function audit(){
 let count=0;
 for(let [games,engine]of [[g8,w8],[g10,w10]])for(let g of games.filter(g=>g.solo)){
  let seen=new Set;
  for(let level=3;level<DEAL_COUNT;level++){
   if(level%32===0)await new Promise(setImmediate);
   let s=engine.initial(g,level),fp=fingerprint(s);
   if(seen.has(fp))throw Error('Equivalent layout '+g.id+' '+level);seen.add(fp);
   for(let id of s.witness){let a=engine.hintMove(s);if(a?.id!==id)throw Error('Witness hint mismatch '+g.id+' '+level+' '+s.ply);s=engine.step(s,a);if(!s?.route)throw Error('Witness route invalid '+g.id+' '+level)}
   if(s.winner!==1)throw Error('No solution '+g.id+' '+level);count++
  }
  if(seen.size!==EXTRA_DEALS)throw Error('Wrong distinct count '+g.id);
  console.log(g.id+': '+seen.size+' distinct verified winning deals')
 }
 console.log('PASS '+count+' complete distinct deals');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await audit();
