import {CAT,CROSS,analyze,solve} from './engine.mjs'
import {campaign,daily} from './levels.mjs'
const $=id=>document.getElementById(id)
const ui=Object.fromEntries('rules pick count daily grid status cat cross undo hint reset explain close'.split(' ').map(id=>[id,$(id)]))
const key='lja:catnap-logic:v1'
const catSvg='<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffecd1" stroke="#4c3350" stroke-width="1.8" stroke-linejoin="round" d="M5 16V6l7 6h8l7-6v10c0 7-4.4 10-11 10S5 23 5 16Z"/><path fill="#e8a39b" d="M7 14V9l4 4zm18 0V9l-4 4z"/><path fill="none" stroke="#503753" stroke-width="1.25" stroke-linecap="round" d="M10 18q1.3 1.8 3 0m6 0q1.7 1.8 3 0m-7 2 1 1.5 1-1.5"/><path fill="none" stroke="#503753" stroke-width=".75" stroke-linecap="round" d="m8 20-3-1m3 3-3 1m19-3 3-1m-3 3 3 1"/></svg>'
const crossSvg='<span class="cross" aria-hidden="true">×</span>'
const dir={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}
let saved={maps:{}}
try{const s=JSON.parse(localStorage.getItem(key)||'{}');if(s?.maps&&typeof s.maps==='object')saved=s}catch{}
let index=Number.isInteger(saved.index)?Math.max(0,Math.min(campaign.length-1,saved.index)):0
const roomNames=['peach dots','honey diagonals','fern stripes','sky stripes','violet diagonals','rose rings','lime checks','tangerine spots','jade diamonds','coral stitches']
let dailyMode=false, b, grid, marks, undo=[], focused=0, tool=CAT, highlight=-1, message='', full
const boardKey=()=>dailyMode?'daily:'+b.key:'puzzle:'+index
function persist(){
 saved.index=index
 saved.maps[boardKey()]=marks.slice()
 for(const k of Object.keys(saved.maps).filter(k=>k.startsWith('daily:')).sort().slice(0,-50))delete saved.maps[k]
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
}
function load(reset=false,reFocus=false){
 b=dailyMode?daily():campaign[index]
 const a=reset?null:saved.maps[boardKey()]
 marks=Array.from({length:b.n*b.n},(_,i)=>a?.[i]===CAT?CAT:a?.[i]===CROSS?CROSS:0)
 ui.grid.style.setProperty('--n',b.n);ui.pick.value=index
 ui.pick.disabled=dailyMode
 ui.daily.setAttribute('aria-pressed',String(dailyMode));ui.daily.textContent=dailyMode?'Puzzles':'Daily'
 grid=marks.map((_,i)=>{
  const el=document.createElement('button');el.className='square';el.type='button';el.dataset.cell=i;el.dataset.zone=b.regions[i]
  el.dataset.top=i>=b.n&&b.regions[i-b.n]!==b.regions[i];el.dataset.left=i%b.n!==0&&b.regions[i-1]!==b.regions[i]
  el.addEventListener('click',()=>place(i));return el
 })
 ui.grid.replaceChildren(...grid)
 undo=[];focused=0;highlight=-1
 message=dailyMode?'Daily Catnap · '+b.key:''
 draw();persist()
 if(reFocus)grid[focused].focus({preventScroll:true})
}
function draw(){
 full=analyze(b,marks)
 grid.forEach((el,i)=>{
  const value=marks[i]
  el.innerHTML=value===CAT?catSvg:value===CROSS?crossSvg:''
  el.dataset.state=value===CAT?'cat':value===CROSS?'cross':'empty'
  el.tabIndex=i===focused?0:-1;el.dataset.hint=i===highlight
  el.setAttribute('aria-invalid',String(full.conflicts.has(i)))
  el.setAttribute('aria-label',`Row ${Math.floor(i/b.n)+1} column ${i%b.n+1}, ${roomNames[b.regions[i]]} room: ${value===CAT?'cat':value===CROSS?'cross mark':'empty'}`)
 })
 ui.cat.setAttribute('aria-pressed',String(tool===CAT));ui.cross.setAttribute('aria-pressed',String(tool===CROSS))
 ui.undo.disabled=!undo.length;ui.hint.disabled=full.won
 ui.count.textContent=`${full.count}/${b.n} cats`
 ui.reset.textContent=full.won?(dailyMode?'Puzzles':'Next'):'Reset'
 ui.reset.dataset.next=String(full.won)
 ui.status.textContent=full.won?'✦ All cats are napping!':message||(full.conflicts.size?'Outlined cats share a row, column or room, or touch.':'One cat per row, column and room. No touching.')
}
function place(i){
 focused=i;highlight=-1;message=''
 undo.push(marks.slice());marks[i]=marks[i]===tool?0:tool
 draw();persist()
}
function setTool(next){tool=next;message=next===CAT?'Cat tool: tap a quiet spot.':'× tool: mark a square as ruled out.';draw()}
ui.cat.addEventListener('click',()=>setTool(CAT));ui.cross.addEventListener('click',()=>setTool(CROSS))
ui.undo.addEventListener('click',()=>{if(undo.length){marks=undo.pop();highlight=-1;message='Last move undone.';draw();persist()}})
ui.reset.addEventListener('click',()=>{
 if(full.won){if(dailyMode)dailyMode=false;else index=(index+1)%campaign.length;load(false,true)}
 else if(marks.some(Boolean)){
  undo.push(marks.slice());marks=marks.map(()=>0);highlight=-1;message='Grid cleared. Undo is still available.';draw();persist()
 }
})
ui.hint.addEventListener('click',()=>{
 const solution=solve(b,1)[0], correct=new Set(solution)
 const wrong=marks.findIndex((value,i)=>value===CAT&&!correct.has(i))
 highlight=wrong>=0?wrong:solution.find(i=>marks[i]!==CAT)??-1
 if(highlight<0)return
 focused=highlight;tool=CAT
 message=wrong>=0?'The highlighted cat needs a quieter square. Tap it to lift it.':'The highlighted square is a safe spot for a cat.'
 draw();grid[highlight].focus({preventScroll:true})
})
ui.grid.addEventListener('focusin',e=>{
 if(e.target.dataset.cell!==undefined)focused=+e.target.dataset.cell
})
ui.grid.addEventListener('keydown',e=>{
 if(!Object.hasOwn(dir,e.key)||e.ctrlKey||e.metaKey||e.altKey)return
 e.preventDefault();const [dy,dx]=dir[e.key],r=Math.floor(focused/b.n)+dy,c=focused%b.n+dx
 if(r>=0&&r<b.n&&c>=0&&c<b.n){grid[focused].tabIndex=-1;focused=r*b.n+c;grid[focused].tabIndex=0;grid[focused].focus({preventScroll:true})}
})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!['x','c'].includes(e.key.toLowerCase())||e.target.tagName==='SELECT')return
 e.preventDefault();setTool(e.key.toLowerCase()==='x'?CROSS:CAT)
})
ui.daily.addEventListener('click',()=>{dailyMode=!dailyMode;load()})
campaign.forEach((x,i)=>ui.pick.add(new Option(`${i+1}. ${x.name} (${x.n}×${x.n})`,i)))
ui.pick.addEventListener('change',()=>{index=+ui.pick.value;dailyMode=false;load()})
function rules(show){ui.explain.hidden=!show;ui.rules.setAttribute('aria-expanded',String(show));if(show)ui.close.focus();else ui.rules.focus()}
ui.rules.addEventListener('click',()=>rules(ui.explain.hidden));ui.close.addEventListener('click',()=>rules(false))
ui.explain.addEventListener('keydown',e=>{if(e.key==='Escape')rules(false)})
load()
