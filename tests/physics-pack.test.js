import {describe,it,expect} from 'vitest'
import * as golf from '../public/games/pocket-puttworks/game.js'
import * as pend from '../public/games/parcel-pendulum/game.js'
import * as balance from '../public/games/cairn-balance/game.js'
const dt=1/120;
function settle(g,s,condition,frames=2000){for(let i=0;i<frames&&!condition(s);i++)g.step(s,dt)}
describe('Pocket Puttworks physics',()=>{
 it('three designed rooms are solvable by actual manual shot sequences',()=>{
  const solutions=[[[30,-65]],[[10,-70],[20,-70]],[[25,-70]]]
  for(let i=0;i<3;i++){const s=golf.init(i);for(const a of solutions[i]){expect(golf.launch(s,...a)).toBe(true);settle(golf,s,q=>q.rest)}expect(s.won).toBe(true);expect(s.strokes).toBe(solutions[i].length);if(i===2)expect(s.bell).toBe(true)}
 })
 it('dead-zone does not count as a stroke; weak shot misses without auto aim',()=>{const s=golf.init(0);expect(golf.launch(s,2,-1)).toBe(false);expect(s.strokes).toBe(0);expect(golf.launch(s,10,-9)).toBe(true);settle(golf,s,q=>q.rest);expect(s.won).toBe(false)})
})
describe('Parcel Pendulum physics',()=>{
 it('each bin has a physical release window in the first few swings',()=>{for(let i=0;i<3;i++){const s=pend.init(i);let found=false;for(let t=0;t<1300&&!found;t++){pend.step(s,dt);if(t%4)continue;const trial={...s};pend.drop(trial);settle(pend,trial,q=>q.won||q.miss>0);found=trial.won}expect(found).toBe(true)}})
 it('incorrect release lands outside a narrow bin and resets',()=>{const s=pend.init(1);pend.drop(s);settle(pend,s,q=>q.miss>0);expect(s.won).toBe(false);settle(pend,s,q=>!q.fall);expect(s.fall).toBeNull();expect(s.attempts).toBe(1)})
})
describe('Cairn Balance physics',()=>{
 it('all puzzles have a zero-torque arrangement and must remain stable to win',()=>{for(let l=0;l<3;l++){const s=balance.init(l);let solution;function go(i,used){if(i===s.positions.length){if(balance.torque(s)===0)solution=[...s.positions];return}for(let j=0;j<6&&!solution;j++)if(!used.has(j)){s.positions[i]=j;used.add(j);go(i+1,used);used.delete(j)}}go(0,new Set());expect(solution).toBeDefined();s.positions.fill(-1);for(let i=0;i<solution.length;i++)balance.place(s,i,solution[i]);expect(balance.torque(s)).toBe(0);expect(s.won).toBe(false);settle(balance,s,q=>q.won);expect(s.won).toBe(true)}})
 it('unbalanced beam settles at tilt and occupied slots swap rather than duplicate',()=>{const s=balance.init(0);balance.place(s,0,0);balance.place(s,1,0);expect(s.positions).toEqual([-1,0,-1]);settle(balance,s,q=>false,500);expect(s.angle).toBeLessThan(-.1);expect(s.won).toBe(false)})
})
