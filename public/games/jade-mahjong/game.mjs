import {SAVE,faces,group,layouts,masks,isFree,openings,availablePairs,deal,dailySeed} from './engine.mjs?v=1.1.0'
import {readPreferences,storePreferences,particlesAllowed} from './preferences.mjs?v=1.1.0'
import {sounds} from './sound-assets.mjs?v=1.1.0'
import {createSoundscape,profileFor,readSoundscape,writeSoundscape,soundscapeKey} from '../_effects/soundscape.mjs?v=1'
const $=id=>document.getElementById(id),table=$('table'),board=$('board'),mode=$('mode')
let state,selected=-1,hint=[],focus=-1,zoom=false
const store={getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)}
const prefs=readPreferences(store),motion=matchMedia('(prefers-reduced-motion: reduce)'),sparkLayer=$('sparks')
const clips=new Map(),audio=createSoundscape({profile:profileFor('jade-mahjong'),AudioContextClass:window.AudioContext||window.webkitAudioContext})
let mix=readSoundscape(store,prefs.sound),activated=false
if(!(window.AudioContext||window.webkitAudioContext))for(const [name,url] of Object.entries(sounds)){const clip=new Audio(url);clip.preload='auto';clips.set(name,clip)}
function syncAudio(){audio.update({sound:prefs.sound,...mix});if(!prefs.sound)silence()}
function playSound(name){
 if(!prefs.sound||!mix.effectsVolume)return
 if(audio.play(name))return
 let clip=clips.get(name)
 if(!clip&&sounds[name]){clip=new Audio(sounds[name]);clips.set(name,clip)}
 if(clip){try{clip.volume=.42*mix.effectsVolume;clip.currentTime=0;clip.play()?.catch(()=>{})}catch{}}
}
function silence(){for(const clip of clips.values()){try{clip.pause();clip.currentTime=0}catch{}}}
function activate(e){if(e.isTrusted&&!document.hidden){activated=true;audio.unlock()}}
for(const name of ['pointerdown','pointerup','touchend','keydown','click'])window.addEventListener(name,activate,true)
function pause(){audio.pause();silence()}
window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
syncAudio()
function clearSparks(){sparkLayer.replaceChildren()}
function canSpark(){return particlesAllowed(prefs,motion.matches)}
function settingsUI(){
 $('particles-toggle').checked=prefs.particles
 $('reduced-note').hidden=!motion.matches||!prefs.particles
 $('sound-row').hidden=false
 $('sound-toggle').checked=prefs.sound
 $('music-toggle').checked=mix.music
 $('ambience-toggle').checked=mix.ambience
 for(const key of ['effectsVolume','musicVolume','ambienceVolume'])$(key).value=Math.round(mix[key]*100)
}
$('particles-toggle').onchange=e=>{prefs.particles=e.target.checked;if(!canSpark())clearSparks();settingsUI();storePreferences(store,prefs)}
$('sound-toggle').onchange=e=>{prefs.sound=e.target.checked;storePreferences(store,prefs);syncAudio();if(activated)audio.unlock()}
function setMix(){mix={music:$('music-toggle').checked,ambience:$('ambience-toggle').checked,...Object.fromEntries(['effectsVolume','musicVolume','ambienceVolume'].map(key=>[key,Number($(key).value)/100]))};writeSoundscape(store,mix);syncAudio();if(activated)audio.unlock()}
$('music-toggle').onchange=setMix;$('ambience-toggle').onchange=setMix
for(const key of ['effectsVolume','musicVolume','ambienceVolume'])$(key).oninput=setMix
window.addEventListener('storage',e=>{if(e.key===soundscapeKey){mix=readSoundscape(store,prefs.sound);settingsUI();syncAudio()}})

motion.addEventListener('change',()=>{if(!canSpark())clearSparks();settingsUI()})
$('gear').onclick=()=>{settingsUI();$('settings').showModal()}
settingsUI()
function point(i){
 const tile=board.querySelector('[data-i="'+i+'"]')
 if(!tile)return null
 const r=tile.getBoundingClientRect(),layer=sparkLayer.getBoundingClientRect()
 const x=r.left+r.width/2-layer.left,y=r.top+r.height/2-layer.top
 if(x<0||x>layer.width||y<0||y>layer.height)return null
 return {x,y,w:r.width}
}
const palette=['#fff3ce','#f5d572','#b2e8cf','#f1f7de']
function particle(p,{dx=0,dy=0,size=5,color=palette[0],type='',time=520,spin=150}={}){
 if(!p||!canSpark())return
 const el=document.createElement('i')
 el.className='spark '+type
 Object.assign(el.style,{left:p.x+'px',top:p.y+'px'})
 for(const [key,value] of Object.entries({size:size+'px',color,time:time+'ms'}))el.style.setProperty('--spark-'+key,value)
 el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');el.style.setProperty('--spin',spin+'deg')
 el.onanimationend=()=>el.remove();sparkLayer.append(el)
 setTimeout(()=>el.remove(),time+200)
 while(sparkLayer.childElementCount>90)sparkLayer.firstElementChild.remove()
}
function burst(p,celebrate=false){
 if(!p||!canSpark())return
 const n=celebrate?28:10
 for(let j=0;j<n;j++){
  const angle=j/n*Math.PI*2+Math.random()*.2,dist=celebrate?30+Math.random()*115:12+Math.random()*32
  particle(p,{dx:Math.cos(angle)*dist,dy:Math.sin(angle)*dist,size:(celebrate?4:3)+Math.random()*5,color:palette[j%palette.length],type:(j%3===0?'star ':'')+(celebrate?'celebrate':''),time:(celebrate?650:380)+Math.random()*250,spin:Math.random()*360})
 }
}
function ring(i,blocked=false){
 const p=point(i)
 if(p)particle(p,{size:Math.max(12,p.w*.9),color:blocked?'#f2b394':'#f5e1a0',type:'ring',time:420})
}
const seed=()=>Math.floor(Math.random()*4294967296)
const kind=()=>state.mode==='pocket'?'pocket':'classic'
const say=s=>$('status').textContent=s
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(state))}catch{}}
function fresh(m,s=m==='daily'?dailySeed():seed()){
 const layout=m==='pocket'?'pocket':'classic',d=deal(layout,s)??deal(layout,1)
 if(!d)return
 clearSparks();state={mode:m,seed:s,tiles:d.tiles,plan:d.plan,history:[],matches:0,shuffles:0};mode.value=m
 selected=-1;hint=[];focus=-1;say('Match two free tiles.');render();save()
}
function restore(){
 try{
  const s=JSON.parse(localStorage.getItem(SAVE)),n=s?.mode==='pocket'?48:144
  const tiles=a=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isInteger(v)&&v>=-1&&v<faces.length)
  const validPlan=p=>Array.isArray(p)&&p.length<=72&&p.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(v=>Number.isInteger(v)&&v>=0&&v<n))
  if(!['classic','daily','pocket'].includes(s?.mode)||!tiles(s.tiles)||!validPlan(s.plan)||!Number.isInteger(s.seed)||!Number.isInteger(s.matches)||!Number.isInteger(s.shuffles))return false
  if(s.mode==='daily'&&s.seed!==dailySeed())return false
  s.history=Array.isArray(s.history)?s.history.slice(-80).filter(x=>tiles(x.tiles)&&validPlan(x.plan)&&Number.isInteger(x.matches)&&Number.isInteger(x.shuffles)):[]
  state=s;mode.value=s.mode;say('Your saved table is ready.');return true
 }catch{return false}
}
function art(f){
 if(f.suit==='dots'||f.suit==='bamboo'){
  const pos={1:[[15,19]],2:[[10,12],[20,25]],3:[[8,10],[15,19],[22,28]],4:[[8,10],[22,10],[8,27],[22,27]],5:[[8,9],[22,9],[15,19],[8,29],[22,29]],6:[[8,8],[22,8],[8,19],[22,19],[8,30],[22,30]],7:[[8,7],[22,7],[15,12],[8,19],[22,19],[8,30],[22,30]],8:[[8,6],[22,6],[8,14],[22,14],[8,23],[22,23],[8,31],[22,31]],9:Array.from({length:9},(_,i)=>[7+i%3*8,8+Math.floor(i/3)*11])}[f.n]
  const marks=pos.map(([x,y],i)=>{const c=['#236553','#b04746','#244e85'][i%3];return f.suit==='dots'?'<circle cx="'+x+'" cy="'+y+'" r="'+(f.n===1?7:f.n>6?2.65:3.2)+'" fill="none" stroke="'+c+'" stroke-width="2.3"/><circle cx="'+x+'" cy="'+y+'" r="1" fill="'+c+'"/>':'<path d="M'+x+' '+(y-3)+'v6m-2 -2h4" stroke="'+c+'" stroke-width="'+(f.n===1?3:2)+'" stroke-linecap="round"/>'}).join('')
  return '<svg viewBox="0 0 30 38" aria-hidden="true">'+marks+'</svg>'
 }
 return '<span class="symbol">'+f.glyph+'</span><span class="sub">'+(f.suit==='characters'?'萬':f.tag||'')+'</span>'
}
function size(){
 const p=layouts[kind()],classic=kind()==='classic',cols=classic?15:6,rows=classic?8:6
 const h=Math.max(126,window.innerHeight-153),step=Math.max(9,Math.floor(Math.min((table.clientWidth-12)/(cols+.38),h/(rows*1.19+.9),43)))*(zoom?1.65:1)
 const th=step*1.19,pad=6,min=classic?-1:0
 table.style.setProperty('--height',Math.min(h+8,rows*step*1.19+step*.5+pad*2)+'px')
 board.style.width=cols*step+step*.37+pad*2+'px'
 board.style.height=rows*th+step*.43+pad*2+'px'
 board.style.setProperty('--tw',step+'px');board.style.setProperty('--th',th+'px')
 for(const tile of board.children){
  const {x,y,z}=p[+tile.dataset.i]
  tile.style.left=pad+(x-min)*step+z*step*.085+'px'
  tile.style.top=pad+y*th-z*step*.08+step*.34+'px'
  tile.style.zIndex=String(z*20+Math.floor(y*2))
 }
}
function render(focusTile=false){
 const m=masks[kind()],free=new Set(openings(m,state.tiles)),pairs=availablePairs(m,state.tiles)
 const count=state.tiles.filter(t=>t>=0).length
 if(!free.has(focus))focus=free.values().next().value??-1
 board.replaceChildren()
 state.tiles.forEach((id,i)=>{
  if(id<0)return
  const face=faces[id],tile=document.createElement('button')
  tile.type='button';tile.dataset.i=i;tile.dataset.face=id
  tile.className=['tile',face.suit==='characters'?'character':face.suit,face.suit==='dragon'?['red','green','white'][face.tone]:'',free.has(i)?'free':'lock',selected===i?'chosen':'',hint.includes(i)?'hint':''].join(' ')
  tile.setAttribute('aria-label',face.name+(free.has(i)?', free':', blocked'))
  tile.setAttribute('aria-pressed',String(selected===i))
  tile.tabIndex=i===focus?0:-1;tile.innerHTML=art(face);board.append(tile)
 })
 size()
 $('count').textContent=count+' tiles · '+pairs.length+' pairs'
 $('undo').disabled=!state.history.length;$('hint').disabled=!pairs.length;$('shuffle').disabled=!count
 $('finish').hidden=!!count;$('finish-text').textContent=state.matches+' pairs matched'+(state.shuffles?' · '+state.shuffles+' shuffles':'')
 if(focusTile)board.querySelector('[data-i="'+focus+'"]')?.focus({preventScroll:true})
}
function snapshot(){
 const {tiles,plan,matches,shuffles}=state
 state.history.push({tiles:tiles.slice(),plan, matches,shuffles})
 if(state.history.length>80)state.history.shift()
}
function choose(i,e){
 const m=masks[kind()],tiles=state.tiles
 if(!isFree(m,tiles,i)){say('Covered, or blocked on both sides.');ring(i,true);playSound('blocked');return}
 focus=i;hint=[]
 let effect=null,cleared=false,selectedNew=false
 if(selected===i){selected=-1;say('Selection cleared.')}
 else if(selected>=0&&group(tiles[selected])===group(tiles[i])){
  effect=[point(selected),point(i)]
  snapshot();tiles[selected]=-1;tiles[i]=-1;selected=-1;state.matches++;cleared=tiles.every(v=>v<0)
  say(cleared?'Board cleared!':availablePairs(m,tiles).length?'Pair cleared.':'No free pairs. Try Undo or Shuffle.')
 }else{selected=i;selectedNew=true;say(faces[tiles[i]].name+' selected. Find its match.')}
 render(e.detail===0);save()
 if(effect){
  effect.forEach(p=>burst(p))
  if(cleared){const r=sparkLayer.getBoundingClientRect();burst({x:r.width/2,y:r.height*.48},true);playSound('complete')}
  else playSound('match')
 }else if(selectedNew){ring(i);playSound('select')}
}
board.addEventListener('click',e=>{const tile=e.target.closest('.tile');if(tile)choose(Number(tile.dataset.i),e)})
board.addEventListener('keydown',e=>{
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(!dir)return
 e.preventDefault()
 const p=layouts[kind()],from=p[Number(e.target.dataset.i)]??p[focus]
 if(!from)return
 const candidates=openings(masks[kind()],state.tiles).map(i=>{
  const d=[p[i].x-from.x,p[i].y-from.y],f=d[0]*dir[0]+d[1]*dir[1],s=Math.abs(d[0]*dir[1]+d[1]*dir[0])
  return [i,f>0?f+2*s:Infinity]
 }).sort((a,b)=>a[1]-b[1])
 if(!Number.isFinite(candidates[0]?.[1]))return
 focus=candidates[0][0];board.querySelector('[tabindex="0"]')?.setAttribute('tabindex','-1')
 const el=board.querySelector('[data-i="'+focus+'"]');if(el){el.tabIndex=0;el.focus({preventScroll:true})}
})
$('undo').onclick=()=>{const prev=state.history.pop();if(!prev)return;Object.assign(state,prev);selected=-1;hint=[];say('Last move undone.');render();save()}
$('hint').onclick=()=>{
 const m=masks[kind()],t=state.tiles
 hint=state.plan.find(([a,b])=>isFree(m,t,a)&&isFree(m,t,b)&&group(t[a])===group(t[b]))??availablePairs(m,t)[0]??[]
 selected=-1;say(hint.length?'Try the two highlighted tiles.':'No free pairs. Try Undo or Shuffle.');render()
}
$('shuffle').onclick=()=>{
 const d=deal(kind(),seed(),state.tiles)
 if(!d){say('These remaining stacks can’t be shuffled. Try Undo.');return}
 snapshot();state.tiles=d.tiles;state.plan=d.plan;state.shuffles++;selected=-1;hint=[];say('Remaining tiles shuffled.');render();save()
}
function newDeal(){fresh(state.mode);table.scrollTo(0,0)}
$('new').onclick=newDeal;$('again').onclick=newDeal;mode.onchange=()=>{zoom=false;$('zoom').setAttribute('aria-pressed','false');$('zoom').textContent='Zoom';fresh(mode.value);table.scrollTo(0,0)}
$('zoom').onclick=()=>{zoom=!zoom;$('zoom').setAttribute('aria-pressed',String(zoom));$('zoom').textContent=zoom?'Fit':'Zoom';size();table.scrollTo(0,0)}
$('rules').onclick=()=>$('help').showModal()
window.addEventListener('resize',size)
if(restore())render();else fresh('classic')
