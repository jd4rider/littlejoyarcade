import {W,H,TAU,clamp,createBase,tick,frame,drawFx,label,ring} from './core.mjs'
import {games} from './games.mjs?v=1.1.0'
import {createEffects} from '../_effects/effects.mjs'
export function mount(id){
const g=games[id];if(!g)throw Error('Unknown game '+id);const $=id=>document.getElementById(id),canvas=$('court'),ctx=canvas.getContext('2d',{alpha:false}),overlay=$('overlay'),key='lja:'+id+':v1'
let best=0;try{best=Math.max(0,+localStorage.getItem(key)||0)}catch{}
const effects=createEffects({host:document.querySelector('header')});
const dialog=document.querySelector('lja-effects')?.shadowRoot?.querySelector('dialog');
let s,mode='ready',last=0,acc=0,ptr=null;const keys=new Set(),i={x:180,y:200,pointer:false,hold:false,pressed:false,released:false,left:false,right:false,up:false,down:false}
function play(name){effects.emit(name,canvas,{particles:false})}
function apply(){if(s){s.prefs.particles=effects.particlesEnabled();if(!s.prefs.particles)s.fx.length=0}}
function reset(){s=createBase(g,Date.now());Object.assign(s,g.init(s));apply();$('score').textContent='0';$('progress').textContent='0 / '+s.goal}
function clear(){keys.clear();i.hold=i.pressed=i.released=i.left=i.right=i.up=i.down=false;i.pointer=false;ptr=null}
function show(m){mode=m;overlay.hidden=m==='live';$('pause').textContent=m==='live'?'Pause':m==='paused'?'Resume':'Replay';$('line').textContent=m==='ready'?g.instructions:m==='paused'?'Your run is waiting.':s.message+'  •  '+s.score+' points';$('panel-title').textContent=m==='ready'?g.name:m==='paused'?'Paused':s.win?'Wonderful!':'Nice try!';$('start').textContent=m==='ready'?'Play':m==='paused'?'Resume':'Play again'}
function begin(){if(mode!=='paused')reset();clear();play('select');show('live');canvas.focus({preventScroll:true});last=0}
function pause(){if(mode==='live'){clear();show('paused')}else begin()}
$('start').addEventListener('click',begin);$('pause').addEventListener('click',pause);document.title=g.name+' • Little Joy Arcade';$('name').textContent=g.name;$('help').textContent=g.help;$('best').textContent=best
function point(e){let r=canvas.getBoundingClientRect(),rw=Math.min(r.width,r.height*W/H),rh=rw*H/W;i.x=clamp((e.clientX-r.left-(r.width-rw)/2)*W/rw,0,W);i.y=clamp((e.clientY-r.top-(r.height-rh)/2)*H/rh,0,H)}
canvas.addEventListener('pointerdown',e=>{if(mode!=='live'||ptr!==null)return;e.preventDefault();ptr=e.pointerId;i.pointer=true;i.hold=true;i.pressed=true;point(e);try{canvas.setPointerCapture(ptr)}catch{}});
canvas.addEventListener('pointermove',e=>{if(ptr!==e.pointerId)return;point(e);e.preventDefault()})
function end(e,cancel){if(ptr!==e.pointerId)return;point(e);ptr=null;i.hold=false;i.released=!cancel;try{canvas.releasePointerCapture(e.pointerId)}catch{}}
canvas.addEventListener('pointerup',e=>end(e,false));canvas.addEventListener('pointercancel',e=>end(e,true));canvas.addEventListener('lostpointercapture',()=>{if(ptr!==null){ptr=null;i.hold=false}})
function sync(){i.left=keys.has('ArrowLeft')||keys.has('KeyA');i.right=keys.has('ArrowRight')||keys.has('KeyD');i.up=keys.has('ArrowUp')||keys.has('KeyW');i.down=keys.has('ArrowDown')||keys.has('KeyS');if(ptr===null)i.hold=keys.has('Space')||keys.has('Enter')}
const codes=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','Enter','Escape']
window.addEventListener('keydown',e=>{if(e.composedPath().some(n=>n.dataset?.ljaEffects==='controls')||!codes.includes(e.code)||dialog?.open||((e.code==='Space'||e.code==='Enter')&&e.target?.tagName==='BUTTON'))return;e.preventDefault();if(e.code==='Escape'){if(!e.repeat)pause();return}if(mode!=='live'){if((e.code==='Space'||e.code==='Enter')&&!e.repeat)begin();return}i.pointer=false;if(['Space','Enter'].includes(e.code)&&!keys.has(e.code))i.pressed=true;keys.add(e.code);sync()})
window.addEventListener('keyup',e=>{if(!codes.includes(e.code))return;if(['Space','Enter'].includes(e.code)&&keys.has(e.code))i.released=true;keys.delete(e.code);sync()})
window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='live'){clear();show('paused')}})
function render(){let dpr=Math.min(devicePixelRatio||1,2);if(canvas.width!==W*dpr||canvas.height!==H*dpr){canvas.width=W*dpr;canvas.height=H*dpr}ctx.setTransform(dpr,0,0,dpr,0,0);frame(ctx,s,g);g.draw(ctx,s,i);if(s.prefs.particles)drawFx(ctx,s);if(!i.pointer&&g.cursor&&mode==='live')ring(ctx,i.x,i.y,8,'#fff',2)}
function loop(now){let dt=last?Math.min(.09,(now-last)/1000):0;last=now;if(mode==='live'&&dialog?.open){clear();show('paused')}apply();if(mode==='live'){acc+=dt;while(acc>=1/100&&!s.done){if(!i.pointer&&g.cursor){i.x=clamp(i.x+(Number(i.right)-Number(i.left))*220*.01,0,W);i.y=clamp(i.y+(Number(i.down)-Number(i.up))*220*.01,0,H)}g.step(s,i,.01);tick(s,.01);acc-=.01;i.pressed=i.released=false}for(const ev of s.events.splice(0))effects.emit(ev,canvas,{particles:ev==='complete'});$('score').textContent=s.score;$('progress').textContent=s.hits+' / '+s.goal;$('clock').textContent=Math.max(0,Math.ceil(s.limit-s.t))+'s · '+s.lives+'♥';if(s.done){best=Math.max(best,s.score);$('best').textContent=best;try{localStorage.setItem(key,String(best))}catch{}clear();show('over')}}else acc=0;render();requestAnimationFrame(loop)}
reset();apply();$('clock').textContent=g.limit+'s · '+s.lives+'♥';show('ready');requestAnimationFrame(loop)
}
