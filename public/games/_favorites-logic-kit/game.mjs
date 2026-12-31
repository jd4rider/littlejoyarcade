import{createEffects}from '../_effects/effects.mjs?v=1';
import{COUNT,ids,generate,start,step,helpers}from './engine.mjs?v=1';
import{games}from './content.mjs?v=1';
import{sceneNames,sceneArt,pieceArt,tileColors}from './art.mjs?v=1.1.0';
import{animatePuzzleMove,capturePieces}from './motion.mjs?v=1.1.0';
const id=document.body.dataset.game,mode=ids.indexOf(id);
if(mode<0)throw Error('unknown game');
const [,name,emoji,description,guide,accent,bg]=games[mode];
document.body.dataset.mode=mode;document.title=name;document.documentElement.style.setProperty('--accent',accent);document.documentElement.style.setProperty('--bg',bg);
const app=document.querySelector('#app');
app.innerHTML=`<main><header><div><small>LITTLE JOY ARCADE · ${sceneNames[mode].toUpperCase()}</small><h1><span>${emoji}</span> ${name}</h1></div><div class="header-actions"><button id="help" aria-label="How to play">?</button><div id="fx"></div></div></header><div id="guide">${guide}</div><div id="stat"><span>Level <strong id="ln">1</strong> / ${COUNT}</span><span>Moves <strong id="mn">0</strong></span><span id="goal"></span></div><div id="arena" aria-label="Game board">${sceneArt(mode)}<div id="board"></div><div class="win" id="win" hidden>✨ Puzzle complete!</div></div><div id="numbers"></div><div id="message" role="status"></div><div class="toolbar"><button id="prev" aria-label="Previous level">‹</button><label class="sr-only" for="level">Level number</label><input id="level" type="number" min="1" max="${COUNT}" value="1" aria-label="Level number" inputmode="numeric"><button id="next" aria-label="Next level">Next ›</button><button id="daily">Daily</button><button id="hint">Hint</button><button id="undo">Undo</button><button id="reset">Reset</button></div><dialog id="help-dialog"><h2>How to play</h2><p>${guide}</p><form method="dialog"><button>Done</button></form></dialog></main>`;
const $=id=>document.getElementById(id),arena=$('arena'),board=$('board'),fx=createEffects({host:$('fx')});
const colors=tileColors;
const gems=['','◆','●','⬟','✦','♥','✿','▲','■','⬢'];
const letters='ABCDEFGH',arrows=['↑','→','↓','←'];
$('help').onclick=()=>$('help-dialog').showModal();
const KEY='lja:'+id+':v1';
function load(){try{let x=JSON.parse(localStorage.getItem(KEY));if(x&&typeof x==='object')return x}catch{}return{}}
let data=load(),levelNo=Math.max(1,Math.min(COUNT,Number.isInteger(data.level)?data.level:1)),l,state,history=[],selected=-1,number=1,gesture=null;
function save(){try{data.level=levelNo;data.histories??={};data.histories[levelNo]=history.slice(-5000);data.completed??=[];if(state.won&&!data.completed.includes(levelNo))data.completed.push(levelNo);let ks=Object.keys(data.histories);if(ks.length>32)for(let k of ks.filter(k=>+k!==levelNo).slice(0,ks.length-32))delete data.histories[k];localStorage.setItem(KEY,JSON.stringify(data))}catch{}}
function replay(actions){state=start(l);history=[];for(let a of actions){let next=step(l,state,a);if(!next)break;state=next;history.push(a);if(state.won)break}}
function loadLevel(n){levelNo=Math.max(1,Math.min(COUNT,+n||1));l=generate(mode,levelNo);selected=-1;number=1;replay(Array.isArray(data.histories?.[levelNo])?data.histories[levelNo]:[]);save();$('level').value=levelNo;message('');render()}
function message(t){$('message').textContent=t||' '}
function make(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function color(e,i){e.style.setProperty('--tile',colors[(i%colors.length+colors.length)%colors.length]);e.style.setProperty('--ink','#203744')}
function target(e,t){e.append(make('span','target',t))}
function region(e,t){e.append(make('span','region',t))}
let powered=new Set();
function reachablePipes(){return powered}
function updatePower(){powered=new Set();if(mode!==15)return;let q=[l.start];powered.add(l.start);while(q.length){let i=q.shift();for(let j of helpers.neighbors(i,l.w,l.h)){let d=j===i-l.w?0:j===i+1?1:j===i+l.w?2:3;if(state.board[i]&(1<<d)&&state.board[j]&(1<<((d+2)%4))&&!powered.has(j)){powered.add(j);q.push(j)}}}}
function cell(i){let e=make('button','cell');e.type='button';e.dataset.cell=i;e.setAttribute('aria-label','Cell '+(i+1));if(selected===i)e.classList.add('selected');let v=state.board[i],g=l.goal?.[i];switch(mode){
 case 0:if(v){e.textContent=v;color(e,v)}else e.classList.add('empty');break;
 case 1:case 14:if(v){e.textContent=gems[v];color(e,v)}else e.classList.add('empty');break;
 case 2:e.textContent=v?'✺':'○';if(v){color(e,5);e.style.textShadow='0 0 8px white'}else e.classList.add('empty');break;
 case 4:if(v){e.textContent=v;color(e,1+Math.floor((v-1)/l.w));if(v===g)e.classList.add('correct')}else e.classList.add('empty');break;
 case 5:e.textContent=arrows[v];color(e,v+3);target(e,arrows[g]);if(v===g)e.classList.add('correct');break;
 case 6:color(e,g+1);region(e,letters[g]);e.append(make('span','',v===1?'🦊':v===2?'×':''));break;
 case 7:color(e,2);e.classList.add('barrel');e.append(make('span','',v));let fill=make('span','drop');fill.style.height=(v/8*86)+'%';e.append(fill);target(e,'/'+g);if(v===g)e.classList.add('correct');break;
 case 8:e.textContent=v?'●':'○';if(v){color(e,3);e.style.textShadow='0 1px 3px #fff'}else e.classList.add('empty');break;
 case 9:if(v===-1){e.classList.add('wall');e.textContent='▧';e.disabled=true}else if(v===2){e.textContent='📦';color(e,1)}else if(v===1){e.textContent='🧑';color(e,3)}else e.classList.add('empty');if(l.goal.includes(i)){e.classList.add('goal');if(!v)e.textContent='◎'}break;
 case 10:if(v){e.textContent=v;color(e,Math.max(1,Math.log2(v)+1))}else e.classList.add('empty');break;
 case 11:{let c=Number(Object.keys(state.paths).find(k=>state.paths[k].includes(i))||0);if(g||c){let k=g||c,colorIndex=k%8+1;color(e,colorIndex);if(g)e.classList.add('endpoint');if(c){let ribbon=make('div','ribbon');ribbon.style.color=colors[colorIndex];let p=state.paths[c],q=p.indexOf(i);for(let t of [p[q-1],p[q+1]])if(t!==undefined){let d=t===i-l.w?0:t===i+1?1:t===i+l.w?2:3;ribbon.append(make('span','r'+d))}ribbon.append(make('b','','•'));e.append(ribbon)}}else e.classList.add('empty');break}
 case 12:if(v===1){color(e,3);e.textContent='✿'}else{e.classList.add('empty');if(v===2)e.textContent='×'}break;
 case 13:case 16:if(v){e.textContent=v;color(e,v+1)}else e.classList.add('empty');if(l.board[i])e.classList.add('given');if(mode===16&&(i%4===1||Math.floor(i/4)===1))e.style.borderRight=i%4===1?'2px solid #ffe6a9':'';if(mode===16&&Math.floor(i/4)===1)e.style.borderBottom='2px solid #ffe6a9';break;
 case 15:{color(e,5);if(i===l.start||i===l.end)e.classList.add('endpoint');e.classList.add('pipe');let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');for(let d=0;d<4;d++)if(v&(1<<d)){let p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d','M50 50 L'+['50 0','100 50','50 100','0 50'][d]);svg.append(p)}let circle=document.createElementNS(svg.namespaceURI,'circle');circle.setAttribute('cx',50);circle.setAttribute('cy',50);circle.setAttribute('r',i===l.start||i===l.end?14:8);svg.append(circle);e.append(svg);if(i===l.start||i===l.end)region(e,i===l.start?'START':'END');break}
 case 17:if(v){e.textContent=v;color(e,v);e.style.zIndex=2}else{e.classList.add('empty');e.style.opacity='.25';e.disabled=true}break;
 case 18:{let at=l.goal.indexOf(i);if(v){e.textContent='♞';color(e,3)}else{e.classList.add('empty');if(at>=state.collected){e.textContent=at+1;e.classList.add('knight-target');if(at===state.collected)color(e,5)}if(helpers.knight(state.board.indexOf(1),l.w,l.h).includes(i))e.classList.add('goal')}break}
 case 19:e.textContent=gems[v];color(e,v+1);target(e,gems[g]);if(v===g)e.classList.add('correct');break;
 }
 const art=pieceArt(mode,v,{symbol:gems[v]??'',targetNumber:mode===18&&l.goal.indexOf(i)>=state.collected?l.goal.indexOf(i)+1:0});
 if(art){for(let child of [...e.childNodes])if(child.nodeType===3||child.nodeType===1&&!child.classList.contains('target')&&!child.classList.contains('region'))child.remove();e.insertAdjacentHTML('afterbegin',art);e.classList.add('illustrated')}
 if(mode===2)e.classList.toggle('lit',!!v);
 if(mode===8)e.classList.add('pond-slot');
 if(mode===13&&v)target(e,v);
 if(mode===15&&reachablePipes().has(i))e.classList.add('energized');
 if(mode===11&&g)e.insertAdjacentHTML('afterbegin',`<span class="ribbon-pin" style="--ribbon-color:${colors[g%8+1]}">${g}</span>`);
 let label=mode===6?(v===1?'fox':v===2?'X':'empty')+' region '+letters[g]:mode===5?arrows[v]+', target '+arrows[g]:mode===7?'Water '+v+', target '+g:mode===9?(v===2?'crate':v===1?'worker':v===-1?'wall':'floor'):mode===18?(v?'knight':l.goal.indexOf(i)>=state.collected?'acorn '+(l.goal.indexOf(i)+1):'empty'):mode===15?'Pipe '+v:mode===11?(g?'Endpoint '+g:'Path cell'):String(v??'empty');
 e.setAttribute('aria-label','Cell '+(i+1)+': '+label);
 return e}
function tube(i){let e=make('button','tube');e.dataset.cell=i;e.type='button';e.setAttribute('aria-label','Cup tower '+(i+1)+': '+state.board[i].join(', '));if(i===selected)e.classList.add('selected');for(let j=0;j<l.h;j++){let v=state.board[i][j],c=make('div','cup'+(v?'':' empty'),v?gems[v]:'');if(v){c.textContent='';c.innerHTML=pieceArt(3,v,{symbol:gems[v]});c.classList.add('illustrated')}e.append(c)}return e}
function clue(t){let e=make('div','clue');for(let v of t)e.append(make('span','',v));return e}
function shift(axis,idx){let e=make('button','shift',axis==='row'?'→':'↓');e.dataset.axis=axis;e.dataset.idx=idx;e.setAttribute('aria-label','Shift '+axis+' '+(idx+1));return e}
function layout(){let w=l.w,h=l.h,cols=w,rows=h;if(mode===3){rows=1}else if(mode===12){cols++;rows++}else if(mode===13){cols+=2;rows+=2}else if(mode===19){cols++;rows++}
 let a=arena.getBoundingClientRect();let aw=Math.max(100,a.width-4),ah=Math.max(55,a.height-4);
 if(mode===3){let cw=Math.min(58,Math.floor((aw-12-(cols-1)*4)/cols)),ch=Math.min(150,ah-12);board.style.gridTemplateColumns=`repeat(${cols},${cw}px)`;board.style.gridTemplateRows=`${ch}px`;return}
 let size=Math.max(14,Math.min(82,Math.floor((aw-12-(cols-1)*4)/cols),Math.floor((ah-12-(rows-1)*4)/rows)));
 board.style.gridTemplateColumns=`repeat(${cols},${size}px)`;board.style.gridTemplateRows=`repeat(${rows},${size}px)`;
}
function knotLines(){if(mode!==17)return;let rect=board.getBoundingClientRect(),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','knot-lines');svg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);for(let[a,b]of l.edges){let line=document.createElementNS(svg.namespaceURI,'line');for(let [n,i]of [[1,state.board.indexOf(a)],[2,state.board.indexOf(b)]]){let r=board.querySelector('[data-cell="'+i+'"]').getBoundingClientRect();line.setAttribute('x'+n,r.left-rect.left+r.width/2);line.setAttribute('y'+n,r.top-rect.top+r.height/2)}svg.append(line)}board.append(svg)}
function render(){
 updatePower();
 $('ln').textContent=levelNo;$('mn').textContent=state.moves;$('win').hidden=!state.won;$('prev').disabled=levelNo<=1;$('next').disabled=levelNo>=COUNT;$('undo').disabled=!history.length;board.classList.toggle('won',state.won);
 let inRibbonDrag=mode===11&&gesture&&board.children.length===l.w*l.h;
 if(!inRibbonDrag)board.replaceChildren();
 let goalText=mode===0?'Sum '+l.goal:mode===10?'Goal '+l.goal:mode===18?'Acorns '+state.collected+'/'+l.goal.length:mode===17?'Crossings '+helpers.crossings(state.board,l.edges,l.w):mode===3?'Sorted '+state.board.filter(t=>t.length===l.h&&t.every(v=>v===t[0])).length+'/'+l.goal:mode===6?'Foxes '+state.board.filter(v=>v===1).length+'/'+l.w:mode===8?'Pegs '+state.board.reduce((a,b)=>a+b,0):mode===14?'Gems '+state.board.filter(Boolean).length:'Solved '+(data.completed?.length??0);
 $('goal').textContent=goalText;
 if(mode===3){for(let i=0;i<l.w;i++)board.append(tube(i))}
 else if(mode===12){board.append(clue([]));for(let x=0;x<l.w;x++)board.append(clue(l.cols[x]));for(let y=0;y<l.h;y++){board.append(clue(l.rows[y]));for(let x=0;x<l.w;x++)board.append(cell(y*l.w+x))}}
 else if(mode===13){board.append(clue([]));for(let x=0;x<l.w;x++)board.append(clue([l.cols[x][0]]));board.append(clue([]));for(let y=0;y<l.h;y++){board.append(clue([l.rows[y][0]]));for(let x=0;x<l.w;x++)board.append(cell(y*l.w+x));board.append(clue([l.rows[y][1]]))}board.append(clue([]));for(let x=0;x<l.w;x++)board.append(clue([l.cols[x][1]]));board.append(clue([]))}
 else if(mode===19){board.append(clue([]));for(let x=0;x<l.w;x++)board.append(shift('col',x));for(let y=0;y<l.h;y++){board.append(shift('row',y));for(let x=0;x<l.w;x++)board.append(cell(y*l.w+x))}}
 else if(inRibbonDrag){for(let i=0;i<l.w*l.h;i++){let old=board.children[i],next=cell(i);old.className=next.className;old.style.cssText=next.style.cssText;old.replaceChildren(...next.childNodes)}}
 else for(let i=0;i<l.w*l.h;i++)board.append(cell(i));
 let num=$('numbers');num.replaceChildren();if(mode===13||mode===16){for(let v of [1,2,3,4,0]){let e=make('button','',v===0?'Erase':v);e.setAttribute('aria-pressed',String(number===v));e.onclick=()=>{number=v;if(selected>=0){play({a:selected,v})}else render()};num.append(e)}}
 layout();knotLines()
}
function play(a,targetEl){let next=step(l,state,a);if(!next){message('That move is blocked. Try another.');fx.emit('blocked',targetEl);return false}let before=state,positions=capturePieces(board,mode);state=next;history.push(a);save();message(state.won?'Beautiful! Ready for another?':'');fx.emit(state.won?'complete':'match',targetEl);render();animatePuzzleMove({mode,l,before,after:state,a,positions,board,arena});return true}
const pairModes=[0,1,3,7,8,10,14,17];
function pickCell(i,targetEl){
 if(state.won||!Number.isInteger(i))return;
 if(pairModes.includes(mode)){if(selected===-1){if(mode===3?!state.board[i]?.length:!state.board[i])return;selected=i;fx.emit('select',targetEl);message('Now choose the destination.');render();return}if(selected===i){selected=-1;message('');render();return}let a=selected;selected=-1;if(!play({a,b:i},targetEl)){if(mode===3?state.board[i]?.length:state.board[i])selected=i;render()}return}
 if(mode===13||mode===16){if(l.board[i])return;selected=i;message('Choose a number below.');fx.emit('select',targetEl);render();return}
 play({a:i},targetEl)
}
function chooseShift(e){play({axis:e.dataset.axis,idx:+e.dataset.idx,amount:1},e)}
board.addEventListener('click',e=>{if(gesture||e.detail>0)return;let t=e.target.closest('[data-cell],[data-axis]');if(!t)return;if(t.dataset.axis)chooseShift(t);else pickCell(+t.dataset.cell,t)});
function tileAt(x,y){return document.elementFromPoint(x,y)?.closest('[data-cell],[data-axis]')}
function begin(x,y,kind,pointer){let e=tileAt(x,y);if(!e||!board.contains(e))return false;gesture={kind,pointer,start:e.dataset.cell===undefined?-1:+e.dataset.cell,last:e.dataset.cell===undefined?-1:+e.dataset.cell,x,y,axis:e.dataset.axis,idx:e.dataset.idx};if(mode===11&&gesture.start>=0)pickCell(gesture.start,e);return true}
function move(x,y,kind,pointer){if(!gesture||gesture.kind!==kind||gesture.pointer!==pointer)return;let e=tileAt(x,y),i=e?.dataset.cell;if(i===undefined||!board.contains(e))return;i=+i;if(mode===11&&i!==gesture.last){let before=history.length;pickCell(i,e);if(history.length>before)gesture.last=i}}
function end(x,y,kind,pointer,cancel=false){if(!gesture||gesture.kind!==kind||gesture.pointer!==pointer)return;let g=gesture;gesture=null;if(cancel)return;let e=tileAt(x,y);if(!e||!board.contains(e))return;
 if(g.axis){if(e.dataset.axis===g.axis&&e.dataset.idx===g.idx)chooseShift(e);return}
 let i=+e.dataset.cell;if(mode===11){render();return}if(!Number.isInteger(i))return;
 if(pairModes.includes(mode)&&i!==g.start){selected=g.start;pickCell(i,e)}else if(i===g.start)pickCell(i,e)
}
board.addEventListener('touchstart',e=>{if(gesture)return;let t=e.changedTouches[0];if(begin(t.clientX,t.clientY,'touch',t.identifier))e.preventDefault()},{passive:false});
board.addEventListener('touchmove',e=>{if(gesture?.kind!=='touch')return;e.preventDefault();let t=[...e.changedTouches].find(t=>t.identifier===gesture.pointer);if(t)move(t.clientX,t.clientY,'touch',t.identifier)},{passive:false});
board.addEventListener('touchend',e=>{if(gesture?.kind!=='touch')return;e.preventDefault();let t=[...e.changedTouches].find(t=>t.identifier===gesture.pointer);if(t)end(t.clientX,t.clientY,'touch',t.identifier)},{passive:false});
board.addEventListener('touchcancel',e=>{if(gesture?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===gesture.pointer))gesture=null},{passive:false});
board.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;if(begin(e.clientX,e.clientY,'pointer',e.pointerId)){e.preventDefault();board.setPointerCapture(e.pointerId)}});
board.addEventListener('pointermove',e=>move(e.clientX,e.clientY,'pointer',e.pointerId));
board.addEventListener('pointerup',e=>{if(gesture?.kind==='pointer'&&gesture.pointer===e.pointerId){e.preventDefault();end(e.clientX,e.clientY,'pointer',e.pointerId)}});
for(let type of ['pointercancel','lostpointercapture'])board.addEventListener(type,e=>{if(gesture?.kind==='pointer'&&gesture.pointer===e.pointerId)gesture=null});
board.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{gesture=null});
$('prev').onclick=()=>loadLevel(levelNo-1);$('next').onclick=()=>loadLevel(levelNo+1);$('level').onchange=e=>loadLevel(Math.trunc(+e.target.value));$('daily').onclick=()=>loadLevel(1+Math.floor(Date.now()/86400000)%COUNT);$('reset').onclick=()=>{selected=-1;replay([]);save();message('Fresh start.');render()};$('undo').onclick=()=>{selected=-1;replay(history.slice(0,-1));save();message('Move undone.');render()};$('hint').onclick=()=>{if(state.won)return;let i=history.length;if(history.every((a,k)=>JSON.stringify(a)===JSON.stringify(l.solution[k]))&&l.solution[i]){let a=l.solution[i],t=a.axis?board.querySelector('[data-axis="'+a.axis+'"][data-idx="'+a.idx+'"]'):board.querySelector('[data-cell="'+a.a+'"]');if(t){t.classList.add('selected');fx.emit('select',t);message(a.axis?'Try this shift.':a.b!==undefined?'Try cell '+(a.a+1)+' → '+(a.b+1):a.v!==undefined?'Cell '+(a.a+1)+': '+a.v:'Try the glowing cell.')}else message('Try undoing the last move.')}else message('A different route! Undo or reset to use the planned hint.')};
new ResizeObserver(()=>{layout();board.querySelector('.knot-lines')?.remove();knotLines()}).observe(arena);
loadLevel(levelNo);
