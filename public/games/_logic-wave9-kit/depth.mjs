// Original vector illustrations; no external assets. Everything is keyed to
// the live view model and does not read the solution or change any puzzle.
const skins={
 'spiral-galaxy-garden':'galaxy','bent-room-mosaic':'mosaic','double-chocolate-halves':'chocolate','border-count-rooms':'houses',
 'celestial-room-loop':'celestial','counted-snake-path':'snake','neighbor-number-grove':'grove','congruent-twin-rooms':'mirror',
 'triangle-white-rooms':'origami','heteromino-harbor':'harbor','ordered-gate-trail':'trail','creek-corner-tally':'creek'
};
export const skinFor=slug=>skins[slug];
const svg=(v)=>'<svg class="depth-art" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+v+'</svg>';
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const diamond=(x,y,r,fill)=>path('M'+x+' '+(y-r)+' '+(x+r)+' '+y+' '+x+' '+(y+r)+' '+(x-r)+' '+y+'Z',fill);
const stroke=(d,c,w)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"');
const rect=(x,y,w,h,fill,rx=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const ellipse=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const rail=(dirs,base,shine)=>dirs.map(([x,y])=>stroke('M32 32 '+(32+x*34)+' '+(32+y*34),base,18)+stroke('M32 29 '+(32+x*34)+' '+(29+y*34),shine,11)).join('');
const isFilled=c=>['filled','goal','sample'].includes(c?.v);
function tree(active){
 const trunk=path('M26 57L28 30 36 30 39 57Z','#79513b')+stroke('M31 43L31 55','#ffca82',2);
 return ellipse(32,58,19,4,'#203a312e')+trunk+path('M11 32Q4 17 20 13Q23 0 37 7Q56 7 57 25Q64 35 45 43Q18 50 11 32Z',active?'#417943':'#7b976a')+path('M13 29Q7 17 23 15Q27 5 39 12Q49 10 50 23Q46 33 32 35Q20 38 13 29Z',active?'#85b75b':'#c3d3a2')+circle(42,19,4,'#e1f5b3');
}
function art(s,c,i,cells,n,dirs,visited){
 const v=c.v,t=c.t,filled=v==='filled',gold=v==='goal',sample=v==='sample',hole=v==='hole',on=filled||gold||sample;
 if(s==='galaxy'){
  if(!on)return svg(circle(13,17,1.5,'#d8dff7')+circle(50,47,1,'#a3cbe4')+circle(39,9,1,'#edd3ad'));
  let spiral=stroke('M32 32Q42 21 51 31Q58 48 36 55Q9 62 6 32Q1 9 30 7Q55 8 57 25','#d8e1ffb0',3)+stroke('M33 33Q23 42 14 30Q8 14 29 13Q46 12 52 30Q55 49 33 50','#e7f2ff9a',2);
  return svg(ellipse(32,34,29,25,'#1420397a')+spiral+circle(32,32,gold?11:8,gold?'#ffdf9d':'#c3dcff')+circle(34,30,3,'#fff')+diamond(11,10,3,'#fff')+diamond(53,50,3,'#cce5ff'));
 }
 if(s==='mosaic'){
  return svg(on?rect(5,7,54,52,'#49342d',8)+rect(5,4,54,50,c.color||'#dcbf82',8)+path('M5 12 12 4H52L59 11 52 17H12Z','#fff7d445')+path('M12 18 32 9 52 18 32 31Z','#ffe4b735')+path('M12 32 32 23 52 32 32 47Z','#43222d36')+diamond(32,29,10,'#fff0c450'):rect(8,8,48,48,'#503d354d',6)+diamond(32,32,13,'#e6c8a93d'));
 }
 if(s==='chocolate'){
  const dark=t.includes('●'), top=dark?'#7b432b':'#f1d6a3',edge=dark?'#43281e':'#c48f56';
  return svg(rect(4,7,56,54,edge,7)+rect(4,3,56,53,top,7)+rect(10,9,44,41,dark?'#955637':'#fff0cc',6)+path('M10 15 17 9H48L54 15 47 20H17Z','#fff5d54d')+stroke('M16 40Q32 47 48 40',edge,2)+circle(52,49,2,'#fff5d475'));
 }
 if(s==='houses'){
  if(!filled)return svg(rect(7,7,50,50,'#566e5460',4)+stroke('M7 50 50 7M15 57 57 15','#a1bd8e36',1));
  return svg(ellipse(32,57,26,5,'#2435294a')+rect(13,27,38,28,'#d5b996',3)+path('M4 29 32 6 60 29 53 34 32 15 11 34Z',c.color||'#a76d51')+stroke('M10 27 32 10 54 27','#fff2cf83',3)+rect(26,36,12,19,'#74604b')+rect(17,35,8,9,'#b8e4e1')+rect(39,35,8,9,'#b8e4e1'));
 }
 if(s==='celestial'){
  if(hole)return '';
  if(!c.room){if(!filled)return svg(stroke(t==='│'?'M32 0V64':'M0 32H64','#7189ad75',3));return svg(stroke(t==='┃'?'M32 0V64':'M0 32H64','#688bff',14)+stroke(t==='┃'?'M32 0V64':'M0 32H64','#eff9ff',5));}
  if(t.includes('☀'))return svg(Array.from({length:8},(_,k)=>{let a=k*Math.PI/4;return stroke('M'+(32+Math.cos(a)*18)+' '+(32+Math.sin(a)*18)+' '+(32+Math.cos(a)*26)+' '+(32+Math.sin(a)*26),'#f8ca6c',3)}).join('')+circle(32,32,14,'#ffb74a')+circle(28,28,7,'#ffe29a'));
  if(t.includes('☾'))return svg(path('M40 8A24 24 0 1 0 54 45Q19 53 24 18Q28 12 40 8Z','#dcefff')+diamond(47,15,5,'#fce5a6'));
  return svg(circle(32,32,filled?13:5,filled?'#e7efff':'#96aec0')+circle(29,29,filled?4:1,'#fff'));
 }
 if(s==='snake'){
  if(!on)return svg(path('M6 53Q12 31 25 49Q40 26 58 48L58 60H6Z','#63804f33'));
  let body=rail(dirs,'#365931','#86bc58')+circle(32,32,14,'#528c45')+circle(29,28,9,'#a2c66c');
  if(t==='H')body+=ellipse(32,32,20,16,'#9fc875')+circle(24,26,4,'#fff8d5')+circle(40,26,4,'#fff8d5')+circle(25,26,2,'#242e20')+circle(39,26,2,'#242e20')+stroke('M28 39Q32 41 36 39','#426944',2);
  if(t==='T')body+=path('M20 37Q34 45 43 18Q45 46 34 52Z','#76aa4c');
  return svg(body);
 }
 if(s==='grove')return svg(tree(on));
 if(s==='mirror'){
  if(hole)return svg(rect(9,9,46,46,'#151b2d',4)+stroke('M14 14 50 50M14 50 50 14','#53617b',3));
  if(!on)return svg(rect(7,7,50,50,'#b6c7e72b')+stroke('M12 47 47 12','#e0f4ff38',5));
  return svg(rect(5,8,54,52,'#675d83',7)+rect(5,4,54,52,gold?'#efd4a2':'#91b1d1',7)+path('M10 13 16 8H52L10 43Z','#f9ffff80')+path('M53 15 53 50H18Z','#5d7cb970')+diamond(32,30,9,'#eaf6ff8a'));
 }
 if(s==='origami'){
  if(gold)return svg(rect(5,7,54,53,'#b88d46')+rect(5,4,54,52,'#fae1a6')+stroke('M8 8H56','#fff2cc',3));
  let d={'◢':'M0 64H64V0Z','◣':'M0 0V64H64Z','◤':'M0 0H64L0 64Z','◥':'M0 0H64V64Z'}[t];
  return svg(rect(1,1,62,62,'#fcfaed',2)+(d?path(d,'#2d425e')+path(d,'#162842','transform="translate(2 2) scale(.94)"'):'')+stroke('M2 62V2H62','#ffffff',2));
 }
 if(s==='harbor'){
  if(hole)return svg(stroke('M2 21Q16 9 30 21T62 21M2 42Q16 30 30 42T62 42','#b6e2f185',3));
  if(!on)return svg(rect(5,5,54,54,'#7c9aa456',3)+stroke('M7 57H57','#cceded65',2));
  return svg(rect(4,9,56,52,'#43463d',5)+rect(4,3,56,53,c.color||'#edc286',5)+stroke('M9 8H55M9 23H55M9 39H55','#ffedc06e',2)+stroke('M9 12V52M55 12V52','#5b403c66',4)+stroke('M11 11 53 49M53 11 11 49','#5d504b40',5)+circle(9,9,2,'#faffd4')+circle(55,9,2,'#faffd4'));
 }
 if(s==='trail'){
  if(hole)return svg(path('M4 54 9 26 23 7 42 10 56 30 60 56Z','#636b6b')+path('M9 26 23 7 42 10 37 29 19 38Z','#a6b4b0')+path('M19 38 37 29 56 30 60 56 28 54Z','#454d53'));
  let track=visited?rail(dirs,'#9e6640','#e0ac6a'):'';
  if(filled)return svg(track+ellipse(32,53,17,4,'#493b2b55')+rect(20,16,24,34,'#d7ad54',8)+circle(32,15,12,'#f8dfa2')+path('M12 16 23 7H41L52 16Z','#b85c40')+rect(26,29,12,10,'#4b6675',3));
  if(gold)return svg(track+rect(12,7,7,49,'#866447')+rect(45,7,7,49,'#866447')+rect(9,7,46,10,'#d8a25b')+rect(20,19,24,28,'#fcdda0'));
  return svg(track+(sample?rect(23,23,18,18,'#ddaa67',5):path('M4 54Q10 43 17 53Q23 42 31 54Z','#83a36d66')));
 }
 if(s==='creek'){
  if(hole)return '';
  if(gold)return svg(circle(32,35,23,'#9a6e39')+circle(32,31,23,'#eac68b')+circle(32,31,19,'#fce5a7')+stroke('M15 27Q22 13 42 16','#fff8d7',2));
  return svg(filled?path('M4 55 9 26 19 13 43 9 58 27 60 56Z','#486c79')+path('M9 26 19 13 43 9 51 26 31 37Z','#93b3bb')+path('M31 37 51 26 59 48 60 56H22Z','#34556b'):path('M4 6H60V58H4Z','#83bd9b')+stroke('M8 21Q18 12 30 21T57 21M8 40Q18 31 30 40T57 40','#d7f5dd95',3));
 }
 return '';
}
const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
const connected=(c,skin)=>skin==='snake'?['goal','filled'].includes(c?.v):skin==='trail'?['sample','filled'].includes(c?.v):false;
export function paintDepth(root,groups,skin,animate=false,state){
 if(!skin)return;
 const gridModels=[];function walk(group){if(group.type==='grid')gridModels.push(group);else if(group.type==='pair')group.groups.forEach(walk)}groups.forEach(walk);
 const previous=root._depthCells||new Map(),next=new Map();
 [...root.querySelectorAll('.grid')].forEach((grid,k)=>{
  let {cells,cols:n}=gridModels[k];grid.classList.add('depth-grid');
  [...grid.children].forEach((e,i)=>{
   const c=cells[i],step=skin==='trail'?state.trail.indexOf(i):-1;
   const neighbors=dirs.filter(([x,y])=>{
    const j=i+y*n+x;if(i%n+x<0||i%n+x>=n||j<0||j>=cells.length)return false;
    if(skin==='trail'){const other=state.trail.indexOf(j);return step>=0&&other>=0&&Math.abs(step-other)===1}
    return connected(c,skin)&&connected(cells[j],skin)
   });
   const mark=[c.t,c.v,c.color,neighbors.map(x=>x.join(',')).join(';')].join('|'),key=k+'-'+i;next.set(key,mark);
   let illustration=art(skin,c,i,cells,n,neighbors,step>=0);
   if(!illustration)return;
   const label=document.createElement('span');label.className='depth-label';label.textContent=c.t;
   // Preserve meaningful original state, symbols, labels and button names.
   const decorative=/^[●·▪■□◢◣◤◥]$/.test(c.t)||skin==='chocolate'&&/^[●○]$/.test(c.t);
   if(decorative)label.classList.add('quiet-label');
   if(skin==='origami'&&!c.t.match(/^\d+$/))label.classList.add('quiet-label');
   if(skin==='celestial'&&!c.room)label.classList.add('quiet-label');
   e.setAttribute('aria-label',c.label||c.t||'Blank');e.innerHTML=illustration;e.append(label);
   if(animate&&previous.has(key)&&previous.get(key)!==mark)e.classList.add('depth-change');
  })
 });root._depthCells=next;
}
