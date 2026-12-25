import {describe,it,expect} from 'vitest';
import {create,advance,STEP,routeLevel,readRoutes,ROUTE_LIMIT} from '../public/games/rocket-rabbit-rally/engine.mjs';
function traverse(route){let s=create(0,route),jump=0;for(let t=0;t<120*45&&s.status==='live';t++){const p=s.player,l=s.l,b=l.solids.find(b=>b.h>20&&p.x+10>=b.x&&p.x+10<b.x+b.w);if(jump<=0&&p.grounded&&b&&b.x+b.w<l.len&&b.x+b.w-p.x<75)jump=100;advance(s,STEP,{right:true,jump:jump>0,pulse:true});jump--}return s}
describe('seeded rabbit routes',()=>{
it('seeds give repeatable but different routes',()=>{expect(routeLevel(40)).toEqual(routeLevel(40));const layouts=new Set(Array.from({length:300},(_,i)=>JSON.stringify(routeLevel(i+1).solids)));expect(layouts.size).toBe(300)});
it('validates route records independently of campaign',()=>expect(readRoutes({route:99999,record:-1,cleared:2})).toEqual({route:ROUTE_LIMIT,record:0,cleared:2}));
it('all 120 early routes plus 80 high-index samples are traversable with actual physics',()=>{for(const n of [...Array.from({length:120},(_,i)=>i+1),...Array.from({length:80},(_,i)=>121+i*125)]){let s=traverse(n);expect(s.status,'route '+n+' x '+s.player.x).toBe('won');expect(s.checkpointLit).toBe(true);expect(s.health).toBeGreaterThan(0)}});
});
