export const COUNT=512
const clamp=(q,a=0,b=1)=>Math.max(a,Math.min(b,q)),pi=Math.PI
const lerp=(a,b,t)=>a+(b-a)*t
const pts=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const wrap=(x,m)=>((x%m)+m)%m
const bounce=(x,a,b)=>a+(b-a)-Math.abs(wrap(x-a,2*(b-a))-(b-a))
const m=(id,name,icon,theme,labels,story,goal,draw,simulate)=>({id,name,icon,theme,labels,story,goal,draw,simulate})
// Each model takes normalized continuous settings and a seeded physical environment.
// Positions are normalized in an illustrated workshop. Formulae intentionally use
// arcade-scale units; results are deterministic, independent of rendering frame rate.
export const games=[
m('acorn-ramp-rally','Acorn Ramp Rally','🌰',['#ecb77d','#3f7663'],['Ramp slope','Surface grip'],'Roll a shiny acorn down a curved woodland ramp into its nest.','Rest the acorn in the gold nest.','ramp',(a,b,e)=>[pts(t=>{const d=(.2+.6*a)*(1-Math.exp(-(2.5-b*1.75+e*.5)*t));return[.12+d,.22+.57*Math.pow(d/.8,.7)]})]),
m('sugar-drop-bounce','Sugar Drop Bounce','🍬',['#f9a4c3','#63549a'],['Drop height','Bounce softness'],'Drop a sugar jewel onto a springy candy cushion.','Catch the final bounce in the floating gold cup.','bounce',(a,b,e)=>[pts(t=>[.18+t*(.5+.22*b),.75-Math.abs(Math.cos(t*(4+e*.5)*pi/2))*Math.exp(-t*(2.7-b*1.2))*(.05+.45*a)])]),
m('moonlit-fountain-jet','Moonlit Fountain Jet','⛲',['#80dee5','#2c5084'],['Jet angle','Water pressure'],'Adjust a fountain nozzle to send a stream into the lily bowl.','Guide the water into the glowing bowl.','jet',(a,b,e)=>[pts(t=>{let theta=(.18+a*.35)*pi,v=.38+b*.42;return[.12+t*v*Math.cos(theta),.86-t*v*Math.sin(theta)*1.27+t*t*(.22+e*.15)]})]),
m('marshmallow-spring-cradle','Marshmallow Spring Cradle','🍡',['#f9c9a9','#a36289'],['Spring strength','Damping'],'Tune a soft spring to catch the marshmallow without too much wobble.','Settle the marshmallow inside the cradle.','spring',(a,b,e)=>[pts(t=>[.14+.72*t,.47+.32*(1-a)*Math.exp(-t*(.5+3*b))*Math.cos(t*(2+a*3+e)*pi)])]),
m('copper-orbit-swing','Copper Orbit Swing','🪐',['#efae68','#4a6279'],['Cord length','Release swing'],'Swing a copper ornament toward its matching peg.','End the swing at the gold peg.','pendulum',(a,b,e)=>[pts(t=>{let r=.2+.23*a,theta=(-1.35+2.65*b)*Math.sin(t*(.8+e*.2)*pi/2);return[.5+r*Math.sin(theta),.13+r*Math.cos(theta)]})]),
m('sunbeam-mirror-pool','Sunbeam Mirror Pool','☀️',['#f7d071','#6ca09c'],['Mirror turn','Lamp tilt'],'Turn a polished mirror so the reflected beam lights a lily.','Illuminate the golden lily with the reflected ray.','mirror',(a,b,e)=>[pts(t=>{const mx=.18+.64*a;if(t<.5)return[lerp(.1,mx,t*2),lerp(.15,.51,t*2)];let theta=(b-.5)*1.75+(e-.5)*.2;return[mx+Math.sin(theta)*(t-.5)*.75,.51+Math.cos(theta)*(t-.5)*.72]})]),
m('velvet-magnet-waltz','Velvet Magnet Waltz','🧲',['#ee9298','#385b80'],['Magnet reach','Field strength'],'Draw two loose metal beads toward a magnetic pad.','Bring both metal beads onto their marked pads.','magnet',(a,b,e)=>[.23,.72].map((start,i)=>pts(t=>[lerp(start,.16+a*.68,(1-Math.exp(-t*(.6+b*3.4+e*.2)))*(.85+i*.1)),lerp(.2+i*.15,.82,(1-Math.exp(-t*(1+b*2)))*(.9-i*.12))]))),
m('plum-plank-seesaw','Plum Plank Seesaw','⚖️',['#c7a1ea','#624785'],['Left weight','Right weight'],'Balance two plums on a pivoting board by changing their weights.','Line up the two plum markers together with their golden targets.','lever',(a,b,e)=>{let theta=(a-.5)*(.5+e*.25)-(b-.5)*.55;return[-1,1].map(s=>pts(t=>{let angle=theta*(1-Math.exp(-4*t))*1.15;return[.5+s*.33*Math.cos(angle),.54+s*.33*Math.sin(angle)]}))}),
m('rainbow-pulley-parcel','Rainbow Pulley Parcel','🪢',['#e1b56e','#426e95'],['Load on left','Load on right'],'Two parcels share a pulley; adjust their masses to lift each into its own loading bay.','Park both parcels inside their gold bays.','pulley',(a,b,e)=>{let d=(b-a)*(.38+e*.12);return[0,1].map(i=>pts(t=>[.27+.46*i,.49+(i?1:-1)*d*t*t]))}),
m('lotus-dock-floats','Lotus Dock Floats','🪷',['#f6b4cf','#347b87'],['Cargo mass','Float volume'],'Load a lotus ferry and adjust its buoyant float before it settles on the pond.','Settle the ferry at the marked dock height.','float',(a,b,e)=>[pts(t=>[.18+.64*t,.38+(.30*a-.16*b+e*.035)*(1-Math.exp(-3*t))+.09*Math.sin(3*pi*t)*Math.exp(-2*t)])]),
m('ginger-slick-skate','Ginger Slick Skate','🛹',['#f8b361','#3f7892'],['Launch push','Brake pressure'],'Send a gingerbread cart rolling and feather its brakes near the chalk stripe.','Stop the cart in the gold parking space.','brake',(a,b,e)=>[pts(t=>{const v=.3+.7*a,f=.16+.74*b+e*.12,stop=Math.min(t,v/f);return[.08+v*stop-f*stop*stop/2,.67]})]),
m('wildflower-paper-glide','Wildflower Paper Glide','🪁',['#b8df91','#3f7c8d'],['Wing pitch','Breeze catch'],'Tilt a paper glider and ride the breeze down toward a meadow opening.','Land the glider on the golden meadow patch.','glide',(a,b,e)=>[pts(t=>[.09+t*(.34+.49*b+e*.04),.19+t*(.58-.37*a)+.05*Math.sin(t*2*pi)*e])]),
m('toffee-pinball-pocket','Toffee Pinball Pocket','🟠',['#f4ac7d','#714f84'],['Plunger push','Side spin'],'Flick the toffee sphere around padded rails; wall rebounds change its path.','Land the ricocheting toffee in the gold pocket.','pinball',(a,b,e)=>[pts(t=>[bounce(.12+t*(.7+1.5*a),.08,.92),bounce(.88-t*(.5+1.4*b+e*.18),.09,.9)])]),
m('amber-cable-journey','Amber Cable Journey','🚡',['#f6bc70','#426c84'],['Motor pull','Cable sag'],'Move a little cabin along a sagging cable over the valley.','Stop the cabin at its marked platform.','cable',(a,b,e)=>[pts(t=>{let x=.1+t*(.48+.36*a);return[x,.25+(b*.35+.04)*Math.sin(pi*(x-.1)/.84)+(.03+.05*e)*x]})]),
m('bluebell-drip-funnel','Bluebell Drip Funnel','💧',['#95d7f1','#6160a3'],['Water inlet','Side valve'],'Control a flowing bead of water through a curving channel.','Deliver the last drop into the gold collection bowl.','drip',(a,b,e)=>[pts(t=>[.16+.68*(.52+b*.35+e*.04)*t+.075*Math.sin(t*3*pi)*(1-a),.15+(.52+.16*a)*Math.pow(t,1.6-a)])]),
m('maple-counterweight-lift','Maple Counterweight Lift','🍁',['#efa568','#775d64'],['Counterweight','Crate weight'],'Raise a maple crate with a counterweight. The cable keeps their movements linked.','Line up the moving crate and its counterweight at the gold shelves.','counter',(a,b,e)=>{const d=(a*.65-b*.55-.08+e*.05)*.55;return[0,1].map(i=>pts(t=>[.25+.5*i,.49+(i?1:-1)*d*(1-Math.exp(-4*t))]))}),
m('minty-marble-spiral','Minty Marble Spiral','🌀',['#b1edd0','#437593'],['Spiral curl','Marble speed'],'Guide the mint marble around an inward spiral; speed decides where it stops.','Stop the marble on its marked spiral notch.','spiral',(a,b,e)=>[pts(t=>{let angle=t*(2.4+6.4*b)*pi,r=.33*(1-(.25+.54*a+e*.04)*t);return[.5+r*Math.cos(angle),.51+r*Math.sin(angle)]})]),
m('apricot-balloon-lift','Apricot Balloon Lift','🎈',['#ffad92','#5a7396'],['Balloon lift','Wind drift'],'Set the balloon’s lift and drift to carry a tiny hanging basket up to a landing shelf.','Raise the basket into the golden landing shelf.','balloon',(a,b,e)=>[pts(t=>[.2+t*(.1+.55*b+e*.03),.84-t*(.14+.61*a)+.025*Math.sin(t*4*pi)*e])]),
m('cocoa-rotary-sifter','Cocoa Rotary Sifter','🍫',['#f3b58a','#62517d'],['Sieve angle','Shake speed'],'Two cocoa pearls tumble through a tilted rotating sieve at different speeds.','Set both pearls into matching gold sorting cups.','sifter',(a,b,e)=>[0,1].map(i=>pts(t=>{let x=.2+i*.28+.25*b*t*(1-i*.35)+e*.025*t+.08*Math.sin(t*(2+a*4)*pi+i),y=.13+t*(.43+.28*a-i*.1)+.035*Math.cos(t*(4+b*4)*pi);return[clamp(x,.06,.94),clamp(y,.08,.92)]}))),
m('starlit-rail-switch','Starlit Rail Switch','🚂',['#d8bafa','#465f91'],['Track junction','Drive power'],'Set a rotary track junction and drive your miniature train onto the correct branch.','Reach the marked station on the chosen rail.','switch',(a,b,e)=>[pts(t=>{const u=t*(.68+.28*b+e*.04);return[.09+.8*u,.52+(a-.5)*.82*clamp((u-.34)/.66)]})])
]
export const byId=Object.fromEntries(games.map(g=>[g.id,g]))
function seeded(x){let z=x>>>0;return()=>{z=(z+0x6d2b79f5)>>>0;let t=Math.imul(z^(z>>>15),z|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
export function trial(game,level,a,b){const v=game.simulate(clamp(a),clamp(b),level.env);return {paths:v,ends:v.map(p=>p.at(-1))}}
const caches=new Map();
export function levelFor(game,index){
 index=clamp(Math.trunc(index)||0,0,COUNT-1)
 let cache=caches.get(game.id);if(!cache){cache={levels:[],signatures:new Set()};caches.set(game.id,cache)}
 while(cache.levels.length<=index){
  const i=cache.levels.length;let tries=0,level,signature
  do{
   const r=seeded((i+1)*7919+(games.indexOf(game)+1)*104729+Math.imul(tries++,0x85ebca6b))
   const env=r(),a=Math.round(15+r()*70)/100,b=Math.round(15+r()*70)/100,tolerance=i<8?.055:i<80?.042:.032
   level={index:i,env,tolerance,witness:[a,b]}
   level.targets=trial(game,level,a,b).ends
   signature=JSON.stringify(level.targets.map(p=>p.map(x=>Math.round(x*100000))))
  }while(cache.signatures.has(signature)&&tries<2048)
  if(cache.signatures.has(signature))throw Error('Could not construct distinct challenge')
  cache.signatures.add(signature);cache.levels.push(level)
 }
 return cache.levels[index]
}
export function grade(level,result){const errors=result.ends.map((p,i)=>Math.hypot(p[0]-level.targets[i][0],p[1]-level.targets[i][1]));const error=Math.max(...errors);return {won:error<=level.tolerance,error,stars:error<=level.tolerance*.34?3:error<=level.tolerance*.7?2:error<=level.tolerance?1:0}}
export function dailyIndex(date=new Date()){return wrap(Math.floor(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())/86400000),COUNT)}
