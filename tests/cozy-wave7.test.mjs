import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave7/models.mjs'
describe('Wave 7 cozy strategy labs',()=>{
 for(const m of games)for(let l=0;l<m.levels;l++)it(m.id+' completes authored round '+(l+1),()=>{let s={...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro};for(let a of m.route(l)){expect(s.done).toBe(false);let tag=m.render(s).match(new RegExp('data-act="'+a+'"[^>]*>'))?.[0];expect(tag).toBeTruthy();expect(tag).not.toContain('disabled');m.step(s,a)}expect(s.done).toBe(true);expect(s.won).toBe(true)})
 it('capacity, invalid anchors and unavailable production are rejected',()=>{let m=byId['chestnut-cottage-floorplan'],s=m.create(0);expect(m.step(s,'place:0')).toBe('blocked');expect(m.step(s,'check')).toBe('blocked');m=byId['pecan-recipe-reactor'];s=m.create(0);expect(m.step(s,'make:3')).toBe('blocked');m=byId['maple-crate-depot'];s=m.create(0);expect(m.step(s,'dispatch')).toBe('blocked')})
 it('deadline and water failures do not count as a win',()=>{let m=byId['lilac-charging-club'],s=m.create(0);m.step(s,'wait');m.step(s,'wait');expect(s.done).toBe(true);expect(s.won).toBe(false);m=byId['mistletoe-reservoir'];s=m.create(0);m.step(s,'release:1');m.step(s,'release:1');expect(s.done).toBe(true);expect(s.won).toBe(false)})
 it('all IDs and first solution paths are distinct',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
