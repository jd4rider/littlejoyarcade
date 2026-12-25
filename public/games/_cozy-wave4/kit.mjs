import {createEffects} from '../_effects/effects.mjs'
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const btn=(a,t,d=false,sel=false)=>`<button data-act="${esc(a)}" ${d?'disabled':''} class="${sel?'chosen':''}">${esc(t)}</button>`
export const row=(...items)=>`<div class="row">${items.flat().join('')}</div>`
export const grid=(n,...items)=>`<div class="grid" style="--n:${n}">${items.flat().join('')}</div>`
export const label=(name,value)=>`<div class="tile"><small>${esc(name)}</small><strong>${esc(value)}</strong></div>`
export const card=(name,value,body='')=>`<div class="card"><div><small>${esc(name)}</small><strong>${esc(value)}</strong></div>${body}</div>`
export const note=t=>`<div class="note">${esc(t)}</div>`
export const meter=(name,v,max)=>`<div class="meter"><span>${esc(name)}</span><div><i style="width:${100*Math.max(0,Math.min(v,max))/max}%"></i></div><b>${v}/${max}</b></div>`
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
export const range=n=>Array.from({length:n},(_,i)=>i)
export const clear=(s,msg='Lovely work!')=>{s.done=true;s.won=true;s.msg=msg;return 'complete'}
export const fail=(s,msg='Try a different plan.')=>{s.done=true;s.won=false;s.msg=msg;return 'blocked'}
export const block=(s,msg)=>{s.msg=msg;return 'blocked'}
export const cue=(s,msg,kind='match')=>{s.msg=msg;return kind}
const visualData={
 'dandelion-laundry':s=>[['👚',1-s.dirt[0]/5,s.dirt[0]?'Wash me':'Fresh'],['🧣',1-s.dirt[1]/4,s.dirt[1]?'Wash me':'Fresh']],
 'silverleaf-darkroom':s=>[['🎞️',s.e/Math.max(s.target[0],1),'Expose'],['📷',s.d/Math.max(s.target[1],1),'Develop']],
 'amber-apiary':s=>[['🐝',1-s.heat/2,'Colony calm'],['🍯',s.honey/s.goal,'Honey jar']],
 'celadon-kiln':s=>[['🔥',s.t/s.target,'Kiln heat'],['🏺',s.cure/s.need,'Glaze cure']],
 'fernpress-studio':s=>[['🌿',1-s.wet[0]/6,'Fern'],['🍁',1-s.wet[1]/5,'Maple']],
 'willow-repair-shop':s=>[['🛠️',s.fixed?1:s.inspect?.5:0,'Workbench'],['📦',s.job/3,'Repaired']],
 'clover-creamery':s=>[['🥛',s.mix/2,'Mix'],['🧀',s.firm/s.target[0],'Curd'],['🧺',s.drain/s.target[1],'Strain']],
 'letterpress-lane':s=>[['🖋️',s.ink/s.target,'Ink'],['💌',1-Math.min(1,(Math.abs(s.x)+Math.abs(s.y))/5),'Register']],
 'noodle-nook':s=>[['🍜',s.doneN/s.target[1],'Noodles'],['🌶️',s.spice/s.target[0],'Seasoning'],['🔥',s.heat/6,'Warmth']],
 'velvet-millinery':s=>[['🎩',(s.brim+s.crown)/(s.target.rim+s.target.height),'Shape'],['🎀',s.ribbon?1:0,'Ribbon']],
 'snowmelt-lodge':s=>[['🛖',s.rooms[0]/8,'Cabin'],['🏠',s.rooms[1]/8,'Loft'],['🌙',s.night/3,'Night']],
 'stargazer-observatory':s=>[['🌙',s.got[0]/2,'Moon'],['🌌',s.got[1]/2,'Nebula']],
 'wool-and-whorl':s=>[['🐑',s.length/s.target[0],'Length'],['🧶',s.twist/s.target[1],'Twist']],
 'tidepool-steward':s=>[['🏝️',1-s.sand/3,'Sand clean'],['🌊',1-s.float/2,'Water clean']],
 'coralarium-waterkeeper':s=>[['🐠',1-Math.abs(s.salt-s.goal)/4,'Salinity'],['🪸',s.oxygen/6,'Oxygen']],
 'rosehip-pantry':s=>s.caps.map((v,i)=>['🫙',s.fill[i]/v,s.seal[i]?'Sealed':'Jar '+(i+1)])
}
function illustration(m,s){return '<div class="illustration" aria-hidden="true">'+(visualData[m.id]?.(s)||[]).map(([icon,p,name])=>'<div class="art-item"><div class="art-orb" style="--progress:'+Math.round(100*clamp(p,0,1))+'%"><span>'+icon+'</span></div><small>'+esc(name)+'</small></div>').join('')+'</div>'}
export function mount(m){
 const root=document.querySelector('main'),key='lja:'+m.id+':v1',initial=l=>({...m.create(l),level:l,steps:0,done:false,won:false,msg:m.intro})
 let s=initial(0),clears=0,effects
 try{const p=JSON.parse(localStorage.getItem(key));if(p?.state&&Number.isInteger(p.state.level)&&p.state.level>=0&&p.state.level<m.levels&&Number.isInteger(p.state.steps)){s=p.state;clears=Math.max(0,Math.min(m.levels,Number(p.clears)||0))}}catch{}
 const persist=()=>{try{localStorage.setItem(key,JSON.stringify({state:s,clears}))}catch{}}
 function render(focus=null){
  root.style.setProperty('--a',m.a);root.style.setProperty('--b',m.b);document.title=m.name+' | Little Joy Arcade'
  root.innerHTML=`<header><div class="identity"><small>LITTLE JOY ARCADE / COZY STUDIO</small><h1>${m.icon} ${esc(m.name)}</h1></div></header><div class="hud"><span>Round ${s.level+1}/${m.levels}</span><span>Actions ${s.steps}</span><span>${clears} cleared</span></div><section class="scene" aria-label="Workbench">${illustration(m,s)}${m.render(s)}</section><div class="status ${s.won?'win':s.done?'loss':''}" role="status">${esc(s.msg)}</div><footer>${btn('retry','↻ Retry')}${btn('help','How to play')}${s.done&&s.won?btn('next',s.level===m.levels-1?'New cycle':'Next round'):''}</footer><dialog id="help"><h2>${esc(m.name)}</h2><p>${esc(m.rules)}</p><p>Tap the controls or use Tab / Enter and arrow keys. Progress is saved on this device.</p><form method="dialog"><button>Back to game</button></form></dialog>`
  if(effects)effects.attach(root.querySelector('header'));else effects=createEffects({host:root.querySelector('header')})
  if(s.done)root.querySelectorAll('.scene button[data-act]').forEach(b=>b.disabled=true)
  if(focus)root.querySelector('[data-act="'+CSS.escape(focus)+'"]:not(:disabled)')?.focus({preventScroll:true})
  persist()
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,rect=b.getBoundingClientRect()
  if(a==='help'){root.querySelector('#help').showModal();return}
  if(a==='retry'){s=initial(s.level);render();return}
  if(a==='next'&&s.won){s=initial((s.level+1)%m.levels);render();return}
  if(s.done)return
  const before=JSON.stringify(s);let kind=m.step(s,a)
  if(JSON.stringify(s)===before)return
  if(kind!=='blocked'||s.done)s.steps++
  if(s.won)clears=Math.max(clears,s.level+1)
  render(a);effects.emit(kind||'match',{x:rect.x+rect.width/2,y:rect.y+rect.height/2})
  if(effects.particlesEnabled())root.querySelector('.scene').classList.add('feedback')
 })
 root.addEventListener('keydown',e=>{if(!e.target.matches('button[data-act]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const nodes=Array.from(root.querySelectorAll('button[data-act]:not(:disabled)')),i=nodes.indexOf(e.target);if(i<0)return;e.preventDefault();nodes[(i+(['ArrowUp','ArrowLeft'].includes(e.key)?nodes.length-1:1))%nodes.length]?.focus({preventScroll:true})})
 render()
}
