import {create,advance,submit,liveEquations,SPEEDS,OPS,CAPACITY,KEY,normalizeSave,scoreKey,clamp} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id);
const canvas=$('chutes'),ctx=canvas.getContext('2d',{alpha:false}),header=document.querySelector('.top');
const effects=createEffects({host:header}),gearDialog=document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog');
const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let save=normalizeSave(null);try{save=normalizeSave(JSON.parse(localStorage.getItem(KEY)))}catch{}
let settings={...save.settings},mode='setup',s=null,raw='',last=0,visual=[0,0,0,0],surface={w:0,h:0,dpr:1},seenList='';
const colors=['#78d9bd','#f5c475','#b8b6f5','#f39fa4'],deep=['#2b968e','#bc8d45','#747abb','#bd687b'];
const opName=()=>OPS.find(x=>x.id===settings.op)?.label||'Mixed';
function persist(){save.settings={...settings};try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}}
function currentBest(){return save.bests[scoreKey(settings)]||0}
function updateSetup(){
 for(let b of document.querySelectorAll('[data-op]'))b.setAttribute('aria-pressed',String(b.dataset.op===settings.op));
 for(let b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===settings.speed));
 $('speedDescription').textContent=SPEEDS[settings.speed].description;$('menuBest').textContent='Best for this practice: '+currentBest().toLocaleString();
}
function updateAnswer(){
 $('answer').textContent=raw||'—';$('answer').dataset.empty=String(!raw);
 $('clearButton').disabled=!raw;
 $('keypad').querySelector('[data-key="Enter"]').disabled=!raw;
}
function setText(id,value){const el=$(id),str=String(value);if(el.textContent!==str)el.textContent=str}
function updateHud(){
 if(!s)return;
 setText('score',s.score.toLocaleString());setText('level',s.level);setText('streak',s.streak);setText('best',currentBest().toLocaleString());
 setText('modeLabel',opName()+' · '+SPEEDS[settings.speed].name);
 const open=4-s.fullCount;setText('bucketStatus',open+' open '+(open===1?'pail':'pails'));
 if($('bucketStatus').dataset.open!==String(open))$('bucketStatus').dataset.open=String(open);
 const list=liveEquations(s).map(d=>'Pail '+(d.lane+1)+': '+d.text).join('; ');
 const text=list||'No falling equations yet.';
 if(text!==seenList){seenList=text;$('equationList').textContent=text}
 const a11y='Pail fills '+s.buckets.map((n,i)=>' '+(i+1)+': '+n+' of '+CAPACITY).join(';')+'. '+text;
 if(canvas.getAttribute('aria-label')!==a11y)canvas.setAttribute('aria-label',a11y);
}
function feedback(text,kind='normal'){$('feedback').textContent=text;$('feedback').dataset.kind=kind}
function bestScore(){if(!s)return;let key=scoreKey(settings);if(s.score>currentBest()){save.bests[key]=s.score;persist()}}
function showSetup(){
 mode='setup';raw='';s=null;last=0;$('setup').hidden=false;$('play').hidden=true;$('pauseButton').hidden=true;$('shade').hidden=true;
 updateSetup();$('playButton').focus({preventScroll:true});
}
function start(){
 s=create(settings,Date.now()>>>0);raw='';visual=[0,0,0,0];last=0;seenList='';mode='live';
 $('setup').hidden=true;$('play').hidden=false;$('shade').hidden=true;$('pauseButton').hidden=false;
 $('pauseButton').textContent='II';$('pauseButton').setAttribute('aria-label','Pause game');
 $('keypad').inert=false;updateAnswer();updateHud();feedback('Solve any falling equation, then tap Enter.');
 canvas.tabIndex=0;canvas.focus({preventScroll:true});resizeCanvas();draw(0);
 effects.emit('select',$('playButton'),{particles:false});
}
function pause(reason='The funnels are waiting for you.'){
 if(mode!=='live')return;mode='paused';last=0;
 $('shadeTitle').textContent='Paused';$('shadeText').textContent=reason;$('resumeButton').textContent='Resume';$('menuButton').textContent='Change practice';$('shade').hidden=false;
 $('pauseButton').textContent='▶';$('pauseButton').setAttribute('aria-label','Resume game');
 $('keypad').inert=true;updateAnswer();bestScore();
}
function resume(){
 if(mode==='over'){start();return}
 if(mode!=='paused'||gearDialog?.open||$('helpDialog').open)return;
 mode='live';last=0;$('shade').hidden=true;$('pauseButton').textContent='II';$('pauseButton').setAttribute('aria-label','Pause game');
 $('keypad').inert=false;canvas.focus({preventScroll:true});updateAnswer();
}
function end(){
 if(mode==='over')return;mode='over';last=0;bestScore();updateHud();
 $('shadeTitle').textContent='All four pails are full!';
 $('shadeText').textContent=s.score.toLocaleString()+' points · '+s.correct+' solved · best streak '+s.bestStreak;
 $('resumeButton').textContent='Play again';$('menuButton').textContent='Change practice';$('shade').hidden=false;
 $('pauseButton').textContent='↻';$('pauseButton').setAttribute('aria-label','Play again');
 $('keypad').inert=true;feedback('Great practice! Try another round.','normal');
}
function enterKey(key){
 if(mode!=='live'||gearDialog?.open||$('helpDialog').open)return;
 if(key==='Backspace'||key==='Delete'){raw=raw.slice(0,-1);effects.emit('select',$('answer'),{particles:false});updateAnswer();return}
 if(key==='Enter'){
   if(!raw)return;const answer=Number(raw);let result=submit(s,raw);raw='';updateAnswer();
   if(result.kind==='empty')return;flushEvents();updateHud();return;
 }
 if(/^\d$/.test(key)&&raw.length<3){raw=raw==='0'?key:raw+key;updateAnswer();effects.emit('select',$('answer'),{particles:false})}
}
$('keypad').addEventListener('click',e=>{const b=e.target.closest('button[data-key]');if(b&&!b.disabled)enterKey(b.dataset.key)});
$('clearButton').addEventListener('click',()=>{if(mode==='live'){raw='';updateAnswer();effects.emit('select',$('answer'),{particles:false})}});
document.querySelector('.operations').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b){settings.op=b.dataset.op;persist();updateSetup();effects.emit('select',b,{particles:false})}});
document.querySelector('.speeds').addEventListener('click',e=>{const b=e.target.closest('[data-speed]');if(b){settings.speed=+b.dataset.speed;persist();updateSetup();effects.emit('select',b,{particles:false})}});
$('playButton').addEventListener('click',start);$('pauseButton').addEventListener('click',()=>mode==='live'?pause():resume());
$('resumeButton').addEventListener('click',resume);$('menuButton').addEventListener('click',showSetup);
$('helpButton').addEventListener('click',()=>{if(mode==='live')pause('Paused while you read the rules.');$('helpDialog').showModal()});
window.addEventListener('keydown',e=>{
 if(e.composedPath().some(n=>n?.dataset?.ljaEffects==='controls')||gearDialog?.open||$('helpDialog').open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='Escape'){if(mode==='live'){e.preventDefault();pause()}else if(mode==='paused'){e.preventDefault();resume()}return}
 if(mode!=='live')return;
 if(e.target?.tagName==='BUTTON'&&!e.target.closest('#keypad')&&e.target.id!=='clearButton'&&e.key==='Enter')return;
 if(/^\d$/.test(e.key)||['Enter','Backspace','Delete'].includes(e.key)){e.preventDefault();enterKey(e.key)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')pause('Paused while the arcade was away.')});
window.addEventListener('pagehide',()=>{if(mode==='live')pause();bestScore()});

function resizeCanvas(){
 const r=canvas.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height),dpr=Math.min(2,devicePixelRatio||1);
 if(surface.w!==w||surface.h!==h||surface.dpr!==dpr){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);surface={w,h,dpr}}
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
}
function layout(){
 const {w,h}=surface,lanew=w/4,compact=h<170,cardh=clamp(h*.125,18,32),funnelH=compact?19:27,pailH=compact?30:43;
 const top=funnelH+cardh/2+3,bottom=Math.max(top+16,h-pailH-cardh/2-9);
 return {w,h,lanew,compact,cardh,funnelH,pailH,top,bottom,cw:lanew-8};
}
function dropPoint(d){
 const l=layout(),r=canvas.getBoundingClientRect();
 return {x:r.left+(d.lane+.5)*l.lanew,y:r.top+l.top+(l.bottom-l.top)*clamp(d.y,0,1)};
}
function pailPoint(lane){const r=canvas.getBoundingClientRect();return{x:r.left+(lane+.5)*surface.w/4,y:r.bottom-16}}
function flushEvents(){
 if(!s)return;
 for(let e of s.events.splice(0)){
  if(e.type==='correct'){bestScore();feedback(e.drop.text+' = '+e.drop.answer+'   +'+e.points+(e.streak>1?' · '+e.streak+' streak':''),'correct');effects.emit('match',dropPoint(e.drop))}
  else if(e.type==='wrong'){feedback('No falling equation equals '+e.answer+'. Try again.','wrong');effects.emit('blocked',$('answer'))}
  else if(e.type==='miss'){feedback(e.full?'Pail '+(e.drop.lane+1)+' is full!':'Splash! '+e.drop.text+' = '+e.drop.answer,'miss');effects.emit('blocked',pailPoint(e.drop.lane))}
  else if(e.type==='level'){feedback('Level '+e.level+'! New equations are a little faster.','level');effects.emit('complete',canvas)}
  else if(e.type==='over'){end()}
 }
}
function rounded(x,y,w,h,r){
 r=Math.min(r,w/2,h/2);ctx.beginPath();if(ctx.roundRect){ctx.roundRect(x,y,w,h,r);return}
 ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function fillRound(x,y,w,h,r,fill){rounded(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
function poly(points){ctx.beginPath();for(let i=0;i<points.length;i++){const p=points[i];if(i)ctx.lineTo(...p);else ctx.moveTo(...p)}ctx.closePath()}
function text(t,x,y,maxWidth,size,color,weight='700'){
 ctx.textAlign='center';ctx.textBaseline='middle';let px=size;
 ctx.font=weight+' '+px+'px system-ui, sans-serif';while(px>10&&ctx.measureText(t).width>maxWidth){px-=.5;ctx.font=weight+' '+px+'px system-ui, sans-serif'}
 ctx.fillStyle=color;ctx.fillText(t,x,y,maxWidth);
}
function funnel(l,i){
 const x=(i+.5)*l.lanew,wide=Math.min(54,l.lanew*.72),narrow=wide*.28,y=3,b=l.funnelH,full=s.buckets[i]===CAPACITY;
 const g=ctx.createLinearGradient(x-wide/2,y,x+wide/2,b);
 g.addColorStop(0,full?'#647582':deep[i]);g.addColorStop(.45,full?'#84909b':colors[i]);g.addColorStop(1,full?'#586978':deep[i]);
 poly([[x-wide/2,y+4],[x+wide/2,y+4],[x+narrow/2,b-5],[x+narrow/2,b],[x-narrow/2,b],[x-narrow/2,b-5]]);
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=full?'#8b9fab88':'#f2fff2a0';ctx.lineWidth=1;ctx.stroke();
 fillRound(x-wide/2-1,y,wide+2,6,3,full?'#71828b':colors[i]);
 fillRound(x-wide/2+3,y+1,wide-6,2,1,full?'#324654':'#f8ffef9e');
}
function bucket(l,i,dt){
 const x=(i+.5)*l.lanew,b=l.h-7,t=b-l.pailH+5,wide=Math.min(l.lanew*.72,65),narrow=wide*.74,full=s.buckets[i]===CAPACITY;
 if(reduce?.matches)visual[i]=s.buckets[i];else visual[i]+=(s.buckets[i]-visual[i])*Math.min(1,Math.max(dt,.01)*9);
 ctx.lineWidth=2;ctx.strokeStyle=full?'#7b8f9b':colors[i]+'b0';
 ctx.beginPath();ctx.arc(x,t+6,wide*.46,Math.PI,Math.PI*2);ctx.stroke();
 const pts=[[x-wide/2,t],[x+wide/2,t],[x+narrow/2,b],[x-narrow/2,b]];
 poly(pts);ctx.fillStyle='#0d2635';ctx.fill();ctx.save();ctx.clip();
 let fill=clamp(visual[i]/CAPACITY,0,1),line=b-(b-t)*fill;
 if(fill>0){let g=ctx.createLinearGradient(0,line,0,b);g.addColorStop(0,colors[i]);g.addColorStop(1,deep[i]);ctx.fillStyle=g;ctx.fillRect(x-wide/2,line,wide,b-line+2);
  ctx.strokeStyle='#fff9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-wide/2,line+.6);ctx.lineTo(x+wide/2,line+.6);ctx.stroke();}
 ctx.strokeStyle='#d1eee9a0';ctx.lineWidth=1;for(let n=1;n<CAPACITY;n++){let h=b-(b-t)*n/CAPACITY;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x-wide/2+2,h);ctx.lineTo(x+wide/2-2,h);ctx.stroke()}ctx.setLineDash([]);
 ctx.fillStyle='#ffffff14';ctx.fillRect(x-wide*.36,t,wide*.13,b-t);ctx.restore();
 poly(pts);ctx.strokeStyle=full?'#d6e1e4':'#e1f0efad';ctx.lineWidth=1.1;ctx.stroke();
 fillRound(x-wide/2-1,t-2,wide+2,4,2,full?'#7c909b':colors[i]);
 text(full?'FULL':s.buckets[i]+'/'+CAPACITY,x,t+(b-t)/2,wide-8,l.compact?10:12,fill>.36?'#122b35':'#effdf4','850');
}
function draw(dt){
 if(!s||$('play').hidden)return;resizeCanvas();const l=layout();if(l.w<=1||l.h<=1)return;
 const bg=ctx.createLinearGradient(0,0,0,l.h);bg.addColorStop(0,'#214858');bg.addColorStop(.45,'#153547');bg.addColorStop(1,'#132d3e');ctx.fillStyle=bg;ctx.fillRect(0,0,l.w,l.h);
 for(let i=0;i<4;i++){
  const x=(i+.5)*l.lanew,full=s.buckets[i]===CAPACITY;
  fillRound(i*l.lanew+2,2,l.lanew-4,l.h-4,8,full?'#091d2b6b':colors[i]+'0e');
  if(i>0){ctx.strokeStyle='#a4d6e226';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(i*l.lanew,.5);ctx.lineTo(i*l.lanew,l.h-.5);ctx.stroke()}
  ctx.strokeStyle=full?'#ffffff09':colors[i]+'43';ctx.lineWidth=1.2;ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(x,l.funnelH+2);ctx.lineTo(x,l.h-l.pailH-4);ctx.stroke();ctx.setLineDash([]);
  funnel(l,i);bucket(l,i,dt);
 }
 // In a short portrait iframe, use one falling equation per lane; a taller
 // court has space for two. This changes only new admissions, preserving live answers.
 s.maxPerLane=l.bottom-l.top<l.cardh*2.6?1:2;
 const drops=liveEquations(s),positions=new Map();
 for(let lane=0;lane<4;lane++){
  let active=drops.filter(d=>d.lane===lane).sort((a,b)=>a.y-b.y);
  let ys=active.map(d=>l.top+(l.bottom-l.top)*clamp(d.y,0,1));
  // Keep already-falling cards readable if the game is resized while playing.
  if(ys.length===2&&ys[1]-ys[0]<l.cardh+2){let mid=(ys[0]+ys[1])/2;ys[0]=clamp(mid-(l.cardh+2)/2,l.top-3,l.bottom);ys[1]=Math.min(l.bottom+3,ys[0]+l.cardh+2);ys[0]=ys[1]-l.cardh-2}
  active.forEach((d,i)=>positions.set(d.id,ys[i]));
 }
 for(const d of drops){
  let x=(d.lane+.5)*l.lanew,y=positions.get(d.id),w=Math.min(l.cw,102),h=l.cardh,c=colors[d.lane];
  ctx.save();ctx.shadowColor='#061923ba';ctx.shadowBlur=3;ctx.shadowOffsetY=2;
  fillRound(x-w/2,y-h/2,w,h,Math.min(7,h/4),'#f8f7e8');ctx.restore();
  rounded(x-w/2,y-h/2,w,h,Math.min(7,h/4));ctx.strokeStyle=d.y>.78?'#f2aa8e':c;ctx.lineWidth=d.y>.78?2:1.2;ctx.stroke();
  fillRound(x-w/2+4,y-h/2+2,w-8,2,1,c);
  text(d.text,x,y+1,w-8,l.compact?14:clamp(h*.64,14,19),'#143743','850');
 }
}
function frame(t){
 const dt=last?Math.min(.075,(t-last)/1000):0;last=t;
 if(mode==='live'&&gearDialog?.open){pause('Paused while effects settings are open.')}
 if(mode==='live'&&s){advance(s,dt);flushEvents();updateHud();draw(dt)}
 else if((mode==='paused'||mode==='over')&&s)draw(0);
 requestAnimationFrame(frame);
}
updateSetup();requestAnimationFrame(frame);
