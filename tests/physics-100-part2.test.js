import {describe,it,expect} from 'vitest'
import * as rain from '../public/games/rain-diviner/game.js'
import * as grav from '../public/games/gravity-atelier/game.js'
import * as freight from '../public/games/friction-freight/game.js'
import * as lens from '../public/games/lens-lantern/game.js'
import * as hinge from '../public/games/hinge-harbor/game.js'
import * as rotor from '../public/games/centrifuge-station/game.js'
const dt=1/120,until=(g,s,done,n=2400)=>{for(let i=0;i<n&&!done(s);i++)g.step(s,dt)};
describe('Physics 100 pack 2',()=>{
 it('Rain Diviner guides at least twenty real particles into each cup',()=>{for(let i=0;i<3;i++){let s=rain.init(i);rain.guide(s,[-.25,.30,.43][i]);rain.start(s);until(rain,s,q=>q.won||q.phase==='ready');expect(s.won).toBe(true);expect(s.filled).toBeGreaterThanOrEqual(20)}let s=rain.init(0);rain.start(s);until(rain,s,q=>q.won||q.phase==='ready');expect(s.won).toBe(false)})
 it('Gravity Atelier has solvable distinct 3, 5 and 7-turn rooms',()=>{const paths=[[[1,0],[0,1],[-1,0]],[[0,1],[1,0],[0,1],[1,0],[0,1]],[[0,1],[1,0],[0,-1],[-1,0],[0,1],[-1,0],[0,1]]];for(let i=0;i<3;i++){let s=grav.init(i);for(let a of paths[i]){expect(grav.slide(s,...a)).toBe(true);until(grav,s,q=>q.rest)}expect(s.won).toBe(true);expect(s.moves).toBe(paths[i].length)}})
 it('Friction Freight has valid incline/surface settings and respects friction',()=>{for(let i=0;i<3;i++){let s=freight.init(i);s.coat=0;freight.slope(s,[86,124,66][i]);freight.launch(s);until(freight,s,q=>q.won||q.miss);expect(s.won).toBe(true)}let s=freight.init(0);s.coat=0;freight.slope(s,40);freight.launch(s);until(freight,s,q=>q.miss||q.won);expect(s.won).toBe(false)})
 it('Lens Lantern solvable bench geometry focuses and adjustment resets hold',()=>{for(let i=0;i<3;i++){let s=lens.init(i);lens.change(s,(s.l.source+s.l.screen)/2,(s.l.screen-s.l.source)/4);expect(lens.image(s)).toBeCloseTo(s.l.screen);until(lens,s,q=>q.won);expect(s.won).toBe(true)}let s=lens.init(0);lens.change(s,90,90);until(lens,s,q=>false,500);expect(s.won).toBe(false)})
 it('Hinge Harbor target poses have exact fixed-length geometry',()=>{for(let i=0;i<3;i++){let s=hinge.init(i);s.l.solution.forEach((a,j)=>hinge.bend(s,j,a));let points=hinge.joints(s.angles);expect(points[3]).toEqual(s.l.target);until(hinge,s,q=>q.won);expect(s.won).toBe(true)}})
 it('Centrifuge Station all rotors balance with correct counterweights',()=>{let masks=[80,160,146];for(let i=0;i<3;i++){let s=rotor.init(i);for(let j=0;j<8;j++)if((masks[i]>>j)&1)rotor.toggle(s,j);expect(Math.hypot(...rotor.imbalance(s))).toBeLessThan(.001);until(rotor,s,q=>q.won);expect(s.won).toBe(true)}})
})
