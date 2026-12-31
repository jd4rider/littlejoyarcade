import {LEVELS,CAP,COLORS,MARKS,generate,stateFor,pourCount,fullColor,pour,collect,hint} from './model.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=2';
import {createSandArt,pourPose} from './art.mjs?v=1.1';
const $=s=>document.querySelector(s),canvas=$('canvas'),ctx=canvas.getContext('2d'),fx=createEffects({host:$('#gear')}),key='lja:sandglass-symphony:v1';
const art=createSandArt(ctx);let dirty=true;
let save={level:1,states:{},best:{}},state,history=[],selected=null,tip=null,animation=null,W=1,H=1,boxes=[],jar={x:0,y:0,w:0,h:0},gesture=null;
try{const raw=JSON.parse(localStorage.getItem(key));if(raw&&raw.states&&raw.best)save=raw}catch{}
function persist(){save.level=state.level;save.states[state.level]=state;try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
function enter(l){l=Math.max(1,Math.min(LEVELS,Math.trunc(l)||1));state=save.states[l]??stateFor(l);history=[];selected=tip=animation=gesture=null;$('#level').value=l;message('Tap or drag matching top layers. Full colors go into the large jar.');update();persist()}
const numberColors=()=>Math.min(8,4+Math.floor((state.level-1)/384));
const complete=()=>state.jar.length===numberColors();
function update(){$('#moves').textContent=state.moves+' moves';$('#undo').disabled=!history.length||!!animation;$('#prev').disabled=state.level===1;$('#next').disabled=state.level===LEVELS;$('#sub').textContent=state.jar.length+'/'+numberColors()+' colors collected · '+(save.best[state.level]?'Best '+save.best[state.level]+' moves':'Fill your art jar')}
function message(t){$('#message').textContent=t;dirty=true}
function layout(){const top=4,bottom=H-17,usable=bottom-top;const cols=Math.ceil(state.bottles.length/2),bw=Math.min(65,W/(cols+0.4)),bh=Math.min(118,usable*.33,bw*1.9);boxes=state.bottles.map((b,i)=>{const row=i<cols?0:1,j=i%cols;const count=row===0?cols:state.bottles.length-cols;return{x:(W-count*bw)/2+j*bw+(bw*.11),y:row===0?top:bottom-bh,w:bw*.78,h:bh}});const jh=Math.max(22,usable-2*bh-8),jw=Math.min(W*.46,jh*1.65);jar={x:(W-jw)/2,y:top+bh+4,w:jw,h:jh}}
function draw(t){requestAnimationFrame(draw);if(W<60||H<70||(!dirty&&!animation))return;dirty=false;ctx.clearRect(0,0,W,H);layout();
 const a=animation,p=a?Math.min(1,(t-a.start)/a.duration):0,pose=a?pourPose(boxes[a.from],a.to==='jar'?jar:boxes[a.to],p,W,H,a.to==='jar'):null;
 const jarVolume=a?.to==='jar'?a.next.jar:state.jar,jarFill=state.jar.length+(a?.to==='jar'?pose.flow:0);
 art.backdrop(W,H,boxes,jar);
 art.drawGlass(jar,{volume:jarVolume,fill:jarFill,jar:true,count:numberColors(),glassLabel:complete()?'MASTERPIECE':state.jar.length+'/'+numberColors()+' COLORS',target:tip?.to==='jar'||a?.to==='jar'});
 for(let i=0;i<boxes.length;i++){
  if(a?.from===i)continue;
  const receiving=a?.to===i,volume=receiving?a.next.bottles[i]:state.bottles[i],fill=state.bottles[i].length+(receiving?a.count*pose.flow:0);
  art.drawGlass(boxes[i],{volume,fill,active:selected===i||tip?.from===i||tip?.to===i,target:receiving,dy:receiving?pose.receiveY:0});
 }
 if(a){
  art.drawGlass(boxes[a.from],{volume:state.bottles[a.from],fill:Math.max(0,state.bottles[a.from].length-a.count*pose.flow),active:true,angle:pose.angle,dx:pose.dx,dy:pose.dy});
  if(p>.18&&p<.86)art.stream(pose,a.color,p,fx.particlesEnabled());
  if(p===1){state=a.next;animation=null;selected=null;tip=null;persist();if(complete()){save.best[state.level]=Math.min(save.best[state.level]??Infinity,state.moves);persist();fx.emit('complete',{x:W/2,y:H/2});message('Beautiful! Your sand art is complete. Next level →')}else{fx.emit('match',canvas);message(a.to==='jar'?'Color collected! Keep filling the jar.':'Smooth pour! Choose the next bottle.')}update();dirty=true}
 }
}
function hit(e){const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x>=jar.x&&x<=jar.x+jar.w&&y>=jar.y&&y<=jar.y+jar.h)return'jar';for(let i=0;i<boxes.length;i++){const b=boxes[i];if(x>=b.x-4&&x<=b.x+b.w+4&&y>=b.y-3&&y<=b.y+b.h+3)return i}return null}
function choose(a,b){if(animation||complete())return;const next=b==='jar'?collect(state,a):pour(state,a,b);if(!next){message(b==='jar'?'Fill a bottle with one color before collecting it.':'Only matching top colors or an empty bottle.');fx.emit('blocked',canvas);return}history.push(state);const c=state.bottles[a].at(-1);animation={from:a,to:b,next,color:c,count:state.bottles[a].length-next.bottles[a].length,start:performance.now(),duration:matchMedia('(prefers-reduced-motion: reduce)').matches?80:740};message('Pouring…');selected=null;tip=null;update()}
function start(e,kind,id){if(animation||complete())return;gesture={kind,id,from:hit(e),x:e.clientX,y:e.clientY};if(typeof gesture.from==='number'&&state.bottles[gesture.from].length)fx.emit('select',canvas)}
function stop(e,kind,id){if(!gesture||gesture.kind!==kind||gesture.id!==id)return;const from=gesture.from,to=hit(e),drag=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>7;gesture=null;if(to===null)return;if(drag&&typeof from==='number'&&from!==to&&state.bottles[from].length){choose(from,to);return}if(to==='jar'){if(selected!==null)choose(selected,to);return}if(selected===null){if(state.bottles[to].length){selected=to;tip=null;message(fullColor(state.bottles[to])!==null?'Tap the jar to collect this color.':'Tap a destination or drag the bottle.')}return}if(selected===to){selected=null;dirty=true;return}if(!state.bottles[selected].length){selected=state.bottles[to].length?to:null;dirty=true;return}choose(selected,to)}
canvas.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;e.preventDefault();start(e.changedTouches[0],'touch',e.changedTouches[0].identifier)},{passive:false});canvas.addEventListener('touchmove',e=>{if(gesture?.kind==='touch')e.preventDefault()},{passive:false});canvas.addEventListener('touchend',e=>{if(gesture?.kind!=='touch')return;e.preventDefault();for(const a of e.changedTouches)if(a.identifier===gesture?.id){stop(a,'touch',a.identifier);break}},{passive:false});canvas.addEventListener('touchcancel',()=>{if(gesture?.kind==='touch')gesture=null});
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;e.preventDefault();canvas.setPointerCapture(e.pointerId);start(e,'pointer',e.pointerId)});canvas.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')stop(e,'pointer',e.pointerId)});for(const ev of ['pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(gesture?.kind==='pointer'&&gesture.id===e.pointerId)gesture=null});
canvas.addEventListener('contextmenu',e=>e.preventDefault());$('#undo').onclick=()=>{if(animation||!history.length)return;state=history.pop();selected=tip=null;persist();update();message('Last pour undone.')};$('#hint').onclick=()=>{if(animation||complete())return;tip=hint(state);selected=tip?.from??null;message(tip?'Glowing bottles show a possible move.':'Try Undo or Reset.');fx.emit('select',canvas)};$('#restart').onclick=()=>{delete save.states[state.level];enter(state.level)};$('#prev').onclick=()=>enter(state.level-1);$('#next').onclick=()=>enter(state.level+1);$('#level').onchange=()=>enter($('#level').value);$('#daily').onclick=()=>enter(Math.floor(Date.now()/86400000)%LEVELS+1);$('#surprise').onclick=()=>enter(1+Math.floor(Math.random()*LEVELS));
new ResizeObserver(()=>{const r=canvas.getBoundingClientRect();W=Math.max(1,r.width);H=Math.max(1,r.height);const dpr=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);layout();dirty=true}).observe(canvas);
enter(save.level);requestAnimationFrame(draw);
