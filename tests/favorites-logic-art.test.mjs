import {describe,it,expect} from 'vitest';
import {sceneArt,sceneNames,pieceArt} from '../public/games/_favorites-logic-kit/art.mjs';
import {ids,generate,start} from '../public/games/_favorites-logic-kit/engine.mjs';
describe('Original logic garden artwork',()=>{
 it('has 20 genuinely distinct scene illustrations and settings',()=>{
  const scenes=ids.map((_,m)=>sceneArt(m));
  expect(new Set(sceneNames).size).toBe(20);
  expect(new Set(scenes).size).toBe(20);
  expect(scenes.every(s=>s.includes('scene-art')&&s.includes('aria-hidden="true"')&&s.includes('viewBox="0 0 400 400"'))).toBe(true)
 })
 it('illustrates each visual object without altering stable board values or introducing external media',()=>{
  const sample=[1,1,1,1,4,2,1,5,1,2,16,0,1,3,1,0,4,1,1,3];
  for(let m=0;m<20;m++){
   let l=generate(m,1),original=JSON.stringify(start(l));
   let art=pieceArt(m,sample[m],{symbol:'◆',targetNumber:3});
   if(m!==11&&m!==15)expect(art).toContain('class="object"');
   expect(sceneArt(m)+art).not.toMatch(/https?:|<script|onload=|<image|<foreignObject/i);
   expect(JSON.stringify(start(l))).toEqual(original)
  }
 })
 it('represents state changes through actual vector geometry',()=>{
  expect(pieceArt(2,1)).not.toBe(pieceArt(2,0));
  expect(pieceArt(3,1,{symbol:'◆'})).not.toBe(pieceArt(3,2,{symbol:'●'}));
  expect(pieceArt(5,2)).toContain('rotate(180 50 47)');
  expect(pieceArt(7,2)).toContain('class="water-gauge"');
  expect(pieceArt(7,5)).not.toBe(pieceArt(7,2));
  expect(pieceArt(8,1)).not.toBe(pieceArt(8,0));
  expect(pieceArt(9,1)).not.toBe(pieceArt(9,2));
  expect(pieceArt(13,1)).not.toBe(pieceArt(13,4));
  expect(pieceArt(18,1)).not.toBe(pieceArt(18,0,{targetNumber:1}));
 })
})
