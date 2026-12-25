import {COLS,ROWS,SIZE,COLORS,WILD,LEVELS,createState,neighbors,axial,xy,validPrefix,validPath,appendPath,pathColor,commitChain,bestHint,readSave,writeSave} from './engine.mjs?v=1';
import {createEffects} from '../_effects/effects.mjs?v=1';
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d',{alpha:false}),view=$('view'),W=320,H=286,R=24.2,reduced=matchMedia('(prefers-reduced-motion: reduce)');
ctx.setTransform(2,0,0,2,0,0);
const fx=createEffects({host:document.querySelector('header')});
let save=readSave(localStorage),level=save.last,state=save.state,path=[],cursor=0,drag=null,animation=null,hintPath=[],hintUntil=0,lastTip='',raf=0;
const colors={R:{light:'#ffd3cc',mid:'#f46b91',dark:'#8a315b',edge:'#ffc2a9',icon:'◆'},G:{light:'#d7ffb9',mid:'#54d7ab',dark:'#258b81',edge:'#c6f8cd',icon:'✚'},B:{light:'#c8f6ff',mid:'#66b9f5',dark:'#315fbd',edge:'#b5e9fc',icon:'▲'},Y:{light:'#ffffcc',mid:'#ffc66a',dark:'#bb7433',edge:'#ffe8a3',icon:'✦'},P:{light:'#f6dbff',mid:'#ba98ef',dark:'#6d49ae',edge:'#e9d3ff',icon:'⬟'},W:{light:'#ffffff',mid:'#e2f5eb',dark:'#8aa9c5',edge:'#fcf6dd',icon:'◇'}};
export const center=i=>{let {r,c}=xy(i);return [49+c*47+(r&1)*23.5,34+r*43]};
const now=()=>performance.now(),setText=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function polygon(pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function hex(x,y,r){return Array.from({length:6},(_,i)=>{let a=(i*60-90)*Math.PI/180;return [x+r*Math.cos(a),y+r*Math.sin(a)]})}
function facet(x,y,c,star,id,scale=1){const p=colors[c],r=17*scale,ar=c==='B'?1.08:c==='G'?1.04:1;let shape;
 if(c==='R')shape=[[x,y-r*1.12],[x+r*.94,y-r*.2],[x+r*.65,y+r*.69],[x,y+r*1.02],[x-r*.65,y+r*.69],[x-r*.94,y-r*.2]];
 else if(c==='B')shape=[[x,y-r*1.07],[x+r*.98,y+r*.57],[x+r*.45,y+r*.87],[x-r*.45,y+r*.87],[x-r*.98,y+r*.57]];
 else if(c==='G')shape=[[x-r*.70,y-r],[x+r*.70,y-r],[x+r,y-r*.48],[x+r,y+r*.48],[x+r*.70,y+r],[x-r*.70,y+r],[x-r,y+r*.48],[x-r,y-r*.48]];
 else shape=Array.from({length:c==='Y'?8:6},(_,i)=>{let a=(i*(c==='Y'?45:60)-90)*Math.PI/180;return[x+r*Math.cos(a),y+r*ar*Math.sin(a)]});
 ctx.save();ctx.translate(0,1.8);polygon(shape);ctx.fillStyle='#08182190';ctx.fill();ctx.restore();
 polygon(shape);let grad=ctx.createLinearGradient(x-r,y-r,x+r,y+r);grad.addColorStop(0,p.light);grad.addColorStop(.42,p.mid);grad.addColorStop(1,p.dark);ctx.fillStyle=grad;ctx.fill();ctx.lineWidth=1.25;ctx.strokeStyle=p.edge;ctx.stroke();
 // Crown and girdle facets provide a faceted, original jewel look.
 polygon([shape[0],shape[1],[x+r*.28,y-r*.13],[x-r*.34,y-r*.19]]);ctx.fillStyle=p.light+'aa';ctx.fill();
 polygon([shape[Math.floor(shape.length/2)],shape[Math.floor(shape.length/2)+1],[x-r*.23,y+r*.18],[x+r*.20,y+r*.12]]);ctx.fillStyle=p.dark+'b8';ctx.fill();
 for(let i=0;i<shape.length;i++){ctx.beginPath();ctx.moveTo(...shape[i]);ctx.lineTo(x+r*.13*Math.cos(i*1.2),y+r*.13*Math.sin(i*1.2));ctx.strokeStyle='#ffffff32';ctx.lineWidth=.65;ctx.stroke()}
 if(c===WILD){ctx.beginPath();ctx.arc(x-r*.14,y-r*.14,r*.38,0,Math.PI*2);ctx.fillStyle='#e8ffff85';ctx.fill();ctx.strokeStyle='#c3ecf3';ctx.lineWidth=1;ctx.stroke()}
 ctx.fillStyle='#ffffffb0';ctx.fillRect(x-r*.39,y-r*.48,2.3*scale,2.3*scale);ctx.fillStyle='#fff5d0a0';ctx.font='bold '+Math.round(9*scale)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.icon,x,y+2);
 if(star){ctx.beginPath();for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,d=i%2?r*.32:r*.64,xx=x+Math.cos(a)*d,yy=y+Math.sin(a)*d;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.closePath();ctx.fillStyle='#fff6bd';ctx.fill();ctx.strokeStyle='#876c3c';ctx.lineWidth=1;ctx.stroke()}
}
function background(){let g=ctx.createRadialGradient(140,85,8,160,140,205);g.addColorStop(0,'#345b66');g.addColorStop(.65,'#203b4b');g.addColorStop(1,'#142b39');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let k=0;k<54;k++){let x=(k*71+19)%W,y=(k*43+7)%H;ctx.fillStyle=k%3===0?'#c2dccc30':'#7db9bb1b';ctx.fillRect(x,y,k%2?1:2,k%2?1:2)}}
function draw(){
 background();
 const hint=now()<hintUntil?hintPath:[],selected=new Set(path);
 for(let i=0;i<SIZE;i++){let [x,y]=center(i),frost=state.ice[i];polygon(hex(x,y,R));ctx.fillStyle=selected.has(i)?'#b7d6a93f':frost?'#5b879f66':'#1b354359';ctx.fill();ctx.strokeStyle=selected.has(i)?'#ffe4a2':hint.includes(i)?'#f2d594':frost?'#9ee1ffac':'#6b9c9a66';ctx.lineWidth=selected.has(i)?2:hint.includes(i)?2:1;ctx.stroke();if(frost){let h=hex(x,y,R-2);for(let j of [0,2,4]){ctx.beginPath();ctx.moveTo(...h[j]);ctx.lineTo(x+(h[j][0]-x)*.68,y+(h[j][1]-y)*.68);ctx.strokeStyle='#c7f3ff';ctx.lineWidth=1.5;ctx.stroke()}if(frost===2){ctx.fillStyle='#eefaff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 8px system-ui';ctx.fillText('2',x+14,y+15)}}}
 if(path.length>1){ctx.beginPath();path.forEach((i,j)=>{let [x,y]=center(i);j?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.strokeStyle='#fce4a54f';ctx.lineWidth=10;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.strokeStyle='#fff1c9';ctx.lineWidth=2.6;ctx.stroke()}
 let t=animation?Math.min(1,(now()-animation.start)/animation.duration):1,ease=1-Math.pow(1-t,3);
 for(let i=0;i<SIZE;i++){let g=state.board[i],[x,y]=center(i);if(animation&&t<1){let f=animation.byId.get(g.id);if(f?.from>=0){let [a,b]=center(f.from);x=a+(x-a)*ease;y=b+(y-b)*ease}else y-=Math.max(24,43*(xy(i).r+1))*(1-ease)}
 facet(x,y,g.color,g.star,g.id,selected.has(i)?1.08:1)}
 if(animation&&t<1&&fx.particlesEnabled()&&!reduced.matches){for(let rem of animation.removed.slice(0,40)){let [x,y]=center(rem.i);for(let j=0;j<4;j++){let a=j*Math.PI/2+rem.i,rad=8+t*20;ctx.globalAlpha=1-t;ctx.fillStyle=colors[rem.color].edge;ctx.fillRect(x+Math.cos(a)*rad,y+Math.sin(a)*rad,2.5,2.5)}}ctx.globalAlpha=1}
 if(document.activeElement===canvas&&!drag){let [x,y]=center(cursor);polygon(hex(x,y,R+1));ctx.strokeStyle='#fef5cc';ctx.lineWidth=1.5;ctx.setLineDash([3,3]);ctx.stroke();ctx.setLineDash([])}
}
function resize(){let w=Math.max(1,Math.min(view.clientWidth,view.clientHeight*W/H));canvas.style.width=w+'px';canvas.style.height=w*H/W+'px';draw()}
new ResizeObserver(resize).observe(view);window.addEventListener('resize',resize);
function persist(){save.last=level;save.state=state;writeSave(localStorage,save)}
function goals(){let g=LEVELS[level].goal,defs=[];for(const [c,v] of Object.entries(g.collect||{}))defs.push([colors[c].icon,c,state.counts[c],v,colors[c].edge]);if(g.clearIce){let total=Object.values(LEVELS[level].ice||{}).reduce((a,b)=>a+b,0),left=state.ice.reduce((a,b)=>a+b,0);defs.push(['❄','Ice',total-left,total,'#bce9ff'])}if(g.bursts)defs.push(['★','Star',state.bursts,g.bursts,'#ffe3a0']);if(g.cascades)defs.push(['↯','Cascade',state.cascades,g.cascades,'#b7e9bf']);let key=JSON.stringify(defs);if($('goals').dataset.key===key)return;$('goals').dataset.key=key;$('goals').replaceChildren(...defs.map(([icon,c,n,v,clr])=>{let e=document.createElement('span'),b=document.createElement('b');b.textContent=icon;b.style.setProperty('--g',clr);e.append(b,document.createTextNode((c.length>1?c+' ':'')+Math.min(n,v)+'/'+v));e.className=n>=v?'done':'';e.setAttribute('aria-label',c+' goal '+n+' of '+v);return e}))}
function hud(){let l=LEVELS[level];setText($('level-name'),l.name);setText($('level-num'),'Chamber '+(level+1)+' / '+LEVELS.length);setText($('moves'),'Moves '+state.movesLeft);$('prev').disabled=level===0;$('next').disabled=level+1>=save.unlocked;goals();let color=path.length?pathColor(state.board,path):null;setText($('chain-count'),path.length+' linked'+(color&&path.length>=6?' ★':''));$('match').disabled=!!animation||state.status!=='playing'||!validPath(state.board,path);$('clear').disabled=!path.length||!!animation;$('hint').disabled=!!animation||state.status!=='playing';canvas.dataset.level=String(level+1);canvas.dataset.status=state.status;canvas.dataset.moves=String(state.movesLeft);canvas.dataset.path=String(path.length);canvas.dataset.animating=animation?'true':'false'}
function say(t){lastTip=t;setText($('tip'),t)}
function afterEnd(){
 if(state.status==='playing')return;
 $('overlay').hidden=false;if(state.status==='won'){setText($('result-title'),'Chamber cleared!');setText($('result-text'),state.movesUsed+' move'+(state.movesUsed===1?'':'s')+' • '+state.cascades+' extra cascades');setText($('continue'),level===LEVELS.length-1?'Replay grotto':'Next chamber');$('continue').onclick=()=>start(level===LEVELS.length-1?0:level+1)}
 else{setText($('result-title'),'Try another chain');setText($('result-text'),state.movesLeft===0?'No moves left. Choose your chains carefully.':'No matching chain remains. Start the chamber again.');setText($('continue'),'Try again');$('continue').onclick=()=>start(level)}
}
function start(i){if(i<0||i>=save.unlocked)return;level=i;state=createState(i);path=[];hintPath=[];cursor=0;animation=null;drag=null;$('overlay').hidden=true;persist();say(LEVELS[i].tip);hud();draw()}
function fxPoint(i){const r=canvas.getBoundingClientRect(),[x,y]=center(i);return {x:r.left+x/W*r.width,y:r.top+y/H*r.height}}
function commit(){if(animation||state.status!=='playing')return;let last=path.at(-1),r=commitChain(state,path);if(!r.ok){say('Link at least three adjacent gems of one color.');fx.emit('blocked',fxPoint(last??0));return}
 let oldCascade=state.cascades,oldBurst=state.bursts,count=r.events.reduce((a,e)=>a+e.removed.length,0);
 state=r.state;path=[];hintPath=[];drag=null;animation={start:now(),duration:reduced.matches?1:320,byId:new Map(r.falls.map(x=>[x.id,x])),removed:r.events.flatMap(e=>e.removed)};
 if(state.status==='won'){save.unlocked=Math.min(LEVELS.length,Math.max(save.unlocked,level+2));let old=Number(save.best[level]);if(!old||state.movesUsed<old)save.best[level]=state.movesUsed}
 persist();fx.emit(state.status==='won'?'complete':'match',fxPoint(last));say(state.cascades>oldCascade?'Cascade ×'+(state.cascades-oldCascade+1)+'! '+count+' gems cleared.':state.bursts>oldBurst?'Star burst! '+count+' gems cleared.':count+' gems cleared.');hud();draw()
}
function loc(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function hit([x,y]){let best=-1,d=Infinity;for(let i=0;i<SIZE;i++){let [a,b]=center(i),m=(x-a)**2+(y-b)**2;if(m<d){d=m;best=i}}return d<(R*1.02)**2?best:-1}
function choose(i,fresh=false){if(i<0)return false;let old=path;let next=appendPath(state.board,path,i);if(next===old&&fresh&&path.at(-1)!==i)next=[i];if(!path.length)next=[i];if(next!==path){path=next;cursor=i;hintPath=[];hud();draw();return true}return false}
canvas.addEventListener('pointerdown',e=>{if(animation||state.status!=='playing'||drag||e.button>0)return;let p=loc(e),i=hit(p);if(i<0)return;e.preventDefault();canvas.setPointerCapture?.(e.pointerId);canvas.focus({preventScroll:true});choose(i,true);drag={id:e.pointerId,last:p,start:p,moved:false}});
canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||animation)return;e.preventDefault();let p=loc(e),[x,y]=drag.last,dist=Math.hypot(p[0]-x,p[1]-y),steps=Math.max(1,Math.ceil(dist/8));if(Math.hypot(p[0]-drag.start[0],p[1]-drag.start[1])>5)drag.moved=true;for(let k=1;k<=steps;k++){let i=hit([x+(p[0]-x)*k/steps,y+(p[1]-y)*k/steps]);if(i>=0)choose(i)}drag.last=p});
canvas.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();let moved=drag.moved;drag=null;if(moved&&validPath(state.board,path))commit();else{hud();draw()}});
const cancel=e=>{if(drag&&e.pointerId===drag.id){drag=null;path=[];hud();draw()}};
canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);canvas.addEventListener('contextmenu',e=>e.preventDefault());
const navKeys={ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0],ArrowUp:[0,-1],w:[0,-1],q:[0,-1],e:[1,-1],ArrowDown:[0,1],s:[0,1],z:[-1,1],c:[0,1]};
canvas.addEventListener('keydown',e=>{if(animation||state.status!=='playing')return;const k=e.key.length===1?e.key.toLowerCase():e.key;let d=navKeys[k];if(d){e.preventDefault();let a=axial(cursor),i=neighbors(cursor).find(j=>{let b=axial(j);return b.q-a.q===d[0]&&b.r-a.r===d[1]});if(i!==undefined)cursor=i;draw()}else if(k===' '){e.preventDefault();choose(cursor,true)}else if(k==='Enter'){e.preventDefault();commit()}else if(k==='Backspace'||k==='Escape'){e.preventDefault();path=k==='Escape'?[]:path.slice(0,-1);hud();draw()}});
$('match').onclick=commit;$('clear').onclick=()=>{path=[];hintPath=[];hud();draw()};$('hint').onclick=()=>{if(animation||state.status!=='playing')return;path=[];hintPath=bestHint(state)||[];hintUntil=now()+2500;say(hintPath.length?'Try the highlighted chain.':'No matching chain remains.');hud();draw()};$('restart').onclick=()=>start(level);$('prev').onclick=()=>start(level-1);$('next').onclick=()=>start(level+1);$('help').onclick=()=>{$('help-dialog').showModal()};
function frame(){if(animation&&now()-animation.start>=animation.duration){animation=null;hud();afterEnd();draw()}else if(animation||hintPath.length&&now()<hintUntil)draw();else if(hintPath.length){hintPath=[];draw()}raf=requestAnimationFrame(frame)}
say(LEVELS[level].tip);hud();resize();if(state.status!=='playing')afterEnd();raf=requestAnimationFrame(frame);
