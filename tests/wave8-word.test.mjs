import {describe,it,expect} from 'vitest';import {GAMES,spanish} from '../public/games/_wave8-word-kit/content.mjs';import {init,move,judge,solution,spell,railDecode,railPath,timeConvert,graphSpeed,signedValues} from '../public/games/_wave8-word-kit/engine.mjs';
describe('Wave 8 language and arithmetic pack',()=>{
 it('has 16 distinct mechanics and 133 original rounds',()=>{expect(GAMES.length).toBe(16);expect(new Set(GAMES.map(g=>g.id)).size).toBe(16);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(16);expect(GAMES.reduce((n,g)=>n+g.rounds.length,0)).toBe(133)});
 for(const g of GAMES)for(const [i,r]of g.rounds.entries())it(g.name+' '+(i+1)+' is solvable and not initially won',()=>{
  const s=solution(r,g.kind);expect(judge(r,g.kind,init(r,g.kind)).ok).toBe(false);expect(judge(r,g.kind,s).ok).toBe(true);
  if(g.kind==='silent')expect(r.answer.every(i=>!['a','e','i','o','u'].includes(r.word[i]))).toBe(true);
  if(g.kind==='rail'){expect(railDecode(r.cipher,r.answer)).toBe(r.plain);expect(r.answer).toEqual([0,1,2].map(k=>Array.from({length:r.n},(_,i)=>railPath(i)).filter(x=>x===k).length))}
  if(g.kind==='spanish')expect(r.words).toEqual(r.answer.map(n=>spanish[n]));
  if(g.kind==='graph')expect(graphSpeed(r)).toBe(r.answer);
  if(g.kind==='percent')expect(r.answer).toBe(r.amount+(r.type==='off'?-1:1)*r.amount*r.pct/100);
  if(g.kind==='power')expect(r.base**r.exp).toBe(r.target);
  if(g.kind==='zone')expect(timeConvert(r)).toEqual(r.answer);
  if(g.kind==='map')expect((r.end-r.start)*r.scale).toBe(r.answer);
  if(g.kind==='mult'){expect(r.answer[0]+r.answer[1]).toBe(r.a*r.b);expect(r.answer[0]).toBe(r.a*(r.b%10));expect(r.answer[1]).toBe(r.a*(r.b-r.b%10))}
  if(g.kind==='fraction'){const [lcd,l,ri,n,d]=r.answer;expect(lcd%r.b).toBe(0);expect(lcd%r.d).toBe(0);expect(l*r.b).toBe(r.a*lcd);expect(ri*r.d).toBe(r.c*lcd);expect(n*lcd).toBe((l+(r.op==='+'?ri:-ri))*d);expect(Array.from({length:Math.min(n,d)},(_,i)=>i+1).filter(i=>n%i===0&&d%i===0)).toEqual([1])}
  if(g.kind==='integer')expect(signedValues(r).every(x=>x>=-10&&x<=10)).toBe(true)
 });
 it('spelling rules produce the intended complete words',()=>{expect(GAMES.find(g=>g.kind==='suffix').rounds.map(r=>spell(r.word,r.suffix,r.answer))).toEqual(['running','making','playing','stopping','hoping','tying','carried','enjoyed','planned','danced'])});
 it('known silent letter patterns match the authored words',()=>{expect(GAMES.find(g=>g.kind==='silent').rounds.map(r=>r.answer.map(i=>r.word[i]).join(''))).toEqual(['k','w','g','b','b','b','t','t','h','s','n','kgh'])});
 it('signed line rejects wrong moves and undo restores position',()=>{const r={start:1,steps:[-3,5,-2]};let s=init(r,'integer');expect(move(r,'integer',s,{type:'point',i:3})).toBe(s);s=move(r,'integer',s,{type:'point',i:-2});expect(s.current).toBe(-2);expect(move(r,'integer',s,{type:'undo'}).current).toBe(1)});
 it('UTC clocks span previous and next days and preserve half-hour offsets',()=>{expect(timeConvert({h:22,m:30,from:-120,to:180})).toEqual([1,3,30]);expect(timeConvert({h:1,m:0,from:180,to:-240})).toEqual([-1,18,0]);expect(timeConvert({h:12,m:15,from:0,to:330})).toEqual([0,17,45])});
 it('rail lengths cannot exceed the cipher and numeric fields can be edited',()=>{let r={n:4},s=init(r,'rail');for(let i=0;i<8;i++)s=move(r,'rail',s,{type:'step',i:0,delta:1});expect(s.rail).toEqual([4,0]);s=move(r,'rail',s,{type:'step',i:1,delta:1});expect(s.rail).toEqual([4,0]);r={answer:[12,34,46]};s=init(r,'mult');s=move(r,'mult',s,{type:'digit',i:9});s=move(r,'mult',s,{type:'back'});expect(s.strings[0]).toBe('')});
});
