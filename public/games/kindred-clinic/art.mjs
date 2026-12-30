import {W,H,SPOTS,RECEPTION,TONIC,EXPAND,PACK,expandCost,packCost,bagCapacity,complete} from './engine.mjs';
export function camera(w,h){const sy=Math.max(.1,Math.min((h-23)/H,(w-10)/W)),sx=Math.min((w-10)/W,sy*(h<230?1.6:1.22));return {sx,sy,ox:(w-W*sx)/2,oy:Math.max(19,(h-H*sy)/2+8)}}
function rr(c,x,y,w,h,r,fill,stroke=null){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}}
function ellipse(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()}
function line(c,x,y,x2,y2,color,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
function text(c,txt,x,y,size=11,col='#f9efce',weight=800){c.fillStyle=col;c.font=weight+' '+size+'px system-ui';c.textAlign='center';c.fillText(txt,x,y)}
function gradient(c,x,y,w,h,a,b){const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
const palettes=[['#bdab84','#cdbc96','#655b4e','#a97655','#cc9d65'],['#9eb49a','#bbccb3','#53776b','#8c7059','#bf9c6a'],['#c1a78b','#d0bca1','#70615b','#aa7858','#c59971'],['#b29a9d','#ceb8b3','#6c5b69','#a87c75','#c69d85'],['#a9b9b3','#c7d3c9','#526e6e','#789387','#9bbeb0'],['#a8b7c6','#c3cdd7','#56667b','#7793a1','#aac2c3'],['#bfc297','#d4d2a8','#687d58','#ac9871','#d5b98a'],['#94aa9d','#b0c1b5','#4f7166','#7c9b7d','#b7c7a1']];
function bottle(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);ellipse(c,1,3,5,2,'#293a3260');rr(c,-5,-10,10,13,3,gradient(c,-5,-10,10,13,'#b5ef9d','#42936b'),'#34795f');rr(c,-2.5,-14,5,5,1,'#e5cc98');rr(c,-3,-5,2,5,1,'#fffbb8a0');c.restore()}
function coin(c,x,y,k=1){c.save();c.translate(x,y);c.scale(k,k);ellipse(c,0,2,7,3.5,'#a66d29');ellipse(c,0,0,7,3.5,'#f5c654');ellipse(c,0,-.5,4.5,2,'#ffeb88');c.restore()}
function person(c,x,y,color,walk=0,doctor=false,pack=0){c.save();c.translate(x,y);ellipse(c,2,4,11,5,'#283a3550');line(c,-4,-3,-5+walk,5,'#45584c',4);line(c,4,-3,5-walk,5,'#45584c',4);
 rr(c,-9,-22,18,22,5,color,'#303e3858');rr(c,-13,-21,5,14,2.5,color);rr(c,8,-21,5,14,2.5,color);
 ellipse(c,0,-30,8,8,'#edc699');if(doctor){ellipse(c,0,-35,13,4,'#4f6467');rr(c,-8,-46,16,12,3,'#435f62');rr(c,-9,-27,18,7,3,'#f1d9aa');line(c,0,-25,0,-19,'#cbb389',1);rr(c,-4,-18,8,8,2,'#d5c19a');text(c,'+',0,-11,8,'#647f62');if(pack){for(let i=0;i<pack;i++){const row=Math.floor(i/3),col=i%3;bottle(c,-15+col*9,-10-row*12,.8)}}}else{ellipse(c,0,-34,8,4,'#895f4b');circleEyes(c)}c.restore()}
function circleEyes(c){ellipse(c,-2,-30,1,1,'#6c5246');ellipse(c,2,-30,1,1,'#6c5246')}
function pad(c,p,label,cost,enabled){const col=enabled?'#f4cf70':'#d3b88a';rr(c,p.x-35,p.y-22,70,44,9,'#6a70516e');rr(c,p.x-35,p.y-25,70,44,8,enabled?'#c99b46':'#7e7964',col);c.save();c.setLineDash([3,3]);rr(c,p.x-30,p.y-20,60,34,6,'#0000',col);c.restore();text(c,label,p.x,p.y-3,10,enabled?'#fff3c6':'#f5ebd3');text(c,cost===null?'MAX':cost+' coins',p.x,p.y+11,10,enabled?'#fff2b3':'#e8dbbd')}
function bed(c,b,spot,i,t,unlocked,s){
 const {x,y,sx}=spot;
 if(!unlocked){rr(c,x-27,y-29,54,58,6,'#afaa935b','#887b5d');text(c,'+',x,y+3,23,'#766f587d');text(c,'LOCKED',x,y+20,8,'#655e4d');return}
 ellipse(c,x+3,y+25,29,11,'#5c514951');rr(c,x-28,y-31,56,62,6,'#806247','#594d3d');rr(c,x-25,y-32,50,57,5,gradient(c,x-25,y-32,50,57,'#fff4dd','#d7c5a6'));rr(c,x-21,y-27,42,15,4,'#f9f1e1','#c5b49c');
 const colors=['#af826d','#739c8b','#aa8cbd','#d8a467','#879cb4','#b28d96'];
 if(b.phase!=='empty'){
 const color=colors[s.patients[b.patient].color];ellipse(c,x,y-19,9,9,'#e9bd94');ellipse(c,x,y-22,9,4,'#84614e');rr(c,x-17,y-10,34,33,5,gradient(c,x-17,y-10,34,33,color,'#786f64'));line(c,x-14,y-5,x+15,y-5,'#ffffff55',2);
 if(b.phase==='waiting'){rr(c,sx-14,y-16,28,22,7,'#283d30cc');bottle(c,sx-6,y-1,.6);text(c,'×'+b.left,sx+6,y-2,10,'#e8f8cd')}
 if(b.phase==='recover'){rr(c,sx-15,y-19,30,8,4,'#6b715a');rr(c,sx-15,y-19,Math.max(1,30*(1-b.progress/.65)),8,4,'#aee39b');text(c,'♥',sx,y-22,11,'#e3f6ac')}
 if(b.phase==='reward'){for(let j=0;j<b.coins;j++)coin(c,sx+(j%3-1)*8,y+4-Math.floor(j/3)*6+Math.sin(t/160+j)*1.2,.85);text(c,'+',sx,y-14,13,'#f7db7b')}
 }else{rr(c,x-19,y-8,38,30,4,'#d6c3a6','#c1aa8d');text(c,'BED '+(i+1),x,y+11,7,'#a09076')}
}
export function guide(s){if(complete(s))return {title:'Shift complete!',subtitle:'Choose the next clinic or replay.',target:null};
 const reward=s.beds.findIndex(b=>b.phase==='reward');if(reward>=0)return {title:'Collect the coins',subtitle:'Walk beside the recovered patient.',target:{x:SPOTS[reward].sx,y:SPOTS[reward].y}};
 const waiting=s.beds.findIndex(b=>b.phase==='waiting');if(waiting>=0&&s.bag>0)return {title:'Deliver a remedy',subtitle:'Walk to the highlighted bedside.',target:{x:SPOTS[waiting].sx,y:SPOTS[waiting].y}};
 if(waiting>=0&&s.bag===0)return {title:'Pick up remedies',subtitle:'Stand on the green tonic station.',target:TONIC};
 if(s.next<s.patients.length&&s.beds.some((b,i)=>i<s.open&&b.phase==='empty'))return {title:'Admit more patients',subtitle:'Walk onto Reception.',target:RECEPTION};
 const pending=s.beds.findIndex(b=>b.phase==='recover');if(pending>=0)return {title:'Recovery underway',subtitle:'You can gather another stack in the meantime.',target:TONIC};
 return {title:'Keep caring',subtitle:'Open beds or upgrade your backpack with coins.',target:null}
}
export function draw(c,cv,s,t,moving){
 const w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1),cam=camera(w,h);if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.save();c.translate(cam.ox,cam.oy);c.scale(cam.sx,cam.sy);
 const colors=palettes[s.index%palettes.length];rr(c,12,17,336,458,11,'#334b3d');rr(c,18,27,324,442,6,colors[0]);rr(c,18,18,324,20,6,colors[2]);rr(c,18,20,324,5,2,colors[3]);
 // Original wood floor, stone wainscot, rug and aisle markers.
 for(let y=40;y<468;y+=22)for(let x=19;x<341;x+=27){rr(c,x,y,Math.min(26,341-x),20,1,((x+y+s.index)%5<2?colors[1]:colors[0]));line(c,x+3,y+7,x+13,y+7,'#ffffff15',1)}
 rr(c,146,41,68,291,7,'#8e7860a0');rr(c,151,44,58,285,6,'#aa9775');for(let y=54;y<328;y+=28){line(c,157,y,203,y,'#dec8a373',1)}
 for(const x of [35,315]){rr(c,x-12,18,24,10,3,'#d8e6c4');line(c,x,19,x,27,'#788c75',1)}text(c,'K I N D R E D   C L I N I C',180,30,11,'#f2e5bb');
 for(let i=0;i<SPOTS.length;i++)bed(c,s.beds[i],SPOTS[i],i,t,i<s.open,s);
 // Remedy garden/bench, reception and upgrade pads. Proximity activates each.
 rr(c,TONIC.x-35,TONIC.y-32,70,55,8,'#516e4e','#c1d69d');rr(c,TONIC.x-35,TONIC.y-32,70,10,5,'#78976b');for(let i=0;i<7;i++)bottle(c,TONIC.x-24+(i%4)*15,TONIC.y-11+Math.floor(i/4)*13,.9);text(c,'REMEDIES',TONIC.x,TONIC.y+32,11,'#405b42');
 rr(c,RECEPTION.x-42,RECEPTION.y-22,84,45,8,'#916e50','#e2c285');rr(c,RECEPTION.x-43,RECEPTION.y-22,86,14,6,'#c6a477');text(c,'RECEPTION',RECEPTION.x,RECEPTION.y+6,12,'#fff0c6');text(c,(s.patients.length-s.next)+' waiting',RECEPTION.x,RECEPTION.y+18,10,'#f7dbaf');
 const wait=Math.min(3,s.patients.length-s.next);for(let i=0;i<wait;i++)person(c,129-i*16,RECEPTION.y+13+(i%2)*10,['#a17e69','#79958b','#807c9e'][i],0,false);
 pad(c,EXPAND,'+ BED',expandCost(s),expandCost(s)!==null&&s.coins>=expandCost(s));pad(c,PACK,'+ PACK',packCost(s),packCost(s)!==null&&s.coins>=packCost(s));
 const target=guide(s).target;if(target){c.save();c.beginPath();c.ellipse(target.x,target.y+3,22+Math.sin(t/260)*3,14,0,0,2*Math.PI);c.lineWidth=2.8;c.setLineDash([5,3]);c.strokeStyle='#fff3a2';c.stroke();c.restore()}
 ellipse(c,s.player.x,s.player.y+3,15,8,'#f5e5a384');person(c,s.player.x,s.player.y,'#536f68',moving?Math.sin(t/60)*3:0,true,s.bag);
 c.restore();return cam;
}
