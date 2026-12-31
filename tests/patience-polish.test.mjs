import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {cardParts,fanGeometry} from '../public/games/_patience-replay/polish.mjs'
const ids=['aces-kings-arch','bristol-boughs','nestor-nook','crescent-cards','grandfather-dial','simon-silk','labyrinth-lanes','four-seasons-cross']
describe('Patience visual presentation',()=>{
 it('keeps traditional rank/suit identities and red/black distinctions',()=>{
  expect(cardParts('A♠')).toEqual({rank:'A',suit:'♠',name:'spades',red:false});expect(cardParts('10♥')).toEqual({rank:'10',suit:'♥',name:'hearts',red:true});expect(cardParts('6♦').red).toBe(true);expect(cardParts('2♣').red).toBe(false);expect(cardParts('A')).toBeNull()
 })
 it('scales a true dimensional fan within phone and desktop geometry',()=>{
  for(const [w,h] of [[35,70],[38,112],[80,120],[88,235],[100,300]])for(let count=1;count<=10;count++){let g=fanGeometry(w,h,count);expect(g.width).toBeGreaterThan(0);expect(g.height).toBeGreaterThan(0);expect(g.width).toBeLessThanOrEqual(w);expect(g.height+(count-1)*g.step).toBeLessThanOrEqual(h+1e-8);if(count>1)expect(g.step).toBeGreaterThan(0)}
 })
 it('limits the new card renderer and stylesheet to the eight original patience wrappers',()=>{
  for(const id of ids) {const t=readFileSync(new URL('../public/games/'+id+'/index.html',import.meta.url),'utf8');expect(t).toContain('_patience-replay/polish.css?v=1.2.0');expect(t).toContain('app.mjs?v=3')}
  for(const n of ['8','10']){const a=readFileSync(new URL('../public/games/_tabletop'+n+'-kit/app.mjs',import.meta.url),'utf8');expect(a).toContain('g.solo&&hasDeals(g.mode)?setupPatience');expect(a).toContain('else for(const z of zones)')}
 })
})
