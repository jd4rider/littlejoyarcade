import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave10/models.mjs'
describe('Wave 10 cozy finale',()=>{
 for(const m of games)for(let l=0;l<m.levels;l++)it(m.id+' complete round '+(l+1),()=>{let s={...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro};for(let a of m.route(l)){expect(s.done).toBe(false);let tag=m.render(s).match(new RegExp('data-act="'+a+'"[^>]*>'))?.[0];expect(tag).toBeTruthy();expect(tag).not.toContain('disabled');m.step(s,a)}expect(s.done).toBe(true);expect(s.won).toBe(true)})
 it('premature checks and infeasible grants are rejected',()=>{let m=byId['wren-survey-reserve'],s=m.create(0);expect(m.step(s,'submit')).toBe('blocked');m=byId['chestnut-habitat-corridor'];s=m.create(0);expect(m.step(s,'check')).toBe('blocked');m=byId['tansy-research-grants'];s=m.create(0);expect(m.step(s,'fund:3')).toBe('blocked')})
 it('shortage and missed relay deadlines are meaningful losses',()=>{let m=byId['sunrise-solar-cooperative'],s=m.create(0);m.step(s,'day');expect(s.done).toBe(true);expect(s.won).toBe(false);m=byId['pigeon-post-relay'];s=m.create(0);for(let i=0;i<3;i++)m.step(s,'hour');expect(s.done).toBe(true);expect(s.won).toBe(false)})
 it('all IDs and first route paths are distinct',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
