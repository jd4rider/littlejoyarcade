// Original vector illustrations for the Cozy Corner. All geometry is local,
// and the model remains authoritative for labels, matching colors and moves.
const tones=['#e78eac','#52b9db','#7cbc8a','#eec360','#ee946c','#a48bd7','#8cc6c0','#d0b46e'];
const tone=v=>tones[Number.isInteger(v)&&v>=0?v%tones.length:0];
const shade='#183e45';
const line=(d,c='#624c3d',w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const path=(d,c,st='none',w=1.6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+st+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const rect=(x,y,w,h,c,rx=4,st='none')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'" stroke="'+st+'" stroke-width="1.6"/>';
const circ=(x,y,r,c,st='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+st+'" stroke-width="1.5"/>';
const ell=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const svg=(body,cls='')=>'<svg class="object-art '+cls+'" viewBox="0 0 96 76" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
const shadow=ell(48,67,31,5,'#243c4050');
const shine=(d)=>line(d,'#ffffff90',2.5);
function box(c,label=''){
 return shadow+path('M17 25 L49 11 79 26 48 42Z','#dfb981','#835b3c')+path('M17 25 L48 42 48 65 17 48Z','#be8e55','#835b3c')+path('M48 42 L79 26 79 49 48 65Z','#9b6843','#835b3c')+path('M30 20 L61 34 61 48 54 51 54 38 23 24Z',c)+rect(53,43,17,13,'#fff6d6',2)+line('M57 48h10m-10 4h8','#997b5c',1.5)+(label?'<text x="37" y="49" font-size="13" fill="#fff8dc" font-family="system-ui" font-weight="800" text-anchor="middle">'+label+'</text>':'');
}
export function boat(c,label=''){
 return ell(48,67,38,5,'#204f6145')+line('M9 63q10-4 20 0t20 0t20 0t18 0','#d8fafe',2)+path('M6 42Q27 50 49 43 72 49 90 40L78 58Q49 72 18 58Z','#9c734c','#4a4644',2)+path('M8 42Q34 49 49 43 71 48 88 41L78 51Q50 64 19 52Z','#f7ddab','#5c4b40')+path('M12 44L48 39 83 45 76 49 48 55 20 49Z',c)+line('M48 12v33','#493c32',3.5)+path('M46 12L17 39 46 39Z','#fff5d8','#aa8b63')+path('M51 16L77 39 51 39Z',c,'#52676d')+shine('M44 18L25 35')+line('M49 11l16 3-16 6',c,2.5)+circ(47,46,8,'#fff6da','#71654d')+(label?'<text x="47" y="50" font-size="11" font-weight="900" text-anchor="middle" fill="#46545c">'+label+'</text>':'')+line('M18 58q30 11 60 0','#f9d6a5',2)
}
function fruit(i,c=tone(i)){
 let body='';
 if(i===0)body=path('M48 19Q67 10 74 30 74 43 48 65 17 43 23 25 30 13 48 19','#e87977','#934e4b')+path('M30 20l10-10 8 9 9-9 10 10-18 4Z','#659c64')+Array.from({length:10},(_,n)=>ell(32+(n%4)*10,31+Math.floor(n/4)*9,1.4,2,'#fff0b0')).join('');
 else if(i===1)body=path('M16 35Q22 14 47 17L63 13 68 24Q86 47 62 60L46 63 23 57 13 51Z','#f9d854','#b18b3e')+shine('M28 26q10-6 19-5')+path('M57 18q7-12 21-8-4 12-17 12Z','#689b62');
 else if(i===2)body=[ [29,36],[49,30],[66,39],[40,51],[60,55]].map(([x,y])=>circ(x,y,14,'#7293ca','#5065a0')+path('M'+(x-5)+' '+(y-6)+'l5 3 5-3-2 6 3 4-6-2-5 2 2-4Z','#435a8a')+ell(x-5,y-5,3,4,'#b8d2f3')).join('');
 else if(i===3||i===4)body=path('M48 22Q28 8 19 30 11 52 36 65 47 66 48 58 52 67 64 65 86 51 76 29 65 9 48 22Z',i===3?'#83bd68':'#efaa7e',i===3?'#467c4e':'#ad6d55')+line('M48 24q-2-12 2-15','#674f38',4)+path('M48 21q8-19 25-13-5 13-25 13Z','#58915b')+shine('M25 32q-5 11 1 18');
 else body=[[29,24],[49,24],[69,27],[38,41],[59,43],[48,57]].map(([x,y])=>circ(x,y,13,'#ac83d1','#67538e')+ell(x-4,y-4,4,4,'#d7bceb')).join('')+path('M44 14q-5-10-18-5 4 14 22 12Z','#689b62');
 return shadow+body;
}
function garment(i,c){
 const body=i===0?path('M29 14L42 9Q48 19 54 9L67 14 84 30 70 43 65 34 65 66 31 66 31 34 26 43 12 30Z',c,'#75586a')+line('M40 12q8 17 16 0M32 59h32','#fff2dd',2)
 :i===1?path('M32 10h28v34q19-2 22 10t-15 13H32L23 59q-4-14 9-20Z',c,'#75586a')+rect(31,11,30,9,'#f6e7d5',2)+line('M31 25h29M31 30h29','#fff0de',2)
 :path('M17 12h27v11l33 2v17L44 40v26H27V24H17Z',c,'#75586a')+line('M28 50h16M28 55h16M28 60h16','#fff1d5',2)+line('M28 66v6m5-6v6m5-6v6m5-6v6','#dfc2a8',2);
 return shadow+body;
}
function cup(c='#d7ae81',fills=0,teaLayer=[]){
 const liquid=teaLayer.length?teaLayer.reduce((a,v)=>v===3?'#ddc197':v===1&&a==='#bd8651'?'#dcab63':a,'#bd8651'):'#a87a46';
 return ell(48,66,36,6,'#263d3b40')+ell(48,61,36,8,'#fff3cd')+path('M69 22q23-3 20 14-2 12-18 12l-2-6q11 0 12-8t-12-7Z',c,'#a18b73')+path('M20 18h55l-4 26q-5 14-24 15-19-1-24-15Z',c,'#9a8978')+ell(48,19,28,9,'#ead4bb')+ell(48,19,22,6,fills?liquid:'#f5edde')+line('M27 28q-1 15 10 22','#fff6d8',3)+line('M23 25q25 13 49 0','#fff4d8',1.7)+(fills?'<g class="steam">'+line('M35 13q-4-7 0-11M48 12q6-7 1-11M61 13q-4-7 0-11','#fff8dc',2)+'</g>':'');
}
function animal(i,c){
 let fur=['#f2c68c','#bd9c83','#e9dbee','#ad8b73','#e5bf91','#e5a16b'][i%6];
 const ears=i===0||i===5?path('M23 32l-3-22 21 12M57 22l21-12-5 22',fur,'#765e52')+path('M27 19l11 9-10 3M70 19l-11 9 9 3','#e8a49e')
 :i===2?ell(34,17,9,20,fur)+ell(61,17,9,20,fur)+ell(34,16,4,14,'#e3a3b0')+ell(61,16,4,14,'#e3a3b0')
 :i===1?ell(23,34,12,21,'#8d715d')+ell(73,34,12,21,'#8d715d')
 :i===3?path('M18 44Q11 24 21 12l9 8 9-9 10 7 10-7 9 9 10-5 4 26Z','#9c775e','#735d52')
 :circ(26,27,10,fur)+circ(70,27,10,fur);
 return shadow+ell(48,59,29,11,fur)+ears+ell(48,42,29,22,fur)+ell(48,52,17,11,'#fff0d5')+circ(36,41,3.5,'#3d4145')+circ(60,41,3.5,'#3d4145')+circ(35,40,1,'#fff')+circ(59,40,1,'#fff')+path('M43 47Q48 43 53 47L48 51Z','#6b4e4a')+line('M48 51q-2 5-7 4m7-4q2 5 7 4','#77564e',1.5)+ell(29,61,8,5,'#fff0d5')+ell(67,61,8,5,'#fff0d5')+rect(33,59,30,4,c,2);
}
function bed(c,occupied=false){
 return shadow+rect(12,36,72,26,'#a47a55',7,'#6b5443')+rect(15,22,66,30,c,10,'#735d54')+rect(23,26,50,21,'#fff1cc',8)+rect(17,43,62,18,c,5)+line('M20 49h57M18 59v8m60-8v8','#6b5443',3)+shine('M26 29q20-4 36 0')+(occupied? ell(48,42,21,11,'#f1d1a9'):'');
}
function plant(i=0,c='#f0ba68',bloom=true){
 let s=shadow+path('M27 48h42l-6 19H33Z','#b77a58','#765942')+rect(24,46,48,7,'#e4a880',3)+line('M48 47V15M48 36L30 25M48 33l18-11','#42745b',3.5)+path('M48 37Q22 39 21 17q23 0 27 20Z','#80b778')+path('M48 31Q64 9 78 17q-7 21-30 14Z','#659a6c');
 if(bloom){for(let n=0;n<6;n++){let a=n*Math.PI/3;s+=ell(48+12*Math.cos(a),15+12*Math.sin(a),8,8,c)}s+=circ(48,15,7,'#e3a847','#a4724e')+circ(46,13,2,'#fff6d8')}
 else s+=path('M42 18q-2-10 6-15 9 5 6 15Z','#8fc58a','#507c60');
 return s;
}
function pastry(i,c){
 if(i===0)return shadow+path('M10 52Q-1 33 22 24L32 41Q47 23 64 41L74 24Q96 30 85 52 64 73 48 51 29 72 10 52Z','#dfa867','#a66d45')+path('M32 41q-5-10-10-17M64 41l10-17M32 41l6 14m26-14-7 14','#f4cf8b')+shine('M15 40q12-8 20 8M61 48q10-15 20-7');
 if(i===3)return shadow+circ(48,40,31,'#c99460','#80583f')+[[31,26],[55,22],[62,42],[38,47],[52,58],[24,42]].map(([x,y])=>circ(x,y,4,'#754b3b')).join('')+shine('M22 33q4-12 16-17');
 if(i===4)return shadow+path('M25 41h46l-7 25H32Z',c,'#aa7654')+path('M20 40q-6-10 12-13 2-18 16-18t16 18q18 3 12 13Z','#f6b4cc','#b86d85')+circ(48,11,5,'#db726f');
 if(i===5)return shadow+line('M48 50Q9 75 11 38T48 38Q85 75 85 38T48 38L31 63M48 38l17 25','#a56c3a',11)+line('M48 50Q9 75 11 38T48 38Q85 75 85 38T48 38L31 63M48 38l17 25','#e8ba78',7);
 return shadow+path('M14 31q5-9 16-12L73 19q13 6 10 22L72 63H22L12 48Z','#c99159','#885c41')+path('M18 35Q23 23 32 21h36q10 5 8 14Z','#f8d49a')+line('M32 25l-5 11m20-11-5 11m20-11-5 11','#ac754a',4);
}
function jar(c='#e5b452',height=1){
 const top=22-height*3;
 return shadow+rect(25,top,46,50-top, '#b6d9df',7,'#6d8c89')+rect(27,top+9,42,45-top,c,6)+rect(22,top-4,52,10,'#e4c192',3,'#9e7c54')+rect(32,34,32,16,'#fff1cd',3)+path('M47 37l6 3v7l-6 4-6-4v-7Z','#c48b39')+shine('M31 '+(top+12)+'v15');
}
function material(i,c){
 if(i===0)return shadow+path('M12 36l49-22 22 15-48 23Z','#c69968','#77583f')+path('M12 36v16l23 15V52Z','#9e754d','#77583f')+path('M35 52l48-23v16L35 67Z','#b48455','#77583f')+line('M17 38l15 10m-3-22 44 12m-34 17 39-18','#e0b68c',2)+ell(24,50,6,8,'#d5ac7c');
 if(i===1)return shadow+[0,1,2].map(n=>rect(16+n*22,43-n%2*17,28,16,'#d08c78',3,'#925c51')).join('')+rect(25,22,43,16,'#e9a18a',3,'#925c51');
 if(i===2)return shadow+circ(48,39,29,c,'#775b80')+line('M28 20q38 11 41 34M23 39q24 22 49 7M34 13q-7 29 18 55M59 17Q20 36 47 62','#f2dfed',3)+line('M51 67q14 8 30-1','#775b80',2);
 return shadow+path('M16 20h64v44H16Z','#c4e7ed','#8c6c53',5)+line('M48 20v44M16 42h64','#c59a6f',4)+shine('M22 38l15-13M55 59l16-15');
}
function house(c='#91bbbc',s={done:[]},mini=false){
 const done=s.done||[];
 return shadow+path('M9 66h78l-7-8H17Z','#b39370','#85664f')+path('M21 33h54v27H21Z',done[1]||mini?'#f9e6c5':'#bdaba1','#947c67')+path('M15 34L48 10 81 34Z',done[3]||mini?c:'#867d75','#655d55')+rect(31,39,14,21,'#9e7557',2)+rect(54,39,14,13,done[2]||mini?'#a8d7e5':'#7e8b87',2,'#9a8069')+line('M61 39v13m-7-6h14','#fef2d9',1.5)+(done[4]||mini?'<g transform="translate(58 40) scale(.37)">'+plant(0,'#e5a8bb')+'</g>':'');
}
function kettle(c){
 return shadow+path('M22 31L9 22 11 37 24 43Z',c,'#716a5b')+path('M68 21Q93 14 88 39 84 49 72 49L72 42q14-12 5-16l-10 2Z',c,'#716a5b')+ell(48,42,29,22,c)+ell(48,21,23,6,'#edd7b7')+circ(48,15,6,'#b69374')+shine('M30 31q-6 10 2 18');
}
function waffle(c, toppings=[]){return shadow+ell(48,61,40,8,'#f0e5cb')+ell(48,45,30,19,'#c18f50')+rect(18,20,60,40,'#e9b666',7,'#96683e')+[0,1,2,3].map(y=>[0,1,2,3,4].map(x=>rect(23+x*10,25+y*8,6,5,'#b98242',1)).join('')).join('')+toppings.map((t,i)=>'<g transform="translate('+(17+i*25)+' 14) scale(.34)">'+fruit(t)+'</g>').join('')+shine('M22 24h51') }
const icons=['🍓','🍋','🫐','🍏','🍑','🍇'],petIcons=['🐈','🐶','🐇','🦔','🐹','🦊','🐭','🐰','🐻','🐿️'];
const flowers=['🌷','🌼','🌻','🌸','🪻','🌹','💐','🍀'],pastries=['🥐','🥖','🍞','🍪','🧁','🥨'];
// The printed labels are always retained in real text, including game-specific
// matching numbers and comfort/size requirements.
export function objectArt(game,c,i,s,art=false){
 const g=c.icon,v=tone(c.color),id=game.id;
 if(id==='paper-boat-postroom'){
   const item=s.board[i],p=item?.v+1;
   return g==='⛵'?svg(boat(v,p),'float boat-object'):g==='📦'?svg(box(v,p),'cargo-object'):svg(line('M7 31q13-7 25 0t25 0t31 0M17 48q13-5 24 0t32 0','#d5f6f8a0',2),'water-ripple')
 }
 if(id==='willow-tea-tray'){
   if(art&&i===0)return svg(cup('#b6d3c5',s.cup.length,s.cup),'tea-cup');
   if(!art){if(i===0||i===4)return svg(kettle(i===0?'#88b8a7':'#a9b67e'));if(i===1)return svg(fruit(1));if(i===2)return svg(jar('#e6b65c'));if(i===3)return svg(shadow+path('M30 18h40v47H30Z','#f3e9d2','#9bafad')+path('M30 18 39 6h22l9 12Z','#a7cedb','#799caa')+rect(35,32,30,19,'#87b5d2',3)+ell(50,41,9,5,'#fff7e9'))}
 }
 if(id==='lantern-laundry-line'){let n=['👕','🧦','🧣'].indexOf(g);return svg(n>=0?(i>=s.n*3?'<g class="sway">'+garment(n,v)+'</g>':garment(n,v)):c.kind==='rack'?line('M7 19h82m-74 0v12m66-12v12','#c8dbe0',3)+rect(14,14,5,13,'#b98d63',1)+rect(78,14,5,13,'#b98d63',1):shadow+path('M18 42h60l-8 22H26Z','#b58e68','#79614e')+line('M27 43l5 18m12-18v18m12-18-2 18m12-18-6 18','#e2bd88',2),'laundry-object')}
 if(id==='moonbeam-pet-motel'){
   const occupied=s.spaces[i];if(i>=s.n)return svg(bed(v,occupied!==null)+(occupied===null?'':'<g transform="translate(16 -8) scale(.64)">'+animal(occupied,v)+'</g>'),'pet-bed');
   if(occupied!==null)return svg(animal(occupied,v),'pet-object breathe');
 }
 if(id==='mossy-window-irrigation'){
   const mask=s.pipes[i];let p=rect(8,9,80,62,'#8eac9270',8)+circ(48,38,10,c.kind==='trail'?'#c5f8eb':'#af9882');
   for(const [bit,x,y] of [[1,48,0],[2,96,38],[4,48,76],[8,0,38]])if(mask&bit)p+=line('M48 38L'+x+' '+y,c.kind==='trail'?'#297f9c':'#816d5c',21)+line('M48 38L'+x+' '+y,c.kind==='trail'?'#82dddc':'#c9b6a2',12)+line('M48 38L'+x+' '+y,c.kind==='trail'?'#d8f8ed':'#eddec6',3);
   if(s.plants.includes(i))p+='<g transform="translate(51 5) scale(.45)">'+plant(0,'#eed779',c.kind==='trail')+'</g>';
   return svg(p,c.kind==='trail'?'wet-pipe':'');
 }
 if(id==='sparrow-blossom-pollinator')return svg(plant(0,'#f5d57b',s.board[i]===1),s.board[i]?'flower-open':'flower-bud');
 if(id==='sunny-slope-sorter'&&art&&i>0){const gate=s.gate[i-1];return svg(path('M6 18h84l-9 14H15Z','#cbb394','#8e795f')+path('M10 39h76l-9 16H19Z','#b69c7e','#8e795f')+circ(48,33,8,'#677f76')+line('M48 33l'+(gate?'23 25':'-23 25'),'#efb974',9)+circ(gate?70:25,57,5,'#c8915f')+shine('M20 21h56'),'sort-gate')}
 if(id==='sunny-slope-sorter'&&!art){let n=s.out[i];return svg(shadow+path('M12 37h72L74 65H22Z','#ab8555','#6c5949')+line('M17 42l62 0M20 50h56M23 58h50','#e0b97c',3)+Array.from({length:Math.min(n,4)},(_,j)=>'<g transform="translate('+(15+j%2*29)+' '+(17+Math.floor(j/2)*7)+') scale(.37)">'+fruit(i)+'</g>').join(''),'fruit-basket')}
 if(id==='clover-railway-shunter'&&!art){
   let rail=line('M5 42h86M5 66h86','#c8bab0',4)+[6,20,34,48,62,76,90].map(x=>line('M'+x+' 36v36','#8f745e',4)).join('');
   let q=s.start[i],w=Math.min(25,78/Math.max(q.length,1));return svg(rail+q.map((v,j)=>'<g transform="translate('+(7+j*w)+' 28) scale('+(w/30)+')">'+rect(0,0,28,25,tone(v),3,'#64726c')+rect(4,4,7,9,'#ebf0d6',1)+rect(17,4,7,9,'#ebf0d6',1)+circ(7,29,4,'#3a4544')+circ(21,29,4,'#3a4544')+'</g>').join(''),'train-siding')
 }
 if(id==='dusk-bakery-oven'&&art){const o=s.ovens[i];return svg(shadow+rect(13,8,70,60,'#637477',8,'#3f4844')+rect(19,15,58,13,'#bec8bc',4)+circ(28,21,4,'#5b676b')+circ(41,21,4,'#5b676b')+rect(19,32,58,29,o?'#b77c43':'#3b535a',4)+rect(22,35,52,23,o?'#efbd76':'#66858a',3)+(o?'<g transform="translate(20 31) scale(.58)">'+pastry(s.jobs[o.i].seq,'#dfb675')+'</g>':'')+line('M24 29h48','#e8e8d6',3),o?'oven-baking':'oven-empty')}
 if(id==='honey-jar-exchange'&&!art){return svg(jar('#e9b659',s.jars[i]),'honey-jar')}
 if(id==='feather-fair-balance'&&art){let q=s.towers[i],stack=rect(16,65,64,7,'#937b67',3);q.forEach((v,j)=>{stack+=rect(24,57-j*10,48,9,tone(v.v-1),2,'#9a7864')});return svg(stack+line('M48 '+(57-q.length*10)+'V8','#b79a78',2)+path('M48 8l31 9-31 10Z',tone(i)),'festival-tower')}
 if(id==='tideline-cottage-revival'&&art&&i===3)return svg(house('#78b8b3',s),'restored-house')
 if(id==='winter-loom-studio'){return svg(rect(14,8,68,59,v,5,'#8e687d')+Array.from({length:6},(_,j)=>line('M'+(20+j*11)+' 11v52M17 '+(14+j*10)+'h62','#ffffff28',1)).join('')+(g==='✿'?'<g transform="translate(16 3) scale(.67)">'+plant(0,'#fff3d8')+'</g>':g==='◆'?path('M48 16 70 38 48 60 26 38Z','#fff0d5'):g==='✦'?path('M48 14 55 31 72 38 55 45 48 62 41 45 24 38 41 31Z','#fff0d5'):circ(48,38,17,'#fff0d5')),'quilt-patch')}
 if(id==='otter-curio-scrub'&&g==='◉')return svg(shadow+Array.from({length:17},(_,j)=>circ(16+(j*13)%63,16+(j*7)%46,1.5+(j%3),'#a2907680')).join(''),'dust-patch')
 if(g==='🧽')return svg(shadow+rect(17,28,62,29,'#e6c76c',9,'#9d8a48')+rect(17,47,62,10,'#77a88b',4)+Array.from({length:12},(_,j)=>circ(23+(j*11)%50,33+j%3*5,2,'#ba9c52')).join(''),'scrub-sponge')
 if(g==='📦')return svg(box(v),'cargo-object');
 if(g==='🏡'||g==='🏠')return svg(house(v,s,true),'cottage-object');
 if(g==='🌳')return svg(shadow+rect(43,38,10,29,'#ac805e',3)+circ(31,34,20,'#648f64')+circ(53,23,20,'#82b57b')+circ(66,37,18,'#679b65'),'tree-object');
 if(g==='🧑‍🌾'||g==='🧑‍🍳')return svg(shadow+rect(29,37,38,26,'#d0a56f',8)+circ(48,25,16,'#eac39d')+path('M24 18h48L64 8H32Z',g==='🧑‍🍳'?'#fff0dc':'#c9a06f','#8c7761')+circ(42,25,2,'#72513e')+circ(54,25,2,'#72513e')+line('M43 32q5 4 10 0','#9f6e57',1.5),'porter-object');
 if(petIcons.includes(g))return svg(animal(petIcons.indexOf(g)%6,v),'pet-object breathe');
 if(g==='😊')return svg(animal(2,'#a4c59a'),'pet-object breathe');
 if(g==='🛏️')return svg(bed(v),'pet-bed');
 if(icons.includes(g))return svg(fruit(icons.indexOf(g)),'fruit-object');
 if(flowers.includes(g))return svg(plant(flowers.indexOf(g),['#e5a2bf','#efd279','#d7b055','#e9a4c0','#a996cc','#e18b9c','#f1bea9','#8abc7d'][flowers.indexOf(g)]),'flower-open');
 if(g==='🌱')return svg(plant(0,v,false),'flower-bud');
 if(pastries.includes(g))return svg(pastry(pastries.indexOf(g),v),'pastry-object');
 if(g==='🧇')return svg(waffle(v,s.pairs?.[s.turn]||[]),'waffle-object');
 if(g==='🍯')return svg(jar(),'honey-jar');
 if(g==='☕'||g==='🍵')return svg(cup(v,1),'tea-cup');
 if(g==='🥤')return svg(shadow+path('M29 18h38l-6 47H35Z','#e9d873','#a59f69')+ell(48,18,19,6,'#fff3bd')+line('M51 17l10-12h12','#be8a77',4)+shine('M37 28v24'),'lemonade-cup');
 if(g==='🪵'||g==='🧱'||g==='🧶'||g==='🪟'||g==='🪨')return svg(material(['🪵','🧱','🧶','🪟','🪨'].indexOf(g)%4,v),'material-object');
 if(g==='🪑'||g==='🛋️')return svg(shadow+rect(23,18,50,27,v,5,'#987b63')+rect(17,39,62,15,'#d4aa81',6)+line('M24 53v13m48-13v13','#80674e',5),'restored-furniture');
 if(g==='🏺')return svg(shadow+path('M35 14h26l-5 12q25 17 12 34-20 14-40 0-13-17 12-34Z','#d6ac94','#846653')+line('M34 42q14 8 28 0M35 51q12 8 26 0','#f1d6b0',2),'museum-vase');
 if(g==='🕸️')return svg(line('M13 10L83 66M83 10L13 66M48 3v70M7 38h82M25 20l23-9 23 9 9 18-9 18-23 9-23-9-9-18 9-18M35 28l13-6 13 6 5 10-5 10-13 6-13-6-5-10Z','#bfb5a8',2),'dust-patch')
 if(g==='⚖️')return svg(shadow+rect(35,61,26,7,'#ae9877',2)+line('M48 62V15M20 28h56','#c4b298',5)+line('M20 29l-12 23m12-23 12 23m46-23-12 23m12-23 12 23','#967a56',2)+path('M5 51h31q-15 17-31 0M63 51h31q-15 17-31 0','#e6c48d','#937b58')+circ(48,14,6,'#ead5ab'),'balance-scale')
 if(g==='🔨')return svg(shadow+line('M33 61l29-39','#a57e51',10)+path('M41 11l21-8 20 13-13 14-20-9Z','#899c9e','#5d7172'),'repair-tool')
 if(g==='🏡'||g==='🏠')return svg(house(v,s,true),'cottage-object');
 if(g==='✨')return svg(path('M48 8l5 22 22 8-22 6-5 22-6-22-22-6 22-8Z','#ffe8a3','#dbb26c')+path('M79 5l3 11 11 3-11 3-3 11-3-11-11-3 11-3Z','#fff3c9'),'clean-sparkle')
 if(g==='🐝')return svg(ell(39,23,14,15,'#e6ddd2')+ell(61,23,14,15,'#e6ddd2')+ell(48,42,26,21,'#e8bc57')+line('M35 26v32M51 22v41','#665447',6)+circ(67,35,3,'#574738'),'bee-object')
 if(g==='⛵')return svg(boat(v),'float boat-object');
 if(g==='·'||g==='◌')return svg(ell(48,61,30,5,'#3e514525')+circ(48,37,10,'#ffffff16','#ffffff55'),'empty-object');
 return null;
}

// Peripheral scenes frame the interactive board without changing its geometry.
// Distinct original environments remain legible in unused smartphone margins.
const backdropSvg=body=>'<svg viewBox="0 0 360 270" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+body+'</svg>';
const floor=(top='#d8c4a8',bottom='#b78e6a')=>rect(0,0,360,170,top,0)+rect(0,170,360,100,bottom,0)+line('M0 170h360','#f4e8c9',3)+[0,1,2,3,4].map(n=>line('M0 '+(183+n*23)+'h360','#735a4220',1.4)).join('');
function mini(draw,x,y,scale=.55){return '<g transform="translate('+x+' '+y+') scale('+scale+')">'+draw+'</g>'}
function landscape(sky='#b8d7dc',grass='#8bb391'){return rect(0,0,360,270,sky,0)+circ(305,39,23,'#fff2bc')+path('M0 129L47 60 119 140 181 45 255 123 310 65 360 132V270H0Z','#8eaeb2')+path('M0 160Q87 100 169 159T360 141V270H0Z',grass)+path('M0 205Q124 139 241 193T360 210V270H0Z','#729b75')}
function windowpane(x,y,w=64,h=84){return rect(x,y,w,h,'#e0c6a3',4,'#91775c')+rect(x+5,y+5,w-10,h-10,'#acd2d3',1)+line('M'+(x+w/2)+' '+(y+5)+'v'+(h-10)+'M'+(x+5)+' '+(y+h/2)+'h'+(w-10),'#e6d5b5',3)}
export function sceneBackdrop(game,s){
 let p='',id=game.id;
 switch(id){
 case 'paper-boat-postroom':
   p=rect(0,0,360,270,'#5ca8bc',0)+rect(0,0,360,270,'#256c9430',0)
   +Array.from({length:13},(_,j)=>line('M'+((j%2)*18-14)+' '+(j*23)+'q15-6 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0','#c3f0e56d',1.5)).join('')
   +path('M0 0h360v24H0ZM0 246h360v24H0ZM0 20h18v230H0ZM340 20h20v230h-20Z','#b8976b','#775d45',2)
   +Array.from({length:16},(_,j)=>line('M'+(j*25)+' 0v24m0 222v24','#866c4e',1.4)).join('')
   +[26,95,180,265,334].map(x=>circ(x,22,5,'#6c6049')+circ(x,248,5,'#6c6049')).join('')
   +mini(boat('#bd8cb4',''),17,47,.5)+mini(boat('#e2bc73',''),295,192,.5);
   break;
 case 'alpine-parcel-porter':
   p=landscape('#b4d4d6','#9abb90')+path('M-14 220Q100 192 164 235T380 205L380 230Q250 247 165 253T-14 242Z','#e1c59c')+mini(house('#b48f72',{},true),5,122,.85)+mini(house('#7eada6',{},true),280,150,.8);break;
 case 'lantern-laundry-line':
   p=landscape('#b6cbdc','#a1be99')+line('M20 46v222M340 46v222M20 64Q180 83 340 64','#87684d',4)+[0,1,2,0,1].map((v,i)=>mini(garment(v,tones[i]),25+i*65,62,.63)).join('');break;
 case 'acorn-attic-renewal':
   p=rect(0,0,360,270,'#c8b19d',0)+path('M0 0l180 45L360 0v51L180 91 0 51Z','#967d67')+floor('#cbb5a2','#ab8468')+line('M0 0l180 61L360 0M180 61V0','#82624e',7)+windowpane(8,45,52,73)+windowpane(300,45,52,73)+mini(material(0,'#a67a50'),10,203,.63)+mini(box('#c6a667'),291,193,.68);break;
 case 'willow-tea-tray':
   p=floor('#afc5ad','#c59c74')+windowpane(12,12,66,109)+windowpane(282,12,66,109)+ell(180,148,174,94,'#dfc6a0')+ell(180,148,149,77,'#f1d8ae')+mini(kettle('#8ab6aa'),12,141,.95)+mini(cup('#abc6b8',s.cup?.length||0,s.cup||[]),263,154,.93)+mini(plant(0,'#d3b4d8'),7,45,.5);break;
 case 'mossy-window-irrigation':
   p=floor('#a9cabb','#9ea991')+windowpane(7,5,76,137)+windowpane(277,5,76,137)+line('M0 145h360M0 153h360','#738f78',6)+mini(plant(0,'#f1d279'),7,177,.68)+mini(plant(1,'#d5a4bd'),281,177,.68);break;
 case 'waffle-wagon-orders':
   p=floor('#c1aaa0','#b89c76')+rect(0,0,360,38,'#c58a71',0)+[13,90,166,244,318].map(x=>rect(x,0,32,42,'#f0e0bd',3)).join('')+mini(waffle('#cda466',s.pairs?.[s.turn]||[]),5,178,.75)+mini(fruit(0),293,160,.66)+mini(fruit(2),295,209,.6);break;
 case 'moonbeam-pet-motel':
   p=floor('#c8bdd8','#b19cc6')+windowpane(12,11,58,89)+windowpane(290,11,58,89)+circ(305,35,13,'#efe8c8')+mini(bed('#d8b4c9'),6,192,.76)+mini(bed('#a3c4c8'),284,192,.76)+mini(animal(0,'#edb989'),3,143,.55)+mini(animal(2,'#c3a5d2'),301,138,.55);break;
 case 'lemon-bower-stand':
   p=landscape('#b3d2d7','#a1b994')+rect(0,0,360,31,'#e4c56e',0)+Array.from({length:8},(_,i)=>rect(i*48,0,25,35,'#f6edca',3)).join('')+line('M18 28v238M342 28v238','#b48a55',5)+mini(fruit(1),12,192,.7)+mini(fruit(1),284,192,.7)+mini(animal(4,'#a6b985'),278,115,.7);break;
 case 'winter-loom-studio':
   p=floor('#cfb6c5','#b79eb4')+rect(6,15,67,135,'#a17b61',4)+rect(287,15,67,135,'#a17b61',4)+Array.from({length:9},(_,i)=>line('M'+(11+i*6)+' 20v125M'+(292+i*6)+' 20v125','#edd7c2',1.2)).join('')+mini(material(2,'#c695b6'),15,198,.58)+mini(material(2,'#94bdb1'),293,198,.58);break;
 case 'sunny-slope-sorter':
   p=landscape('#bfdbd4','#96b97b')+line('M13 52L44 117 9 176M347 52l-31 65 35 59','#bd9c73',15)+line('M13 52L44 117 9 176M347 52l-31 65 35 59','#f1d8a4',8)+mini(fruit(3),9,53,.55)+mini(fruit(4),296,53,.55)+mini(fruit(0),13,202,.55)+mini(fruit(1),300,202,.55);break;
 case 'tideline-cottage-revival':
   p=rect(0,0,360,270,'#a3cfcf',0)+path('M0 70q60-18 100 5t100-4t160 8v190H0Z','#78b7bf')+path('M0 136q66 27 167-10t193 4v140H0Z','#dbc8a3')+mini(house('#70aca9',s),8,38,.8)+mini(plant(0,'#e2b2b8',!!s.done?.[4]),293,193,.55)+mini(material(0,'#b89367'),8,207,.6);break;
 case 'mushroom-stall-rush':
   p=landscape('#d4c2b0','#a1b294')+rect(0,0,360,28,'#b87e68',0)+Array.from({length:8},(_,i)=>rect(i*48,0,26,34,'#f2dfbd',3)).join('')+mini(animal(3,'#e2aa89'),4,139,.85)+mini(animal(5,'#bcbf8d'),283,139,.85)+mini(box('#a4c48c'),12,208,.55)+mini(box('#edae90'),294,208,.55);break;
 case 'sparrow-blossom-pollinator':
   p=landscape('#b9d7cb','#a7c58d')+path('M0 270V90L180 0 360 90V270','#d5edd42a','#ebf2d5',6)+line('M0 90h360M90 45v225M180 0v270M270 45v225','#e8f0d4',3)+mini(plant(0,'#f2d279'),5,167,.73)+mini(plant(0,'#daadd1'),284,163,.73);break;
 case 'pebble-florist-bouquet':
   p=floor('#cfb4cc','#b79aac')+mini(plant(0,'#e4b2cb'),4,13,.82)+mini(plant(0,'#f2cf83'),280,18,.82)+mini(plant(0,'#a8a4d8'),7,188,.76)+mini(plant(0,'#da8fa2'),282,182,.76);break;
 case 'clover-railway-shunter':
   p=landscape('#bdcacc','#a9ac90')+rect(0,155,360,115,'#b1aa92',0)+[165,207,249].map(y=>line('M0 '+y+'h360M0 '+(y+16)+'h360','#887d6b',3)+Array.from({length:15},(_,i)=>line('M'+(i*25)+' '+(y-3)+'v22','#9e846b',2)).join('')).join('')+mini(house('#9aa9a0',{},true),6,64,.69)+mini(box('#c2ae83'),303,102,.55);break;
 case 'dusk-bakery-oven':
   p=floor('#c7b5a2','#ae8e75')+rect(7,19,68,129,'#9c7157',6)+rect(285,19,68,129,'#9c7157',6)+[35,65,95,125].map(y=>line('M10 '+y+'h62M288 '+y+'h62','#ead0b0',4)).join('')+mini(pastry(0,'#e5c18a'),5,200,.75)+mini(pastry(1,'#e5c18a'),288,200,.75);break;
 case 'honey-jar-exchange':
   p=floor('#dcc89b','#bc9a62')+rect(5,12,70,130,'#b88a52',4)+rect(285,12,70,130,'#b88a52',4)+[30,69,108].map(y=>line('M8 '+y+'h64M288 '+y+'h64','#e8ce91',3)).join('')+[0,1,2].map((v,i)=>mini(jar('#dbad58',v+1),10,35+i*37,.52)+mini(jar('#e6bc55',v+1),289,35+i*37,.52)).join('');break;
 case 'feather-fair-balance':
   p=landscape('#c3bed7','#adb799')+line('M0 22q180 80 360 0','#b39f9a',3)+Array.from({length:10},(_,j)=>path('M'+(12+j*37)+' '+(24+Math.sin(j/9*Math.PI)*32)+'l12 19 12-19Z',tones[j%8])).join('')+mini(material(1,'#c6a4bd'),5,185,.72)+mini(material(1,'#add1bd'),282,185,.72);break;
 case 'otter-curio-scrub':
   p=floor('#c8b9a5','#aeab9b')+rect(0,0,360,20,'#9e8971',0)+rect(9,40,52,97,'#a99179',4)+rect(299,40,52,97,'#a99179',4)+rect(14,45,42,87,'#e7d9b9',3)+rect(304,45,42,87,'#e7d9b9',3)+mini(material(3,'#97c0c0'),4,45,.6)+mini(material(3,'#97c0c0'),294,45,.6);break;
 default:p=floor();
 }
 return backdropSvg(p)
}
