import {describe,it,expect} from 'vitest'
import * as e from '../public/games/skyline-shots/engine.js'
describe('Skyline Shots',()=>{
 it('ideal shots pass down through the hoop at every position',()=>{for(const s of e.SPOTS)expect(e.resolve(s,0,s.target).scored).toBe(true)})
 it('weak shots and badly aimed swipes miss',()=>{for(const s of e.SPOTS){expect(e.resolve(s,0,.14).scored).toBe(false);expect(e.resolve(s,.75,s.target).scored).toBe(false)}})
 it('a forgiving straight flick matches free throw power',()=>{const g=e.gesture(0,-100,300,200);expect(g.power).toBeCloseTo(.55);expect(e.resolve(e.SPOTS[0],g.aim,g.power).scored).toBe(true)})
 it('progresses through all five spots with 15 shots and streak bonuses',()=>{const g=e.newGame();for(let i=0;i<15;i++){expect(g.spot).toBe(Math.floor(i/3));e.finish(g,true)}expect(g.over).toBe(true);expect(g.score).toBe(55);expect(g.made).toBe(15);expect(e.finish(g,true)).toBe(false)})
 it('retains the highest local record and tolerates disabled storage',()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};expect(e.saveBest(s,10)).toBe(10);expect(e.saveBest(s,4)).toBe(10);expect(e.readBest(s)).toBe(10)})
})
