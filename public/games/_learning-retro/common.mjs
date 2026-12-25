import {createEffects} from '../_effects/effects.mjs?v=1'
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function load(key,fallback){try{const s=JSON.parse(localStorage.getItem(key));return s&&typeof s==='object'?s:fallback}catch{return fallback}}
export function save(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
export function effects(host){return createEffects({host})}
export function emitAt(fx,kind,el){let r=el?.getBoundingClientRect();fx.emit(kind,r?{x:r.x+r.width/2,y:r.y+r.height/2}:undefined)}
export function handleKeys(root){
 root.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key))return;const buttons=[...root.querySelectorAll('.gameboard button:not(:disabled)')];if(!buttons.includes(e.target))return;e.preventDefault();let i=buttons.indexOf(e.target);buttons[(i+(['ArrowLeft','ArrowUp'].includes(e.key)?buttons.length-1:1))%buttons.length].focus({preventScroll:true})})
}
export function dots(count,current,done){return Array.from({length:count},(_,i)=>'<i class="'+(done?.includes(i)?'done ': '')+(i===current?'active':'')+'" aria-hidden="true"></i>').join('')}
export function levelButtons(levels,unlocked,current,done){return levels.map((v,i)=>'<button data-level="'+i+'" '+(i>unlocked?'disabled':'')+' class="level-button '+(i===current?'selected':'')+'"><span>'+String(i+1).padStart(2,'0')+' · '+esc(v.name)+'</span><b>'+(done.includes(i)?'✓':i>unlocked?'🔒':'→')+'</b></button>').join('')}
