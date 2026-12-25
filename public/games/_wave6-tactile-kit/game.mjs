import {byId} from './data.mjs';
import {apply,createState,replay,restore,crossings,area} from './model.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const g=byId[document.body.dataset.game],m=g.mode,key='lja:'+g.id+':v1',doc=document.documentElement;doc.style.setProperty('--accent',g.colors[0]);doc.style.setProperty('--bg',g.colors[1]);
document.body.innerHTML='<main><header><span class="emoji"></span><h1></h1><button id="help" aria-label="How to play">?</button></header><div class="nav"><label>Board <select id="level" aria-label="Puzzle board"></select></label><span id="done"></span></div><div id="summary"></div><div id="stage"><div id="board" aria-label="Playing area"></div><div id="reference" aria-label="Reference design"></div></div><div class="rack" id="rack"></div><div class="toolbar"><button id="undo">Undo</button><button id="hint">Hint</button><button id="clear" hidden>Clear</button><button id="check" class="primary" hidden>Check</button><button id="next" class="primary" hidden>Next</button><button id="restart">Restart</button></div><div id="status" role="status" aria-live="polite"></div></main><dialog id="helpDialog"><h2>How to play</h2><p id="rules"></p><p>Drag without scrolling, or tap source and destination. Progress is saved on this device. The gear controls sound and particles.</p><form method="dialog"><button>Close</button></form></dialog>';
const $=s=>document.querySelector(s),main=$('main'),board=$('#board'),ref=$('#reference'),rack=$('#rack'),status=$('#status'),level=$('#level');$('h1').textContent=g.name;$('.emoji').textContent=g.emoji;$('#summary').textContent=g.tagline;$('#rules').textContent=g.rules;
g.levels.forEach((l,i)=>level.append(new Option((i+1)+'. '+l.name,String(i))));const fx=createEffects({host:$('header')});
let raw;try{raw=localStorage.getItem(key)}catch{}let v=restore(g,raw),idx=v.level,l=g.levels[idx],s=v.state,actions=v.actions,done=v.done,pending=null,hint=null,transient='',drag=null,ghost=null;
const palette={A:'#de9a83',B:'#83cbb5',C:'#e7c26e',D:'#a798df'},pigments=['#293a3f','#e57581','#73a5ed','#a67bd1','#e5cb67','#f4aa73','#80c99a','#c3b0a6'],edgeColors=['#f4e4c6','#e8988d','#85c9b5','#e8ca75'];
const pairModes=new Set(['rail','puppet','chords','sand','comb','frame']),placeModes=new Set(['pegboard','edges','punch']);
function save(){try{localStorage.setItem(key,JSON.stringify({level:idx,actions,done}))}catch{}}
function commit(a){let n=apply(g,l,s,a);if(!n)return false;actions.push(a);s=n;pending=null;hint=null;transient='';if(s.won&&!done.includes(idx))done.push(idx);save();render();if(s.effect!=='select')fx.emit(s.effect,board);return true}
function init(i){idx=i;l=g.levels[i];s=createState(l);actions=[];pending=null;hint=null;transient='';save();render()}
function button(role,i,label=''){let b=document.createElement('button');b.type='button';b.dataset.role=role;b.dataset.index=i;b.setAttribute('aria-label',label||role+' '+(i+1));return b}
function color(el,c){if(palette[c]){el.style.background=palette[c];el.style.color='#23342f';el.classList.add('colored');el.textContent=c}}
function edge(el,i){let e=document.createElement('span');e.className='edge';for(let k=0;k<4;k++){let a=document.createElement('i');a.className='e'+k;a.style.background=edgeColors[l.items[i][k]];a.textContent=l.items[i][k]||'·';e.append(a)}let a=document.createElement('span');a.className='center';e.append(a);el.append(e)}
function renderCell(el,c,i,mini=false){
  if(m==='relief'){el.style.background=['#ffffff0b','#d8b89b','#b48973','#895c5a'][c];el.textContent=c;return}
  if(m==='scratch'){let a=l.layers[i][c];color(el,a);if(!mini)el.textContent=c===0?'●':c===1?'◐':'○';return}
  if(m==='pipette'){el.style.background=pigments[c];el.textContent=c?String(c):'·';return}
  if(m==='punch'){el.classList.toggle('hole',!!c);if(c){el.style.background='#18292c';el.textContent='○'}else el.style.background='#b7987a';return}
  if(m==='pegboard'){if(mini){if(c)el.classList.add('mark');return}if(l.goal[i])el.classList.add('target');else el.classList.add('hidden-peg');color(el,c);return}
  if(m==='edges'){if(c>=0)edge(el,c);return}
  if(m==='puppet'){let p=mini?l.goal:s.pose;if(i===l.center){el.textContent='●';el.classList.add('joint');return}let j=p.indexOf(i);if(j>=0){el.textContent=['L','l','R','r'][j];el.classList.add('joint');if(j>=2){el.style.background='#b5b2eb';el.style.color='#353145'}}else el.textContent='·';return}
  if(m==='polygon'){if(l.dots.includes(i)){el.textContent='●';el.classList.add('seed')}else if(l.outs.includes(i)){el.textContent='×';el.classList.add('outseed')}else el.textContent='·';if(s.path.includes(i))el.classList.add('pick');return}
  if(c==='#'){el.classList.add('block');el.textContent='■';return}if(c==='P'){el.classList.add('pin');el.textContent='✦';return}
  color(el,c);if(m==='rail'){el.classList.add('rail-cell');if(!c)el.textContent='·'}
  if(!mini&&Array.isArray(l.goal)&&typeof l.goal[i]===typeof c&&l.goal[i]===c)el.classList.add('correct')
}
function lines(grid,paths,closed=false){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('line-art');svg.setAttribute('viewBox','0 0 '+l.w+' '+l.h);svg.setAttribute('preserveAspectRatio','none');for(const path of paths){if(path.length<2)continue;const p=document.createElementNS(ns,closed?'polygon':'polyline');p.setAttribute('points',path.map(i=>(i%l.w+.5)+','+(Math.floor(i/l.w)+.5)).join(' '));p.setAttribute('fill',closed?'#e2d2a737':'none');p.setAttribute('stroke','#fff0bf');p.setAttribute('stroke-width','.08');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p)}grid.append(svg)}
function grid(){let b=document.createElement('div');b.className='grid';b.style.setProperty('--w',l.w);b.style.setProperty('--h',l.h);
 for(let i=0;i<l.w*l.h;i++){let x=button('cell',i,'Cell '+(i+1));renderCell(x,s.cells[i],i);x.classList.toggle('pick',pending===i||m==='polygon'&&s.path.includes(i));if(hint?.i===i||hint?.j===i)x.classList.add('hint');b.append(x)}
 if(m==='puppet')lines(b,[[l.center,s.pose[0],s.pose[1]],[l.center,s.pose[2],s.pose[3]]]);if(m==='polygon')lines(b,[s.path],s.path.length===4);board.replaceChildren(b)
}
const pegPos=i=>[50+42*Math.sin(i*Math.PI/4),50-42*Math.cos(i*Math.PI/4)];
function circle(){let b=document.createElement('div');b.className='circle';let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');for(let [i,j]of s.pairs){let a=pegPos(i),c=pegPos(j),line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',a[0]);line.setAttribute('y1',a[1]);line.setAttribute('x2',c[0]);line.setAttribute('y2',c[1]);line.setAttribute('stroke','#f4d29a');line.setAttribute('stroke-width','1.9');svg.append(line)}b.append(svg);for(let i=0;i<8;i++){let x=button('cell',i,'Peg '+(i+1));let p=pegPos(i);x.style.left=p[0]+'%';x.style.top=p[1]+'%';x.textContent=i+1;if(s.pairs.flat().includes(i))x.classList.add('used');if(pending===i||hint?.i===i||hint?.j===i)x.classList.add('pick');b.append(x)}board.replaceChildren(b)}
function sand(){let b=document.createElement('div');b.className='sandboard';for(let i=0;i<6;i++){let x=button('cell',i,'Dune '+(i+1));if(pending===i||hint?.i===i||hint?.j===i)x.classList.add('pick');for(let k=0;k<s.cells[i];k++){let a=document.createElement('i');a.className='grain';x.append(a)}let a=document.createElement('span');a.textContent=s.cells[i];x.append(a);b.append(x)}board.replaceChildren(b)}
function reference(){ref.replaceChildren();const strong=document.createElement('strong');strong.textContent='Reference';ref.append(strong);
 if(m==='chords'){ref.append('Crossings '+crossings(s.pairs)+' / '+l.goal,' · '+s.pairs.length+'/4 chords');return}
 if(m==='polygon'){ref.append('Area '+(s.path.length>=3?area(l,s.path):0)+' / '+l.goal,' · '+s.path.length+'/4 corners');return}
 if(m==='edges'){ref.append('Ivory border · equal inner colors');return}
 if(m==='sand'){ref.append(l.goal.join(' · '));let a=document.createElement('div');a.style.cssText='display:flex;gap:2px;height:48px;align-items:flex-end;width:100%';for(let v of l.goal){let p=document.createElement('span');p.style.cssText='flex:1;background:#e6c08b;border-radius:3px;height:'+(v/6*100)+'%';a.append(p)}ref.append(a);return}
 let a=document.createElement('div');a.className='mini';a.style.setProperty('--w',l.w);a.style.setProperty('--h',l.h);for(let i=0;i<l.w*l.h;i++){let x=document.createElement('span');renderCell(x,l.goal?.[i],i,true);a.append(x)}ref.append(a);
 if(l.budget)ref.append('Moves '+s.moves+'/'+l.budget)
}
function shape(el,item){let a=document.createElement('span');a.className='shape';a.style.setProperty('--piece',palette[item.color]||g.colors[0]);for(let j=0;j<9;j++){let x=document.createElement('i');if(item.shape.some(([u,v])=>v*3+u===j))x.className='on';a.append(x)}el.append(a)}
function renderRack(){rack.replaceChildren();if(placeModes.has(m)||m==='wrap'){l.items.forEach((item,i)=>{let x=button('item',i,'Piece '+(i+1));if(s.used.includes(i)){x.disabled=true;x.classList.add('used')}if(s.chosen===i||hint?.i===i)x.classList.add('pick');if(m==='edges')edge(x,i);else if(m==='wrap'){x.textContent=item.label;let a=document.createElement('span');a.className='ribbon';a.style.background=palette[item.color];x.append(a)}else shape(x,item);rack.append(x)})}
 if(m==='pipette'||m==='comb'){const items=m==='pipette'?[1,2,4]:[0,1];items.forEach(i=>{let b=button('select',i,'Ink '+i);b.textContent=m==='pipette'?['','Rose','Blue','','Gold'][i]:i===0?'A · B':'C · D';b.style.background=m==='pipette'?pigments[i]:i===0?'linear-gradient(90deg,#de9a83,#83cbb5)':'linear-gradient(90deg,#e7c26e,#a798df)';b.style.color='#263631';if(s.chosen===i||hint?.i===i)b.classList.add('pick');rack.append(b)})}
 if(m==='tilt'){['↑','→','↓','←'].forEach((a,i)=>{let b=button('tilt',i,'Tilt '+a);b.textContent=a;rack.append(b)})}
}
function fit(){let a=$('.grid');if(a){let sz=Math.max(8,Math.floor(Math.min(66,(board.clientWidth-(l.w-1)*3-4)/l.w,(board.clientHeight-(l.h-1)*3-4)/l.h)));a.style.setProperty('--cell',sz+'px')}let c=$('.circle');if(c)c.style.width=Math.max(40,Math.min(260,board.clientWidth-8,board.clientHeight-8))+'px'}
new ResizeObserver(fit).observe(board);
function render(){level.value=String(idx);$('#done').textContent=done.length+'/'+g.levels.length+' solved';if(m==='chords')circle();else if(m==='sand')sand();else grid();reference();renderRack();$('#clear').hidden=m!=='polygon'||s.won;$('#check').hidden=m!=='polygon'||s.won;$('#next').hidden=!s.won||idx===g.levels.length-1;$('#hint').disabled=s.won;$('#undo').disabled=!actions.length;status.textContent=s.won?'Challenge complete!':transient||s.msg||(l.budget?'Moves '+s.moves+' / '+l.budget:s.moves+' moves · Take your time');status.className=s.won?'win':s.effect==='blocked'?'error':'';fit()}
function tap(role,i){
 if(s.won)return;
 if(role==='item'){if(m==='wrap')commit({kind:'item',i});else commit({kind:'select',i});return}
 if(role==='select'||role==='tilt'){commit({kind:role,i});return}
 if(role!=='cell')return;
 if(placeModes.has(m)){if(s.chosen!==null)commit({kind:'place',i:s.chosen,j:i});else{transient='Choose a piece from the rack.';render()}return}
 if(pairModes.has(m)){if(pending===null){pending=i;render()}else if(pending===i){pending=null;render()}else commit({kind:'move',i:pending,j:i});return}
 if(m==='tilt')return;
 commit({kind:'cell',i})
}
function loc(x,y){let a=document.elementFromPoint(x,y)?.closest('button[data-role]');return a&&!a.disabled?{role:a.dataset.role,i:+a.dataset.index,node:a}:null}
function clearGhost(){ghost?.remove();ghost=null}
main.addEventListener('pointerdown',e=>{if(s.won||!e.isPrimary)return;const t=loc(e.clientX,e.clientY),onBoard=board.contains(e.target);if(!t&&!(m==='tilt'&&onBoard))return;e.preventDefault();drag={id:e.pointerId,t,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,seen:new Set()};main.setPointerCapture(e.pointerId);if(m==='scratch'&&t?.role==='cell'){drag.seen.add(t.i);commit({kind:'cell',i:t.i})}});
main.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;
 if(m==='scratch'){let d=Math.hypot(e.clientX-drag.lastX,e.clientY-drag.lastY),n=Math.max(1,Math.ceil(d/10));for(let k=1;k<=n;k++){let t=loc(drag.lastX+(e.clientX-drag.lastX)*k/n,drag.lastY+(e.clientY-drag.lastY)*k/n);if(t?.role==='cell'&&!drag.seen.has(t.i)){drag.seen.add(t.i);commit({kind:'cell',i:t.i})}}}
 else if(drag.moved&&drag.t){if(!ghost){ghost=document.createElement('div');ghost.className='drag-ghost';ghost.textContent=drag.t.node.textContent||'◆';document.body.append(ghost)}ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
 drag.lastX=e.clientX;drag.lastY=e.clientY
});
main.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;e.preventDefault();let a=drag;drag=null;clearGhost();if(m==='scratch')return;let t=loc(e.clientX,e.clientY);
 if(m==='tilt'&&a.moved){let dx=e.clientX-a.x,dy=e.clientY-a.y;commit({kind:'tilt',i:Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0});return}
 if(a.moved&&a.t){
  if(a.t.role==='item'&&m==='wrap'){commit({kind:'item',i:a.t.i});return}
  if(a.t.role==='item'&&placeModes.has(m)&&t?.role==='cell'){commit({kind:'place',i:a.t.i,j:t.i});return}
  if(a.t.role==='cell'&&t?.role==='cell'&&pairModes.has(m)){commit({kind:'move',i:a.t.i,j:t.i});return}
  if(a.t.role==='cell'&&m==='dowel'){commit({kind:'cell',i:a.t.i});return}
  if(a.t.role==='cell'&&t?.role==='cell'&&m==='polygon'){if(!s.path.includes(a.t.i))commit({kind:'cell',i:a.t.i});if(!s.path.includes(t.i))commit({kind:'cell',i:t.i});return}
 }
 if(a.t)tap(a.t.role,a.t.i)
});
main.addEventListener('pointercancel',()=>{drag=null;clearGhost()});
main.addEventListener('click',e=>{let b=e.target.closest('button[data-role]');if(b&&e.detail===0){tap(b.dataset.role,+b.dataset.index);main.querySelector('[data-role="'+b.dataset.role+'"][data-index="'+b.dataset.index+'"]')?.focus({preventScroll:true})}});
level.onchange=()=>init(+level.value);$('#undo').onclick=()=>{if(actions.length){actions.pop();s=replay(g,l,actions);pending=null;transient='Undone.';hint=null;save();render()}};$('#restart').onclick=()=>init(idx);$('#next').onclick=()=>init(idx+1);$('#check').onclick=()=>commit({kind:'check'});$('#clear').onclick=()=>commit({kind:'clear'});$('#help').onclick=()=>$('#helpDialog').showModal();
$('#hint').onclick=()=>{let a=createState(l),q=null,match=v=>JSON.stringify([v.cells,v.pose,v.used,v.pairs,v.path,v.frames,v.chosen]);for(let t of l.solution){if(match(a)===match(s)){q=t;break}a=apply(g,l,a,t);if(!a)break}hint=q;transient=q?'Hint: highlighted next move.':'Undo or restart to return to the hint route.';render()};
render()
