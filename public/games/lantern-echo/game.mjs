import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {answer,dateSeed,roundLength,tune} from './engine.mjs'
const $=id=>document.getElementById(id), ui=Object.fromEntries('sound mode best round progress status replay start'.split(' ').map(x=>[x,$(x)]))
const notes=[...document.querySelectorAll('[data-note]')], names=['Sun','Leaf','Moon','Star'], key='lja:lantern-echo:v1', lastRound=12
let rec={}
try{const data=JSON.parse(localStorage.getItem(key)||'{}');if(data&&typeof data==='object')rec=data}catch{}
let mode=['trail','practice','daily'].includes(rec.mode)?rec.mode:'trail',sound=false,round=1,phase='idle',set=[],input=[],seed=seedFor(),step=0,mark=-1,wrong=-1,epoch=0,notice='',ctx
function seedFor(){
 return mode==='daily'?dateSeed().seed:Math.floor(Math.random()*4294967296)
}
function id(){return mode==='daily'?'daily:'+dateSeed().key:'best:'+mode}
function best(){return Number.isInteger(rec[id()])?rec[id()]:0}
function persist(){
 rec.mode=mode
 const days=Object.keys(rec).filter(x=>x.startsWith('daily:')).sort()
 days.slice(0,-60).forEach(x=>delete rec[x])
 try{localStorage.setItem(key,JSON.stringify(rec))}catch{}
}
function draw(){
 ui.mode.value=mode
 ui.round.textContent='Round '+round
 ui.progress.textContent=phase==='input'?input.length+'/'+set.length+' lights':roundLength(round)+' lights'
 ui.best.textContent=(mode==='daily'?'Daily best ':'Best ')+best()
 ui.sound.textContent=sound?'Sound on':'Sound off';ui.sound.setAttribute('aria-pressed',String(sound))
 ui.start.textContent=phase==='idle'?'Light up':phase==='between'?'Next round':phase==='end'?'New trail':phase==='watch'?'Watch…':'Restart'
 ui.start.disabled=phase==='watch'
 ui.replay.disabled=!['input','oops'].includes(phase)
 ui.replay.textContent=phase==='oops'?'Try pattern':'Replay'
 notes.forEach((el,i)=>{el.dataset.lit=i===mark;el.dataset.oops=i===wrong;el.disabled=phase!=='input'})
 ui.status.textContent=notice||'Watch the lights, then tap them back in order.'
}
function beep(i){
 if(!sound||!effects.soundEnabled()||!ctx||ctx.state!=='running')return
 try{
  const tone=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime
  tone.type='sine';tone.frequency.value=[261.63,329.63,392,523.25][i]
  g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(.12,now+.027);g.gain.exponentialRampToValueAtTime(.001,now+.26)
  tone.connect(g);g.connect(ctx.destination);tone.start(now);tone.stop(now+.27)
 }catch{}
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
async function show(){
 const token=++epoch
 input=[];wrong=-1;mark=-1;phase='watch';notice='Watch the lanterns.';draw()
 await sleep(260)
 if(token!==epoch)return
 const glow=mode==='practice'?640:Math.max(325,555-round*16)
 for(const i of set){
  mark=i;notice=names[i]+' is glowing.';beep(i);draw()
  await sleep(glow)
  if(token!==epoch)return
  mark=-1;draw();await sleep(155);if(token!==epoch)return
 }
 phase='input';notice='Your turn. Echo the pattern.';draw()
}
function start(reset){
 if(reset){round=1;seed=seedFor()}
 set=tune(seed,roundLength(round));void show()
}
function play(i){
 if(phase!=='input')return
 const result=answer(set,input,i),flash=++step
 mark=i;beep(i)
 if(!result.ok){effects.emit('blocked',notes[i],{sound:false});
  mark=-1;wrong=i;phase='oops'
  notice=mode==='practice'?`Try again. Next was ${names[set[input.length]]}.`:'Missed a light. Replay this round or start over.'
  draw();return
 }
 input=result.input
 if(result.complete){effects.emit(round>=lastRound?'complete':'match',notes[i],{sound:false});
  rec[id()]=Math.max(best(),round);persist()
  phase=round>=lastRound?'end':'between'
  notice=phase==='end'?'✦ All 12 rounds lit. Beautiful work!':'✦ Pattern matched. Ready for one more light?'
 }else {effects.emit('select',notes[i],{sound:false});notice=`Matched ${input.length} of ${set.length}. Keep going.`}
 draw()
 setTimeout(()=>{if(flash===step&&mark===i){mark=-1;draw()}},145)
}
ui.start.addEventListener('click',()=>{if(phase==='between'){round++;start(false)}else start(true)})
ui.replay.addEventListener('click',()=>void show())
notes.forEach((el,i)=>el.addEventListener('click',()=>play(i)))
ui.mode.addEventListener('change',()=>{epoch++;mode=ui.mode.value;phase='idle';round=1;seed=seedFor();set=[];input=[];mark=-1;wrong=-1;notice=mode==='practice'?'A slower show, extra cues, and unlimited tries.':mode==='daily'?'The same pattern trail for everyone today.':'';persist();draw()})
ui.sound.addEventListener('click',async()=>{
 sound=!sound
 if(sound)try{
  const Audio=window.AudioContext||window.webkitAudioContext
  if(!Audio)throw Error()
  ctx??=new Audio();await ctx.resume();beep(0)
 }catch{sound=false}
 draw()
})
window.addEventListener('keydown',e=>{
 if(!/^[1-4]$/.test(e.key)||e.target.tagName==='SELECT'||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 e.preventDefault();play(Number(e.key)-1)
})
draw()
