import {byId} from './data.mjs?v=1.2.0';
import {answerActions,apply,createState,replay,restore,stencilPath,stringFor,traceModes,isFern,BONUS_POINTS} from './model.mjs?v=1.3.0';
import {practiceBoard,MAX_SEED,normalizeSeed} from './practice.mjs?v=1.3.0';
import {createEffects} from '../_effects/effects.mjs?v=1';
const g=byId[document.body.dataset.game],mode=g.mode,key='lja:'+g.id+':v1',fern=isFern(g);
document.documentElement.style.setProperty('--accent',g.colors[0]);document.documentElement.style.setProperty('--bg',g.colors[1]);
document.body.innerHTML='<main><header><span class="mark"></span><h1></h1><button id="help" aria-label="How to play">?</button></header><div class="nav"><label><span id="board-label">Board</span><select id="level" aria-label="Puzzle board"></select><input id="replay-seed" type="number" min="1" max="1000000" step="1" aria-label="Replay board number" inputmode="numeric" hidden></label><button id="replay-toggle" aria-pressed="false">Replay</button><span id="bonus-score" class="done-count" hidden></span><span class="done-count" id="done"></span></div><div class="summary" id="summary"></div><div id="clue"></div><div class="stage"><div id="board" aria-label="Game board"></div><div class="path-line" id="path" aria-live="polite"></div></div><div class="toolbar"><button id="undo">Undo</button><button id="clear">Clear</button><button id="hint">Hint</button><button id="rotate" hidden>Rotate</button><button id="check" class="primary" hidden>Check</button><button id="next" class="primary" hidden>Next</button><button id="restart">Restart</button></div><div id="status" role="status" aria-live="polite"></div></main><dialog id="dialog"><h2>How to play</h2><p id="rules"></p><p>Touch or tap the tiles, or focus and press Enter. Your board saves automatically on this device. Undo any move and use the gear to switch off sound or particles. Replay opens a separate set of seeded boards: enter a board number (1–1,000,000), solve it, or move to the next. Original boards and their saves remain separate.</p><form method="dialog"><button>Close</button></form></dialog>';
const $=s=>document.querySelector(s), board=$('#board'),status=$('#status'),clue=$('#clue'),path=$('#path'),sel=$('#level');
$('header .mark').textContent=g.emoji;$('h1').textContent=g.name;$('#summary').textContent=g.tagline;$('#rules').textContent=g.rules+(fern?' Extra dictionary words of 3+ letters earn +10 points each, once per board. Keep finding them even after finishing the target list.':'');
if(fern)$('#summary').textContent='Find all target words · +10 points per extra word';
if(fern){
 const groups=new Map();g.levels.forEach((l,i)=>{const key=l.difficulty||'Original boards';if(!groups.has(key)){const group=document.createElement('optgroup');group.label=key+(l.difficulty?' · '+l.w+'×'+l.h:'');groups.set(key,group);sel.append(group)}groups.get(key).append(new Option((i+1)+'. '+l.name,String(i)))});
}else g.levels.forEach((l,i)=>sel.append(new Option((i+1)+'. '+l.name,String(i))));
const fx=createEffects({host:$('header')});
let raw;try{raw=localStorage.getItem(key)}catch{}let session=restore(g,raw),idx=session.level,l=g.levels[idx],s=session.state,actions=session.actions,done=session.done,hintCells=[],hintAction=null,transient='';
let activePointer=null;
let rounds=session.rounds,bonusScores=fern?g.levels.map((level,i)=>replay(g,level,rounds[i]).bonusFound.length*BONUS_POINTS):[];
const replayKey=key+':replay:v1',seedInput=$('#replay-seed'),toggle=$('#replay-toggle');
const loadJSON=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const storeJSON=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const replayMeta=loadJSON(replayKey,{seed:1,active:false,completed:{},bonuses:{},total:0});
if(!replayMeta.completed||typeof replayMeta.completed!=='object')replayMeta.completed={};
if(!replayMeta.bonuses||typeof replayMeta.bonuses!=='object')replayMeta.bonuses={};
let practice=false,seed=normalizeSeed(replayMeta.seed);
function save(){
 if(practice){
   if(s.won)replayMeta.completed[seed]=true;
   if(fern)replayMeta.bonuses[seed]=s.bonusFound.length*BONUS_POINTS;
   replayMeta.seed=seed;replayMeta.active=true;
   storeJSON(replayKey+':'+seed,{actions});
   storeJSON(replayKey,replayMeta);
   return;
 }
 if(fern){rounds[idx]=actions;bonusScores[idx]=s.bonusFound.length*BONUS_POINTS}
 storeJSON(key,{level:idx,actions,done,...(fern?{rounds}:{})})
}
function commit(a,target=null){const next=apply(g,l,s,a);if(!next)return false;actions.push(a);s=next;hintCells=[];hintAction=null;transient='';if(!practice&&s.won&&!done.includes(idx))done.push(idx);save();render();if(s.effect!=='select'||a.kind==='cell'&&s.path.length===1)fx.emit(s.effect,target||board,{particles:s.effect!=='select'});return true}
function init(i,reset=false){idx=i;l=g.levels[i];actions=fern&&!reset?rounds[i].slice():[];s=actions.length?replay(g,l,actions):createState(l);hintCells=[];hintAction=null;transient='';save();render()}
function practiceInit(n,reset=false){
 seed=normalizeSeed(n);l=practiceBoard(g,seed);
 const saved=loadJSON(replayKey+':'+seed,{actions:[]});
 actions=!reset&&Array.isArray(saved.actions)?saved.actions.slice(0,4000).filter(a=>a&&typeof a.kind==='string'):[];
 s=actions.length?replay(g,l,actions):createState(l);
 hintCells=[];hintAction=null;transient='';save();render()
}
function switchPractice(){
 if(!practice){save();practice=true;practiceInit(seed)}
 else {
   save();practice=false;replayMeta.active=false;storeJSON(replayKey,replayMeta);
   let old;try{old=localStorage.getItem(key)}catch{}
   let q=restore(g,old);idx=q.level;l=g.levels[idx];s=q.state;actions=q.actions;done=q.done;rounds=q.rounds;
   hintCells=[];hintAction=null;transient='';render()
 }
}
toggle.onclick=switchPractice;
seedInput.onchange=()=>{if(practice)practiceInit(seedInput.value)};
seedInput.onkeydown=e=>{if(e.key==='Enter'&&practice){practiceInit(seedInput.value);seedInput.blur()}};
function btn(label,kind,i){const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=kind;b.dataset.index=i===undefined?'':String(i);if(kind==='cell')b.dataset.i=String(i);return b}
function chip(text,cls=''){const span=document.createElement('span');span.className='chip '+cls;span.textContent=text;return span}
function simpleText(str){const node=document.createElement('strong');node.className='target';node.textContent=str;clue.append(node)}
function currentText(){
 if(fern&&s.message)return s.message;
 if(s.won)return 'Board complete!';
 if(s.message)return s.message;
 if(traceModes.has(mode))return mode==='boggle'?s.found.length+'/'+l.goal+' discovered':s.found.length+'/'+l.targets.length+' words found';
 if(['slide','columns','swap','turn','rails'].includes(mode))return s.moves+' moves · restore the word arrangement';
 return mode==='stack'||mode==='chunks'?s.output.length+' / '+l.words.join('').length+' letters placed':'Work at your own pace.';
}
function buildGrid(){
 const coord=mode==='compass',count=mode==='beacon',offset=coord?1:0,top=coord||count?1:0;
 const wrap=document.createElement('div');wrap.id='grid';wrap.dataset.cols=l.w+offset;wrap.dataset.rows=l.h+top;wrap.style.gridTemplateColumns='repeat('+(l.w+offset)+', var(--cell))';wrap.style.gridTemplateRows='repeat('+(l.h+top)+', var(--cell))';
 const ord=mode==='stencil'?stencilPath(l,s.anchor,s.turn):s.path;
 const axis=(text,klass='')=>{const a=document.createElement('span');a.className='axis '+klass;a.textContent=text;wrap.append(a)};
 if(coord){axis('');for(let x=0;x<l.w;x++)axis(String(x+1))}
 if(count)for(let x=0;x<l.w;x++){let n=s.marks.filter(j=>j%l.w===x).length;axis(n+'/'+l.counts[x],n===l.counts[x]?'good':n>l.counts[x]?'bad':'')}
 for(let y=0;y<l.h;y++){
  if(coord)axis(String.fromCharCode(65+y));
  for(let x=0;x<l.w;x++){
   const i=y*l.w+x,c=s.cells[i],b=btn(c==='#'?'':c||'','cell',i);
   b.className='cell';b.setAttribute('aria-label',(c==='#'?'Wall':c||'Empty')+', row '+(y+1)+', column '+(x+1));
   if(c==='#'){b.classList.add('wall');b.disabled=true}
   if(c==='')b.classList.add('empty');
   if(mode==='rails'&&c==='·')b.classList.add('fixed');
   if(mode==='mirror'&&x===l.w/2-1)b.classList.add('mirror-edge');
   if(mode==='maze'&&i===l.start)b.classList.add('start');
   if(mode==='maze'&&i===l.end)b.classList.add('end');
   if(s.locked.some(p=>p.includes(i)))b.classList.add('found');
   if(s.half!==null&&mode==='mirror'&&l.targets[s.half].path.includes(i))b.classList.add('pending');
   if(ord.includes(i)){b.classList.add(mode==='stencil'?'stencil':'path');b.dataset.ordinal=String(ord.indexOf(i)+1)}
   if(s.marks.includes(i))b.classList.add('marked',mode==='sieve'?'sieve':'selected');
   if(s.selected!==null&&(mode==='rails'?s.selected===y:s.selected===i))b.classList.add('selected');
   if(['slide','columns','turn','swap'].includes(mode)&&s.cells[i]===l.goal[i])b.classList.add('correct');
   if(hintCells.includes(i))b.classList.add('hint');
   if(mode==='turn'&&(x===l.w-1||y===l.h-1))b.classList.add('corner');
   wrap.append(b)
  }
 }
 board.replaceChildren(wrap);
}
function buildRacks(){
 const root=document.createElement('div');root.className='stage';root.style.width='100%';root.style.height='100%';
 const t=document.createElement('div');t.className='target-grid';let off=0;
 for(const word of l.words){const row=document.createElement('div');row.className='word-row';for(let i=0;i<word.length;i++){const slot=document.createElement('span');slot.className='slot'+(off<s.output.length?' done':'');slot.textContent=off<s.output.length?s.output[off]:word[i].toLowerCase();off++;row.append(slot)}t.append(row)}
 root.append(t);
 if(mode==='chunks'){const rack=document.createElement('div');rack.className='rack';l.chunks.forEach((c,i)=>{const b=btn(c,'token',i);b.className='token'+(s.tokens.includes(i)?' used':'')+(hintAction?.kind==='token'&&hintAction.i===i?' hint':'');b.disabled=s.tokens.includes(i);rack.append(b)});root.append(rack)}
 else {const rack=document.createElement('div');rack.className='stackrack';s.piles.forEach((pile,i)=>{const col=document.createElement('div');col.className='pile';const b=btn(pile[0]||'—','stack',i);b.className='stack'+(hintAction?.kind==='stack'&&hintAction.i===i?' hint':'');b.disabled=!pile.length;b.setAttribute('aria-label','Stack '+(i+1)+': '+(pile[0]||'empty'));col.append(b);for(const c of pile.slice(1)){const a=document.createElement('span');a.className='next';a.textContent=c;col.append(a)}if(!pile.length){const a=document.createElement('span');a.className='empty-pile';a.textContent='Empty';col.append(a)}rack.append(col)});root.append(rack)}
 board.replaceChildren(root)
}
function fit(){const grid=$('#grid');if(!grid)return;const w=+grid.dataset.cols,h=+grid.dataset.rows,sz=Math.max(8,Math.floor(Math.min(50,(board.clientWidth-(w-1)*2-3)/w,(board.clientHeight-(h-1)*2-3)/h)));board.style.setProperty('--cell',sz+'px')}
new ResizeObserver(fit).observe(board);
function render(){
 sel.hidden=practice;seedInput.hidden=!practice;toggle.textContent=practice?'Original':'Replay';toggle.setAttribute('aria-pressed',String(practice));$('#board-label').textContent=practice?'Replay':'Board';sel.value=String(idx);if(practice)seedInput.value=String(seed);
 $('#summary').textContent=practice?l.name+(fern?' · +10 per extra word':''):fern?'Find all target words · +10 points per extra word':g.tagline;
 $('#done').textContent=practice?Object.keys(replayMeta.completed).length+' cleared':done.length+'/'+g.levels.length+' boards';
 const bonus=$('#bonus-score');bonus.hidden=!fern;if(fern){const total=practice?Object.values(replayMeta.bonuses).reduce((a,b)=>a+(Number(b)||0),0):bonusScores.reduce((a,b)=>a+b,0);bonus.textContent='✦ '+total+' pts';bonus.setAttribute('aria-label','Total bonus points: '+total);bonus.title='This board: '+(practice?s.bonusFound.length*BONUS_POINTS:bonusScores[idx])+' bonus points'}clue.replaceChildren();path.textContent='';
 if(traceModes.has(mode)){
   if(mode==='boggle'){simpleText('Find '+l.goal+' unique words · '+s.found.length+' found');for(let j of s.found)clue.append(chip(l.targets[j].word,'found'))}
   else for(let i=0;i<l.targets.length;i++){const t=l.targets[i];clue.append(chip(mode==='compass'&&s.found.includes(i)?t.word:t.label,s.found.includes(i)?'found':s.half===i?'pending':''))}
   path.textContent=s.path.length?stringFor(l,s.path):mode==='mirror'&&s.half!==null?'Find the reflected copy →':'Select letters';
 }
 if(['slide','columns','swap','turn'].includes(mode)){simpleText(l.words.map((w,i)=>mode==='slide'&&i===l.h-1?w.slice(0,-1)+'_ ('+w.at(-1)+')':w).join(' · '))}
 if(mode==='rails'){simpleText('Acrostic: '+l.clue);path.textContent=Array.from({length:l.h},(_,i)=>s.cells[i*l.w]).join(' · ')}
 if(mode==='beacon'){simpleText(l.clue);path.textContent=s.marks.slice().sort((a,b)=>a-b).map(i=>l.cells[i]).join('')||'Pick one letter per row'}
 if(mode==='sieve'){simpleText('Keep: '+l.phrase);path.textContent=l.cells.filter((c,i)=>c!=='#'&&!s.marks.includes(i)).join('')}
 if(mode==='stencil'){simpleText(l.clue+' · ');const stencil=document.createElement('span');stencil.className='inline-stencil';let offsets=l.offsets.map(x=>x.slice());for(let i=0;i<s.turn;i++)offsets=offsets.map(([x,y])=>[2-y,x]);for(let i=0;i<9;i++){let a=document.createElement('i'),n=offsets.findIndex(([x,y])=>y*3+x===i);if(n>=0){a.className='hole';a.textContent=n+1}stencil.append(a)}clue.append(stencil);path.textContent=stringFor(l,stencilPath(l,s.anchor,s.turn))||'Tap the top-left corner'}
 if(mode==='stack'||mode==='chunks'){simpleText(l.words.join(' · '));buildRacks();path.textContent=mode==='stack'?'Choose the next front letter':'Fit one whole crate'}
 else buildGrid();
 $('#check').hidden=!traceModes.has(mode)&&!['beacon','sieve','stencil'].includes(mode)||s.won&&!fern;
 $('#rotate').hidden=mode!=='stencil'||s.won;
 $('#clear').hidden=!traceModes.has(mode)&&!['beacon','sieve','stencil','swap','rails','chunks'].includes(mode)||s.won&&!fern;
 $('#next').hidden=!s.won||(practice?seed===MAX_SEED:idx===g.levels.length-1);
 $('#undo').disabled=!actions.length;
 $('#hint').disabled=s.won;
 status.textContent=transient||currentText();status.className=s.won?'win':s.effect==='blocked'?'error':'';
 fit()
}
board.addEventListener('click',e=>{
 const target=e.target.closest('button[data-kind]');if(!target||target.disabled)return;
 const kind=target.dataset.kind,i=+target.dataset.index;
 if(traceModes.has(mode)&&e.detail!==0)return;
 if(commit({kind,i},target)&&e.detail===0)board.querySelector('[data-kind="'+kind+'"][data-index="'+i+'"]')?.focus({preventScroll:true})
});
function pointCell(x,y){let a=document.elementFromPoint(x,y)?.closest('button[data-i]');return a&&board.contains(a)&&!a.disabled?Number(a.dataset.i):null}
board.addEventListener('pointerdown',e=>{
 if(!traceModes.has(mode)||s.won&&!fern||!e.isPrimary)return;
 const i=pointCell(e.clientX,e.clientY);if(i===null)return;
 e.preventDefault();activePointer={id:e.pointerId,x:e.clientX,y:e.clientY,last:i,moved:false};board.setPointerCapture(e.pointerId);
 commit({kind:'cell',i});
});
board.addEventListener('pointermove',e=>{
 if(activePointer?.id!==e.pointerId)return;e.preventDefault();
 if(Math.hypot(e.clientX-activePointer.x,e.clientY-activePointer.y)>5)activePointer.moved=true;
 const i=pointCell(e.clientX,e.clientY);if(i!==null&&i!==activePointer.last){activePointer.last=i;commit({kind:'cell',i})}
});
board.addEventListener('pointerup',e=>{
 if(activePointer?.id!==e.pointerId)return;e.preventDefault();const dragged=activePointer.moved;activePointer=null;
 if(dragged&&s.path.length>1)commit({kind:'check'})
});
board.addEventListener('pointercancel',e=>{if(activePointer?.id===e.pointerId){activePointer=null;commit({kind:'clear'})}});
$('#level').onchange=()=>init(+sel.value);
$('#undo').onclick=()=>{if(!actions.length)return;actions.pop();s=replay(g,l,actions);hintCells=[];hintAction=null;transient='Last move undone.';save();render()};
$('#restart').onclick=()=>practice?practiceInit(seed,true):init(idx,true);$('#next').onclick=()=>practice?practiceInit(Math.min(seed+1,MAX_SEED)):init(Math.min(idx+1,g.levels.length-1));
$('#clear').onclick=()=>commit({kind:'clear'});$('#check').onclick=()=>commit({kind:'check'});$('#rotate').onclick=()=>commit({kind:'rotate'});
$('#help').onclick=()=>$('#dialog').showModal();
$('#hint').onclick=()=>{
 hintCells=[];hintAction=null;transient='';
 if(traceModes.has(mode)){
    const t=l.targets[s.half!==null?s.half:l.targets.findIndex((v,i)=>!s.found.includes(i))];
    if(t){const p=s.half!==null?t.pair:t.path,k=s.path.every((j,i)=>p[i]===j)?Math.min(s.path.length,p.length-1):0;hintCells=[p[k]];transient=mode==='boggle'?'Try '+t.word+'.':'Hint: highlighted next letter.'}
 }else if(mode==='beacon'||mode==='sieve'){
    const a=l.solution.find(a=>a.kind==='cell'&&!s.marks.includes(a.i));if(a){hintCells=[a.i];transient='Hint: select the glowing tile.'}
 }else if(mode==='stencil'){transient='Hint: the word starts with '+l.goal[0]+'.';}
 else {
    const canon=answerActions(g,l),pick=x=>JSON.stringify([x.cells,x.selected,x.tokens,x.piles,x.output]);let temp=createState(l),a=null;
    for(const q of canon){if(pick(temp)===pick(s)){a=q;break}temp=apply(g,l,temp,q);if(!temp)break}
    if(a){hintAction=a;hintCells=a.kind==='cell'?[a.i]:a.kind==='row'?[...Array(l.w).keys()].map(x=>a.i*l.w+x):[];transient='Hint: try the highlighted move.'}
    else{transient='Try Undo or Restart to return to the hint route.'}
 }
 render()
};
if(replayMeta.active){practice=true;practiceInit(seed)}else render();
