import {COLS,ROWS,LEVELS,GOAL,DIRS,xy,create,step,steer,retry,next,interval,clampLevel,loadSave} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d');
const fx=createEffects({host:$('effects')});
const save=loadSave(localStorage);let s=create(save.level,save.mode,save.speed),view='menu',timer=0,frameX=0,frameY=0,cell=1,pointer=null;
$('level').value=save.level;$('mode').value=save.mode;$('speed').value=save.speed;
function persist(){
 try{localStorage.setItem('lja:nibble-circuit:v1',JSON.stringify(save))}catch{}
}
function remember(){if(s.mode==='journey')save.best=Math.max(save.best,s.score);save.level=s.level;save.mode=s.mode;save.speed=s.speed;persist()}
function format(n){return String(n).padStart(5,'0')}
function hud(){
 $('stage').textContent=s.level;$('score').textContent=format(s.score);$('number').textContent=(s.status==='clear'?9:s.number)+'/9';$('lives').textContent=s.mode==='practice'?'∞':'♥'.repeat(Math.max(0,s.lives))+'♡'.repeat(Math.max(0,3-s.lives));$('best').textContent='BEST '+save.best;
 const [hx,hy]=xy(s.body[0]),[fx,fy]=xy(s.food);
 canvas.setAttribute('aria-label','Nibble maze, stage '+s.level+', snake at column '+(hx+1)+', row '+(hy+1)+(s.food>=0?', number '+s.number+' at column '+(fx+1)+', row '+(fy+1):''));
 canvas.dataset.head=s.body[0];canvas.dataset.food=s.food;canvas.dataset.direction=s.dir;canvas.dataset.walls=s.walls.join(',');canvas.dataset.body=s.body.join(',');canvas.dataset.state=s.status;
 $('status').textContent={menu:'Choose stage',ready:'Ready',playing:'Collect the numbers',pause:'Paused',crashed:'Try again',clear:'Stage clear!',over:'Game over'}[view]||'Ready';
 $('pause').textContent=view==='playing'?'Ⅱ':'▶';$('pause').disabled=view!=='playing'&&view!=='pause';$('pause').setAttribute('aria-label',view==='pause'?'Resume game':'Pause game');
}
const theme=['#89e9ad','#7ee7ed','#d6bdff','#f9c87e','#a8d3ff'];
function render(){
 const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);if(!w||!h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,r.width,r.height);
 cell=Math.max(1,Math.min(r.width/COLS,r.height/ROWS));frameX=(r.width-cell*COLS)/2;frameY=(r.height-cell*ROWS)/2;
 ctx.save();ctx.translate(frameX,frameY);const bw=COLS*cell,bh=ROWS*cell,color=theme[(s.level-1)%theme.length];
 ctx.fillStyle='#11272c';ctx.fillRect(0,0,bw,bh);
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  ctx.fillStyle=(x+y)%2?'#142b31':'#11272d';ctx.fillRect(x*cell,y*cell,cell,cell);ctx.fillStyle='#31454a';ctx.fillRect(x*cell+cell*.47,y*cell+cell*.47,Math.max(1,cell*.06),Math.max(1,cell*.06));
 }
 for(const c of s.walls){const[x,y]=xy(c),a=x*cell,b=y*cell;ctx.fillStyle='#263f52';ctx.fillRect(a+1,b+1,cell-2,cell-2);ctx.fillStyle='#557484';ctx.fillRect(a+1,b+1,cell-2,Math.max(1,cell*.14));ctx.fillStyle='#192e43';ctx.fillRect(a+1,b+cell*.77,cell-2,cell*.18)}
 ctx.strokeStyle='#496263';ctx.lineWidth=1.5;ctx.strokeRect(.75,.75,bw-1.5,bh-1.5);
 if(s.food>=0){
  const[x,y]=xy(s.food),a=(x+.5)*cell,b=(y+.5)*cell;ctx.save();ctx.shadowColor='#ffd46b';ctx.shadowBlur=cell*.4;ctx.fillStyle='#ffd56e';ctx.beginPath();ctx.arc(a,b,cell*.42,0,Math.PI*2);ctx.fill();ctx.restore();
  ctx.fillStyle='#32251c';ctx.font='bold '+Math.max(9,cell*.64)+'px ui-monospace, monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(s.number,a,b+cell*.035);
 }
 // Connected, softly bevelled sprite segments, round head and direction-facing eyes.
 ctx.lineWidth=cell*.72;ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='#416c55';ctx.beginPath();for(let i=s.body.length-1;i>=0;i--){const [x,y]=xy(s.body[i]);if(i===s.body.length-1)ctx.moveTo((x+.5)*cell,(y+.5)*cell);else ctx.lineTo((x+.5)*cell,(y+.5)*cell)}ctx.stroke();
 for(let i=s.body.length-1;i>=0;i--){const[x,y]=xy(s.body[i]),a=(x+.5)*cell,b=(y+.5)*cell;const radius=cell*(i===0?.46:.39);ctx.fillStyle=i===0?color:i%2?'#6fbf87':'#88d49b';ctx.beginPath();ctx.arc(a,b,radius,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d4ffe580';ctx.beginPath();ctx.arc(a-radius*.25,b-radius*.3,radius*.18,0,Math.PI*2);ctx.fill()}
 const [x,y]=xy(s.body[0]),[dx,dy]=DIRS[s.dir],a=(x+.5)*cell,b=(y+.5)*cell;
 for(const sign of [-1,1]){const ex=a+cell*(dx*.21+dy*.17*sign),ey=b+cell*(dy*.21-dx*.17*sign);ctx.fillStyle='#163136';ctx.beginPath();ctx.arc(ex,ey,Math.max(1,cell*.075),0,Math.PI*2);ctx.fill()}
 ctx.restore();
}
function show(nextView){
 clearTimeout(timer);timer=0;view=nextView;$('overlay').hidden=view==='playing';$('choices').hidden=view!=='menu';$('menu').hidden=view==='menu';
 const text={menu:['9 DOTS • 3 HEARTS','Ready to nibble?','Collect numbers 1–9 in order. Grow without hitting walls or your tail!','Start stage'],ready:['STAGE '+s.level,'Ready?','Press start, or steer to begin.','Start'],pause:['TAKE A BREATHER','Paused','Your snake is safe.','Resume'],crashed:['OH NO!','Bumped the maze!','Restart this stage. '+(s.mode==='practice'?'Unlimited retries.':s.lives+' hearts remaining.'),'Retry stage'],clear:['ALL NINE!', 'Stage '+s.level+' cleared!', 'Score '+s.score+' • another maze awaits.','Next stage'],over:['RUN ENDED','Game over','Score '+s.score+' • Best '+save.best,'New run']};
 if(text[view]){const [stamp,title,sub,action]=text[view];$('stamp').textContent=stamp;$('title').textContent=title;$('subtitle').textContent=sub;$('action').textContent=action}
 hud();render();
}
function emit(kind,c){const r=canvas.getBoundingClientRect(),p=xy(c);fx.emit(kind,{x:r.left+frameX+(p[0]+.5)*cell,y:r.top+frameY+(p[1]+.5)*cell})}
function schedule(){clearTimeout(timer);timer=setTimeout(tick,interval(s))}
function begin(){if(view==='menu'){s=create(clampLevel($('level').value),$('mode').value,$('speed').value);remember()}s.status='playing';show('playing');schedule()}
function tick(){
 if(view!=='playing')return;
 const target=s.food,event=step(s);hud();render();
 if(event==='eat'||event==='clear'){emit(event==='clear'?'complete':'match',target);remember()}
 if(event==='clear'){save.furthest=Math.max(save.furthest,Math.min(LEVELS,s.level+1));persist();show('clear');return}
 if(event==='crashed'||event==='over'){emit('blocked',s.body[0]);remember();show(event);return}
 schedule();
}
function pause(){if(view==='playing'){s.status='paused';show('pause')}}
function resume(){if(view==='pause'){s.status='playing';show('playing');schedule()}}
function selectMenu(){remember();$('level').value=s.level;$('mode').value=s.mode;$('speed').value=s.speed;show('menu')}
function navigate(dir){
 if(view==='ready'){s.status='playing';show('playing');steer(s,dir);schedule()}
 else if(view==='playing')steer(s,dir);
 const b=document.querySelector('[data-dir='+dir+']');b.classList.add('glow');setTimeout(()=>b.classList.remove('glow'),100);
}
const press=(button,run)=>{button.addEventListener('pointerup',e=>{if(e.button===0){e.preventDefault();run()}});button.addEventListener('click',e=>{if(e.detail===0)run()})};
press($('action'),()=>{
 if(view==='menu'||view==='ready'){begin();return}
 if(view==='pause'){resume();return}
 if(view==='crashed'){s=retry(s);show('ready');return}
 if(view==='clear'){s=next(s);remember();show('ready');return}
 if(view==='over'){s=create(s.level,s.mode,s.speed);show('ready')}
});
press($('menu'),selectMenu);press($('restart'),selectMenu);press($('pause'),()=>view==='playing'?pause():resume());
press($('help'),()=>{pause();$('instructions').showModal()});press($('closeHelp'),()=>$('instructions').close());
const gear=document.querySelector('lja-effects')?.shadowRoot?.querySelector('button');gear?.addEventListener('click',pause);
document.querySelectorAll('[data-dir]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();navigate(b.dataset.dir)}});
 b.addEventListener('click',e=>{if(e.detail===0)navigate(b.dataset.dir)});
});
canvas.addEventListener('pointerdown',e=>{if(view!=='playing')return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId)}catch{}e.preventDefault()});
canvas.addEventListener('pointermove',e=>{if(pointer?.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,threshold=Math.max(10,cell*.65);if(Math.max(Math.abs(dx),Math.abs(dy))>=threshold){navigate(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');pointer.x=e.clientX;pointer.y=e.clientY}e.preventDefault()});
function endPointer(e){if(pointer?.id===e.pointerId)pointer=null}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);
const keys={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
addEventListener('keydown',e=>{
 if($('instructions').open||document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog')?.open||['INPUT','SELECT'].includes(e.target?.tagName))return;
 const d=keys[e.key]??keys[e.key.toLowerCase()];if(d&&['playing','ready'].includes(view)){e.preventDefault();if(!e.repeat)navigate(d)}
 if((e.key==='Escape'||e.key.toLowerCase()==='p')&&['playing','pause'].includes(view)){e.preventDefault();view==='playing'?pause():resume()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',()=>{pointer=null;pause()});new ResizeObserver(render).observe(canvas);
show('menu');
