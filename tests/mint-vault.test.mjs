import {describe,it,expect} from 'vitest';
import {stageFor,LEVELS,TRAYS,CAP,NOTES,totalNotes,action,complete,signature,moveCount,mergeable,runLength,countGroups,restore,clone,hint} from '../public/games/mint-vault/engine.mjs';

describe('Mint Vault original toy-note sorting',()=>{
 it('all 1,536 numbered puzzles are genuinely distinct, deterministic and complete via legal moves with exactly conserved notes',()=>{
  const seen=new Set();let minMixed=TRAYS;
  for(let i=1;i<=LEVELS;i++){const l=stageFor(i);expect(l.initial.trays).toHaveLength(TRAYS);expect(l.initial.reserve.length).toBeGreaterThan(0);minMixed=Math.min(minMixed,l.initial.trays.filter(a=>new Set(a).size>1).length);const key=signature(l.initial);expect(seen.has(key)).toBe(false);seen.add(key);expect(signature(stageFor(i).initial)).toBe(key);
   let s=l.initial,n=totalNotes(s);expect(n).toBe(CAP*l.groups);expect(complete(s)).toBe(false);
   for(let move of l.witness){const next=action(s,move);expect(next,i+':'+JSON.stringify(move)).not.toBeNull();s=next.state;expect(totalNotes(s)).toBe(n);expect(s.trays.every(a=>a.length<=CAP)).toBe(true)}
   expect(complete(s),String(i)).toBe(true);expect(countGroups(s)).toBe(l.groups);expect(s.merged.map(n=>n*CAP)).toEqual(l.counts)
  }
  expect(seen.size).toBe(LEVELS);expect(minMixed).toBeGreaterThanOrEqual(5)
 },30000);
 it('only moves the accessible contiguous run to a matching or empty tray, respecting free capacity and preserving order',()=>{
  let t=Array.from({length:TRAYS},()=>[]);t[0]=[0,1,1];t[1]=[1,1,1,1];t[2]=[2];const s={trays:t,reserve:[],merged:NOTES.map(()=>0),moves:0};
  expect(moveCount(t,0,1)).toBe(1);expect(moveCount(t,0,2)).toBe(0);expect(moveCount(t,0,3)).toBe(2);expect(moveCount(t,0,0)).toBe(0);
  let m=action(s,{kind:'move',from:0,to:1});expect(m.state.trays[0]).toEqual([0,1]);expect(m.state.trays[1]).toEqual([1,1,1,1,1]);expect(s.trays[0]).toEqual([0,1,1]);expect(runLength(m.state.trays[0])).toBe(1);
 });
 it('deals actual queued bundles to selected empties and blocks deals into occupied trays',()=>{
  let l=stageFor(20),s=l.initial,act=l.witness[0],occupied=s.trays.findIndex(a=>a.length);expect(action(s,{kind:'deal',to:occupied})).toBeNull();
  const result=action(s,act);expect(result.state.trays[act.to]).toEqual(s.reserve[0]);expect(result.state.reserve).toEqual(s.reserve.slice(1));expect(result.state.moves).toBe(1)
 });
 it('merge banks only full homogeneous stacks; mixed and incomplete trays remain intact',()=>{
  let t=Array.from({length:TRAYS},()=>[]);t[0]=[0,0,0,0,0];t[1]=[1,1,2,2,2];t[2]=[1,1];t[3]=[2,2,2,2,2];let s={trays:t,reserve:[],merged:NOTES.map(()=>0),moves:0};
  expect(mergeable(t[0])).toBe(true);expect(mergeable(t[1])).toBe(false);expect(mergeable(t[2])).toBe(false);
  const m=action(s,{kind:'merge'});expect(m.event.groups.map(g=>g.from)).toEqual([0,3]);expect(m.state.trays[0]).toEqual([]);expect(m.state.trays[1]).toEqual(t[1]);expect(m.state.trays[2]).toEqual(t[2]);expect(m.state.merged).toEqual([1,0,1,0,0,0]);expect(totalNotes(m.state)).toBe(totalNotes(s));expect(action(m.state,{kind:'merge'})).toBeNull()
 });
 it('provides exact verified hints along a full constructive route and only legal suggestions off route',()=>{
  const l=stageFor(117),s=l.initial;let p=s;
  for(let expected of l.witness){let h=hint(p,l);expect(h).toEqual(expected);p=action(p,h).state}expect(complete(p)).toBe(true);expect(hint(p,l)).toBeNull();
  const dealt=action(s,{kind:'deal'});expect(dealt).not.toBeNull();let h=hint(dealt.state,l);expect(h).not.toBeNull();expect(action(dealt.state,h)).not.toBeNull()
 });
 it('restores valid progression/history and rejects impossible note ledgers',()=>{
  const l=stageFor(1536),s=l.initial,p=action(s,l.witness[0]).state;
  const raw={level:1536,best:1535,state:p,history:[s]};expect(restore(raw)).toEqual(raw);
  const broken=clone(p);broken.trays[0]=[5,5,5,5,5,5];let out=restore({...raw,state:broken,history:[broken,s]});expect(out.state).toEqual(s);expect(out.history).toEqual([s])
 })
});
