import {describe,it} from 'vitest'
import assert from 'node:assert/strict'
import {games} from '../public/games/_wave3-action-kit/games.mjs'
import {createBase,tick,cue,award} from '../public/games/_wave3-action-kit/core.mjs'
import {init,bots,play} from './wave3-action-bots.mjs'
describe('Arcade wave 3 movement and action games',()=>{
  for(const id of Object.keys(games)){
    it(id+' can finish a seeded round from game controls, fail and start fresh',()=>{
      for(const seed of [1,42,456,777]){let s=play(id,seed);assert.ok(s.win,id+' seed '+seed+' hits '+s.hits+' lives '+s.lives+' '+s.message);assert.equal(s.hits,s.goal);assert.ok(s.score>0)}
      let lose=play(id,777,()=>({}));assert.ok(lose.done&&!lose.win);assert.equal(init(id,777).score,0)
    })
    it(id+' renders initial and moving states without invalid numeric arguments',()=>{
      const g=games[id],s=init(id),api={createLinearGradient(){return{addColorStop(){}}},createRadialGradient(){return{addColorStop(){}}}}
      const ctx=new Proxy(api,{get(o,k){return k in o?o[k]:(...args)=>{for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),id+' '+String(k)+' '+args)}},set(o,k,v){o[k]=v;return true}})
      const blank={x:180,y:200,pressed:false,released:false,hold:false,pointer:false,left:false,right:false,up:false,down:false}
      g.draw(ctx,s,blank)
      for(let n=0;n<100&&!s.done;n++){const i={...blank,...bots[id](s,n)};g.step(s,i,.01);tick(s,.01);g.draw(ctx,s,i)}
    })
  }
  it('honors particle setting with gameplay cue intact',()=>{
    const s=createBase(games['breezy-skiff'],123);s.prefs.particles=false;cue(s,'match',40,50);assert.deepEqual(s.events,['match']);assert.equal(s.fx.length,0);s.prefs.particles=true;award(s,10,40,50);assert.ok(s.fx.length>0);const a=createBase(games['breezy-skiff'],12),b=createBase(games['breezy-skiff'],12);a.prefs.particles=false;cue(a,'match',16,32);cue(b,'match',16,32);assert.equal(a.rng(),b.rng())
  })
  it('Tea Toss requires a pullback before release',()=>{const g=games['tea-toss'],s=init('tea-toss');g.step(s,{pointer:true,x:180,y:242,pressed:true,hold:true},.01);g.step(s,{pointer:true,x:180,y:242,released:true,hold:false},.01);assert.equal(s.ball,null);g.step(s,{pointer:true,x:180,y:322,pressed:true,hold:true},.01);g.step(s,{pointer:true,x:180,y:322,released:true,hold:false},.01);assert.ok(s.ball&&s.ball.vy<0)})
})
