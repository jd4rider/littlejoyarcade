import {FLOWERS,copy,last,runLength,legal,move,solve,readProgress,saveProgress} from './engine.js'
import {LEVELS} from './levels.js'
import {flower,pot,bouquet} from './art.js'
const $=id=>document.getElementById(id),root=$('board'),storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
let progress=readProgress(storage,LEVELS.length),index=0,level,board,collected,history,selection=null,hint=null,moves=0,colors=[],won=false
const say=t=>{$('instruction').textContent=t;$('announce').textContent=t}
function selectLevels(){
 $('level').replaceChildren()
 LEVELS.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Level '+(i+1)+(progress.best[i+1]?' ✓':'');o.disabled=i+1>progress.unlocked;$('level').append(o)})
 $('level').value=String(index)
}
function start(i){
 index=Math.max(0,Math.min(progress.unlocked-1,i));level=LEVELS[index];board=copy(level.board);colors=[...new Set(board.flat())].sort((a,b)=>a-b);collected=[];history=[];selection=null;hint=null;moves=0;won=false
 $('celebration').hidden=true;progress.selected=index+1;saveProgress(storage,progress);selectLevels();$('garden').textContent=level.name
 root.style.setProperty('--cols',String(Math.ceil(board.length/(board.length>6?2:1))));root.style.setProperty('--rows',board.length>6?2:1)
 say('Tap a strand, then a matching or empty one.');render()
}
function sizeFlowers(){const b=root.querySelector('.strand');if(!b)return;const rect=b.getBoundingClientRect();const n=Math.max(1,level.cap);root.style.setProperty('--flower',Math.max(17,Math.min(48,rect.width-3,(rect.height-12)/n))+'px')}
function render(fresh=[],focus=null){
 $('collected').textContent=collected.length+'/'+colors.length+' pots';$('moves').textContent=moves+(moves===1?' move':' moves');$('undo').disabled=!history.length
 $('pots').replaceChildren()
 colors.forEach(c=>{const div=document.createElement('div');div.className='pot'+(collected.includes(c)?'':' empty')+(fresh.includes(c)?' fresh':'');div.setAttribute('aria-label',FLOWERS[c].name+(collected.includes(c)?' pot collected':' pot not collected'));div.innerHTML=pot(c,collected.includes(c));$('pots').append(div)})
 root.replaceChildren();board.forEach((a,i)=>{
  const b=document.createElement('button');b.type='button';b.className='strand';b.dataset.index=i;b.setAttribute('aria-pressed',String(selection===i));b.setAttribute('aria-label','Strand '+(i+1)+': '+(a.length?a.map(x=>FLOWERS[x].name).join(', ')+(a.length>0?', free end '+FLOWERS[last(a)].name:''):'empty'))
  if(selection===i)b.classList.add('selected');else if(selection!==null&&legal(board,selection,i,level.cap))b.classList.add('target')
  if(hint?.includes(i))b.classList.add('suggest')
  const hook=document.createElement('span');hook.className='hook';b.append(hook)
  a.forEach((c,k)=>{const f=document.createElement('span');f.className='flower'+(k===a.length-1?' free':'')+(selection===i&&k>=a.length-runLength(a)?' pick':'');f.innerHTML=flower(c);b.append(f)})
  if(!a.length){const em=document.createElement('span');em.className='empty-mark';em.textContent='+';b.append(em)}
  const num=document.createElement('span');num.className='num';num.textContent=i+1;b.append(num)
  b.onclick=()=>tap(i);b.onkeydown=e=>{let j=null;const cols=Number(getComputedStyle(root).getPropertyValue('--cols'));if(e.key==='ArrowLeft')j=i-1;if(e.key==='ArrowRight')j=i+1;if(e.key==='ArrowUp')j=i-cols;if(e.key==='ArrowDown')j=i+cols;if(j!==null){e.preventDefault();root.querySelector('[data-index="'+Math.max(0,Math.min(board.length-1,j))+'"]')?.focus()}};root.append(b)
 });sizeFlowers();if(focus!==null)root.querySelector('[data-index="'+focus+'"]')?.focus({preventScroll:true})
}
function tap(i){
 if(won)return
 if(selection===null){if(!board[i].length){say('Choose a strand with flowers first.');return}selection=i;hint=null;say('Move the free-end '+FLOWERS[last(board[i])].name+' flowers to a highlighted strand.');render([],i);return}
 if(selection===i){selection=null;say('Choose a strand to move.');render([],i);return}
 const result=move(board,selection,i,level.cap)
 if(!result){
  if(board[i].length){selection=i;hint=null;say('Selected '+FLOWERS[last(board[i])].name+'. Match the free end and leave enough room.');render([],i)}
  else{say('That whole flower group needs more room.');root.querySelector('[data-index="'+i+'"]')?.classList.add('invalid')}
  return
 }
 history.push({board:copy(board),collected:collected.slice(),moves});board=result.board;collected.push(...result.collected);moves++;selection=null;hint=null
 if(result.collected.length)say('Lovely! '+result.collected.map(c=>FLOWERS[c].name).join(' & ')+' bouquet collected.')
 else say('Nice move. Keep matching those free ends.')
 render(result.collected,i)
 if(board.every(a=>!a.length))complete()
}
function complete(){
 won=true
 const old=Number(progress.best[index+1])||Infinity;progress.best[index+1]=Math.min(old,moves);progress.unlocked=Math.max(progress.unlocked,Math.min(LEVELS.length,index+2));saveProgress(storage,progress);selectLevels()
 $('bouquet').innerHTML=bouquet(colors);$('result').textContent=colors.length+' pots collected · '+moves+' moves · best '+progress.best[index+1];$('continue').textContent=index===LEVELS.length-1?'Back to level 1':'Next garden';$('celebration').hidden=false;$('continue').focus({preventScroll:true});say('Garden complete! '+colors.length+' bouquets collected.')
}
$('undo').onclick=()=>{if(!history.length)return;const prev=history.pop();board=prev.board;collected=prev.collected;moves=prev.moves;selection=null;hint=null;won=false;$('celebration').hidden=true;say('Move undone.');render()}
$('hint').onclick=()=>{if(won)return;const s=solve(board,level.cap);selection=null;if(!s||!s.length){hint=null;say('No solution from here. Undo a move or retry.')}else{hint=s[0];say('Hint: move strand '+(hint[0]+1)+' to '+(hint[1]+1)+'.')}render()}
$('retry').onclick=()=>start(index);$('again').onclick=()=>start(index);$('continue').onclick=()=>start((index+1)%LEVELS.length);$('level').onchange=e=>start(Number(e.target.value))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selection!==null){selection=null;hint=null;render();say('Selection cleared.')}})
if(typeof ResizeObserver!=='undefined')new ResizeObserver(sizeFlowers).observe(root);else window.addEventListener('resize',sizeFlowers)
start(progress.selected-1)
