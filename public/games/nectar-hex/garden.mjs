// Original vector illustrations: distant cliffs, a midground stream and near
// woodland foliage. The layers are separate so parallax never moves hitboxes.
const path=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const circle=(cx,cy,r,f,x='')=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${x}/>`;
const ellipse=(cx,cy,rx,ry,f,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const group=(transform,markup)=>`<g transform="${transform}">${markup}</g>`;
const leaf=(x,y,angle,k=1)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`,path('M0 25C-45 -8 -34 -59 0 -82C34 -59 45 -8 0 25Z','url(#nh-leaf)')+path('M0 20Q-4 -20 0 -73M-2 -9L-20 -35M0 -30L22 -49','none','stroke="#d7df9e" stroke-width="2.1" opacity=".52" stroke-linecap="round"'));
const fern=(x,y,angle,k=1)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${k})`,path('M0 0Q-6 -90 5 -171','none','stroke="#96c487" stroke-width="4" stroke-linecap="round"')+Array.from({length:7},(_,i)=>{const yy=-20-i*19,xx=-1-i*.2,ss=(1-i*.10)*.62;return leaf(xx-12,yy,-64,ss)+leaf(xx+11,yy,63,ss)}).join(''));
const blossom=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,Array.from({length:7},(_,i)=>group(`rotate(${i*360/7})`,ellipse(0,-20,11,21,'url(#nh-petal)'))).join('')+circle(0,0,11,'#d89d42')+circle(-3,-3,5,'#ffe5a3'));
const bee=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,`<g class="garden-bee">${ellipse(-11,-18,18,10,'#d9f1df','transform="rotate(-39 -11 -18)" opacity=".83"')+ellipse(12,-18,18,10,'#d9f1df','transform="rotate(30 12 -18)" opacity=".83"')+ellipse(0,0,22,13,'url(#nh-honey)')+path('M-8 -12Q-3 0 -8 12L-2 13Q4 0 -2 -13ZM8 -12Q13 0 8 12L15 9Q18 0 14 -10Z','#493b29')+circle(24,-1,8,'#5b4732')+circle(27,-4,2,'#ffffdf')+path('M27 -7Q33 -15 37 -15','none','stroke="#59452c" stroke-width="2" stroke-linecap="round"')}</g>`);
export function gardenMarkup(){
 const far=path('M0 410Q93 333 161 360L268 226 352 325 435 200 577 365 680 288 800 352V700H0Z','#608e7e')+path('M0 479L106 377 207 447 323 366 422 425 565 342 660 409 800 354V710H0Z','#3b6b60')+circle(560,218,82,'url(#nh-sun)');
 const stream=path('M0 477Q172 414 292 480T547 471Q660 445 800 484V1000H0Z','url(#nh-water)')+path('M128 541Q348 490 490 542T755 556L710 697Q570 666 431 726T76 771L0 697Z','#9cddd4','opacity=".15"')+Array.from({length:13},(_,i)=>path(`M${(i*113)%680-60} ${530+i*26}q45 -8 84 0t92 0`,'none','stroke="#e0f8cd" stroke-width="3" stroke-linecap="round" opacity=".19"')).join('');
 const bank=path('M0 511Q65 537 78 670T194 1000H0ZM800 447Q694 573 710 669T616 1000H800Z','url(#nh-bank)');
 const canopy=path('M0 0H800V140Q718 184 654 102Q592 158 509 90Q412 135 371 58Q253 141 173 81Q95 169 0 125Z','url(#nh-bank)')+path('M0 0Q61 105 37 250Q10 330 52 621L0 622ZM800 0Q751 164 779 360Q748 532 800 694Z','#153f35');
 return `<svg class="garden-scene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>
 <linearGradient id="nh-sky" x2="0" y2="1"><stop stop-color="#326e68"/><stop offset=".46" stop-color="#cae7c4"/><stop offset="1" stop-color="#6cac9a"/></linearGradient>
 <radialGradient id="nh-sun"><stop stop-color="#fff5c2"/><stop offset=".32" stop-color="#ffedb6" stop-opacity=".74"/><stop offset="1" stop-color="#fff8cc" stop-opacity="0"/></radialGradient>
 <linearGradient id="nh-water" x2="0" y2="1"><stop stop-color="#a8d9ba"/><stop offset=".48" stop-color="#5cae9e"/><stop offset="1" stop-color="#28675f"/></linearGradient>
 <linearGradient id="nh-bank" x2="0" y2="1"><stop stop-color="#306f50"/><stop offset="1" stop-color="#123b30"/></linearGradient>
 <linearGradient id="nh-leaf" x1="0" x2="1" y1="0" y2=".8"><stop stop-color="#9fce72"/><stop offset=".48" stop-color="#559656"/><stop offset="1" stop-color="#215c45"/></linearGradient>
 <radialGradient id="nh-petal" cx=".35" cy=".25"><stop stop-color="#fff4be"/><stop offset="1" stop-color="#e5a954"/></radialGradient>
 <linearGradient id="nh-honey" x2=".18" y2="1"><stop stop-color="#fff0a3"/><stop offset=".4" stop-color="#f6bc57"/><stop offset="1" stop-color="#bc7d36"/></linearGradient>
 </defs><rect width="800" height="1000" fill="url(#nh-sky)"/><g class="garden-far">${far}</g><g class="garden-middle">${stream}${bank}</g><g class="garden-near">${canopy}${leaf(55,85,-40,1.5)}${leaf(80,134,49,1.35)}${leaf(753,99,117,1.15)}${leaf(730,170,-32,1.5)}${fern(21,905,12,1.9)}${fern(780,927,-12,2)}${fern(96,990,-32,1.6)}${fern(705,1010,32,1.8)}${blossom(52,852,.95)}${blossom(746,853,1.1)}${blossom(203,970,.8)}${bee(721,236,.76)}${bee(115,365,.65)}</g></svg>`;
}

// Background movement and rewards are entirely optional; positions of the
// game board, hit-test coordinates and saved puzzle state are left alone.
export function setupGardenMotion(fx){
 document.body.insertAdjacentHTML('afterbegin',gardenMarkup());
 const scene=document.querySelector('.garden-scene'),pref=matchMedia('(prefers-reduced-motion: reduce)');
 const allowed=()=>fx.particlesEnabled()&&!pref.matches;
 function sync(){document.body.classList.toggle('garden-still',!allowed());if(!allowed()){scene.style.setProperty('--px','0px');scene.style.setProperty('--py','0px')}}
 sync();pref.addEventListener?.('change',sync);window.addEventListener('storage',()=>queueMicrotask(sync));
 const gear=document.querySelector('lja-effects')?.shadowRoot;gear?.addEventListener('change',()=>queueMicrotask(sync));
 let frame=0,x=0,y=0;function follow(clientX,clientY){if(!allowed())return;x=Math.max(-6,Math.min(6,(clientX/Math.max(1,innerWidth)-.5)*12));y=Math.max(-5,Math.min(5,(clientY/Math.max(1,innerHeight)-.5)*10));if(!frame)frame=requestAnimationFrame(()=>{frame=0;scene.style.setProperty('--px',x+'px');scene.style.setProperty('--py',y+'px')})}
 window.addEventListener('pointermove',e=>follow(e.clientX,e.clientY),{passive:true});window.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)follow(t.clientX,t.clientY)},{passive:true});
 function reward(source,target,word){
  if(!allowed()||!source||!target)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;
  const ghost=document.createElement('span');ghost.className='nectar-drop';ghost.setAttribute('aria-hidden','true');ghost.textContent=word;document.body.append(ghost);const sx=a.left+a.width/2,sy=a.top+a.height/2,tx=b.left+b.width/2,ty=b.top+b.height/2;
  Object.assign(ghost.style,{left:sx+'px',top:sy+'px'});
  if(!ghost.animate){ghost.remove();return}const animation=ghost.animate([{transform:'translate(-50%,-50%) scale(.65)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.18},{transform:`translate(calc(-50% + ${(tx-sx)*.55}px),calc(-50% + ${(ty-sy)*.55-22}px)) scale(.8)`,opacity:1,offset:.57},{transform:`translate(calc(-50% + ${tx-sx}px),calc(-50% + ${ty-sy}px)) scale(.3)`,opacity:0}],{duration:560,easing:'cubic-bezier(.15,.7,.25,1)'});
  animation.onfinish=()=>ghost.remove();animation.oncancel=()=>ghost.remove();setTimeout(()=>ghost.remove(),620);
 }
 return {reward};
}
