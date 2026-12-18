import { describe, expect, it } from 'vitest'
import { createMission, fire, forecast, ORBIT, STEP, tick, WAVES } from '../public/games/comet-catcher/engine.js'
const seconds=(m,s)=>{for(let i=0;i<Math.round(s/STEP)&&!m.result;i++)tick(m)}
const aligned=(m,danger=false)=>({id:99,angle:m.angle,radius:113,drift:0,mark:0,variant:0,danger})

describe('Comet Catcher',()=>{
  it('sweeps a finite-speed tether and catches the closest intersected item',()=>{
    const m=createMission('near')
    m.items=[{...aligned(m),id:17,radius:143},aligned(m)]
    expect(forecast(m)?.id).toBe(99)
    expect(fire(m)).toBe(true)
    expect(m.bolt.tip).toBe(ORBIT)
    expect(fire(m)).toBe(false)
    seconds(m,.04)
    expect(m.caught).toBe(0)
    seconds(m,.19)
    expect(m.caught).toBe(1)
    expect(m.items.map(x=>x.id)).toEqual([17])
    expect(m.score).toBe(10)
  })

  it('hits red junk before scrap behind it, jams the tether, and damages the hull',()=>{
    const m=createMission('hazard')
    m.items=[{...aligned(m,false),radius:145,id:17},aligned(m,true)]
    m.chain=3
    expect(forecast(m)?.danger).toBe(true)
    fire(m);seconds(m,.22)
    expect(m.event.kind).toBe('junk')
    expect(m.chain).toBe(0)
    expect(m.hull).toBe(2)
    expect(m.jam).toBeGreaterThan(0)
    expect(fire(m)).toBe(false)
    seconds(m,1.2)
    expect(fire(m)).toBe(true)
  })

  it('rewards a catch chain, then clears it on an empty shot',()=>{
    const m=createMission('chain')
    for(let i=0;i<2;i++){
      m.items=[aligned(m)];fire(m);seconds(m,.55)
    }
    expect(m.chain).toBe(2)
    expect(m.score).toBe(25)
    m.items=[];fire(m);seconds(m,.55)
    expect(m.chain).toBe(0)
    expect(m.event.kind).toBe('miss')
    expect(m.bestChain).toBe(2)
  })

  it('progresses across three faster waves to a clear with bonus points',()=>{
    expect(WAVES[2].speed).toBeGreaterThan(WAVES[0].speed)
    for(const seed of ['arcade','retry','coast']){
      const m=createMission(seed), visited=new Set()
      for(let i=0;i<3000&&!m.result;i++){
        visited.add(m.wave)
        if(forecast(m)?.danger===false)fire(m)
        tick(m)
      }
      expect([...visited]).toEqual([0,1,2])
      expect(m.result).toBe('clear')
      expect(m.hull).toBe(3)
      expect(m.bestChain).toBe(12)
      expect(m.score).toBeGreaterThan(310)
    }
  })

  it('ends an expired timed wave but never removes practice time or hull',()=>{
    const live=createMission('timer')
    seconds(live,36)
    expect(live.result).toBe('timeout')
    const practice=createMission('timer',true)
    seconds(practice,100)
    expect(practice.result).toBeNull()
    expect(practice.left).toBe(WAVES[0].time)
    practice.items=[aligned(practice,true)];fire(practice);seconds(practice,.25)
    expect(practice.event.kind).toBe('junk')
    expect(practice.hull).toBe(3)
  })

  it('uses stable deterministic drift for retries with the same seed',()=>{
    const a=createMission('seed'),b=createMission('seed'),c=createMission('other seed')
    expect(a.items).toEqual(b.items)
    expect(a.items).not.toEqual(c.items)
    seconds(a,1.1);seconds(b,1.1)
    expect(a.angle).toBe(b.angle)
    expect(forecast(a)?.id).toBe(forecast(b)?.id)
  })
})
