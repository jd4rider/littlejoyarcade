import {createEffects} from '../_effects/effects.mjs?fx=1';
import {boards,advance,bot,describeMove,range} from './boards.mjs';
import {cardGames,applyCard,cardHint,label,red} from './cards.mjs';
const root=document.querySelector('main'),copy=x=>JSON.parse(JSON.stringify(x));
const themes={"willow-breakthrough":["#537a52","#152a28"],"constellation-lines":["#665797","#171b41"],"lava-konane":["#b16039","#331c20"],"ivy-amazons":["#49785b","#1d302b"],"island-isolation":["#357e8f","#112c42"],"moss-ataxx":["#6b8553","#23392a"],"garden-wallrace":["#7b8d54","#29332b"],"four-suns-teeko":["#b0893f","#45324a"],"fern-mu-torere":["#477878","#203b36"],"acorn-aces-up":["#97683f","#382b27"],"clockwork-calculation":["#8f7358","#352d38"],"silver-spiderette":["#687782","#223447"],"desert-scorpion-cards":["#a77951","#453129"],"ribbon-gaps":["#906b8c","#332b47"],"orchard-canfield":["#a07f35","#334f42"],"cedar-forty-thieves":["#73604a","#2e3a32"],"castle-courtyard":["#7792a5","#293849"]};
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function uiButton(key,label,cls='',disabled=false,aria=''){return '<button type="button" class="'+cls+'" data-k="'+esc(key)+'" '+(disabled?'disabled ':'')+(aria?'aria-label="'+esc(aria)+'" ':'')+'>'+label+'</button>'}
export function mount(id){
 const isCard=!!cardGames[id],g=cardGames[id]||boards[id];if(!g)throw Error('Unknown game '+id);
 const theme=themes[id];if(theme){root.style.setProperty('--theme',theme[0]);root.style.setProperty('--deep',theme[1])}
 const key='lja:'+id+':v1';let mode='solo',difficulty=0,level=0,s=g.create(level),history=[],selected=null,wall=false,feedback='',timer=null,hints=null,hintAt=0,fx;
 try{let r=JSON.parse(localStorage.getItem(key));if(r?.s&&Array.isArray(r.history)){s=r.s;history=r.history;mode=r.mode==='two'?'two':'solo';difficulty=[0,1,2].includes(r.difficulty)?r.difficulty:0;level=r.level||0}}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify({s,history,mode,difficulty,level}))}catch{}};
 const moves=()=>isCard?(s.won?[]:g.moves(s)):(s.winner?[]:g.moves(s));
 const busy=()=>!isCard&&mode==='solo'&&s.turn===2&&!s.winner;
 function reset(next=false){clearTimeout(timer);if(next&&isCard)level++;s=g.create(level);history=[];selected=null;wall=false;feedback='';hints=null;hintAt=0;render()}
 function perform(a,point,byBot=false){
  let n=isCard?applyCard(g,s,a):advance(g,s,a);if(!n){feedback='Move not permitted.';fx.emit('blocked',point);render();return}
  if(!byBot||isCard)history.push(copy(s));if(history.length>200)history.shift();
  s=n;selected=null;feedback='';hints=null;hintAt=0;wall=false;render();
  fx.emit(isCard?s.won?'complete':'match':s.winner?'complete':'match',point);
 }
 function filtered(){return moves().filter(a=>isCard||!!a.wall===wall)}
 function click(k,point){
  if(k==='restart'){reset();return}
  if(k==='redeal'){reset(true);return}
  if(k==='undo'){clearTimeout(timer);if(history.length){s=history.pop();selected=null;feedback='Move undone.';hints=null;render();fx.emit('select',point)}return}
  if(k==='rules'){root.querySelector('#rules').showModal();return}
  if(k==='mode'){mode=mode==='solo'?'two':'solo';reset();return}
  if(k==='difficulty'){difficulty=(difficulty+1)%3;render();return}
  if(k==='wall'){wall=!wall;selected=null;render();return}
  if(k==='hint'){
   if(!isCard){let a=filtered()[0];if(a){selected=a.f<0?null:String(a.f);feedback=describeMove(s,a);render();fx.emit('select',point)}return}
   if(!hints)hints=cardHint(g,s,30000);
   let a=hints?.[0];if(a){selected=a.f;feedback='Hint: highlighted card → outlined destination.';hintAt=a.t;render();fx.emit('select',point)}else{feedback='No solution found. Try Undo.';render();fx.emit('blocked',point)}return
  }
  if(busy())return;
  let possible=filtered(),a;
  if(isCard){
   if(selected!==null)a=possible.find(x=>x.f===selected&&x.t===k);
   if(!a&&k==='stock')a=possible.find(x=>x.f==='stock'&&x.draw);
   if(a){perform(a,point);return}
   if(possible.some(x=>x.f===k)){selected=selected===k?null:k;feedback='';hintAt=0;render();fx.emit('select',point);return}
  }else{
   let i=Number(k);
   if(selected!==null)a=possible.find(x=>String(x.f)===selected&&x.t===i);
   if(!a)a=possible.find(x=>x.f===-1&&x.t===i);
   if(a){perform(a,point);return}
   if(possible.some(x=>String(x.f)===k)){selected=selected===k?null:k;feedback='';render();fx.emit('select',point);return}
  }
  feedback='That square or card is not available.';fx.emit('blocked',point);render()
 }
 function cls(k,ms){let selectedMatch=selected===k,src=ms.some(a=>String(a.f)===k),dest=ms.some(a=>String(a.t)===k&&(String(a.f)===selected||a.f===-1));return (selectedMatch?' selected':'')+(src?' source':'')+(dest?' target':'')+(hintAt===k?' hint':'')}
 function boardScene(ms){
  let n=s.n;
  let tokens=s.b.map((v,i)=>{
    let name=v===1?'Ivory':v===2?'Indigo':v===4?'Blocked':'Empty',mark=v===1?'●':v===2?'◆':v===4?'✖':'·',color=v===1?' ivory':v===2?' indigo':v===4?' blocked':' vacant';
    let inner=mark;if(s.walls){for(let [d,dir] of [[1,'right'],[n,'bottom'],[-1,'left'],[-n,'top']]){if(s.walls.includes([i,i+d].sort((a,b)=>a-b).join(':')))inner+='<i class="hedge '+dir+'"></i>'}}
    return uiButton(String(i),inner,'square'+color+cls(String(i),ms),busy()||!!s.winner,name+' '+(s.ring?i===8?'center':'outer '+(i+1):String.fromCharCode(65+i%n)+(1+Math.floor(i/n))));
  });
  if(s.ring){let order=[7,0,1,6,8,2,5,4,3];tokens=order.map(i=>tokens[i])}
  return '<section class="board '+(s.ring?'star':'')+'" style="--n:'+n+'" aria-label="Game board">'+tokens.join('')+'</section>'
 }
 function cardScene(ms){
  const cardBtn=(k,c,v='')=>uiButton(k,(c!=null&&['stock','waste','reserve'].includes(k)?'<small class="auxlabel">'+esc(k)+'</small>':'')+'<span>'+esc(c==null?v:label(c))+'</span>','card '+(c!=null?(red(c)?'red ':'black '):'empty ')+cls(k,ms),!!s.won,c==null?v:(['stock','waste','reserve'].includes(k)?k+' ':'')+label(c));
  if(s.layout==='gaps')return '<div class="gaps" aria-label="Card rows">'+s.cells.map((c,i)=>cardBtn('c'+i,c,'—')).join('')+'</div>';
  let top='';
  if(!s.noFoundation)top+='<div class="foundations">'+s.f.map((p,i)=>cardBtn('f'+i,p.at(-1),'Foundation '+(i+1))).join('')+'</div>';
  let aux=[];
  if(s.stock.length||s.waste.length||s.reserve.length||s.calculation||id==='acorn-aces-up'){
   if(s.stock.length)aux.push(cardBtn('stock',s.calculation?s.stock[0]:null,'Draw '+s.stock.length));
   if(s.waste.length)aux.push(cardBtn('waste',s.waste.at(-1),'Waste'));
   if(s.reserve.length)aux.push(cardBtn('reserve',s.reserve.at(-1),'Reserve'));
  }
  if(id==='acorn-aces-up')aux.push(cardBtn('discard',null,'Discard '+s.discard));
  if(typeof s.cleared==='number')aux.push('<span class="pill">Swept '+s.cleared+'/2</span>');
  if(aux.length)top+='<div class="aux">'+aux.join('')+'</div>';
  return top+'<div class="piles" style="--cols:'+s.p.length+'">'+s.p.map((p,i)=>'<div class="pile" style="--count:'+Math.max(1,p.length)+'">'+(p.length?p.map((c,j)=>cardBtn('p'+i+':'+j,c)).join(''):cardBtn('p'+i+':0',null,'Empty'))+'</div>').join('')+'</div>'
 }
 function render(){
  const focused=document.activeElement?.dataset?.k,ms=filtered(),all=moves(),terminal=isCard?s.won?'Complete!':all.length?'':'No legal move. Undo or replay.':s.winner?(s.winner===3?'Draw!':s.winner===1?'Ivory wins!':'Indigo wins!'):'';
  let status=terminal||feedback||(isCard?'Choose an exposed card or draw.':busy()?'Indigo thinking…':s.phase==='plant'?'Choose an empty square to plant ivy.':s.phase==='sink'?'Choose a vacant island to sink.':wall?'Select two neighboring squares for a hedge.':(s.turn===1?'Ivory':'Indigo')+' to move.');
  let details=isCard?'<span class="pill">'+s.moves+' moves</span><span class="pill">Compact deal</span>':'<span class="pill">'+(s.turn===1?'● Ivory':'◆ Indigo')+'</span>'+(!isCard?uiButton('mode',mode==='solo'?'Solo':'2 players','small'):'' )+(mode==='solo'?uiButton('difficulty',['Novice','Casual','Challenge'][difficulty],'small'):'');
  if(s.walls)details+='<span class="pill">Hedges '+s.stock[1]+' / '+s.stock[2]+'</span>';
  root.innerHTML='<header><div><small>LITTLE JOY ARCADE · STRATEGY</small><h1>'+g.emoji+' '+esc(g.name)+'</h1></div></header><div class="stats">'+details+'</div><div class="playfield">'+(isCard?cardScene(ms):boardScene(ms))+'</div><div class="status '+(terminal?'done':'')+'" role="status">'+esc(status)+'</div><footer>'+uiButton('undo','Undo','',!history.length||busy())+uiButton('restart','Replay')+uiButton('hint','Hint')+(s.walls?uiButton('wall',wall?'Hedge ✓':'Hedge','',!s.stock[s.turn]||busy()):'')+uiButton('rules','Rules')+'</footer><dialog id="rules"><h2>'+esc(g.name)+'</h2><p>'+esc(g.rules)+'</p><p>Touch a highlighted piece or card, then choose its destination. Tab and Enter/Space also work. Progress saves locally.</p><form method="dialog"><button>Back</button></form></dialog>';
  if(fx)fx.attach(root.querySelector('header'));else fx=createEffects({host:root.querySelector('header')});
  if(focused)root.querySelector('[data-k="'+CSS.escape(focused)+'"]')?.focus({preventScroll:true});
  save();clearTimeout(timer);
  if(busy())timer=setTimeout(()=>{let a=bot(g,s,difficulty);if(a)perform(a,null,true)},180)
 }
 root.addEventListener('click',e=>{let b=e.target.closest('button[data-k]');if(!b||b.disabled)return;let r=b.getBoundingClientRect();click(b.dataset.k,{x:r.x+r.width/2,y:r.y+r.height/2})});
 root.addEventListener('keydown',e=>{if(!e.target.matches('button[data-k]')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();let a=[...root.querySelectorAll('button[data-k]:not(:disabled)')],i=a.indexOf(e.target);a[(i+(e.key==='ArrowLeft'||e.key==='ArrowUp'?a.length-1:1))%a.length]?.focus({preventScroll:true})});
 render()
}
