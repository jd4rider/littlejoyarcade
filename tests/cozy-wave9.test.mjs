import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave9/models.mjs'
describe('Wave 9 cozy community labs',()=>{
 for(const m of games)for(let l=0;l<m.levels;l++)it(m.id+' complete round '+(l+1),()=>{let s={...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro};for(let a of m.route(l)){expect(s.done).toBe(false);let tag=m.render(s).match(new RegExp('data-act="'+a+'"[^>]*>'))?.[0];expect(tag).toBeTruthy();expect(tag).not.toContain('disabled');m.step(s,a)}expect(s.done).toBe(true);expect(s.won).toBe(true)})
 it('premature approval, inadequate stock and unavailable work are rejected',()=>{let m=byId['oakwood-pantry-forecast'],s=m.create(0);expect(m.step(s,'check')).toBe('blocked');expect(s.won).not.toBe(true);m=byId['oriole-workboard'];s=m.create(0);expect(m.step(s,'review:0')).toBe('blocked');m=byId['bluebell-sun-court'];s=m.create(0);expect(m.step(s,'check')).toBe('blocked')})
 it('queue and access budget failures are losses',()=>{let m=byId['hazel-ticket-queues'],s=m.create(0);for(let i=0;i<5&&!s.done;i++)m.step(s,'route:0');expect(s.done).toBe(true);expect(s.won).toBe(false);m=byId['pearl-archive-access'];s=m.create(0);for(let i=0;i<6&&!s.done;i++)m.step(s,'serve');expect(s.done).toBe(true);expect(s.won).toBe(false)})
 it('all IDs and first route paths are distinct',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
