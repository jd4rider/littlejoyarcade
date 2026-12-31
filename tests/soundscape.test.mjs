import {describe,it,expect,vi} from 'vitest'
import {readSoundscape,writeSoundscape,profileFor,scoreNote,createSoundscape} from '../public/games/_effects/soundscape.mjs'
const memory=()=>{const m=new Map();return{getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}};
describe('Original Arcade soundscapes',()=>{
 it('respects previous muted settings and saves independent audio buses',()=>{
  const s=memory();expect(readSoundscape(s,false)).toMatchObject({music:false,ambience:false});
  expect(readSoundscape(s,true)).toMatchObject({music:true,ambience:true})
  writeSoundscape(s,{music:false,ambience:true,effectsVolume:.4,musicVolume:-.1,ambienceVolume:1.8});
  expect(readSoundscape(s)).toEqual({music:false,ambience:true,effectsVolume:.4,musicVolume:0,ambienceVolume:1})
  expect(readSoundscape({getItem(){throw Error('blocked')}})).toMatchObject({music:true})
 })
 it('assigns varied thematic music and foley',()=>{
  const cases={'Firefly Ferry':'harbor','Petal Parade':'garden','Nectar Hex':'word','Tidy Nook Kitchen':'kitchen','Banner Biplane':'flight','Skyline Shots':'sports','Jade Mahjong':'tabletop','Echo Vault':'space','Nibble Circuit':'retro'}
  for(const [title,expected]of Object.entries(cases)){const p=profileFor(title);expect(p.id).toBe(expected);expect(p.name.length).toBeGreaterThan(3);const seq=Array.from({length:64},(_,i)=>scoreNote(p,i));expect(new Set(seq.map(n=>n.note)).size).toBeGreaterThan(5);expect(seq.every(n=>n.note>=45&&n.note<=100)).toBe(true);expect(scoreNote(p,64)).toEqual(scoreNote(p,0))}
  expect(profileFor('Lotus Dock Floats').variation).not.toEqual(profileFor('Riverstone Canoe').variation)
 })
 it('creates no audio until user activation; suspends and stops all voices',async()=>{
  vi.useFakeTimers()
  class Param {value=0;setValueAtTime(){} exponentialRampToValueAtTime(){} setTargetAtTime(){} cancelScheduledValues(){}}
  class Node {gain=new Param();frequency=new Param();threshold=new Param();ratio=new Param();attack=new Param();release=new Param();Q=new Param();connect(n){return n}disconnect(){}start(){}stop(){this.onended?.()}}
  const created=[]
  class FakeContext {
   sampleRate=1000;currentTime=0;state='suspended';destination=new Node()
   constructor(){created.push(this)}
   createGain(){return new Node()}createDynamicsCompressor(){return new Node()}createBiquadFilter(){return new Node()}createOscillator(){return new Node()}createBufferSource(){return new Node()}createBuffer(_,size){return{getChannelData:()=>new Float32Array(size)}}
   async resume(){this.state='running'}async suspend(){this.state='suspended'}async close(){this.state='closed'}
  }
  try{
   const a=createSoundscape({profile:profileFor('Canoe Cadence'),AudioContextClass:FakeContext,random:()=>.5})
   expect(created).toHaveLength(0);expect(a.play('match')).toBe(false)
   await a.unlock();expect(created).toHaveLength(1);expect(a.state.running).toBe(true);expect(a.state.voiceCount).toBeGreaterThan(1)
   expect(a.play('complete')).toBe(true)
   a.update({sound:false,music:false,ambience:false});expect(a.state.voiceCount).toBe(0);expect(a.state.running).toBe(false)
   await a.unlock();expect(a.state.running).toBe(false)
   a.update({music:true});await a.unlock();expect(a.state.running).toBe(true);a.pause();expect(a.state.voiceCount).toBe(0);expect(a.state.engaged).toBe(false)
   a.dispose();expect(created[0].state).toBe('closed')
  }finally{vi.useRealTimers()}
 })
})
