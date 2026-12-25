import {describe,it,expect} from 'vitest'
import {GAMES} from '../public/games/_wave5-wordlab-kit/content.mjs'
import {initial,move,judge,solution,grows,wordWeight,covered,palindrome} from '../public/games/_wave5-wordlab-kit/engine.mjs'
describe('Word laboratory pack',()=>{
 it('has 17 distinct games and 105+ original puzzles',()=>{expect(GAMES.length).toBe(17);expect(new Set(GAMES.map(g=>g.id)).size).toBe(17);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(17);expect(GAMES.reduce((n,g)=>n+g.rounds.length,0)).toBeGreaterThanOrEqual(105)})
 for(const g of GAMES)for(const [i,r] of g.rounds.entries()){
  it(g.name+' · '+(i+1)+' has a verified solution',()=>{
    const start=initial(r,g.kind);expect(judge(r,g.kind,start).ok).toBe(false);const answer=solution(r,g.kind);expect(judge(r,g.kind,answer).ok).toBe(true);
    if(r.groups)expect(r.groups.every((a,j)=>!!a[answer.slots[j]])).toBe(true);
    if(g.kind==='chain'){
     const words=answer.selection.map(j=>r.options[j]);const targets=r.prompt.match(/Start with (\w+). Finish with (\w+)\./);expect(words[0]).toBe(targets[1]);expect(words.at(-1)).toBe(targets[2]);expect(new Set(words).size).toBe(r.options.length);expect(words.slice(1).every((x,j)=>x.startsWith(words[j].slice(-2)))).toBe(true)
    }
    if(g.kind==='growth'){let prev=r.base;for(const [j,a] of answer.slots.entries()){const word=r.groups[j][a];expect(grows(prev,word)).toBe(true);prev=word}expect(prev).toBe(r.target)}
    if(g.kind==='pangram')expect(covered(answer.selection.map(i=>r.options[i])).size).toBe(26);
    if(g.kind==='weights')expect(answer.selection.map(i=>r.options[i]).reduce((a,w)=>a+wordWeight(w),0)).toBe(r.target);
    if(g.kind==='mirror')expect(palindrome(r.left+r.options[answer.selection[0]]+r.right)).toBe(true)
  })
 }
 it('limits selection by budget and toggles cards off',()=>{let r=GAMES.find(g=>g.kind==='weights').rounds[0],s=initial(r,'weights');for(let i=0;i<r.count;i++)s=move(r,'weights',s,{type:'pick',i});expect(move(r,'weights',s,{type:'pick',i:r.count})).toBe(s);s=move(r,'weights',s,{type:'pick',i:0});expect(s.selection.length).toBe(r.count-1)})
 it('does not accept the forbidden letter',()=>{const r=GAMES.find(g=>g.kind==='lipogram').rounds[0],s=solution(r,'lipogram');s.slots[0]=r.groups[0].findIndex(w=>w.toUpperCase().includes(r.ban));expect(judge(r,'lipogram',s).ok).toBe(false)})
 it('validates growth multiplicities',()=>{expect(grows('AT','TEA')).toBe(true);expect(grows('TINT','STINK')).toBe(false);expect(grows('AT','MATE')).toBe(false)})
 it('word values and palindrome rules',()=>{expect(wordWeight('CAT')).toBe(24);expect(palindrome('RADAR')).toBe(true);expect(palindrome('RAZOR')).toBe(false)})
})
