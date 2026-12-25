import {createEffects} from '../_effects/effects.mjs'
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const b=(a,t,dis=false,sel=false,cls='')=>`<button data-act="${esc(a)}" class="${sel?'selected ':''}${cls}" ${dis?'disabled':''}>${t}</button>`
export const row=t=>`<div class="row">${t}</div>`
export const panel=t=>`<div class="panel">${t}</div>`
export const sub=t=>`<div class="sub">${t}</div>`
export const grid=(n,t)=>`<div class="grid" style="--n:${n}">${t}</div>`
export const tile=(a,c)=>`<div class="tile"><strong>${a}</strong>${c}</div>`
export const tiles=(...items)=>row(items.map(x=>tile(...x)).join(''))
export const meter=(name,value,max)=>`<div class="meter"><span>${name}</span><i><b style="width:${Math.max(0,Math.min(100,value/max*100))}%"></b></i><span>${value}/${max}</span></div>`
export function mount(m){
 const root=document.querySelector('main'),key='lja:'+m.id+':v1',base=n=>({...m.create(n),level:n,turns:0,done:false,won:false,msg:m.intro});let state=base(0),best=0,effects;
 try{const data=JSON.parse(localStorage.getItem(key));if(data&&data.state?.level>=0&&data.state.level<m.levels&&Number.isInteger(data.state.turns)){state=data.state;best=data.best||0}}catch{}
 function render(){let focused=document.activeElement?.dataset?.act;root.style.setProperty('--a',m.a);root.style.setProperty('--b',m.b);root.innerHTML=`<header><div><small>LITTLE JOY ARCADE · COZY & STRATEGY</small><h1>${m.icon} ${esc(m.name)}</h1></div></header><div class="stats"><span class="pill">Round ${state.level+1}/${m.levels}</span><span class="pill">Turns ${state.turns}</span><span class="pill">Clears ${best}</span></div><div class="scene">${m.render(state)}</div><div class="status ${state.won?'won':''}" role="status">${esc(state.msg||m.intro)}</div><footer>${b('retry','↻ Retry')}${b('rules','How to play')}${state.done&&state.won?b('next',state.level+1===m.levels?'New cycle':'Next round',false,false,'highlight'):''}</footer><dialog id="rules"><h2>How to play</h2><p>${esc(m.rules)}</p><p>Tap a control or use Tab and Enter. Your progress is saved locally.</p><form method="dialog"><button>Back</button></form></dialog>`;if(effects)effects.attach(root.querySelector('header'));else effects=createEffects({host:root.querySelector('header')});if(focused)root.querySelector('[data-act="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});try{localStorage.setItem(key,JSON.stringify({state,best}))}catch{}}
 root.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled)return;const act=el.dataset.act,rect=el.getBoundingClientRect(),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
 if(act==='rules'){root.querySelector('#'+act).showModal();return}if(act==='retry'){state=base(state.level);render();return}if(act==='next'&&state.won){state=base((state.level+1)%m.levels);render();return}if(state.done)return;
 const old=JSON.stringify(state),{msg:oldMsg,...before}=state;const prev=JSON.stringify(before);m.step(state,act);if(old===JSON.stringify(state))return;const {msg:newMsg,...after}=state;const kind=state.won?'complete':state.done||prev===JSON.stringify(after)?'blocked':/^(sel|pick|lock|tool|pile|gate|lamp|leaf):/.test(act)?'select':'match';state.turns++;if(state.won)best=Math.max(best,state.level+1);render();effects.emit(kind,{x,y});if(effects.particlesEnabled())root.querySelector('.scene').classList.add('pop')
 })
 root.addEventListener('keydown',e=>{if(!e.target.matches('button[data-act]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;let buttons=[...root.querySelectorAll('button[data-act]:not([disabled])')],i=buttons.indexOf(e.target);if(i<0)return;e.preventDefault();buttons[(i+(['ArrowLeft','ArrowUp'].includes(e.key)?buttons.length-1:1))%buttons.length].focus({preventScroll:true})})
 render()
}
