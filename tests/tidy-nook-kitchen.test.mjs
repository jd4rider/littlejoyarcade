import {describe,it,expect} from 'vitest';
import {COUNT,CAPACITY,QUOTA,THINGS,roomAt,start,take,top,left,progress,visible,restore,hint} from '../public/games/tidy-nook-kitchen/engine.mjs';
import {iconSvg,roomSvg,pilePositions} from '../public/games/tidy-nook-kitchen/art.mjs';
describe('Tidy Nook Kitchen',()=>{
 it('all 768 numbered kitchens are distinct and constructively solvable with visible pickups',()=>{
  const seen=new Set();let staged=0;
  for(let l=0;l<COUNT;l++){const r=roomAt(l),s=start(l);expect(r).toEqual(roomAt(l));let sig=JSON.stringify([r.order,r.piles]);expect(seen.has(sig)).toBe(false);seen.add(sig);for(let t of r.order)expect(r.piles.flat().filter(n=>n===t).length).toBe(QUOTA);
   for(let i of r.witness){expect(visible(s).some(v=>v.slot===i)).toBe(true);const type=top(s,i),event=take(s,i);expect(event.ok).toBe(true);expect(event.type).toBe(type);expect(s.failed).toBe(false);expect(s.tray.length).toBeLessThan(CAPACITY);staged+=event.events.some(x=>x.kind==='stash')?1:0;expect(left(s)+s.tray.length+s.collected).toBe(s.total)}
   expect(s.won).toBe(true);expect(progress(s)).toBe(100);expect(left(s)).toBe(0);expect(s.tray).toEqual([]);expect(s.bins).toEqual([null,null,null]);}
  expect(seen.size).toBe(COUNT);expect(staged).toBeGreaterThan(COUNT)
 });
 it('new target drains its staged matching objects automatically',()=>{let s=start(0);s.piles=[[3],[3],[3],[0],[0],[0],[0],[0],[],[],[],[],[],[],[],[]];for(let i of [0,1,2])expect(take(s,i).events[0].kind).toBe('stash');expect(s.tray).toEqual([3,3,3]);for(let i of [3,4,5,6])take(s,i);let e=take(s,7);expect(s.bins[0]).toEqual({type:3,count:3});expect(s.tray).toEqual([]);expect(e.events.filter(x=>x.kind==='drain').length).toBe(3)});
 it('full waiting tray marks a loss, not a successful or repeat pickup',()=>{let s=start(0);s.piles=[[3,3,3,3,3,3,3,3],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]];for(let i=0;i<7;i++)expect(take(s,0).ok).toBe(true);expect(s.tray.length).toBe(7);expect(s.failed).toBe(true);expect(take(s,0).ok).toBe(false);expect(take(s,15).ok).toBe(false)});
 it('saved state validation and hints target a visible item',()=>{let s=start(17),r=roomAt(17);take(s,r.witness[0]);expect(restore(17,JSON.parse(JSON.stringify(s)))).toEqual(s);expect(restore(17,{index:17})).toEqual(start(17));let i=hint(s);expect(visible(s).some(v=>v.slot===i)).toBe(true)});
 it('all original icon art and locations fit within the room',()=>{for(let i=0;i<THINGS.length;i++)expect(iconSvg(i)).toContain('<svg');for(let i=0;i<8;i++)expect(roomSvg(i)).toContain('<svg');for(let l=0;l<COUNT;l++)for(let p of pilePositions(roomAt(l)))expect(p.x>=0&&p.x<=100&&p.y>=0&&p.y<=100).toBe(true)});
});
