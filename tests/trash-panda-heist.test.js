import {describe,it,expect} from 'vitest'
import {board,campaign,daily,findRoute,lightCells,neighbor,startState,step} from '../public/games/trash-panda-heist/engine.mjs'
describe('Trash Panda Heist',()=>{
 const play=(b,moves)=>moves.reduce((state,move)=>step(b,state,move),startState(b))
 it('matches pixels to legal positions and refuses walls, edges and invalid keys',()=>{
   const b=board('yard',['S#...','....E','..P.C'])
   expect(neighbor(b,0,'right')).toBeNull()
   expect(neighbor(b,0,'up')).toBeNull()
   expect(neighbor(b,0,'constructor')).toBeNull()
   expect(neighbor(b,0,'down')).toBe(5)
 })
 it('moves a light back and forth one tile per tick and catches the raccoon',()=>{
   const b=board('yard',['S...E','..P.C'],[['col',0,3,0,1]])
   expect([0,1,2,3,4,5,6].map(t=>Math.min(...lightCells(b,t)))).toEqual([0,1,2,3,2,1,0])
   expect(play(b,['right']).status).toBe('caught')
   expect(play(b,['wait','right']).status).toBe('running')
 })
 it('will not escape without pizza and grants the bonus only when visited',()=>{
   const b=board('yard',['SEPC'])
   expect(play(b,['right']).status).toBe('running')
   expect(play(b,['right','right','left'])).toMatchObject({status:'won',pizza:true,cake:false})
   expect(play(b,['right','right','right','left','left'])).toMatchObject({status:'won',pizza:true,cake:true})
 })
 it('finds safe routes with cheesecake for all six backyards within the UI limit',()=>{
   for(const b of campaign){
     const route=findRoute(b,true)
     expect(route).not.toBeNull()
     expect(route.length).toBeLessThanOrEqual(36)
     expect(play(b,route)).toMatchObject({status:'won',pizza:true,cake:true})
   }
 })
 it('gives the same daily map across UTC time zones and publishes solvable boards',()=>{
   const d=daily(new Date('2026-12-20T23:00Z'))
   expect(d).toEqual(daily(new Date('2026-12-21T01:00+02:00')))
   expect(d.key).not.toBe(daily(new Date('2026-12-21T00:00Z')).key)
   for(let i=1;i<=31;i++){
      const b=daily(new Date(Date.UTC(2026,11,i))),route=findRoute(b,true)
      expect(play(b,route)).toMatchObject({status:'won',cake:true})
   }
 })
})
