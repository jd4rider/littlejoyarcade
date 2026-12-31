import {createEffects} from '../_effects/effects.mjs?v=2';
const effects=createEffects({host:document.querySelector('header')});
import {h,$,load,save,clone}from './ui.mjs?fx=1';import{initial,move,moving,draw}from './engine.mjs';import{rank,suit,red,label,suits}from './cards.mjs';
const key='lja:postcard-solitaire:v1',freecell=false;
let x=load(key,()=>initial(true)),sel=null,message='';
function act(n){if(!n){effects.emit('blocked',document.getElementById('board'));message='That destination does not fit.';render();return false}x.history.push(clone(x.state));if(x.history.length>200)x.history.shift();effects.emit(n.end?'complete':'select',document.activeElement?.closest('#board')?document.activeElement:document.getElementById('board'));x.state=n;sel=null;message='';render();return true}
function select(from,to){if(sel&&to){let n=move(x.state,sel,to);if(n){act(n);return}}if(from&&moving(x.state,from).length){sel=from;message='Choose a destination.'}else message='That destination does not fit.';render()}
function numberPips(n,g){const row=y=>[[13,y],[37,y]],three=[...row(14),...row(37),...row(60)],four=[...row(13),...row(29),...row(45),...row(61)];const layout={1:[[25,37]],2:[[25,17],[25,57]],3:[[25,13],[25,37],[25,61]],4:[...row(16),...row(58)],5:[...row(16),[25,37],...row(58)],6:three,7:[...three,[25,25]],8:[...three,[25,25],[25,49]],9:[...four,[25,37]],10:[...four,[25,21],[25,53]]};return '<svg class="numberpips" viewBox="0 0 50 74" aria-hidden="true">'+layout[n].map(([x,y])=>'<text x="'+x+'" y="'+y+'" dominant-baseline="middle" text-anchor="middle" font-family="Georgia,serif" font-size="'+(n===1?39:n<=3?19:13)+'" fill="currentColor">'+g+'</text>').join('')+'</svg>'}
function card(c,cb,selected=false,hidden=false,empty='',from=null,to=null){
 const cls='card'+(c!==null&&red(c)?' red':'')+(selected?' selected':'')+(hidden?' back':'')+(c===null&&!hidden?' empty':'')+(!hidden&&c===null&&empty.startsWith('Draw')?' stock':'');
 const b=h('button',{class:cls,disabled:hidden,'aria-label':hidden?'Face down':c===null?empty:label(c),click:cb});
 if(from)b.dataset.from=JSON.stringify(from);if(to)b.dataset.to=JSON.stringify(to);
 if(hidden)return b;
 if(c===null){b.append(h('span',{class:'emptylabel'},empty));return b}
 const glyph=suits[suit(c)],rankText=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'][rank(c)];
 b.append(h('span',{class:'corner'},rankText+glyph));
 if(rank(c)>=11){
 const fill=red(c)?'#b34e52':'#375d64';const portrait='<path d="M4 52V43Q25 30 46 43V52Z" fill="'+fill+'"/><path d="M15 52V42L25 36L35 42V52Z" fill="#cfae70"/><ellipse cx="25" cy="25" rx="9" ry="11" fill="#e9cba0" stroke="#84694d"/><path d="M15 15L18 6L25 11L32 6L35 15Z" fill="#d9b26c" stroke="#786446"/><path d="M18 24h4m6 0h4m-9 8q2 1 4 0" stroke="#6c5644" fill="none"/>';
 b.insertAdjacentHTML('beforeend','<svg class="court" viewBox="0 0 50 104" aria-hidden="true"><rect x="1" y="1" width="48" height="102" rx="3" fill="#f0e4c4" stroke="#bca572"/>'+portrait+'<g transform="translate(50 104) rotate(180)">'+portrait+'</g><text x="25" y="55" text-anchor="middle" font-size="10" fill="'+fill+'">'+glyph+'</text></svg>');
 }else b.insertAdjacentHTML('beforeend',numberPips(rank(c),glyph));
 b.append(h('span',{class:'corner bottom'},rankText+glyph));return b
}
function wrap(c,t){let w=h('div');w.append(c,h('div',{class:'cardlabel'},t));return w}
function render(){let s=x.state;save(key,x);$('undo').disabled=!x.history.length;$('score').textContent=s.foundation.reduce((a,b)=>a+b,0)+'/52 home';$('status').textContent=s.end?'All cards home! Beautiful work.':message||'Tap a card, then its destination.';let area=h('div',{class:'cardarea'}),top=h('div',{class:'cardtop'}),table=h('div',{class:'cardtable'});if(freecell){s.free.forEach((c,i)=>top.append(wrap(card(c,()=>select(c===null?null:{type:'free',i},{type:'free',i}),sel?.type==='free'&&sel.i===i,false,'Free '+(i+1)), 'Reserve')))}else{top.append(wrap(card(null,()=>act(draw(s)),false,false,s.stock.length?'Draw '+s.stock.length:'↻'), 'Stock'));top.append(wrap(card(s.waste.at(-1)??null,()=>select({type:'waste'},null),sel?.type==='waste',false,'Waste',{type:'waste'},null),'Waste'),h('div',{class:'spacer'}))}
s.foundation.forEach((v,i)=>top.append(wrap(card(v?i*13+v-1:null,()=>select(null,{type:'foundation',i}),false,false,suits[i]+' A',null,{type:'foundation',i}),'Home')));
s.cols.forEach((col,i)=>{let column=h('div',{class:'cardcol'});column.dataset.to=JSON.stringify({type:'col',i});if(!col.length)column.append(card(null,()=>select(null,{type:'col',i}),false,false,'Empty',null,{type:'col',i}));else col.forEach((c,j)=>column.append(card(c,()=>select({type:'col',i,j},{type:'col',i}),sel?.type==='col'&&sel.i===i&&j>=sel.j,!freecell&&j<s.up[i],'',{type:'col',i,j},{type:'col',i})));table.append(column)});
area.append(top,table);$('board').replaceChildren(area)}
const board=$('board');let gesture=null,ghost=null,suppress=0;
function cleanDrag(){gesture=null;if(ghost){ghost.remove();ghost=null}for(const b of board.querySelectorAll('.drag-target'))b.classList.remove('drag-target')}
function targetAt(e){const node=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to]');try{return node?JSON.parse(node.dataset.to):null}catch{return null}}
board.addEventListener('pointerdown',e=>{const b=e.target.closest('.card[data-from]');if(e.button!==0||!b||b.disabled)return;let from;try{from=JSON.parse(b.dataset.from)}catch{return}if(!moving(x.state,from).length)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,from,b,drag:false};board.setPointerCapture(e.pointerId)});
board.addEventListener('pointermove',e=>{if(gesture?.id!==e.pointerId)return;const g=gesture;if(!g.drag&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>8){g.drag=true;ghost=g.b.cloneNode(true);const r=g.b.getBoundingClientRect();ghost.classList.add('dragghost');ghost.style.width=r.width+'px';ghost.style.height=r.height+'px';document.body.append(ghost)}
 if(g.drag){e.preventDefault();ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';for(const b of board.querySelectorAll('.drag-target'))b.classList.remove('drag-target');const to=targetAt(e);if(to&&move(x.state,g.from,to))document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-to]')?.classList.add('drag-target')}
});
board.addEventListener('pointerup',e=>{if(gesture?.id!==e.pointerId)return;let g=gesture,to=targetAt(e);cleanDrag();if(g.drag){suppress=performance.now()+450;if(to)act(move(x.state,g.from,to))}else{g.b.click();suppress=performance.now()+300}});
board.addEventListener('click',e=>{if(e.detail>0&&performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}},true);
for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(gesture?.id===e.pointerId)cleanDrag()});
window.addEventListener('blur',cleanDrag);
$('help').onclick=()=>$('rules').showModal();$('close').onclick=()=>$('rules').close();$('undo').onclick=()=>{if(x.history.length){x.state=x.history.pop();sel=null;message='';render()}};$('restart').onclick=()=>{x.state=initial(x.mode==='calm');x.history=[];sel=null;message='';render()};let selectMode=h('select',{'aria-label':'Deal style'});selectMode.append(h('option',{value:'calm'},'Calm solvable'),h('option',{value:'shuffle'},'Shuffle deal'));x.mode=x.state.calm?'calm':'shuffle';selectMode.value=x.mode;selectMode.onchange=()=>{x.mode=selectMode.value;$('restart').click()};$('controls').replaceChildren(selectMode,h('span',{id:'score'}));render();
