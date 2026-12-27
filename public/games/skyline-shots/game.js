import {protectHold} from '../_controls/hold-safety.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?fx=1';
const effects=createEffects({host:document.querySelector('header')});
import {SPOTS,startBall,release,step,gesture,newGame,finish,readBest,saveBest,clamp} from './engine.js?v=1.1.0'
import {createRenderer} from './render.js?v=1.1.0'
const $=id=>document.getElementById(id),canvas=$('field'),court=$('court'),visual=createRenderer(canvas)
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
let best=readBest(storage),game,spot,ball,aim=0,power=0,drag=null,phase='ready',trail=[],last=performance.now(),carry=0,delay=0
const say=t=>{$('feedback').textContent=t;$('announce').textContent=t}
function resetShot(){
 spot=SPOTS[game.spot];ball=startBall(spot);power=0;aim=0;drag=null;trail=[];phase='ready';carry=0
 $('spot').textContent=spot.name;$('points').textContent=spot.value+' PTS'
 say(game.shots===0?'GRAB THE BALL · PULL BACK':'LINE UP YOUR SHOT');update()
}
function newRound(){game=newGame();$('finish').hidden=true;resetShot()}
function update(){
 $('score').textContent=game.score;$('shots').textContent=game.shots+'/15';$('best').textContent=best;$('streak').textContent=game.streak
 $('power-fill').style.width=Math.round(power*100)+'%';$('power-value').textContent=Math.round(power*100)+'%';$('aim-value').textContent=(aim>0?'+':'')+Math.round(aim*180/Math.PI)+'°'
}
function fire(){
 if(phase!=='ready'||power<.12)return false
 ball=release(spot,aim,power);phase='flight';trail=[];carry=0;drag=null;say('');update();return true
}
function preview(){
 if(power<.12){trail=[];return}
 const sample=release(spot,aim,power);trail=[]
 // The dotted guide shows the raw simulated trajectory, not a target-snapped shot.
 for(let i=0;i<84&&!sample.done;i++){step(sample,1/60);if(i%7===0)trail.push({...sample})}
}
function move(e){
 if(!drag||e.pointerId!==drag.id||phase!=='ready')return
 const r=canvas.getBoundingClientRect(),dx=e.clientX-drag.x,dy=e.clientY-drag.y
 const g=gesture(dx,dy,r.width,r.height);aim=g.aim;power=g.power;drag.dx=dx;drag.dy=dy;preview();update();$('feedback').textContent=power>=.12?'RELEASE TO SHOOT':'PULL BACK FOR POWER'
}
canvas.addEventListener('pointerdown',e=>{
 if(phase!=='ready'||drag||!e.isPrimary||e.button!==0)return
 const r=canvas.getBoundingClientRect(),q=visual.ballScreen(ball)
 if(!q||Math.hypot(e.clientX-r.left-q.x,e.clientY-r.top-q.y)>Math.max(30,q.r*1.65)){say('TOUCH THE BALL TO AIM');return}
 e.preventDefault();canvas.focus({preventScroll:true});drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};try{canvas.setPointerCapture(e.pointerId)}catch{}say('PULL BACK FOR POWER')
})
canvas.addEventListener('pointermove',e=>{if(drag){if(e.cancelable)e.preventDefault();move(e)}})
function cancel(){drag=null;trail=[];power=0;aim=0;say('GRAB THE BALL · PULL BACK');update()}
function releaseDrag(e){
 if(!drag||drag.id!==e.pointerId)return
 if(e.cancelable)e.preventDefault();move(e);const valid=drag.dy>=10&&power>=.12;drag=null
 if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
 if(valid)fire();else cancel()
}
canvas.addEventListener('pointerup',releaseDrag);
canvas.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)cancel()})
canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)cancel()})
protectHold(canvas,()=>{if(drag)cancel()},e=>{if(drag?.id!==e.pointerId)return;if(e.type==='pointercancel')cancel();else releaseDrag(e)});
canvas.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false})
$('again').addEventListener('click',newRound);$('new').addEventListener('click',newRound)
canvas.addEventListener('keydown',e=>{
 if(phase!=='ready')return
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')aim=clamp(aim+(e.key==='ArrowLeft'?-.025:.025),-.64,.64)
  else power=clamp(power+(e.key==='ArrowUp'?.025:-.025),0,1)
  preview();say('AIM '+Math.round(aim*180/Math.PI)+'° · POWER '+Math.round(power*100)+'%');update()
 }
 if(e.code==='Space'){e.preventDefault();if(!fire())say('ARROW UP ADDS POWER')}
})
function next(){
 if(game.over){phase='over';$('final-score').textContent=game.score+' points';$('result').textContent=game.made+' / 15 baskets · best streak '+game.bestStreak;$('finish').hidden=false;say('');update();$('again').focus({preventScroll:true})}else resetShot()
}
function loop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(phase==='flight'){
  carry+=dt;while(carry>=1/120){step(ball,1/120);carry-=1/120}
  if(ball.scored&&!ball.reported){ball.reported=true;effects.emit('match',canvas);say('SWISH! +'+(spot.value+(game.streak>=2?1:0)))}
  if(ball.done||ball.scored&&ball.y<.4){finish(game,ball.scored);best=saveBest(storage,game.score);phase='result';delay=.85;if(!ball.scored){effects.emit('blocked',canvas);say(ball.hitRim?'OFF THE RIM':'MISSED · TRY AGAIN');}update()}
 }else if(phase==='result'){ball.t+=dt;delay-=dt;if(delay<=0)next()}
 visual.draw(ball,spot,phase==='ready'?trail:[],phase==='ready'?drag:null);requestAnimationFrame(loop)
}
newRound();requestAnimationFrame(loop)
