import {it,expect} from 'vitest';
import {camera,projectPoint,cuboidFaces,smooth} from '../public/games/_cozy-depth/scene.mjs';
import {materialArt} from '../public/games/hearthlight-cottage/material-art.mjs';
it('projects genuine world-space points with visible depth and elevated heights',()=>{
 const c=camera({yaw:23,pitch:32,scale:35}),base=projectPoint([0,0,0],c),raised=projectPoint([0,2,0],c),front=projectPoint([0,0,2],c);
 expect(raised.y).toBeLessThan(base.y);expect(front.y).toBeGreaterThan(base.y);expect(front.x).not.toEqual(base.x);expect(front.d).toBeGreaterThan(base.d);
 const faces=cuboidFaces(-1,0,-2,2,3,4);expect(faces).toHaveLength(6);expect(new Set(faces.flat().map(p=>p.join(','))).size).toBe(8);expect(faces.flat().some(p=>p[1]===3)).toBe(true);expect(smooth(0)).toBe(0);expect(smooth(1)).toBe(1);expect(smooth(.5)).toBeCloseTo(.5);
});
it('each workshop material has five visually distinct illustrated levels',()=>{for(let type of ['brick','wood','fabric','kindling']){const arts=Array.from({length:5},(_,i)=>materialArt(type,i+1));expect(new Set(arts).size).toBe(5);expect(arts.every(a=>a.includes('<svg')&&!a.includes('http://')||a.includes('xmlns="http://www.w3.org/2000/svg"'))).toBe(true)}});
