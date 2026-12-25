import {describe,it,expect} from 'vitest'
import {games,byId} from '../public/games/_cozy-wave8/models.mjs'
describe('Wave 8 cozy discovery labs',()=>{
 for(const m of games)for(let l=0;l<m.levels;l++)it(m.id+' complete round '+(l+1),()=>{let s={...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro};for(let a of m.route(l)){expect(s.done).toBe(false);let tag=m.render(s).match(new RegExp('data-act="'+a+'"[^>]*>'))?.[0];expect(tag).toBeTruthy();expect(tag).not.toContain('disabled');m.step(s,a)}expect(s.done).toBe(true);expect(s.won).toBe(true)})
 it('unavailable and unfair decisions cannot win',()=>{let m=byId['indigo-assembly-line'],s=m.create(0);expect(m.step(s,'power:5')).toBe('blocked');m=byId['fable-quality-sampling'];s=m.create(0);expect(m.step(s,'bad')).toBe('blocked');expect(s.done).toBe(true);expect(s.won).toBe(false);m=byId['rosewood-signpost-flow'];s=m.create(0);expect(m.step(s,'open')).toBe('blocked')})
 it('deadlines and cold-chain overrun are meaningful losses',()=>{let m=byId['belfry-priority-desk'],s=m.create(0);for(let i=0;i<4&&!s.done;i++)m.step(s,'wait');expect(s.done).toBe(true);expect(s.won).toBe(false);m=byId['frosted-parcel-cold-chain'];s=m.create(0);m.step(s,'load:2');m.step(s,'go:2');m.step(s,'go:0');expect(s.done).toBe(true);expect(s.won).toBe(false)})
 it('all titles and first route paths are distinct',()=>{expect(new Set(games.map(m=>m.id)).size).toBe(16);expect(new Set(games.map(m=>m.route(0).join(','))).size).toBe(16)})
})
