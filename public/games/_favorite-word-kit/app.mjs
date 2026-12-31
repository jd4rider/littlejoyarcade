import {BY_ID} from './content.mjs';
import {sceneMarkup} from './scenes.mjs?v=1.1.0';
import {COUNT,puzzle,init,move,finished,restore,caesar,solutionActions,range} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const game=BY_ID[document.body.dataset.game],k=game.kind,key='lja:'+game.id+':v1';
document.documentElement.style.setProperty('--accent',game.light);
document.documentElement.style.setProperty('--ink',game.dark);
document.title=game.name;
const safe=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const $=sel=>document.querySelector(sel);
const body=document.body;body.dataset.kind=k;
body.innerHTML='<header><div class="title"><span class="logo">'+game.emoji+'</span><span>'+game.name+'</span></div><span id="gear"></span></header><div class="journey"><button id="prev" aria-label="Previous level">‹</button><button id="jump" title="Choose a numbered level">Level 1</button><button id="next" aria-label="Next level">›</button><button id="daily">☀ Daily</button><button id="surprise">🎲</button><span id="record"></span></div><main>'+sceneMarkup(k)+'<div id="clue"></div><div id="surface"></div></main><footer><span id="message" role="status"></span><div id="actions"></div></footer><dialog id="levelDialog"><form method="dialog"><h2>Choose your puzzle</h2><label>Level <input id="levelNumber" type="number" min="1" max="'+COUNT+'" value="1"></label><button value="cancel">Cancel</button><button value="go">Go</button></form></dialog>';
const fx=createEffects({host:$('#gear')});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function motionAllowed(){return fx.particlesEnabled()&&!reducedMotion.matches}
function syncMotion(){body.classList.toggle('quiet-motion',!motionAllowed())}
syncMotion();reducedMotion.addEventListener?.('change',syncMotion);
// Shared settings dialog toggles preferences; read after its change callback.
document.addEventListener('change',()=>queueMicrotask(syncMotion),true);
document.querySelector('lja-effects')?.shadowRoot?.addEventListener('change',()=>queueMicrotask(syncMotion));
window.addEventListener('storage',()=>queueMicrotask(syncMotion));
let feedbackTimer=0;
function feedback(kind){
 syncMotion();const surface=$('#surface');surface.classList.remove('feedback-match','feedback-blocked');
 clearTimeout(feedbackTimer);if(!motionAllowed())return;
 requestAnimationFrame(()=>{surface.classList.add('feedback-'+kind);feedbackTimer=setTimeout(()=>surface.classList.remove('feedback-'+kind),500)});
}
// A purely decorative trace sits above the board art, but behind the letters.
// It does not intercept hits, so swipes still use original tile hit testing.
function drawTrace(){
 const trace=$('.trace,.loom');if(!trace)return;let svg=trace.querySelector('.trace-ink');
 if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','trace-ink');svg.setAttribute('aria-hidden','true');trace.prepend(svg)}
 const rect=trace.getBoundingClientRect();svg.setAttribute('viewBox','0 0 '+Math.max(1,rect.width)+' '+Math.max(1,rect.height));
 const points=s.path.map(i=>trace.querySelector('[data-i="'+i+'"]')).filter(Boolean).map(b=>{const r=b.getBoundingClientRect();return [r.left+r.width/2-rect.left,r.top+r.height/2-rect.top]});
 svg.replaceChildren();if(points.length<2)return;
 const poly=document.createElementNS('http://www.w3.org/2000/svg','polyline');poly.setAttribute('points',points.map(v=>v.join(',')).join(' '));svg.append(poly);
}
window.addEventListener('resize',()=>requestAnimationFrame(drawTrace),{passive:true});
function flyWord(source,target,label){
 if(!source||!target||!motionAllowed())return;
 const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;
 const ghost=document.createElement('span');ghost.className='flying-word flying-'+k;ghost.textContent=label;body.append(ghost);
 Object.assign(ghost.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 if(!ghost.animate){ghost.remove();return}
 const animation=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx*.45+'px,'+(dy*.45-18)+'px) scale(.86)',opacity:.95,offset:.48},{transform:'translate('+dx+'px,'+dy+'px) scale(.28)',opacity:0}],{duration:540,easing:'cubic-bezier(.2,.7,.4,1)'});
 animation.onfinish=()=>ghost.remove();animation.oncancel=()=>ghost.remove();setTimeout(()=>ghost.remove(),650);
}
function load(){try{const r=JSON.parse(localStorage.getItem(key)||'{}');return {index:Number.isInteger(r.index)&&r.index>=0&&r.index<COUNT?r.index:0,saves:r.saves&&typeof r.saves==='object'?r.saves:{}}}catch{return {index:0,saves:{}}}}
let data=load(),index=data.index,p,s,history=[];
const completeLevels=new Set(Object.entries(data.saves).filter(([idx,h])=>{if(+idx<0||+idx>=COUNT||+idx%1||!Array.isArray(h))return false;try{let pp=puzzle(k,+idx);return finished(pp,k,restore(pp,k,h))}catch{return false}}).map(([i])=>+i));
function persist(){data.index=index;data.saves[index]=history;try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
function open(i){index=(i+COUNT)%COUNT;p=puzzle(k,index);history=Array.isArray(data.saves[index])?data.saves[index]:[];try{s=restore(p,k,history)}catch{history=[];s=init(p,k)}persist();render()}
const btn=(label,type,params={},classes='',disabled=false,other='')=>'<button type="button" class="tile '+classes+'" data-act="'+type+'" '+Object.entries(params).map(([a,v])=>'data-'+a+'="'+safe(v)+'"').join(' ')+(disabled?' disabled':'')+' '+other+'>'+safe(label)+'</button>';
const completed=v=>s.done.includes(v);
const letterBoard=(arr,cls='')=>'<div class="rack '+cls+'">'+arr.map((v,i)=>btn(v,'tile',{i},'letter '+(s.path.includes(i)?'chosen':'')+(s.selected===i?' chosen':''),false,'aria-label="Letter '+safe(v)+'"')).join('')+'</div>';
const chips=words=>'<div class="chips">'+words.map(w=>'<span class="'+(completed(w)?'cleared':'')+'">'+safe(w)+'</span>').join('')+'</div>';
const picked=()=>k==='syllable'?s.path.map(i=>p.tiles.find(t=>t.id===i)?.text).join(''):k==='loom'?s.path.map(id=>p.columns[Math.floor(id/3)][id%3]).join(''):k==='sentence'?s.path.map(i=>p.tiles[i]?.word).join(' '):k==='wheel'||k==='cross'?s.path.map(i=>p.rack[i]).join(''):k==='hex'||k==='search'?s.path.map(i=>p.board[i]).join(''):'';
const ribbon=txt=>'<div class="word-preview" id="preview" aria-live="polite">'+safe(txt||'···')+'</div>';
const title=txt=>'<strong>'+safe(txt)+'</strong>';
function wordButtons(words,type='word',done=[],selected=null){return '<div class="word-grid">'+words.map(w=>btn(w,type,{word:w},done.includes(w)?'cleared':selected===w?'chosen':'',done.includes(w))).join('')+'</div>'}
function view(){
 let clue=game.how,html='',progress='';
 if(k==='hex'||k==='search'){
  clue=title(p.theme)+' · Trace hidden words '+s.done.length+'/'+p.targets.length;
  html=chips(p.targets)+ribbon(picked())+'<div class="trace '+(p.hex?'hex-grid':'square-grid')+'" style="--n:'+p.n+'">'+p.board.map((v,i)=>btn(v,'tile',{i},'letter '+(s.path.includes(i)?'chosen':''),false,'style="--row:'+Math.floor(i/p.n)+';--col:'+(i%p.n)+';--offset:'+(Math.floor(i/p.n)%2)+'" aria-label="'+v+', row '+(Math.floor(i/p.n)+1)+', column '+(i%p.n+1)+'"')).join('')+'</div>';
 }else if(k==='wheel'){
  clue=title('Wreath words')+' · '+s.done.length+'/'+p.words.length+' · Bonus '+s.bonus.reduce((a,w)=>a+w.length*10,0);
  html='<div class="chips">'+p.words.map(w=>'<span class="'+(completed(w)?'cleared':'')+'">'+safe(completed(w)?w:w[0]+'·'.repeat(w.length-1))+'</span>').join('')+'</div>'+ribbon(picked())+'<div class="trace wheel">'+p.rack.map((o,i)=>btn(o,'tile',{i},'letter '+(s.path.includes(i)?'chosen':''),false,'style="--x:'+(50+37*Math.sin(i*2*Math.PI/p.rack.length))+'%;--y:'+(50-37*Math.cos(i*2*Math.PI/p.rack.length))+'%"')).join('')+'<span class="wheel-heart" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span></div>';
 }else if(k==='cross'){
  clue=title('Crossfill '+s.done.length+'/'+p.words.length)+' · Rearrange the clue';
  const cells=new Map();for(const [j,w] of p.words.entries())for(let i=0;i<w.word.length;i++){const x=w.x+(w.d?0:i),y=w.y+(w.d?i:0),id=x+':'+y,old=cells.get(id)||{x,y,letter:w.word[i],words:[]};old.words.push(j);cells.set(id,old)}
  const minx=Math.min(...[...cells.values()].map(c=>c.x)),miny=Math.min(...[...cells.values()].map(c=>c.y)),maxx=Math.max(...[...cells.values()].map(c=>c.x)),maxy=Math.max(...[...cells.values()].map(c=>c.y));
  html='<div class="cross-grid" style="--cols:'+(maxx-minx+1)+';--rows:'+(maxy-miny+1)+'">'+[...cells.values()].map(c=>{const known=c.words.some(completed);let j=c.words.find(j=>!completed(j)&&j===s.cross)??c.words.find(j=>!completed(j))??c.words[0];return btn(known?c.letter:'·','clue',{i:j},'crosscell '+(known?'cleared':'')+(c.words.includes(s.cross)?' chosen':''),false,'style="grid-row:'+(c.y-miny+1)+';grid-column:'+(c.x-minx+1)+'" aria-label="Crossword tile '+(known?c.letter:'blank')+'"')}).join('')+'</div>';
  if(!finished(p,k,s)){html+='<div class="cross-clues">'+p.words.map((w,i)=>btn(completed(i)?w.word:w.clue,'clue',{i},completed(i)?'cleared':i===s.cross?'chosen':'',completed(i))).join('')+'</div>'+ribbon(picked()||p.words[s.cross]?.clue||'')+'<div class="trace cross-rack">'+p.rack.map((v,i)=>btn(v,'tile',{i},'letter '+(s.path.includes(i)?'chosen':''))).join('')+'</div>'}
 }else if(k==='ladder'){
  clue=title(p.start+' → '+p.end)+' · Each step changes one letter';
  html='<div class="stone-path">'+s.path.map(w=>'<span>'+safe(w)+'</span>').join('<b>→</b>')+'</div>'+wordButtons(p.options,'word',s.path);
 }else if(k==='rhyme'){
  clue=title('Rhyme baskets')+' · '+s.done.length+'/'+p.tiles.length+' floating words';
  html='<div class="word-grid river-fleet">'+p.tiles.map(w=>btn(w,'word',{word:w},'word-boat '+(completed(w)?'cleared':s.selected===w?'chosen':''),completed(w))).join('')+'</div><div class="baskets">'+p.buckets.map((b,i)=>'<div class="basket-dock">'+btn(b.anchor,'bucket',{i},'basket',false,'aria-label="Rhymes with '+safe(b.anchor)+'"')+'<small>'+b.words.filter(completed).length+'/'+b.words.length+'</small></div>').join('')+'</div>';
 }else if(['compound','opposite','synonym'].includes(k)){
  const instruction={compound:'Form a compound word',opposite:'Find the opposite',synonym:'Find the similar meaning'}[k];
  clue=title(instruction)+' · '+s.done.length+'/'+p.pairs.length;
  html='<div class="pair-grid"><div>'+p.left.map(w=>btn(w,'left',{word:w},completed(w)?'cleared':s.selected===w?'chosen':'',completed(w))).join('')+'</div><span class="pair-bridge">↔</span><div>'+p.right.map(w=>btn(w,'right',{word:w},p.pairs.some(([a,b])=>b===w&&completed(a))?'cleared':'',p.pairs.some(([a,b])=>b===w&&completed(a)))).join('')+'</div></div>';
 }else if(k==='syllable'){
  clue=title('Join word chunks')+' · '+s.done.length+'/'+p.pairs.length;
  html='<div class="word-grid syllables">'+p.tiles.map(t=>btn(t.text,'tile',{i:t.id},s.used.includes(t.id)?'cleared':s.path.includes(t.id)?'chosen':'',s.used.includes(t.id))).join('')+'</div>'+ribbon(picked())+chips(s.done.map(i=>p.pairs[i].join('')));
 }else if(k==='vowels'){
  clue=title(p.theme)+' · Restore vowels '+Math.min(s.round+1,p.words.length)+'/'+p.words.length;
  const current=p.words[s.round]||p.words.at(-1);let j=0;
  html='<div class="large-word">'+[...current].map(c=>'<span class="'+('AEIOU'.includes(c)?'gap':'')+'">'+('AEIOU'.includes(c)?(s.typed[j++]||'·'):c)+'</span>').join('')+'</div><div class="rack">'+[...'AEIOU'].map(c=>btn(c,'vowel',{word:c},'letter')).join('')+'</div>'+chips(p.words.slice(0,s.round));
 }else if(k==='swaps'){
  clue=title(p.theme)+' · Untangle '+Math.min(s.round+1,p.targets.length)+'/'+p.targets.length;
  html='<div class="swap-count">Tap two adjacent letters to swap.</div>'+letterBoard(s.tiles,'swap-rack')+chips(p.targets.slice(0,s.round))+'<div class="subtle">'+s.turns+' moves</div>';
 }else if(k==='code'){
  clue=title(p.theme)+' · Turn the cipher wheel';
  html='<div class="cipher-label">Encoded</div><div class="cipher">'+safe(p.cipher)+'</div><div class="cipher-label">Decoded</div><div class="cipher decoded">'+safe(caesar(p.cipher,s.shift))+'</div><div class="dial">'+btn('−','turn',{delta:-1})+'<div><strong>'+s.shift+'</strong><small>Alphabet shift</small></div>'+btn('+','turn',{delta:1})+'</div>';
 }else if(k==='sentence'){
  clue=title(p.theme)+' · Rebuild the sentence';
  html='<div class="sentence-preview">'+safe(picked()||'Tap the words in sentence order…')+'</div><div class="word-grid">'+p.tiles.map((w,i)=>btn(w.word,'tile',{i},s.path.includes(i)?'cleared':'',s.path.includes(i))).join('')+'</div>';
 }else if(k==='alpha'){
  clue=title(p.theme)+' · Alphabetical picnic '+s.path.length+'/'+p.target.length;
  html='<div class="stone-path alphabet">'+s.path.map(w=>'<span>'+safe(w)+'</span>').join('')+'</div>'+wordButtons(p.tiles,'word',s.path);
 }else if(k==='groups'){
  clue=title('Find four sets of four')+' · '+s.done.length+'/4 families';
  html='<div class="word-grid groups">'+p.tiles.map((w,i)=>{const done=s.done.find(j=>p.sets[j].words.includes(w));return btn(w,'tile',{i},done!==undefined?'cleared':s.path.includes(i)?'chosen':'',done!==undefined,done!==undefined?'style="--family:'+done+'"':'')}).join('')+'</div>'+chips(s.done.map(j=>p.sets[j].theme));
 }else if(k==='domino'){
  clue=title('Cloudpost chain')+' · Link '+s.path.length+'/'+p.path.length+' words';
  html='<div class="stone-path domino">'+s.path.map(w=>'<span>'+safe(w.slice(0,-1))+'<b>'+safe(w.at(-1))+'</b></span>').join('<b>→</b>')+'</div>'+wordButtons(p.tiles,'word',s.path);
 }else if(k==='remove'){
  const [from,to]=p.pairs[s.round]||p.pairs.at(-1);clue=title('Reveal '+to)+' · '+Math.min(s.round+1,p.pairs.length)+'/'+p.pairs.length;
  html='<div class="subtle">Tap the one extra letter</div>'+letterBoard([...from],'remove-rack')+chips(p.pairs.slice(0,s.round).map(x=>x[1]));
 }else if(k==='insert'){
  const [from,to]=p.pairs[s.round]||p.pairs.at(-1);clue=title('Build '+to)+' · '+Math.min(s.round+1,p.pairs.length)+'/'+p.pairs.length;
  const letters=[...new Set([...[...to].filter(c=>!from.includes(c)),...[...to],...'AETR'])].sort();
  html='<div class="insert-row">'+range(from.length+1).map(i=>btn('+','gap',{i},'gap-button')+(i<from.length?'<span>'+from[i]+'</span>':'')).join('')+'</div><div class="rack insert-letters">'+letters.map(c=>btn(c,'letter',{word:c},'letter '+(s.selected===c?'chosen':''))).join('')+'</div>'+chips(p.pairs.slice(0,s.round).map(x=>x[1]));
 }else if(k==='loom'){
  clue=title(p.theme)+' · Weave '+s.done.length+'/'+p.targets.length+' words';
  html=ribbon(picked())+'<div class="loom" style="--columns:'+p.columns.length+'">'+p.columns.map((col,i)=>'<div>'+col.map((c,j)=>{const id=i*3+j;return btn(c,'tile',{i:id},'letter '+(s.used.includes(id)?'cleared':s.path.includes(id)?'chosen':''),s.used.includes(id))}).join('')+'</div>').join('')+'</div>'+chips(s.done);
 }
 return {clue,html}
}
function render(){
 $('#jump').textContent='Level '+(index+1)+' / '+COUNT;
 if(finished(p,k,s))completeLevels.add(index);
 $('#record').textContent='★ '+completeLevels.size;
 let {clue,html}=view();$('#clue').innerHTML=clue;$('#surface').innerHTML=html;drawTrace();
 const win=finished(p,k,s);
 $('#surface').classList.toggle('won',win);
 $('#message').textContent=win?'✨ Beautiful! Puzzle complete.':s.message||game.how;
 const submitKinds=['hex','search','wheel','cross','syllable','vowels','groups','loom'];
 const undoKinds=['hex','search','wheel','cross','syllable','vowels','sentence','ladder','domino','loom'];
 $('#actions').innerHTML=win?'<button data-ui="next" class="primary">Next puzzle ›</button><button data-ui="reset">Replay</button>':(submitKinds.includes(k)?'<button data-act="submit" class="primary">Check</button>':'')+(undoKinds.includes(k)?'<button data-act="undo">Undo</button>':'')+(['groups','sentence','wheel','cross','hex','search','vowels','syllable','loom'].includes(k)?'<button data-act="clear">Clear</button>':'')+'<button data-ui="hint" title="Get a free hint">Hint</button><button data-ui="reset">Restart</button>';
}
function dispatch(a,el,rerender=true){
 if(finished(p,k,s))return;
 const previous=s,n=move(p,k,s,a);
 if(n!==s){history.push(a);s=n;persist()}
 const won=finished(p,k,s);
 if(k==='rhyme'&&a.type==='bucket'&&s.done.length>previous.done.length)flyWord([...document.querySelectorAll('.word-boat')].find(b=>b.dataset.word===previous.selected),el,previous.selected);
 else if(['compound','opposite','synonym'].includes(k)&&a.type==='right'&&s.done.length>previous.done.length)flyWord([...document.querySelectorAll('[data-act=left]')].find(b=>b.dataset.word===previous.selected),el,previous.selected);
 else if(['ladder','alpha','domino'].includes(k)&&a.type==='word'&&s.path.length>previous.path.length)flyWord(el,$('.stone-path'),a.word);
 if(won)fx.emit('complete',el);
 else if(s.message&&s.message!==previous.message)fx.emit(s.turns>previous.turns?'match':'blocked',el);
 else if(n!==previous)fx.emit('select',el);
 if(rerender)render();else updateSelection();
 if(won||s.done.length>previous.done.length||s.turns>previous.turns&&s.message!==previous.message)feedback('match');
 else if(s.message&&s.message!==previous.message&&s.turns===previous.turns)feedback('blocked')
}
function updateSelection(){
 document.querySelectorAll('.trace [data-act=tile]').forEach(b=>{b.classList.toggle('chosen',s.path.includes(+b.dataset.i));b.setAttribute('aria-pressed',String(s.path.includes(+b.dataset.i)))});
 const preview=$('#preview');if(preview)preview.textContent=picked()||'···';drawTrace();
}
function hint(){
 if(k==='hex'||k==='search'){
  const i=p.targets.findIndex(w=>!s.done.includes(w));if(i>=0){dispatch({type:'clear'},null,false);dispatch({type:'tile',i:p.paths[i][0]},null);$('#message').textContent='Start at the highlighted letter.'}return;
 }
 let h=solutionActions(p,k);let correct;
 if(['wheel','cross','syllable','vowels','loom','groups'].includes(k)){
  let target=k==='wheel'?p.words.find(w=>!completed(w)):k==='cross'?p.words[s.cross]?.word:k==='syllable'?p.pairs.find((_,i)=>!completed(i))?.join(''):k==='vowels'?p.words[s.round]:k==='loom'?p.targets.find(w=>!completed(w)):p.sets.find((_,i)=>!completed(i))?.theme;
  $('#message').textContent=target?'Hint: '+(k==='groups'?'look for '+target:(k==='vowels'?'the word contains ': 'try ')+target.slice(0,Math.ceil(target.length/2))+'…'):'Try a different puzzle.';return;
 }
 if(k==='ladder'||k==='domino'){const next=p.path[s.path.length];correct=s.path.every((v,i)=>v===p.path[i])?next:null;$('#message').textContent=correct?'Try '+correct+' next.':'Undo toward the starting word.'}
 else if(k==='rhyme')$('#message').textContent='Try '+p.buckets.find(b=>b.words.some(w=>!completed(w)))?.words.find(w=>!completed(w))+' with its matching sound.';
 else if(['compound','opposite','synonym'].includes(k)){const pair=p.pairs.find(([w])=>!completed(w));$('#message').textContent='Try '+pair[0]+' with '+pair[1]+'.'}
 else if(k==='swaps')$('#message').textContent='The word begins with '+p.targets[s.round]?.[0]+'.';
 else if(k==='code')$('#message').textContent='The first word begins with '+p.answer[0]+'.';
 else if(k==='sentence')$('#message').textContent='The sentence starts with '+p.words.slice(0,3).join(' ')+'.';
 else if(k==='alpha')$('#message').textContent='Next: '+p.target[s.path.length]+'.';
 else if(k==='remove'||k==='insert'){const [from,to]=p.pairs[s.round];let i=0;while(from[i]===to[i]&&i<from.length)i++;$('#message').textContent='Look around position '+(i+1)+'.'}
}
function eventAction(b){const d=b.dataset;return {type:d.act,...(d.i!==undefined?{i:+d.i}:{}),...(d.word!==undefined?{word:d.word}:{}),...(d.delta!==undefined?{delta:+d.delta}:{})}}
body.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.act){if(b.closest('.trace')&&Date.now()<suppressClick)return;dispatch(eventAction(b),b)}
 else if(b.dataset.ui==='next')open(index+1);
 else if(b.dataset.ui==='reset'){history=[];completeLevels.delete(index);s=init(p,k);persist();render()}
 else if(b.dataset.ui==='hint')hint();
});
$('#prev').onclick=()=>open(index-1);$('#next').onclick=()=>open(index+1);$('#surprise').onclick=()=>open((index+1+Math.floor(Math.random()*(COUNT-1)))%COUNT);$('#daily').onclick=()=>open(Math.floor(Date.now()/86400000)%COUNT);
$('#jump').onclick=()=>{$('#levelNumber').value=index+1;$('#levelDialog').showModal()};
$('#levelDialog').addEventListener('close',()=>{if($('#levelDialog').returnValue==='go'){const v=+$('#levelNumber').value;if(Number.isInteger(v)&&v>=1&&v<=COUNT)open(v-1)}});
let drag=null,suppressClick=0;
function traceAt(x,y){const tile=document.elementFromPoint(x,y)?.closest('.trace [data-act=tile]');return tile&&!tile.disabled?tile:null}
function begin(kind,id,x,y){const tile=traceAt(x,y);if(!tile||finished(p,k,s))return false;
 drag={kind,id,startX:x,startY:y,last:+tile.dataset.i,moved:false};dispatch(eventAction(tile),tile,false);return true}
function advance(kind,id,x,y){if(!drag||drag.kind!==kind||drag.id!==id)return false;const d=drag;if(Math.hypot(x-d.startX,y-d.startY)>6)d.moved=true;const tile=traceAt(x,y);if(tile&&+tile.dataset.i!==d.last){d.last=+tile.dataset.i;dispatch(eventAction(tile),tile,false)}return true}
function end(kind,id,cancel=false){if(!drag||drag.kind!==kind||drag.id!==id)return false;const d=drag;drag=null;suppressClick=Date.now()+500;
 if(cancel){dispatch({type:'clear'},null,false);render()}else if(d.moved&&s.path.length>=2)dispatch({type:'submit'},$('#surface'));else render();return true}
const surf=$('#surface');
surf.addEventListener('touchstart',e=>{if(drag)return;const t=e.changedTouches[0];if(begin('touch',t.identifier,t.clientX,t.clientY))e.preventDefault()},{passive:false});
surf.addEventListener('touchmove',e=>{for(const t of e.changedTouches)if(advance('touch',t.identifier,t.clientX,t.clientY)){e.preventDefault();break}},{passive:false});
window.addEventListener('touchend',e=>{for(const t of e.changedTouches)if(end('touch',t.identifier)){e.preventDefault();break}},{passive:false});
window.addEventListener('touchcancel',e=>{for(const t of e.changedTouches)if(end('touch',t.identifier,true)){e.preventDefault();break}},{passive:false});
surf.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0||drag)return;if(begin('pointer',e.pointerId,e.clientX,e.clientY)){e.preventDefault();surf.setPointerCapture?.(e.pointerId)}});
surf.addEventListener('pointermove',e=>{if(advance('pointer',e.pointerId,e.clientX,e.clientY))e.preventDefault()});
surf.addEventListener('pointerup',e=>{end('pointer',e.pointerId)});surf.addEventListener('pointercancel',e=>{end('pointer',e.pointerId,true)});surf.addEventListener('lostpointercapture',e=>{end('pointer',e.pointerId,true)});
window.addEventListener('blur',()=>{if(drag)end(drag.kind,drag.id,true)});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#surface'))e.preventDefault()});
open(index);
