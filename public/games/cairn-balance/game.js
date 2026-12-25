import {clamp,circle,line,box,text,background,dist,glow} from '../physics-kit/kit.js?fx=1';
export const slots=[-3,-2,-1,1,2,3],levels=[{name:'Brook',weights:[1,2,3]},{name:'Ridge',weights:[2,4,1,3]},{name:'Summit',weights:[4,1,3,5,2]}];
const center=170,beamY=238,unit=40;
function tray(i,n){return {x:170+(i-(n-1)/2)*55,y:367}}
export function init(i){return {i,l:levels[i],positions:levels[i].weights.map(()=>-1),angle:0,av:0,moves:0,won:false,hold:0,selected:-1,focus:0,slotFocus:2,drag:null}}
export function torque(s){return s.l.weights.reduce((a,w,i)=>a+(s.positions[i]===-1?0:w*slots[s.positions[i]]),0)}
export function place(s,index,slot){if(s.won||index<0||index>=s.positions.length||slot>5||slot< -1||s.positions[index]===slot)return false;const occupant=s.positions.indexOf(slot);if(slot>=0&&occupant>=0)s.positions[occupant]=s.positions[index];s.positions[index]=slot;s.moves++;s.selected=-1;s.hold=0;return true}
export function step(s,dt){const target=clamp(torque(s)*.045,-.33,.33);s.av+=(target-s.angle)*21*dt-s.av*6*dt;s.angle+=s.av*dt;if(s.positions.every(n=>n>=0)&&torque(s)===0&&Math.abs(s.angle)<.025&&Math.abs(s.av)<.035){s.hold+=dt;if(s.hold>1.1)s.won=true}else s.hold=0;}
function slotPos(s,i){return {x:center+slots[i]*unit*Math.cos(s.angle),y:beamY+slots[i]*unit*Math.sin(s.angle)-24}}
function stonePos(s,i){return s.positions[i]<0?tray(i,s.positions.length):slotPos(s,s.positions[i])}
function stoneAt(s,p){let j=-1,best=28;for(let i=0;i<s.positions.length;i++){const q=stonePos(s,i),d=dist(p.x,p.y,q.x,q.y);if(d<best){best=d;j=i}}return j}
function slotAt(s,p){let j=-1,best=41;for(let i=0;i<slots.length;i++){const q=slotPos(s,i),d=dist(p.x,p.y,q.x,q.y);if(d<best){j=i;best=d}}return j}
function pointer(s,type,p){if(type==='down'){const i=stoneAt(s,p);s.drag={i:i>=0?i:s.selected,start:p,p};if(i>=0)s.selected=i}
 else if(type==='move'&&s.drag)s.drag.p=p;
 else if(type==='up'&&s.drag){const i=s.drag.i,slot=slotAt(s,p);if(i>=0&&slot>=0&&(stoneAt(s,s.drag.start)<0||dist(p.x,p.y,s.drag.start.x,s.drag.start.y)>10))place(s,i,slot);else if(i>=0&&p.y>325&&dist(p.x,p.y,s.drag.start.x,s.drag.start.y)>10)place(s,i,-1);s.drag=null}
 else if(type==='cancel')s.drag=null}
function key(s,k,d){if(!d)return;if(k==='Escape'){s.selected=-1;return}if(s.selected<0){if(k==='ArrowLeft')s.focus=(s.focus+s.positions.length-1)%s.positions.length;if(k==='ArrowRight')s.focus=(s.focus+1)%s.positions.length;if(k===' '||k==='Enter')s.selected=s.focus}else{if(k==='ArrowLeft')s.slotFocus=(s.slotFocus+5)%6;if(k==='ArrowRight')s.slotFocus=(s.slotFocus+1)%6;if(k==='ArrowDown')place(s,s.selected,-1);if(k===' '||k==='Enter')place(s,s.selected,s.slotFocus)}}
const palette=['#b4cad0','#d7bd9b','#a0b5a5','#ceabae','#afb0d4'];
function drawStone(c,x,y,w,i,active){const r=14+w*1.3;glow(c,x,y,r*2,active?'#ffe2ab77':'#ffffff12');c.beginPath();c.ellipse(x,y,r,r*.8,-.15,0,Math.PI*2);c.fillStyle=palette[i%palette.length];c.fill();c.lineWidth=2;c.strokeStyle=active?'#ffe2ab':'#4c6873';c.stroke();text(c,''+w,x,y,'#283743','bold 14px system-ui')}
function render(c,s){background(c,'#45606c','#22333d');box(c,16,315,308,107,'#78959a27',9,'#91afb755');text(c,'RIVER STONES · DRAG OR TAP TO PLACE',170,335,'#d2e2df','bold 10px system-ui');box(c,28,78,284,18,'#283e48',7);
 let n=torque(s);box(c,169+clamp(n*3,-125,125)-7,75,14,24,n===0?'#a9e1c0':'#ffd18b',4);line(c,170,72,170,100,'#ecf7eb88',2);text(c,n===0?'BALANCED':n<0?'LEFT HEAVY':'RIGHT HEAVY',170,116,n===0?'#b9e9c7':'#ffd8a0','bold 13px system-ui');
 c.fillStyle='#8399a0';c.beginPath();c.moveTo(170,239);c.lineTo(135,307);c.lineTo(205,307);c.fill();
 c.save();c.translate(center,beamY);c.rotate(s.angle);box(c,-145,-5,290,15,'#ad8870',5,'#dfc3a2');for(let i=0;i<6;i++){circle(c,slots[i]*unit,-4,15,'#455c64','#c6dcdb');if(s.selected>=0&&s.slotFocus===i)circle(c,slots[i]*unit,-4,17,'#0000','#ffe2a4');text(c,''+slots[i],slots[i]*unit,18,'#dfe9e7','bold 10px system-ui')}c.restore();
 for(let i=0;i<s.positions.length;i++){if(s.drag?.i===i&&dist(s.drag.p.x,s.drag.p.y,s.drag.start.x,s.drag.start.y)>10)continue;const p=stonePos(s,i);drawStone(c,p.x,p.y,s.l.weights[i],i,s.selected===i||(s.selected<0&&s.focus===i))}
 if(s.drag&&s.drag.i>=0&&dist(s.drag.p.x,s.drag.p.y,s.drag.start.x,s.drag.start.y)>10){const p=s.drag.p;drawStone(c,p.x,p.y,s.l.weights[s.drag.i],s.drag.i,true)}
 box(c,70,150,200,8,'#17282f',4);box(c,70,150,200*Math.min(1,s.hold/1.1),8,'#b6e6bb',4);text(c,s.positions.filter(n=>n>=0).length+'/'+s.positions.length+' STONES PLACED',170,173,'#dce6e3','bold 11px system-ui');
}
export default {id:'cairn-balance',levels,init,step,pointer,key,render,edge:'#243641',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' moves',hint:s=>s.selected>=0?'Choose a beam slot · arrows + Enter':'Drag a stone, or choose with arrows + Enter',result:s=>'Balanced in '+s.moves+' moves!'};
