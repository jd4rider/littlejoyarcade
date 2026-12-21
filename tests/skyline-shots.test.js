import {describe,it,expect} from 'vitest'
import * as e from '../public/games/skyline-shots/engine.js'
const manual=[[0,.51],[.2,.58],[-.18,.60],[0,.67],[-.31,.60]]
describe('Skyline Shots manual aim',()=>{
 it('physical shots manually aimed at different angles and powers score from all five positions',()=>{for(let i=0;i<manual.length;i++)expect(e.resolve(e.SPOTS[i],...manual[i]).scored).toBe(true)})
 it('same inputs create identical velocity regardless of spot distance; wing aim is not snapped to the hoop',()=>{
 const a=e.release(e.SPOTS[0],0,.51),b=e.release(e.SPOTS[3],0,.51);expect(a.vx).toBe(b.vx);expect(a.vz).toBe(b.vz);expect(a.vy).toBe(b.vy)
 expect(e.resolve(e.SPOTS[1],0,.58).scored).toBe(false);expect(e.resolve(e.SPOTS[2],0,.60).scored).toBe(false)
 })
 it('pullback determines opposite horizontal aim and independent power; upward drags have no power',()=>{
 const g=e.gesture(-20,34,320,200);expect(g.aim).toBeCloseTo(.146875);expect(g.power).toBeCloseTo(.5);expect(e.gesture(0,-20,320,200).power).toBe(0)
 expect(e.resolve(e.SPOTS[0],0,.12).scored).toBe(false);expect(e.resolve(e.SPOTS[0],.64,.51).scored).toBe(false)
 })
 it('progresses through all five spots with 15 shots and streak bonuses',()=>{const g=e.newGame();for(let i=0;i<15;i++){expect(g.spot).toBe(Math.floor(i/3));e.finish(g,true)}expect(g.over).toBe(true);expect(g.score).toBe(55);expect(g.made).toBe(15);expect(e.finish(g,true)).toBe(false)})
 it('sets a swish time only from an actual down-crossing and retains highest record',()=>{const made=e.resolve(e.SPOTS[0],0,.51),miss=e.resolve(e.SPOTS[0],.5,.51);expect(made.scoreTime).toBeGreaterThan(0);expect(miss.scoreTime).toBeUndefined();const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};expect(e.saveBest(s,10)).toBe(10);expect(e.saveBest(s,4)).toBe(10);expect(e.readBest(s)).toBe(10)})
})
