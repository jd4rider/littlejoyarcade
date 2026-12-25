import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {campaign,daily,colors,complete,counters,modes,partners} from './engine.mjs'
const $=id=>document.getElementById(id)
const ui=Object.fromEntries('route daily board counter name rule palette prompt undo hint reset next pick guide how'.split(' ').map(id=>[id,$(id)]))
const key='lja:glow-quilt:v1',symbol=['✦','●','▰'],steps={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}
let saveData={entries:{}}
try{const s=JSON.parse(localStorage.getItem(key)||'{}');if(s&&s.entries&&typeof s.entries==='object')saveData=s}catch{}
let index=Number.isInteger(saveData.index)?Math.max(0,Math.min(campaign.length-1,saveData.index)):0
let isDaily=false,b,a,history=[],active=0,reveal=-1,selected=0,alert='',done=false,cells=[],counts=[],showErrors=false
const id=()=>isDaily?'daily:'+b.key:'design:'+index
function persist(){
 saveData.index=index;saveData.entries[id()]={a:a.slice(),done}
 const remove=Object.keys(saveData.entries).filter(x=>x.startsWith('daily:')).sort().slice(0,-45)
 remove.forEach(x=>delete saveData.entries[x])
 try{localStorage.setItem(key,JSON.stringify(saveData))}catch{}
}
function cell(i){
 const patch=document.createElement('button');patch.type='button';patch.className='patch';patch.dataset.patch=i
 patch.addEventListener('click',()=>paint(i))
 return patch
}
function count(i){
 const mark=document.createElement('span');mark.className='count';mark.dataset.line=i
 return mark
}
function boot(clear=false,focus=false){
 b=isDaily?daily():campaign[index];const data=clear?null:saveData.entries[id()]
 a=b.clues.map((v,i)=>v>=0?v:(Number.isInteger(data?.a?.[i])&&data.a[i]>=0&&data.a[i]<=2?data.a[i]:-1))
 done=!clear&&Boolean(data?.done)&&complete(b,a)
 history=[];active=0;reveal=-1;showErrors=false;alert=''
 ui.route.setAttribute('aria-pressed',String(!isDaily));ui.daily.setAttribute('aria-pressed',String(isDaily))
 ui.counter.textContent=isDaily?b.key:`DESIGN ${index+1} OF ${campaign.length}`
 ui.name.textContent=b.name;ui.rule.textContent=modes[b.mode].name
 ui.pick.value=index;ui.pick.parentElement.hidden=isDaily
 ui.board.style.setProperty('--n',b.n)
 cells=a.map((_,i)=>cell(i));counts=Array.from({length:b.n*2},(_,i)=>count(i))
 const rows=[]
 for(let i=0;i<b.n;i++)rows.push(...cells.slice(i*b.n,(i+1)*b.n),counts[i])
 rows.push(...counts.slice(b.n))
 const empty=document.createElement('span');empty.setAttribute('aria-hidden','true');rows.push(empty)
 ui.board.replaceChildren(...rows)
 draw();persist()
 if(focus)cells[active].focus({preventScroll:true})
}
function draw(){
 const current=counters(b.n,a), group=partners(b.n,b.mode,active)
 cells.forEach((el,i)=>{
  const value=a[i],given=b.clues[i]>=0
  if(value<0)delete el.dataset.color;else el.dataset.color=value
  el.textContent=value<0?'':symbol[value]
  el.dataset.given=given;el.dataset.group=group.includes(i);el.dataset.nudge=partners(b.n,b.mode,reveal).includes(i)&&reveal>=0
  el.tabIndex=i===active?0:-1
  el.setAttribute('aria-label',`Row ${Math.floor(i/b.n)+1} column ${i%b.n+1}: ${value<0?'blank':colors[value]}${given?', given':''}`)
  el.setAttribute('aria-invalid',String(showErrors&&value>=0&&value!==b.goal[i]))
 })
 counts.forEach((el,i)=>{
  el.dataset.color=selected;el.textContent=b.counts[i][selected]
  el.classList.toggle('too-many',current[i][selected]>b.counts[i][selected])
  const where=i<b.n?'Row '+(i+1):'Column '+(i-b.n+1)
  el.setAttribute('aria-label',`${where}: ${b.counts[i][selected]} ${colors[selected]} patches needed, ${current[i][selected]} stitched`)
  el.title=el.getAttribute('aria-label')
 })
 for(const e of ui.palette.children)e.setAttribute('aria-pressed',String(+e.dataset.fabric===selected))
 ui.undo.disabled=!history.length;ui.hint.disabled=done
 ui.next.textContent=done?(isDaily?'Patchbook →':'Next →'):'Check'
 ui.prompt.textContent=alert||(done?'✦ Your quilt is complete!':`Numbers show ${colors[selected].toLowerCase()} totals. ${index===0&&!isDaily?'Mirror the pinned patches.':'Use the fold and number clues together.'}`)
}
function color(v){selected=v;alert='';showErrors=false;draw()}
function paint(i){
 active=i;reveal=-1;showErrors=false
 if(done){draw();return}
 const group=partners(b.n,b.mode,i), fixed=group.find(j=>b.clues[j]>=0)
 if(fixed!==undefined&&b.clues[fixed]!==selected){
  alert=`The pinned partner is ${colors[b.clues[fixed]].toLowerCase()}.`;draw();return
 }
 const same=group.every(j=>a[j]===selected)
 if(same&&fixed!==undefined){alert='Pinned stitches stay in place.';draw();return}
 history.push(a.slice())
 group.forEach(j=>{if(b.clues[j]<0)a[j]=same?-1:selected})
 effects.emit('select',cells[i]);alert='';draw();persist()
}
ui.palette.addEventListener('click',e=>{const choice=e.target.closest('[data-fabric]');if(choice)color(+choice.dataset.fabric)})
ui.board.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!Object.hasOwn(steps,e.key))return
 e.preventDefault()
 const [dy,dx]=steps[e.key],r=Math.trunc(active/b.n)+dy,c=active%b.n+dx
 if(r>=0&&r<b.n&&c>=0&&c<b.n){active=r*b.n+c;draw();cells[active].focus({preventScroll:true})}
})
ui.board.addEventListener('focusin',e=>{
 if(e.target.dataset.patch!==undefined){active=+e.target.dataset.patch;draw()}
})
window.addEventListener('keydown',e=>{const v=Number(e.key)-1;if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&/^[123]$/.test(e.key)&&['INPUT','SELECT'].indexOf(e.target.tagName)<0){e.preventDefault();color(v)}})
ui.undo.addEventListener('click',()=>{if(!history.length)return;a=history.pop();done=false;reveal=-1;alert='Last stitch undone.';showErrors=false;draw();persist()})
ui.hint.addEventListener('click',()=>{
 reveal=a.findIndex((v,i)=>v!==b.goal[i]&&b.clues[i]<0)
 if(reveal<0){alert='All patches match. Press Check.';draw();return}
 selected=b.goal[reveal];active=reveal
 const group=partners(b.n,b.mode,reveal),given=group.some(j=>b.clues[j]>=0)
 alert=given?`Match the highlighted patch to its pinned partner: ${colors[selected].toLowerCase()}.`:`The highlighted group uses ${colors[selected].toLowerCase()}. Check the colored row and column totals.`
 draw();cells[active].focus({preventScroll:true})
})
ui.next.addEventListener('click',()=>{
 if(done){
  if(isDaily)isDaily=false
  else index=(index+1)%campaign.length
  boot(false,true);return
 }
 if(complete(b,a)){effects.emit('complete',ui.board);done=true;alert='✦ Beautiful work. Quilt complete!';persist()}
 else if(a.includes(-1)){alert='A few patches are still empty.'}
 else {alert='Some stitches miss their color totals. Check the outlined patches.';showErrors=true}
 draw()
})
ui.reset.addEventListener('click',()=>boot(true,true))
ui.route.addEventListener('click',()=>{if(isDaily){isDaily=false;boot()}})
ui.daily.addEventListener('click',()=>{if(!isDaily){isDaily=true;boot()}})
ui.guide.addEventListener('click',()=>{ui.how.open=!ui.how.open;ui.guide.setAttribute('aria-expanded',String(ui.how.open))})
campaign.forEach(({name},i)=>ui.pick.add(new Option(`${i+1}. ${name}`,i)))
ui.pick.addEventListener('change',()=>{index=+ui.pick.value;boot()})
boot()
