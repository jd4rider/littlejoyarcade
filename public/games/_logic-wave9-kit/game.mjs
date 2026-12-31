import {games,clone,same} from './engine.mjs?v=1';
import {paintDepth,skinFor} from './depth.mjs?v=1.1.0';
import {createEffects} from '../_effects/effects.mjs?v=2';
const slug=document.body.dataset.game,g=games[slug],saveKey='lja:'+slug+':v1';
if(!g)throw Error('Unknown puzzle');
const $=s=>document.querySelector(s), root=$('#view'), goal=$('#goal'), counter=$('#counter'), toast=$('#toast'), dialog=$('#help-dialog');
$('h1').textContent=g.name;document.title=g.name+' • Little Joy Arcade';
document.documentElement.style.setProperty('--accent',g.from);document.documentElement.style.setProperty('--shade',g.to);
const skin=skinFor(slug);if(skin)document.body.dataset.depth=skin;
const fx=createEffects({host:$('header')});
let level=0,state=clone(g.rounds[0].initial),undo=[],solved=0;
try{let saved=JSON.parse(localStorage.getItem(saveKey));if(saved&&Number.isInteger(saved.level)&&saved.level>=0&&saved.level<g.rounds.length&&Array.isArray(saved.undo)&&saved.state!==undefined){level=saved.level;state=saved.state;undo=saved.undo.slice(-50);solved=Math.min(g.rounds.length,Math.max(0,+saved.solved||0));g.rounds[level].view(state);g.rounds[level].win(state)}}catch{level=0;state=clone(g.rounds[0].initial);undo=[];solved=0}
const current=()=>g.rounds[level];
function save(){try{localStorage.setItem(saveKey,JSON.stringify({level,state,undo:undo.slice(-50),solved}))}catch{}}
function say(s){toast.textContent=s}
function element(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function makeCell(c,interactive){const e=element(c.a!==null&&c.a!==undefined?'button':'span','cell '+(c.v||''),c.t);if(e.tagName==='BUTTON'){e.type='button';e.dataset.action=c.a;e.disabled=!interactive}if(c.label)e.setAttribute('aria-label',c.label);if(c.color)e.style.setProperty('--cell-color',c.color);if(c.room)e.classList.add('room');return e}
function makeGroup(group,interactive){if(group.type==='text')return element('div','caption',group.t);
 if(group.type==='svg'){let e=element('div','illustration');e.innerHTML=group.t;return e}
 if(group.type==='pair'){let e=element('div','pair');group.groups.forEach(x=>e.append(makeGroup(x,interactive)));return e}
 const e=element('div',group.type==='controls'?'controls':'grid');if(group.type==='grid'){e.style.setProperty('--cols',group.cols);e.dataset.rows=Math.ceil(group.cells.length/group.cols);e.dataset.cols=group.cols}group.cells.forEach(c=>e.append(makeCell(c,interactive)));return e}
function fit(){let tile=skin?84:42;const groups=[...root.querySelectorAll('.grid')];let maxCols=Math.max(1,...groups.map(e=>+e.dataset.cols*(e.parentElement.classList.contains('pair')?2:1)));tile=Math.min(tile,Math.floor((root.clientWidth-(skin?28:12))/maxCols)-2);if(root.clientHeight>0){tile=Math.max(12,tile);root.style.setProperty('--tile',tile+'px');let min=12;const clipped=()=>{const bounds=root.getBoundingClientRect();return root.scrollHeight>root.clientHeight+1||[...root.children].some(e=>{const r=e.getBoundingClientRect();return r.top<bounds.top-.5||r.bottom>bounds.bottom+.5||Boolean(skin&&(r.left<bounds.left-.5||r.right>bounds.right+.5))})};while(clipped()&&tile>min){tile--;root.style.setProperty('--tile',tile+'px')}}}
function render(animate=false){let round=current(),done=round.win(state),focus=document.activeElement?.dataset?.action;
 counter.textContent='Puzzle '+(level+1)+' / '+g.rounds.length+' · '+Math.min(solved,g.rounds.length)+' cleared';
 goal.textContent=round.goal;const groups=round.view(state);root.replaceChildren(...groups.map(x=>makeGroup(x,!done)));paintDepth(root,groups,skin,animate,state);
 $('#undo').disabled=!undo.length;$('#again').textContent=done?'Replay':'Reset';$('#next').hidden=!done;$('#next').textContent=level+1===g.rounds.length?'First puzzle':'Next ›';
 root.classList.toggle('depth-win',Boolean(skin&&done&&animate));fit();if(focus&&!done){[...root.querySelectorAll('button')].find(b=>b.dataset.action===focus)?.focus({preventScroll:true})}
}
function play(a,target){let r=current();if(r.win(state))return;let next=r.act(state,a);if(same(next,state)){say('That move does not fit.');fx.emit('blocked',target);return}
 undo.push(clone(state));if(undo.length>50)undo.shift();state=next;
 if(r.win(state)){solved=Math.max(solved,level+1);say('Beautifully solved!');fx.emit('complete',target)}else{say('Keep going…');fx.emit('select',target)}
 save();render(true)}
root.addEventListener('click',e=>{let b=e.target.closest('button[data-action]');if(b)play(b.dataset.action,b)});
$('#undo').onclick=()=>{if(!undo.length)return;state=undo.pop();say('Step undone.');save();render()};
function reset(){state=clone(current().initial);undo=[];say('Fresh board.');save();render()}
$('#again').onclick=reset;$('#next').onclick=()=>{if(!current().win(state))return;level=(level+1)%g.rounds.length;reset()};
$('#help').onclick=()=>{dialog.querySelector('h2').textContent=current().heading;dialog.querySelector('p').textContent=current().detail;dialog.showModal()};
window.addEventListener('resize',fit);document.addEventListener('keydown',e=>{if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape')return;const dir={ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E'}[e.key];if(dir&&root.querySelector('[data-action="'+dir+'"]')){e.preventDefault();play(dir,root);return}if((e.key==='u'||e.key==='U')&&undo.length){$('#undo').click()}});
say(current().win(state)?'Beautifully solved!':'Tap a control to begin.');render();
