import {describe,it,expect} from 'vitest';
import {games,byId,isPrime,roman,qualifies} from '../public/games/_wave4-brain-kit/data.mjs';
import {createState,apply,answerActions,restore,validate} from '../public/games/_wave4-brain-kit/model.mjs';
describe('Wave 4 original brain games',()=>{
 for(const g of games)for(const l of g.levels)it(g.name+' · '+l.name+' can be completed',()=>{
  let s=createState(l);for(const a of answerActions(l)){s=apply(l,s,a);expect(s).not.toBeNull()}expect(s.won).toBe(true);expect(s.wrong).toBe(0);
  expect(validate(l,s)).toBe(true);expect(apply(l,s,{kind:'pick',index:0})).toBeNull();
 });
 it('every slug is distinct, has enough content and a meaningful rule description',()=>{expect(games).toHaveLength(16);expect(new Set(games.map(g=>g.id)).size).toBe(16);for(const g of games){expect(g.levels.length).toBeGreaterThanOrEqual(5);expect(g.rules.length).toBeGreaterThan(60)}});
 it('invalid options or wrong answers never solve a fresh round',()=>{
  const l=byId['unit-harbor'].levels[0],s=createState(l);
  expect(apply(l,s,{kind:'pick',index:-1})).toBeNull();expect(apply(l,s,{kind:'pick',index:999})).toBeNull();
  const bad=apply(l,s,{kind:'pick',index:(l.answer+1)%l.options.length});expect(bad.won).toBe(false);expect(bad.wrong).toBe(1);
  expect(apply(l,bad,{kind:'pick',index:l.answer}).won).toBe(true);
 });
 it('memory requires hiding the study first, then remembers backwards',()=>{
  const l=byId['reverse-receipt'].levels[0],s=createState(l);expect(apply(l,s,{kind:'pick',index:3})).toBeNull();
  expect(l.answer.map(i=>l.options[i])).toEqual([...l.study].reverse());
  const p=apply(l,s,{kind:'ready'});expect(p.stage).toBe('play');
  expect(apply(l,p,{kind:'check'}).won).toBe(false);
 });
 it('proofreading requires both identifying and correcting the typo',()=>{
  const l=byId['proofreader-pocket'].levels[0],s=createState(l);
  expect(apply(l,s,{kind:'pick',index:l.answer})).toBeNull();
  expect(apply(l,s,{kind:'spot',index:0}).stage).toBe('spot');
  const p=apply(l,s,{kind:'spot',index:l.typo});expect(p.stage).toBe('correct');
  expect(apply(l,p,{kind:'pick',index:0}).won).toBe(false)
 });
 it('pairs cannot double count or accept the wrong opposite',()=>{
  const l=byId['opposite-postcards'].levels[0];let s=createState(l);
  expect(apply(l,s,{kind:'right',index:0})).toBeNull();
  s=apply(l,s,{kind:'left',index:0});s=apply(l,s,{kind:'right',index:0});expect(s.paired).toHaveLength(0);expect(s.wrong).toBe(1);
  s=apply(l,s,{kind:'left',index:0});s=apply(l,s,{kind:'right',index:2});expect(s.paired).toEqual([0]);expect(apply(l,s,{kind:'left',index:0})).toBeNull()
 });
 it('all alphabetic sequences use independent locale order for simple lowercase words',()=>{for(const l of byId['dictionary-drift'].levels)expect(l.answer.map(i=>l.options[i])).toEqual([...l.options].sort())});
 it('arithmetic prime detection uses actual factor count',()=>{for(let n=1;n<100;n++){let divisors=0;for(let d=1;d<=n;d++)if(n%d===0)divisors++;expect(isPrime(n)).toBe(divisors===2)}for(const l of byId['prime-parade'].levels)expect(l.answer.map(i=>Number(l.options[i]))).toEqual(l.options.map(Number).filter(isPrime))});
 it('Roman canonical numeral encoding handles subtractive forms',()=>{expect(roman(4)).toBe('IV');expect(roman(944)).toBe('CMXLIV');expect(roman(3999)).toBe('MMMCMXCIX');expect(roman(0)).toBe('')});
 it('exact change requires both real sum and exact count, and supports retry',()=>{
  const l=byId['change-counter'].levels[1];let s=createState(l);s=apply(l,s,{kind:'pick',index:0});expect(apply(l,s,{kind:'check'}).won).toBe(false);
  s=apply(l,s,{kind:'clear'});expect(s.pick).toEqual([])
 });
 it('dice count independent 36-outcome enumeration',()=>{for(const l of byId['dice-census'].levels){let total=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(qualifies(l.art.rule,l.art.n,a,b))total++;expect(Number(l.options[l.answer])).toBe(total)}});
 it('conjunction census counts both the shape and color, not either',()=>{for(const l of byId['constellation-census'].levels){const col=l.context.match(/BLUE|RED|GREEN/)[0].toLowerCase()[0],shape=l.context.slice(-1);expect(Number(l.options[l.answer])).toBe(l.art.items.filter(x=>x===col+shape).length)}});
 it('save restores valid progress and rejects bad stored index',()=>{const g=games[0],s=createState(g.levels[1]);expect(restore(g.id,JSON.stringify({level:1,state:s,done:[0,0,999]})).done).toEqual([0]);expect(restore(g.id,'{bad').level).toBe(0);expect(restore(g.id,JSON.stringify({level:999,state:s,done:[]})).level).toBe(0)});
});
