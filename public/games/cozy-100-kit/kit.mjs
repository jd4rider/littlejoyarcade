import {createEffects} from '../_effects/effects.mjs?fx=1';
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const btn=(act,label,{disabled=false,selected=false,cls='',title='',style=''}={})=>`<button type="button" data-action="${escape(act)}" class="${escape(cls)}" ${disabled?'disabled':''} ${selected?'aria-pressed="true"':''} ${title?'title="'+escape(title)+'"':''} ${style?'style="'+escape(style)+'"':''}>${label}</button>`
export const row=(html,cls='')=>`<div class="row ${cls}">${html}</div>`
export const grid=(html,n,cls='')=>`<div class="grid ${cls}" style="--cols:${n}">${html}</div>`
export const card=(html,cls='')=>`<div class="card ${cls}">${html}</div>`
export const meter=(name,value,max,color='var(--accent)')=>`<div class="meter"><span>${escape(name)} <b>${value}/${max}</b></span><div><i style="width:${clamp(value/max*100,0,100)}%;background:${color}"></i></div></div>`
export const label=(a,b)=>`<span class="badge">${escape(a)} <b>${escape(b)}</b></span>`
export const say=(s,msg)=>{s.message=msg;return s}
export const win=(s,score,msg='Beautiful work!')=>{s.done=true;s.score=score;s.message=msg;return s}
export function mount(model){
 const root=document.querySelector('main'),key='lja:'+model.id+':v1'
 const base=n=>({...model.create(n),level:n,score:0,moves:0,done:false,message:model.intro})
 let save={level:0,best:0,state:null}
 try{const old=JSON.parse(localStorage.getItem(key));if(old&&Number.isInteger(old.level)&&old.level>=0&&old.level<model.levels&&old.state?.level===old.level&&typeof old.state.done==='boolean'&&Number.isFinite(old.best)&&model.valid?.(old.state)!==false)save=old}catch{}
 let state=save.state??base(0),effects=null
 function persist(){save={level:state.level,state,best:Math.max(save.best||0,state.done?state.score:0)};try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
 function render(){
 const focused=document.activeElement?.dataset?.action
 document.documentElement.style.setProperty('--accent',model.accent)
 document.documentElement.style.setProperty('--tone',model.tone)
 root.innerHTML=`<header><div class="title"><span class="eyebrow">LITTLE JOY ARCADE · COZY COLLECTION</span><h1>${model.icon} ${escape(model.name)}</h1></div><button data-action="rules" aria-haspopup="dialog" class="quiet">?</button></header>
 <aside>${label('Level',state.level+1+'/'+model.levels)}${label('Best',save.best||'–')}${label(model.countLabel||'Moves',state.moves)}</aside>
 <section class="scene" aria-label="${escape(model.name)} play area">${model.render(state)}</section>
 <div class="message" role="status">${escape(state.message||model.intro)}</div>
 <footer>${btn('reset','↻ Retry',{cls:'quiet'})}${state.done?btn('next',state.level+1===model.levels?'Play again':'Next level',{cls:'primary'}):''}${model.footer?.(state)||''}</footer>
 <dialog id="rules"><h2>How to play</h2><p>${escape(model.instructions)}</p><p>Use the touch controls, or Tab and Enter/Space to play with a keyboard. Progress is saved on this device.</p><form method="dialog"><button>Back to game</button></form></dialog>`
 if(!effects)effects=createEffects({host:root.querySelector('header')});else effects.attach(root.querySelector('header'));
 if(focused)root.querySelector('[data-action="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true})
 persist()
 }
 function act(action,target){
 if(action==='rules'){document.querySelector('#rules').showModal();return}
 if(action==='reset'){state=base(state.level);render();return}
 if(action==='next'&&state.done){state=base((state.level+1)%model.levels);render();return}
 if(state.done)return
 const old=JSON.stringify(state);model.step(state,action)
 if(old!==JSON.stringify(state)){state.moves++;effects.emit(state.done?'complete':'select',target)}
 render()
 }
 root.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(el&&!el.disabled){act(el.dataset.action,el)}})
 root.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)||!e.target.matches('button')||e.target.closest('dialog'))return
 const items=[...root.querySelectorAll('button[data-action]:not([disabled])')],i=items.indexOf(e.target)
 if(i<0)return
 e.preventDefault();items[(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+items.length)%items.length]?.focus({preventScroll:true})
 })
 if(model.drag){
 let last=null,pid=null
 root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-scrub]');if(!b||state.done)return;e.preventDefault();pid=e.pointerId;last=b.dataset.action;root.setPointerCapture?.(pid);act(last,b)})
 root.addEventListener('pointermove',e=>{if(pid!==e.pointerId)return;const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-scrub]');if(b&&b.dataset.action!==last){last=b.dataset.action;act(last,b)}})
 const end=e=>{if(e.pointerId===pid){pid=null;last=null}}
 root.addEventListener('pointerup',end);root.addEventListener('pointercancel',end);root.addEventListener('lostpointercapture',end)
 }
 render()
}
