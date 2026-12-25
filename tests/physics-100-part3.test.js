import {describe,it,expect} from 'vitest'
import * as conv from '../public/games/conveyor-kitchen/game.js'
import * as thermal from '../public/games/thermal-tower/game.js'
import * as pressure from '../public/games/pressure-patch/game.js'
import * as elastic from '../public/games/elastic-loom/game.js'
import * as momentum from '../public/games/momentum-market/game.js'
const dt=1/120,until=(g,s,done,n=2400)=>{for(let i=0;i<n&&!done(s);i++)g.step(s,dt)};
describe('Physics 100 pack 3',()=>{
 it('Conveyor Kitchen correct timing delivers every parcel of all shifts',()=>{for(let i=0;i<3;i++){let s=conv.init(i);conv.flip(s);for(let n=0;n<6000&&!s.won&&!s.miss;n++){let p=s.parcels.find(p=>p.route===null);if(p&&p.kind!==s.switch)conv.flip(s);conv.step(s,dt)}expect(s.won).toBe(true);expect(s.delivered).toBe(s.parcels.length)}let s=conv.init(0);conv.flip(s);until(conv,s,q=>q.miss||q.won);expect(s.miss).toBeGreaterThan(0)})
 it('Thermal Tower heat and steering inputs reach every ring',()=>{for(let i=0;i<3;i++){let s=thermal.init(i);for(let n=0;n<20000&&!s.won;n++){let [x,y]=s.l.rings[s.passed],th=.48+Math.max(-.47,Math.min(.47,(s.y-y)*.023+s.vy*.012));thermal.control(s,s.heat<th,(x-s.x)*.04-s.vx*.01-s.l.wind/150);thermal.step(s,dt)}expect(s.won).toBe(true);expect(s.passed).toBe(s.l.rings.length)}})
 it('Pressure Patch player-controlled pressure can settle into every load mark',()=>{for(let i=0;i<3;i++){let s=pressure.init(i);let target=(333-s.l.goal)/276+s.l.load;for(let n=0;n<6000&&!s.won;n++){pressure.valve(s,s.pressure<target-.005?1:s.pressure>target+.005?-1:0);pressure.step(s,dt)}expect(s.won).toBe(true);expect(Math.abs(s.y-s.l.goal)).toBeLessThan(7)}let s=pressure.init(0);pressure.valve(s,-1);until(pressure,s,q=>false,1000);expect(s.y).toBe(333)})
 it('Elastic Loom anchor settings solve all damped equilibrium positions',()=>{for(let i=0;i<3;i++){let s=elastic.init(i);s.l.anchors.forEach((v,j)=>elastic.setAnchor(s,j,v));until(elastic,s,q=>q.won,3000);expect(s.won).toBe(true)}})
 it('Momentum Market appropriate collision mass and velocity solve all stops',()=>{let settings=[[0,71],[2,62],[2,43]];for(let i=0;i<3;i++){let s=momentum.init(i);momentum.choose(s,...settings[i]);momentum.launch(s);until(momentum,s,q=>q.won||q.miss);expect(s.won).toBe(true)}let s=momentum.init(1);momentum.choose(s,0,15);momentum.launch(s);until(momentum,s,q=>q.won||q.miss,5000);expect(s.won).toBe(false)})
})
