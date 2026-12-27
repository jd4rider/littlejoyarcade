import {describe,it,expect} from 'vitest';
import {models} from '../public/games/_wave4-deduction/models.mjs';
import {challengeBank} from '../public/games/_wave4-deduction/challenge-bank.mjs';
import {generateChallenge,puzzleSignature,visibleSignature,witnessSignature} from '../public/games/_wave4-deduction/challenge-generator.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const permutations=a=>a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[x,...p]));
const latinRows=permutations([1,2,3,4]),latinSquares=[];
function enumerateLatin(a=[]){if(a.length===4){latinSquares.push(a.flat());return}for(const row of latinRows)if(a.every(old=>row.every((v,i)=>old[i]!==v)))enumerateLatin([...a,row])}
enumerateLatin();
describe('verified deduction challenge bank',()=>{
 for(const m of models)it(m.name+' has genuinely distinct, legal reachable challenges',()=>{
  expect(m.levels).toHaveLength(4);
  expect(m.challengeCount).toBe(m.id==='reed-bar-rooms'?128:512);
  expect(m.challenge(-1)).toBeNull();expect(m.challenge(m.challengeCount)).toBeNull();
  expect(new Set(challengeBank[m.id]).size).toBe(m.challengeCount);
  const canon=new Set(m.levels.map(l=>puzzleSignature(m.id,l))),shown=new Set(m.levels.map(l=>visibleSignature(m.id,l))),shapes=new Map();
  for(let j=0;j<m.challengeCount;j++){
   const l=m.challenge(j),seed=challengeBank[m.id][j];
   expect(l.name).toBe('Challenge '+(j+1));expect(l).toEqual({...generateChallenge(m.id,seed),name:l.name});
   const key=puzzleSignature(m.id,l),view=visibleSignature(m.id,l);
   expect(canon.has(key)).toBe(false);expect(shown.has(view)).toBe(false);canon.add(key);shown.add(view);
   const shape=witnessSignature(m.id,l);shapes.set(shape,(shapes.get(shape)||0)+1);
   let state=m.init(l);expect(m.win(state,l)).toBe(false);expect(m.validate(state,l)).toBe(true);
   for(const action of m.solution(l)){
    const next=m.apply(structuredClone(state),action,l);expect(next).toBeDefined();expect(next).not.toEqual(state);expect(m.validate(next,l)).toBe(true);
    state=next;if(m.win(state,l))break;
   }
   expect(m.win(state,l)).toBe(true);expect(m.draw(state,l)).toContain('tile');
  }
  if(m.id==='reed-bar-rooms'){expect(Math.max(...shapes.values())).toBeLessThanOrEqual(4);expect(shapes.size).toBeGreaterThanOrEqual(32)}
  if(m.id==='cloud-bank-mosaic')expect(new Set(range(m.challengeCount).map(i=>m.challenge(i).w))).toEqual(new Set([5,6,7]));
 },30000);
 it('all three Latin challenge families accept a solution from the independently enumerated 576 squares',()=>{
  expect(latinSquares).toHaveLength(576);
  for(const id of ['pearl-dot-latin','roman-sum-latin','ribbon-ranks']){
   const m=models.find(x=>x.id===id);
   for(let i=0;i<m.challengeCount;i++){
    const l=m.challenge(i);
    expect(latinSquares.some(s=>m.win(s,l))).toBe(true);
   }
  }
 },30000);
 it('all weighted targets actually occur among independently enumerated binary matrices',()=>{
  const m=models.find(m=>m.id==='weighted-weave'),catalogue=new Set();
  for(let mask=0;mask<(1<<16);mask++){
   const s=range(16).map(i=>(mask>>>i)&1);
   const target=[...range(4).map(r=>range(4).reduce((n,c)=>n+s[r*4+c]*(c+1),0)),...range(4).map(c=>range(4).reduce((n,r)=>n+s[r*4+c]*(r+1),0))];
   catalogue.add(target.join(','));
  }
  for(let i=0;i<m.challengeCount;i++)expect(catalogue.has(m.challenge(i).totals.join(','))).toBe(true);
 });
});
