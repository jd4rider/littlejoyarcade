import {ANSWERS,SAVE,LIMIT,dayKey,dailyAnswer,practiceAnswer,state,outcome,restore,score,keyboardStatus,statistics,shareText} from './engine.mjs?v=1';
import {WORDS} from './guess-words.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const dict=new Set([...WORDS,...ANSWERS]);
const $=id=>document.getElementById(id), board=$('board'), keyboard=$('keyboard'), feedback=$('feedback'), modal=$('info'), content=$('modal-content');
const effects=createEffects({host:document.querySelector('header')});
let data={daily:{},history:{},practice:null,mode:'daily'};
try{const v=JSON.parse(localStorage.getItem(SAVE));if(v&&typeof v==='object'){data={daily:v.daily&&typeof v.daily==='object'&&!Array.isArray(v.daily)?v.daily:{},history:v.history&&typeof v.history==='object'&&!Array.isArray(v.history)?v.history:{},practice:v.practice,mode:v.mode==='practice'?'practice':'daily'}}}catch{}
let day=dayKey(),mode=data.mode,round;
const rows=[];
for(let r=0;r<LIMIT;r++){const row=document.createElement('div');row.className='row';row.setAttribute('role','group');row.setAttribute('aria-label','Guess '+(r+1));rows.push(row);for(let c=0;c<5;c++){const cell=document.createElement('div');cell.className='tile';cell.style.setProperty('--i',c);cell.setAttribute('aria-label','Empty');row.append(cell)}board.append(row)}
const keys=new Map();
for(const letters of ['QWERTYUIOP','ASDFGHJKL','!ZXCVBNM<']){const row=document.createElement('div');row.className='keyrow';for(const char of letters){const k=document.createElement('button');const id=char==='!'?'Enter':char==='<'?'Backspace':char;k.type='button';k.className='key'+(id.length>1?' wide':'');k.textContent=id==='Enter'?'ENTER':id==='Backspace'?'⌫':id;k.setAttribute('aria-label',id==='Backspace'?'Delete':id==='Enter'?'Submit guess':id);k.dataset.key=id;k.addEventListener('click',()=>input(id));keys.set(id,k);row.append(k)}keyboard.append(row)}
function persist(){data.mode=mode;if(mode==='daily')data.daily[day]=round;else data.practice=round;try{localStorage.setItem(SAVE,JSON.stringify(data))}catch{}}
function switchMode(next,reset=false){day=dayKey();mode=next;if(mode==='daily'){round=restore(data.daily[day],dailyAnswer(day));if(outcome(round)!=='playing')record()}else{const prev=data.practice?.answer;const answer=!reset&&ANSWERS.includes(prev)?prev:practiceAnswer(prev);round=restore(reset?null:data.practice,answer)}persist();render()}
function record(){if(mode==='daily'&&outcome(round)!=='playing'&&!data.history[day])data.history[day]={result:outcome(round),attempts:round.guesses.length}}
function render(reveal=-1,message=''){const result=outcome(round),statuses=keyboardStatus(round);$('daily').setAttribute('aria-pressed',String(mode==='daily'));$('practice').setAttribute('aria-pressed',String(mode==='practice'));rows.forEach((row,r)=>{const g=round.guesses[r],visible=g??(r===round.guesses.length&&result==='playing'?round.draft:'');const marks=g?score(g,round.answer):[];row.classList.remove('invalid');[...row.children].forEach((cell,c)=>{cell.textContent=visible[c]??'';cell.classList.toggle('filled',!!visible[c]);cell.classList.toggle('reveal',r===reveal);if(marks[c])cell.dataset.score=marks[c];else delete cell.dataset.score;cell.setAttribute('aria-label',visible[c]?(visible[c]+(marks[c]?' '+({exact:'correct position',present:'wrong position',absent:'not in word'}[marks[c]]):'')):'Empty')})});
 for(const [char,k]of keys){if(statuses[char])k.dataset.score=statuses[char];else delete k.dataset.score;k.disabled=result!=='playing';const status=statuses[char];if(char.length===1)k.setAttribute('aria-label',char+(status?' '+({exact:'correct position',present:'wrong position',absent:'not in word'}[status]):''))}
 feedback.textContent=message||(result==='won'?'Beautifully done! 🌿':result==='lost'?'The word was '+round.answer+'.':`${LIMIT-round.guesses.length} guesses left`);
 $('caption').textContent=mode==='daily'?(result==='playing'?'New puzzle each day · UTC':'Next daily puzzle at midnight UTC'):'Unlimited practice · no timer';
 $('next').hidden=mode==='daily'||result==='playing';$('share').hidden=result==='playing';
}
function reject(message){const row=rows[round.guesses.length];row.classList.remove('invalid');void row.offsetWidth;row.classList.add('invalid');feedback.textContent=message;effects.emit('blocked',row)}
function input(key){
 if(modal.open)return;
 if(mode==='daily'&&dayKey()!==day){switchMode('daily');feedback.textContent='A new daily puzzle is ready.';return}
 if(outcome(round)!=='playing')return;
 if(key==='Backspace'){if(round.draft){round.draft=round.draft.slice(0,-1);persist();render();effects.emit('select',rows[round.guesses.length],{particles:false})}return}
 if(key==='Enter'){
  if(round.draft.length!==5)return reject('Enter five letters.');
  if(!dict.has(round.draft))return reject('Not in our word list.');
  if(round.guesses.includes(round.draft))return reject('You already tried that word.');
  round.guesses.push(round.draft);round.draft='';record();persist();const idx=round.guesses.length-1;render(idx);
  const result=outcome(round);effects.emit(result==='won'?'complete':result==='lost'?'blocked':'match',rows[idx]);return
 }
 if(/^[A-Z]$/.test(key)&&round.draft.length<5){round.draft+=key;persist();render();effects.emit('select',rows[round.guesses.length].children[round.draft.length-1],{particles:false})}
}
$('daily').onclick=()=>{if(mode!=='daily'||dayKey()!==day)switchMode('daily')};
$('practice').onclick=()=>{if(mode!=='practice')switchMode('practice')};
$('next').onclick=()=>switchMode('practice',true);
function show(markup){content.innerHTML=markup;modal.showModal()}
$('help').onclick=()=>show('<h2>How to play</h2><p>Guess the hidden five-letter word in six tries. Type a real word and press Enter.</p><p><span class="sample">A ●</span> Correct letter, correct spot.</p><p><span class="sample present">A ◐</span> Correct letter, different spot.</p><p><span class="sample absent">A ·</span> Not in the word, or all its copies are already counted.</p><p>Daily is shared by everyone, changes at midnight UTC, and records your streak. Try unlimited practice without affecting your daily stats.</p>');
$('stats').onclick=()=>{const s=statistics(data.history,dayKey());show('<h2>Daily statistics</h2><div class="stat-grid">'+[[s.played,'Played'],[s.played?Math.round(s.wins/s.played*100)+'%':'0%','Won'],[s.current,'Streak'],[s.best,'Best']].map(([n,t])=>'<div><strong>'+n+'</strong><small>'+t+'</small></div>').join('')+'</div><p>Guess distribution</p>'+s.dist.map((n,i)=>'<div class="bar"><span>'+(i+1)+'</span><i style="width:'+Math.max(8,n/Math.max(1,...s.dist)*80)+'%">'+n+'</i></div>').join('')+'<p>Daily results are stored on this device.</p>')};
$('share').onclick=async()=>{const text=shareText(round,mode,day);try{await navigator.clipboard.writeText(text);feedback.textContent='Result copied! No spoilers.'}catch{show('<h2>Share your result</h2><p>Copy this spoiler-free grid:</p><textarea readonly aria-label="Result to copy"></textarea>');const ta=content.querySelector('textarea');ta.value=text;ta.select()}};
window.addEventListener('keydown',e=>{if(modal.open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;if(e.target instanceof HTMLButtonElement&&(e.key==='Enter'||e.key===' '))return;const key=e.key.length===1?e.key.toUpperCase():e.key;if(key==='Enter'||key==='Backspace'||/^[A-Z]$/.test(key)){e.preventDefault();input(key)}});
window.addEventListener('focus',()=>{if(mode==='daily'&&dayKey()!==day)switchMode('daily')});
switchMode(mode);
