import {GAMES,processes} from './content.mjs';import {init,move,judge,unitCosts} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const game=GAMES.find(g=>g.id===document.body.dataset.game);if(!game)throw Error('Unknown game');
const {kind,rounds}=game,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.title=game.name+' · Little Joy Arcade';document.documentElement.style.setProperty('--accent',game.theme[0]);document.documentElement.style.setProperty('--deep',game.theme[1]);
const key='lja:'+game.id+':v1';let progress={level:0,solved:[]};try{const x=JSON.parse(localStorage.getItem(key));if(x&&Number.isInteger(x.level)&&x.level>=0&&x.level<rounds.length&&Array.isArray(x.solved))progress={level:x.level,solved:x.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<rounds.length)}}catch{}
let r=rounds[progress.level],s=init(r,kind),won=false;const effects=createEffects({host:$('header')});
const btn=(label,type,i,extra='',selected=false,body=null)=>'<button type="button" class="tile'+(selected?' selected':'')+'" data-act="'+type+'" '+(i!==undefined?'data-i="'+i+'"':'')+' '+extra+' aria-pressed="'+(selected?'true':'false')+'">'+(body??esc(label))+'</button>';
$('header .identity').innerHTML='<span class="icon">'+game.icon+'</span><div><h1>'+esc(game.name)+'</h1><small>'+esc(game.tagline)+'</small></div>';$('#help').onclick=()=>$('#rules').showModal();$('#rules p').textContent=game.rules;
const msg=t=>$('#feedback').textContent=t,prompt=()=>'<div class="prompt">'+esc(r.prompt)+'</div>',row=(a,cls='choices')=>'<div class="'+cls+'">'+a.join('')+'</div>';
const slot=(label,g,opts)=>'<div class="slot"><label>'+esc(label)+'</label><div class="slot-options">'+opts.map((v,i)=>btn(v,'slot',i,'data-g="'+g+'"',s.slots[g]===i)).join('')+'</div></div>';
const pad=()=>'<div class="digit-pad">'+Array.from({length:10},(_,i)=>btn(i,'digit',i)).join('')+btn('⌫','back')+'</div>';
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const actions=['Pack 🎒','Water 💧','Deliver 📮','Skip →'];
function cylinder(){const y=108-r.amount*.85;return '<svg class="cylinder" role="img" aria-label="Graduated cylinder with liquid meniscus and five-milliliter ticks" viewBox="0 0 260 125"><path d="M98 '+(y-4)+'Q130 '+(y+4)+' 162 '+(y-4)+'V108Q162 114 156 114H104Q98 114 98 108Z" fill="#7dc6d4" stroke="#b6eee7" stroke-width="1.5"/><path d="M98 16V108Q98 115 106 115H154Q162 115 162 108V16" stroke="#e8f7f4" stroke-width="2" fill="none"/><text x="130" y="12" text-anchor="middle" font-size="10" fill="#fff">mL</text>'+Array.from({length:21},(_,i)=>{const v=i*5,t=108-v*.85;return '<path d="M162 '+t+'H'+(i%2===0?178:171)+'" stroke="#eef7f1" stroke-width="1.2"/>'+(v%20===0?'<text x="181" y="'+(t+3)+'" font-size="9" fill="#fff">'+v+'</text>':'')}).join('')+'<path d="M91 '+y+'h7" stroke="#ffd899" stroke-width="1.3" stroke-dasharray="2 2"/></svg>'}
function rockPicture(){const colors=['#b08a66','#879e83','#a99c84','#a7aab0','#bc8978'];return '<div class="rock-picture" style="--n:'+r.layers.length+';--height:'+(100*r.cross/r.layers.length)+'%">'+r.layers.slice().reverse().map((x,i)=>'<div style="background:'+colors[i%colors.length]+'"><b>'+x+'</b></div>').join('')+'<span class="intrusion">X</span></div>'}
function render(){let html=prompt();
 switch(kind){
 case'evidence':
  html+='<div class="wordline claim">Claim: '+esc(r.claim)+'</div>'+row(r.lines.map((v,i)=>btn(v,'pick',i,'',s.pick.includes(i))),'choices note-cards')+'<div class="meter">'+s.pick.length+'/2 evidence notes</div>';break;
 case'context':case'idiom':
  html+='<div class="wordline passage">'+esc(r.passage)+'</div><div class="slots reading-slots">'+slot('Meaning',0,r.groups[0])+slot(kind==='context'?'Clue':'Action',1,r.groups[1])+'</div>';break;
 case'boundary':{
  const chars=[...r.text];html+='<div class="boundary-letters">'+chars.map((x,i)=>i===chars.length-1?'<span>'+x+'</span>':btn(x,'pick',i,'aria-label="Space after '+x+' at position '+(i+1)+'"',s.pick.includes(i),esc(x)+(s.pick.includes(i)?'<small>│</small>':''))).join('')+'</div><div class="wordline">'+esc(chars.map((x,i)=>x+(s.pick.includes(i)?' ':'')).join(''))+'</div>';break}
 case'typing':
  html+='<div class="dispatch"><b>'+esc(r.text.slice(0,s.text.length))+'</b><span>'+esc(r.text.slice(s.text.length))+'</span></div><div class="meter">'+s.text.length+'/'+r.text.length+' · corrections '+s.mistakes+'</div><div class="typing-keys">'+['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(line=>'<div>'+[...line].map(x=>btn(x,'letter',undefined,'data-value="'+x+'"')).join('')+'</div>').join('')+'</div><div class="typing-bottom">'+btn('SPACE','letter',undefined,'data-value=" "')+btn('⌫','back')+'</div>';break;
 case'transit':
  html+='<div class="transit-limit">Leave ≥ '+clock(r.earliest)+' · transfer ≥ '+r.transfer+' min · arrive ≤ '+clock(r.deadline)+'</div><div class="transit-grid">'+[r.a,r.b].map((leg,g)=>'<div><b>Leg '+(g+1)+'</b>'+leg.map(([a,b],i)=>btn(clock(a)+' → '+clock(b),'slot',i,'data-g="'+g+'"',s.slots[g]===i)).join('')+'</div>').join('')+'</div>';break;
 case'prices':{
  const costs=[...new Set(unitCosts(r))].sort((a,b)=>a-b);html+='<div class="package-cards">'+r.options.map(([q,t],i)=>btn('', 'package',i,'aria-label="Package '+(i+1)+'"',s.row===i,'<small>Pack '+String.fromCharCode(65+i)+'</small><b>'+q+' items</b><span>'+t+' coins</span>')).join('')+'</div><div class="meter">Coins per item:</div>'+row(costs.map(v=>btn(v,'price',v,'',s.value===v)),'choices cards');break}
 case'audit':
  html+='<div class="audit-table"><b>Quantity</b><b>× unit cost</b><b>Recorded</b>'+r.rows.map(([q,v,t],i)=>btn('', 'row',i,'aria-label="Row '+(i+1)+'"',s.row===i,'<span>'+q+'</span><span>'+v+'</span><b>'+t+'</b>')).join('')+'</div><div class="meter">Correct total: '+(s.number||'?')+'</div>'+pad();break;
 case'liquid':html+=cylinder()+'<div class="meter">Volume: '+(s.number||'?')+' mL</div>'+pad();break;
 case'control':
  html+='<div class="trial-cards">'+r.trials.map((vs,i)=>btn('', 'pick',i,'aria-label="Trial '+(i+1)+'"',s.pick.includes(i),'<b>Trial '+String.fromCharCode(65+i)+'</b>'+vs.map((v,j)=>'<span class="'+(j===r.factor?'test-factor':'')+'">'+esc(r.labels[j])+': '+esc(v)+'</span>').join(''))).join('')+'</div><div class="meter">'+s.pick.length+'/2 trials · test '+esc(r.labels[r.factor])+'</div>';break;
 case'food':
  html+='<div class="wordline orbit-order">'+(s.pick.length?s.pick.map(i=>'<span>'+esc(r.options[i])+'</span>').join(' → '):'Producer → consumers')+'</div>'+row(r.options.map((v,i)=>btn(v,'pick',i,'',s.pick.includes(i))),'choices cards');break;
 case'rocks':
  html+=rockPicture()+'<div class="wordline orbit-order">'+(s.pick.length?s.pick.map(i=>[...r.layers,'X'][i]).join(' → '):'Oldest → youngest')+'</div>'+row([...r.layers,'X'].map((v,i)=>btn(v,'pick',i,'',s.pick.includes(i))),'choices cards');break;
 case'moon':{
  const labels=['E','NE','N','NW','W','SW','S','SE'],ordered=[3,2,1,4,-1,0,5,6,7];html+='<div class="moon-board">'+ordered.map(i=>i===-1?'<div class="earth">🌍</div>':btn('◯','moon',i,'aria-label="Orbit position '+labels[i]+'"',s.value===i,'<span>◯</span><small>'+labels[i]+'</small>')).join('')+'</div><div class="meter">Counterclockwise ↺ · Sunlight comes from right ☀️</div>';break}
 case'atom':
  html+='<div class="formula atom-label"><small>'+'A '+r.a+' · Z '+r.z+'</small> '+esc(r.name)+'</div><div class="answer-fields">'+['Protons','Neutrons','Electrons'].map((label,i)=>'<div><label>'+label+'</label>'+btn(s.values[i]||'·','field',i,'aria-label="'+label+'"',s.field===i)+'</div>').join('')+'</div>'+pad();break;
 case'errands':
  if(!s.phase)html+='<div class="errand-plans">'+r.plans.map(([cue,i])=>'<div><span>'+cue+'</span><b>'+actions[i]+'</b></div>').join('')+'</div>'+btn('Hide plans and start','hide');
  else html+='<div class="large-value">'+(s.pos<r.deck.length?r.deck[s.pos]:'✓')+'</div><div class="meter">'+s.pos+'/'+r.deck.length+' cues completed</div>'+row(actions.map((v,i)=>btn(v,'action',i)))+btn('Peek & restart','peek');break;
 case'phase':
  html+='<div class="phase-rows">'+r.pairs.map(([a,b],g)=>'<div><b>'+a.toUpperCase()+' → '+b.toUpperCase()+'</b>'+row(processes.map((v,i)=>btn(v,'slot',i,'data-g="'+g+'"',s.slots[g]===i)),'choices cards')+'</div>').join('')+'</div>';break;
 }
 $('#board').innerHTML=html;$('#level').textContent=(progress.level+1)+'/'+rounds.length;$('#count').textContent=progress.solved.length+' ★';$('#check').disabled=won;$('#next').hidden=!won;$('#clear').disabled=won}
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
function load(i){progress.level=i;r=rounds[i];s=init(r,kind);won=false;save();msg(game.rules);render()}
function update(a,el){if(won)return;const n=move(r,kind,s,a);if(n===s){msg(kind==='errands'?'That is not the remembered action for this cue.':'That move is unavailable.');effects.emit('blocked',el);return}const wrong=kind==='typing'&&n.mistakes>s.mistakes,focused=document.activeElement===el,ds=el?.dataset,rect=el?.getBoundingClientRect(),ident=ds?.act?{...ds}:null;s=n;msg(wrong?'Try the next displayed letter.':'');render();if(focused&&ident){const q=[...$('#board').querySelectorAll('[data-act]')].find(x=>Object.entries(ident).every(([k,v])=>x.dataset[k]===v));q?.focus({preventScroll:true})}effects.emit(wrong?'blocked':'select',rect?{x:rect.x+rect.width/2,y:rect.y+rect.height/2}:el,{particles:wrong})}
$('#board').onclick=e=>{const el=e.target.closest('[data-act]');if(el)update({type:el.dataset.act,i:Number(el.dataset.i),g:Number(el.dataset.g),value:el.dataset.value},el)};
$('#check').onclick=()=>{if(won)return;const ans=judge(r,kind,s);if(ans.ok){won=true;if(!progress.solved.includes(progress.level))progress.solved.push(progress.level);save();msg(progress.solved.length===rounds.length?'Excellent! All puzzles solved.':'Well done! Puzzle solved.');render();effects.emit('complete',$('#board'))}else{msg(ans.why);effects.emit('blocked',$('#check'))}};
$('#clear').onclick=()=>{s=init(r,kind);msg(game.rules);render()};$('#next').onclick=()=>load((progress.level+1)%rounds.length);$('#prev-level').onclick=()=>load((progress.level-1+rounds.length)%rounds.length);$('#next-level').onclick=()=>load((progress.level+1)%rounds.length);
window.addEventListener('keydown',e=>{if(won||$('#rules').open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||e.ctrlKey||e.metaKey||e.altKey)return;if(kind==='typing'&&/^[a-z ]$/i.test(e.key)){e.preventDefault();update({type:'letter',value:e.key.toUpperCase()},$('#board'))}else if(['audit','liquid','atom'].includes(kind)&&/^\d$/.test(e.key)){e.preventDefault();update({type:'digit',i:Number(e.key)},$('#board'))}else if(['typing','audit','liquid','atom'].includes(kind)&&e.key==='Backspace'){e.preventDefault();update({type:'back'},$('#board'))}else if(e.key==='Enter'&&e.target===document.body){e.preventDefault();$('#check').click()}});
msg(game.rules);render();
