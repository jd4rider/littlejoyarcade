import {GAMES,spanish} from './content.mjs';
import {init,move,judge,spell,railDecode} from './engine.mjs';
import {createEffects} from '../_effects/effects.mjs?v=1';
const game=GAMES.find(g=>g.id===document.body.dataset.game);if(!game)throw Error('Unknown game');
const {kind,rounds}=game,$=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
document.title=game.name+' · Little Joy Arcade';document.documentElement.style.setProperty('--accent',game.theme[0]);document.documentElement.style.setProperty('--deep',game.theme[1]);
const key='lja:'+game.id+':v1';let progress={level:0,solved:[]};try{const x=JSON.parse(localStorage.getItem(key));if(x&&Number.isInteger(x.level)&&x.level>=0&&x.level<rounds.length&&Array.isArray(x.solved))progress={level:x.level,solved:x.solved.filter(i=>Number.isInteger(i)&&i>=0&&i<rounds.length)}}catch{}
let r=rounds[progress.level],s=init(r,kind),won=false;const effects=createEffects({host:$('header')});
const btn=(label,type,i,extra='',selected=false,body=null)=>'<button type="button" class="tile'+(selected?' selected':'')+'" data-act="'+type+'" '+(i!==undefined?'data-i="'+i+'"':'')+' '+extra+' aria-pressed="'+(selected?'true':'false')+'">'+(body??esc(label))+'</button>';
$('header .identity').innerHTML='<span class="icon">'+game.icon+'</span><div><h1>'+esc(game.name)+'</h1><small>'+esc(game.tagline)+'</small></div>';$('#help').onclick=()=>$('#rules').showModal();$('#rules p').textContent=game.rules;if(kind==='spanish'){$('#rules p').insertAdjacentHTML('afterend','<div class="spanish-reference">'+spanish.slice(1).map((word,i)=>'<span><b>'+(i+1)+'</b> '+esc(word)+'</span>').join('')+'</div>')}
const msg=t=>$('#feedback').textContent=t, prompt=()=>'<div class="prompt">'+esc(r.prompt)+'</div>',row=(a,cls='choices')=>'<div class="'+cls+'">'+a.join('')+'</div>';
const capitalize=x=>x[0].toUpperCase()+x.slice(1);
const slot=(label,g,opts)=>'<div class="slot"><label>'+esc(label)+'</label><div class="slot-options">'+opts.map((v,i)=>btn(v,'slot',i,'data-g="'+g+'"',s.slots[g]===i)).join('')+'</div></div>';
const stepper=(label,i,v)=>'<div class="stepper"><b>'+esc(label)+'</b>'+btn('−','step',i,'data-delta="-1" aria-label="Decrease '+esc(label)+'"')+'<strong>'+v+'</strong>'+btn('+','step',i,'data-delta="1" aria-label="Increase '+esc(label)+'"')+'</div>';
const pad=()=>'<div class="digit-pad">'+Array.from({length:10},(_,i)=>btn(i,'digit',i)).join('')+btn('⌫','back')+'</div>';
const slotsPreview=()=>r.groups.map((a,i)=>s.slots[i]>=0?a[s.slots[i]]:'___');
const clock=(h,m)=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
const shift=o=>(o>=0?'+':'−')+clock(Math.floor(Math.abs(o)/60),Math.abs(o)%60);
function graph(){
 const maxX=Math.max(...r.points.map(p=>p[0])),maxY=Math.max(...r.points.map(p=>p[1]))||1,xy=([x,y])=>[30+x/maxX*216,99-y/maxY*75],pts=r.points.map(xy),q=pts[r.interval],p=pts[r.interval+1];
 return '<svg class="distance-plot" role="img" aria-label="Distance versus time graph, highlighted interval from '+r.points[r.interval][0]+' to '+r.points[r.interval+1][0]+' hours" viewBox="0 0 270 126"><path d="M30 12V99H256" stroke="#dce6e8" fill="none"/><text x="3" y="12" font-size="10" fill="#dce6e8">km</text><text x="250" y="113" font-size="10" fill="#dce6e8">h</text>'+pts.map(([x,y])=>'<path d="M'+x+' 99V'+y+'H30" stroke="#ffffff22" stroke-dasharray="3 3" fill="none"/>').join('')+'<polyline points="'+pts.map(([x,y])=>x+','+y).join(' ')+'" stroke="#8bc5cf" stroke-width="2" fill="none"/><path d="M'+q[0]+' '+q[1]+'L'+p[0]+' '+p[1]+'" stroke="#ffd48b" stroke-width="4" fill="none"/>'+pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#fff5d3"/><text x="'+clampText(x)+'" y="'+Math.max(15,y-7)+'" font-size="10" text-anchor="middle" fill="#fff">'+r.points[i].join(',')+'</text>').join('')+'</svg>';
}
const clampText=x=>Math.min(240,Math.max(38,x));
function ruler(){
 const x=v=>12+v*27;return '<svg class="map-ruler" viewBox="0 0 270 66" role="img" aria-label="Map ruler from '+r.start+' to '+r.end+' units"><path d="M12 37H255" stroke="#cceccf" stroke-width="2"/>'+Array.from({length:10},(_,v)=>'<path d="M'+x(v)+' 30V43" stroke="#cceccf"/><text x="'+x(v)+'" y="57" text-anchor="middle" font-size="11" fill="#fff">'+v+'</text>').join('')+'<path d="M'+x(r.start)+' 26H'+x(r.end)+'" stroke="#ffca8a" stroke-width="5" stroke-linecap="round"/><circle cx="'+x(r.start)+'" cy="26" r="6" fill="#f6d08c"/><circle cx="'+x(r.end)+'" cy="26" r="6" fill="#a9d9ac"/></svg>';
}
function render(){let html=prompt();
 switch(kind){
 case'silent':html+='<div class="letter-rack">'+[...r.word].map((v,i)=>btn(v,'pick',i,('aeiou'.includes(v)?'disabled aria-label="Vowel '+v+'"':'aria-label="Consonant '+v+' position '+(i+1)+'"'),s.pick.includes(i))).join('')+'</div><div class="meter">Silent consonants selected: '+s.pick.length+'</div>';break;
 case'degrees':html+='<div class="wordline degree-word">'+esc(r.word)+'</div><div class="slots">'+slot('Compare',0,r.groups[0])+slot('Highest',1,r.groups[1])+'</div>';break;
 case'suffix':{
  const opts=[['keep','Keep'],['double','Double last'],['drop-e','Drop e'],['ie-y','ie → y'],['y-i','y → i']];html+='<div class="wordline degree-word">'+esc(r.word)+' + '+esc(r.suffix)+'</div>'+row(opts.map(([id,label])=>btn(label,'operation',undefined,'data-value="'+id+'"',s.operation===id)),'choices cards')+'<div class="wordline result">'+(s.operation?esc(spell(r.word,r.suffix,s.operation)):'Your word')+'</div>';break}
 case'passive':{let p=slotsPreview();html+='<div class="wordline">'+esc(r.active)+'</div><div class="wordline result">'+esc(p[0]==='___'?'___':capitalize(p[0]))+' '+esc(p[1])+' by '+esc(p[2])+'.</div><div class="slots">'+slot('New subject',0,r.groups[0])+slot('Verb',1,r.groups[1])+slot('Agent',2,r.groups[2])+'</div>';break}
 case'question':{let p=slotsPreview();html+='<div class="wordline">'+esc(r.active)+'</div><div class="wordline result">'+esc(p[0])+' '+esc(r.subject)+' '+esc(p[1])+'?</div><div class="slots">'+slot('Auxiliary',0,r.groups[0])+slot('Verb phrase',1,r.groups[1])+'</div>';break}
 case'capital':html+='<div class="capital-tokens">'+r.tokens.map((t,i)=>btn(s.pick.includes(i)?capitalize(t):t,'pick',i,'',s.pick.includes(i))).join('')+'</div><div class="wordline">'+r.tokens.map((t,i)=>esc(s.pick.includes(i)?capitalize(t):t)).join(' ')+'</div>';break;
 case'rail':{
  const lengths=[...s.rail,r.n-s.rail[0]-s.rail[1]],decoded=railDecode(r.cipher,lengths);
  html+='<div class="wordline code">'+r.cipher+'</div><div class="meter">Path: 1 → 2 → 3 → 2 → repeat</div>'+stepper('Rail 1 letters',0,lengths[0])+stepper('Rail 2 letters',1,lengths[1])+'<div class="wordline code">Rail 3: '+lengths[2]+' · '+esc(decoded)+'</div>';break}
 case'spanish':html+='<div class="steppers">'+r.items.map((x,i)=>stepper(x+' '+r.words[i],i,s.values[i])).join('')+'</div><div class="wordline">Cart: '+s.values.map((x,i)=>r.items[i]+' × '+x).join(' · ')+'</div>';break;
 case'graph':html+=graph()+'<div class="meter">'+r.points[r.interval][0]+'–'+r.points[r.interval+1][0]+' hours · speed '+(s.number||'?')+' km/h</div>'+pad();break;
 case'percent':html+='<div class="money-pass"><span>Original</span><b>'+r.amount+' coins</b><strong>'+r.pct+'% '+r.type.toUpperCase()+'</strong></div><div class="wordline result">New price: '+(s.number||'?')+' coins</div>'+pad();break;
 case'power':{
  const base=r.missing==='base'?s.value:r.base,exp=r.missing==='exp'?s.value:r.exp;
  html+='<div class="power-display">'+(base<0?'?':base)+'<sup>'+(exp<0?'?':exp)+'</sup> = '+r.target+'</div><div class="wordline">'+(base>0&&exp>0?Array(exp).fill(base).join(' × ')+' = '+base**exp:'Choose the missing '+r.missing)+'</div>'+row(Array.from({length:8},(_,i)=>btn(i+1,'value',i+1,'',s.value===i+1)),'choices cards');break}
 case'zone':
  html+='<div class="zone-info">'+clock(r.h,r.m)+' UTC'+shift(r.from)+' → UTC'+shift(r.to)+'</div><div class="zone-days">'+[-1,0,1].map((v,i)=>btn(['Previous day','Same day','Next day'][i],'zone',v,'data-g="0"',s.zone[0]===v)).join('')+'</div><div class="hour-grid">'+Array.from({length:24},(_,i)=>btn(String(i).padStart(2,'0'),'zone',i,'data-g="1" aria-label="Hour '+i+'"',s.zone[1]===i)).join('')+'</div><div class="minute-grid">'+[0,15,30,45].map(v=>btn(':'+String(v).padStart(2,'0'),'zone',v,'data-g="2" aria-label="Minute '+v+'"',s.zone[2]===v)).join('')+'</div><div class="meter">Destination: '+(s.zone[1]<0||s.zone[2]<0?'?':clock(s.zone[1],s.zone[2]))+'</div>';break;
 case'map':html+=ruler()+'<div class="meter">Scale: 1 map unit = '+r.scale+' km</div><div class="wordline result">Distance: '+(s.number||'?')+' km</div>'+pad();break;
 case'mult':html+='<div class="formula">'+r.a+' × '+r.b+'</div><div class="answer-fields">'+['Ones partial','Tens partial','Product'].map((v,i)=>'<div><label>'+v+'</label>'+btn(s.strings[i]||'·','field',i,'aria-label="'+v+'"',s.field===i)+'</div>').join('')+'</div>'+pad();break;
 case'fraction':html+='<div class="formula">'+r.a+'/'+r.b+' '+r.op+' '+r.c+'/'+r.d+'</div><div class="answer-fields fraction-fields">'+['LCD','Left numerator','Right numerator','Result numerator','Result denominator'].map((v,i)=>'<div><label>'+v+'</label>'+btn(s.strings[i]||'·','field',i,'aria-label="'+v+'"',s.field===i)+'</div>').join('')+'</div>'+pad();break;
 case'integer':{
  const next=r.steps[s.path.length],current=s.current;
  html+='<div class="wordline">At '+current+' · '+(next===undefined?'All moves completed':(next>0?'+':'')+next)+'</div><div class="integer-line">'+Array.from({length:21},(_,i)=>'<span class="'+(i-10===current?'here':'')+'">'+(i%5===0?i-10:'·')+'</span>').join('')+'</div><div class="integer-grid">'+Array.from({length:21},(_,i)=>btn(i-10,'point',i-10,'',false)).join('')+'</div><div class="wordline">Moves '+s.path.length+'/'+r.steps.length+' '+btn('Undo','undo')+'</div>';break}
 }
 $('#board').innerHTML=html;$('#level').textContent=(progress.level+1)+'/'+rounds.length;$('#count').textContent=progress.solved.length+' ★';$('#check').disabled=won;$('#next').hidden=!won;$('#clear').disabled=won}
function save(){try{localStorage.setItem(key,JSON.stringify(progress))}catch{}}
function load(i){progress.level=i;r=rounds[i];s=init(r,kind);won=false;save();msg(game.rules);render()}
function update(a,el){if(won)return;const n=move(r,kind,s,a);if(n===s){msg(kind==='integer'?'That is not the next signed position.':'That move is unavailable.');effects.emit('blocked',el);return}const focused=document.activeElement===el,ds=el?.dataset,rect=el?.getBoundingClientRect(),ident=ds?.act?{...ds}:null;s=n;msg('');render();if(focused&&ident){const q=[...$('#board').querySelectorAll('[data-act]')].find(x=>Object.entries(ident).every(([k,v])=>x.dataset[k]===v));q?.focus({preventScroll:true})}effects.emit('select',rect?{x:rect.x+rect.width/2,y:rect.y+rect.height/2}:el,{particles:false})}
$('#board').onclick=e=>{const el=e.target.closest('[data-act]');if(el)update({type:el.dataset.act,i:Number(el.dataset.i),g:Number(el.dataset.g),delta:Number(el.dataset.delta),value:el.dataset.value},el)};
$('#check').onclick=()=>{if(won)return;const ans=judge(r,kind,s);if(ans.ok){won=true;if(!progress.solved.includes(progress.level))progress.solved.push(progress.level);save();msg(progress.solved.length===rounds.length?'Excellent! All puzzles solved.':'Well done! Puzzle solved.');render();effects.emit('complete',$('#board'))}else{msg(ans.why);effects.emit('blocked',$('#check'))}};
$('#clear').onclick=()=>{s=init(r,kind);msg(game.rules);render()};$('#next').onclick=()=>load((progress.level+1)%rounds.length);$('#prev-level').onclick=()=>load((progress.level-1+rounds.length)%rounds.length);$('#next-level').onclick=()=>load((progress.level+1)%rounds.length);
window.addEventListener('keydown',e=>{if(won||$('#rules').open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||e.ctrlKey||e.metaKey||e.altKey)return;if(['graph','percent','map','mult','fraction'].includes(kind)&&/^\d$/.test(e.key)){e.preventDefault();update({type:'digit',i:Number(e.key)},$('#board'))}else if(['graph','percent','map','mult','fraction'].includes(kind)&&e.key==='Backspace'){e.preventDefault();update({type:'back'},$('#board'))}else if(e.key==='Enter'&&e.target===document.body){e.preventDefault();$('#check').click()}});
msg(game.rules);render();
