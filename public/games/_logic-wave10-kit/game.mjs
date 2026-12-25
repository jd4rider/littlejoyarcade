import {games,clone,same,challengeIds,makeChallenge,MAX_CHALLENGE} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const slug=document.body.dataset.game,g=games[slug],saveKey='lja:'+slug+':v1';
if(!g)throw Error('Unknown puzzle');
const $=s=>document.querySelector(s), root=$('#view'), goal=$('#goal'), counter=$('#counter'), toast=$('#toast'), dialog=$('#help-dialog');
$('h1').textContent=g.name;document.title=g.name+' • Little Joy Arcade';
document.documentElement.style.setProperty('--accent',g.from);document.documentElement.style.setProperty('--shade',g.to);
const fx=createEffects({host:$('header')});
const supported=challengeIds.includes(slug);
const fresh=(round)=>({level:0,state:clone(round.initial),undo:[],solved:0});
let campaign=fresh(g.rounds[0]),challenge=null,mode='campaign',challengeRound=null;
function restore(raw,limit,roundFor){
 if(!raw||!Number.isInteger(raw.level)||raw.level<0||raw.level>=limit||!Array.isArray(raw.undo)||raw.state===undefined)return null;
 try{const round=roundFor(raw.level);round.view(raw.state);round.win(raw.state);return {level:raw.level,state:raw.state,undo:raw.undo.slice(-50),solved:Math.min(limit,Math.max(0,+raw.solved||0))}}catch{return null}
}
try{
 const saved=JSON.parse(localStorage.getItem(saveKey));
 campaign=restore(saved,g.rounds.length,i=>g.rounds[i])||campaign;
 if(supported){challenge=restore(saved?.challenge,MAX_CHALLENGE,i=>makeChallenge(slug,i));if(challenge&&saved?.mode==='challenge')mode='challenge'}
}catch{}
let {level,state,undo,solved}=mode==='challenge'?challenge:campaign;
function current(){if(mode==='campaign')return g.rounds[level];if(!challengeRound||challengeRound.level!==level)challengeRound={level,round:makeChallenge(slug,level)};return challengeRound.round}
function snapshot(){const entry={level,state,undo:undo.slice(-50),solved};if(mode==='campaign')campaign=entry;else challenge=entry}
function save(){snapshot();try{localStorage.setItem(saveKey,JSON.stringify({...campaign,mode,...(challenge?{challenge}:{})}))}catch{}}
let switchButton=null;
if(supported){switchButton=document.createElement('button');switchButton.type='button';switchButton.id='challenge-mode';switchButton.setAttribute('aria-label','Switch to seeded challenge mode');$('footer').append(switchButton)}
function switchMode(){
 snapshot();mode=mode==='campaign'?'challenge':'campaign';
 if(mode==='challenge'&&!challenge)challenge=fresh(makeChallenge(slug,0));
 ({level,state,undo,solved}=mode==='challenge'?challenge:campaign);
 save();say(mode==='challenge'?'Seeded challenges · new puzzle after each solve.':'Original campaign restored.');render()
}
if(switchButton)switchButton.onclick=switchMode;
function say(s){toast.textContent=s}
function element(tag,cls,txt){let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function makeCell(c,interactive){const e=element(c.a!==null&&c.a!==undefined?'button':'span','cell '+(c.v||''),c.t);if(e.tagName==='BUTTON'){e.type='button';e.dataset.action=c.a;e.disabled=!interactive}if(c.label)e.setAttribute('aria-label',c.label);if(c.color)e.style.setProperty('--cell-color',c.color);if(c.room)e.classList.add('room');if(c.t!==undefined&&String(c.t).length>=4)e.classList.add('long-label');return e}
function makeGroup(group,interactive){if(group.type==='text')return element('div','caption',group.t);
 if(group.type==='svg'){let e=element('div','illustration');e.innerHTML=group.t;return e}
 if(group.type==='pair'){let e=element('div','pair');group.groups.forEach(x=>e.append(makeGroup(x,interactive)));return e}
 const e=element('div',group.type==='controls'?'controls':'grid');if(group.type==='grid'){e.style.setProperty('--cols',group.cols);e.dataset.rows=Math.ceil(group.cells.length/group.cols);e.dataset.cols=group.cols}group.cells.forEach(c=>e.append(makeCell(c,interactive)));return e}
function fit(){let tile=42;const groups=[...root.querySelectorAll('.grid')];let maxCols=Math.max(1,...groups.map(e=>+e.dataset.cols*(e.parentElement.classList.contains('pair')?2:1)));tile=Math.min(tile,Math.floor((root.clientWidth-12)/maxCols)-2);if(root.clientHeight>0){tile=Math.max(12,tile);root.style.setProperty('--tile',tile+'px');let min=12;const clipped=()=>{const bounds=root.getBoundingClientRect();return root.scrollHeight>root.clientHeight+1||[...root.children].some(e=>{const r=e.getBoundingClientRect();return r.top<bounds.top-.5||r.bottom>bounds.bottom+.5})};while(clipped()&&tile>min){tile--;root.style.setProperty('--tile',tile+'px')}}}
function render(){let round=current(),done=round.win(state),focus=document.activeElement?.dataset?.action;
 counter.textContent=mode==='challenge'?'Challenge '+(level+1)+' · '+solved+' cleared · '+(level<8?'Starter':level<30?'Skilled':'Expert'):'Puzzle '+(level+1)+' / '+g.rounds.length+' · '+Math.min(solved,g.rounds.length)+' cleared';
 if(switchButton){switchButton.textContent=mode==='challenge'?'Campaign':'Challenges';switchButton.setAttribute('aria-label',mode==='challenge'?'Switch to original campaign':'Switch to seeded challenge mode')}
 goal.textContent=round.goal;root.replaceChildren(...round.view(state).map(x=>makeGroup(x,!done)));
 $('#undo').disabled=!undo.length;$('#again').textContent=done?'Replay':'Reset';$('#next').hidden=!done;$('#next').textContent=mode==='challenge'?(level+1<MAX_CHALLENGE?'Next ›':'First challenge'):level+1===g.rounds.length?'First puzzle':'Next ›';
 fit();if(focus&&!done){[...root.querySelectorAll('button')].find(b=>b.dataset.action===focus)?.focus({preventScroll:true})}
}
function play(a,target){let r=current();if(r.win(state))return;let next=r.act(state,a);if(same(next,state)){say('That move does not fit.');fx.emit('blocked',target);return}
 undo.push(clone(state));if(undo.length>50)undo.shift();state=next;
 if(r.win(state)){solved=Math.max(solved,level+1);say('Beautifully solved!');fx.emit('complete',target)}else{say('Keep going…');fx.emit('select',target)}
 save();render()}
root.addEventListener('click',e=>{let b=e.target.closest('button[data-action]');if(b)play(b.dataset.action,b)});
$('#undo').onclick=()=>{if(!undo.length)return;state=undo.pop();say('Step undone.');save();render()};
function reset(){state=clone(current().initial);undo=[];say('Fresh board.');save();render()}
$('#again').onclick=reset;$('#next').onclick=()=>{if(!current().win(state))return;level=(level+1)%(mode==='challenge'?MAX_CHALLENGE:g.rounds.length);reset()};
$('#help').onclick=()=>{dialog.querySelector('h2').textContent=current().heading;dialog.querySelector('p').textContent=current().detail+(supported?' Use Challenges for new seeded puzzles; return to Campaign to resume the original set. Both save automatically.':'');dialog.showModal()};
window.addEventListener('resize',fit);document.addEventListener('keydown',e=>{if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape')return;const dir={ArrowUp:'N',ArrowDown:'S',ArrowLeft:'W',ArrowRight:'E'}[e.key];if(dir&&root.querySelector('[data-action="'+dir+'"]')){e.preventDefault();play(dir,root);return}if((e.key==='u'||e.key==='U')&&undo.length){$('#undo').click()}});
say(current().win(state)?'Beautifully solved!':'Tap a control to begin.');render();
