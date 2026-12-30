import {it,expect} from 'vitest'
import {SIZE,COUNT,HOME,TYPES,BUILDINGS,makeChapter,restore,findPath,arrive,total,capacity,beds,carried,waiting,healed,atHome,completed,stars,dailyIndex,price,canBuild,build,treat,rest,nearest} from '../public/games/havenlight-sanctuary/engine.mjs'
import {iso,camera,unproject} from '../public/games/havenlight-sanctuary/art.mjs'
function walk(s,end){const path=findPath(s,s.player,end);if(path===null)throw Error('Unreachable');if(!path.length)arrive(s,end.x,end.y);for(const p of path)arrive(s,p.x,p.y);expect(total(s.bag)).toBeLessThanOrEqual(capacity(s));expect(waiting(s)+carried(s)).toBeLessThanOrEqual(beds(s))}
function obtain(s,t,n){let tries=0;while(s.stores[t]<n){if(++tries>50)throw Error('Unable to gather '+t);const p=nearest(s,t);if(!p){walk(s,HOME);rest(s);continue}walk(s,p);walk(s,HOME)}}
function upgrade(s,b,l){while(s.buildings[b]<l){for(const [t,n] of Object.entries(price(s,b)))obtain(s,t,n);expect(canBuild(s,b)).toBe(true);expect(build(s,b)).toBe(true)}}
it('all 96 distinct connected districts have reachable sites, non-overlapping survivors and a winning route using real actions',()=>{
 const signatures=new Set();
 for(let i=0;i<COUNT;i++){
 const s=makeChapter(i);expect(s).toEqual(makeChapter(i));
 const sig=JSON.stringify([s.blocked,s.nodes.map(n=>[n.x,n.y,n.type]),s.people.map(p=>[p.x,p.y])]);expect(signatures.has(sig)).toBe(false);signatures.add(sig);
 const keys=new Set();for(const p of [...s.nodes,...s.people]){const k=p.x+':'+p.y;expect(keys.has(k)).toBe(false);keys.add(k);expect(findPath(s,HOME,p)).not.toBeNull()}
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)expect(findPath(s,HOME,{x,y})===null).toBe(s.blocked.includes(y*SIZE+x));
 upgrade(s,'clinic',s.goal.clinic);upgrade(s,'shelter',s.goal.shelter);
 let attempts=0;while(!completed(s)){if(++attempts>25)throw Error('Mission stalled '+i);const p=nearest(s,'rescue');if(p&&waiting(s)+carried(s)<beds(s)){walk(s,p);walk(s,HOME)}
 if(waiting(s)){obtain(s,'food',1);obtain(s,'herb',1);expect(treat(s)).toBeGreaterThan(0)}
 }
 expect(healed(s)).toBe(s.goal.people);expect(stars(s)).toBeGreaterThan(0);
 expect(restore(i,s)).toEqual(s)
 }
 expect(signatures.size).toBe(COUNT)
},30000)
it('movement cannot teleport or walk on blocked terrain; pickups, capacity, delivery, treatment and costs are conserved',()=>{
 const s=makeChapter(0);const original=JSON.stringify(s);expect(arrive(s,10,10).kind).toBe('blocked');expect(JSON.stringify(s)).toBe(original);
 const p=nearest(s,'wood');walk(s,p);expect(s.bag.wood).toBeGreaterThan(0);expect(s.stores.wood).toBe(1);expect(treat(s)).toBe(0);expect(build(s,'clinic')).toBe(false);expect(rest(s)).toBe(false);walk(s,HOME);expect(s.bag.wood).toBe(0);expect(s.stores.wood).toBeGreaterThan(1);const before={...s.stores};const cost=price(s,'clinic');expect(build(s,'clinic')).toBe(true);for(const[t,n]of Object.entries(cost))expect(s.stores[t]).toBe(before[t]-n);
 const person=nearest(s,'rescue');walk(s,person);expect(carried(s)).toBe(1);walk(s,HOME);expect(carried(s)).toBe(0);expect(waiting(s)).toBe(1);const food=s.stores.food,herb=s.stores.herb;expect(treat(s)).toBe(1);expect(healed(s)).toBe(1);expect(s.stores.food).toBe(food-1);expect(s.stores.herb).toBe(herb-1)
})
it('garden, workshop, shelter and rest give real benefits; corrupt save values are sanitized',()=>{
 const s=makeChapter(3);upgrade(s,'garden',1);upgrade(s,'workshop',1);upgrade(s,'shelter',1);expect(capacity(s)).toBe(9);expect(beds(s)).toBe(5);const day=s.day,food=s.stores.food;const n=nearest(s,'wood');walk(s,n);walk(s,HOME);expect(n.amount).toBeLessThan(n.max);expect(rest(s)).toBe(true);expect(s.day).toBe(day+1);expect(n.amount).toBe(n.max);expect(s.stores.food).toBeGreaterThanOrEqual(food+2);
 const r=restore(3,{bag:{wood:999,stone:-1,food:'yes'},buildings:{clinic:99},player:{x:-100,y:0},people:{find:'bad'},nodes:{find:'bad'},day:0});expect(atHome(r)).toBe(true);expect(total(r.bag)).toBe(0);expect(r.buildings.clinic).toBe(0);expect(r.day).toBe(1)
})
it('isometric hit tests round-trip tile centers at compact and portrait sizes',()=>{for(const [w,h] of [[320,100],[390,315],[900,430]])for(let x=0;x<SIZE;x++)for(let y=0;y<SIZE;y++){const cam=camera(w,h),p=iso(x,y);expect(unproject(cam.ox+p.x*cam.s,cam.oy+p.y*cam.s,cam)).toEqual({x,y})}expect(dailyIndex(new Date('2026-12-30T00:00Z'))).toBe(dailyIndex(new Date('2026-12-30T20:00Z')))})
import {pickTarget} from '../public/games/havenlight-sanctuary/art.mjs'
import {readFileSync} from 'node:fs'
it('high rescue markers are tappable and the game opts into scoped touch lock',()=>{
 const s=makeChapter(0),cam=camera(390,315),p=s.people[0],v=iso(p.x,p.y);
 expect(pickTarget(cam.ox+v.x*cam.s,cam.oy+(v.y-30)*cam.s,cam,s)).toEqual({x:p.x,y:p.y});
 const portal=readFileSync(new URL('../src/pages/Play.tsx',import.meta.url),'utf8');
 const css=readFileSync(new URL('../public/games/havenlight-sanctuary/style.css',import.meta.url),'utf8');
 const js=readFileSync(new URL('../public/games/havenlight-sanctuary/game.mjs',import.meta.url),'utf8');
 expect(portal).toContain("game?.id === 'havenlight-sanctuary'");expect(css).toContain('touch-action:none');expect(js).toContain('touchOptions={capture:true,passive:false}')
})
