import {describe,it,expect} from 'vitest'
import {readEffects,writeEffects} from '../public/games/_effects/effects.mjs'
import {readFileSync,existsSync} from 'node:fs'
describe('Shared arcade effects preferences',()=>{
 const memory=()=>{const entries=new Map();return{getItem:k=>entries.get(k)||null,setItem:(k,v)=>entries.set(k,v)}}
 it('enables effects on new games and retains independent settings',()=>{
  const s=memory();expect(readEffects(s)).toEqual({sound:true,particles:true});
  writeEffects(s,{sound:false,particles:true});expect(readEffects(s)).toEqual({sound:false,particles:true});
  writeEffects(s,{sound:true,particles:false});expect(readEffects(s)).toEqual({sound:true,particles:false});
 })
 it('does not block gameplay when storage is unavailable or corrupt',()=>{
  const s={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
  expect(readEffects(s)).toEqual({sound:true,particles:true});expect(()=>writeEffects(s,{sound:false,particles:false})).not.toThrow();
  expect(readEffects({getItem:()=>'{invalid'})).toEqual({sound:true,particles:true})
 })
 it('uses the existing exact local sound files instead of any network library',()=>{
  for(const name of ['select','match','blocked','complete']){
   const file=new URL('../public/games/jade-mahjong/sounds/'+name+'.wav',import.meta.url);
   expect(existsSync(file)).toBe(true);const data=readFileSync(file);
   expect(data.subarray(0,4).toString()).toBe('RIFF');expect(data.subarray(8,12).toString()).toBe('WAVE')
  }
 })
})
