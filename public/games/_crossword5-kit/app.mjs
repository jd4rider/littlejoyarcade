import {byId,slots} from './data.mjs?v=2';
import {coordinates,letter,numbers,fixed,initial,expected,pool,apply,fillSlot,swapCells,solved,hint,progress,loadState} from './engine.mjs?v=2';
import {extraBoards} from './challenges.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const id=document.body.dataset.game,g=byId[id],$=id=>document.getElementById(id);
document.documentElement.style.setProperty('--accent',g.color);
const challengeGame={...g,id:g.id+':challenge',boards:extraBoards(g.mode).map(b=>({...b,challenge:true}))};
let isChallenge=false;
try{isChallenge=localStorage.getItem('lja:'+id+':active')==='challenge'&&challengeGame.boards.length>0}catch{}
const activeGame=()=>isChallenge?challengeGame:g;
let saved=loadState(localStorage,activeGame()),level=saved?.level??0,cells=saved?.cells??initial(g,activeGame().boards[level]),selected=null,activeSlot=null,swapFirst=null,draft='',entry=0,history=[];
const effects=createEffects({host:document.querySelector('header')});
$('title').textContent=g.name;$('help-text').textContent=g.instruction;
$('help').onclick=()=>$('rules').showModal();
const board=()=>activeGame().boards[level], exp=()=>expected(g,board()), mode=g.mode,seq=()=>!board().rows;
function persist(){try{localStorage.setItem('lja:'+activeGame().id+':v1',JSON.stringify({level,cells}));localStorage.setItem('lja:'+id+':active',isChallenge?'challenge':'campaign')}catch{}}
function msg(t){$('message').textContent=t}
function announce(t,kind,target){msg(t);if(kind)effects.emit(kind,target??$('board'))}
function chooseFirst(){const b=board();if(seq()){entry=b.entries.findIndex((e,i)=>cells[i]!==e.answer);if(entry<0)entry=0;draft='';return}selected=Object.keys(exp()).find(k=>!(k in fixed(g,b))&&!cells[k])??Object.keys(exp())[0];activeSlot=slots(b).find(s=>s.cells.includes(selected))?.id??null;swapFirst=null}
function push(next,target,word=false){if(!next)return false;history.push(cells);cells=next;persist();const win=solved(g,board(),cells);render();if(win)announce('Beautifully solved! ✦','complete',target);else if(word)announce('Correct!','match',target);return true}
function keyButton(text,value,cls='',disabled=false){let button=document.createElement('button');button.textContent=text;button.dataset.key=value;button.className=cls;button.disabled=disabled;button.onclick=()=>input(value);return button}
function keyboard(rows){const box=$('keyboard');box.replaceChildren();for(const row of rows){const el=document.createElement('div');el.className='keyrow';for(const v of row){const val=typeof v==='string'?v:v.value;const t=typeof v==='string'?v:v.text;el.append(keyButton(t,val,val.length!==1?'special':'',!!v.disabled))}box.append(el)}}
function alpha(extra=[]){const base=[...'QWERTYUIOP'];return [base,[...'ASDFGHJKL'],[...'ZXCVBNM',...extra,{text:'⌫',value:'Backspace'}]]}
function selectCell(k,target){if(solved(g,board(),cells))return;const b=board();if(mode==='swap'){if(swapFirst===null){swapFirst=k;selected=k;render();announce('Select a second letter.',null)}else{const a=swapFirst;swapFirst=null;selected=k;if(a!==k){push(swapCells(b,cells,a,k),target);effects.emit('select',target,{particles:false})}else render()}return}
 if(mode==='diagram'){selected=k;render();return}
 const list=slots(b).filter(s=>s.cells.includes(k));if(k===selected&&list.length>1&&mode!=='fill'){const i=list.findIndex(s=>s.id===activeSlot);activeSlot=list[(i+1)%list.length].id}else if(!list.some(s=>s.id===activeSlot))activeSlot=list[0]?.id??null;
 selected=k;render();if(mode==='code')announce('All matching numbers will change.',null);}
function afterCell(){const b=board(),e=exp(),f=fixed(g,b),s=slots(b).find(s=>s.id===activeSlot);
 if(mode==='code'){const ns=numbers(b),k=Object.keys(e).find(k=>!cells[k]&&!(k in f)&&ns[k]!==ns[selected]);if(k)selected=k;return}
 if(mode==='drop'||mode==='diagram'||mode==='inventory'||mode==='square'){const ks=Object.keys(e).filter(k=>!(k in f)),i=ks.indexOf(selected),next=ks.slice(i+1).concat(ks.slice(0,i+1)).find(k=>!cells[k]);if(next)selected=next;return}
 const ks=s?.cells??Object.keys(e),i=ks.indexOf(selected),next=ks.slice(i+1).find(k=>!(k in f)&&!cells[k])??Object.keys(e).find(k=>!(k in f)&&!cells[k]);if(next){selected=next;activeSlot=slots(b).find(s=>s.cells.includes(selected))?.id??null}}
function input(v){if(solved(g,board(),cells))return;
 const b=board();
 if(seq()){
  if(v==='Backspace'){draft=draft.slice(0,-1);render();return}
  if(v==='Enter'){const e=b.entries[entry];if(draft!==e.answer){announce('Not quite. Try the clue again.','blocked');return}const n={...cells,[entry]:draft};draft='';const next=b.entries.findIndex((x,i)=>n[i]!==x.answer);if(next>=0)entry=next;push(n,$('board'),true);return}
  if(/^[A-Z]$/.test(v)&&draft.length<b.entries[entry].answer.length){draft+=v;render();effects.emit('select',$('board'),{particles:false})}
  return}
 if(mode==='fill'){
  if(!v.startsWith('word:'))return;const next=fillSlot(g,b,cells,activeSlot,v.slice(5));if(!next){announce('That word does not fit this slot.','blocked');return}const ns=slots(b).find(s=>s.cells.some(k=>!next[k]));if(ns){activeSlot=ns.id;selected=ns.cells[0]}push(next,$('grid'));if(!solved(g,b,next))announce('Word placed.','match',$('grid'));return}
 if(mode==='swap')return;if(!selected)return;
 if(v==='Backspace')v='';if(v==='Block')v='.';
 const next=apply(g,b,cells,selected,v);if(!next){announce('That tile cannot be changed.','blocked');return}
 const target=$('grid')?.querySelector('[data-cell="'+selected+'"]');if(v)afterCell();push(next,target);effects.emit('select',target,{particles:false});
}
function renderGrid(){const b=board(),e=exp(),f=fixed(g,b),sl=slots(b),ns=numbers(b),win=solved(g,b,cells);$('board').replaceChildren();const grid=document.createElement('div');grid.id='grid';grid.className='tiny';grid.style.setProperty('--cols',b.rows[0].length);grid.style.setProperty('--rows',b.rows.length);grid.style.setProperty('--ratio',b.rows[0].length+'/'+b.rows.length);const starts=Object.fromEntries(sl.map((s,i)=>[s.id,i+1]));
 for(let r=0;r<b.rows.length;r++)for(let c=0;c<b.rows[r].length;c++){const k=r+','+c;if(!(k in e)){const wall=document.createElement('span');wall.className='wall';grid.append(wall);continue}
 const cell=document.createElement('button');cell.dataset.cell=k;cell.dataset.selected=String(k===selected);cell.dataset.fixed=String(k in f);cell.dataset.block=String(cells[k]==='.');cell.dataset.diagonal=String(mode==='weave'&&r===c);cell.dataset.hbar=String(!!b.barsH?.includes(k));cell.dataset.vbar=String(!!b.barsV?.includes(k));cell.textContent=cells[k]==='.'?'■':cells[k]??'';cell.disabled=win;
 cell.setAttribute('aria-label','Row '+(r+1)+', column '+(c+1)+(cells[k]?', '+(cells[k]==='.'?'block':cells[k]):', blank'));
 if(mode==='code'){const n=document.createElement('small');n.textContent=ns[k];cell.append(n)}
 else if(mode!=='diagram'&&mode!=='drop'&&mode!=='weave'){const ss=sl.filter(s=>s.cells[0]===k);if(ss.length){const n=document.createElement('small');n.textContent=mode==='arrow'?ss.map(s=>s.direction==='across'?'→':'↓').join(''):starts[ss[0].id];cell.append(n)}}
 cell.onclick=()=>selectCell(k,cell);grid.append(cell)}
 $('board').append(grid);
 $('clues').replaceChildren();
 if(!['drop','code'].includes(mode)){for(const [i,s]of sl.entries()){const btn=document.createElement('button');btn.dataset.slot=s.id;btn.textContent=mode==='fill'?'Slot '+(i+1)+' · '+s.cells.length:mode==='diagram'?(s.direction==='across'?'→':'↓')+(i+1)+' · '+s.cells.length:mode==='arrow'?(s.direction==='across'?'→':'↓')+' R'+(Number(s.cells[0].split(',')[0])+1)+': '+s.clue:(s.direction==='across'?'→':'↓')+(i+1)+' '+s.clue;btn.setAttribute('aria-pressed',String(s.id===activeSlot));btn.onclick=()=>{activeSlot=s.id;if(mode!=='diagram')selected=s.cells[0];render()};$('clues').append(btn)}}
 $('clues').hidden=['drop','code'].includes(mode);
 const s=sl.find(s=>s.id===activeSlot);$('clue').textContent=mode==='drop'?b.theme+' · Column '+(Number(selected?.split(',')[1]||0)+1):mode==='code'?'Number '+(ns[selected]??'')+' · '+(s?.clue??'same number, same letter'):mode==='fill'?'Choose a '+(s?.cells.length??0)+'-letter word for this slot':mode==='weave'?(s?.clue??'')+' · Secret: '+b.rows.map((_,i)=>cells[i+','+i]||'·').join(' '):(s?.clue??g.instruction)+(s?' ('+s.word.length+')':'');
 if(mode==='fill'){const words=[...new Set(sl.map(x=>x.word))].sort(),selectedSlot=sl.find(x=>x.id===activeSlot);keyboard([words.filter(w=>w.length===selectedSlot?.cells.length).map(w=>({text:w,value:'word:'+w}))])}
 else if(mode==='swap'){keyboard([])}
 else if(mode==='vowels'){keyboard([[...'AEIOU',{text:'⌫',value:'Backspace'}]])}
 else if(mode==='rebus'){const multi=[...new Set(Object.values(e).filter(v=>v.length>1))];keyboard(alpha(multi.map(v=>({text:v,value:v}))))}
 else if(mode==='inventory'||mode==='drop'){const col=mode==='drop'?selected?.split(',')[1]??'0':null;const p=pool(g,b,cells,col);const items=Object.keys(p).sort().map(k=>({text:k+' '+p[k],value:k,disabled:p[k]===0}));const rows=[];while(items.length)rows.push(items.splice(0,8));if(!rows.length)rows.push([]);rows.at(-1).push({text:'⌫',value:'Backspace'});keyboard(rows)}
 else keyboard(alpha(mode==='diagram'?[{text:'■',value:'Block'}]:[]));
}
function renderSeq(){const b=board(),win=solved(g,b,cells),e=b.entries[entry];$('board').replaceChildren();$('clues').replaceChildren();$('clues').hidden=false;
 const root=document.createElement('div');root.id='seq';if(mode==='acrostic'){const secret=document.createElement('div');secret.className='secret';secret.textContent=b.entries.map((x,i)=>cells[i]===x.answer?x.answer[0]:'＿').join(' ');root.append(secret)}
 const card=document.createElement('div');card.className='seq-card';const cl=document.createElement('strong');cl.textContent=e.clue;card.append(cl);
 if(e.extra){const ex=document.createElement('small');ex.textContent=mode==='double'?'Also: '+e.extra:mode==='reverse'?'Backward clue: '+e.extra:mode==='spooner'?'New meanings: '+e.extra:e.extra;card.append(ex)}
 const letters=document.createElement('div');letters.className='letters';const value=cells[entry]===e.answer?e.answer:draft;
 for(let i=0;i<e.answer.length;i++){let tile=document.createElement('span');tile.textContent=value[i]??'·';tile.className=cells[entry]===e.answer?'done':'';letters.append(tile)}card.append(letters);
 if(mode==='reverse'){const reflection=document.createElement('div');reflection.className='reflection';reflection.textContent='Reverse: '+([...value].reverse().join('')||'···');card.append(reflection)}
 root.append(card);$('board').append(root);b.entries.forEach((x,i)=>{const btn=document.createElement('button');btn.textContent='Clue '+(i+1)+(cells[i]===x.answer?' ✓':'');btn.setAttribute('aria-pressed',String(entry===i));btn.dataset.entry=i;btn.onclick=()=>{entry=i;draft='';render()};$('clues').append(btn)});
 $('clue').textContent=win?'All clues solved!':mode==='acrostic'?'Hidden theme: '+b.theme:mode==='spooner'?'Swap initial letters; enter both words.':g.instruction;
 keyboard(alpha([{text:'OK',value:'Enter'}]));
}
function render(){const win=solved(g,board(),cells);$('level').textContent=(isChallenge?'Challenge ':'Puzzle ')+(level+1)+' / '+activeGame().boards.length;$('progress').textContent=(seq()?Object.keys(cells).filter(k=>cells[k]===exp()[k]).length:progress(g,board(),cells))+'/'+Object.keys(exp()).length+' correct';if(seq())renderSeq();else renderGrid();$('next').hidden=!win;$('undo').disabled=!history.length;$('hint').disabled=win;if(win){$('message').textContent='Puzzle solved! ✦';$('keyboard').querySelectorAll('button').forEach(b=>b.disabled=true)}}
$('next').onclick=()=>{level=(level+1)%activeGame().boards.length;cells=initial(g,board());history=[];chooseFirst();persist();msg('New puzzle');render()};
$('reset').onclick=()=>{history=[];cells=initial(g,board());chooseFirst();persist();msg('Puzzle reset');render()};
$('undo').onclick=()=>{if(history.length){cells=history.pop();persist();chooseFirst();msg('Undone');render()}};
$('hint').onclick=()=>{if(solved(g,board(),cells))return;const next=hint(g,board(),cells);if(next){draft='';history.push(cells);cells=next;chooseFirst();persist();render();announce(solved(g,board(),cells)?'Puzzle solved!':'One clue revealed.','match')}};
window.addEventListener('keydown',e=>{if(e.target instanceof HTMLButtonElement&&(e.key===' '||e.key==='Enter'))return;if(e.ctrlKey||e.metaKey||e.altKey||($('rules').open||$('puzzle-dialog')?.open)||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open)return;const k=e.key.length===1?e.key.toUpperCase():e.key;if(k==='Enter'||k==='Backspace'||/^[A-Z]$/.test(k)){e.preventDefault();input(k)}});
// The campaign and challenge progress each use their own unchanged-format save.
const picker=document.createElement('button');picker.textContent='Puzzles';picker.id='puzzle-picker';picker.setAttribute('aria-label','Choose campaign or numbered challenge');document.querySelector('header').insertBefore(picker,$('help'));
const puzzleDialog=document.createElement('dialog');puzzleDialog.id='puzzle-dialog';
puzzleDialog.innerHTML='<h2>Choose a puzzle</h2><p>Campaign progress is saved separately from challenge progress.</p><button id="campaign-resume" type="button">Resume campaign</button><button id="challenge-resume" type="button">Resume challenges</button><form id="challenge-form"><label for="challenge-number">Numbered challenge</label><input id="challenge-number" type="number" inputmode="numeric" min="1" step="1" required><button type="submit">Start challenge</button></form><form method="dialog"><button>Close</button></form>';
document.body.append(puzzleDialog);
const challengeNumber=$('challenge-number');challengeNumber.max=challengeGame.boards.length;challengeNumber.placeholder='1–'+challengeGame.boards.length;
$('challenge-resume').textContent='Resume challenges ('+challengeGame.boards.length+')';
function useMode(challenge,index=null){
 persist();isChallenge=challenge;const state=loadState(localStorage,activeGame());level=index===null?(state?.level??0):index;
 cells=state?.level===level?state.cells:initial(g,board());history=[];chooseFirst();persist();render();msg(solved(g,board(),cells)?'Puzzle solved!':isChallenge?'New challenge':'Campaign puzzle');puzzleDialog.close();
}
picker.onclick=()=>{challengeNumber.value=isChallenge?String(level+1):String((loadState(localStorage,challengeGame)?.level??0)+1);puzzleDialog.showModal()};
$('campaign-resume').onclick=()=>useMode(false);
$('challenge-resume').onclick=()=>useMode(true);
$('challenge-form').onsubmit=e=>{e.preventDefault();const n=Number(challengeNumber.value);if(Number.isInteger(n)&&n>=1&&n<=challengeGame.boards.length)useMode(true,n-1)};
chooseFirst();persist();render();msg(solved(g,board(),cells)?'Puzzle solved!':g.tagline);
