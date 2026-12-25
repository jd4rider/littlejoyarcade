import {describe,it,expect} from 'vitest';import {GAMES} from '../public/games/_wave9-word-kit/content.mjs';import {init,move,judge,solution,busValid,unitCosts,fairPair,cueAction,phaseIndex} from '../public/games/_wave9-word-kit/engine.mjs';
describe('Wave 9 practical reasoning pack',()=>{
 it('has 16 distinct mechanics and 120 authored challenges',()=>{expect(GAMES.length).toBe(16);expect(new Set(GAMES.map(g=>g.id)).size).toBe(16);expect(new Set(GAMES.map(g=>g.kind)).size).toBe(16);expect(GAMES.reduce((n,g)=>n+g.rounds.length,0)).toBe(120)});
 for(const g of GAMES)for(const [i,r]of g.rounds.entries())it(g.name+' '+(i+1)+' is solvable and unsolved initially',()=>{
  const s=solution(r,g.kind);expect(judge(r,g.kind,init(r,g.kind)).ok).toBe(false);expect(judge(r,g.kind,s).ok).toBe(true);
  if(g.kind==='boundary')expect([...r.text].map((x,i)=>x+(s.pick.includes(i)?' ':'')).join('')).toBe(r.plain);
  if(g.kind==='transit'){const pairs=r.a.flatMap((_,i)=>r.b.map((_,j)=>busValid(r,i,j)?[i,j]:null)).filter(Boolean);expect(pairs).toEqual([s.slots]);expect(r.a[s.slots[0]][0]).toBeGreaterThanOrEqual(r.earliest);expect(r.b[s.slots[1]][0]-r.a[s.slots[0]][1]).toBeGreaterThanOrEqual(r.transfer);expect(r.b[s.slots[1]][1]).toBeLessThanOrEqual(r.deadline)}
  if(g.kind==='prices')expect(unitCosts(r)[s.row]).toBe(Math.min(...unitCosts(r)));
  if(g.kind==='audit'){expect(r.rows.filter(([q,v,t])=>q*v!==t).length).toBe(1);expect(Number(s.number)).toBe(r.rows[s.row][0]*r.rows[s.row][1])}
  if(g.kind==='liquid')expect(r.amount%5).toBe(0);
  if(g.kind==='control')expect(fairPair(r,s.pick[0],s.pick[1])).toBe(true);
  if(g.kind==='rocks')expect(s.pick.map(i=>[...r.layers,'X'][i])).toEqual([...r.layers.slice(0,r.cross),'X',...r.layers.slice(r.cross)]);
  if(g.kind==='atom')expect(s.values.map(Number)).toEqual([r.z,r.a-r.z,r.z]);
  if(g.kind==='errands'){let x=move(r,g.kind,init(r,g.kind),{type:'hide'});for(let j=0;j<r.deck.length;j++)x=move(r,g.kind,x,{type:'action',i:cueAction(r,j)});expect(judge(r,g.kind,x).ok).toBe(true);expect(r.deck.some((_,i)=>cueAction(r,i)===3)).toBe(true)}
 });
 it('typing rejects wrong letters, tracks mistake and accepts exact dispatch',()=>{const r={text:'HI'},s=init(r,'typing');let x=move(r,'typing',s,{type:'letter',value:'X'});expect(x.text).toBe('');expect(x.mistakes).toBe(1);for(const v of 'HI')x=move(r,'typing',x,{type:'letter',value:v});expect(judge(r,'typing',x).ok).toBe(true);expect(move(r,'typing',x,{type:'back'}).text).toBe('H')});
 it('fair comparison and transfer boundaries reject confounds and missed connections',()=>{const r={factor:0,trials:[['Low','High','A'],['High','High','A'],['High','Low','A']]};expect(fairPair(r,0,1)).toBe(true);expect(fairPair(r,0,2)).toBe(false);expect(busValid({earliest:1,deadline:100,transfer:5,a:[[1,20]],b:[[24,50]]},0,0)).toBe(false)});
 it('all six phase changes map to the standard physical state directions',()=>{expect([['solid','liquid'],['liquid','solid'],['liquid','gas'],['gas','liquid'],['solid','gas'],['gas','solid']].map(phaseIndex)).toEqual([0,1,2,3,4,5])});
 it('cue distraction cannot advance the wrong response and peek resets plan',()=>{const r={plans:[['bell',0]],deck:['leaf','bell']};let s=move(r,'errands',init(r,'errands'),{type:'hide'});expect(move(r,'errands',s,{type:'action',i:0})).toBe(s);s=move(r,'errands',s,{type:'action',i:3});expect(s.pos).toBe(1);expect(move(r,'errands',s,{type:'peek'}).pos).toBe(0)});
});
