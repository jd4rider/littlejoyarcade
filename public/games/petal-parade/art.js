import {FLOWERS} from './engine.js'
// Original hand-drawn glasscraft: rounded, faceted petals and blown-glass vessels.
// All gradients are local, so a flower is self-contained when moved or cloned.
let uid=0
const palette=[
 ['#ff305e','#ffcad9','#9e1a65'],['#ffbf1c','#fff6a1','#d97514'],['#28cfa0','#c0fff0','#087e78'],
 ['#ac55f1','#f3d5ff','#6530bb'],['#23bdfa','#c4f5ff','#146ac3'],['#e734ae','#ffd1f1','#982268'],
 ['#f1d681','#fffbea','#bf9448'],['#ff853a','#ffe2ac','#cc4a26'],['#6369f4','#e1deff','#3e38b1'],['#a7d529','#efffc0','#5b8d1d']]
const hues=n=>palette[n]||['#d9b2e6','#fff2ff','#9878b7']
export function flower(color){
 const [base,light,dark]=hues(color),c=FLOWERS[color],id='f'+(++uid),petals=[]
 for(let i=0;i<c.petals;i++){
   const a=i*360/c.petals
   petals.push('<g transform="rotate('+a+' 24 24)"><path d="M24 26C18 24 13 17 14 10C15 3 20 1 24 1C30 1 35 5 34 12C33 18 29 23 24 26Z" fill="url(#'+id+'g)" stroke="'+dark+'" stroke-width=".8"/><path d="M24 3C30 4 31 10 28 15L24 23 24 3Z" fill="'+light+'" opacity=".28"/><path d="M18 6Q13 13 20 19" stroke="#fff" stroke-width="1.8" opacity=".55" stroke-linecap="round" fill="none"/><path d="M24 25Q28 21 30 17" stroke="'+dark+'" opacity=".48" stroke-width="1.3" fill="none"/></g>')
 }
 return '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="'+id+'g" cx="34%" cy="13%" r="90%"><stop stop-color="#fff"/><stop offset=".17" stop-color="'+light+'"/><stop offset=".48" stop-color="'+base+'"/><stop offset=".8" stop-color="'+base+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient><radialGradient id="'+id+'c" cx="35%" cy="25%" r="80%"><stop stop-color="#fff9da"/><stop offset=".3" stop-color="#ffe8a5"/><stop offset=".75" stop-color="#ffc653"/><stop offset="1" stop-color="#b66823"/></radialGradient></defs>'+petals.join('')+'<circle cx="24" cy="24" r="9" fill="'+dark+'" opacity=".36"/><circle cx="24" cy="24" r="7.9" fill="url(#'+id+'c)" stroke="#bb7939" stroke-width=".65"/><circle cx="21.5" cy="20.6" r="1.4" fill="#fff"/><text x="24" y="27" text-anchor="middle" fill="#6f451e" font-size="8" font-family="system-ui" font-weight="900">'+(color+1)+'</text></svg>'
}
export function vase(color=-1,flowered=false){
 const [base,light,dark]=hues(color),id='v'+(++uid)
 return '<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><defs><linearGradient id="'+id+'g" x1="0" x2="1"><stop stop-color="'+dark+'"/><stop offset=".15" stop-color="'+base+'"/><stop offset=".3" stop-color="'+light+'"/><stop offset=".43" stop-color="'+base+'"/><stop offset=".75" stop-color="'+base+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><linearGradient id="'+id+'h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".42" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="'+dark+'" stop-opacity=".45"/></linearGradient><radialGradient id="'+id+'r"><stop stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="28" cy="36" rx="20" ry="3.5" fill="'+dark+'" opacity=".18"/><path d="M17 4H39C39 9 47 12 51 20C56 31 47 35 28 35C9 35 0 31 5 20C9 12 17 9 17 4Z" fill="url(#'+id+'g)" opacity="'+(color<0?'.62':'.94')+'" stroke="'+dark+'" stroke-width=".8"/><path d="M17 4H39C39 9 47 12 51 20C56 31 47 35 28 35C9 35 0 31 5 20C9 12 17 9 17 4Z" fill="url(#'+id+'h)"/><ellipse cx="28" cy="4" rx="11" ry="2.8" fill="'+dark+'" stroke="'+light+'" stroke-width="1.7"/><ellipse cx="28" cy="4" rx="8" ry="1.4" fill="'+light+'" opacity=".45"/><path d="M17 11C8 17 7 25 13 29" stroke="#fff" stroke-width="2.8" fill="none" opacity=".72" stroke-linecap="round"/><path d="M41 13Q46 19 47 24" stroke="'+light+'" stroke-width="1.8" opacity=".85" stroke-linecap="round" fill="none"/><ellipse cx="26" cy="29" rx="14" ry="4" fill="url(#'+id+'r)"/>'+(flowered?'<circle cx="29" cy="22" r="5" fill="#fff" opacity=".32"/>':'')+'</svg>'
}
export function pot(color,filled){
 return '<svg viewBox="0 0 56 56" aria-hidden="true">'+(filled?'<g transform="translate(14 -1) scale(.58)">'+flower(color)+'</g><path d="M28 22V32" stroke="#58946d" stroke-width="2"/>':'')+'<g transform="translate(0 20)">'+vase(color,filled)+'</g></svg>'
}
export function bouquet(colors){
 const n=colors.length,spots=n===2?[[44,9],[81,9]]:n===3?[[26,19],[58,0],[90,19]]:[[17,16],[100,17],[39,2],[74,0],[58,19],[8,40],[108,39],[33,32],[86,34],[56,42]]
 let out='<svg viewBox="0 0 160 126" aria-hidden="true"><defs><linearGradient id="wrap-'+(++uid)+'"><stop stop-color="#fff0c4"/><stop offset=".5" stop-color="#e5b3ca"/><stop offset="1" stop-color="#c66a9b"/></linearGradient></defs>'
 const grad='wrap-'+uid
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<path d="M80 112L'+(x+22)+' '+(y+22)+'" stroke="#659f6e" stroke-width="3.3" stroke-linecap="round"/>'}
 out+='<path d="M41 75L117 75L91 123H68Z" fill="url(#'+grad+')" stroke="#bf6c98"/><path d="M44 78L111 80L81 121" fill="#fff5dd" opacity=".55"/><path d="M77 100Q47 84 53 99Q54 106 76 104Q106 90 108 101Q101 111 80 104L69 119M80 104L96 117" stroke="#b43d80" fill="#f89dc7" stroke-width="2" stroke-linecap="round"/>'
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<g transform="translate('+x+' '+y+') scale(.92)">'+flower(colors[i])+'</g>'}
 return out+'</svg>'
}
