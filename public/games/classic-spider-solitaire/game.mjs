import {SAVE_KEY,SUITS,GLYPHS,RANKS,rank,suit,label,create,tail,move,canMove,deal,canDeal,won,hint,restore} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id),view=$('viewport'),table=$('table'),fx=createEffects({host:document.querySelector('header')});
const safe=()=>1+Math.floor(Math.random()*4294967294);
let data={state:create(3,1),history:[],wide:false};try{data=restore(JSON.parse(localStorage.getItem(SAVE_KEY)))||data}catch{}
let selected=null,tip=null,gesture=null,ghost=null,pan=false,lastWidth=0;
const cardEls=new Map();
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||!fx.particlesEnabled();
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(data))}catch{}}
const state=()=>data.state;
function say(str){$('status').textContent=str}
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function court(id,count){
 // Original mirrored geometric portrait: crown/hat, face, robe and insignia.
 const r=rank(id),g=GLYPHS[suit(id,count)],red=suit(id,count)%2===1,cloth=red?'#ad4054':'#416d78',trim='#d9af66',skin='#eacba1';
 const half='<path d="M4 52V43Q25 30 46 43V52Z" fill="'+cloth+'"/><path d="M14 52V43L25 35L36 43V52Z" fill="'+trim+'"/><path d="M19 39L25 47L31 39" fill="none" stroke="#fff0bd" stroke-width="2"/><ellipse cx="25" cy="25" rx="9" ry="12" fill="'+skin+'" stroke="#725c48" stroke-width=".9"/><path d="M18 24h4m6 0h4m-9 9q2 1 4 0" stroke="#594e45" fill="none" stroke-width="1.2"/><path d="M15 15L18 5L25 11L32 5L35 15Z" fill="'+(r===11?cloth:trim)+'" stroke="#8b6b44" stroke-width="1"/><path d="M15 15H35" stroke="#5e594b" stroke-width="2"/><circle cx="25" cy="13" r="2" fill="'+cloth+'"/><path d="M5 43L10 34L14 42L10 50Z" fill="#fff1c7"/>';
 return '<svg class="court" viewBox="0 0 50 104" aria-hidden="true"><rect x="1" y="1" width="48" height="102" rx="3" fill="#f4e9c9" stroke="#bca979"/>'+half+'<g transform="translate(50 104) rotate(180)">'+half+'</g><path d="M5 52H45" stroke="#bcaa7c" stroke-width="1"/><text x="25" y="55" font-size="10" text-anchor="middle" fill="'+cloth+'">'+g+'</text></svg>'
}
function numberPips(n,g){
 const row=(y)=>[[13,y],[37,y]],three=[...row(14),...row(37),...row(60)],four=[...row(13),...row(29),...row(45),...row(61)];
 const layouts={1:[[25,37]],2:[[25,17],[25,57]],3:[[25,13],[25,37],[25,61]],4:[...row(16),...row(58)],5:[...row(16),[25,37],...row(58)],6:three,7:[...three,[25,25]],8:[...three,[25,25],[25,49]],9:[...four,[25,37]],10:[...four,[25,21],[25,53]]};
 return '<svg class="numberpips" viewBox="0 0 50 74" aria-hidden="true">'+layouts[n].map(([x,y])=>'<text x="'+x+'" y="'+y+'" dominant-baseline="middle" text-anchor="middle" font-family="Georgia,serif" font-size="'+(n===1?39:n<=3?19:13)+'" fill="currentColor">'+g+'</text>').join('')+'</svg>'
}
function card(c,col,index,top){
 const b=el('button','card '+(c.up?'up':'back'));b.type='button';b.dataset.col=col;b.dataset.index=index;b.dataset.id=c.id;b.style.top=top+'px';
 if(!c.up){b.tabIndex=-1;b.setAttribute('aria-label','Face-down card');return b}
 const v=state().suits,g=GLYPHS[suit(c.id,v)],r=RANKS[rank(c.id)];
 if(suit(c.id,v)%2)b.classList.add('red');
 b.setAttribute('aria-label',label(c.id,v)+' in column '+(col+1)+', card '+(index+1));
 b.append(el('span','corner',r+g));if(rank(c.id)>=11)b.insertAdjacentHTML('beforeend',court(c.id,v));else b.insertAdjacentHTML('beforeend',numberPips(rank(c.id),g));
 b.append(el('span','corner bottom',r+g));
 if(selected&&selected.col===col&&index>=selected.index)b.classList.add('selected');
 if(tip?.kind==='move'&&tip.from===col&&tip.index===index)b.classList.add('hint-source');
 return b
}
function dimensions(){
 const avail=view.clientWidth,gap=avail<430?2:4;
 const fit=Math.min(76,Math.floor((avail-8-gap*9)/10));
 const w=data.wide?Math.min(76,Math.max(43,fit+10)):Math.max(24,fit),h=Math.round(w*1.43);
 const low=Math.max(5,Math.round(w*.16)),up=Math.max(11,Math.round(w*.42));
 table.style.setProperty('--cardw',w+'px');table.style.setProperty('--cardh',h+'px');table.style.setProperty('--gap',gap+'px');
 return {w,h,low,up}
}
function hud(){
 const s=state();$('stats').textContent=s.suits+' suit'+(s.suits>1?'s':'')+' · '+s.moves+' moves';$('stockcount').textContent=s.stock.length/10;$('stock').disabled=!s.stock.length||won(s);$('stock').classList.toggle('hinted',tip?.kind==='deal');
 $('undo').disabled=!data.history.length;$('hint').disabled=won(s);$('view').textContent=data.wide?'Fit':'Large';$('view').setAttribute('aria-pressed',String(data.wide));$('pan').setAttribute('aria-pressed',String(pan));
 $('difficulty').value=s.suits;
 $('foundations').replaceChildren(...Array.from({length:8},(_,i)=>{const p=s.foundations[i],d=el('div','slot'+(p?' full':'')+(p&&suit(p[0],s.suits)%2?' red':''),p?GLYPHS[suit(p[0],s.suits)]:'◇');d.setAttribute('aria-label',p?'Complete sequence '+(i+1):'Empty sequence '+(i+1));return d}));
}
function render(old=null,dealOrigin=null){
 const {w,h,low,up}=dimensions(),scroll={x:view.scrollLeft,y:view.scrollTop};cardEls.clear();const cols=state().tableau.map((p,i)=>{
  const c=el('div','col'+(!p.length?' empty':''));c.dataset.col=i;c.setAttribute('aria-label','Column '+(i+1));let top=0;
  for(let j=0;j<p.length;j++){const b=card(p[j],i,j,top);c.append(b);cardEls.set(p[j].id,b);if(j<p.length-1)top+=p[j].up?up:low}
  c.style.setProperty('--pileh',top+h+4+'px');if(tip?.kind==='move'&&tip.to===i)c.classList.add('hint-dest');return c
 });
 table.replaceChildren(...cols);view.scrollLeft=scroll.x;view.scrollTop=scroll.y;hud();
 if(!reduced()&&(old||dealOrigin))for(const [id,b] of cardEls){const from=old?.get(id)||dealOrigin;if(!from)continue;const to=b.getBoundingClientRect();const dx=from.x-to.x,dy=from.y-to.y;if(Math.abs(dx)+Math.abs(dy)>3)b.animate([{transform:'translate('+dx+'px,'+dy+'px)',zIndex:30},{transform:'translate(0,0)',zIndex:30}],{duration:210,easing:'cubic-bezier(.2,.8,.2,1)'})}
}
function snapshot(){return new Map([...cardEls].map(([id,b])=>[id,b.getBoundingClientRect()]))}
function commit(n,message,target,origin=null){
 if(!n)return false;
 const old=snapshot(),prev=state(),completed=n.foundations.length-prev.foundations.length;
 data.history.push(prev);if(data.history.length>100)data.history.shift();data.state=n;selected=null;tip=null;
 save();render(old,origin);say(completed?'Complete suited run! '+n.foundations.length+' of 8 cleared.':message);
 fx.emit(won(n)?'complete':completed?'match':'select',target||table);
 if(won(n)){$('wintext').textContent='Cleared all eight runs in '+n.moves+' moves, deal #'+n.seed+'.';$('winbox').showModal()}
 return true
}
function attempt(from,index,to){
 const n=move(state(),from,index,to);if(!n){say('Choose a column with a card one rank higher, or an empty column.');fx.emit('blocked',table.children[to]||table);return false}
 return commit(n,'Cards moved. Build King to Ace.',table.children[to])
}
function choose(col,index){
 if(pan)return;
 if(selected&&selected.col!==col){attempt(selected.col,selected.index,col);return}
 if(index===null||!tail(state(),col,index)){if(!selected)say('Only a face-up, same-suit descending run can move.');return}
 if(selected?.col===col&&selected.index===index){selected=null;say('Selection cleared.')}
 else{selected={col,index};say('Choose a destination column.');tip=null}
 render()
}
function info(target){const c=target?.closest('.col[data-col]'),b=target?.closest('.card[data-index]');return c?{col:Number(c.dataset.col),index:b?Number(b.dataset.index):null}:null}
function point(e){return info(document.elementFromPoint(e.clientX,e.clientY))}
function clearGhost(){if(ghost){ghost.remove();ghost=null}for(const c of table.children)c.classList.remove('target');for(const b of table.querySelectorAll('.dragging'))b.classList.remove('dragging')}
function cancel(){gesture=null;clearGhost()}
view.addEventListener('pointerdown',e=>{
 if(pan||e.button!==0||gesture)return;const x=info(e.target);if(!x)return;
 e.preventDefault();gesture={...x,id:e.pointerId,x:e.clientX,y:e.clientY,drag:false};view.setPointerCapture(e.pointerId)
});
view.addEventListener('pointermove',e=>{
 if(!gesture||e.pointerId!==gesture.id)return;
 const g=gesture;if(!g.drag&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>8&&g.index!==null&&tail(state(),g.col,g.index)){
  g.drag=true;const id=state().tableau[g.col][g.index].id,b=cardEls.get(id);if(!b)return;
  const r=b.getBoundingClientRect();ghost=b.cloneNode(true);ghost.removeAttribute('aria-label');ghost.classList.add('dragghost');ghost.style.width=r.width+'px';ghost.style.height=r.height+'px';ghost.style.setProperty('--cardw',r.width+'px');
  const count=tail(state(),g.col,g.index).length;if(count>1)ghost.append(el('span','dragcount',count+' cards'));document.body.append(ghost);
  for(const c of state().tableau[g.col].slice(g.index))cardEls.get(c.id)?.classList.add('dragging')
 }
 if(g.drag&&ghost){e.preventDefault();ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';for(const c of table.children)c.classList.remove('target');const hit=point(e);if(hit&&canMove(state(),g.col,g.index,hit.col))table.children[hit.col].classList.add('target')}
});
view.addEventListener('pointerup',e=>{
 if(!gesture||e.pointerId!==gesture.id)return;const g=gesture,hit=point(e);cancel();if(g.drag){if(hit&&hit.col!==g.col)attempt(g.col,g.index,hit.col);return}
 if(hit)choose(hit.col,hit.index)
});
view.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)cancel()});view.addEventListener('lostpointercapture',e=>{if(gesture?.id===e.pointerId)cancel()});
view.addEventListener('click',e=>{if(e.detail===0&&!pan){const p=info(e.target);if(p)choose(p.col,p.index)}});
window.addEventListener('blur',cancel);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected){selected=null;tip=null;render()}});
$('stock').onclick=()=>{if(!canDeal(state())){say(state().stock.length?'Fill every empty column before dealing a stock row.':'The stock is empty.');fx.emit('blocked',$('stock'));return}commit(deal(state()),'Stock row dealt.', $('stock'),$('stock').getBoundingClientRect())};
$('undo').onclick=()=>{if(!data.history.length)return;const old=snapshot();data.state=data.history.pop();selected=tip=null;cancel();save();render(old);say('Move undone.')};
$('hint').onclick=()=>{tip=hint(state());selected=null;render();if(!tip){say('No legal move. Try Undo or a new deal.');return}say(tip.kind==='deal'?'Hint: deal the next stock row.':'Hint: move '+label(state().tableau[tip.from][tip.index].id,state().suits)+' to column '+(tip.to+1)+'.');if(tip.kind==='move')cardEls.get(state().tableau[tip.from][tip.index].id)?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})};
$('view').onclick=()=>{data.wide=!data.wide;save();render();say(data.wide?'Large cards. Use Pan to scroll across all columns.':'Fit view shows all ten columns.')};
$('pan').onclick=()=>{pan=!pan;selected=tip=null;cancel();document.body.classList.toggle('pan-mode',pan);render();say(pan?'Pan mode: scroll the board freely. Tap Pan again to move cards.':'Card mode: tap or drag a suited run.')};
$('help').onclick=()=>$('rules').showModal();$('new').onclick=()=>{$('seed').value='';$('newbox').showModal()};$('cancelnew').onclick=()=>$('newbox').close();
function newDeal(seed){data.state=create(seed,Number($('difficulty').value));data.history=[];selected=tip=null;cancel();view.scrollLeft=view.scrollTop=0;save();render();say('New deal #'+state().seed+'. Build suited runs.');$('newbox').close()}
$('random').onclick=()=>{const n=Number($('seed').value);newDeal($('seed').value&&Number.isSafeInteger(n)&&n>0&&n<=4294967295?n:safe())};
$('replay').onclick=()=>newDeal(state().seed);
$('winnew').onclick=()=>{$('winbox').close();$('new').click()};$('winclose').onclick=()=>$('winbox').close();
// Explicit native touch button lifecycle prevents the preceding tableau drag
// from suppressing a toolbar tap on some mobile webviews. Desktop and keyboard
// retain normal click semantics.
for(const b of document.querySelectorAll('.toolbar button,#stock,#help')){
 let finger=null;
 b.addEventListener('touchstart',e=>{if(b.disabled)return;const t=e.changedTouches[0];if(!t)return;finger={id:t.identifier,x:t.clientX,y:t.clientY};e.preventDefault()},{passive:false});
 b.addEventListener('touchend',e=>{if(!finger)return;const t=[...e.changedTouches].find(t=>t.identifier===finger.id);if(!t)return;const tap=Math.hypot(t.clientX-finger.x,t.clientY-finger.y)<15;finger=null;e.preventDefault();if(tap&&!b.disabled)b.click()},{passive:false});
 b.addEventListener('touchcancel',()=>{finger=null},{passive:true})
}
new ResizeObserver(()=>{const w=view.clientWidth;if(w!==lastWidth){lastWidth=w;render()}}).observe(view);
render();save();say('Deal #'+state().seed+' · Build eight suited King–Ace runs.');
