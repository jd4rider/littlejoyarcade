import {createEffects} from '../_effects/effects.mjs?fx=1';
import {W,H,fx,clamp} from './helpers.mjs';
export function mount(config,create,step,draw){
const $=id=>document.getElementById(id),canvas=$('court'),c=canvas.getContext('2d',{alpha:false}),overlay=$('overlay'),score=$('score'),best=$('best'),start=$('start'),pause=$('pause'),title=$('title'),copy=$('copy'),help=$('help');
const effects=createEffects({host:document.querySelector('header')});
document.title=config.name+' • Little Joy Arcade';$('name').textContent=config.name;help.textContent=config.help;
const key=config.saveKey;let high=0;try{high=Math.max(0,+localStorage.getItem(key)||0)}catch{}
best.textContent=high;let s=create(Date.now()),mode='ready',last=0,acc=0,clearOnce=false,ptr=null;
const input={x:180,y:300,hold:false,pressed:false,released:false,left:false,right:false,up:false,down:false,action:false}
const keys=new Set();
function clear(){keys.clear();input.hold=input.pressed=input.released=input.action=input.left=input.right=input.up=input.down=false;ptr=null}
function show(state){mode=state;overlay.hidden=state==='live';pause.textContent=state==='live'?'Pause':state==='paused'?'Resume':'Restart';if(state==='ready'){title.textContent=config.title;copy.textContent=config.instructions;start.textContent='Play'}else if(state==='paused'){title.textContent='Paused';copy.textContent='Take your time. Your run is waiting.';start.textContent='Resume'}else if(state==='over'){title.textContent=s.win?'Wonderful!':'Nice try!';copy.textContent=s.message+' • Score '+s.score;start.textContent='Play again'}}
function begin(){clear();if(mode!=='paused'){s=create(Date.now());score.textContent='0'}mode='live';show('live');canvas.focus({preventScroll:true});last=0}
function stop(){if(mode==='live'){clear();show('paused')}else if(mode==='paused'){begin()}else{begin()}}
start.addEventListener('click',begin);pause.addEventListener('click',stop);
function point(e){const r=canvas.getBoundingClientRect();let w=r.width,h=r.height,ratio=W/H;let rw=Math.min(w,h*ratio),rh=rw/ratio;input.x=clamp((e.clientX-r.left-(w-rw)/2)*W/rw,0,W);input.y=clamp((e.clientY-r.top-(h-rh)/2)*H/rh,0,H)}
canvas.addEventListener('pointerdown',e=>{if(mode!=='live'||ptr!==null)return;e.preventDefault();ptr=e.pointerId;point(e);input.pressed=true;input.hold=true;try{canvas.setPointerCapture(ptr)}catch{}});
canvas.addEventListener('pointermove',e=>{if(ptr===e.pointerId){point(e);e.preventDefault()}});
function up(e,cancel=false){if(ptr!==e.pointerId)return;point(e);input.hold=false;input.released=!cancel;ptr=null;try{canvas.releasePointerCapture(e.pointerId)}catch{}}
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',e=>up(e,true));canvas.addEventListener('lostpointercapture',e=>{if(ptr===e.pointerId){ptr=null;input.hold=false}});
const controls=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter','KeyA','KeyD','KeyW','KeyS','Escape'];
function sync(){input.left=keys.has('ArrowLeft')||keys.has('KeyA');input.right=keys.has('ArrowRight')||keys.has('KeyD');input.up=keys.has('ArrowUp')||keys.has('KeyW');input.down=keys.has('ArrowDown')||keys.has('KeyS');input.action=keys.has('Space')||keys.has('Enter')}
window.addEventListener('keydown',e=>{if(e.composedPath().some(n=>n.dataset?.ljaEffects==='controls'))return;if(e.target?.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter'))return;if(!controls.includes(e.code))return;e.preventDefault();if(e.code==='Escape'){if(!e.repeat)stop();return}if(mode!=='live'){if((e.code==='Space'||e.code==='Enter')&&!e.repeat)begin();return}if(!keys.has(e.code)&&['Space','Enter'].includes(e.code))input.pressed=true;keys.add(e.code);sync()});
window.addEventListener('keyup',e=>{if(!controls.includes(e.code))return;keys.delete(e.code);sync()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live')stop()});window.addEventListener('blur',()=>{clear()});
canvas.style.aspectRatio=W+'/'+H;
function render(){let dpr=Math.min(devicePixelRatio||1,2),bw=Math.round(W*dpr),bh=Math.round(H*dpr);if(canvas.width!==bw||canvas.height!==bh){canvas.width=bw;canvas.height=bh}c.setTransform(bw/W,0,0,bh/H,0,0);draw(c,s,input);if(effects.particlesEnabled())fx(c,s)}
function frame(t){let elapsed=last?Math.min(.08,(t-last)/1000):0;last=t;if(mode==='live'){acc+=elapsed;while(acc>=1/120&&!s.done){const before=s.score;step(s,input,1/120);if(s.score>before&&!s.done)effects.emit('match',canvas,{particles:false});acc-=1/120;input.pressed=false;input.released=false}score.textContent=String(s.score);if(s.done){effects.emit(s.win?'complete':'blocked',canvas);acc=0;high=Math.max(high,s.score);best.textContent=String(high);try{localStorage.setItem(key,String(high))}catch{}clear();show('over')}}else acc=0;render();requestAnimationFrame(frame)}
show('ready');requestAnimationFrame(frame);
}
