// Motion follows the existing legal puzzle move. Ghosts are transient,
// noninteractive and never modify the engine, level, save or puzzle geometry.
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const point=el=>{let r=el.getBoundingClientRect();return{left:r.left,top:r.top,width:r.width,height:r.height,x:r.left+r.width/2,y:r.top+r.height/2}};
const cell=(board,i)=>board.querySelector('[data-cell="'+i+'"]');
const piece=el=>el?.querySelector(':scope > .object')||el?.querySelector(':scope > svg')||el;
export function capturePieces(board,mode){
 if(reduced())return null;
 let out=new Map();
 for(let e of board.querySelectorAll('[data-cell]')){
  let i=+e.dataset.cell,p=mode===3?[...e.querySelectorAll('.cup.illustrated')].at(-1):piece(e);
  if(p)out.set(i,{rect:point(p),node:p.cloneNode(true)});
 }
 return out;
}
function run(el,frames,duration=280){if(!el||typeof el.animate!=='function')return;return el.animate(frames,{duration,easing:'cubic-bezier(.18,.7,.28,1)',fill:'none'})}
function pulse(el,mode){
 let type=mode===2?['brightness(1.9)','brightness(1)']:['brightness(1.45)','brightness(1)'];
 run(el,[{transform:'scale(.88)',filter:type[0]},{transform:'scale(1.045)',offset:.55},{transform:'scale(1)',filter:type[1]}],270);
}
function fly(arena,from,to,{arc=0,rotate=0,duration=330}={}){
 if(!from||!to)return;
 let target=point(to);
 ghost(arena,from,target,{arc,rotate,duration,scale:1,land:true});
 run(to,[{opacity:0},{opacity:0,offset:.83},{opacity:1}],duration)
}
function ghost(arena,origin,dest,{arc=0,rotate=0,route=null,scale=.18,duration=350,land=false}={}){
 if(!origin||!dest||!origin.node)return;
 let a=arena.getBoundingClientRect(),r=origin.rect,node=origin.node;node.removeAttribute('data-cell');node.removeAttribute('aria-label');node.removeAttribute('id');node.setAttribute('aria-hidden','true');if(node.tagName==='BUTTON')node.disabled=true;let wrap=document.createElement('div');wrap.className='piece-ghost';Object.assign(wrap.style,{left:r.left-a.left+'px',top:r.top-a.top+'px',width:r.width+'px',height:r.height+'px'});wrap.append(node);arena.append(wrap);
 let dx=dest.x-r.x,dy=dest.y-r.y;
 let frames=route?[{transform:'translate(0,0)',opacity:1},...route.slice(1).map((pt,i)=>({offset:(i+1)/route.length*.83,transform:`translate(${pt.x-r.x}px,${pt.y-r.y}px)`,opacity:1})),{transform:`translate(${dx}px,${dy}px) scale(${scale})`,opacity:0}]:[{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:`translate(${dx*.6}px,${dy*.6-arc}px) rotate(${rotate*.7}deg) scale(.95)`,opacity:.95,offset:.6},{transform:`translate(${dx}px,${dy}px) rotate(${rotate}deg) scale(${scale})`,opacity:land?1:0}];
 let anim=run(wrap,frames,duration);if(anim){anim.onfinish=()=>wrap.remove();anim.oncancel=()=>wrap.remove()}setTimeout(()=>wrap.remove(),duration+80);while(arena.querySelectorAll('.piece-ghost').length>20)arena.querySelector('.piece-ghost').remove()
}
function pairRoute(l,b,a,z,board){let q=[[a,-1,0,[a]]],seen=new Set();while(q.length){let [i,d,t,p]=q.shift();if(i===z)return p.map(x=>point(cell(board,x)));let x=i%l.w,y=Math.floor(i/l.w);for(let [dir,dx,dy]of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){let X=x+dx,Y=y+dy,j=Y*l.w+X;if(X<0||X>=l.w||Y<0||Y>=l.h||j!==z&&b[j])continue;let nt=t+(d!==-1&&d!==dir?1:0),key=j+':'+dir+':'+nt;if(nt>2||seen.has(key))continue;seen.add(key);q.push([j,dir,nt,[...p,j]])}}return null}
export function animatePuzzleMove({mode,l,before,after,a,positions,board,arena}){
 if(!positions||reduced())return;
 let old=before.board,next=after.board,p=i=>piece(cell(board,i)),at=i=>positions.get(i),dest=i=>point(cell(board,i)),changed=old.flatMap((v,i)=>JSON.stringify(v)!==JSON.stringify(next[i])?[i]:[]);
 switch(mode){
 case 0:case 1:{
  let A=at(a.a),B=at(a.b);if(!A||!B)break;
  if(mode===1){let route=pairRoute(l,old,a.a,a.b,board);ghost(arena,A,B.rect,{route,duration:570,scale:.35});ghost(arena,B,B.rect,{duration:540,scale:.2})}
  else{let mid={x:(A.rect.x+B.rect.x)/2,y:(A.rect.y+B.rect.y)/2};ghost(arena,A,mid,{rotate:8,arc:5});ghost(arena,B,mid,{rotate:-8,arc:5})}break}
 case 2:for(let i of changed)run(p(i),[{opacity:old[i]?.6:.25,filter:old[i]?'brightness(1.8)':'brightness(.5)'},{opacity:1,filter:'brightness(1)'}],360);break;
 case 3:fly(arena,at(a.a),[...cell(board,a.b).querySelectorAll('.cup.illustrated')].at(-1),{arc:18,duration:380});break;
 case 4:fly(arena,at(a.a),p(old.indexOf(0)),{duration:260});break;
 case 5:run(cell(board,a.a)?.querySelector('.needle'),[{transform:`rotate(${old[a.a]*90}deg)`,transformOrigin:'50% 47%'},{transform:`rotate(${(old[a.a]+1)*90}deg)`,transformOrigin:'50% 47%'}],260);break;
 case 6:pulse(p(a.a),mode);break;
 case 7:{
  for(let i of changed){let g=cell(board,i)?.querySelector('.water-gauge');run(g,[{transform:`translateY(${(next[i]-old[i])*6}px)`,opacity:.6},{transform:'translateY(0)',opacity:1}],300)}
  let origin=at(a.a),d=dest(a.b);if(origin){let drop=document.createElement('span');drop.className='water-drop-ghost';ghost(arena,{rect:{...origin.rect,left:origin.rect.x-6,top:origin.rect.y-8,width:12,height:16},node:drop},d,{arc:19,duration:390,scale:.4})}break}
 case 8:fly(arena,at(a.a),p(a.b),{arc:22,duration:390});ghost(arena,at((a.a+a.b)/2),dest((a.a+a.b)/2),{arc:7,duration:300});break;
 case 9:{let from=old.indexOf(1),to=next.indexOf(1);fly(arena,at(from),p(to),{duration:220});if(old[to]===2){let crate=next.findIndex((v,i)=>v===2&&old[i]!==2);if(crate>=0)fly(arena,at(to),p(crate),{duration:270})}break}
 case 10:ghost(arena,at(a.a),dest(a.b),{arc:5,duration:300,scale:.1});pulse(p(a.b),mode);break;
 case 11:run(cell(board,a.a)?.querySelector('.ribbon')||cell(board,a.a),[{filter:'brightness(1.55)'},{filter:'brightness(1)'}],220);break;
 case 12:run(p(a.a),[{transform:'scale(.1) rotate(-18deg)',opacity:.3},{transform:'scale(1) rotate(0deg)',opacity:1}],300);break;
 case 13:run(p(a.a),[{transform:'scaleY(.12)',transformOrigin:'bottom'},{transform:'scaleY(1)',transformOrigin:'bottom'}],350);break;
 case 14:{
  for(let i of changed)if(old[i]&&!next[i])ghost(arena,at(i),dest(i===a.a?a.b:i===a.b?a.a:i),{rotate:(i%2?1:-1)*24,arc:9,duration:340,scale:.35});else if(next[i])pulse(p(i),mode);break}
 case 15:run(p(a.a),[{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],240);break;
 case 16:run(p(a.a),[{transform:'translateY(-13px) scale(.75)',opacity:.5},{transform:'translateY(0) scale(1)',opacity:1}],280);break;
 case 17:fly(arena,at(a.a),p(a.b),{arc:10});fly(arena,at(a.b),p(a.a),{arc:10});break;
 case 18:fly(arena,at(old.indexOf(1)),p(a.a),{arc:22,duration:360});break;
 case 19:{let n=a.axis==='row'?l.w:l.h;for(let k=0;k<n;k++){let from=a.axis==='row'?a.idx*l.w+k:k*l.w+a.idx,j=(k+a.amount)%n,to=a.axis==='row'?a.idx*l.w+j:j*l.w+a.idx;if(j<k)pulse(p(to),mode);else fly(arena,at(from),p(to),{duration:290})}break}
 default:for(let i of changed)pulse(p(i),mode);
 }
 if(after.won)run(board,[{filter:'brightness(1)'},{filter:'brightness(1.22)',offset:.45},{filter:'brightness(1)'}],550);
}
