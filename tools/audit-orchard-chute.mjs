// Local-only exhaustive Orchard Chute physics audit. Run without opening a browser.
// node tools/audit-orchard-chute.mjs [--candidate|--crowd-candidate|--level] START END
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createGameForLevel,levelCandidate,crowdCandidate,levelFor,LEVELS,WIDTH,HEIGHT,vec} from '../public/games/orchard-chute/engine.mjs';
const sandbox={module:{exports:{}},exports:{},console};
vm.runInNewContext(readFileSync(new URL('../public/games/junkyard-jamboree/matter.min.js',import.meta.url),'utf8'),sandbox);
const Matter=sandbox.module.exports;
export function geometrySignature(level){return createHash('sha256').update(JSON.stringify([level.gates.map(g=>[g.x,g.y,g.width,g.depth]),level.fruits.map(f=>[f.x,f.y,f.rx,f.ry])])).digest('hex');}
export function solve(level,{initial=180,interval=210,early=true}={}){
  const g=createGameForLevel(Matter,level);let calls=0;
  const settle=(max)=>{let calm=0;for(let j=0;j<max;j++){g.step();if(g.phase==='won'||g.phase==='lost')break;
    if(early&&j>65&&!g.processing.length&&g.pieces.every(p=>Math.hypot(p.body.velocity.x,p.body.velocity.y)<.12&&Math.abs(p.body.angularVelocity)<.015)){if(++calm>=18)break;}else calm=0;}};
  settle(initial);
  while(g.phase==='playing'&&calls++<90){if(!g.pieces.length){settle(80);break;}
    const p=[...g.pieces].sort((a,b)=>b.mass-a.mass)[0].body,b=p.bounds,pos=p.position,wide=b.max.x-b.min.x>b.max.y-b.min.y;
    const a=wide?vec(pos.x,0):vec(0,pos.y),z=wide?vec(pos.x,HEIGHT-1):vec(WIDTH,pos.y);
    let r=g.cut(a,z);if(!r.count)r=g.cut(wide?vec(0,pos.y):vec(pos.x,0),wide?vec(WIDTH,pos.y):vec(pos.x,HEIGHT-1));
    if(!r.count&&!g.nudge())break;settle(interval);
  }
  settle(700);
  const delta=Math.abs(g.total-g.puree.reduce((a,b)=>a+b,0));
  return {won:g.phase==='won'&&!g.pieces.length&&!g.processing.length&&g.percent===100&&delta<1e-4,cuts:level.limit-g.moves,delta,ticks:g.ticks,phase:g.phase,percent:g.percent};
}
if(process.argv[1]&&new URL('file:'+process.argv[1]).pathname===new URL(import.meta.url).pathname){
  const candidates=process.argv[2]==='--candidate',crowds=process.argv[2]==='--crowd-candidate',start=Number(process.argv[3]||1),end=Number(process.argv[4]||LEVELS);
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end<start)throw Error('Invalid range');
  for(let n=start;n<=end;n++){const level=crowds?crowdCandidate(n):candidates?levelCandidate(n):levelFor(n);let result=solve(level);if(!result.won)result=solve(level,{initial:180,interval:210,early:false});
    if(!result.won)result=solve(level,{initial:220,interval:240,early:false});console.log(JSON.stringify({id:n,signature:geometrySignature(level),fruits:level.fruits.length,gates:level.gates.length,...result}));}
}
