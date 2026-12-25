import {TAU,clamp,approach,circle,ring,rect,line,label,poly,meter,hint,award,strike,cue} from './core.mjs'
const sin=Math.sin,cos=Math.cos
export const d={
'breezy-skiff':{
 name:'Breezy Skiff',tagline:'Trim the sail to ride a changing lake breeze.',emoji:'⛵',bg:['#467b8d','#254656'],goal:8,limit:55,help:'Drag left/right to trim sail • ← / →',instructions:'Keep the sail trim close to the green arrow of the wind. Gather speed to sail through eight buoys.',
 init:()=>({angle:0,wind:.12,d:0,v:14,next:120,phase:0}),
 step(s,i,dt){s.wind=sin(s.t*.85+s.phase)*.96;if(i.hold&&i.pointer)s.angle=approach(s.angle,clamp((i.x-180)/130,-1.3,1.3),2.8*dt);else s.angle=clamp(s.angle+(Number(i.right)-Number(i.left))*1.8*dt,-1.3,1.3);let match=1-clamp(Math.abs(s.angle-s.wind)/.8,0,1);s.v=approach(s.v,18+match*140,65*dt);s.d+=s.v*dt;if(s.d>=s.next){s.next+=130;if(s.v>=108){award(s,15,180,246,'#e6f8bd');s.phase+=.65}else strike(s,180,246)}},
 draw(c,s){for(let k=0;k<14;k++){let x=(k*89+15)%360,y=(k*57+s.d)%345;line(c,x,y,x+29,y,'#b9e3e955',3)}for(let k=0;k<3;k++){let y=246-(s.next+k*130-s.d);if(y>0&&y<350){circle(c,75,y,12,'#f7cc91');circle(c,285,y,12,'#f7cc91');line(c,86,y,273,y,'#f9eeac55',3)}}poly(c,[[180,205],[204,262],[180,277],[156,262]],'#d5a88b','#ffe2b1');c.save();c.translate(180,246);c.rotate(s.angle);poly(c,[[0,-49],[32,5],[0,9]],'#fff0cb','#f2eac9');line(c,0,-50,0,13,'#425a67',4);c.restore();c.save();c.translate(180,96);c.rotate(s.wind);line(c,0,25,0,-28,'#b7f9cd',7);poly(c,[[0,-40],[-11,-24],[11,-24]],'#b7f9cd');c.restore();label(c,'WIND',180,51,12,'#d5ffda');meter(c,16,28,110,s.v/158,'#c4f4cd','SPEED');hint(c,'Turn the sail to match the wind arrow')}
}}
