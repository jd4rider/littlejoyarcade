import {FLOWERS} from './engine.js'
// Original vector art: soft raised petals, pollen highlights, rounded terra-cotta pots.
let uid=0
export function flower(color){
 const c=FLOWERS[color],id='f'+(++uid),petals=[]
 for(let i=0;i<c.petals;i++){const a=i*360/c.petals;petals.push('<ellipse cx="20" cy="10.3" rx="6.8" ry="9.1" transform="rotate('+a+' 20 20)" fill="url(#'+id+')" stroke="'+c.dark+'" stroke-width=".6"/>')}
 return '<svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true"><defs><radialGradient id="'+id+'" cx=".40" cy=".25" r=".88"><stop offset="0" stop-color="'+c.light+'"/><stop offset=".58" stop-color="'+c.color+'"/><stop offset="1" stop-color="'+c.dark+'"/></radialGradient></defs>'+petals.join('')+'<circle cx="20" cy="20" r="7.1" fill="#d5a55d" stroke="#b27a43" stroke-width=".8"/><circle cx="19.5" cy="19.1" r="5.7" fill="#ffe1a0"/><circle cx="18.2" cy="17.4" r="1.1" fill="#fff7d5"/><path d="M17 21l1.5 1M21 20l1.5 1" stroke="#bd8f54" stroke-width=".8" stroke-linecap="round"/><text x="20" y="22.4" text-anchor="middle" fill="#806448" font-size="5.6" font-family="system-ui" font-weight="800">'+(color+1)+'</text></svg>'
}
export function pot(color,filled){
 const c=FLOWERS[color],id='p'+(++uid)
 return '<svg viewBox="0 0 42 46" aria-hidden="true"><defs><linearGradient id="'+id+'"><stop stop-color="#c69b75"/><stop offset=".38" stop-color="#e9c09a"/><stop offset="1" stop-color="#bd8c66"/></linearGradient></defs>'+(filled?'<path d="M21 33V12M21 30L11 20M21 30L31 18" stroke="#61946b" stroke-width="2" stroke-linecap="round"/><path d="M20 29Q8 18 9 28Q14 35 20 29M23 27Q34 16 34 26Q29 31 23 27" fill="#82ac72"/><g transform="translate(2 -2) scale(.56)">'+flower(color)+'</g><g transform="translate(20 -1) scale(.52)">'+flower(color)+'</g><g transform="translate(10 -8) scale(.56)">'+flower(color)+'</g>':'<path d="M21 31v-9" stroke="#9cae8b" stroke-width="2"/>')+'<path d="M8 28H34L30 43Q21 46 12 43Z" fill="url(#'+id+')" stroke="#ad805c" stroke-width=".7"/><rect x="7" y="27" width="28" height="5" rx="2" fill="'+(filled?c.color:'#d2c1a2')+'" stroke="#ad805c" stroke-width=".6"/><ellipse cx="17" cy="36" rx="3" ry="5" fill="#fff4dc" opacity=".35"/></svg>'
}
export function bouquet(colors){
 const n=colors.length,spots=n===2?[[43,13],[75,13]]:n===3?[[35,24],[60,4],[85,24]]:[[24,20],[96,19],[46,3],[77,0],[60,24],[12,43],[102,40],[37,35],[80,37],[56,45]]
 let out='<svg viewBox="0 0 150 100" aria-hidden="true">'
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<path d="M75 84L'+(x+18)+' '+(y+18)+'" stroke="#6b9a6e" stroke-width="3"/>'}
 out+='<path d="M45 59L105 59L84 97H65Z" fill="#e1b98b" stroke="#bd916b"/><path d="M48 63L101 64L85 92" fill="#f8ddb7" opacity=".75"/><path d="M62 79Q46 71 56 68L75 80Q89 64 95 73L77 83" fill="#d68383" stroke="#bc6469" stroke-width="1.4"/>'
 for(let i=0;i<n;i++){const [x,y]=spots[i];out+='<g transform="translate('+x+' '+y+') scale(.90)">'+flower(colors[i])+'</g>'}
 return out+'</svg>'
}
