import {SIZE,HOME,carried} from './engine.mjs';
const tw=46,th=27,half=tw/2,vh=th/2;
export function iso(x,y){return {x:(x-y)*half,y:(x+y)*vh}}
export function camera(w,h){const s=Math.max(.1,Math.min((w-8)/(SIZE*tw),(h-48)/(SIZE*th+40)));return {s,ox:w/2,oy:Math.max(28,(h-SIZE*th*s)/2+7)}}
export function unproject(px,py,cam){const x=(px-cam.ox)/cam.s,y=(py-cam.oy)/cam.s;return {x:Math.round((x/half+y/vh)/2)||0,y:Math.round((y/vh-x/half)/2)||0}}
// The visible rescue badge sits above the terrain tile. A tap on it should
// select the survivor, not the ground behind their head.
export function pickTarget(px,py,cam,state){
 const ground=unproject(px,py,cam),g=iso(ground.x,ground.y);
 const x=(px-cam.ox)/cam.s,y=(py-cam.oy)/cam.s;
 const exact=Math.hypot(x-g.x,y-g.y)<3.5;
 if(exact&&state.nodes.some(n=>n.amount>0&&n.x===ground.x&&n.y===ground.y))return ground;
 let best=null,dist=Infinity;
 for(const p of state.people.filter(p=>p.status==='lost')){const v=iso(p.x,p.y),d=Math.hypot(x-v.x,y-v.y+30);if(d<9&&d<dist){best=p;dist=d}}
 return best?{x:best.x,y:best.y}:ground;
}
function path(c,pts,fill,stroke=null,width=1){c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function circle(c,x,y,r,fill){ellipse(c,x,y,r,r,fill)}
function line(c,x,y,xx,yy,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.lineWidth=width;c.lineCap='round';c.strokeStyle=color;c.stroke()}
function diamond(c,x,y,color,stroke){path(c,[[x,y-vh],[x+half,y],[x,y+vh],[x-half,y]],color,stroke,.7)}
const themes=[
 ['#799a62','#8ba86c','#6c9063','#426d5a','#376554','#56896b'],['#678c77','#749b7e','#6e9272','#3f6e69','#3a6765','#528782'],
 ['#b6a471','#c2ae78','#a79969','#67825b','#637c51','#6aa083'],['#78926a','#8aa071','#6e8a66','#41644d','#3c604a','#56886a'],
 ['#89ab8c','#95ba95','#82a486','#467e72','#507a6a','#63a69b'],['#b7a36a','#cbb47a','#aa9866','#8d7750','#7b6749','#80abab'],
 ['#90a36f','#a0ae77','#88966c','#527751','#4b7050','#69a38f'],['#a5b7aa','#b6c8bc','#98adac','#638987','#5d807d','#8dc3c5']
];
function pine(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);ellipse(c,2,2,12,5,'#203b385b');c.fillStyle='#725d3c';c.fillRect(-2,-13,4,15);path(c,[[-13,-8],[0,-33],[12,-8],[0,-2]],'#326650');path(c,[[-10,-18],[0,-40],[11,-18],[0,-13]],'#4b8c61');path(c,[[0,-40],[11,-18],[0,-13]],'#367955');c.restore()}
function rock(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);ellipse(c,1,2,13,6,'#273e3950');path(c,[[-13,-1],[-9,-12],[3,-17],[13,-7],[11,3],[-2,6]],'#7c8f8b');path(c,[[-9,-12],[3,-17],[13,-7],[-2,-5]],'#bdc8bb');path(c,[[-2,-5],[13,-7],[11,3],[-2,6]],'#627c77');c.restore()}
function bush(c,x,y,type,amount){ellipse(c,1+x,y+2,11,5,'#2c45365e');const base=type==='food'?'#4a7849':'#386a4c';for(const [dx,dy,r]of [[-7,-4,7],[4,-5,7],[0,-12,8]])circle(c,x+dx,y+dy,r,base);if(amount)for(const[dx,dy]of [[-7,-9],[4,-7],[0,-15]])circle(c,x+dx,y+dy,2.8,type==='food'?'#ec8963':'#b1e0a0')}
function logPile(c,x,y){ellipse(c,x+2,y+3,12,5,'#324b365b');for(const [dx,dy]of [[-4,-1],[3,-5],[-2,-9]]){line(c,x+dx-9,y+dy-4,x+dx+8,y+dy+5,'#825f3c',7);circle(c,x+dx+8,y+dy+5,3.9,'#d3af77');circle(c,x+dx+8,y+dy+5,1.9,'#876f47')} }
function person(c,x,y,color,step=0,size=1,hood=false){c.save();c.translate(x,y);c.scale(size,size);ellipse(c,1,2,7,3.5,'#25443a66');line(c,-2,-7,-3+step,-1,'#354e4b',3);line(c,2,-7,3-step,-1,'#354e4b',3);path(c,[[-5,-15],[5,-15],[7,-6],[-7,-6]],color);circle(c,0,-20,5.5,'#f6d3a1');if(hood){path(c,[[-7,-22],[-3,-28],[4,-28],[7,-22],[3,-23]],'#315c59');path(c,[[-3,-20],[5,-19],[9,-17],[4,-15]],'#e5ca9a')}else{path(c,[[-5,-22],[0,-26],[5,-23],[3,-22]],'#7b5745')}c.restore()}
function building(c,x,y,type,level){const h=level?15+level*5:10,roof=type==='clinic'?'#c7735a':type==='shelter'?'#b88b54':type==='garden'?'#8cba79':'#708f96';ellipse(c,x+3,y+5,18,9,'#263b3250');if(type==='garden'){
 if(!level){diamond(c,x,y,'#986b46');return}diamond(c,x,y,'#866d44');for(let a=0;a<3;a++)for(let b=0;b<3;b++){let p=iso((a-1)*.22,(b-1)*.22);circle(c,x+p.x,y+p.y-2,3.3,'#80b85b');circle(c,x+p.x+1,y+p.y-4,1.8,'#c1d984')}return}
 const w=18,dy=10;
 path(c,[[x-w,y],[x,y+dy],[x,y+dy-h],[x-w,y-h]],level?'#e0c49a':'#c4b090','#324c42',.5);
 path(c,[[x,y+dy],[x+w,y],[x+w,y-h],[x,y+dy-h]],level?'#b49770':'#a59376','#324c42',.5);
 path(c,[[x-w-3,y-h],[x,y-h-dy-9],[x+w+3,y-h],[x,y+dy-h]],roof,'#3b4c3e',.7);
 path(c,[[x,y-h-dy-9],[x+w+3,y-h],[x,y+dy-h]],level?'#765e4f':'#847961');
 path(c,[[x+5,y+dy-2],[x+11,y+dy-6],[x+11,y+dy-h+4],[x+5,y+dy-h+8]],'#3e5246');
 if(type==='clinic'){c.fillStyle='#ffead2';c.fillRect(x-10,y-h-7,8,3);c.fillRect(x-7.5,y-h-10,3,9)}
 if(level){for(let i=0;i<level;i++)circle(c,x-7+i*7,y-h-14,1.8,'#ffe2a0')}
}
export function draw(c,canvas,s,display,route,clock){
 const w=canvas.clientWidth,h=canvas.clientHeight,cam=camera(w,h),colors=themes[s.index%themes.length],dpr=Math.min(2,window.devicePixelRatio||1);if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.save();c.translate(cam.ox,cam.oy);c.scale(cam.s,cam.s);
 const blocked=new Set(s.blocked),builds=[{x:1,y:1,type:'clinic'},{x:3,y:1,type:'shelter'},{x:1,y:3,type:'garden'},{x:3,y:3,type:'workshop'}];
 for(let sum=0;sum<=2*(SIZE-1);sum++)for(let x=0;x<SIZE;x++){const y=sum-x;if(y<0||y>=SIZE)continue;const p=iso(x,y),k=y*SIZE+x,hash=(k*83+s.index*19)%11;const camp=Math.abs(x-2)<=1&&Math.abs(y-2)<=1;
 const color=camp?'#b9ad78':colors[hash%3];diamond(c,p.x,p.y,color,'#344c3d32');
 if(x===SIZE-1)path(c,[[p.x+half,p.y],[p.x,p.y+vh],[p.x,p.y+vh+8],[p.x+half,p.y+8]],'#435e49');
 if(y===SIZE-1)path(c,[[p.x-half,p.y],[p.x,p.y+vh],[p.x,p.y+vh+8],[p.x-half,p.y+8]],'#354a3b');
 if(blocked.has(k)&&hash%3===0){diamond(c,p.x,p.y,colors[5],'#cbe2b035');line(c,p.x-8,p.y,p.x+5,p.y-3,'#c5e1c294',1)}
 else if(!camp&&hash%4===0&&!blocked.has(k)){line(c,p.x-6,p.y+4,p.x-8,p.y-1,'#4c744d',1);line(c,p.x-6,p.y+4,p.x-2,p.y,'#4c744d',1)}
 }
 // Trace the planned route over the ground, before objects are layered.
 if(route.length){const pts=[display,...route].map(p=>iso(p.x,p.y));c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(const p of pts.slice(1))c.lineTo(p.x,p.y);c.strokeStyle='#fff4bdc9';c.setLineDash([4,5]);c.lineWidth=2.3;c.stroke();c.setLineDash([]);const p=pts.at(-1);ellipse(c,p.x,p.y,8,4,'#ffe6a38a')}
 const sprites=[];for(const k of s.blocked){const x=k%SIZE,y=Math.floor(k/SIZE),hash=(k*83+s.index*19)%11;if(hash%3!==0)sprites.push({x,y,render:(p)=>hash%2?pine(c,p.x,p.y,.88):rock(c,p.x,p.y,.95)})}
 for(const n of s.nodes)sprites.push({...n,render:p=>{if(n.amount===0){ellipse(c,p.x,p.y,8,3,'#536c4850');return}if(n.type==='wood'){pine(c,p.x-4,p.y-3,.55);logPile(c,p.x+7,p.y+2)}else if(n.type==='stone')rock(c,p.x,p.y,.87);else bush(c,p.x,p.y,n.type,n.amount);c.font='bold 8px system-ui';c.textAlign='center';c.fillStyle='#142f2bbd';c.beginPath();c.roundRect(p.x-6,p.y+5,12,10,4);c.fill();c.fillStyle='#fff7cd';c.fillText(n.amount,p.x,p.y+13)}});
 for(const b of builds)sprites.push({...b,render:p=>building(c,p.x,p.y,b.type,s.buildings[b.type])});
 sprites.push({...HOME,render:p=>{ellipse(c,p.x,p.y,15,8,'#d0c58d');ellipse(c,p.x,p.y,11,6,'#695c45');circle(c,p.x,p.y-3,4+Math.sin(clock/120)*1.2,'#ffbb64');circle(c,p.x,p.y-4,2.5,'#fff0ab');c.fillStyle='#ffefab';c.font='bold 11px Georgia';c.textAlign='center';c.fillText('✦',p.x,p.y-11)}});
 for(const personData of s.people.filter(p=>p.status==='lost'))sprites.push({...personData,render:p=>{person(c,p.x,p.y,'#d59a69',0,.92);circle(c,p.x,p.y-30-2*Math.sin(clock/230),7,'#f8d18a');c.fillStyle='#484b3a';c.font='bold 11px system-ui';c.textAlign='center';c.fillText('!',p.x,p.y-26-2*Math.sin(clock/230))}});
 for(let i=0;i<carried(s);i++){const offset=.34*(i+1);sprites.push({x:display.x-offset,y:display.y-offset,render:p=>person(c,p.x,p.y,'#d59a69',Math.sin(clock/70)*1.6,.84)})}
 sprites.push({...display,render:p=>{ellipse(c,p.x,p.y,11,6,'#fbe59d8b');person(c,p.x,p.y,'#438a90',route.length?Math.sin(clock/55)*2:0,1.12,true)}});
 sprites.sort((a,b)=>a.x+a.y-b.x-b.y||a.y-b.y);for(const a of sprites)a.render(iso(a.x,a.y));c.restore();return cam;
}
