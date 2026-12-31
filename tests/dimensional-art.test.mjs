import {describe,it,expect} from 'vitest';
import {sphericalMaterial,paintSphere} from '../public/games/orchard-chute/lighting.mjs';
import {pourPose} from '../public/games/sandglass-symphony/art.mjs';
describe('Dimensional fruit and sand rendering',()=>{
 it('uses deterministic, directional 3D normals and distinct fruit materials',()=>{
  for(let type=0;type<6;type++){
   const lit=sphericalMaterial(type,-.45,-.42,Math.sqrt(1-.45**2-.42**2)),dark=sphericalMaterial(type,.45,.42,Math.sqrt(1-.45**2-.42**2));
   expect(lit.reduce((a,b)=>a+b,0)).toBeGreaterThan(dark.reduce((a,b)=>a+b,0));
   expect(sphericalMaterial(type,0,0,1)).toEqual(sphericalMaterial(type,0,0,1));
   expect(lit.every(x=>Number.isInteger(x)&&x>=0&&x<=255)).toBe(true);
  }
  expect(new Set(Array.from({length:6},(_,i)=>JSON.stringify(sphericalMaterial(i,0,0,1)))).size).toBe(6)
 });
 it('caches a genuinely spherical transparent silhouette in image data',()=>{
  let pixels;const context={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:d=>{pixels=d.data}};
  paintSphere(context,1,40,18);
  expect(pixels[3]).toBe(0);
  expect(pixels[(20*40+20)*4+3]).toBe(255);
  expect(pixels[(20*40+2)*4+3]).toBeGreaterThan(0)
 });
 it('sand animation returns every bottle to its original slot and moves material monotonically',()=>{
  const a={x:16,y:3,w:35,h:70},destinations=[{x:90,y:3,w:35,h:70},{x:18,y:140,w:35,h:65},{x:126,y:70,w:98,h:55}];
  for(const b of destinations){
   let last=-1;for(let i=0;i<=100;i++){const p=pourPose(a,b,i/100,320,225,b.w>50);expect(Object.values(p).every(Number.isFinite)).toBe(true);expect(p.flow).toBeGreaterThanOrEqual(last-1e-9);expect(p.flow).toBeLessThanOrEqual(1);expect(p.flow).toBeGreaterThanOrEqual(0);const cx=a.x+a.w/2+p.dx,cy=a.y+a.h/2+p.dy,hw=Math.abs(Math.cos(p.angle))*a.w/2+Math.abs(Math.sin(p.angle))*a.h/2,hh=Math.abs(Math.sin(p.angle))*a.w/2+Math.abs(Math.cos(p.angle))*a.h/2;expect(cx-hw).toBeGreaterThanOrEqual(0);expect(cx+hw).toBeLessThanOrEqual(320);expect(cy-hh).toBeGreaterThanOrEqual(0);expect(cy+hh).toBeLessThanOrEqual(225);last=p.flow;}
   for(let t of [0,1]){const p=pourPose(a,b,t,320,225,b.w>50);expect(p.dx).toBeCloseTo(0);expect(p.dy).toBeCloseTo(0);expect(p.angle).toBeCloseTo(0);}
   const mid=pourPose(a,b,.5,320,225,b.w>50);expect(Math.abs(mid.angle)).toBeGreaterThan(1.5);expect(Math.abs(mid.mouthX-mid.tx)).toBeLessThan(6);expect(mid.flow).toBeCloseTo(.5);
  }
 })
})
