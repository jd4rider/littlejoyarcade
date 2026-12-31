import {describe,it,expect} from 'vitest';
import {entries,games,create,act,tick} from '../public/games/_retro-joy-kit/model.mjs';
const seeds=[...Array(100)].map((_,i)=>i+1).concat([1024,5000,9999,10000]);
function solve(g,stage){
 let s=create(g,stage);
 for(let i=0;i<25000&&!s.end;i++){if(i%3===0)act(g,s,g.bot(s));tick(g,s,.02)}
 return s;
}
describe('Retro Joy: distinct arcade games',()=>{
 it('has twenty separate gameplay models and unique IDs',()=>{expect(entries).toHaveLength(20);expect(new Set(entries.map(g=>g.id)).size).toBe(20);expect(new Set(entries.map(g=>g.action)).size).toBe(20);expect(new Set(entries.map(g=>g.step)).size).toBe(20)});
 for(let g of entries){
  it(g.name+' deterministic seeds, valid playable stage and bounded end state',()=>{
   expect(create(g,50)).toEqual(create(g,50));
   expect(create(g,10000)).not.toEqual(create(g,1));
   let s=create(g,-500);expect(s.stage).toBe(1);expect(create(g,99999999).stage).toBe(10000);
   act(g,s,null);act(g,s,{type:'tap',x:Infinity,y:0});tick(g,s,-1);expect(s).toEqual(create(g,1));
  });
  it(g.name+' clears all 104 sampled stages with real legal play',()=>{
   for(let seed of seeds){let s=solve(g,seed);expect({seed,end:s.end,progress:s.progress}).toEqual({seed,end:'win',progress:g.goal});expect(s.score).toBeGreaterThan(0);expect(s.lives).toBeGreaterThan(0);expect(s.events).toContain('complete');let snapshot=structuredClone(s);act(g,s,g.bot(s));tick(g,s,.2);expect(s).toEqual(snapshot)}
  });
 }
 it('basketball does not score when tapped or shot away from hoop',()=>{let g=games['peachside-free-throws'],s=create(g,1);act(g,s,{type:'tap',x:160,y:100});expect(s.flight).toBe(false);act(g,s,{type:'drag',x:160,y:272,ex:160,ey:255});expect(s.flight).toBe(false);act(g,s,{type:'drag',x:160,y:272,ex:20,ey:240});for(let i=0;i<180;i++)tick(g,s,.02);expect(s.progress).toBe(0);expect(s.lives).toBe(3)});
 it('curling needs physics stopping near the house, no instant credit',()=>{let g=games['glacier-stone-curling'],s=create(g,1),a=g.bot(s);act(g,s,a);expect(s.progress).toBe(0);expect(s.rolling).toBe(true);tick(g,s,.2);expect(s.progress).toBe(0);for(let i=0;i<180&&!s.progress;i++)tick(g,s,.02);expect(s.progress).toBe(1)});
 it('tower defense does not clear itself when unattended',()=>{let g=games['starlamp-bastion'],s=create(g,1);for(let i=0;i<1500&&!s.end;i++)tick(g,s,.02);expect(s.end).toBe('lose');expect(s.progress).toBe(0)});
 it('serpent cannot reverse direction into its tail',()=>{let g=games['opal-rune-serpent'],s=create(g,1);act(g,s,{type:'drag',x:175,y:175,ex:50,ey:175});expect(s.want).toBe(1);act(g,s,{type:'drag',x:175,y:175,ex:175,ey:50});expect(s.want).toBe(0)});
 it('physical crate overlap loses unsupported width',()=>{let g=games['honeycrate-hoist'],s=create(g,1);s.x=s.stack[0].x+20;act(g,s,{type:'tap',x:160,y:150});expect(s.stack).toHaveLength(2);expect(s.stack[1].w).toBeCloseTo(s.stack[0].w-20);expect(s.progress).toBe(1)});
});
