import {GAMES,braille} from './content.mjs';
import {init,move,judge,baseValue,weighted,tableTotals,keyQuestion,ceilGuarantee,dateKey} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const game=GAMES.find(g=>g.id===document.body.dataset.game);if(!game)throw Error('Unknown game');
const {kind,rounds}=game,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.title=game.name+' · Little Joy Arcade';document.documentElement.style.setProperty('--accent',game.theme[0]);document.documentElement.style.setProperty('--deep',game.theme[1]);
const key='lja:'+game.id+':v1';let progress={level:0,solved:[]};
try{const x=JSON.parse(localStorage.getItem(key));if(x&&Number.isInteger(x.level)&&x.level>=0&&x.level<rounds.length&&Array.isArray(x.solved))progress={level:x.level,solved:x.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<rounds.length)}}catch{}
let r=rounds[progress.level],s=init(r,kind),won=false;
const effects=createEffects({host:$('header')});
const btn=(label,type,i,extra='',selected=false,body=null)=>'<button type="button" class="tile'+(selected?' selected':'')+'" data-act="'+type+'" '+(i!==undefined?'data-i="'+i+'"':'')+' '+extra+' aria-pressed="'+(selected?'true':'false')+'">'+(body??esc(label))+'</button>';
$('header .identity').innerHTML='<span class="icon">'+game.icon+'</span><div><h1>'+esc(game.name)+'</h1><small>'+esc(game.tagline)+'</small></div>';
$('#help').onclick=()=>$('#rules').showModal();$('#rules p').textContent=game.rules;
$('#ref .reference').innerHTML=Object.entries(braille).map(([a,d])=>'<span><b>'+a+'</b> '+d.join('·')+'</span>').join('');
const message=t=>$('#feedback').textContent=t,prompt=()=>'<div class="prompt">'+esc(r.prompt)+'</div>',row=(a,cls='choices')=>'<div class="'+cls+'">'+a.join('')+'</div>';
const choices=(opts,act='pick')=>row(opts.map((v,i)=>btn(v,act,i,'',s.pick===i)));
const slot=(name,g,opts)=>'<div class="slot"><label>'+esc(name)+'</label><div class="slot-options">'+opts.map((x,i)=>btn(x,'slot',i,'data-g="'+g+'"',s.slots[g]===i)).join('')+'</div></div>';
const stepper=(label,n)=>'<div class="stepper"><b>'+esc(label)+'</b>'+btn('−','step',undefined,'data-delta="-1" aria-label="Decrease value"')+'<strong>'+n+'</strong>'+btn('+','step',undefined,'data-delta="1" aria-label="Increase value"')+'</div>';
const categories=['Simile','Metaphor','Personification','Literal'];
const roleNames=['Subject','Verb','Object'];
const formatStatement=([q,a,b])=>(q==='all'?'All':q==='no'?'No':'Some')+' '+a+' are '+b+'.';
const monthNames=['January','February','March','April','May','June','July','August','September','October','November','December'];
function render(){let html=prompt();
 switch(kind){
 case'shapes':
  html+='<div class="shape-board" aria-label="'+esc(r.profile.join(', '))+'">'+r.profile.map(p=>'<span class="'+p+'"></span>').join('')+'</div><div class="meter">Tall ↑ · short — · drop ↓</div>'+choices(r.options);break;
 case'pig':
  html+='<div class="splitrack">'+[...r.word].map((v,i)=>btn(v,'split',i,'aria-label="Split before '+esc(v)+' at '+(i+1)+'"',s.split===i)).join('')+'</div><div class="wordline">'+(s.split<0?'Select a split before a letter':esc(r.word.slice(s.split)+' · '+r.word.slice(0,s.split)))+'</div>'+row(['ay','way'].map(v=>btn(v,'suffix',undefined,'data-value="'+v+'"',s.suffix===v)))+'<div class="wordline result">'+(s.split>=0&&s.suffix?esc(r.word.slice(s.split)+r.word.slice(0,s.split)+s.suffix):'Result appears here')+'</div>';break;
 case'stress':
  html+='<div class="slots stress">'+r.lines.map((line,i)=>'<div><p>'+esc(line)+'</p><div class="slot-options">'+r.parts.map((part,j)=>btn(s.slots[i]===j?'★ '+part:part,'slot',j,'data-g="'+i+'"',s.slots[i]===j)).join('')+'</div></div>').join('')+'</div>';break;
 case'syntax':
  html+=row(roleNames.map((v,i)=>btn(v+' '+(s.slots[i]>=0?'✓':''),'role',i,'',s.active===i)),'choices cards')+'<div class="wordtokens">'+r.tokens.map((v,i)=>{const j=s.slots.indexOf(i);return btn(v,'token',i,'aria-label="'+esc(v)+(j>=0?' marked '+roleNames[j]:'')+'"',j>=0,esc(v)+(j>=0?'<small>'+roleNames[j]+'</small>':''))}).join('')+'</div>';break;
 case'articles':case'figure':{
  const names=kind==='articles'?['A','AN']:categories;
  html+=row(r.options.map((v,i)=>btn(v+(s.slots[i]>=0?' · '+names[s.slots[i]]:''),'card',i,'',s.active===i)),kind==='figure'?'sentence-cards':'choices')+row(names.map((v,i)=>btn(v,'bucket',i,'aria-label="Assign '+v+'"')),'choices buckets')+'<div class="meter">'+s.slots.filter(i=>i>=0).length+' / '+r.options.length+' assigned</div>';break}
 case'pronouns':html+='<div class="slots pronouns">'+r.references.map((x,i)=>slot(x,i,r.options)).join('')+'</div>';break;
 case'braille':
  html+='<div class="braille-cells">'+[...r.word].map((letter,g)=>'<div class="braille-cell"><b>'+letter+'</b><div class="dots">'+[1,4,2,5,3,6].map(i=>btn(i,'dot',i,'data-g="'+g+'" aria-label="Letter '+letter+' dot '+i+'"',s.dots[g].includes(i))).join('')+'</div></div>').join('')+'</div>'+btn('Reference key A–T','reference');break;
 case'date':{
  let days=new Date(Date.UTC(s.year,s.month+1,0)).getUTCDate(),first=new Date(Date.UTC(s.year,s.month,1)).getUTCDay(),start=new Date(r.start+'T00:00:00Z');
  html+='<div class="meter">'+r.start+' '+(r.offset>0?'+ ':'− ')+Math.abs(r.offset)+' days</div><div class="calendar-head">'+btn('‹','month',undefined,'data-delta="-1" aria-label="Previous month"')+'<strong>'+monthNames[s.month]+' '+s.year+'</strong>'+btn('›','month',undefined,'data-delta="1" aria-label="Next month"')+'</div><div class="calendar-grid">'+['S','M','T','W','T','F','S'].map(c=>'<b>'+c+'</b>').join('')+Array(first).fill('<span></span>').join('')+Array.from({length:days},(_,j)=>{const d=j+1,k=dateKey(s.year,s.month,d);return btn(d,'day',d,'aria-label="'+k+'" '+(k===r.start?'data-start="1"':''),s.date===k)}).join('')+'</div>';break}
 case'keys':
  html+='<div class="creature-traits">'+['wings','tail','spots','crest'].map(t=>'<span>'+esc(t)+' <b>'+(r.creature[t]?'✓ yes':'– no')+'</b></span>').join('')+'</div><div class="wordline">'+s.path.map(i=>i?'YES':'NO').join(' → ')+'</div><div class="key-question">'+esc(keyQuestion(s.path))+'</div>'+row([btn('No','branch',0),btn('Yes','branch',1),btn('↶ Back','undo')],'choices cards');break;
 case'family':
  html+='<div class="family-tree">'+r.tree.map(v=>'<span>'+esc(v)+'</span>').join('')+'</div>'+choices(r.options);break;
 case'holes':
  html+='<div class="beads">'+r.counts.map((x,i)=>'<div style="--shade:'+['#f0a8ad','#a3d6c4','#f8d18a','#b5b7ea'][i]+'"><span>'+['Rose','Mint','Gold','Lilac'][i]+'</span><b>'+x+'</b></div>').join('')+'</div><div class="meter">Guarantee '+r.goal+' of one color</div>'+stepper('Minimum draws',s.number);break;
 case'base':
  html+='<div class="base-places">'+s.values.map((v,i)=>'<div><b>'+r.base**(r.places-1-i)+'</b>'+btn(v,'field',i,'',s.field===i)+'</div>').join('')+'</div><div class="meter">Base '+r.base+' · value '+baseValue(r,s.values)+' / '+r.target+'</div>'+row(Array.from({length:r.base},(_,i)=>btn(i,'digit',i)),'choices cards');break;
 case'checksum':
  html+='<div class="check-digits">'+r.digits.map((d,i)=>'<div><b>'+d+'</b><small>× '+r.weights[i]+'</small><span>'+d*r.weights[i]+'</span></div>').join('')+'<div><b>'+(s.pick<0?'?':s.pick)+'</b><small>× 1</small><span>'+(s.pick<0?'?':s.pick)+'</span></div></div><div class="meter">Total: '+weighted(r)+' + '+(s.pick<0?'?':s.pick)+(s.pick>=0?' = '+(weighted(r)+s.pick):'')+'</div><div class="numpad">'+Array.from({length:10},(_,i)=>btn(i,'pick',i,'',s.pick===i)).join('')+'</div>';break;
 case'table':{
  const t=tableTotals(r.answer);
  html+='<div class="twoway"><span></span><b>'+esc(r.cols[0])+'</b><b>'+esc(r.cols[1])+'</b><b>Total</b>'+r.rows.map((label,y)=>'<b>'+esc(label)+'</b>'+[0,1].map(x=>{const i=y*2+x;return i===r.fixed?'<strong class="fixed">'+s.values[i]+'</strong>':btn(s.values[i],'field',i,'aria-label="'+esc(label)+' '+esc(r.cols[x])+'"',s.field===i)}).join('')+'<strong>'+t.row[y]+'</strong>').join('')+'<b>Total</b><strong>'+t.col[0]+'</strong><strong>'+t.col[1]+'</strong><strong>'+t.row.reduce((a,b)=>a+b,0)+'</strong></div>'+stepper('Selected cell',s.values[s.field]);break}
 case'syl':
  html+='<div class="premises">'+r.premises.map(p=>'<p>'+esc(formatStatement(p))+'</p>').join('')+'</div><div class="wordline">Claim: '+esc(formatStatement(r.query))+'</div>'+row(['Must be true','Cannot be true','Undetermined'].map((v,i)=>btn(v,'pick',i,'',s.pick===i)),'choices cards');break;
 }
 $('#board').innerHTML=html;$('#level').textContent=(progress.level+1)+'/'+rounds.length;$('#count').textContent=progress.solved.length+' ★';$('#check').disabled=won;$('#next').hidden=!won;$('#clear').disabled=won}
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
function load(i){progress.level=i;r=rounds[i];s=init(r,kind);won=false;save();message(game.rules);render()}
function update(a,el){if(won)return;if(a.type==='reference'){$('#ref').showModal();return}const n=move(r,kind,s,a);if(n===s){message('Select a card or role first.');effects.emit('blocked',el);return}const focused=document.activeElement===el,ds=el?.dataset,rect=el?.getBoundingClientRect(),ident=ds?.act?{...ds}:null;s=n;message('');render();if(focused&&ident){const next=[...$('#board').querySelectorAll('[data-act]')].find(q=>Object.entries(ident).every(([k,v])=>q.dataset[k]===v));next?.focus({preventScroll:true})}effects.emit('select',rect?{x:rect.x+rect.width/2,y:rect.y+rect.height/2}:el,{particles:false})}
$('#board').onclick=e=>{const el=e.target.closest('[data-act]');if(el)update({type:el.dataset.act,i:Number(el.dataset.i),g:Number(el.dataset.g),delta:Number(el.dataset.delta),value:el.dataset.value},el)};
$('#check').onclick=()=>{if(won)return;const ans=judge(r,kind,s);if(ans.ok){won=true;if(!progress.solved.includes(progress.level))progress.solved.push(progress.level);save();message(progress.solved.length===rounds.length?'Excellent! All puzzles solved.':'Well done! Puzzle solved.');render();effects.emit('complete',$('#board'))}else{message(ans.why);effects.emit('blocked',$('#check'))}};
$('#clear').onclick=()=>{s=init(r,kind);message(game.rules);render()};$('#next').onclick=()=>load((progress.level+1)%rounds.length);$('#prev-level').onclick=()=>load((progress.level-1+rounds.length)%rounds.length);$('#next-level').onclick=()=>load((progress.level+1)%rounds.length);
window.addEventListener('keydown',e=>{if(won||$('#rules').open||$('#ref').open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||e.ctrlKey||e.metaKey||e.altKey)return;if(kind==='base'&&/^\d$/.test(e.key)&&Number(e.key)<r.base){e.preventDefault();update({type:'digit',i:Number(e.key)},$('#board'))}else if(kind==='checksum'&&/^\d$/.test(e.key)){e.preventDefault();update({type:'pick',i:Number(e.key)},$('#board'))}else if(e.key==='Enter'&&e.target===document.body){e.preventDefault();$('#check').click()}});
message(game.rules);render();
