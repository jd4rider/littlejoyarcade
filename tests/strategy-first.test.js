import {test} from 'vitest'
import assert from 'node:assert/strict';
import * as r from '../public/games/meadow-reversi/engine.mjs';
import * as c from '../public/games/acorn-checkers/engine.mjs';
import * as g from '../public/games/garden-squares/engine.mjs';
import * as n from '../public/games/river-stones/engine.mjs';
test('strategy-first game rule regressions',()=>{
let s=r.initial();assert.equal(r.legal(s.b,1).length,4);assert.equal(r.move(s,0),null);for(let i=0;i<70&&!s.end;i++)s=r.move(s,r.choose(s));assert.equal(s.end,true);
let cs=c.initial();assert.equal(c.legal(cs).length,7);assert.equal(c.move(cs,0,1),null);let b=Array(64).fill(0);b[42]=1;b[35]=2;b[21]=2;cs={b,turn:1,chain:-1,end:false};assert.equal(c.legal(cs)[0].capture,35);cs=c.move(cs,42,28);assert.equal(cs.chain,28);cs=c.move(cs,28,14);assert.equal(cs.turn,2);assert.equal(cs.b[35],0);assert.equal(cs.b[21],0);assert.equal(cs.end,true);let cc=Array(64).fill(0);cc[10]=1;cc[1]=0;cc[40]=2;assert.equal(c.move({b:cc,turn:1,chain:-1,end:false},10,1).b[1],3);
let gs=g.initial();assert.equal(g.edges(gs).length,40);gs=g.move(gs,'h',0);gs=g.move(gs,'h',4);gs=g.move(gs,'v',0);gs=g.move(gs,'v',1);assert.equal(gs.boxes[0],2);assert.equal(gs.turn,2);for(let i=0;i<36&&!gs.end;i++){let m=g.choose(gs);gs=g.move(gs,m.k,m.i)}assert(gs.end);assert.equal(gs.boxes.filter(Boolean).length,16);
for(let l=0;l<3;l++){let ns=n.initial(l);while(!ns.end){let m=n.choose(ns);assert(m[1]>0);let next=n.move(ns,...m);assert(next);if(ns.p.reduce((a,b)=>a^b,0)!==0)assert.equal(next.p.reduce((a,b)=>a^b,0),0);ns=next}}
console.log('Reversi, Checkers, Dots & Boxes, Nim rules passed.');
})
