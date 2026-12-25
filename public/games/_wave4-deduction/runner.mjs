import {createEffects} from '../_effects/effects.mjs';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const clone=x=>JSON.parse(JSON.stringify(x));
export const range=n=>Array.from({length:n},(_,i)=>i);
export const button=(a,label,cls='',aria=label)=>'<button type="button" data-action="'+esc(JSON.stringify(a))+'" class="tile '+cls+'" aria-label="'+esc(aria)+'">'+label+'</button>';
export const display=(label,cls='')=>'<div class="tile passive '+cls+'">'+label+'</div>';
export const grid=(cols,rows,items,cls='')=>'<div class="grid '+cls+'" style="--cols:'+cols+';--rows:'+rows+'">'+items.join('')+'</div>';
export const row=(items,cls='')=>'<div class="row '+cls+'">'+items.join('')+'</div>';
export const note=x=>'<div class="note">'+x+'</div>';
export const card=x=>'<div class="card">'+x+'</div>';
export const count=x=>x.filter(Boolean).length;
export const orth=(i,w,h)=>[i-w,i+w,i%w?i-1:-1,i%w<w-1?i+1:-1].filter(j=>j>=0&&j<w*h);
export function ring(i,w,h){let r=Math.floor(i/w),c=i%w;return [[-1,-1],[-1,0],[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1]].map(([dy,dx])=>r+dy>=0&&r+dy<h&&c+dx>=0&&c+dx<w?(r+dy)*w+c+dx:-1)}
export const neighbors=(i,w,h)=>ring(i,w,h).filter(j=>j>=0);
export function connected(list,adj){if(!list.length)return true;let visited=new Set([list[0]]),q=[list[0]],set=new Set(list);while(q.length)for(const j of adj(q.shift()))if(set.has(j)&&!visited.has(j)){visited.add(j);q.push(j)}return visited.size===list.length}
export function bfs(initial,actions,apply,win,limit=100000){let queue=[{s:initial,p:[]}],seen=new Set([JSON.stringify(initial)]);for(let i=0;i<queue.length&&i<limit;i++){let {s,p}=queue[i];if(win(s))return p;for(const a of actions(s)){const n=apply(clone(s),a);if(n&&!seen.has(JSON.stringify(n))){seen.add(JSON.stringify(n));queue.push({s:n,p:[...p,a]})}}}return null}
export function define(o){return {...o,levels:o.levels.map((l,i)=>({...l,name:l.name||'Puzzle '+(i+1)}))}}
export function mount(m){
 const q=s=>document.querySelector(s), board=q('#board'),root=q('main'),sel=q('#level'),status=q('#status'),dialog=q('dialog');
 let i=0,state=m.init(m.levels[0]),history=[],done=[];
 const key='lja:'+m.id+':v1';
 try{const s=JSON.parse(localStorage.getItem(key));if(s&&Number.isInteger(s.i)&&m.levels[s.i]&&s.state&&m.validate?.(s.state,m.levels[s.i])!==false){i=s.i;state=s.state;history=Array.isArray(s.history)?s.history.filter(h=>m.validate?.(h,m.levels[i])!==false).slice(-80):[];done=Array.isArray(s.done)?[...new Set(s.done.filter(n=>Number.isInteger(n)&&m.levels[n]))]:[]}}catch{}
 root.style.setProperty('--a',m.theme[0]);root.style.setProperty('--b',m.theme[1]);root.style.setProperty('--c',m.theme[2]);document.body.style.background=m.theme[1];
 q('#rules').textContent=m.rules;sel.innerHTML=m.levels.map((l,n)=>'<option value="'+n+'">'+(n+1)+' · '+esc(l.name)+'</option>').join('');
 const effects=createEffects({host:q('header')});
 let active='';
 function render(msg=''){
  let l=m.levels[i],won=m.win(state,l);
  if(won&&!done.includes(i))done.push(i);
  q('#progress').textContent=done.length+'/'+m.levels.length+' solved';sel.value=String(i);
  board.innerHTML=m.draw(state,l);board.classList.toggle('won',won);
  q('#next').hidden=!won||i===m.levels.length-1;
  q('#undo').disabled=!history.length;
  status.textContent=won?'✦ Beautiful work! Puzzle solved.':msg||m.status?.(state,l)||m.tip||'Tap the board to play.';
  try{localStorage.setItem(key,JSON.stringify({i,state,history,done}))}catch{}
  if(active){let b=[...board.querySelectorAll('[data-action]')].find(x=>x.dataset.action===active);b?.focus({preventScroll:true})}
 }
 function reset(n){if(!m.levels[n])return;i=n;history=[];state=m.init(m.levels[i]);active='';render()}
 function apply(b){let l=m.levels[i];if(m.win(state,l))return;let rect=b.getBoundingClientRect(),point={x:rect.x+rect.width/2,y:rect.y+rect.height/2};let prev=state,action=JSON.parse(b.dataset.action),n=m.apply(clone(state),action,l);if(!n||same(n,state)){effects.emit('blocked',point);status.textContent=m.blocked||'That move is not available.';return}
 history.push(state);history=history.slice(-80);state=n;active=document.activeElement===b?b.dataset.action:'';let won=m.win(state,l);render();effects.emit(won?'complete':m.effect?.(state,l,prev,action)||'select',point);
 let t=[...board.querySelectorAll('[data-action]')].find(x=>x.dataset.action===b.dataset.action);if(t&&!matchMedia('(prefers-reduced-motion: reduce)').matches){t.classList.add('pop');t.addEventListener('animationend',()=>t.classList.remove('pop'),{once:true})}
 }
 board.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b)apply(b)});
 board.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;let all=[...board.querySelectorAll('[data-action]')],at=all.indexOf(e.target);if(at<0)return;e.preventDefault();all[(at+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+all.length)%all.length].focus({preventScroll:true})});
 q('#help').onclick=()=>dialog.showModal();q('#next').onclick=()=>reset(i+1);q('#reset').onclick=()=>reset(i);q('#undo').onclick=()=>{if(history.length){state=history.pop();active='';render('Move undone.');effects.emit('select',q('#undo'))}};sel.onchange=()=>reset(+sel.value);render();
}
