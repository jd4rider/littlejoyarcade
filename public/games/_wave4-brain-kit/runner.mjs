import {createEffects} from '../_effects/effects.mjs';
import {byId} from './data.mjs';
import {apply,createState,restore} from './model.mjs';
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const colors={r:'#9c3248',b:'#1762a2',g:'#277048',RED:'#c93a4c',BLUE:'#2568c5',GREEN:'#27834b',ORANGE:'#c05820',PURPLE:'#8255bd'};
const names={r:'Red',b:'Blue',g:'Green'};
const fmt=(a,i,label,selected=false,disabled=false,cls='')=>'<button type="button" class="tile '+cls+(selected?' selected':'')+'" data-kind="'+a+'" data-index="'+i+'" aria-label="'+esc(label)+'" aria-pressed="'+selected+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
const control=(name,label,cls='')=>'<button type="button" class="control '+cls+'" data-kind="'+name+'">'+esc(label)+'</button>';
function illustration(art){
 if(!art)return '';
 if(art.type==='markers')return '<div class="markers" style="--cols:'+Math.min(5,Math.ceil(art.items.length/4))+'">'+art.items.map(x=>'<div class="marker" style="--paint:'+colors[x[0]]+'"><b aria-hidden="true">'+esc(x[1])+'</b><small>'+names[x[0]]+'</small></div>').join('')+'</div>';
 if(art.type==='dice')return '<div class="dice" aria-label="36 ordered dice outcomes"><span></span>'+Array.from({length:6},(_,i)=>'<b>'+(i+1)+'</b>').join('')+Array.from({length:6},(_,i)=>'<b>'+(i+1)+'</b>'+Array.from({length:6},(_,j)=>'<span>'+ (i+1)+'·'+(j+1)+'</span>').join('')).join('')+'</div>';
 if(art.type==='ink')return '<div class="ink" style="--ink:'+colors[art.ink]+'" aria-label="Colored word image">'+esc(art.word)+'</div>';
 return ''
}
function choice(l,s){
 const layout=l.options.length>6?'small':'';
 return '<div class="options '+layout+'">'+l.options.map((x,i)=>fmt('pick',i,x,s.pick.includes(i),s.won)).join('')+'</div>'
}
function stage(l,s){
 if(s.stage==='study')return '<div class="study '+(l.kind==='gallery'?'gallery':'receipt')+'">'+l.study.map((x,i)=>'<div class="study-card"><span>'+esc(x)+'</span><small>'+(i+1)+'</small></div>').join('')+'</div><div class="actions">'+control('ready','Hide & answer','primary')+'</div>';
 if(l.kind==='pairs')return '<div class="pairs"><div><small>WORD</small>'+l.left.map((x,i)=>fmt('left',i,x,s.left===i,s.paired.includes(i),s.paired.includes(i)?'matched':'')).join('')+'</div><div><small>OPPOSITE</small>'+l.right.map((x,i)=>fmt('right',i,x,false,s.paired.some(j=>l.answer[j]===i)||s.left===null,s.paired.some(j=>l.answer[j]===i)?'matched':'')).join('')+'</div></div>';
 if(l.kind==='proof'){
  let words='<div class="sentence">'+l.words.map((x,i)=>fmt('spot',i,x,s.stage==='correct'&&i===l.typo,s.stage==='correct')).join('')+'</div>';
  return words+(s.stage==='correct'?choice(l,s):'')
 }
 if(l.kind==='multi')return choice(l,s)+'<div class="actions">'+control('clear','Clear')+control('check','Check group','primary')+'</div>';
 if(l.kind==='sum')return '<div class="builder"><strong>'+s.pick.reduce((n,j)=>n+l.values[j],0)+'¢</strong><span>'+s.pick.length+' of '+l.count+' coins</span></div>'+choice(l,s)+'<div class="actions">'+control('clear','Clear')+control('check','Check change','primary')+'</div>';
 if(['sequence','compose','reverse'].includes(l.kind)){
  const output=s.pick.length?s.pick.map(i=>esc(l.options[i])).join(l.kind==='compose'?'':' · '):'Choose tiles to begin';
  return '<div class="builder '+(l.kind==='compose'?'roman':'')+'"><strong>'+output+'</strong></div>'+choice(l,s)+'<div class="actions">'+control('undo','Undo')+control('clear','Clear')+control('check','Check','primary')+'</div>'
 }
 return illustration(l.art)+choice(l,s)
}
export function mount(id){
 const g=byId[id],root=document.querySelector('main'),key='lja:'+id+':v1';let saved=null;try{saved=localStorage.getItem(key)}catch{}
 let {level,state,done}=restore(id,saved),effects,showRules=false,keyboard=false;
 root.style.setProperty('--accent',g.theme[2]);root.style.setProperty('--top',g.theme[0]);root.style.setProperty('--bottom',g.theme[1]);document.body.style.background=g.theme[1];
 function render(){
  const l=g.levels[level],active=document.activeElement,focusKind=active?.dataset?.kind,focusIdx=active?.dataset?.index;
  root.innerHTML='<header><div class="emblem">'+g.icon+'</div><div class="heading"><small>LITTLE JOY ARCADE · BRAIN TRAINING</small><h1>'+esc(g.name)+'</h1></div></header><div class="progress"><select id="level" aria-label="Choose round">'+g.levels.map((v,i)=>'<option value="'+i+'" '+(i===level?'selected':'')+'>'+(done.includes(i)?'✓ ':'')+esc(v.name)+'</option>').join('')+'</select><div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="'+g.levels.length+'" aria-valuenow="'+done.length+'" aria-label="Completed rounds"><i style="width:'+done.length/g.levels.length*100+'%"></i></div><b>'+done.length+'/'+g.levels.length+'</b></div><section class="prompt"><h2>'+esc(state.stage==='study'?(l.studyPrompt||'Study these digits in order.'):(state.won?'Wonderful work!':l.prompt))+'</h2><p>'+esc(state.stage==='study'?'Hide when you are ready. There is no timer.':l.context)+'</p></section><section id="board" aria-label="Puzzle board" class="'+(state.won?'won':'')+'">'+(state.won?'<div class="celebration"><div>✦</div><strong>Round complete!</strong><p>'+esc(l.explain)+'</p>'+control('next',level===g.levels.length-1?'Next cycle':'Next round','primary')+'</div>':stage(l,state))+'</section><div id="status" role="status" aria-live="polite">'+esc(state.notice||'Tap your answer. No timer.')+'</div><footer>'+control('reset','↻ Retry')+control('rules','How to play')+'</footer><dialog aria-label="How to play"><h2>How to play</h2><p>'+esc(g.rules)+'</p><p>Touch a tile or use Tab and Enter. Progress saves on this device.</p><form method="dialog"><button class="control primary">Back to game</button></form></dialog>';
  if(effects)effects.attach(root.querySelector('header'));else effects=createEffects({host:root.querySelector('header')});
  if(keyboard&&focusKind){let x=root.querySelector('[data-kind="'+focusKind+'"]'+(focusIdx!==undefined?'[data-index="'+focusIdx+'"]':''));if(x?.disabled)x=null;(x||root.querySelector('.primary')||root.querySelector('.tile:not([disabled])'))?.focus({preventScroll:true})}
  try{localStorage.setItem(key,JSON.stringify({level,state:{...state,cue:''},done}))}catch{}
 }
 const loc=e=>{let r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
 root.addEventListener('pointerdown',()=>keyboard=false);
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-kind]');if(!b||b.disabled)return;const k=b.dataset.kind,point=loc(b),l=g.levels[level];
  if(k==='rules'){root.querySelector('dialog').showModal();return}
  if(k==='reset'){state=createState(l);render();return}
  if(k==='next'&&state.won){level=(level+1)%g.levels.length;state=createState(g.levels[level]);render();return}
  const next=apply(l,state,{kind:k,index:Number(b.dataset.index)});if(!next)return;
  state=next;if(state.won&&!done.includes(level))done.push(level);render();if(next.cue)effects.emit(next.cue,point)
 });
 root.addEventListener('change',e=>{if(e.target.id==='level'){level=Number(e.target.value);state=createState(g.levels[level]);render()}});
 root.addEventListener('keydown',e=>{
  if(e.composedPath().some(n=>n.dataset?.ljaEffects==='controls')||e.target.closest('dialog')||e.target.tagName==='SELECT')return;
  keyboard=true;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  let buttons=[...root.querySelectorAll('#board button:not([disabled]),footer button')],i=buttons.indexOf(e.target);if(i<0)return;e.preventDefault();buttons[(i+(['ArrowUp','ArrowLeft'].includes(e.key)?buttons.length-1:1))%buttons.length].focus({preventScroll:true})
 });
 render()
}
