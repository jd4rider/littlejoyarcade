import {it,expect} from 'vitest'
import {newShift,restore,step,move,COUNT,W,H,RECEPTION,TONIC,EXPAND,PACK,SPOTS,bagCapacity,expandCost,packCost,complete,dailyIndex} from '../public/games/kindred-clinic/engine.mjs'
import {camera,guide} from '../public/games/kindred-clinic/art.mjs'
function tick(s,secs){for(let n=0;n<Math.ceil(secs/.05);n++)step(s,0,0,.05)}
function go(s,p){for(let n=0;n<250;n++){const dx=p.x-s.player.x,dy=p.y-s.player.y,d=Math.hypot(dx,dy);if(d<3)return;step(s,dx/d,dy/d,.025)}throw Error('movement blocked '+JSON.stringify({p,player:s.player}))}
function visit(s,p){go(s,{x:180,y:s.player.y});go(s,{x:180,y:p.y});go(s,p)}
function solve(s){
 let n=0;while(!complete(s)){if(++n>80)throw Error('stalled stage '+s.index);visit(s,RECEPTION);tick(s,1.2);visit(s,TONIC);tick(s,2.1);
  for(let i=0;i<s.open;i++){let b=s.beds[i];if(b.phase==='empty')continue;const p={x:SPOTS[i].sx,y:SPOTS[i].y};visit(s,p);tick(s,1.6);if(b.phase==='waiting'&&s.bag===0){visit(s,TONIC);tick(s,2.1);visit(s,p);tick(s,1.6)}}
  if(!complete(s)&&s.open<6&&s.coins>=expandCost(s)){const old=s.open;visit(s,EXPAND);tick(s,.3);expect(s.open).toBe(old+1)}
  if(!complete(s)&&s.pack<3&&s.coins>=packCost(s)){const old=s.pack;visit(s,PACK);tick(s,.3);expect(s.pack).toBe(old+1)}
 }
 return s
}
it('all 120 distinct shifts can be fully played via physical movement, admission, collection and treatment',()=>{
 const signatures=new Set();
 for(let i=0;i<COUNT;i++){const s=newShift(i),sig=JSON.stringify([s.open,s.patients]);expect(signatures.has(sig)).toBe(false);signatures.add(sig);expect(s).toEqual(newShift(i));solve(s);expect(s.treated).toBe(s.patients.length);expect(s.discharged).toBe(s.patients.length);expect(s.earned).toBe(s.patients.reduce((n,p)=>n+p.reward,0));expect(s.bag).toBeLessThanOrEqual(bagCapacity(s));expect(s.time).toBeGreaterThan(0);expect(restore(i,s)).toEqual(s)}
 expect(signatures.size).toBe(COUNT)
},30000)
it('stations need physical proximity, beds block motion, remedies and coins are conserved',()=>{
 const s=newShift(0);go(s,{x:180,y:300});tick(s,1);expect(s.bag).toBe(0);expect(s.coins).toBe(0);
 const initial=s.next;visit(s,RECEPTION);tick(s,1);expect(s.next).toBe(s.open);expect(s.next).toBeGreaterThanOrEqual(initial);visit(s,TONIC);tick(s,2);expect(s.bag).toBe(bagCapacity(s));const old=s.bag,spot=SPOTS[0];
 visit(s,{x:spot.sx,y:spot.y});tick(s,1.5);expect(s.discharged).toBe(1);expect(s.bag).toBe(old-s.patients[0].need);expect(s.coins).toBe(s.patients[0].reward);
 for(let i=0;i<200;i++)move(s,-1,0,.05);expect(s.player.x).toBeGreaterThan(spot.x+28);expect(s.player.x).toBeLessThan(W);expect(s.player.y).toBeLessThan(H);
})
it('saving halfway resumes real treatment safely and upgrades fire once per entry',()=>{
 const s=newShift(0);visit(s,RECEPTION);tick(s,1.2);visit(s,TONIC);tick(s,2);visit(s,{x:SPOTS[0].sx,y:SPOTS[0].y});expect(restore(0,s)).toEqual(s);
 tick(s,2);visit(s,{x:SPOTS[1].sx,y:SPOTS[1].y});tick(s,2);
 expect(s.coins).toBeGreaterThanOrEqual(expandCost(s));const old=s.open,coins=s.coins,cost=expandCost(s);visit(s,EXPAND);tick(s,2);expect(s.open).toBe(old+1);expect(s.coins).toBe(coins-cost);
 const corrupt={...s,beds:[...s.beds]};corrupt.beds[1]={phase:'reward',patient:999,left:0,coins:10};expect(restore(0,corrupt)).toEqual(newShift(0))
})
it('guides are actionable and camera fits 320px compact, portrait and desktop',()=>{const s=newShift(0);expect(guide(s).target).toEqual(RECEPTION);for(const [w,h]of [[320,150],[390,370],[1100,450]]){const c=camera(w,h);expect(c.ox).toBeGreaterThanOrEqual(0);expect(c.ox+W*c.sx).toBeLessThanOrEqual(w);expect(c.oy+H*c.sy).toBeLessThanOrEqual(h+2)}expect(dailyIndex(new Date('2026-12-30T00:00Z'))).toBe(dailyIndex(new Date('2026-12-30T22:00Z')))})
import {readFileSync} from 'node:fs'
it('the embedded joystick handles native touch cancellation and opts into the scoped document lock',()=>{
 const js=readFileSync(new URL('../public/games/kindred-clinic/game.mjs',import.meta.url),'utf8');
 const css=readFileSync(new URL('../public/games/kindred-clinic/style.css',import.meta.url),'utf8');
 const portal=readFileSync(new URL('../src/pages/Play.tsx',import.meta.url),'utf8');
 expect(js).toContain('touchOptions={capture:true,passive:false}');
 expect(js).toContain("document.addEventListener('touchcancel'");
 expect(js).toContain("window.addEventListener('blur'");
 expect(css).toContain('touch-action:none');
 expect(portal).toContain("game?.id === 'kindred-clinic'");
})
