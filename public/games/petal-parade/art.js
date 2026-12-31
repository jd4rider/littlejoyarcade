import {blossoms,vessels} from './sprites-3d.js?v=1.6.0'
// Original hand-sculpted 3D meshes, rendered offline into small transparent
// sprites so the actual sortable flower objects remain fast on a phone.
// Numeric flower eyes preserve the color-independent identifier.
const img=(src,x,y,w,h)=>'<image href="'+src+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid meet"/>'
export function flower(color){
 const src=blossoms[color]||blossoms[0]
 return '<svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">'+img(src,0,0,48,48)+'<circle cx="24" cy="24" r="5" fill="#fff0ad" fill-opacity=".93" stroke="#a17135" stroke-width=".7"/><text x="24" y="26.6" text-anchor="middle" fill="#5d3e1b" font-size="7.7" font-family="system-ui" font-weight="900">'+(color+1)+'</text></svg>'
}
export function vase(color=-1){
 const src=vessels[color]||vessels[10]
 return '<svg width="56" height="40" viewBox="0 0 56 40" aria-hidden="true"><ellipse cx="28" cy="36" rx="20" ry="3" fill="#875267" opacity=".23"/>'+img(src,3,-1,50,41)+'</svg>'
}
export function pot(color,filled){
 const fr=filled?'<path d="M28 27Q23 14 16 19M28 30Q33 15 40 19" fill="none" stroke="#5b8359" stroke-width="2.6"/><path d="M28 25Q15 11 9 16Q10 26 28 25M28 26Q36 11 47 17Q44 27 28 26" fill="#91b26e" stroke="#538354" stroke-width=".7"/><g transform="translate(14 -3) scale(.58)">'+flower(color)+'</g>':''
 return '<svg viewBox="0 0 56 56" aria-hidden="true">'+fr+'<g transform="translate(0 19)">'+vase(color)+'</g></svg>'
}
export function bouquet(colors){
 const n=colors.length,spots=n===2?[[44,9],[81,9]]:n===3?[[26,19],[58,0],[90,19]]:[[17,16],[100,17],[39,2],[74,0],[58,19],[8,40],[108,39],[33,32],[86,34],[56,42]]
 let out='<svg viewBox="0 0 160 126" aria-hidden="true"><defs><linearGradient id="bouquet-paper"><stop stop-color="#973d77"/><stop offset=".17" stop-color="#f9b2d0"/><stop offset=".5" stop-color="#fff2dc"/><stop offset=".72" stop-color="#e591b8"/><stop offset="1" stop-color="#ac467d"/></linearGradient></defs>'
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<path d="M80 112L'+(x+22)+' '+(y+22)+'" stroke="#64894f" stroke-width="3.3" stroke-linecap="round"/><path d="M'+(x+23)+' '+(y+30)+'q-18 -9 -14 2q8 10 20 7m-4 -7q15 -12 18 -3q-7 10 -18 8" fill="#87ad61" stroke="#698d4c" stroke-width=".8"/>'}
 out+='<path d="M37 72L122 76L97 114L90 123H69L61 112Z" fill="url(#bouquet-paper)" stroke="#b95b8f"/><path d="M48 77L80 101L72 120M108 79L80 101L90 123" fill="none" stroke="#fff9e8" stroke-opacity=".72" stroke-width="2"/><path d="M77 100Q47 84 53 99Q54 106 76 104Q106 90 108 101Q101 111 80 104L69 119M80 104L96 117" stroke="#a53776" fill="#f6a0c4" stroke-width="2.8" stroke-linecap="round"/><circle cx="80" cy="103" r="4.6" fill="#f9b3cf" stroke="#a53776"/>'
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<g transform="translate('+x+' '+y+') scale(.92)">'+flower(colors[i])+'</g>'}
 return out+'</svg>'
}
