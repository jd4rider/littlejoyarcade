import {btn,grid,card,row,say,win} from '../cozy-100-kit/kit.mjs?fx=1'
const colors=['#e0b06f','#a1d5b7','#a4b9e4','#db96ae']
const plans=[['L','U'],['R','D'],['U','L','R']]
const paper=l=>Array.from({length:4},(_,r)=>Array.from({length:4},(_,c)=>({layers:[(r*3+c+l)%4]})))
function fold(a,dir){const h=a.length,w=a[0].length;if((dir==='L'||dir==='R')&&w%2===0){return a.map(row=>Array.from({length:w/2},(_,i)=>{const left=row[dir==='L'?i:w/2-1-i],right=row[dir==='L'?w-1-i:w/2+i];const [fixed,moving]=dir==='L'?[left,right]:[right,left];return {layers:[...fixed.layers,...[...moving.layers].reverse()]}}))}if((dir==='U'||dir==='D')&&h%2===0){return Array.from({length:h/2},(_,i)=>a[dir==='U'?i:h/2-1-i].map((top,j)=>{const bottom=a[dir==='U'?h-1-i:h/2+i][j];const [fixed,moving]=dir==='U'?[top,bottom]:[bottom,top];return {layers:[...fixed.layers,...[...moving.layers].reverse()]}}))}return null}
const target=l=>plans[l].reduce((p,a)=>fold(p,a),paper(l))
const seen=a=>a.map(row=>row.map(x=>[x.layers.at(-1),x.layers.length]))
const eq=(a,b)=>JSON.stringify(seen(a))===JSON.stringify(seen(b))
const display=a=>grid(a.flatMap(r=>r.map(x=>`<div style="min-height:18px;border-radius:3px;background:${colors[x.layers.at(-1)]};border:1px solid #fff5;color:#302531;text-align:center;font-size:.7rem;font-weight:900">${x.layers.length}</div>`)).join(''),a[0].length)
export default {id:'folded-post',name:'Folded Post',icon:'💌',accent:'#e9b7c6',tone:'#64576d',levels:3,intro:'Fold the paper to match the visible target colors and layer counts.',instructions:'Use the four fold directions: left folds the right half over the left, right folds the left half over the right, up folds the lower half over the upper, and down reverses that. The numbered tiles show layers. Compare the final color pattern and Undo if needed.',
 create:l=>({l,paper:paper(l),history:[]}),
 render:s=>grid(card('<div class="tiny">Your paper</div>'+display(s.paper))+card('<div class="tiny">Target fold</div>'+display(target(s.l))),2)+grid(btn('L','← Fold left',{disabled:s.paper[0].length<2})+btn('R','Fold right →',{disabled:s.paper[0].length<2})+btn('U','↑ Fold up',{disabled:s.paper.length<2})+btn('D','Fold down ↓',{disabled:s.paper.length<2}),2)+row(btn('undo','↶ Unfold',{disabled:!s.history.length})+btn('check','Seal envelope',{cls:'primary'})),
 step(s,a){if(a==='undo'&&s.history.length){s.paper=s.history.pop();say(s,'One fold undone.')}else if(a==='check'){if(eq(s.paper,target(s.l)))win(s,Math.max(10,110-s.moves*5),'The envelope matches!');else say(s,'The layers or colors still differ.')}else if(['L','R','U','D'].includes(a)){const b=fold(s.paper,a);if(b){s.history.push(s.paper);s.paper=b;say(s,'Folded the paper.')}}},
 solution:l=>[...plans[l],'check']}
