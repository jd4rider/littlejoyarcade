import {describe,it,expect} from 'vitest'
import ramp from '../public/games/ramp-rill/game.js'
import magnet from '../public/games/compass-coil/game.js'
import spring from '../public/games/spring-parcel/game.js'
import sail from '../public/games/drift-dock/game.js'
import ballast from '../public/games/ballast-bay/game.js'
import lift from '../public/games/lift-link/game.js'
import rain from '../public/games/rain-diviner/game.js'
import grav from '../public/games/gravity-atelier/game.js'
import freight from '../public/games/friction-freight/game.js'
import lens from '../public/games/lens-lantern/game.js'
import hinge from '../public/games/hinge-harbor/game.js'
import rotor from '../public/games/centrifuge-station/game.js'
import conveyor from '../public/games/conveyor-kitchen/game.js'
import thermal from '../public/games/thermal-tower/game.js'
import pressure from '../public/games/pressure-patch/game.js'
import elastic from '../public/games/elastic-loom/game.js'
import momentum from '../public/games/momentum-market/game.js'
const tap=(x,y)=>[['down',x,y],['up',x,y]],drag=(x,y,u,v)=>[['down',x,y],['move',u,v],['up',u,v]];
const cases=[
 [ramp,[...drag(200,218,200,305),...tap(170,415)],['ArrowDown',' '],s=>s.attempts===1],
 [magnet,[['down',120,255]],['ArrowRight'],s=>s.started],
 [spring,drag(170,351,170,355),['ArrowUp',' '],s=>s.attempts===1],
 [sail,tap(100,200),['ArrowRight'],s=>s.started],
 [ballast,[['down',170,100]],['ArrowUp'],s=>s.started],
 [lift,tap(145,300),['ArrowRight',' '],s=>s.jumps===1],
 [rain,[...drag(240,172,225,150),...tap(170,418)],['ArrowRight',' '],s=>s.attempts===1],
 [grav,drag(46,78,185,78),['ArrowRight'],s=>s.moves===1],
 [freight,tap(170,418),[' '],s=>s.attempts===1],
 [lens,tap(242,367),['ArrowUp'],s=>s.f===52],
 [hinge,drag(163,222,190,218),['ArrowUp'],s=>s.moves>0],
 [rotor,tap(274,220),['Enter'],s=>s.moves===1],
 [conveyor,tap(170,245),[' '],s=>s.started],
 [thermal,[['down',170,270]],[' '],s=>s.started&&s.heat>.34],
 [pressure,[['down',103,393]],['ArrowUp'],s=>s.pressure>0],
 [elastic,drag(52,150,52,90),['ArrowUp'],s=>s.moves>0],
 [momentum,tap(170,415),[' '],s=>s.attempts===1]
];
describe('Manual logical court input routing',()=>{
 for(let [g,events,keys,works] of cases){
  it(g.id+' touch coordinates and keyboard controls each alter actual game state',()=>{
   let a=g.init(0);for(let [t,x,y] of events)g.pointer(a,t,{x,y});for(let i=0;i<24;i++)g.step(a,1/120);expect(works(a)).toBe(true)
   let b=g.init(0);for(let k of keys)g.key(b,k,true,false);for(let i=0;i<24;i++)g.step(b,1/120);expect(works(b)).toBe(true)
  })
 }
})
