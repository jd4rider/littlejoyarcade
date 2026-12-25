const range=n=>Array.from({length:n},(_,i)=>i)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const clone=x=>JSON.parse(JSON.stringify(x))
const bits=n=>Array(n).fill(0)
const toggle=(s,i)=>s.map((x,j)=>i===j?1-x:x)
const mod=(x,n)=>((x%n)+n)%n
const rot=(arr,n)=>arr.map((_,i)=>arr[mod(i-n,arr.length)])
const fmt=x=>String(x)
const cell=(a,t,v='',extra={})=>({a,t,v,...extra})
const grid=(cols,cells)=>({type:'grid',cols,cells})
const text=t=>({type:'text',t})
const svg=t=>({type:'svg',t})
const btn=(a,t,v='',extra={})=>cell(a,t,v,extra)
const controls=items=>({type:'controls',cells:items})
const input=(s,a)=> /^i\d+$/.test(a)?+a.slice(1):-1
const bitRound=({n,target,initial=bits(target.length),clues=[],display,heading,detail,goal,solution})=>({
 initial,goal,heading,detail,solution:solution??target.flatMap((v,i)=>v!==initial[i]?['i'+i]:[]),
 act:(s,a)=>{const i=input(s,a);return i>=0&&i<s.length&&!clues.includes(i)?toggle(s,i):s},
 win:s=>same(s,target),view:s=>display(s,grid(n,s.map((v,i)=>cell(clues.includes(i)?null:'i'+i,v?'●':'·',v?'filled':'empty',{label:'Tile '+(i+1)+(v?' on':' off')}))))
})
const levels=(name,tagline,description,emoji,from,to,rounds)=>({name,tagline,description,emoji,from,to,rounds})
const games={}
const add=(slug,g)=>{games[slug]=g}
const svgWrap=(svgBody,w=240,h=110)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+svgBody+'</svg>'
const lines=(coords,stroke='#f8dd8b')=>'<polyline points="'+coords.map(x=>x.join(',')).join(' ')+'" fill="none" stroke="'+stroke+'" stroke-width="3" stroke-linejoin="round"/>'
const dot=(x,y,r=3,fill='#f8dd8b')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>'
const label=(x,y,t,fill='#dcebdc')=>'<text x="'+x+'" y="'+y+'" fill="'+fill+'" font-size="11" text-anchor="middle">'+t+'</text>'
// Copper Net: a spanning tree of connected orthogonal wires. Rotating a tile
// changes its actual ports; a solution requires no leaks and full source reach.
const ports=[1,2,4,8], dv=[[-1,0],[0,1],[1,0],[0,-1]], wireGlyph=['·','╵','╶','└','╷','│','┌','├','╴','┘','─','┴','┐','┤','┬','┼']
function rotateWire(x,k){return ((x<<k)|(x>>(4-k)))&15}
function netRound(n,edges,turn){
 const masks=bits(n*n)
 for(const [a,b] of edges){const dr=Math.floor(b/n)-Math.floor(a/n),dc=b%n-a%n,d=dv.findIndex(([r,c])=>r===dr&&c===dc);masks[a]|=ports[d];masks[b]|=ports[(d+2)%4]}
 const initial=masks.map((m,i)=>rotateWire(m,turn[i]%4))
 const energized=s=>{const q=[0],seen=new Set(q);let leak=false
  for(let t=0;t<q.length;t++){const i=q[t];for(let d=0;d<4;d++)if(s[i]&ports[d]){const [dr,dc]=dv[d],r=Math.floor(i/n)+dr,c=i%n+dc,j=r*n+c;if(r<0||c<0||r>=n||c>=n||!(s[j]&ports[(d+2)%4])){leak=true;continue}if(!seen.has(j)){seen.add(j);q.push(j)}}}
  return {seen,leak}
 }
 return {initial,goal:'Power every tile without a loose wire.',heading:'Rotate the copper pipes',detail:'Tap a pipe to turn it clockwise. The top-left tile is the source. Light the entire network with no open ends.',solution:turn.flatMap((k,i)=>Array.from({length:(4-k%4)%4},()=> 'i'+i)),act:(s,a)=>{const i=input(s,a);return i>=0&&i<s.length?s.map((x,j)=>i===j?rotateWire(x,1):x):s},win:s=>{const z=energized(s);return z.seen.size===s.length&&!z.leak},view:s=>{const z=energized(s);return [text('Powered '+z.seen.size+' / '+s.length+(z.leak?' · loose end':' · sealed')),grid(n,s.map((v,i)=>cell('i'+i,wireGlyph[v],z.seen.has(i)?'filled':'empty',{label:(i===0?'Source, ':'')+'rotate wire tile '+(i+1)})))]}}
}
add('copper-net',levels('Copper Net','Turn the wires and light every junction.','Rotate copper tiles to build one sealed network from its source.','⚡','#d89062','#294356',[
 netRound(3,[[0,1],[1,2],[1,4],[4,3],[4,5],[3,6],[6,7],[7,8]],[1,2,0,3,1,2,0,1,3]),
 netRound(3,[[0,3],[3,4],[4,1],[1,2],[2,5],[4,7],[7,6],[7,8]],[3,1,2,1,3,2,1,3,0]),
 netRound(4,[[0,1],[1,2],[2,3],[3,7],[7,6],[6,5],[5,4],[4,8],[8,9],[9,10],[10,11],[11,15],[15,14],[14,13],[13,12]],range(16).map(i=>i%4))
]))
// Linked concentric rings; middle turns outer in opposite direction.
function ringRound(target,offsets){const rings=['◆○●▲','●◆▲○','○▲◆●'].map(x=>[...x]);const initial=offsets
 const act=(s,a)=>{const i=input(s,a);if(i<0||i>2)return s;const out=[...s];out[i]=mod(out[i]+1,4);if(i===1)out[0]=mod(out[0]-1,4);return out}
 let st=[...initial],solution=[];for(const i of [1,0,2]){for(let k=0;k<4&&st[i]!==target[i];k++){solution.push('i'+i);st=act(st,'i'+i)}}
 return {initial,solution,goal:'Copy the three target spokes.',heading:'Turn the linked rings',detail:'Each ring turns a quarter turn. Turning the middle ring also turns the outer ring backward.',act,win:s=>same(s,target),view:s=>{let body='';[0,1,2].forEach((i)=>{let r=49-i*15;body+='<circle cx="120" cy="56" r="'+r+'" fill="none" stroke="#75968b" stroke-width="13" opacity=".35"/>';rot(rings[i],s[i]).forEach((v,j)=>{let a=j*Math.PI/2-Math.PI/2;body+=label(120+r*Math.cos(a),60+r*Math.sin(a),v)})});body+='<path d="M112 3h16" stroke="#f6db82" stroke-width="3"/>';return [text('Target north spokes · '+target.map((v,i)=>rot(rings[i],v)[0]).join(' / ')),svg(svgWrap(body)),controls(['Outer','Middle','Inner'].map((x,i)=>btn('i'+i,'↻ '+x+' '+rot(rings[i],s[i])[0])))]}}
}
add('ring-orchard',levels('Ring Orchard','Align three linked rings.','Turn concentric symbol rings, accounting for the middle ring’s reverse coupling.','🌀','#a9a667','#224f48',[ringRound([0,2,1],[2,1,3]),ringRound([3,0,2],[0,2,0]),ringRound([1,3,0],[2,0,2])]))
// Voxel projections: stacks on 3×3 footprint with height 0..2. Compare
// exact front and side silhouettes and total blocks, permit any correct build.
function voxelRound(target){const n=3;const project=s=>({front:range(n).map(c=>Math.max(...range(n).map(r=>s[r*n+c]))),side:range(n).map(r=>Math.max(...s.slice(r*n,r*n+n))),top:s.map(x=>x>0?1:0),count:s.reduce((a,b)=>a+b,0)})
 const goal=project(target)
 const format=x=>x.join(' · ')
 return {initial:bits(9),goal:'Build an object that matches all views.',heading:'Reconstruct the voxel stacks',detail:'Tap a floor tile to cycle stack height 0 → 1 → 2. Match the three projections and the total number of cubes.',solution:target.flatMap((x,i)=>Array.from({length:x},()=> 'i'+i)),act:(s,a)=>{const i=input(s,a);return i>=0&&i<9?s.map((x,j)=>i===j?(x+1)%3:x):s},win:s=>same(project(s),goal),view:s=>{const p=project(s);return [text('Front: '+format(goal.front)+'  •  Side: '+format(goal.side)),text('Top footprint: '+goal.top.map(x=>x?'■':'□').join('')+' · '+p.count+'/'+goal.count+' cubes'),grid(3,s.map((x,i)=>cell('i'+i,x===0?'·':x===1?'▣':'▣²',x?'filled':'empty',{label:'Stack '+(i+1)+': '+x}))),text('Your front: '+format(p.front)+' · Side: '+format(p.side))]}}
}
add('voxel-mill',levels('Voxel Mill','Build from three different views.','Reconstruct tiny cube towers using front, side and top projection clues.','🧊','#80c4d8','#28505b',[voxelRound([1,0,2,0,2,0,1,0,1]),voxelRound([2,1,0,1,0,2,0,2,0]),voxelRound([2,2,0,1,0,2,2,0,1])]))
// Unfold punched paper along stated folds: reflect positions across actual axes.
function punchRound(n,punches,vertical,horizontal){const target=bits(n*n);for(let [r,c] of punches){for(const rr of horizontal?[r,n-1-r]:[r])for(const cc of vertical?[c,n-1-c]:[c])target[rr*n+cc]=1}
 const fr=horizontal?n/2:n,fc=vertical?n/2:n
 return bitRound({n,target,heading:'Imagine the unfolded paper',goal:'Mark every hole after unfolding.',detail:'The folded packet contains the marked punches. Unfold across the listed axes, then tap all resulting holes in the large sheet.',display:(s,g)=>[text((vertical?'Vertical fold':'')+(vertical&&horizontal?' + ':'')+(horizontal?'Horizontal fold':'')),grid(fc,range(fr*fc).map(i=>cell(null,punches.some(([r,c])=>r===Math.floor(i/fc)&&c===i%fc)?'●':'·','sample'))),g]})
}
add('hole-punch-studio',levels('Hole Punch Studio','Unfold the paper in your mind.','Predict the holes revealed by unfolding punched paper along one or two axes.','🗒️','#e6b98c','#5d3c58',[punchRound(4,[[0,0],[2,1]],true,false),punchRound(4,[[1,0],[0,3]],false,true),punchRound(6,[[0,1],[1,2],[2,0]],true,true)]))
// Affine coordinate transform of marked points; exact output coordinates.
function affineRound(points,transform,rule){const n=5,coords=i=>[i%5-2,2-Math.floor(i/5)],ix=(x,y)=>(2-y)*5+x+2
 const target=bits(25);for(const p of points){const [x,y]=transform(...p);target[ix(x,y)]=1}
 const originals=new Set(points.map(([x,y])=>ix(x,y)))
 return bitRound({n,target,heading:'Move the constellation',goal:'Mark the transformed positions.',detail:rule+' Coordinates range from −2 to +2. The small dots show the original points; tap the transformed positions.',display:(s,g)=>[text(rule),grid(n,g.cells.map((c,i)=>({...c,t:s[i]?'●':originals.has(i)?'○':i%5===2||Math.floor(i/5)===2?'+':'·',label:'Point '+coords(i).join(', ') +(s[i]?' marked':''),v:s[i]?'filled':originals.has(i)?'sample':'empty'})))]})
}
add('affine-atelier',levels('Affine Atelier','Transform a constellation on a coordinate grid.','Reflect, translate and rotate marked points about an illustrated coordinate system.','📐','#99c7a6','#3b4874',[affineRound([[-2,1],[-1,-1],[0,2]],(x,y)=>[-x,y],'Reflect in the vertical y-axis.'),affineRound([[-2,0],[-1,-1],[0,0]],(x,y)=>[x+1,y+1],'Translate one right and one up.'),affineRound([[-2,0],[-1,1],[1,0]],(x,y)=>[-y,x],'Rotate 90° anticlockwise about the center.')]))
function lifeRound(start,n=5){const target=start.map((v,i)=>{let count=0,r=Math.floor(i/n),c=i%n;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;let rr=r+dr,cc=c+dc;if(rr>=0&&cc>=0&&rr<n&&cc<n)count+=start[rr*n+cc]}return count===3||v&&count===2?1:0})
 return bitRound({n,target,heading:'Grow the next generation',goal:'Predict the next living cells.',detail:'Eight neighbors count. A live cell survives with 2 or 3 neighbors. A dead cell becomes live with exactly 3. Mark the next generation, not the current one.',display:(s,g)=>[text('Current generation (above) · Your next generation (below)'),grid(n,start.map(x=>cell(null,x?'🌱':'·',x?'sample':'empty'))),g]})
}
const pattern=(n,ids)=>bits(n*n).map((_,i)=>ids.includes(i)?1:0)
add('life-in-a-loam',levels('Life in a Loam','Predict a meadow’s next generation.','Apply the classic cellular automaton birth and survival rules to three original patterns.','🌱','#aad47b','#386b59',[lifeRound(pattern(5,[11,12,13])),lifeRound(pattern(5,[7,8,11,12,17])),lifeRound(pattern(5,[2,7,12,13,16,17,18]))]))
// Boolean masks: solve each cell using two given stencil patterns.
function stencilRound(a,b,n,operation){const f={OR:(x,y)=>x||y,AND:(x,y)=>x&&y,XOR:(x,y)=>x!==y}[operation];const target=a.map((x,i)=>f(x,b[i])?1:0)
 return bitRound({n,target,heading:'Combine these two stencils',goal:'Paint the correct result.',detail:operation==='OR'?'Paint a tile if either stencil covers it.':operation==='AND'?'Paint only tiles covered by BOTH stencils.':'Paint a tile if exactly one stencil covers it (not both).',display:(s,g)=>[text(operation+' · two masks'),{type:'pair',groups:[grid(n,a.map(x=>cell(null,x?'■':'·',x?'sample':'empty'))),grid(n,b.map(x=>cell(null,x?'■':'·',x?'sample':'empty')))]},g]})
}
add('stencil-stack',levels('Stencil Stack','Layer two masks with Boolean rules.','Use OR, AND and exclusive-OR operations to reconstruct a mask.','🎨','#bd99d8','#484873',[
 stencilRound(pattern(4,[0,2,5,6,10,15]),pattern(4,[1,2,5,8,11,14]),4,'OR'),
 stencilRound(pattern(4,[1,2,3,4,6,9,12,13]),pattern(4,[1,4,6,8,10,11,13]),4,'AND'),
 stencilRound(pattern(4,[0,1,4,5,9,10,11,14]),pattern(4,[1,3,4,7,8,11,12,14]),4,'XOR')
]))
// Construct rectangles of stated area and perimeter, adjusting width/height.
function areaRound(w,h,initial){const area=w*h,perim=2*(w+h)
 const act=(s,a)=>{let out=[...s];if(a==='w+')out[0]=Math.min(8,out[0]+1);if(a==='w-')out[0]=Math.max(1,out[0]-1);if(a==='h+')out[1]=Math.min(8,out[1]+1);if(a==='h-')out[1]=Math.max(1,out[1]-1);return out}
 const solution=[];for(const [i,k] of ['w','h'].entries()){const d=[w,h][i]-initial[i];solution.push(...Array.from({length:Math.abs(d)},()=>k+(d>0?'+':'-')))}
 return {initial,goal:'Meet both measurements.',heading:'Design the rectangular patio',detail:'Use width and height controls. Area is width × height; perimeter is twice their sum. Any orientation meeting both targets counts.',solution,act,win:s=>s[0]*s[1]===area&&2*(s[0]+s[1])===perim,view:s=>[text('Target: '+area+' tiles · '+perim+' border units'),grid(8,range(64).map(i=>cell(null,Math.floor(i/8)<s[1]&&i%8<s[0]?'▪':'·',Math.floor(i/8)<s[1]&&i%8<s[0]?'sample':'empty'))),text('Your area '+s[0]*s[1]+' · perimeter '+2*(s[0]+s[1])),controls([btn('w-','− Width'),btn('w+','+ Width'),btn('h-','− Height'),btn('h+','+ Height')])]}
}
add('area-architect',levels('Area Architect','Match the area and the border length.','Design rectangles meeting two simultaneous geometric constraints.','📏','#ddc68a','#766040',[areaRound(3,5,[2,2]),areaRound(4,6,[3,2]),areaRound(2,7,[5,4])]))
// Rays: choose bisection angle on 15° compass steps.
function bisectRound(a,b,start){const target=a+(b-a)/2
 const act=(s,k)=>k==='left'?Math.max(0,s-15):k==='right'?Math.min(180,s+15):s
 const solution=Array.from({length:Math.abs(target-start)/15},()=>target>start?'right':'left')
 const ray=(x,c)=>{const rad=x*Math.PI/180;return lines([[120,96],[120+78*Math.cos(rad),96-78*Math.sin(rad)]],c)}
 return {initial:start,solution,goal:'Divide the smaller angle into equal halves.',heading:'Bisect the illustrated angle',detail:'Rotate the yellow ray in 15° steps until it divides the two green rays into equal angles.',act,win:s=>s===target,view:s=>[text('Boundary rays: '+a+'° and '+b+'°'),svg(svgWrap(ray(a,'#7acabb')+ray(b,'#7acabb')+ray(s,'#fce28a')+dot(120,96)+label(120,108,s+'°'))),controls([btn('left','↶ −15°'),btn('right','+15° ↷')])]}
}
add('compass-bisector',levels('Compass Bisector','Split an angle into two equal parts.','Rotate a compass ray until it bisects the illustrated angle exactly.','🧭','#94c7c5','#3b586b',[bisectRound(0,90,15),bisectRound(30,120,105),bisectRound(45,135,60)]))
// Corner Cut: shoelace area of polygon bounded by a corner chain and chord.
const polygonArea=poly=>Math.abs(poly.reduce((sum,p,i)=>{let q=poly[(i+1)%poly.length];return sum+p[0]*q[1]-p[1]*q[0]},0))/2
function cutRound(w,h,target,answer){const points=range(w+1).map(x=>[x,0]).concat(range(h).map(y=>[w,y+1]),range(w).map(x=>[w-1-x,h]),range(h-1).map(y=>[0,h-1-y]))
 const area=s=>s.length===2?polygonArea(points.slice(Math.min(...s),Math.max(...s)+1)):0
 const act=(s,a)=>{const i=input(s,a);if(i<0||i>=points.length)return s;if(s.length===2)return [i];if(s.includes(i))return [];return [...s,i]}
 let found=[];for(let a=0;a<points.length&&!found.length;a++)for(let b=a+1;b<points.length;b++)if(area([a,b])===target){found=[a,b];break}if(!found.length)throw Error('unreachable cut area');return {initial:[],solution:found.map(i=>'i'+i),goal:'Cut off exactly '+target+' square units.',heading:'Choose two boundary pegs',detail:'Tap two labeled boundary pegs to draw a straight chord. The highlighted clockwise corner chain and chord enclose an area. Match the target, with a nonzero cut.',act,win:s=>s.length===2&&area(s)===target,view:s=>{const map=([x,y])=>[42+x*150/w,13+y*78/h];let shape='<rect x="42" y="13" width="150" height="78" rx="2" fill="#446b62" stroke="#b9d3ae"/>';if(s.length===2){let poly=points.slice(Math.min(...s),Math.max(...s)+1).map(map);shape+='<polygon points="'+poly.map(p=>p.join(',')).join(' ')+'" fill="#e1bb75" opacity=".6"/>'+lines([map(points[s[0]]),map(points[s[1]])])}points.forEach((p,i)=>{const [x,y]=map(p);shape+=dot(x,y,3,s.includes(i)?'#ffda75':'#e4f2d6')+label(x,y+(p[1]===0?-5:p[1]===h?12:3),String(i+1))});return [text(w+' × '+h+' rectangle · target '+target+' · cut '+area(s)),svg(svgWrap(shape)),grid(Math.min(8,points.length),points.map((_,i)=>cell('i'+i,String(i+1),s.includes(i)?'filled':'empty')))]}}
}
add('corner-cut',levels('Corner Cut','Cut a piece with exactly the requested area.','Select two boundary pegs to partition rectangular sheets by geometric area.','✂️','#e0a375','#5b536f',[cutRound(4,3,3,[1,6]),cutRound(4,4,8,[0,8]),cutRound(5,3,5,[0,9])]))
// Mirrored light ray routing. Actual reflection and endpoint traversal.
function mirrorRound(n,source,dir,mirrors,target,initial,solution){const dirs=[[0,1],[1,0],[0,-1],[-1,0]]
 const trace=s=>{let [r,c]=source,d=dir,trail=[],visited=new Set();for(let step=0;step<60;step++){let [dr,dc]=dirs[d];r+=dr;c+=dc;trail.push([r,c]);if(r<0||c<0||r>=n||c>=n)return {trail,exit:[r,c]};const key=r+','+c+','+d;if(visited.has(key))return {trail,exit:[]};visited.add(key);const i=mirrors.findIndex(([rr,cc])=>rr===r&&cc===c);if(i>=0)d=s[i]?[1,0,3,2][d]:[3,2,1,0][d]}return {trail,exit:[]}}
 let opts=range(2**mirrors.length).map(mask=>range(mirrors.length).map(i=>(mask>>i)&1));let correct=opts.find(s=>same(trace(s).exit,target));if(!correct)throw Error('unreachable ray');solution=correct.flatMap((v,i)=>v!==initial[i]?['i'+i]:[]);return {initial,solution,goal:'Reflect the ray to the golden exit.',heading:'Turn the little mirrors',detail:'Tap / or \\ mirrors to rotate them. The light reflects 90° at each mirror; guide it to the gold exit, not the wrong edge.',act:(s,a)=>{const i=input(s,a);return i>=0&&i<s.length?toggle(s,i):s},win:s=>same(trace(s).exit,target),view:s=>{const z=trace(s),cells=[];for(let r=-1;r<=n;r++)for(let c=-1;c<=n;c++){let i=mirrors.findIndex(([rr,cc])=>rr===r&&cc===c);const inside=r>=0&&c>=0&&r<n&&c<n;const path=z.trail.some(([rr,cc])=>rr===r&&cc===c);const mark=same([r,c],source)?'▶':same([r,c],target)?'★':i>=0?(s[i]?'╲':'╱'):path?'·':inside?'·':'';cells.push(cell(i>=0?'i'+i:null,mark,same([r,c],target)?'goal':path?'sample':i>=0?'filled':'empty'))}return [text('Exit: '+(same(z.exit,target)?'On target':'Wrong edge')),grid(n+2,cells)]}}
}
add('mirror-ray-lab',levels('Mirror Ray Lab','Redirect a beam to the glowing exit.','Rotate mirrors to route a light ray with actual orthogonal reflections.','🔆','#ffd77e','#49537f',[
 mirrorRound(4,[1,-1],0,[[1,1],[3,1],[3,3]],[4,3],[0,0,1],['i0','i1']),
 mirrorRound(4,[0,-1],0,[[0,2],[2,2],[2,0]],[4,0],[0,1,0],['i0','i1','i2']),
 mirrorRound(5,[3,-1],0,[[3,2],[1,2],[1,4]],[-1,4],[1,0,1],['i0','i2'])
]))
// Additive RGB contributions; explicit channel controls per pixel.
function colorRound(target){const names=['R','G','B'],colors=['#213542','#e74b4b','#55b56b','#e4c65a','#4e83e1','#d576d7','#57cbd3','#f8eedc'];const initial=bits(target.length)
 const act=(s,a)=>{let m=/^c(\d+)-(\d+)$/.exec(a);if(!m)return s;let i=+m[1],b=+m[2];return i<s.length&&b<3?s.map((v,j)=>j===i?v^(1<<b):v):s}
 const solution=target.flatMap((v,i)=>names.flatMap((_,b)=>v&(1<<b)?['c'+i+'-'+b]:[]))
 return {initial,solution,goal:'Recreate every target light swatch.',heading:'Mix additive light channels',detail:'Red + green = yellow, red + blue = magenta, green + blue = cyan, all three = white. Toggle individual channels for each pixel.',act,win:s=>same(s,target),view:s=>[text('Target row (top) · your lights (bottom)'),grid(target.length,target.map((v,i)=>cell(null,fmt(i+1),'swatch',{color:colors[v]}))),grid(target.length,s.map((v,i)=>cell(null,fmt(i+1),'swatch',{color:colors[v]}))),...s.map((v,i)=>controls(names.map((x,b)=>btn('c'+i+'-'+b,(i+1)+' '+x+' '+(v&(1<<b)?'✓':'○'),v&(1<<b)?'filled':'empty'))))]}
}
add('color-channels',levels('Color Channels','Compose target colors from red, green and blue light.','Toggle additive color channels to recreate a row of digital pixels.','🌈','#cb9cd6','#3c5d7c',[colorRound([3,6,5]),colorRound([7,2,4]),colorRound([5,3,6,7])]))
// Rotate 2×2 plaquettes. Challenge is generated by legal scrambling.
function spinRound(n,target,scramble){const act=(s,a)=>{const i=input(s,a),r=Math.floor(i/(n-1)),c=i%(n-1);if(i<0||r>=n-1)return s;let pos=[r*n+c,r*n+c+1,(r+1)*n+c+1,(r+1)*n+c],out=[...s];pos.forEach((p,k)=>out[pos[(k+1)%4]]=s[p]);return out};let initial=[...target];for(const i of scramble)initial=act(initial,'i'+i);let solution=scramble.slice().reverse().flatMap(i=>['i'+i,'i'+i,'i'+i]);const glyph=['●','▲','◆','■']
 return {initial,solution,goal:'Restore the target mosaic.',heading:'Spin square groups',detail:'Tap a numbered rotation control to rotate its 2×2 square clockwise. The control numbers match the group’s top-left cell.',act,win:s=>same(s,target),view:s=>[text('Target'),grid(n,target.map(x=>cell(null,glyph[x],'sample'))),text('Your mosaic'),grid(n,s.map((x,i)=>cell(null,glyph[x],'filled',{label:'Tile '+(i+1)+' '+glyph[x]}))),grid(n-1,range((n-1)**2).map(i=>cell('i'+i,'↻ '+(i+1),'empty')))]}
}
add('rotation-orchard',levels('Rotation Orchard','Rotate overlapping blocks of four tiles.','Restore colored-symbol patterns by clockwise rotations of 2×2 plaquettes.','🔄','#98b9d1','#5a5076',[spinRound(3,[0,0,1,0,2,1,3,3,1],[0,3]),spinRound(3,[1,2,3,3,1,2,2,3,1],[1,2,0]),spinRound(4,[0,0,1,1,0,2,2,1,3,2,2,3,3,0,0,3],[0,4,8])]))
// Woven intersections: alternating over/under along each active thread,
// with irregular skipped crossings and given anchor clues.
function weaveRound(n,active,anchors){const rows=range(n).map(r=>active.filter(i=>Math.floor(i/n)===r)),cols=range(n).map(c=>active.filter(i=>i%n===c))
 const edges=[...rows,...cols].flatMap(list=>list.slice(1).map((v,i)=>[list[i],v]))
 const target=Array(n*n).fill(0);let solved=new Map();for(const i of active){if(solved.has(i))continue;let q=[i];solved.set(i,0);for(let k=0;k<q.length;k++){for(const [a,b] of edges){let j=a===q[k]?b:b===q[k]?a:-1;if(j>=0&&!solved.has(j)){solved.set(j,1-solved.get(q[k]));q.push(j)}}}}for(const [i,v] of solved)target[i]=v
 const initial=bits(n*n);for(const i of anchors)initial[i]=target[i]
 return {initial,solution:active.flatMap(i=>target[i]!==initial[i]?['i'+i]:[]),goal:'Alternate over and under along all threads.',heading:'Weave the crossing strands',detail:'At each marked intersection, tap to switch which ribbon goes over. Along each row and column, neighboring active intersections must alternate. Gold clues cannot be changed.',act:(s,a)=>{const i=input(s,a);return active.includes(i)&&!anchors.includes(i)?toggle(s,i):s},win:s=>edges.every(([a,b])=>s[a]!==s[b])&&anchors.every(i=>s[i]===target[i]),view:s=>[text('╫ vertical over · ╪ horizontal over'),grid(n,range(n*n).map(i=>cell(active.includes(i)&&!anchors.includes(i)?'i'+i:null,active.includes(i)?(s[i]?'╫':'╪'):'·',anchors.includes(i)?'goal':active.includes(i)?'filled':'empty')))]}
}
add('weft-workshop',levels('Weft Workshop','Alternate the ribbon crossings.','Solve over-under patterns on woven thread networks with fixed clues.','🧶','#e1a3c2','#6e4b72',[weaveRound(3,range(9),[0]),weaveRound(4,range(16),[0,15]),weaveRound(5,range(25).filter(i=>i%5!==2&&Math.floor(i/5)!==2),[0,24])]))
// Adjacent gears reverse direction; roots locked, all others choose opposite
// direction for every meshing orthogonal edge.
function gearRound(n,active,root){const edges=[];for(let i of active)for(let j of [i+1,i+n])if(active.includes(j)&&(j===i+n||Math.floor(i/n)===Math.floor(j/n)))edges.push([i,j])
 const target=range(n*n).map(i=>mod(Math.floor(i/n)+i%n-Math.floor(root/n)-root%n,2));let initial=bits(n*n)
 return {initial,solution:active.flatMap(i=>target[i]?['i'+i]:[]),goal:'Set all meshed gears turning correctly.',heading:'Arrange opposite gear rotations',detail:'Touching gears must turn in opposite directions. The golden driving gear is locked clockwise. Tap each other gear to reverse its direction.',act:(s,a)=>{let i=input(s,a);return active.includes(i)&&i!==root?toggle(s,i):s},win:s=>edges.every(([a,b])=>s[a]!==s[b])&&s[root]===0,view:s=>[text('↻ clockwise · ↺ anticlockwise'),grid(n,range(n*n).map(i=>cell(active.includes(i)&&i!==root?'i'+i:null,active.includes(i)?(s[i]?'↺':'↻'):'·',i===root?'goal':active.includes(i)?'filled':'empty')))]}
}
add('cogline-studio',levels('Cogline Studio','Set the alternating directions of a meshed gear train.','Propagate rotation direction through three orthogonally coupled gear networks.','⚙️','#dbb179','#52757c',[gearRound(3,[0,1,4,5,7,8],0),gearRound(4,[0,1,2,5,6,7,9,10,11,13,14],2),gearRound(5,[1,2,3,6,7,8,11,12,13,16,17,18,21,22],12)]))
// Die orientation: physically roll the die in the four cardinal directions.
function roll(s,a){const [t,b,n,f,l,r]=s;return {N:[f,n,t,b,l,r],S:[n,f,b,t,l,r],W:[r,l,n,f,t,b],E:[l,r,n,f,b,t]}[a]||s}
function dieRound(path){const initial=[1,6,2,5,3,4];const target=path.reduce(roll,initial);const pips=['','⚀','⚁','⚂','⚃','⚄','⚅'];const face=(s,i)=>pips[s[i]]
 return {initial,solution:path,goal:'Make the top, north and east faces match.',heading:'Roll the cube in your hands',detail:'Roll north, south, east or west. Faces move in 3D; match all three visible faces of the target die.',act:roll,win:s=>same(s,target),view:s=>[text('Target top '+face(target,0)+' • north '+face(target,2)+' • east '+face(target,5)),svg(svgWrap('<polygon points="120,5 183,35 120,65 57,35" fill="#cbbd80" stroke="#fff1bb"/><polygon points="57,35 120,65 120,104 57,74" fill="#6c8d89" stroke="#b3d5bf"/><polygon points="120,65 183,35 183,74 120,104" fill="#52747a" stroke="#b3d5bf"/>'+label(120,38,face(s,0),'#253b39')+label(88,73,face(s,2),'#f8f3da')+label(152,73,face(s,5),'#f8f3da'))),text('Top '+face(s,0)+' • North '+face(s,2)+' • East '+face(s,5)),controls([btn('N','↑ North'),btn('W','← West'),btn('E','East →'),btn('S','↓ South')])]}
}
add('die-roll-studio',levels('Die Roll Studio','Roll the cube to reveal the target faces.','Match target die orientations by physically rotating the six faces.','🎲','#e4ca88','#586e74',[dieRound(['N','E']),dieRound(['W','S','E']),dieRound(['N','N','E','S'])]))
// A 1×1×2 block rolls over a board. State anchor coordinate + orientation;
// a standing block reaching the marked goal wins. Holes invalidate moves.
function blockRound(w,h,start,goal,holes,path){const valid=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&!holes.includes(y*w+x);const footprint=s=>{const [x,y,o]=s;return o==='U'?[[x,y]]:o==='H'?[[x,y],[x+1,y]]:[[x,y],[x,y+1]]}
 const act=(s,a)=>{const [x,y,o]=s;let next
 if(o==='U')next={N:[x,y-2,'V'],S:[x,y+1,'V'],W:[x-2,y,'H'],E:[x+1,y,'H']}[a]
 if(o==='H')next={N:[x,y-1,'H'],S:[x,y+1,'H'],W:[x-1,y,'U'],E:[x+2,y,'U']}[a]
 if(o==='V')next={N:[x,y-1,'U'],S:[x,y+2,'U'],W:[x-1,y,'V'],E:[x+1,y,'V']}[a]
 return next&&footprint(next).every(([xx,yy])=>valid(xx,yy))?next:s}
 const win=s=>s[0]===goal[0]&&s[1]===goal[1]&&s[2]==='U'
 // Find a legal route by BFS from the starting state, so each board is certified.
 let q=[[start,[]]],seen=new Set([start.join()]),solution;for(let i=0;i<q.length;i++){const [s,p]=q[i];if(win(s)){solution=p;break}for(const d of ['N','S','W','E']){let a=act(s,d),k=a.join();if(!seen.has(k)){seen.add(k);q.push([a,[...p,d]])}}}
 if(!solution)throw Error('unreachable block board')
 return {initial:start,solution,goal:'Stand upright on the golden square.',heading:'Roll the rectangular lantern',detail:'The lantern occupies one square when upright, or two adjacent squares when lying down. Roll without crossing gaps and stand upright on the golden target.',act,win,view:s=>{const occupied=footprint(s);return [text(s[2]==='U'?'Standing upright':'Lying on its side'),grid(w,range(w*h).map(i=>{let x=i%w,y=Math.floor(i/w),on=occupied.some(([a,b])=>x===a&&y===b),g=x===goal[0]&&y===goal[1];return cell(null,on?s[2]==='U'?'▣':'■':g?'★':holes.includes(i)?' ':'·',on?'filled':g?'goal':holes.includes(i)?'hole':'empty')})),controls([btn('N','↑ North'),btn('W','← West'),btn('E','East →'),btn('S','↓ South')])]}}
}
add('lantern-block-roll',levels('Lantern Block Roll','Roll a two-square block toward its standing target.','Navigate a rolling 1×1×2 lantern around gaps and stand upright on the goal.','🧱','#e5bb75','#4a5967',[blockRound(5,5,[0,0,'U'],[3,3],[4,9,19]),blockRound(6,5,[0,1,'U'],[3,4],[5,11,17,23,28]),blockRound(6,6,[1,1,'U'],[4,4],[0,5,11,18,23,29,30,35])]))
export {games,clone,same}
