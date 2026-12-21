import {SPOTS,startBall,release,step,gesture,newGame,finish,readBest,saveBest,clamp} from './engine.js'
import {createRenderer} from './render.js'
const $=id=>document.getElementById(id),canvas=$('field'),court=$('court'),visual=createRenderer(canvas)
const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)}
let best=readBest(storage),game,spot,ball,aim=0,power=.55,drag=null,phase='ready',trail=[],last=performance.now(),carry=0,delay=0
const say=t=>{$('feedback').textContent=t;$('announce').textContent=t}
function resetShot(){
 spot=SPOTS[game.spot];ball=startBall(spot);power=spot.target;aim=0;drag=null;trail=[];phase='ready';carry=0
 $('spot').textContent=spot.name;$('points').textContent=spot.value+' PTS'
 $('sweet').style.left=((spot.target-.045-.14)/.86*100)+'%';$('sweet').style.width=(.09/.86*100)+'%'
 say(game.shots===0?'SWIPE UP TO SHOOT':'LINE UP YOUR SHOT');update()
}
function newRound(){game=newGame();$('finish').hidden=true;resetShot()}
function update(){
 $('score').textContent=game.score;$('shots').textContent=game.shots+'/15';$('best').textContent=best;$('streak').textContent=game.streak
 $('power').value=Math.round(power*100);$('power-value').textContent=Math.round(power*100)+'%';$('power').disabled=phase!=='ready';$('shoot').disabled=phase!=='ready'
}
function fire(){
 if(phase!=='ready')return
 ball=release(spot,aim,power);phase='flight';trail=[];carry=0;say('');update()
}
function preview(){const sample=release(spot,aim,power);trail=[];for(let i=0;i<68&&!sample.done;i++){step(sample,1/60);if(i%7===0)trail.push({...sample})}}
function move(e){
 if(!drag||e.pointerId!==drag.id||phase!=='ready')return
 const r=canvas.getBoundingClientRect(),dx=e.clientX-drag.x,dy=e.clientY-drag.y
 const g=gesture(dx,dy,r.width,r.height);aim=g.aim;power=g.power;drag.distance=Math.hypot(dx,dy);drag.dy=dy;preview();update();$('feedback').textContent='RELEASE TO SHOOT'
}
canvas.addEventListener('pointerdown',e=>{if(phase!=='ready'||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0,dy:0};canvas.setPointerCapture(e.pointerId);e.preventDefault()})
canvas.addEventListener('pointermove',e=>{if(drag)move(e)})
canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;move(e);const valid=drag.distance>=12&&drag.dy< -10;drag=null;if(valid)fire();else{power=spot.target;aim=0;trail=[];say('SWIPE UP TO SHOOT');update()}})
canvas.addEventListener('pointercancel',()=>{drag=null;trail=[];update()})
$('power').addEventListener('input',e=>{if(phase==='ready'){power=Number(e.target.value)/100;preview();update()}})
$('shoot').addEventListener('click',fire);$('again').addEventListener('click',newRound)
$('new').addEventListener('click',newRound)
document.addEventListener('keydown',e=>{
 if(phase==='ready'&&e.target.tagName!=='INPUT'){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();aim=clamp(aim+(e.key==='ArrowLeft'?-.045:.045),-.75,.75);preview();say(aim===0?'CENTERED':'AIM '+Math.round(Math.abs(aim)*100)+'% '+(aim<0?'LEFT':'RIGHT'))}
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();fire()}
 }
})
function next(){
 if(game.over){phase='over';$('final-score').textContent=game.score+' points';$('result').textContent=game.made+' / 15 baskets · best streak '+game.bestStreak;$('finish').hidden=false;say('');update();$('again').focus({preventScroll:true})}else resetShot()
}
function loop(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(phase==='flight'){
  carry+=dt;while(carry>=1/120){step(ball,1/120);carry-=1/120}
  if(ball.scored&&!ball.reported){ball.reported=true;say('SWISH! +'+(spot.value+(game.streak>=2?1:0)))}
  if(ball.done||ball.scored&&ball.y<.4){finish(game,ball.scored);best=saveBest(storage,game.score);phase='result';delay=.85;if(!ball.scored)say(ball.hitRim?'OFF THE RIM':'MISSED · TRY AGAIN');update()}
 }else if(phase==='result'){delay-=dt;if(delay<=0)next()}
 visual.draw(ball,spot,phase==='ready'?trail:[]);requestAnimationFrame(loop)
}
newRound();requestAnimationFrame(loop)
