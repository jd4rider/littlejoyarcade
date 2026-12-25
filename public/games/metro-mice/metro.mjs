import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {plans,start,step,SAVE_KEY} from './traffic.mjs';
const $=s=>document.querySelector(s), trams=$('#trams'), gates=$('#gates'), overlay=$('#overlay');
const colors=['#a8e9aa','#ffd170','#a9bcff'], labels=['Swiss','Cheddar','Blue'], signs=['▲','■','●'];
let r=start(), running=false, pace=0, timer, record=0, base=0, message='Signal A starts green. Point switch 1 to Swiss, then step until the tram arrives.';
try{record=Number(localStorage.getItem(SAVE_KEY))||0}catch{}
const ns='http://www.w3.org/2000/svg';
const rail=Object.fromEntries(['a','b','shared','long','swiss','cheddar','blu'].map(id=>[id,$('#'+id)]));
function loc(t){
 let path,p;
 if(t.pos<4){path=t.line?'b':'a';p=t.pos/4}
 else if(t.pos<7){path='shared';p=(t.pos-4)/3}
 else if(t.branch==='swiss'){path='swiss';p=(t.pos-7)/5}
 else if(t.pos<9){path='long';p=(t.pos-7)/2}
 else {path=t.branch||'cheddar';p=(t.pos-9)/5}
 return rail[path].getPointAtLength(p*rail[path].getTotalLength());
}
function trainGlyph(t){
 let n=trams.querySelector('[data-id="'+t.id+'"]');
 if(!n){
  n=document.createElementNS(ns,'g');n.dataset.id=t.id;
  n.innerHTML='<rect x="-14" y="-8" width="28" height="17" rx="6" fill="'+colors[t.d]+'" stroke="#132e36" stroke-width="2"/><circle cx="-6" cy="-9" r="4" fill="'+colors[t.d]+'"/><circle cx="4" cy="-9" r="4" fill="'+colors[t.d]+'"/><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="900" fill="#173039">'+signs[t.d]+'</text><circle cx="-8" cy="9" r="2.5" fill="#132e36"/><circle cx="8" cy="9" r="2.5" fill="#132e36"/>';
  trams.appendChild(n);
 }
 const p=loc(t);n.style.transform='translate('+p.x+'px,'+p.y+'px)';
}
function render(){
 $('#service').textContent=r.plan.name;
 $('#progress').textContent=r.delivered+' / '+r.plan.service.length+' · '+(r.strikes?'⚠ '+r.strikes:'ON TIME');
 $('#best').textContent=record;
 for(const [id,state,dest] of [['s1',r.s1,r.s1?'Swiss':'Downtown'],['s2',r.s2,r.s2?'Blue':'Cheddar']]){
  const el=$('#'+id); el.textContent=(id==='s1'?'1':'2')+' '+(dest==='Downtown'?'→':signs[labels.indexOf(dest)]);
  el.setAttribute('aria-label','Switch '+id[1]+': '+dest);el.setAttribute('aria-pressed',String(state));
  el.style.background=dest==='Downtown'?'#c9e6db':colors[labels.indexOf(dest)];
 }
 rail.swiss.classList.toggle('branch',r.s1);rail.long.classList.toggle('branch',!r.s1);rail.cheddar.classList.toggle('branch',!r.s2);rail.blu.classList.toggle('branch',r.s2);
 for(let i=0;i<2;i++){
  const l='AB'[i],b=$('#gate'+l), next=r.queue[i][0];
  b.dataset.open=r.open[i];b.setAttribute('aria-pressed',String(r.open[i]));
  b.textContent=l+' · '+(r.open[i]?'GO':'HOLD')+(next?' '+signs[next.d]:'');
  rail[l.toLowerCase()].classList.toggle('signal',r.open[i]);
 }
 gates.innerHTML=r.queue.map((q,i)=>q.length?'<g transform="translate(24 '+(i===0?235:143)+')"><circle r="10" fill="'+colors[q[0].d]+'"/><text y="3.5" text-anchor="middle" font-size="9" font-weight="900" fill="#203d48">'+signs[q[0].d]+'</text><text y="20" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">×'+q.length+'</text></g>':'').join('');
 trams.querySelectorAll('g').forEach(n=>{if(!r.trains.some(t=>String(t.id)===n.dataset.id))n.remove()});
 r.trains.forEach(trainGlyph);
 $('#advance').textContent=r.plan.real?(running?'Ⅱ PAUSE':'▶ RUN'):'STEP ▶';
 $('#speed').disabled=!r.plan.real;
 $('#speed').textContent=['½×','1×','2×'][pace];
 const warning=r.plan.real?'Hold a signal to space departures on the shared track.':'Set switches before the tram reaches them.';
 const coming=r.queue.flatMap((q,i)=>q.length?['AB'[i]+': '+labels[q[0].d]+(q.length>1?' +'+(q.length-1):'')]:[]).join(' · ');
 $('#notice').textContent=(message||warning)+(coming?' Queue: '+coming+'.':'');
 overlay.hidden=r.phase==='play';
 if(!overlay.hidden){
  const clear=r.phase==='cleared', last=r.level===plans.length-1;
  $('#headline').textContent=clear?(last?'Cheese line champion!':'Service complete!'):'Service interrupted';
  $('#result').textContent=clear?r.delivered+' trams delivered. '+(last?'All four services cleared.':'Next: '+plans[r.level+1].name+'.'):message;
  $('#continue').textContent=clear?(last?'NEW SHIFT':'NEXT SERVICE'):'RETRY SERVICE';
 }
}
function beat(){
 step(r);if(r.events.includes('delivered'))effects.emit(r.phase!=='play'?'complete':'match',trams);else if(r.events.some(e=>['collision','overflow','wrong'].includes(e)))effects.emit('blocked',trams);
 if(r.events.includes('collision'))message='Two trams met on the shared track. Hold one entrance until the junction is clear.';
 else if(r.events.includes('overflow'))message='Five trams queued up. Open an entrance sooner to clear the backlog.';
 else if(r.events.includes('wrong'))message='Wrong cheese platform! Follow the shape on the tram.';
 else if(r.events.includes('delivered'))message='Delivered! The cheese has arrived.';
 else if(r.beat>1)message='';
 if(r.total>record){record=r.total;try{localStorage.setItem(SAVE_KEY,String(record))}catch{}}
 if(r.phase!=='play'){running=false;clearInterval(timer)}
 render();if(r.phase!=='play')$('#continue').focus();
}
function clock(){clearInterval(timer);if(running)timer=setInterval(beat,[880,540,320][pace]);}
function action(){if(r.phase!=='play')return;if(!r.plan.real){beat();return}running=!running;clock();if(running&&r.beat===0)beat(); render();}
function flip(which){if(r.phase!=='play')return;r[which]=!r[which];render();}
function gate(i){if(r.phase!=='play')return;r.open[i]=!r.open[i];render()}
$('#s1').onclick=()=>flip('s1');$('#s2').onclick=()=>flip('s2');$('#gateA').onclick=()=>gate(0);$('#gateB').onclick=()=>gate(1);
$('#advance').onclick=action;
$('#speed').onclick=()=>{pace=(pace+1)%3;clock();render()};
$('#continue').onclick=()=>{
 const clear=r.phase==='cleared',n=clear?(r.level+1)%plans.length:r.level;
 if(clear)base=n===0?0:r.total;
 r=start(n,base);running=false;pace=0;message=n===0?'Route each tram to the platform with its shape.':'Green signals send trams. Hold one entrance to prevent a junction collision.';
 clock();render();$('#advance').focus();
};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 if(key==='1'||key==='2'){e.preventDefault();flip('s'+key)}
 if(key==='a'||key==='b'){e.preventDefault();gate(key==='a'?0:1)}
 if(key===' '&&(document.activeElement===document.body||document.activeElement===$('#advance'))){e.preventDefault();action()}
 if(key==='p'){e.preventDefault();action()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;clock();render()}});
render();
