import { describe, it, expect } from 'vitest';
import { driftDock, canoeCadence, rowboatRegatta, tidepoolRipple, bargeDiagram } from '../public/games/_water-polish/water.mjs';
import { init, control, step } from '../public/games/drift-dock/game.js';
function recorder(){
 const calls=[];
 const gradient={addColorStop:(...a)=>calls.push(['addColorStop',...a])};
 const c=new Proxy({},{
 get(_,name){return(...args)=>{for(const a of args)if(typeof a==='number')expect(Number.isFinite(a)).toBe(true);calls.push([name,...args]);if(name==='createLinearGradient'||name==='createRadialGradient')return gradient;};},
 set(_,name,value){calls.push(['set',name,typeof value==='object'?'gradient':value]);return true}
 });
 return [c,calls];
}
function painting(draw,...args){const [c,calls]=recorder();draw(c,...args);expect(calls.length).toBeGreaterThan(40);return JSON.stringify(calls)}
describe('five distinct original water scenes',()=>{
 it('Drift Dock moves an actual boat, gates, trim, and wake with legal existing simulation state',()=>{for(let i=0;i<3;i++){const s=init(i),a=painting(driftDock,s);control(s,-.55,.8);for(let j=0;j<240;j++)step(s,1/120);expect(s.dist).toBeGreaterThan(0);expect(painting(driftDock,s)).not.toEqual(a)}});
 it('Canoe Cadence follows continuous river distance, gate and paddle phase',()=>{const s={x:180,vx:0,d:0,speed:65,prev:0,gates:[{x:180,at:160}],t:0,strokeTime:-1};const a=painting(canoeCadence,s);expect(painting(canoeCadence,{...s,x:224,vx:48,d:100,prev:-1,t:1,strokeTime:.96})).not.toEqual(a)});
 it('Rowboat Regatta and Tidepool switch to continuous boat/shell and actual wave movement at compact and tall aspect ratios',()=>{for(const h of [98,200,360]){const r={x:0,vx:0,speed:0,distance:0,current:.22,progress:0,left:55,cool:0,note:''};expect(painting(rowboatRegatta,{...r,x:.4,vx:.25,speed:4,distance:6,progress:2,left:32,cool:.16,note:'Port stroke'},360,h)).not.toEqual(painting(rowboatRegatta,r,360,h));const t={x:2,v:0,target:.65,wave:null,left:65};expect(painting(tidepoolRipple,{...t,x:1.1,v:-.2,wave:{x:1.4,dir:-1},left:62},360,h)).not.toEqual(painting(tidepoolRipple,t,360,h))}});
 it('Barge submerges actual hull progressively, with cargo mass and deck size reflected in diagram',()=>{expect(painting(bargeDiagram,[1,180,1000],[26,69],0)).not.toEqual(painting(bargeDiagram,[1,180,1000],[26,69],1));expect(painting(bargeDiagram,[1.5,240,850],[25.1,75],1)).not.toEqual(painting(bargeDiagram,[1,180,1000],[26,69],1))});
});
