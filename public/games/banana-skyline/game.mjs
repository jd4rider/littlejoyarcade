import {W,H,KEY,LIMIT,DT,clamp,createMatch,fire,advance,nextTurn,cpuShot,launch,step,readSave,dailySeed,perches} from './engine.mjs?v=2';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d',{alpha:false}),fx=createEffects({host:document.querySelector('header')});
const city=document.createElement('canvas');city.width=W*2;city.height=H*2;const cityCtx=city.getContext('2d');let cachedBoard=null,cachedCuts=-1;
let save=readSave(null);try{save=readSave(JSON.parse(localStorage.getItem(KEY)))}catch{}
let mode='cpu',hard=false,screen='menu',match=createMatch(save.level),selected=save.level,last=0,acc=0,wait=0,scale=1,ox=0,oy=0,pw=1,ph=1,trails=[],splash=[],note='',noteAge=0;
$('level').value=selected;
const names=['Mango','Plum'],colors=['#ffca6c','#c49aff'];
function persist(){try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}}
function getLevel(){const n=Math.round(Number($('level').value));return Number.isFinite(n)?clamp(n,1,LIMIT):1}
function input(){return {angle:Number($('angle').value),power:Number($('power').value)}}
function values(){$('angle-value').textContent=$('angle').value+'°';$('power-value').textContent=$('power').value}
function humanTurn(){return mode==='local'||match.turn===0}
function hud(){
 $('left-score').textContent=match.scores[0];$('right-score').textContent=match.scores[1];$('wave').textContent=mode==='daily'?'DAILY · '+match.round:'SKYLINE '+(mode==='cpu'?selected:match.round);
 const wind=match.board.wind;$('wind').textContent=wind<0?'← '+Math.abs(wind):wind>0?'→ '+wind:'↔ calm';
 $('turn').textContent=names[match.turn]+"'s turn";let can=screen==='live'&&match.status==='aim'&&humanTurn();$('toss').disabled=$('angle').disabled=$('power').disabled=!can;
 values();
}
function panel(next){screen=next;last=acc=0;$('overlay').hidden=next==='live';$('modes').hidden=next!=='menu';$('difficulty').hidden=next!=='menu'||mode!=='cpu';$('level-select').hidden=next!=='menu'||mode!=='cpu';$('menu').hidden=next==='menu'||next==='live';$('pause').textContent=next==='paused'?'▶':'Ⅱ';$('pause').setAttribute('aria-label',next==='paused'?'Resume game':'Pause game');
 if(next==='menu'){$('kicker').textContent='A RETRO ROOFTOP DUEL';$('title').textContent='Go bananas!';$('message').textContent='Arc a banana across a crumbling skyline and splash your rival. First to three!';$('primary').textContent='Start duel'}
 if(next==='paused'){$('kicker').textContent='TAKE A BREATHER';$('title').textContent='Paused';$('message').textContent='The rooftop rivals are waiting.';$('primary').textContent='Resume'}
 if(next==='won'){const winner=match.turn;$('kicker').textContent='✦ ROOFTOP CHAMPION ✦';$('title').textContent=names[winner]+' wins!';$('message').textContent=match.scores.join(' – ')+' · '+match.shots+' tosses';$('primary').textContent=mode==='cpu'&&winner===0?'Next skyline':'Play again'}
 hud()
}
function start(next=false){selected=getLevel();if(next&&mode==='cpu'){selected=Math.min(LIMIT,selected+1);$('level').value=selected}
 const seed=mode==='daily'?dailySeed():mode==='local'?((Date.now()^Math.random()*4294967295)>>>0):selected;
 match=createMatch(seed,mode,selected);wait=0;trails=[];splash=[];note='';noteAge=0;$('angle').value=52;$('power').value=75;panel('live');canvas.focus({preventScroll:true})}
function pause(){if(screen==='live')panel('paused')}
function resume(){if(screen==='paused'){panel('live');canvas.focus({preventScroll:true})}}
function toss(){if(screen!=='live'||!humanTurn())return;const a=input();if(fire(match,a.angle,a.power)){trails=[];fx.emit('select',$('toss'));hud()}}
$('toss').onclick=toss;$('angle').oninput=values;$('power').oninput=values;$('level').onchange=()=>{$('level').value=getLevel();selected=getLevel();match=createMatch(selected,mode,selected);hud()};
$('primary').onclick=()=>screen==='paused'?resume():start(screen==='won'&&match.turn===0);
$('menu').onclick=()=>{match=createMatch(getLevel(),mode,getLevel());trails=[];splash=[];note='';panel('menu')};
$('pause').onclick=()=>screen==='paused'?resume():pause();$('help').onclick=()=>{pause();$('helpbox').showModal()};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));match=createMatch(mode==='daily'?dailySeed():getLevel(),mode,getLevel());panel('menu')});
document.querySelectorAll('[data-hard]').forEach(b=>b.onclick=()=>{hard=b.dataset.hard==='1';document.querySelectorAll('[data-hard]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
document.querySelector('lja-effects').shadowRoot.querySelector('button').addEventListener('click',pause);
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('keydown',e=>{if(e.key==='Escape'){if(screen==='live')pause();else if(screen==='paused'&&!$('helpbox').open&&!document.querySelector('lja-effects').shadowRoot.querySelector('dialog').open)resume();return}if(screen!=='live'||match.status!=='aim'||!humanTurn()||e.target.matches('input,button'))return;const a=input();if(e.key==='ArrowLeft')$('angle').value=clamp(a.angle-1,15,85);else if(e.key==='ArrowRight')$('angle').value=clamp(a.angle+1,15,85);else if(e.key==='ArrowUp')$('power').value=clamp(a.power+2,10,100);else if(e.key==='ArrowDown')$('power').value=clamp(a.power-2,10,100);else if(e.key===' '&&!e.repeat)toss();else return;e.preventDefault();values()});
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;if(r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}else ctx.fillRect(x,y,w,h)}
function line(x,y,a,b,c,width=1){ctx.strokeStyle=c;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()}
function monkey(p,side){ctx.save();ctx.translate(p.x,p.y);ctx.scale(side===0?1:-1,1);ellipse(-7,12,5,2,'#241d39');ellipse(6,12,5,2,'#241d39');ellipse(-4,4,10,10,side?'#785087':'#a46b45');ellipse(3,4,6,8,'#e0ac81');ellipse(-9,-3,5,7,'#a57255');ellipse(9,-3,5,7,'#a57255');ellipse(0,-6,10,10,'#97664b');ellipse(1,-4,7.5,6,'#efbc8e');ellipse(-2,-5,1.6,2.2,'#2d243a');ellipse(5,-5,1.6,2.2,'#2d243a');ellipse(2,.2,3,1.7,'#8a4e42');ellipse(1,-15,9,3,colors[side]);rect(-7,-19,14,6,colors[side],3);line(4,4,10,-1,'#a67353',5);ctx.restore()}
function banana(p,angle=0){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle);ctx.beginPath();ctx.moveTo(-8,-3);ctx.quadraticCurveTo(-3,8,9,-2);ctx.quadraticCurveTo(5,10,-4,6);ctx.closePath();ctx.fillStyle='#ffdc62';ctx.fill();ctx.strokeStyle='#a97943';ctx.lineWidth=1;ctx.stroke();line(-8,-3,-9,-5,'#836340',2);line(9,-2,10,-3,'#836340',1.5);ctx.restore()}
function drawCity(board){
 const cuts=board.craters||[];
 if(cachedBoard===board&&cachedCuts===cuts.length)return;
 cachedBoard=board;cachedCuts=cuts.length;
 const c=cityCtx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,city.width,city.height);c.setTransform(2,0,0,2,0,0);
 const box=(x,y,w,h,color,r=0)=>{c.fillStyle=color;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
 for(let i=0;i<board.buildings.length;i++){const b=board.buildings[i];box(b.x,b.y,b.w,b.h,b.color,2);box(b.x,b.y,b.w,5,'#f4cab67d',1);box(b.x+b.w-5,b.y+5,5,b.h-5,'#20193445');for(let x=b.x+7;x<b.x+b.w-5;x+=12)for(let y=b.y+12;y<H-2;y+=17){let lit=(x*3+y+i)%7<5;box(x,y,5,8,lit?'#ffd58f':'#211d446b',1);if(lit)box(x+2,y,.5,8,'#5d527041')}}
 // Subtract the union of rounded scoops from a separate city layer, revealing
 // the original sunset and distant buildings through the missing material.
 c.globalCompositeOperation='destination-out';c.fillStyle='#000';
 for(const q of cuts){c.beginPath();c.arc(q.x,q.y,q.r,0,Math.PI*2);c.fill()}
 // A warm thin exposed edge highlights the crescent without filling its hole.
 c.globalCompositeOperation='source-atop';c.strokeStyle='#f5c898aa';c.lineWidth=1.5;
 for(const q of cuts){c.beginPath();c.arc(q.x,q.y,q.r,0,Math.PI*2);c.stroke()}
 c.globalCompositeOperation='source-over';
 // Reinforced cartoon perches stay visible and solid, even beside a crater.
 for(const p of perches(board)){if(!cuts.some(q=>Math.hypot(q.x-clamp(q.x,p.x,p.x+p.w),q.y-clamp(q.y,p.y,p.y+p.h))<q.r))continue;box(p.x,p.y,p.w,p.h,p.color);if(p.cap)box(p.x,p.y,p.w,3,'#f4cab6a0',1);else box(p.x,p.y,2,p.h,'#f4cab630')}
}
function draw(){ctx.setTransform(1,0,0,1,0,0);rect(0,0,pw,ph,'#211d3f');ctx.setTransform(scale,0,0,scale,ox,oy);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#3e3476');sky.addColorStop(.6,'#b27a89');sky.addColorStop(1,'#f2b585');rect(0,0,W,H,sky);ellipse(252,50,31,31,'#f8c89e');ellipse(252,50,25,25,'#ffe4b4');
 for(let j=0;j<4;j++){let y=55+j*23,x=(j*83+40)%W;ellipse(x,y,24,4,'#ffcfb745');ellipse(x+13,y-4,13,4,'#ffcfb745')}
 for(let i=0;i<14;i++){const x=i*25,y=122+(i*17%43);rect(x,y,22,H-y,'#65507680')}
 drawCity(match.board);ctx.drawImage(city,0,0,W,H);
 for(let i=0;i<2;i++){const p=match.board.players[i];if(i===match.turn&&screen==='live'&&match.status==='aim'){ctx.fillStyle=colors[i];ctx.beginPath();ctx.moveTo(p.x-4,p.y-28);ctx.lineTo(p.x+4,p.y-28);ctx.lineTo(p.x,p.y-22);ctx.fill()}monkey(p,i)}
 if(screen==='live'&&match.status==='aim'&&humanTurn()){const a=input(),p=launch(match.board,match.turn,a.angle,a.power);for(let j=0;j<5;j++){for(let t=0;t<4;t++)step(match.board,p,DT);if(p.status==='flying')ellipse(p.x,p.y,1.5,1.5,'#fff5bdab')}}
 if(match.projectile&&match.status==='flight'){for(let j=0;j<trails.length;j++){const t=trails[j];ellipse(t.x,t.y,1.4,1.4,'#ffda8469')}banana(match.projectile,match.projectile.t*6)}
 if(fx.particlesEnabled())for(const p of splash){ctx.globalAlpha=clamp(1-p.age/.65,0,1);ellipse(p.x,p.y,p.r,p.r,p.color||'#ffdd69');ctx.globalAlpha=1}
 if(noteAge>0){ctx.globalAlpha=Math.min(1,noteAge*2);ctx.font='900 19px system-ui';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='#342446';ctx.strokeText(note,W/2,37);ctx.fillStyle='#ffefb8';ctx.fillText(note,W/2,37);ctx.globalAlpha=1}
 ctx.restore()
}
function event(e){const r=canvas.getBoundingClientRect(),target={x:r.left+(ox+e.x*scale)/(pw/r.width),y:r.top+(oy+e.y*scale)/(ph/r.height)};note=e.type==='hit'?'BANANA SPLASH!':e.crater?'ROOF SCOOP!':'Banana away!';noteAge=1.15;wait=1.1;fx.emit(e.type==='hit'?'match':'blocked',target,{particles:false});
 if(fx.particlesEnabled())for(let i=0;i<22;i++){const a=i*6.28/22;splash.push({x:e.x,y:e.y,vx:Math.cos(a)*70,vy:Math.sin(a)*70-30,r:2+i%3,age:0,color:e.crater&&i%3===0?'#d9aec0':'#ffdd69'})}}
function finish(){save.duels++;if(mode==='cpu'&&match.turn===0){save.wins++;save.level=Math.max(save.level,Math.min(LIMIT,selected+1))}if(mode==='daily'){const date=new Date().toISOString().slice(0,10);if(save.dailyDate!==date){save.dailyDate=date;save.dailyWon=false}if(match.turn===0)save.dailyWon=true}persist();fx.emit('complete',canvas);panel('won')}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);pw=canvas.width=Math.max(1,Math.round(r.width*dpr));ph=canvas.height=Math.max(1,Math.round(r.height*dpr));scale=Math.min(pw/W,ph/H);ox=(pw-W*scale)/2;oy=(ph-H*scale)/2;draw()}
new ResizeObserver(resize).observe(canvas);
function tick(now){const dt=last?Math.min(.06,(now-last)/1000):0;last=now;if(screen==='live'){
 if(match.status==='flight'){acc+=dt;while(acc>=DT&&match.status==='flight'){advance(match,DT);acc-=DT;if(Math.floor(match.projectile.t*18)!==Math.floor((match.projectile.t-DT)*18)){trails.push({x:match.projectile.x,y:match.projectile.y});if(trails.length>14)trails.shift()}}for(const e of match.events.splice(0))event(e)}
 else if(match.status==='point'||match.status==='miss'||match.status==='won'){wait-=dt;if(wait<=0){if(match.status==='won')finish();else{nextTurn(match);trails=[];wait=.65;acc=0;hud()}}}
 else if(match.status==='aim'&&!humanTurn()){wait-=dt;if(wait<=0){const a=cpuShot(match.board,mode==='daily'?5:selected,match.shots,mode==='cpu'&&hard);$('angle').value=a.angle;$('power').value=a.power;fire(match,a.angle,a.power);trails=[];hud()}}
 if(noteAge>0)noteAge-=dt;
 for(const p of splash){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=140*dt}splash=splash.filter(p=>p.age<.65);if(!fx.particlesEnabled())splash=[];hud()
 }draw();requestAnimationFrame(tick)}
panel('menu');requestAnimationFrame(tick);
