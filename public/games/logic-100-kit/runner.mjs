import {createEffects} from '../_effects/effects.mjs?fx=1';
const esc = x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function btn(action,body,cls='',label=''){return '<button type="button" class="'+cls+'" data-move="'+esc(JSON.stringify(action))+'" aria-label="'+esc(label||String(body).replace(/<[^>]+>/g,''))+'">'+body+'</button>'}
export const grid=(n,m,body)=>'<div class="grid" style="--cols:'+m+';--rows:'+n+'">'+body+'</div>'
export const clone=x=>JSON.parse(JSON.stringify(x))
export const coords=(i,w)=>[Math.floor(i/w),i%w]
export function mount(model){
 const root=document.querySelector('main'),board=document.querySelector('#board'),status=document.querySelector('#status'),count=document.querySelector('#count'),levelSel=document.querySelector('#level');
 const effects=createEffects({host:root.querySelector('header')});
 let level=0,state=model.init(model.levels[0]),history=[],completed=[];
 const key='lja:'+model.id+':v1';
 try{const d=JSON.parse(localStorage.getItem(key));if(d&&Number.isInteger(d.level)&&d.level>=0&&d.level<model.levels.length&&model.valid?.(d.state,model.levels[d.level])!==false&&d.state){level=d.level;state=d.state;history=Array.isArray(d.history)?d.history.slice(-60):[];completed=Array.isArray(d.completed)?d.completed:[]}}catch{}
 levelSel.innerHTML=model.levels.map((l,i)=>'<option value="'+i+'">'+(i+1)+' · '+esc(l.name)+'</option>').join('');
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({level,state,history,completed}))}catch{}};
 function render(msg=''){
  let active=document.activeElement?.dataset.move;
  let l=model.levels[level],win=model.isWin(state,l);
  if(win&&!completed.includes(level))completed.push(level);
  levelSel.value=String(level);board.innerHTML=model.draw(state,l);board.classList.toggle('won',win);
  count.textContent=completed.length+'/'+model.levels.length+' cleared';
  status.textContent=win?'✦ Lovely work! Puzzle solved.':msg||model.status?.(state,l)||model.tip;
  document.querySelector('#next').hidden=!win||level===model.levels.length-1;
  document.querySelector('#undo').disabled=history.length===0;
  if(active){[...board.querySelectorAll('[data-move]')].find(e=>e.dataset.move===active)?.focus({preventScroll:true})}
  save();
 }
 function change(a,target){
  const l=model.levels[level];if(model.isWin(state,l))return;
  const n=model.apply(clone(state),a,l);if(!n||JSON.stringify(n)===JSON.stringify(state)){effects.emit('blocked',target);return;}
  history.push(state);history=history.slice(-60);state=n;effects.emit(model.isWin(state,l)?'complete':'select',target);render()
 }
 function reset(i){level=i;state=model.init(model.levels[level]);history=[];render()}
 board.addEventListener('click',e=>{let b=e.target.closest('[data-move]');if(b)change(JSON.parse(b.dataset.move),b)})
 board.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
  let b=e.target.closest('[data-move]'),all=[...board.querySelectorAll('[data-move]')],i=all.indexOf(b);if(i<0)return;
  e.preventDefault();const step=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;all[(i+step+all.length)%all.length]?.focus({preventScroll:true});
 })
 levelSel.addEventListener('change',()=>reset(Number(levelSel.value)));
 document.querySelector('#undo').addEventListener('click',()=>{if(history.length){state=history.pop();render('Move undone.')}});
 document.querySelector('#reset').addEventListener('click',()=>reset(level));
 document.querySelector('#next').addEventListener('click',()=>reset(Math.min(level+1,model.levels.length-1)));
 const dialog=document.querySelector('dialog');
 document.querySelector('#help').addEventListener('click',()=>dialog.showModal());
 root.style.setProperty('--a',model.theme[0]);root.style.setProperty('--b',model.theme[1]);root.style.setProperty('--ink',model.theme[2]);document.body.style.background=model.theme[1];
 document.querySelector('#rules').textContent=model.rules;render();
}
