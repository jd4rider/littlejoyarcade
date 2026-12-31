import {THINGS,THEMES} from './engine.mjs';
let unique=0;
export function iconSvg(type,extra=''){const t=THINGS[type];if(!t)return '';let id='itemgrad'+unique++,dark='#654749',c=t.color,L=t.light;const n=parseInt(c.slice(1),16),D='#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.floor(v*.74).toString(16).padStart(2,'0')).join('');
 const body=[
 // Rubber glove: five raised fingers, cuff and subtle creases.
 `<path d="M17 46 13 30q-2-7 2-9t7 5l3 5-2-20q0-4 4-4t5 5l1 16 1-20q0-4 4-4t5 5l-1 19 3-13q2-4 5-2t3 7l-3 19q-2 12-9 15H20Z" fill="url(#${id})" stroke="#94652e" stroke-width="2"/><path d="m17 38 29 1-3 15H20Z" fill="#eeb256"/><path d="M22 43h22M25 33q7-4 13-1" fill="none" stroke="#fff1bc" stroke-width="2" stroke-linecap="round"/>`,
 // Soda can.
 `<ellipse cx="30" cy="53" rx="15" ry="4" fill="#845e60"/><rect x="15" y="8" width="30" height="45" rx="6" fill="url(#${id})" stroke="#8b5454" stroke-width="1.5"/><path d="m17 18 27 16v10L17 28Z" fill="#fff5df"/><path d="m17 30 27 16v4L17 34Z" fill="#e7c1a0"/><ellipse cx="30" cy="9" rx="15" ry="5" fill="#e7e3d5" stroke="#aaa49e" stroke-width="1.5"/><ellipse cx="30" cy="9" rx="8" ry="2.6" fill="#aaa7a5"/><path d="M26 9q2-4 8 0" stroke="#f8f5f1" stroke-width="1.7" fill="none"/><path d="M20 16v31" stroke="#fff4dc" opacity=".6" stroke-width="2"/>`,
 // Carrot with green foliage.
 `<path d="M34 18q-1-10 1-15 5 8 6 16 4-10 12-12-4 11-12 15 9-3 14 3-9 5-17-1Z" fill="url(#${id})" stroke="#47764d" stroke-width="1.6"/><path d="M18 21q11-11 23 3 3 9-9 18L10 55q-4 1-2-4Z" fill="#ed9a4b" stroke="#ad653d" stroke-width="1.5"/><path d="m18 30 9 5m-15 4 9 5m16-18-4 5" stroke="#a95930" stroke-width="1.8" stroke-linecap="round"/><path d="m14 42 13-19" stroke="#ffcc84" stroke-width="2" stroke-linecap="round"/>`,
 // Sponge.
 `<path d="M8 24q0-6 8-8l31 2q8 1 8 8v17q0 8-9 9l-30-2q-9-1-9-8Z" fill="url(#${id})" stroke="#ad8d3e" stroke-width="1.7"/><path d="M7 28 55 30v-9q-2-6-9-7L15 12q-8 1-8 8Z" fill="#79ad77" stroke="#4f7852" stroke-width="1.5"/><path d="m13 17 35 2" stroke="#bde1a4" stroke-width="2"/><g fill="#a77c39" opacity=".65"><circle cx="17" cy="37" r="2.5"/><circle cx="28" cy="43" r="1.8"/><circle cx="45" cy="38" r="3"/><circle cx="38" cy="33" r="1.2"/><circle cx="15" cy="45" r="1.2"/></g>`,
 // Plate.
 `<ellipse cx="30" cy="34" rx="25" ry="20" fill="#6385ae" stroke="#4e6c91" stroke-width="2"/><ellipse cx="30" cy="30" rx="25" ry="20" fill="url(#${id})" stroke="#648aaf" stroke-width="1.6"/><ellipse cx="30" cy="30" rx="17" ry="12" fill="#edf6f2" stroke="#87b0d0" stroke-width="2"/><ellipse cx="29" cy="27" rx="10" ry="6" fill="#fffdf3" opacity=".8"/><path d="M9 25q5-10 20-12" stroke="#fff9e9" fill="none" stroke-width="2" stroke-linecap="round"/>`,
 // Mug.
 `<path d="M40 18h6q10 0 10 11T43 40h-4v-6h4q6 0 6-5t-6-5h-3Z" fill="url(#${id})" stroke="#725385" stroke-width="2"/><path d="M10 14h34v32q0 10-17 10T10 46Z" fill="url(#${id})" stroke="#76548e" stroke-width="1.7"/><ellipse cx="27" cy="14" rx="17" ry="6" fill="#eee2ef" stroke="#a57bb8" stroke-width="1.5"/><ellipse cx="27" cy="15" rx="12" ry="3.6" fill="#75514c"/><path d="M15 25v20" stroke="#f8ddfd" stroke-width="2.5" stroke-linecap="round"/><path d="m27 28 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 5-1Z" fill="#f6d7b4"/>`,
 // Jam jar.
 `<rect x="13" y="13" width="34" height="41" rx="8" fill="url(#${id})" stroke="#955778" stroke-width="1.7"/><rect x="11" y="6" width="38" height="11" rx="4" fill="#ca8e70" stroke="#8d5e49" stroke-width="1.5"/><path d="M15 9h30" stroke="#f4bb9d" stroke-width="2"/><rect x="16" y="25" width="28" height="19" rx="4" fill="#fff0cb"/><circle cx="29" cy="35" r="6" fill="#d6667e"/><path d="m29 28 5-4-1 6" fill="#7da46c"/><path d="M18 20v8" stroke="#fff1f1" stroke-width="2" stroke-linecap="round"/>`,
 // Soap.
 `<path d="M19 20h22v7q8 4 8 13v8q0 8-10 8H21q-10 0-10-8v-8q0-9 8-13Z" fill="url(#${id})" stroke="#397e78" stroke-width="1.6"/><rect x="23" y="9" width="14" height="14" rx="3" fill="#d7d8bc" stroke="#778d79"/><path d="M30 9V5h16v7h-7V9Z" fill="#80938a" stroke="#516b63" stroke-width="1.4"/><rect x="19" y="35" width="22" height="14" rx="5" fill="#f4ead0"/><path d="M30 37q-10 8 0 11 10-3 0-11Z" fill="#66baa7"/><path d="M17 31v14" stroke="#c4fbf0" stroke-width="2" stroke-linecap="round"/>`,
 // Carton.
 `<path d="m12 20 11-12h18l9 13v34H12Z" fill="url(#${id})" stroke="#52718f" stroke-width="1.5"/><path d="M12 20h23l6-12H23Z" fill="#fbf1dc"/><path d="m35 20 15 1-9-13Z" fill="#b9cddb"/><path d="M35 20v35h15V21" fill="#637d9e" opacity=".8"/><rect x="15" y="28" width="17" height="18" rx="3" fill="#fff6df"/><path d="M24 31q-9 12 0 12 8 0 0-12" fill="#8caac5"/><path d="M23 8h18V4H23Z" fill="#e9dec4"/>`,
 // Bread roll.
 `<path d="M7 32q0-18 17-22 20-5 29 13 9 16-1 24-9 9-30 5Q7 49 7 32Z" fill="url(#${id})" stroke="#976a45" stroke-width="1.8"/><path d="M18 19q4 9 9 13m2-16q4 9 9 13m3-10q4 8 6 11" stroke="#fff1ce" stroke-width="4" stroke-linecap="round"/><path d="M12 37q2 10 15 12" stroke="#9b6b45" opacity=".6" fill="none" stroke-width="2"/>`,
 // Wooden spoon.
 `<path d="M36 24 17 54q-2 4-6 1t-2-6l20-30Z" fill="url(#${id})" stroke="#835d42" stroke-width="1.6"/><ellipse cx="38" cy="16" rx="12" ry="17" transform="rotate(35 38 16)" fill="url(#${id})" stroke="#835d42" stroke-width="1.8"/><ellipse cx="37" cy="16" rx="7" ry="11" transform="rotate(35 37 16)" fill="#c29166" stroke="#b48157"/><path d="m13 49 18-28" stroke="#f4d5ae" stroke-width="1.5" stroke-linecap="round"/>`,
 // Bowl.
 `<path d="M7 24q2 27 23 30 22-3 23-30Z" fill="url(#${id})" stroke="#ac644b" stroke-width="1.5"/><ellipse cx="30" cy="24" rx="23" ry="10" fill="#f8d6ae" stroke="#c67d59" stroke-width="1.6"/><ellipse cx="30" cy="25" rx="17" ry="6" fill="#bd8a75"/><path d="M10 35q20 11 40 0" fill="none" stroke="#fff0c9" stroke-width="2.5"/><path d="M13 29q3 15 14 20" stroke="#ffe3b8" stroke-width="2" fill="none" stroke-linecap="round"/>`
 ][type];
 return `<svg viewBox="0 0 60 60" class="thing ${extra}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${id}" cx=".29" cy=".21" r=".86"><stop offset="0" stop-color="${L}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${D}"/></radialGradient></defs><ellipse cx="30" cy="55" rx="22" ry="4" fill="#5b483f" opacity=".23"/>${body}</svg>`
}
const poly=(pts,fill,stroke='#826f6055',w=1)=>`<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,f,r=0,s='#80695b55')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="1"/>`;
const line=(x1,y1,x2,y2,s,w=1)=>`<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round"/>`;
function kitchen(theme){
 let t=THEMES[theme],out='';
 // Soft isometric floor, wall meet, repeating diagonal tile seams.
 out+=poly('0,0 400,0 400,155 0,225',t.wall,'none');
 out+=poly('0,205 400,143 400,400 0,400',t.floor,'none');
 out+=poly('0,0 86,0 86,189 0,205',t.trim,'none');out+=poly('0,0 86,0 86,189 0,205',t.wall,'none');
 out+=line(86,0,86,189,t.trim,2);out+=poly('0,195 400,133 400,146 0,210',t.trim,'none');
 for(let x=-220;x<620;x+=60)out+=line(x,205,x+270,400,'#9e80634c',1.5);
 for(let y=215;y<450;y+=50)out+=line(0,y,400,y-64,'#9e80634c',1.5);
 // Window with ray of morning light and view out.
 out+=poly('104,19 204,4 204,91 104,106','#faf4dc',t.trim,3);out+=poly('112,26 196,14 196,83 112,96','#a5d3d9',t.trim,1.2);
 out+=poly('112,68 144,42 164,67 180,44 196,64 196,83 112,96','#9cc59d','none');out+=line(154,20,154,90,'#f8f1d9',4);out+=line(112,61,196,49,'#f8f1d9',4);
 out+=poly('101,103 202,86 209,91 109,109','#c9a87f',t.trim,1);
 // Upper hanging shelves, utensils, plant.
 out+=poly('235,28 366,8 366,18 235,39',t.counter,t.trim,1.2);
 out+=poly('229,69 365,47 365,58 229,81',t.counter,t.trim,1.2);
 for(let i=0;i<3;i++){let x=247+i*37,y=20-i*5;out+=rect(x,y,20,12,['#e2c0a2','#a7c5ad','#dc9892'][i],3);out+=rect(x+3,y-4,14,5,'#f2e4ca',2)}
 for(let i=0;i<4;i++){let x=243+i*29,y=74-i*4;out+=line(x,y,x,y+24,t.trim,2);out+=`<ellipse cx="${x}" cy="${y+24}" rx="4" ry="7" fill="#b58b67"/>`}
 // Left refrigerator, depth.
 out+=poly('4,58 57,45 81,61 28,75','#f4e8d4',t.trim);out+=poly('4,58 28,75 28,193 4,175','#b4c6bd',t.trim);out+=poly('28,75 81,61 81,178 28,193','#d8e2d2',t.trim);
 out+=line(28,124,81,111,t.trim,1.4);out+=line(37,90,37,111,t.trim,4);out+=line(37,134,37,155,t.trim,4);out+=rect(58,84,12,8,t.accent,2,'none');
 // Back countertop and cabinet fronts, with plinth and hardware.
 out+=poly('84,137 398,88 399,156 84,205',t.cabinet,t.trim,1.6);
 out+=poly('81,133 395,84 400,94 87,145',t.counter,t.trim,1.5);
 out+=poly('87,145 400,94 400,107 87,157','#ded1b7',t.trim,1);
 out+=poly('87,196 400,149 400,156 87,205',t.trim,'none');
 for(let x=98;x<380;x+=58){let y=156-(x-87)*.156;out+=poly(`${x},${y+2} ${x+48},${y-5} ${x+48},${y+33} ${x},${y+40}`,t.cabinet,t.trim);out+=line(x+17,y+9,x+31,y+7,'#eee4c6',3)}
 // Sink: inset oval and curved faucet.
 out+=`<ellipse cx="175" cy="127" rx="30" ry="11" fill="#b3c9c4" stroke="#6f9090" stroke-width="2" transform="rotate(-9 175 127)"/><ellipse cx="174" cy="127" rx="20" ry="6.5" fill="#8facac" transform="rotate(-9 174 127)"/><path d="M175 123v-15q0-12 10-12t10 10v4" fill="none" stroke="#799a9a" stroke-width="5" stroke-linecap="round"/><path d="M175 122v-14q0-11 9-11" fill="none" stroke="#e8f1ed" stroke-width="1.4"/>`;
 // Hob and oven.
 out+=poly('277,107 329,99 355,111 304,119','#6a7373','#43595b',1.5);
 for(let x of [296,319,339])out+=`<ellipse cx="${x}" cy="${111-(x-296)*.09}" rx="9" ry="4" fill="#444e50" stroke="#c2cac1" stroke-width="1"/>`;
 out+=poly('290,130 355,120 355,159 290,169','#55686a',t.trim);out+=poly('296,140 350,131 350,154 296,162','#3c5156','#a5b6ab');out+=line(303,135,341,129,'#ebecd9',3);
 // Island table central depth, chair, striped cushion and rug.
 out+=poly('108,242 270,215 319,250 155,277','#c3a182','#876e60',1.3);
 out+=poly('155,277 319,250 319,300 155,329',t.cabinet,t.trim,1.3);out+=poly('108,242 155,277 155,329 108,294',t.trim,t.trim,1.3);
 out+=poly('100,232 270,204 326,244 155,274',t.counter,t.trim,1.5);
 out+=poly('100,232 155,274 155,282 100,240','#dfd3b8',t.trim);
 out+=poly('155,274 326,244 326,252 155,282','#c9bda5',t.trim);
 for(let x of [167,220,273]){let y=289-(x-155)*.17;out+=poly(`${x},${y} ${x+43},${y-7} ${x+43},${y+24} ${x},${y+31}`,t.cabinet,t.trim);out+=line(x+14,y+3,x+27,y+1,'#eee5cc',3)}
 out+=poly('17,326 103,310 155,348 69,365','#c7a68e','#a37d63');out+=poly('25,328 102,315 145,348 69,360',t.accent,'none');for(let i=0;i<5;i++)out+=line(25+i*17,330-i*3,68+i*17,359-i*3,'#fff1ce77',2);
 // Tiny plant and hanging light with original hand-drawn details.
 out+=`<path d="M375 207q-17-20-5-27 12 11 8 24 6-27 16-19 4 9-15 24 16-10 18-1-7 10-18 9Z" fill="#69956b" stroke="#527957" stroke-width="1.2"/><path d="M365 215h24l-4 27h-16Z" fill="#d49c73" stroke="#9f765a"/><path d="M19 0v31m-13 17 12-17 13 17Z" fill="#f4d58d" stroke="#9b7f5b" stroke-width="2"/>`;
 return `<svg viewBox="0 0 400 400" preserveAspectRatio="none" class="kitchen-art" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${out}</svg>`;
}
export const roomSvg=theme=>kitchen(theme);
// The four rows follow projected countertop, island and floor surfaces.
export function pilePositions(room){return room.jitter.map(([jx,jy,a],i)=>{const col=i%4,row=Math.floor(i/4);return {x:(col+.5+jx)*25,y:[18,42,66,87][row]+jy*22,angle:a*22}})}
