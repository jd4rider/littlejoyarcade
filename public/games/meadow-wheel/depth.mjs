// A visual-only foreground parallax and filled-word flight; no board geometry,
// dictionary, seeding, saved progress or gestures are modified.
export function setupDepth(fx){
 const scene=document.querySelector('.landscape'),pref=matchMedia('(prefers-reduced-motion: reduce)');
 const allowed=()=>fx.particlesEnabled()&&!pref.matches;
 function sync(){document.body.classList.toggle('meadow-still',!allowed());if(!allowed()){scene.style.setProperty('--px','0px');scene.style.setProperty('--py','0px')}}
 sync();pref.addEventListener?.('change',sync);window.addEventListener('storage',()=>queueMicrotask(sync));document.querySelector('lja-effects')?.shadowRoot?.addEventListener('change',()=>queueMicrotask(sync));
 let frame=0,x=0,y=0;function follow(a,b){if(!allowed())return;x=Math.max(-8,Math.min(8,(a/Math.max(1,innerWidth)-.5)*16));y=Math.max(-5,Math.min(5,(b/Math.max(1,innerHeight)-.5)*10));if(!frame)frame=requestAnimationFrame(()=>{frame=0;scene.style.setProperty('--px',x+'px');scene.style.setProperty('--py',y+'px')})}
 window.addEventListener('pointermove',e=>follow(e.clientX,e.clientY),{passive:true});window.addEventListener('touchmove',e=>{const t=e.touches[0];if(t)follow(t.clientX,t.clientY)},{passive:true});
 function reward(source,target,word){
  if(!allowed()||!source||!target)return;const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();if(!a.width||!b.width)return;
  const ghost=document.createElement('span');ghost.className='meadow-word-flight';ghost.setAttribute('aria-hidden','true');ghost.textContent=word;document.body.append(ghost);
  const sx=a.left+a.width/2,sy=a.top+a.height/2,dx=b.left+b.width/2-sx,dy=b.top+b.height/2-sy;Object.assign(ghost.style,{left:sx+'px',top:sy+'px'});
  if(!ghost.animate){ghost.remove();return}const animation=ghost.animate([{transform:'translate(-50%,-50%) scale(.7)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.15},{transform:`translate(calc(-50% + ${dx*.48}px),calc(-50% + ${dy*.48-24}px)) scale(.85)`,opacity:1,offset:.55},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.24)`,opacity:0}],{duration:520,easing:'cubic-bezier(.15,.7,.25,1)'});
  animation.onfinish=()=>ghost.remove();animation.oncancel=()=>ghost.remove();setTimeout(()=>ghost.remove(),580);
 }
 return{reward,allowed};
}
