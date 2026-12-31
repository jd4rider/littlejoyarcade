// Original procedural faux-3D artwork. Actual Matter polygons determine
// outlines, collisions, and cut faces; decorative shine never changes physics.
import {paintSphere} from './lighting.mjs?v=1.4';
import {WIDTH,HEIGHT,PRESS,fruitStyles,gateWalls} from './engine.mjs?v=1.3';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COLORS=[['#fff6ac','#ffbd39','#ee7b13','#9c3c09'],['#edff95','#7cdb51','#238747','#06532b'],['#ffe2b4','#d5a363','#9e6734','#5a311a'],['#ffffc6','#ffef62','#eabc17','#b06e09'],['#f5d1ff','#b767d5','#813a91','#421f58'],['#fff1ba','#ff6952','#e72b2c','#88081a']];
function bitmap(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function path(c,p){c.beginPath();p.forEach((q,i)=>{if(i)c.lineTo(q.x,q.y);else c.moveTo(q.x,q.y);});c.closePath();}
function round(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function circle(c,x,y,r){c.beginPath();c.arc(x,y,r,0,TAU);}
function ellipse(c,x,y,a,b,t=0){c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);}
function line(c,x1,y1,x2,y2,color,w=1){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();}
function linear(c,x1,y1,x2,y2,stops){const g=c.createLinearGradient(x1,y1,x2,y2);for(const [a,b] of stops)g.addColorStop(a,b);return g;}
function radial(c,x1,y1,r1,x2,y2,r2,stops){const g=c.createRadialGradient(x1,y1,r1,x2,y2,r2);for(const [a,b] of stops)g.addColorStop(a,b);return g;}
function leaf(g,x,y,r){g.save();g.translate(x,y);g.rotate(-.52);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(r*.56,-r*.63,r,0);g.quadraticCurveTo(r*.55,r*.34,0,0);g.fillStyle=linear(g,0,-r*.5,0,r*.4,[[0,'#b7ef70'],[.46,'#68b83a'],[1,'#206a32']]);g.fill();line(g,2,0,r*.84,0,'#e4ff9f99',1.7);g.restore();}
function fruitSprite(type){
 const c=bitmap(256,256),g=c.getContext('2d'),r=122,m=128;
 paintSphere(g,type,256,r);
 // Small real fruit details above the projected surface; the entire sprite
 // remains clipped by the actual polygon when drawn into its rigid body.
 g.save();circle(g,m,m,r);g.clip();
 if(type===5||type===0||type===3||type===4){
  ellipse(g,128,26,26,10);g.fillStyle=radial(g,128,25,0,128,25,27,[[0,'#342716b0'],[.52,'#8a391f52'],[1,'#34271600']]);g.fill();
  g.save();g.translate(128,26);g.rotate(-.13);round(g,-4,-12,9,29,4);g.fillStyle=linear(g,-5,0,6,0,[[0,'#33271e'],[.38,'#bb9557'],[.6,'#79552d'],[1,'#443220']]);g.fill();g.restore();leaf(g,133,24,36);
 }
 // Secondary elongated reflected softbox, much subtler than the 3D specular
 // light so fruit materials keep their true roughness.
 if(type===1||type===5||type===4){g.save();g.translate(65,65);g.rotate(-.55);g.scale(1,.48);g.fillStyle=radial(g,0,0,1,0,0,30,[[0,'#ffffff32'],[1,'#ffffff00']]);circle(g,0,0,30);g.fill();g.restore()}
 g.restore();circle(g,m,m,r-1);g.strokeStyle='#ffffff20';g.lineWidth=1.6;g.stroke();return c;
}
function rollerSprite(){const c=bitmap(128,128),g=c.getContext('2d');g.translate(64,64);const p=[];for(let i=0;i<40;i++){const a=i*TAU/40,r=i%2?51:62;p.push({x:Math.cos(a)*r,y:Math.sin(a)*r});}path(g,p);g.fillStyle=radial(g,-27,-31,3,0,0,65,[[0,'#fff7bf'],[.34,'#ffd966'],[.64,'#de9c27'],[1,'#945211']]);g.fill();g.strokeStyle='#754a25';g.lineWidth=3;g.stroke();circle(g,0,0,49);g.fillStyle=radial(g,-20,-25,1,4,7,58,[[0,'#b9efff'],[.33,'#4999f2'],[.63,'#1c58ce'],[1,'#0c286c']]);g.fill();g.strokeStyle='#17337f';g.lineWidth=3;g.stroke();
  for(let i=0;i<8;i++){const a=i*TAU/8;line(g,Math.cos(a)*19,Math.sin(a)*19,Math.cos(a)*42,Math.sin(a)*42,'#122f85',8);line(g,Math.cos(a)*22-1,Math.sin(a)*22-2,Math.cos(a)*40-1,Math.sin(a)*40-2,'#83c7ff',2.6);}
  circle(g,0,0,17);g.fillStyle=radial(g,-6,-8,1,0,0,20,[[0,'#fffde0'],[.34,'#ffd46d'],[.8,'#c17e1d'],[1,'#785014']]);g.fill();g.strokeStyle='#795123';g.lineWidth=2;g.stroke();circle(g,-4,-6,3.5);g.fillStyle='#ffffffc5';g.fill();return c;}
function bolt(g,x,y,r=4){circle(g,x,y,r);g.fillStyle=radial(g,x-r*.4,y-r*.4,1,x,y,r+1,[[0,'#fff8cf'],[.42,'#ffd36c'],[.8,'#c08b2f'],[1,'#6e481c']]);g.fill();g.strokeStyle='#775321';g.lineWidth=.9;g.stroke();line(g,x-r*.44,y-r*.25,x+r*.44,y+r*.25,'#70532d',1.2);}
function plate(g,p){const minY=Math.min(...p.map(q=>q.y)),maxY=Math.max(...p.map(q=>q.y)),minX=Math.min(...p.map(q=>q.x)),maxX=Math.max(...p.map(q=>q.x));g.save();path(g,p);g.shadowColor='#12317475';g.shadowBlur=5;g.shadowOffsetY=4;g.fillStyle='#14368d';g.fill();g.shadowBlur=0;g.shadowOffsetY=0;g.clip();g.fillStyle=linear(g,minX,minY,maxX,maxY,[[0,'#66bfff'],[.19,'#358bed'],[.53,'#266be0'],[.79,'#204cb9'],[1,'#17377e']]);g.fillRect(minX,minY,maxX-minX,maxY-minY);g.fillStyle=linear(g,0,minY,0,maxY,[[0,'#ffffff32'],[.34,'#ffffff00'],[.76,'#0b255711'],[1,'#071a6277']]);g.fillRect(minX,minY,maxX-minX,maxY-minY);const a=p[0],b=a.x<160?p[1]:p[3];line(g,a.x,a.y+4,b.x,b.y+4,'#0f2d91',11);line(g,a.x,a.y+1,b.x,b.y+1,'#94ddff',6);line(g,a.x,a.y,b.x,b.y,'#ffdb73',2.6);line(g,p[1].x,p[1].y,p[2].x,p[2].y,'#12378d',5);
  g.globalAlpha=.21;for(let x=minX-34;x<maxX+34;x+=24)line(g,x,minY-2,x-42,maxY+2,'#b7eeff',.9);g.globalAlpha=1;bolt(g,a.x<160?a.x+11:a.x-11,minY+15,4);bolt(g,a.x<160?maxX-12:minX+12,maxY-8,3.5);g.restore();path(g,p);g.strokeStyle='#2557a5';g.lineWidth=1.1;g.stroke();}
function backdrop(level){const c=bitmap(WIDTH*2,HEIGHT*2),g=c.getContext('2d');g.scale(2,2);g.fillStyle=radial(g,142,88,5,160,215,363,[[0,'#f1fcff'],[.46,'#cceaff'],[.84,'#95caf4'],[1,'#6c9cd9']]);g.fillRect(0,0,WIDTH,HEIGHT);g.fillStyle=linear(g,0,0,WIDTH,0,[[0,'#1c4b9b66'],[.08,'#1c4b9b14'],[.32,'#f6fcff00'],[.72,'#f6fcff00'],[.93,'#214a9966'],[1,'#1c4b9b77']]);g.fillRect(6,0,308,HEIGHT);for(let y=31;y<410;y+=47){line(g,14,y,306,y,'#eafaff25',.8);line(g,14,y+1,306,y+1,'#4680b314',.7)}
  for(const x of [0,314]){g.fillStyle=linear(g,x,0,x+6,0,[[0,'#194096'],[.4,'#2a75e6'],[.82,'#9edfff'],[1,'#1d52b0']]);g.fillRect(x,0,6,HEIGHT);}g.fillStyle='#ffffff3b';g.fillRect(7,0,3,HEIGHT);g.fillRect(310,0,3,HEIGHT);
  g.fillStyle='#2356a0a0';g.textAlign='center';g.font='900 9px system-ui';g.fillText(level.crowd?'BIG SQUEEZE · FRUIT PRESS':level.pile?'ORCHARD · FRUIT PILES':'ORCHARD · FRUIT PRESS',160,13);
  for(let i=0;i<level.gates.length;i++){const v=level.gates[i];for(const p of gateWalls(v))plate(g,p);const y=v.y+v.depth+16,l=v.x-v.width/2+5,r=v.x+v.width/2-5;line(g,l,y,r,y,'#3975b680',1);line(g,l,y,l+5,y-3,'#3975b680',1);line(g,r,y,r-5,y-3,'#3975b680',1);g.font='800 8px system-ui';g.fillStyle='#255b9f';g.fillText(level.gates.length===2?(i===0?'WIDE GATE':'NARROW GATE'):'SQUEEZE GATE',v.x,y+10);}
  const feed={x:PRESS.x,y:PRESS.feedY,width:PRESS.feedWidth,depth:PRESS.feedDepth};for(const p of gateWalls(feed))plate(g,p);
  // Cobalt-and-gold full-width housing; the rollers match their collision bodies.
  for(const x of [6,216]){round(g,x,443,98,49,5);g.fillStyle=linear(g,x,443,x,492,[[0,'#77cdff'],[.2,'#2979e8'],[.75,'#174bb7'],[1,'#123480']]);g.fill();g.lineWidth=1.8;g.strokeStyle='#1b45a0';g.stroke();line(g,x+5,446,x+93,446,'#ffcf66',2.4);bolt(g,x+9,453,3.2);bolt(g,x+89,482,3.2);}
  round(g,98,439,124,53,10);g.fillStyle=linear(g,98,439,98,492,[[0,'#214eaa'],[.45,'#081d59'],[1,'#153b9f']]);g.fill();g.strokeStyle='#ffca5a';g.lineWidth=2.4;g.stroke();round(g,17,456,75,19,5);g.fillStyle='#1b4aa2';g.fill();g.strokeStyle='#75bfff';g.lineWidth=1;g.stroke();g.fillStyle='#fff3ba';g.font='900 10px system-ui';g.fillText('JUICER',54,469);g.fillStyle='#b7e7ff';g.font='800 7px system-ui';g.fillText('POWERED PRESS',55,481);return c;}
function pureeColor(game){if(!game.collected)return '#f7dd9b';const rgb=[0,0,0];for(let i=0;i<game.puree.length;i++)for(let j=0;j<3;j++)rgb[j]+=parseInt(fruitStyles[i].flesh.slice(j*2+1,j*2+3),16)*(game.puree[i]/game.collected);return 'rgb('+rgb.map(Math.round).join(',')+')';}
export function createArt(ctx){const sprites=fruitStyles.map((_,i)=>fruitSprite(i)),roller=rollerSprite();let last=null,base=null;
  function background(game){if(last!==game.level){base=backdrop(game.level);last=game.level;}ctx.drawImage(base,0,0,WIDTH,HEIGHT);for(const [x,a] of [[PRESS.left,-game.rotorAngle],[PRESS.right,game.rotorAngle]]){ctx.save();ctx.translate(x,PRESS.y);ctx.rotate(a);ctx.drawImage(roller,-PRESS.radius,-PRESS.radius,PRESS.radius*2,PRESS.radius*2);ctx.restore();}
    circle(ctx,257,461,4);ctx.fillStyle=game.processing.length?'#aaff6a':'#ffe081';ctx.fill();ctx.strokeStyle='#174aa8';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#e8f5ff';ctx.font='900 8px system-ui';ctx.textAlign='center';ctx.fillText(game.processing.length?'BLENDING':'READY',275,476);if(game.processing.length){const p=game.processing[0];round(ctx,155,477,10,16,4);ctx.fillStyle=fruitStyles[p.type].flesh;ctx.fill();}
    // A glass collector with visible volume rising in the reservoir. The
    // level is tied directly to conserved collected mass, never to decoration.
    const y=490,fill=Math.max(0,Math.min(1,game.collected/game.total)),innerH=HEIGHT-y-7;
    round(ctx,6,y,308,HEIGHT-y-1,6);ctx.fillStyle=linear(ctx,6,y,314,y,[[0,'#184293'],[.08,'#83c7f8'],[.49,'#b7eaff'],[.94,'#5397ce'],[1,'#183d88']]);ctx.fill();ctx.lineWidth=1.6;ctx.strokeStyle='#2854a2';ctx.stroke();
    ctx.save();round(ctx,10,y+3,300,innerH,4);ctx.clip();ctx.fillStyle=linear(ctx,10,y+3,10,HEIGHT,[[0,'#e5f6ff'],[1,'#bad8ed']]);ctx.fillRect(10,y+3,300,innerH);
    if(fill>0){const h=Math.max(1,innerH*fill),surface=y+3+innerH-h,slosh=game.processing.length?Math.sin(game.rotorAngle*2)*Math.min(1.5,h*.15):0,col=pureeColor(game);
     ctx.beginPath();ctx.moveTo(10,HEIGHT);ctx.lineTo(10,surface);ctx.quadraticCurveTo(160,surface+slosh,310,surface);ctx.lineTo(310,HEIGHT);ctx.closePath();ctx.fillStyle=col;ctx.fill();ctx.fillStyle='#ffffff3d';ctx.fillRect(10,surface,300,Math.min(2,h));ctx.fillStyle=linear(ctx,10,surface,10,HEIGHT,[[0,'#ffffff19'],[.5,'#ffffff00'],[1,'#40241733']]);ctx.fillRect(10,surface,300,HEIGHT-surface);
    }
    ctx.fillStyle=linear(ctx,10,0,310,0,[[0,'#ffffff8e'],[.05,'#ffffff00'],[.89,'#ffffff00'],[1,'#ffffff6c']]);ctx.fillRect(10,y+3,300,innerH);ctx.restore();
    ctx.fillStyle='#172f67';ctx.font='900 9px system-ui';ctx.textAlign='center';ctx.fillText('FRESH PUREE  '+game.percent+'%',160,HEIGHT-5);
    if(game.processing.length){const q=game.processing[0],color=fruitStyles[q.type].flesh;ctx.save();ctx.globalAlpha=.86;ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(160,482);ctx.quadraticCurveTo(160+Math.sin(game.rotorAngle)*2,489,160,496);ctx.stroke();ctx.restore();}
  }
  function fruit(piece){const b=piece.body,p=b.vertices,pos=b.position,style=fruitStyles[piece.type],box=b.bounds,w=box.max.x-box.min.x,h=box.max.y-box.min.y;ctx.save();path(ctx,p);ctx.fillStyle=style.rind;ctx.shadowBlur=Math.min(5,Math.max(2,w*.06));ctx.shadowOffsetY=Math.max(1,Math.min(3,h*.04));ctx.shadowColor='#183c6680';ctx.fill();ctx.restore();
    if(piece.cuts===0){ctx.save();path(ctx,p);ctx.clip();ctx.translate(pos.x,pos.y);ctx.rotate(b.angle);const co=Math.cos(b.angle),si=Math.sin(b.angle),local=p.map(q=>{const dx=q.x-pos.x,dy=q.y-pos.y;return {x:dx*co+dy*si,y:-dx*si+dy*co};}),l=Math.min(...local.map(q=>q.x)),t=Math.min(...local.map(q=>q.y)),ww=Math.max(...local.map(q=>q.x))-l,hh=Math.max(...local.map(q=>q.y))-t;ctx.drawImage(sprites[piece.type],l-ww*.026,t-hh*.026,ww*1.052,hh*1.052);ctx.restore();path(ctx,p);ctx.strokeStyle=piece.type===1?'#1e713a75':'#64332342';ctx.lineWidth=Math.max(.65,Math.min(1.3,w*.03));ctx.stroke();return;}
    // Actual polygon inset creates rind, pale pith, and a shaded beveled flesh face.
    const inset=clamp(3/Math.max(8,Math.min(w,h)),.045,.17),inner=k=>p.map(q=>({x:pos.x+(q.x-pos.x)*k,y:pos.y+(q.y-pos.y)*k})),rim=inner(1-inset),flesh=inner(1-inset*1.8);ctx.save();path(ctx,p);ctx.clip();ctx.fillStyle=linear(ctx,box.min.x,box.min.y,box.max.x,box.max.y,[[0,style.pale],[.24,style.rind],[1,COLORS[piece.type][3]]]);ctx.fillRect(box.min.x,box.min.y,w,h);// Directional sidewall facets are all inside the actual polygon, so the
    // apparent slice has depth without enlarging its physical collider.
    for(let k=0;k<p.length;k++){const j=(k+1)%p.length,va=p[k],vb=p[j],dx=vb.x-va.x,dy=vb.y-va.y,len=Math.hypot(dx,dy)||1,light=clamp(.55+(-dy/len*.32+dx/len*.34),.12,.92);path(ctx,[va,vb,rim[j],rim[k]]);ctx.fillStyle=linear(ctx,va.x,va.y,rim[k].x,rim[k].y,[[0,light>.54?style.pale:COLORS[piece.type][3]],[1,style.rind]]);ctx.fill();}
    path(ctx,rim);ctx.fillStyle=piece.type===1?'#e6f7ac':style.pale;ctx.fill();path(ctx,flesh);ctx.fillStyle=radial(ctx,pos.x-w*.18,pos.y-h*.24,1,pos.x,pos.y,Math.max(8,Math.max(w,h)*.67),[[0,style.pale],[.47,style.flesh],[1,style.dark]]);ctx.fill();ctx.save();path(ctx,flesh);ctx.clip();ctx.fillStyle=radial(ctx,box.min.x+w*.30,box.min.y+h*.18,0,box.min.x+w*.32,box.min.y+h*.2,Math.max(w,h)*.48,[[0,'#ffffff34'],[.35,'#ffffff13'],[1,'#ffffff00']]);ctx.fillRect(box.min.x,box.min.y,w,h);ctx.restore();ctx.save();path(ctx,flesh);ctx.clip();ctx.translate(pos.x,pos.y);ctx.rotate(b.angle);const rad=Math.max(3,Math.min(w,h)*.45);
    if([1,2,5].includes(piece.type)){const n=clamp(Math.round(rad*.36),3,16);for(let i=0;i<n;i++){const a=i*2.39996,d=rad*Math.sqrt((i+.5)/n)*.9,rr=clamp(rad*.085,.7,3.1);ctx.save();ctx.translate(Math.cos(a)*d,Math.sin(a)*d);ctx.rotate(a+.55);ctx.beginPath();ctx.moveTo(0,-rr*1.55);ctx.quadraticCurveTo(rr*1.22,-rr*.1,rr*.54,rr);ctx.quadraticCurveTo(-rr*.4,rr*1.25,-rr*.76,rr*.12);ctx.closePath();ctx.fillStyle=piece.type===1?'#451e34':piece.type===5?'#734b34':'#2c471d';ctx.fill();ellipse(ctx,-rr*.2,-rr*.33,rr*.17,rr*.37,.3);ctx.fillStyle='#ffffff70';ctx.fill();ctx.restore();}}
    else for(let i=0;i<9;i++){const a=i*TAU/9;line(ctx,Math.cos(a)*2,Math.sin(a)*2,Math.cos(a)*rad*1.7,Math.sin(a)*rad*1.7,style.pale+'88',.7);}ctx.restore();ctx.restore();path(ctx,p);ctx.strokeStyle=style.rind;ctx.lineWidth=Math.max(.65,Math.min(1.6,w*.032));ctx.lineJoin='round';ctx.stroke();}
  return {background,fruit};
}
