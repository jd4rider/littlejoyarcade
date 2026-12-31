import{DEAL_COUNT,hasDeals}from'../_patience-replay/deals.mjs';
import{setupPatience,renderPatience}from'../_patience-replay/polish.mjs?v=1.2.0';
import {byId} from './data.mjs';import {initial,legal,step,bot,load,hintMove} from './engine.mjs?v=2';import {view,info} from './view.mjs';import {createEffects} from '../_effects/effects.mjs?v=2';
const $=id=>document.getElementById(id),g=byId[document.body.dataset.game],KEY='lja:'+g.id+':v1';
let saved=load(localStorage,g),level=saved?.level??0,seed=saved?.seed??20261225,state=saved?.state??initial(g,level,seed),computer=!g.solo&&!!saved?.computer,history=[],selected=null,pending=null,timer=null;
document.documentElement.style.setProperty('--accent',g.color);$('title').textContent=g.name;$('help-text').textContent=g.instruction;const effects=createEffects({host:document.querySelector('header')});
const premium=g.solo&&hasDeals(g.mode)?setupPatience($('table'),effects,()=>legal(state),perform):null;if(premium)document.body.classList.add('patience-premium');
function persist(){try{localStorage.setItem(KEY,JSON.stringify({state,level,seed,computer}))}catch{}}
const acts=()=>legal(state);
function message(t){$('message').textContent=t}
function winnerText(){if(!state.winner)return '';if(g.solo)return state.winner===1?'Puzzle solved! ✦':'No moves left. Undo or try again.';if(state.winner===3)return 'Draw!';let who=computer?(state.winner===1?'You':'Computer'):'Player '+state.winner;return who+' wins! ✦'}
function syncBot(){if(timer)clearTimeout(timer);timer=null;if(computer&&state.turn===2&&!state.winner){timer=setTimeout(()=>{let a=bot(state);if(a)perform(a,undefined,true)},330)}}
function perform(a,target,ai=false){if(!ai&&computer&&state.turn===2)return;const n=step(state,a);if(!n){message('That move is not legal.');effects.emit('blocked',target??$('table'));return}const motion=premium?.snapshot(a,target);history.push(state);state=n;selected=null;pending=null;persist();render();premium?.animate(motion);effects.emit(state.winner===1||!g.solo&&state.winner?'complete':a.caps?.length||['pair','capture','found','low','high'].includes(a.kind)?'match':'select',target??$('table'));syncBot()}
function click(id,target){if(!id||state.winner||computer&&state.turn===2)return;const a=acts();if(premium&&id==='stock'){const draw=a.filter(x=>!x.from&&!x.to&&['draw','deal','recycle'].includes(x.kind));if(draw.length===1){perform(draw[0],target);return}}if(selected){
 let matches=a.filter(x=>x.from===selected&&x.to===id);if(!matches.length&&premium&&/^c\d+-\d+$/.test(id)){const pile=id.split('-')[0];matches=a.filter(x=>x.from===selected&&x.to===pile)}
 if(matches.length===1){perform(matches[0],target);return}
 if(matches.length>1){pending=matches;render();message('Choose how to play this move.');return}
 if(id===selected){selected=null;pending=null;render();return}
 }
 const direct=a.filter(x=>!x.from&&x.to===id);if(direct.length===1){perform(direct[0],target);return}
 const source=a.filter(x=>x.from===id);if(source.length===1&&!source[0].to){perform(source[0],target);return}
 if(source.length){selected=id;pending=null;render();message('Select a highlighted destination.');effects.emit('select',target,{particles:false});return}
 message('Choose a highlighted source or destination.');effects.emit('blocked',target,{particles:false});
}
function actionButton(a){const b=document.createElement('button');b.type='button';b.dataset.action=a.id;b.textContent=a.label??(a.kind+' '+(a.to??''));b.onclick=()=>perform(a,b);return b}
function cellNode(c,actions){if(!c?.id){let n=document.createElement('span');n.className='cell void';return n}
 const b=document.createElement('button');b.type='button';b.className='cell '+c.cls;b.dataset.cell=c.id;b.dataset.selected=String(selected===c.id);let src=actions.some(a=>a.from===c.id),dest=actions.some(a=>a.to===c.id&&(!a.from||a.from===selected));b.dataset.source=String(src);b.dataset.dest=String(dest);b.setAttribute('aria-label',c.id+' '+(c.text||'empty')+(c.small?' '+c.small:''));b.disabled=!!state.winner||computer&&state.turn===2;
 const label=document.createElement('span');label.textContent=c.text;if(c.shape){label.classList.add('shape-mini');label.textContent='';for(let r=0;r<3;r++)for(let col=0;col<3;col++){const square=document.createElement('i');if(c.shape.some(([y,x])=>r===y&&col===x))square.className='filled';label.append(square)}}b.append(label);if(c.small!==''){const sm=document.createElement('small');sm.textContent=c.small;b.append(sm)}b.onclick=()=>click(c.id,b);return b}
function render(){const a=acts(),win=winnerText();$('turn').textContent=g.solo?'Deal '+(level+1)+' / '+(hasDeals(g.mode)?DEAL_COUNT:3):computer?(state.turn===1?'Your turn':'Computer…'):'Player '+state.turn+' turn';$('turn').dataset.turn=state.turn;$('detail').textContent=info(state);message(win||g.tagline);$('table').replaceChildren();
 const zones=view(state);if(premium)renderPatience($('table'),zones,cellNode,a);else for(const z of zones){let zone=document.createElement('div');zone.className='zone '+z.kind;zone.style.setProperty('--rows',z.rows);zone.style.setProperty('--cols',z.cols);
 if(z.hex){for(const line of z.lines){let row=document.createElement('div');row.className='hexrow';for(const c of line)row.append(cellNode(c,a));zone.append(row)}}else for(const c of z.cells)zone.append(cellNode(c,a));$('table').append(zone);if(z.links?.length){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('links');zone.append(svg);requestAnimationFrame(()=>{const box=zone.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);for(const link of z.links){const a=zone.querySelector('[data-cell="'+link.a+'"]')?.getBoundingClientRect(),b=zone.querySelector('[data-cell="'+link.b+'"]')?.getBoundingClientRect();if(!a||!b)continue;const line=document.createElementNS('http://www.w3.org/2000/svg','line');line.setAttribute('x1',a.x+a.width/2-box.x);line.setAttribute('y1',a.y+a.height/2-box.y);line.setAttribute('x2',b.x+b.width/2-box.x);line.setAttribute('y2',b.y+b.height/2-box.y);line.setAttribute('stroke',link.p===1?'#fff0b5':link.p===2?'#d2a9e7':'#8ba7a055');line.setAttribute('stroke-width','2.5');svg.append(line)}})}}
 let choices=pending??a.filter(x=>!x.from&&!x.to);if(!pending&&selected){const sel=a.filter(x=>x.from===selected);if(['cassino'].includes(g.mode))choices=[...choices,...sel];else choices=[...choices,...sel.filter(x=>!x.to)]}
 $('choices').replaceChildren(...choices.filter((v,i,ar)=>ar.findIndex(x=>x.id===v.id)===i).map(actionButton));$('choices').hidden=!choices.length;
 $('undo').disabled=history.length===0;$('mode').hidden=g.solo;$('mode').textContent=computer?'Computer':'2 Players';$('mode').setAttribute('aria-pressed',String(computer));$('new').textContent=g.solo?'Next deal':'New match';$('hint').hidden=!g.solo; $('hint').disabled=!!state.winner;
}
$('help').onclick=()=>$('rules').showModal();
$('undo').onclick=()=>{if(!history.length)return;if(timer)clearTimeout(timer);state=history.pop();if(computer)while(state.turn===2&&history.length)state=history.pop();selected=null;pending=null;persist();render();syncBot()};
function reset(next=false){if(timer)clearTimeout(timer);if(next){level=(level+1)%(hasDeals(g.mode)?DEAL_COUNT:3);seed=(Math.imul(seed,1664525)+1013904223)>>>0}state=initial(g,level,seed);history=[];selected=null;pending=null;persist();render();syncBot()}
$('reset').onclick=()=>reset();$('new').onclick=()=>reset(true);
$('mode').onclick=()=>{if(g.solo)return;computer=!computer;persist();selected=null;pending=null;render();syncBot()};
$('hint').onclick=()=>{let pick=hintMove(state);if(!pick)return;selected=pick.from;pending=[pick];render();message('Hint: '+(pick.label||'try the highlighted move'))};
if(g.solo&&hasDeals(g.mode)){
 const picker=document.createElement('dialog');picker.id='deal-picker';picker.setAttribute('aria-labelledby','deal-heading');
 const heading=document.createElement('h2');heading.id='deal-heading';heading.textContent='Choose a deal';
 const summary=document.createElement('p');summary.textContent='Deals 1–3 are the classics. Deals 4–'+DEAL_COUNT+' have varied layouts and a verified solution. Choose any number; use Reset to replay.';
 const form=document.createElement('form');form.style.display='grid';form.style.gap='8px';
 const label=document.createElement('label');label.textContent='Deal number';label.htmlFor='deal-number';
 const input=document.createElement('input');input.id='deal-number';input.type='number';input.min='1';input.max=String(DEAL_COUNT);input.inputMode='numeric';input.required=true;input.style.cssText='width:100%;padding:9px;border:1px solid #ffffff50;border-radius:6px;font:inherit';
 const start=document.createElement('button');start.type='submit';start.textContent='Play this deal';start.style.minHeight='36px';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=()=>picker.close();cancel.style.minHeight='36px';
 form.append(label,input,start,cancel);picker.append(heading,summary,form);document.body.append(picker);
 const pick=document.createElement('button');pick.id='choose-deal';pick.type='button';pick.textContent='Deals';pick.setAttribute('aria-label','Choose a numbered deal');pick.onclick=()=>{input.value=String(level+1);picker.showModal()};$('help').before(pick);
 form.onsubmit=e=>{e.preventDefault();const choice=Number(input.value);if(!Number.isInteger(choice)||choice<1||choice>DEAL_COUNT)return;level=choice-1;picker.close();reset()};
}
persist();render();syncBot();
