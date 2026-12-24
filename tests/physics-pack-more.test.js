import {describe,it,expect} from 'vitest';
import * as marble from '../public/games/marble-mill/game.js'
import * as pebble from '../public/games/pebble-ricochet/game.js'
import * as glider from '../public/games/paper-glider-lab/game.js'
import * as weight from '../public/games/counterweight-cottage/game.js'
import * as rope from '../public/games/rope-ladder/game.js'
import * as domino from '../public/games/domino-garden/game.js'
import * as trolley from '../public/games/trolley-teeter/game.js'
const dt=1/120;
function until(g,s,end,frames=2500){for(let i=0;i<frames&&!end(s);i++)g.step(s,dt)}
describe('Marble Mill',()=>{
 it('all three hand-built rooms have a guided trajectory through gear and exit',()=>{for(let i=0;i<3;i++){const s=marble.init(i);for(const [x,y] of s.l.route){for(let n=0;n<3000&&Math.hypot(s.x-x,s.y-y)>10&&!s.won;n++){marble.tilt(s,(x-s.x)/30,(y-s.y)/30);marble.step(s,dt)}expect(Math.hypot(s.x-x,s.y-y)<20||s.won).toBe(true)}expect(s.gear&&s.won).toBe(true)}})
 it('friction slows marble and closed barriers prevent passing through',()=>{const s=marble.init(0);marble.tilt(s,0,1);until(marble,s,()=>false,500);expect(s.y).toBeLessThan(154);marble.tilt(s,0,0);until(marble,s,()=>false,300);expect(Math.abs(s.vy)).toBeLessThan(1)})
});
describe('Pebble Ricochet',()=>{
 it('bank shots solve three rooms without snapping to targets',()=>{const routes=[[[62,-57]],[[-8,-78],[-85,-29]],[[-43,-71],[69,-29],[13,-85]]];for(let i=0;i<3;i++){let s=pebble.init(i);for(let a of routes[i]){expect(pebble.launch(s,...a)).toBe(true);until(pebble,s,q=>q.rest)}expect(s.won).toBe(true);expect(s.strokes).toBe(routes[i].length)}})
 it('short releases miss, and edge rebounds invert direction',()=>{let s=pebble.init(0);expect(pebble.launch(s,2,2)).toBe(false);pebble.launch(s,80,0);until(pebble,s,q=>q.rest||q.vx<0);expect(s.vx).toBeLessThan(0);expect(s.won).toBe(false)})
});
describe('Paper Glider Lab',()=>{
 it('all wind conditions can be landed by independent launch angles',()=>{const a=[[26,-36],[41,-27],[38,-27]];for(let i=0;i<3;i++){const s=glider.init(i);glider.launch(s,...a[i]);until(glider,s,q=>q.won||q.miss>0);expect(s.won).toBe(true);expect(s.attempts).toBe(1)}})
 it('misdirected glider misses and returns to launch point',()=>{const s=glider.init(2);glider.launch(s,-35,0);until(glider,s,q=>q.miss>0);expect(s.won).toBe(false);until(glider,s,q=>q.rest);expect(s.x).toBe(70);expect(s.attempts).toBe(1)})
});
describe('Counterweight Cottage',()=>{
 it('all pulley targets are solvable; gate has to settle physically before win',()=>{for(let i=0;i<3;i++){const s=weight.init(i),n=s.selected.length;let found;for(let m=0;m<2**n;m++){let sum=s.l.weights.reduce((v,w,j)=>v+((m>>j)&1)*w,0);if(sum===s.l.goal){found=m;break}}expect(found).toBeDefined();for(let j=0;j<n;j++)if((found>>j)&1)weight.toggle(s,j);expect(s.won).toBe(false);until(weight,s,q=>q.won);expect(s.won).toBe(true);expect(Math.abs(s.height-155)).toBeLessThan(3)}})
 it('excess or inadequate weight does not open the gate',()=>{const s=weight.init(0);weight.toggle(s,0);until(weight,s,()=>false,1200);expect(s.won).toBe(false);expect(s.height).toBeGreaterThan(155);weight.toggle(s,0);until(weight,s,()=>false,1000);expect(s.height).toBeGreaterThan(280)})
});
describe('Rope Ladder',()=>{
 it('every handoff course has a physically reachable release window',()=>{for(let i=0;i<3;i++){const s=rope.init(i);for(let j=0;j<s.l.anchors.length-1;j++){let found;for(let n=0;n<1300&&!found;n++){rope.step(s,dt);if(n%4)continue;let q={...s};rope.release(q);until(rope,q,z=>z.index>j||z.miss>0,1300);if(q.index>j)found=q}expect(found).toBeDefined();Object.assign(s,found)}expect(s.won).toBe(true)}})
 it('poor timing misses and returns to current rope',()=>{let s=rope.init(0);rope.release(s);until(rope,s,q=>q.miss>0);expect(s.index).toBe(0);until(rope,s,q=>q.flight===null);expect(s.leaps).toBe(1)})
});
describe('Domino Garden',()=>{
 it('each generated chain puzzle has a complete directional solution',()=>{for(let i=0;i<3;i++){let s=domino.init(i);for(let j of s.l.loose)while(s.dominos[j].dir!==s.dominos[j].correct)domino.rotate(s,j);domino.start(s);until(domino,s,q=>!q.running);expect(s.won).toBe(true);expect(s.dominos.every(d=>d.fallen)).toBe(true)}})
 it('wrong direction interrupts the chain and allows retry',()=>{let s=domino.init(0);domino.start(s);until(domino,s,q=>!q.running);expect(s.won).toBe(false);expect(s.failed).toBe(true);domino.rotate(s,s.l.loose[0]);expect(s.failed).toBe(false);expect(s.dominos.some(d=>d.fallen)).toBe(false)})
});
describe('Trolley Teeter',()=>{
 it('a proportional balance controller can traverse all three trails',()=>{for(let i=0;i<3;i++){const s=trolley.init(i);trolley.begin(s);for(let n=0;n<2000&&!s.won&&!s.fail;n++){trolley.shift(s,-trolley.slope(s,s.distance+5)*1.2/.58);trolley.step(s,dt)}expect(s.won).toBe(true);expect(s.distance).toBe(s.l.length)}})
 it('an uncompensated load tips the cart and allows reset',()=>{const s=trolley.init(2);trolley.begin(s);until(trolley,s,q=>q.fail>0);expect(s.won).toBe(false);expect(s.fail).toBeGreaterThan(0);until(trolley,s,q=>!q.start);expect(s.distance).toBe(0)})
})
