// Presentation only for the eight numbered patience games. Every visible cell
// still has the original action ID; engine moves and save objects stay intact.
const suitNames={'♣':'clubs','♦':'diamonds','♥':'hearts','♠':'spades'};
const pips={1:[[50,50]],2:[[50,24],[50,76]],3:[[50,23],[50,50],[50,77]],4:[[30,24],[70,24],[30,76],[70,76]],5:[[30,23],[70,23],[50,50],[30,77],[70,77]],6:[[29,22],[71,22],[29,50],[71,50],[29,78],[71,78]]};
const el=(tag,cls,text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
export function cardParts(text){
 const match=String(text).match(/^([A23456789]|10|[JQK])([♣♦♥♠])$/);
 if(!match)return null;
 return {rank:match[1],suit:match[2],name:suitNames[match[2]],red:['♦','♥'].includes(match[2])};
}
export function decorateCard(b,c){
 if(!b||!c?.id)return b;
 if(c.cls.includes('card')){
  b.classList.add('playing-card');const parts=cardParts(c.text);
  if(parts){
   const corner=el('span','card-corner',parts.rank+parts.suit),mirror=el('span','card-corner card-mirror',parts.rank+parts.suit),face=el('span','card-pips');
   corner.setAttribute('aria-hidden','true');mirror.setAttribute('aria-hidden','true');face.setAttribute('aria-hidden','true');
   const r=parts.rank==='A'?1:Number(parts.rank)||1;
   for(const [x,y] of pips[r]??[[50,50]]){const pip=el('i','pip',parts.suit);pip.style.left=x+'%';pip.style.top=y+'%';face.append(pip)}
   b.replaceChildren(corner,face,mirror);b.setAttribute('aria-label',c.id+' '+parts.rank+' of '+parts.name+(c.small?' '+c.small:''));
  }else{
   const rank=el('span','foundation-rank',String(c.text));b.replaceChildren(rank);
  }
  if(c.small)b.append(el('small','card-caption',c.small));
 }else if(c.cls.includes('back')){
  b.classList.add('deck-back');const monogram=el('span','deck-medallion','✦');monogram.setAttribute('aria-hidden','true');b.replaceChildren(monogram);if(c.small)b.append(el('small','card-caption',c.small));
 }else if(c.cls.includes('empty')){b.classList.add('empty-slot')}
 return b;
}
const columnHeader=z=>z.kind==='rack'&&z.cells.length>0&&z.cells.every(c=>/^c\d+$/.test(c.id??''));
function railKind(z){return z.kind==='foundations'||z.cells.every(c=>/^(up|down|f[CDHS])/.test(c.id??''))?'foundation-rail':z.cells.some(c=>c.id==='stock')?'stock-rail':'reserve-rail'}
export function renderPatience(table,zones,cellNode,actions){
 const headers=zones.find(columnHeader);
 for(const z of zones){
  if(z===headers)continue;
  if(z.kind==='tableau'){
   const board=el('div','patience-tableau');board.style.setProperty('--cols',z.cols);board.setAttribute('aria-label','Tableau');
   for(let col=0;col<z.cols;col++){
    const lane=el('div','patience-column'),stack=el('div','fan-stack');stack.dataset.column=String(col);
    const cs=Array.from({length:z.rows},(_,r)=>z.cells[r*z.cols+col]).filter(c=>c?.id);
    stack.dataset.len=String(cs.length);
    if(!cs.length)stack.append(el('span','fan-empty','—'));
    for(const [row,c] of cs.entries()){
     const node=decorateCard(cellNode(c,actions),c);node.classList.add('fan-card');node.style.setProperty('--card-row',row);node.style.zIndex=row+1;node.classList.toggle('fan-top',row===cs.length-1);stack.append(node)
    }
    lane.append(stack);
    if(headers?.cells[col]){
     const target=cellNode(headers.cells[col],actions);target.classList.add('column-target');target.replaceChildren(el('span','column-number','Pile '+(col+1)));target.setAttribute('aria-label','Pile '+(col+1)+(cs.length?'':' empty'));lane.append(target);if(!cs.length)stack.addEventListener('click',()=>target.click())
    }
    board.append(lane)
   }
   table.append(board);continue;
  }
  const rail=el('div','patience-rail '+railKind(z));rail.style.setProperty('--count',z.cells.length);rail.setAttribute('aria-label',railKind(z).replace('-rail',''));
  for(const c of z.cells)rail.append(decorateCard(cellNode(c,actions),c));table.append(rail);
 }
 layoutFans(table);
}
// Maintain a 2:3 physical card proportion while keeping a readable, tappable
// index strip exposed even on very short portal frames.
export function fanGeometry(width,height,count){
 width=Math.max(1,width);height=Math.max(1,height);count=Math.max(1,count);
 const available=Math.max(1,width-2),preferred=Math.min(available,79);
 const minimumStep=Math.min(17,Math.max(10,preferred*.20));
 let cardH=Math.min(preferred*1.38,height);
 if(count>1)cardH=Math.min(cardH,Math.max(18,height-(count-1)*minimumStep));
 let cardW=Math.min(preferred,cardH/1.38);if(cardW<21&&available>=21)cardW=Math.min(available,21);
 cardH=Math.min(height,Math.max(cardH,Math.min(28,height)));
 const step=count>1?Math.max(0,Math.min(cardH*.57,(height-cardH)/(count-1))):0;
 return {width:cardW,height:cardH,step,covered:count>1&&step<cardH*.85};
}
export function layoutFans(table){
 const stacks=[...table.querySelectorAll('.fan-stack')];if(!stacks.length)return;
 const boxes=stacks.map(stack=>stack.getBoundingClientRect()),count=Math.max(1,...stacks.map(n=>Number(n.dataset.len)));
 const g=fanGeometry(Math.min(...boxes.map(r=>r.width)),Math.min(...boxes.map(r=>r.height)),count);
 for(const stack of stacks){
  stack.style.setProperty('--card-w',g.width+'px');stack.style.setProperty('--card-h',g.height+'px');stack.style.setProperty('--fan-step',g.step+'px');
  stack.style.setProperty('--index-size',Math.max(8,Math.min(18,g.width*.29,g.step>0?g.step*.78:18))+'px');
 }
}
function rect(node){if(!node)return null;const r=node.getBoundingClientRect();return r.width&&r.height?{x:r.x,y:r.y,w:r.width,h:r.height}:null}
const cell=(table,id)=>[...table.querySelectorAll('[data-cell]')].find(b=>b.dataset.cell===id);
function stripInteractive(node){node.removeAttribute('id');node.removeAttribute('data-cell');node.removeAttribute('aria-label');node.removeAttribute('data-source');node.removeAttribute('data-dest');node.removeAttribute('data-selected');node.disabled=true;node.tabIndex=-1;node.setAttribute('aria-hidden','true');return node}
export function setupPatience(table,effects,legal,perform){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const allows=()=>effects.particlesEnabled()&&!reduced.matches;
 let dragging=null,suppressUntil=0;
 const observer=new ResizeObserver(()=>layoutFans(table));observer.observe(table);
 function snapshot(a,target){
  if(!allows())return null;let origin=cell(table,a.from??(a.kind==='draw'?'stock':a.to))??target;
  if(!origin?.matches('.playing-card,.deck-back'))return null;const from=rect(origin);if(!from)return null;
  return {from,node:stripInteractive(origin.cloneNode(true)),to:rect(cell(table,a.to))??rect(table),action:a};
 }
 function animate(move){
  if(!move||!allows())return;let toCell=cell(table,move.action.to);
  if(/^c\d+$/.test(move.action.to??'')){const n=move.action.to.slice(1);toCell=table.querySelector('.fan-stack[data-column="'+n+'"] .fan-top')??toCell}
  const to=rect(toCell)??move.to;if(!to)return;let {node,from}=move;
  node.classList.add('patience-flight');Object.assign(node.style,{position:'fixed',left:from.x+'px',top:from.y+'px',width:from.w+'px',height:from.h+'px',zIndex:4000,pointerEvents:'none'});document.body.append(node);
  // Real source/destination motion, without moving a legal hit target.
  const dx=to.x+to.w/2-from.x-from.w/2,dy=to.y+to.h/2-from.y-from.h/2;
  if(!node.animate){node.remove();return}
  const animation=node.animate([{transform:'translate(0,0) scale(1)',opacity:.94},{transform:`translate(${dx*.55}px,${dy*.55-13}px) scale(1.07)`,opacity:.9,offset:.52},{transform:`translate(${dx}px,${dy}px) scale(.7)`,opacity:0}],{duration:330,easing:'cubic-bezier(.18,.7,.25,1)'});
  animation.onfinish=()=>node.remove();animation.oncancel=()=>node.remove();setTimeout(()=>node.remove(),420);
 }
 function cancel(){if(dragging?.ghost)dragging.ghost.remove();table.querySelectorAll('.drag-target').forEach(n=>n.classList.remove('drag-target'));dragging=null}
 function begin(kind,id,x,y,target){
  if(dragging)return false;const node=target.closest?.('[data-cell][data-source=true]');if(!node||!node.classList.contains('playing-card')||node.disabled)return false;
  const from=node.dataset.cell;if(!legal().some(a=>a.from===from&&a.to))return false;
  dragging={kind,id,x,y,from,node,moved:false,ghost:null};return true
 }
 function update(kind,id,x,y){
  const d=dragging;if(!d||d.kind!==kind||d.id!==id)return false;
  if(!d.moved&&Math.hypot(x-d.x,y-d.y)>7){
   d.moved=true;if(kind==='pointer')try{table.setPointerCapture(id)}catch{}const b=rect(d.node);if(!b){cancel();return false}
   // The card follows the finger even in reduced-motion mode; this is input
   // feedback, not decorative animation.
   d.ghost=stripInteractive(d.node.cloneNode(true));d.ghost.classList.add('patience-drag');Object.assign(d.ghost.style,{left:'0px',top:'0px',position:'fixed',width:b.w+'px',height:b.h+'px',zIndex:4500,pointerEvents:'none'});document.body.append(d.ghost)
  }
  if(!d.moved)return false;
  d.ghost.style.transform=`translate(${x-d.ghost.offsetWidth/2}px,${y-d.ghost.offsetHeight/2}px) rotate(-4deg)`;
  const hit=destination(d.from,x,y),dest=hit?.dataset.cell;
  table.querySelectorAll('.drag-target').forEach(n=>n.classList.remove('drag-target'));
  if(dest&&legal().some(a=>a.from===d.from&&a.to===dest))hit.classList.add('drag-target');
  return true
 }
 function destination(from,x,y){
  const at=document.elementFromPoint(x,y),hit=at?.closest('[data-cell]');
  if(hit&&legal().some(a=>a.from===from&&a.to===hit.dataset.cell))return hit;
  const pile=at?.closest('.patience-column')?.querySelector('.column-target');
  return pile&&legal().some(a=>a.from===from&&a.to===pile.dataset.cell)?pile:hit;
 }
 function finish(kind,id,x,y){
  const d=dragging;if(!d||d.kind!==kind||d.id!==id)return false;const moved=d.moved;
  if(!moved){cancel();return false}
  const hit=destination(d.from,x,y),dest=hit?.dataset.cell;
  const matches=legal().filter(a=>a.from===d.from&&a.to===dest);
  cancel();suppressUntil=Date.now()+220;
  // Ambiguous moves use the existing tap UI rather than guessing.
  if(matches.length===1)perform(matches[0],hit);
  return true;
 }
 table.addEventListener('click',e=>{if(Date.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
 table.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;begin('pointer',e.pointerId,e.clientX,e.clientY,e.target)});
 table.addEventListener('pointermove',e=>{if(update('pointer',e.pointerId,e.clientX,e.clientY))e.preventDefault()});
 table.addEventListener('pointerup',e=>{if(e.pointerType==='touch')return;if(finish('pointer',e.pointerId,e.clientX,e.clientY))e.preventDefault();try{table.releasePointerCapture(e.pointerId)}catch{}});
 const cancelPointer=e=>{if(dragging?.kind==='pointer'&&dragging.id===e.pointerId)cancel()};table.addEventListener('pointercancel',cancelPointer);table.addEventListener('lostpointercapture',cancelPointer);
 table.addEventListener('touchstart',e=>{if(dragging)return;const t=e.changedTouches[0];if(t)begin('touch',t.identifier,t.clientX,t.clientY,e.target)},{passive:true});
 window.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(update('touch',t.identifier,t.clientX,t.clientY)){if(e.cancelable)e.preventDefault();break}},{passive:false});
 window.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(finish('touch',t.identifier,t.clientX,t.clientY)){if(e.cancelable)e.preventDefault();break}},{passive:false});
 window.addEventListener('touchcancel',e=>{if(dragging?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===dragging.id))cancel()},{passive:true});window.addEventListener('blur',cancel);window.addEventListener('pagehide',cancel);
 table.addEventListener('contextmenu',e=>e.preventDefault());
 return{snapshot,animate};
}
