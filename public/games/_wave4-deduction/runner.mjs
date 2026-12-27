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
 const key='lja:'+m.id+':v1';
 const countFor=mode=>mode==='campaign'?m.levels.length:m.challengeCount;
 const levelAt=(mode,i)=>mode==='campaign'?m.levels[i]:m.challenge(i);
 const fresh=(mode,i=0)=>({i,state:m.init(levelAt(mode,i)),history:[],done:[]});
 function restore(raw,mode){
  if(!raw||!Number.isInteger(raw.i)||raw.i<0||raw.i>=countFor(mode)||!raw.state)return null;
  try{const l=levelAt(mode,raw.i);if(m.validate?.(raw.state,l)===false)return null;
   return {i:raw.i,state:raw.state,history:Array.isArray(raw.history)?raw.history.filter(h=>m.validate?.(h,l)!==false).slice(-80):[],done:Array.isArray(raw.done)?[...new Set(raw.done.filter(n=>Number.isInteger(n)&&n>=0&&n<countFor(mode)))]:[]};
  }catch{return null}
 }
 let campaign=fresh('campaign'),challenge=null,mode='campaign';
 try{const saved=JSON.parse(localStorage.getItem(key));campaign=restore(saved,'campaign')||campaign;
  challenge=restore(saved?.challenge,'challenge');if(challenge&&saved?.mode==='challenge')mode='challenge';
 }catch{}
 let {i,state,history,done}=mode==='challenge'?challenge:campaign;
 let cached=null;
 function current(){if(mode==='campaign')return m.levels[i];if(!cached||cached.i!==i)cached={i,level:m.challenge(i)};return cached.level}
 function snapshot(){const entry={i,state,history,done};if(mode==='campaign')campaign=entry;else challenge=entry}
 function save(){snapshot();try{localStorage.setItem(key,JSON.stringify({...campaign,mode,...(challenge?{challenge}:{})}))}catch{}}
 root.style.setProperty('--a',m.theme[0]);root.style.setProperty('--b',m.theme[1]);root.style.setProperty('--c',m.theme[2]);document.body.style.background=m.theme[1];
 q('#rules').textContent=m.rules+' Use Challenges to play additional verified boards. Return to Campaign to resume your original puzzles; both modes save progress independently.';
 sel.innerHTML=m.levels.map((l,n)=>'<option value="'+n+'">'+(n+1)+' · '+esc(l.name)+'</option>').join('');
 const input=document.createElement('input');input.id='challenge-number';input.type='number';input.inputMode='numeric';input.min='1';input.max=String(m.challengeCount);input.step='1';input.setAttribute('aria-label','Challenge number');
 const go=document.createElement('button');go.type='button';go.id='challenge-go';go.textContent='Go';go.setAttribute('aria-label','Open challenge number');
 sel.after(input,go);
 const switchButton=document.createElement('button');switchButton.type='button';switchButton.id='challenge-mode';q('footer').append(switchButton);
 function jump(){const n=Number(input.value);if(!Number.isInteger(n)||n<1||n>m.challengeCount){input.value=String(i+1);status.textContent='Choose a challenge from 1 to '+m.challengeCount+'.';return}if(n-1!==i)reset(n-1)}
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();jump()}});
 go.onclick=jump;
 switchButton.onclick=()=>{snapshot();mode=mode==='challenge'?'campaign':'challenge';if(mode==='challenge'&&!challenge)challenge=fresh('challenge');
  ({i,state,history,done}=mode==='challenge'?challenge:campaign);cached=null;active='';render(mode==='challenge'?'Challenge mode · choose any numbered board.':'Original campaign restored.');
 };
 const effects=createEffects({host:q('header')});
 let active='';
 function render(msg=''){
  let l=current(),won=m.win(state,l);
  if(won&&!done.includes(i))done.push(i);
  q('#progress').textContent=done.length+'/'+countFor(mode)+' solved';sel.value=String(i);
  sel.hidden=mode==='challenge';input.hidden=go.hidden=mode==='campaign';input.value=String(i+1);switchButton.textContent=mode==='challenge'?'Campaign':'Challenges';switchButton.setAttribute('aria-label',mode==='challenge'?'Return to original campaign':'Open challenge mode');
  board.innerHTML=m.draw(state,l);board.classList.toggle('won',won);
  q('#next').hidden=!won||i===countFor(mode)-1;
  q('#undo').disabled=!history.length;
  status.textContent=won?'✦ Beautiful work! Puzzle solved.':msg||m.status?.(state,l)||m.tip||'Tap the board to play.';
  save();
  if(active){let b=[...board.querySelectorAll('[data-action]')].find(x=>x.dataset.action===active);b?.focus({preventScroll:true})}
 }
 function reset(n){if(!Number.isInteger(n)||n<0||n>=countFor(mode))return;i=n;history=[];state=m.init(current());active='';render()}
 function apply(b){let l=current();if(m.win(state,l))return;let rect=b.getBoundingClientRect(),point={x:rect.x+rect.width/2,y:rect.y+rect.height/2};let prev=state,action=JSON.parse(b.dataset.action),n=m.apply(clone(state),action,l);if(!n||same(n,state)){effects.emit('blocked',point);status.textContent=m.blocked||'That move is not available.';return}
 history.push(state);history=history.slice(-80);state=n;active=document.activeElement===b?b.dataset.action:'';let won=m.win(state,l);render();effects.emit(won?'complete':m.effect?.(state,l,prev,action)||'select',point);
 let t=[...board.querySelectorAll('[data-action]')].find(x=>x.dataset.action===b.dataset.action);if(t&&!matchMedia('(prefers-reduced-motion: reduce)').matches){t.classList.add('pop');t.addEventListener('animationend',()=>t.classList.remove('pop'),{once:true})}
 }
 board.addEventListener('click',e=>{let b=e.target.closest('[data-action]');if(b)apply(b)});
 board.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;let all=[...board.querySelectorAll('[data-action]')],at=all.indexOf(e.target);if(at<0)return;e.preventDefault();all[(at+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+all.length)%all.length].focus({preventScroll:true})});
 q('#help').onclick=()=>dialog.showModal();q('#next').onclick=()=>reset(i+1);q('#reset').onclick=()=>reset(i);q('#undo').onclick=()=>{if(history.length){state=history.pop();active='';render('Move undone.');effects.emit('select',q('#undo'))}};sel.onchange=()=>reset(+sel.value);render();
}
