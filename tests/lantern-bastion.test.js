import { describe, expect, it } from 'vitest'
import * as e from '../public/games/lantern-bastion/engine.js'
const settle = r => { for(let i=0;i<9000&&r.phase==='fight';i++)e.tick(r,.1); expect(r.phase).not.toBe('fight') }
function opener(r){expect(e.place(r,5,'ember')).toBe(true);expect(e.place(r,6,'frost')).toBe(true);expect(e.place(r,11,'ember')).toBe(true)}
describe('Lantern Bastion',()=>{
  it('seeds a contiguous mirrored board with unique build sites and date-stable daily',()=>{
    for(const seed of [1,10000,20261221,123456789]){
      const a=e.createRun(seed), b=e.createRun(seed)
      expect(a.path).toEqual(b.path); expect(a.pads).toEqual(b.pads)
      const track=new Set(a.path.map(p=>p.x+':'+p.y))
      expect(track.size).toBe(a.path.length);expect(new Set(a.pads.map(p=>p.x+':'+p.y)).size).toBe(a.pads.length)
      expect(a.pads.every(p=>!track.has(p.x+':'+p.y))).toBe(true)
      a.path.slice(1).forEach((p,i)=>expect(Math.abs(p.x-a.path[i].x)+Math.abs(p.y-a.path[i].y)).toBe(1))
      expect(e.wavePlan(a)).toEqual(e.wavePlan(b))
    }
    expect(e.dailySeed(new Date('2026-12-21T23:59:00Z'))).toBe(20261221)
  })
  it('enforces purchases, upgrades, sale refund, and building only between waves',()=>{
    const r=e.createRun(42)
    expect(e.place(r,-1,'ember')).toBe(false);expect(e.place(r,0,'invalid')).toBe(false)
    expect(e.place(r,0,'ember')).toBe(true);expect(r.gold).toBe(105)
    expect(e.place(r,0,'frost')).toBe(false)
    expect(e.upgrade(r,0)).toBe(true);expect(e.upgrade(r,0)).toBe(true)
    expect(e.upgrade(r,0)).toBe(false);expect(r.gold).toBe(19)
    expect(e.place(r,1,'ember')).toBe(false);expect(e.sell(r,0)).toBe(true);expect(r.gold).toBe(110)
    expect(e.launch(r)).toBe(false);expect(e.place(r,2,'frost')).toBe(true);expect(e.launch(r)).toBe(true)
    expect(e.place(r,1,'ember')).toBe(false);expect(e.sell(r,2)).toBe(false);expect(e.upgrade(r,2)).toBe(false)
  })
  it('clears a first wave, pauses without advancing, and offers distinct valid choices',()=>{
    const a=e.createRun(42), b=e.createRun(42)
    for(const r of [a,b]){
      opener(r);e.launch(r);r.paused=true;e.tick(r,.3);expect(r.time).toBe(0);r.paused=false;settle(r)
      expect(r.phase).toBe('relic');expect(r.hearts).toBe(12);expect(r.cleared).toBe(1);expect(r.waveKills).toBe(10)
    }
    expect(a.draft).toEqual(b.draft);expect(new Set(a.draft.map(x=>x.id)).size).toBe(3)
    expect(e.chooseRelic(a,'not-offered')).toBe(false)
    const id=a.draft[0].id;expect(e.chooseRelic(a,id)).toBe(true);expect(a.relics[id]).toBe(1)
    expect(e.chooseRelic(a,id)).toBe(false);expect(a.branches).toHaveLength(2);expect(a.branches[0]).not.toBe(a.branches[1])
    expect(e.chooseBranch(a,'invalid')).toBe(false);expect(e.chooseBranch(a,a.branches[0])).toBe(true);expect(a.wave).toBe(2);expect(a.phase).toBe('build')
  })
  it('relics and upgrades meaningfully change tower stats',()=>{
    const r=e.createRun(123);e.place(r,5,'ember');const t=e.towerAt(r,5), base=e.stats(r,t)
    e.upgrade(r,5);expect(e.stats(r,t).damage).toBeGreaterThan(base.damage)
    r.relics={ember:1,haste:1,range:1};const newStats=e.stats(r,t)
    expect(newStats.damage).toBeGreaterThan(base.damage*1.8);expect(newStats.range).toBeGreaterThan(base.range);expect(newStats.interval).toBeLessThan(base.interval)
  })
  it('supports a complete nine-wave win with actual towers and an imperfect run',()=>{
    const r=e.createRun(20261221,'daily'), order=[5,11,6,13,10,7,12,9,4,2,1,3,8,0]
    while(r.phase==='build'){
      if(r.wave===1)opener(r)
      else {
        for(const i of order){if(!e.towerAt(r,i)){e.place(r,i,[13,7,10].includes(i)?'bloom':[4,12].includes(i)?'frost':'ember');if(r.gold<45)break}}
        for(const i of order)if(e.towerAt(r,i)?.level<3)e.upgrade(r,i)
      }
      e.launch(r);settle(r)
      if(r.phase==='relic'){
        const id=['power','haste','bloom','ember','range','coin','frost','heal'].find(id=>r.draft.some(d=>d.id===id))
        e.chooseRelic(r,id);e.chooseBranch(r,['trail','moth','sprint','stone'].find(id=>r.branches.includes(id)))
      }
    }
    expect(r.phase).toBe('won');expect(r.cleared).toBe(9);expect(r.hearts).toBeGreaterThan(0);expect(r.hearts).toBeLessThan(12)
    const storage=new Map(), adapter={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
    expect(e.saveRecord(adapter,r).wins).toBe(1);expect(e.readRecord(adapter).daily.best).toBe(r.score)
  })
  it('allows leaks, defeat and storage failure',()=>{
    const r=e.createRun(5);e.place(r,0,'frost');r.hearts=1;e.launch(r);settle(r);expect(r.phase).toBe('lost')
    const blocked={getItem:()=>{throw Error('denied')},setItem:()=>{throw Error('denied')}}
    expect(e.readRecord(blocked).best).toBe(0);expect(()=>e.saveRecord(blocked,r)).not.toThrow()
  })
})
