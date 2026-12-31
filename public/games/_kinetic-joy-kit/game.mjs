import {byId,COUNT,levelFor,trial,grade,dailyIndex} from './models.mjs?v=1'
import {createEffects} from '../_effects/effects.mjs?v=1'
const $=s=>document.querySelector(s),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),pi=Math.PI
const W=360,H=230
const pts=(fn,n=80)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const c=$('canvas').getContext('2d')
function line(points,color,w=2,dash=[]){c.save();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x*W,y*H):c.moveTo(x*W,y*H));c.stroke();c.restore()}
function rect(x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x*W,y*H,w*W,h*H,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function circle(x,y,r,fill,stroke){c.beginPath();c.arc(x*W,y*H,r,0,pi*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function label(s,x,y,size=10,col='#e9eee3'){c.fillStyle=col;c.font='bold '+size+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x*W,y*H)}
function orb(x,y,r,color){let xx=x*W,yy=y*H;let g=c.createRadialGradient(xx-r*.35,yy-r*.5,1,xx,yy,r);g.addColorStop(0,'#fff8d8');g.addColorStop(.29,color);g.addColorStop(1,'#37364b');circle(x,y,r,g,'#fff6c7bb');circle(x-r*.3/W,y-r*.4/H,r*.12,'#ffffffb8')}
function scenery(g,p,a,b,level){
 const [accent,base]=g.theme;let bg=c.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#15283c');bg.addColorStop(.68,base);bg.addColorStop(1,'#1d3341');c.fillStyle=bg;c.fillRect(0,0,W,H)
 // Subtle illuminated toy workshop floor with seeded stars.
 for(let i=0;i<32;i++){let x=((i*71+level.index*13)%350+5)/W,y=((i*43+13)%215+5)/H;circle(x,y,i%5===0?1.4:.65,i%3===0?'#f7dca87a':'#fff3')}
 line([[.035,.925],[.965,.925]],'#dccaa064',1.5)
 let path=p.paths[0],end=path.at(-1),first=path[0]
 switch(g.draw){
 case 'ramp':line(path,'#263f44',16);line(path,'#b8925b',10);line(path,'#f5dcaa',2);break
 case 'bounce':rect(.05,.76,.9,.09,8,'#bd80ad','#f9bdde');for(let j=0;j<8;j++)line([[.09+j*.1,.78],[.12+j*.1,.83]],'#fbe0ec',2);break
 case 'jet':rect(.04,.84,.92,.08,10,'#274d68','#94dfde');rect(.07,.75,.085,.14,6,'#95c7c7','#f5fdf0');line([[.11,.82],first],'#b6e8e4',9);break
 case 'spring':line([[.045,.48],[.10,.48],...Array.from({length:14},(_,i)=>[.10+i*.027,.48+(i%2?.06:-.06)]),[.5,.48]],'#ffd8be',3);rect(.05,.32,.035,.32,4,'#937c9f');break
 case 'pendulum':rect(.39,.07,.22,.04,5,'#d1bc89','#fff3bf');circle(.5,.13,5,'#ffd79b','#fff');break
 case 'mirror':line([[.09,.09],[.11,.12]],'#ffe294',7);let x=.18+.64*a;line([[x-.09,.55+(b-.5)*.12],[x+.09,.47-(b-.5)*.12]],'#d5e9f0',9);line([[x-.09,.55+(b-.5)*.12],[x+.09,.47-(b-.5)*.12]],'#fff9e4',2);line(path,'#ffe79e54',7);break
 case 'magnet':rect(.16+a*.68-.1,.78,.2,.09,10,'#cf7d8a','#ffe0e5');for(let r of [.13,.20,.27]){c.beginPath();c.ellipse((.16+a*.68)*W,.79*H,r*W,r*H*.72,0,pi,pi*2);c.strokeStyle='#f4aab95b';c.stroke()};break
 case 'lever':rect(.47,.58,.06,.26,3,'#e2bd80');circle(.5,.54,5,'#e4ce9e');break
 case 'pulley':case 'counter':circle(.5,.12,16,'#d8c194','#fff1c6');circle(.5,.12,5,'#7792a1');line([[.27,.12],[.73,.12]],'#eee2bc',3);break
 case 'float':{let water=c.createLinearGradient(0,H*.56,0,H);water.addColorStop(0,'#89d9dc8f');water.addColorStop(1,'#28516f');c.fillStyle=water;c.fillRect(0,H*.56,W,H*.36);for(let j=0;j<4;j++)line(pts(t=>[t,.58+j*.08+Math.sin(t*12+j)*.011],40),'#c4f5dc44',1);rect(.83,.48,.13,.05,4,'#c29c64');break}
 case 'brake':rect(.035,.69,.93,.14,7,'#566672','#b2c3c9');line([[.04,.75],[.96,.75]],'#f0dc9b',2,[8,9]);break
 case 'glide':for(let j=0;j<5;j++)circle(.14+j*.2,.89,16,'#729b73');line([[.1,.27],[.2,.27],[.24,.23]],'#b8ecdd',1,[3,3]);break
 case 'pinball':rect(.08,.09,.84,.81,13,'#745d9455','#d9c6f4');line([[.08,.15],[.08,.84],[.92,.84],[.92,.15],[.08,.15]],'#e9bace',5);break
 case 'cable':line(pts(t=>[.1+.84*t,.25+(b*.35+.04)*Math.sin(pi*t)+.06*(.1+.84*t)]),'#e6d7ac',4);rect(.07,.24,.035,.63,4,'#658491');rect(.89,.28,.035,.59,4,'#658491');break
 case 'drip':line(path,'#c6e5eb65',28);line(path,'#a5e3edab',18);line(path,'#ebfcfd88',2);rect(.05,.07,.18,.06,7,'#b6e2e5');break
 case 'spiral':line(pts(t=>{let angle=t*8.8*pi,r=.33*(1-(.25+.58*a)*t);return[.5+r*Math.cos(angle),.51+r*Math.sin(angle)]},180),'#99d9c88e',7);circle(.5,.51,5,'#e8f8cb');break
 case 'balloon':for(let j=0;j<3;j++){circle(.1+j*.39,.2+j*.13,16,'#eef5ff30');circle(.145+j*.39,.21+j*.13,10,'#eef5ff30')}rect(.65,.9,.3,.04,5,'#a5ab83');break
 case 'sifter':rect(.09,.31+a*.12,.82,.16,10,'#b1907779','#ffdbbb');for(let j=0;j<12;j++)line([[.12+j*.063,.32+a*.12],[.12+j*.063,.47+a*.12]],'#f0d3ad75',1.4);break
 case 'switch':for(let turn of [0,.25,.5,.75,1])line(pts(t=>[.09+.8*t,.52+(turn-.5)*.82*clamp((t-.34)/.66,0,1)],45),'#aec1d06a',4);line(path,'#f0d9a5',4);break
 }
}
function pointerShape(g,x,y,i,paths,t){
 let color=i?'#a9f2d6':g.theme[0]
 if(g.draw==='mirror'){line(paths[0].slice(0,t+1),'#ffdb82',4);circle(x,y,5,'#fff0a3');return}
 if(g.draw==='pendulum')line([[.5,.13],[x,y]],'#f3dfbe',2)
 if(g.draw==='lever'){let other=paths[1][t];line([[x,y],[other[0],other[1]]],'#e1c19a',9)}
 if(['pulley','counter'].includes(g.draw))line([[x,.12],[x,y]],'#eee4bc',2)
 if(g.draw==='float'){rect(x-.06,y-.025,.12,.05,5,'#ba8d55','#fff0c1');circle(x,y-.045,8,color);return}
 if(g.draw==='brake'){rect(x-.045,y-.04,.09,.07,4,color,'#fff5cf');circle(x-.026,y+.03,4,'#232d3b');circle(x+.026,y+.03,4,'#232d3b');return}
 if(g.draw==='glide'){line([[x-.05,y+.04],[x+.075,y-.03],[x-.035,y-.05],[x-.05,y+.04]],'#fff2d0',3);return}
 if(g.draw==='cable'){line([[x,y],[x,y+.07]],'#fff4cd',2);rect(x-.038,y+.045,.076,.085,6,color,'#fff6db');return}
 if(g.draw==='balloon'){circle(x,y-.07,15,color,'#ffefda');line([[x-.025,y-.02],[x-.018,y+.025],[x+.018,y+.025],[x+.025,y-.02]],'#eee5d0',2);rect(x-.025,y+.025,.05,.035,3,'#c89961','#f9dba0');return}
 if(g.draw==='switch'){rect(x-.04,y-.04,.08,.072,4,color,'#fff6dd');circle(x-.025,y+.034,3,'#182b42');circle(x+.025,y+.034,3,'#182b42');return}
 orb(x,y,g.draw==='jet'||g.draw==='drip'?6:10,color)
}
export function mount(id){
 const g=byId[id],key='lja:'+id+':v1';let save={index:0,records:{},a:50,b:50},attempts=0,busy=false,won=false,preview=false,token=0,drag=null
 try{let p=JSON.parse(localStorage.getItem(key));if(p&&Number.isInteger(p.index)&&p.index>=0&&p.index<COUNT){save.index=p.index;save.records=p.records&&typeof p.records==='object'?p.records:{};save.a=clamp(+p.a||0,0,100);save.b=clamp(+p.b||0,0,100)}}catch{}
 let level=levelFor(g,save.index),result=trial(g,level,save.a/100,save.b/100),frame=0
 const fx=createEffects({host:$('header')})
 document.documentElement.style.setProperty('--accent',g.theme[0]);document.documentElement.style.setProperty('--theme',g.theme[1]);$('#name').textContent=g.name;$('#icon').textContent=g.icon;$('#story').textContent=g.story;$('#goal').textContent=g.goal
 $('#lab-a').textContent=g.labels[0];$('#lab-b').textContent=g.labels[1];$('#rules-copy').textContent=g.story+' '+g.goal+' Adjust both controls or drag across the scene, then Test. The glowing rings are your targets. You can retry indefinitely.'
 function persist(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
 const canvas=$('canvas')
 function paint(){
  if(!canvas.width||!canvas.height)return; c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  scenery(g,result,save.a/100,save.b/100,level)
  result.paths.forEach((p,i)=>{
   if(frame>0)line(p.slice(0,frame+1),i?'#b6f2d0a6':'#f4dfbba0',2,[3,4])
   if(preview)line(p,i?'#b6f2d0bb':'#f8e5bad0',2,[3,4])
  })
  level.targets.forEach(([x,y],i)=>{c.beginPath();c.ellipse(x*W,y*H,level.tolerance*W,level.tolerance*H,0,0,pi*2);c.fillStyle='#eccc5240';c.fill();c.strokeStyle='#ffe5a0';c.lineWidth=2;c.stroke();circle(x,y,4,'#ffdc81','#fff3c2');if(!busy)label(i===0?'TARGET':'TARGET 2',x,clamp(y-.115,.045,.95),9,'#fff0b8')})
  for(let i=0;i<result.paths.length;i++){let path=result.paths[i],[x,y]=path[frame];pointerShape(g,x,y,i,result.paths,frame)}
 }
 function update(){ $('#level').textContent='Level '+(save.index+1)+' / '+COUNT;$('#index').value=save.index+1;$('#a').value=save.a;$('#b').value=save.b;$('#va').textContent=save.a;$('#vb').textContent=save.b;$('#record').textContent=Object.keys(save.records).length+' cleared';$('#next').disabled=!won;$('#run').disabled=busy;$('#a').disabled=busy;$('#b').disabled=busy;paint();persist()}
 function reset(index=save.index){token++;busy=false;won=false;preview=false;attempts=0;save.index=clamp(index,0,COUNT-1);level=levelFor(g,save.index);result=trial(g,level,save.a/100,save.b/100);frame=0;$('#status').textContent='Adjust the controls and test your setup.';update()}
 function adjust(a,b){if(busy)return;save.a=clamp(Math.round(a),0,100);save.b=clamp(Math.round(b),0,100);result=trial(g,level,save.a/100,save.b/100);frame=0;won=false;update()}
 function run(){
  if(busy)return;attempts++;busy=true;preview=false;won=false;frame=0;let own=++token,started=performance.now();$('#status').textContent='Testing your setup…';update();fx.emit('select',canvas)
  function step(now){if(own!==token)return;frame=clamp(Math.floor((now-started)/12),0,80);paint();if(frame<80){requestAnimationFrame(step);return}
   busy=false;let score=grade(level,result);won=score.won
   if(won){save.records[save.index]=Math.max(score.stars,save.records[save.index]||0);$('#status').textContent='★'.repeat(score.stars)+'  Perfect delivery! Try the next challenge.';fx.emit('complete',canvas)}
   else{$('#status').textContent=score.error<.10?'Close! Fine-tune your controls and try again.':'Keep experimenting. The gold ring shows your target.';fx.emit('blocked',canvas)}
   update()
  }requestAnimationFrame(step)
 }
 $('#a').addEventListener('input',e=>adjust(+e.target.value,save.b));$('#b').addEventListener('input',e=>adjust(save.a,+e.target.value));$('#run').onclick=run;$('#retry').onclick=()=>reset();$('#next').onclick=()=>{if(won)reset((save.index+1)%COUNT)};$('#daily').onclick=()=>reset(dailyIndex());$('#index').onchange=e=>reset(clamp(Math.round(+e.target.value)||1,1,COUNT)-1)
 $('#hint').onclick=()=>{if(busy)return;preview=!preview;$('#status').textContent=preview?'Dotted line previews your setup. Try nudging the controls.':'Adjust the controls and test your setup.';paint()}
 $('#help').onclick=()=>$('#rules').showModal()
 function touchAdjust(x,y){let r=canvas.getBoundingClientRect();adjust((x-r.left)/r.width*100,(1-(y-r.top)/r.height)*100)}
 canvas.addEventListener('touchstart',e=>{if(busy||drag)return;e.preventDefault();let x=e.changedTouches[0];drag={kind:'touch',id:x.identifier};touchAdjust(x.clientX,x.clientY);fx.emit('select',canvas)},{passive:false})
 canvas.addEventListener('touchmove',e=>{if(drag?.kind!=='touch')return;let x=[...e.changedTouches].find(t=>t.identifier===drag.id);if(x){e.preventDefault();touchAdjust(x.clientX,x.clientY)}},{passive:false})
 for(let n of ['touchend','touchcancel'])canvas.addEventListener(n,e=>{if(drag?.kind==='touch'&&[...e.changedTouches].some(t=>t.identifier===drag.id)){e.preventDefault();drag=null}},{passive:false})
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||busy||drag)return;drag={kind:'pointer',id:e.pointerId};canvas.setPointerCapture(e.pointerId);touchAdjust(e.clientX,e.clientY);fx.emit('select',canvas)})
 canvas.addEventListener('pointermove',e=>{if(drag?.kind==='pointer'&&drag.id===e.pointerId)touchAdjust(e.clientX,e.clientY)})
 for(let n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(drag?.kind==='pointer'&&drag.id===e.pointerId)drag=null})
 canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('keydown',e=>{if(busy)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();run();return}let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();adjust(save.a+d[0],save.b+d[1])}})
 window.addEventListener('blur',()=>{drag=null});document.addEventListener('visibilitychange',()=>{drag=null});window.addEventListener('pagehide',()=>{drag=null})
 function resize(){let r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));paint()}
 new ResizeObserver(resize).observe(canvas);reset()
}
