import {it,expect} from 'vitest'
import {COUNT,SIZE,TYPES,REPAIRS,roomAt,restore,completed,warmth,dailyIndex,order,selectRepair,make,transfer,recycle,matching,deliver,canRepair,repair} from '../public/games/hearthlight-cottage/engine.mjs'
import {readFileSync} from 'node:fs'
function makeOrder(s){const o=order(s);for(let n=0;n<100;n++){
 const match=s.board.findIndex((_,i)=>matching(s,i));if(match>=0)return match;
 let merged=false;for(let tier=o.tier-1;tier>=1;tier--){const ids=s.board.flatMap((x,i)=>x?.type===o.type&&x.tier===tier?[i]:[]);if(ids.length>=2){expect(transfer(s,ids[0],ids[1])).toBe('merge');merged=true;break}}if(merged)continue;
 if(make(s,o.type)<0){const i=s.board.findIndex(x=>x&&x.type!==o.type);if(i<0)throw Error('board full');expect(recycle(s,i)).toBe(true)}
 }throw Error('order impossible')
}
it('all 96 unique seeded cottages can be restored using real merges, orders and balances',()=>{
 const sigs=new Set();
 for(let i=0;i<COUNT;i++){const s=roomAt(i);expect(roomAt(i)).toEqual(s);const signature=JSON.stringify([s.board,s.repairs]);expect(sigs.has(signature)).toBe(false);sigs.add(signature);expect(warmth(s)).toBe(10);let before=10;
 for(const k of REPAIRS){expect(selectRepair(s,k)).toBe(true);while(!canRepair(s)){const j=makeOrder(s);expect(deliver(s,j)).toBeGreaterThan(0)}const c=s.coins,cost=s.repairs[k].cost;expect(repair(s)).toBe(true);expect(s.coins).toBe(c-cost);expect(warmth(s)).toBeGreaterThan(before);before=warmth(s);expect(repair(s,k)).toBe(false)}
 expect(completed(s)).toBe(true);expect(warmth(s)).toBe(100);expect(s.earned-s.coins).toBe(REPAIRS.reduce((n,k)=>n+s.repairs[k].cost,0));expect(restore(i,s)).toEqual(s)
 }
 expect(sigs.size).toBe(COUNT)
},30000)
it('valid moves conserve material, mismatched merges do nothing and order delivery cannot create money twice',()=>{
 const s=roomAt(0),a=s.board.findIndex(x=>x?.type==='brick'),b=s.board.findIndex((x,i)=>i!==a&&x?.type==='brick'),c=s.board.findIndex(x=>x?.type==='wood'),empty=s.board.indexOf(null);
 expect(transfer(s,a,c)).toBe('invalid');expect(s.board[a].tier).toBe(1);expect(transfer(s,a,empty)).toBe('move');expect(s.board[a]).toBeNull();expect(transfer(s,empty,b)).toBe('merge');expect(s.board[b].tier).toBe(2);expect(deliver(s,b)).toBe(8);expect(deliver(s,b)).toBe(0);expect(s.coins).toBe(8);expect(repair(s,'wall')).toBe(true);expect(s.coins).toBe(0)
})
it('free crates and recycling remove board deadlocks, corrupted save balances are rejected',()=>{
 const s=roomAt(0);while(make(s,'wood')>=0){}expect(s.board.every(Boolean)).toBe(true);expect(make(s,'wood')).toBe(-1);expect(recycle(s,0)).toBe(true);expect(make(s,'brick')).toBe(0);expect(restore(0,{...s,coins:100,earned:100,done:{wall:true}})).toEqual(roomAt(0));expect(dailyIndex(new Date('2026-12-30T00:00Z'))).toBe(dailyIndex(new Date('2026-12-30T22:00Z')))
})
it('uses native nonpassive touch for drag and a scoped outer document lock',()=>{const js=readFileSync(new URL('../public/games/hearthlight-cottage/game.mjs',import.meta.url),'utf8'),css=readFileSync(new URL('../public/games/hearthlight-cottage/style.css',import.meta.url),'utf8'),portal=readFileSync(new URL('../src/pages/Play.tsx',import.meta.url),'utf8');expect(js).toContain('touchOptions={capture:true,passive:false}');expect(js).toContain("document.addEventListener('touchcancel'");expect(css).toContain('#board,.tile{touch-action:none');expect(portal).toContain("game?.id === 'hearthlight-cottage'")})
