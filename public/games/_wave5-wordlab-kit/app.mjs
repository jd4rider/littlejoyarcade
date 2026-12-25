import {GAMES} from './content.mjs';
import {ALPHABET,initial,move,judge,chosen,covered,wordWeight} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const find=document.body.dataset.game;
const game=GAMES.find(g=>g.id===find);
if(!game)throw new Error('Unknown word game '+find);
const {kind,rounds}=game, root=document.querySelector('main'), $=s=>document.querySelector(s);
document.title=game.name+' · Little Joy Arcade';
document.documentElement.style.setProperty('--accent',game.theme[0]);
document.documentElement.style.setProperty('--deep',game.theme[1]);
const key='lja:'+game.id+':v1';
let progress={level:0,solved:[]};
try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&Number.isInteger(raw.level)&&raw.level>=0&&raw.level<rounds.length&&Array.isArray(raw.solved))progress={level:raw.level,solved:raw.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<rounds.length)}}catch{}
let round=rounds[progress.level], state=initial(round,kind),won=false;
const html=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(label,act,i,attrs='',selected=false)=>'<button type="button" class="tile'+(selected?' selected':'')+'" data-act="'+act+'" '+(i!==undefined?'data-i="'+i+'"':'')+' '+attrs+(selected?' aria-pressed="true"':' aria-pressed="false"')+'>'+html(label)+'</button>';
const effects=createEffects({host:$('header')});
$('header .identity').innerHTML='<span class="icon">'+game.icon+'</span><div><h1>'+html(game.name)+'</h1><small>'+html(game.tagline)+'</small></div>';
$('#help').addEventListener('click',()=>$('#rules').showModal());
$('#rules p').textContent=game.rules;
const message=m=>{$('#feedback').textContent=m};
const store=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch{}};
function choices(r,cls=''){
 return '<div class="choices '+cls+'">'+r.options.map((w,i)=>btn(w,'pick',i,'',state.selection.includes(i))).join('')+'</div>';
}
function slots(r){
 return '<div class="slots '+(r.groups.length>=5?'many':'')+'">'+r.groups.map((list,i)=>'<div class="slot"><label>'+(kind==='growth'?'+'+(i+1)+' letter':kind==='acronym'?html(list[0][0].toUpperCase()):'• '+(i+1))+'</label><div class="slot-options">'+list.map((w,j)=>btn(w,'slot',j,'data-g="'+i+'"',state.slots[i]===j)).join('')+'</div></div>').join('')+'</div>';
}
function currentWords(r){return r.groups.map((a,i)=>state.slots[i]<0?'___':a[state.slots[i]])}
function sentence(r){
 const words=currentWords(r);let i=0;
 if(kind==='punctuation')return html(r.prompt.replace(/\[_\]/g,()=>words[i++]));
 if(kind==='homophone'||kind==='alliteration')return html(r.prompt.replace(/___/g,()=>words[i++]??'___'));
 if(kind==='acronym'||kind==='lipogram')return html(words.join(' '));
 return '';
}
function deck(){
 const r=round,pick=chosen(r,state);
 let out='<div class="prompt">'+html(r.prompt)+'</div>';
 if(r.groups){
  if(kind==='growth')out+='<div class="wordline growth">'+[r.base,...currentWords(r)].map(w=>'<span>'+html(w)+'</span>').join('<b>↗</b>')+'</div>';
  else if(kind==='lipogram')out+='<div class="wordline"><b class="ban">No '+html(r.ban)+'</b><span>'+sentence(r)+'</span></div>';
  else out+='<div class="wordline live-sentence">'+sentence(r)+'</div>';
  out+=slots(r);
 }else if(kind==='analogy'){
  out+='<div class="analogy"><span>'+html(r.pairs[0])+'</span><b>→</b><span>'+html(r.pairs[1])+'</span><span>'+html(r.pairs[2])+'</span><b>→</b><span class="blank">'+html(pick[0]||'?')+'</span></div>'+choices(r);
 }else if(kind==='rebus'){
  out+='<div class="rebus '+r.arrange+'">'+r.visual.map((w,i)=>'<span class="piece p'+i+'">'+html(w)+'</span>').join('')+'</div>'+choices(r);
 }else if(kind==='chain'||kind==='intensity'){
  out+='<div class="wordline sequence">'+(pick.length?pick.map((w,i)=>'<span>'+html(w)+'</span>').join('<b>→</b>'):'<span class="faint">Tap cards to build the order</span>')+'</div>'+choices(r,'cards');
 }else if(kind==='spell'){
  out+='<div class="spell-line">'+html(state.word||'Type the plural…')+'</div><div class="alphabet">'+[...ALPHABET].map(w=>btn(w,'letter',undefined,'data-key="'+w+'"')).join('')+btn('⌫','back')+'</div>';
 }else if(kind==='pangram'){
  const seen=covered(pick);
  out+='<div class="meter">Letters: '+seen.size+'/26 · Tokens: '+pick.length+'/'+r.budget+'</div><div class="alphabet coverage">'+[...ALPHABET].map(c=>'<span class="'+(seen.has(c)?'covered':'')+'">'+c+'</span>').join('')+'</div>'+choices(r,'cards');
 }else if(kind==='weights'){
  const total=pick.reduce((a,w)=>a+wordWeight(w),0);
  out+='<div class="meter">⚖ '+total+' / '+r.target+' · '+pick.length+' / '+r.count+' words</div><div class="weightbar"><i style="width:'+Math.min(total/r.target*100,100)+'%"></i></div><div class="choices">'+r.options.map((w,i)=>btn(w+' · '+wordWeight(w),'pick',i,'',state.selection.includes(i))).join('')+'</div>';
 }else if(kind==='blend'){
  out+='<div class="blend-controls"><div><small>Keep the first part</small><div class="segment">'+[...r.first].map((w,i)=>btn(w,'prefix',i+1,'',i<state.prefix)).join('')+'</div></div><div><small>Keep the second ending</small><div class="segment">'+[...r.second].map((w,i)=>btn(w,'suffix',i,'',i>=state.suffix)).join('')+'</div></div></div>';
  out+='<div class="wordline blend-result"><span>'+html(r.first.slice(0,state.prefix))+'</span><b>+</b><span>'+html(r.second.slice(state.suffix))+'</span></div>';
 }else if(kind==='mirror'){
  out+='<div class="mirror"><span>'+html(r.left)+'</span><strong>'+html(pick[0]||'◇')+'</strong><span>'+html(r.right)+'</span></div>'+choices(r);
 }else if(r.lines){
  out+='<div class="lines">'+r.lines.map(line=>'<p>'+html(pick[0]?line.replace('___',pick[0]):line)+'</p>').join('')+'</div>'+choices(r);
 }else out+=choices(r);
 $('#board').innerHTML=out;
 $('#level').textContent=(progress.level+1)+'/'+rounds.length;
 $('#count').textContent=progress.solved.length+' ★';
 $('#check').disabled=won;
 $('#next').hidden=!won;
 $('#clear').disabled=won;
}
function reset(level){
 progress.level=level;round=rounds[level];state=initial(round,kind);won=false;store();message(game.rules);deck();
}
function apply(action,el){
 if(won)return;
 const s=move(round,kind,state,action);
 if(s===state){effects.emit('blocked',el);message('Selection limit reached. Remove another card first.');return}
 const focused=document.activeElement===el, info=el?.dataset;
 const match=info?.act?{act:info.act,i:info.i,g:info.g,key:info.key}:null;
 const box=el?.getBoundingClientRect();
 state=s;
 message('');deck();
 if(focused&&match){const next=[...$('#board').querySelectorAll('[data-act]')].find(q=>q.dataset.act===match.act&&q.dataset.i===match.i&&q.dataset.g===match.g&&q.dataset.key===match.key);next?.focus({preventScroll:true})}
 effects.emit('select',box?{x:box.x+box.width/2,y:box.y+box.height/2}:el,{particles:false});
}
$('#board').addEventListener('click',ev=>{
 let e=ev.target.closest('[data-act]');
 if(!e)return;
 let a={type:e.dataset.act,i:Number(e.dataset.i),g:Number(e.dataset.g),key:e.dataset.key,value:Number(e.dataset.i)};
 apply(a,e);
});
$('#check').addEventListener('click',()=>{
 if(won)return;
 const result=judge(round,kind,state);
 if(result.ok){
  won=true;if(!progress.solved.includes(progress.level))progress.solved.push(progress.level);store();
  message(progress.solved.length===rounds.length?'Brilliant! Every puzzle solved.':'Lovely! Puzzle solved.');deck();effects.emit('complete',$('#board'));
 }else{message(result.why);effects.emit('blocked',$('#check'))}
});
$('#clear').addEventListener('click',()=>{state=initial(round,kind);message(game.rules);deck()});
$('#next').addEventListener('click',()=>reset((progress.level+1)%rounds.length));
$('#prev-level').addEventListener('click',()=>reset((progress.level-1+rounds.length)%rounds.length));
$('#next-level').addEventListener('click',()=>reset((progress.level+1)%rounds.length));
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('dialog')?.open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||won)return;
 if(kind==='spell'&&/^[a-z]$/i.test(e.key)){e.preventDefault();apply({type:'letter',key:e.key.toUpperCase()},$('#board'))}
 else if(kind==='spell'&&e.key==='Backspace'){e.preventDefault();apply({type:'back'},$('#board'))}
 else if(e.key==='Enter'&&(e.target===document.body||e.target===document.documentElement)){e.preventDefault();$('#check').click()}
 else if(!round.groups&&round.options&&/^[1-9]$/.test(e.key)){const i=Number(e.key)-1;if(i<round.options.length){e.preventDefault();apply({type:'pick',i},$('#board'))}}
});
message(game.rules);deck();
