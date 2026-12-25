import {describe,it,expect} from 'vitest'
import * as ramp from '../public/games/ramp-rill/game.js'
import * as magnet from '../public/games/compass-coil/game.js'
import * as spring from '../public/games/spring-parcel/game.js'
import * as sail from '../public/games/drift-dock/game.js'
import * as ballast from '../public/games/ballast-bay/game.js'
import * as lift from '../public/games/lift-link/game.js'
const dt=1/120;
const until=(g,s,done,n=15000)=>{for(let i=0;i<n&&!done(s);i++)g.step(s,dt)};
describe('Physics 100 pack 1',()=>{
 it('Ramp Rill has three solved ramp settings and misses incorrect slopes',()=>{for(let i=0;i<3;i++){let s=ramp.init(i);ramp.slope(s,[305,273,333][i]);ramp.drop(s);until(ramp,s,q=>q.won||q.miss);expect(s.won).toBe(true)}let s=ramp.init(0);ramp.slope(s,200);ramp.drop(s);until(ramp,s,q=>q.won||q.miss);expect(s.won).toBe(false)});
 it('Compass Coil attracts through all three obstacle courses and repelling reverses acceleration',()=>{for(let i=0;i<3;i++){let s=magnet.init(i);for(let [x,y] of s.l.route){for(let n=0;n<6000&&!s.won&&Math.hypot(s.x-x,s.y-y)>12;n++){magnet.magnet(s,x,y);magnet.step(s,dt)}}expect(s.won).toBe(true)}let s=magnet.init(0);magnet.magnet(s,s.x+35,s.y);s.pol=-1;magnet.step(s,dt);expect(s.vx).toBeLessThan(0)});
 it('Spring Parcel catches on the three physical apex bands and rejects insufficient compression',()=>{for(let i=0;i<3;i++){let s=spring.init(i);spring.compress(s,Math.sqrt(2*440*(342-s.l.height))/5.6);spring.launch(s);until(spring,s,q=>q.won||q.miss);expect(s.won).toBe(true)}let s=spring.init(2);spring.compress(s,20);spring.launch(s);until(spring,s,q=>q.won||q.miss);expect(s.won).toBe(false)});
 it('Drift Dock manual rudder and wind trim can pass every gate',()=>{for(let i=0;i<3;i++){let s=sail.init(i);for(let n=0;n<15000&&!s.won&&!s.miss;n++){let gate=s.l.gates[s.passed];sail.control(s,Math.max(-1,Math.min(1,(gate[1]-s.x)*.04-s.l.wind*.19)),.78+s.l.wind*.3);sail.step(s,dt)}expect(s.won).toBe(true)}});
 it('Ballast Bay rise/dive inputs pass every reef gate',()=>{for(let i=0;i<3;i++){let s=ballast.init(i);for(let n=0;n<9000&&!s.won&&!s.miss;n++){let gate=s.l.gates[s.passed];ballast.control(s,.5+(gate[1]-s.y)*.024-s.vy*.007);ballast.step(s,dt)}expect(s.won).toBe(true)}});
 it('Lift Link all courses have valid ballistic handoffs and wrong direction can miss',()=>{for(let i=0;i<3;i++){let s=lift.init(i);for(let j=0;j<s.l.platforms.length-1;j++){let found;for(let n=0;n<1000&&!found;n++){lift.step(s,dt);if(n%4)continue;for(let dir=-1;dir<=1.01&&!found;dir+=.1){let q={...s};lift.jump(q,dir);until(lift,q,z=>z.miss||z.rest,400);if(q.index===j+1)found=q}}expect(found).toBeDefined();Object.assign(s,found)}expect(s.won).toBe(true)}let s=lift.init(0);lift.jump(s,-1);until(lift,s,q=>q.miss||q.rest);expect(s.index).toBe(0)})
})
