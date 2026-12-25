'use strict';
let effects=null;if(typeof document!=='undefined')import('../_effects/effects.mjs?fx=1').then(({createEffects})=>{effects=createEffects({host:document.querySelector('header')})}).catch(()=>{});

const W=5,H=5,SAVE_KEY='littlejoyarcade.boo-and-breakfast.v1';
const dishes=[['☕','Moon cocoa'],['🥞','Midnight pancakes'],['🥣','Pumpkin porridge']];
const levels=[
 {name:'The Welcome Suite',ghost:11,food:0,heat:6,walls:[16],blocks:[6,8,12,14,18,20],hint:'Try hatch 2. The ghost is straight ahead.'},
 {name:'The Lavender Room',ghost:8,food:1,heat:6,walls:[10,12],blocks:[18,13,7,15,21],hint:'Try hatch 5 and turn left on the second row.'},
 {name:'The Attic Nook',ghost:6,food:2,heat:6,walls:[13,8],blocks:[11,12,15,17,19,21],hint:'Try hatch 4, then turn left on the ghost’s row.'},
 {name:'The Quiet Quarters',ghost:14,food:0,heat:5,walls:[13,19],blocks:[24,23,7],hint:'Hatch 2 is too far. Turn right from hatch 3 on the middle row.'},
 {name:'The Bell Tower',ghost:3,food:2,heat:7,walls:[16,6,1],blocks:[13,18,22,23,8,15,9,4],hint:'Reach the top with hatch 2, then turn right.'}
];
function trace(level,lane,mirror,side){
 let x=lane,y=H,dx=0,dy=-1;const path=[];
 while(true){
  x+=dx;y+=dy;
  if(x<0||x>=W||y<0||y>=H)return {path,result:'exit'};
  const id=y*W+x;if(level.blocks.includes(id))return {path,result:'block'};
  path.push(id);
  if(id===level.ghost)return {path,result:'guest'};
  if(id===mirror){dx=side;dy=0;}
 }
}
if(typeof module!=='undefined')module.exports={trace,levels};
if(typeof document!=='undefined') boot();
function boot(){
 const E=id=>document.getElementById(id);
 let save={relaxed:false,bestMisses:null};
 try{const entry=JSON.parse(localStorage.getItem(SAVE_KEY));if(entry){save.relaxed=entry.relaxed===true;if(Number.isInteger(entry.bestMisses)&&entry.bestMisses>=0&&entry.bestMisses<=2)save.bestMisses=entry.bestMisses;}}catch{}
 const persist=()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch{}};
 let cleanRegular=!save.relaxed;
 let idx=0,hush=save.relaxed,lane=1,mirror=-1,side=-1,food=0,busy=false,strikes=0,served=0,attempts=0,ended=false,focusIdx=21;
 const board=E('board'),cells=[],hatches=[],foods=[];
 const make=(container,label,fn)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;container.append(b);return b};
 const level=()=>levels[idx];
 const status=msg=>{E('status').textContent=msg};
 for(let id=0;id<W*H;id++){
  const b=make(board,'',()=>{if(busy||ended||level().blocks.includes(id)||id===level().ghost)return;mirror=mirror===id?-1:id;focusIdx=id;draw();});
  b.onfocus=()=>{focusIdx=id;roving()};
  b.onkeydown=e=>{const d={ArrowUp:-W,ArrowDown:W,ArrowLeft:-1,ArrowRight:1}[e.key]; if(!d)return;const next=id+d;if(next<0||next>=cells.length||(Math.abs(d)===1&&Math.floor(id/W)!==Math.floor(next/W)))return;e.preventDefault();cells[next].focus()};
  cells.push(b);
 }
 for(let i=0;i<W;i++)hatches.push(make(E('channels'),'Kitchen hatch '+(i+1),()=>{if(!busy&&!ended){lane=i;draw()}}));
 dishes.forEach(([icon,name],i)=>{const b=make(E('foods'),name,()=>{if(!busy&&!ended){food=i;draw()}});b.textContent=icon;b.title=name;foods.push(b)});
 const setPressed=(b,v)=>b.setAttribute('aria-pressed',String(v));
 function roving(){cells.forEach((b,i)=>b.tabIndex=i===focusIdx?0:-1)}
 function draw(){
  const l=level(),route=trace(l,lane,mirror,side), trail=new Set(route.path);
  E('room').textContent=(idx+1)+'/'+levels.length+' • '+l.name;E('flames').textContent=hush?'∞ warmth':'♨ '+l.heat+' steps • '+(3-strikes)+' chances';
  E('record').textContent=save.bestMisses===null?'Best: no regular clear yet':'Best: '+save.bestMisses+' '+(save.bestMisses===1?'miss':'misses');
  setPressed(E('mode'),hush);E('mode').textContent='Relaxed: '+(hush?'on':'off');
  cells.forEach((b,i)=>{
   const block=l.blocks.includes(i),wall=l.walls.includes(i),ghost=i===l.ghost,isMirror=i===mirror;
   b.className=[block?'block':'',wall?'wall':'',ghost?'ghost':'',isMirror?'mirror':'',trail.has(i)?'path':''].filter(Boolean).join(' ');
   b.textContent=ghost?'👻':block?'▦':isMirror?(side<0?'↰':'↱'):'';
   if(ghost){const order=document.createElement('b');order.textContent=dishes[l.food][0];b.append(order)}
   b.setAttribute('aria-label','Row '+(1+Math.floor(i/W))+', column '+(1+i%W)+': '+(block?'furniture':ghost?'ghost orders '+dishes[l.food][1]:wall?'passable wall':'floor'));
   b.setAttribute('aria-disabled',String(block||ghost));setPressed(b,isMirror);
  });
  hatches.forEach((b,i)=>{b.textContent=(i+1)+' ↑';setPressed(b,lane===i)});
  foods.forEach((b,i)=>setPressed(b,food===i));
  E('turn').textContent=side<0?'↰ Left':'↱ Right';
  E('launch').disabled=busy||ended;E('mode').disabled=busy||ended;
  roving();
 }
 function next(){lane=0;mirror=-1;side=-1;food=0;attempts=0;draw();status('Order: '+dishes[level().food][1]+'. Place a turn and serve.')}
 function end(win){ended=true;if(win&&cleanRegular&&!hush&&(save.bestMisses===null||strikes<save.bestMisses)){save.bestMisses=strikes;persist()}draw();E('finish').hidden=false;E('finishIcon').textContent=win?'👻 ✨':'☾';E('finishTitle').textContent=win?'Full house, happy haunts!':'The kitchen is closed';E('finishText').textContent=served+' of '+levels.length+' ghosts served.'+(win?' See you next moonrise.':' Try again, or switch to Relaxed for unlimited chances.');E('finish').focus()}
 E('mode').onclick=()=>{if(!busy&&!ended){hush=!hush;if(hush)cleanRegular=false;save.relaxed=hush;persist();draw();status(hush?'Relaxed mode: warmth and misses don’t count.':'Regular mode: three misses close the kitchen.')}};
 E('turn').onclick=()=>{if(!busy&&!ended){side=-side;draw()}};
 E('again').onclick=()=>{idx=served=strikes=0;ended=false;cleanRegular=!hush;E('finish').hidden=true;next();lane=1;draw();E('mode').focus()};
 E('launch').onclick=async()=>{
  if(busy||ended)return;busy=true;draw();const l=level(),{path,result}=trace(l,lane,mirror,side);
  const speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:105;
  for(const id of path){const b=cells[id];b.dataset.tray=dishes[food][0];b.classList.add('flight');if(speed)await new Promise(r=>setTimeout(r,speed));b.classList.remove('flight')}
  const miss=result==='block'?'That tray hit furniture.':result==='exit'?'The tray slid out of the inn.':food!==l.food?'Right ghost, wrong dish.':!hush&&path.length>l.heat?'Brr! That tray arrived cold.':'';
  busy=false;
  if(!miss){effects?.emit(idx===levels.length-1?'complete':'match',cells[l.ghost]);served++;if(idx===levels.length-1){end(true);return}idx++;next();status('Served hot! Next order: '+dishes[level().food][1]+'.');return}
  effects?.emit('blocked',cells[l.ghost]);attempts++;if(!hush&&++strikes===3){end(false);return}draw();status(miss+' '+(attempts>=1?l.hint:''));
 };
 draw();status('First order: Moon cocoa. Hatch 2 sends it straight to the guest.');
}
