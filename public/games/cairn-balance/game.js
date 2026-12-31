import {clamp,circle,line,box,text,background,dist,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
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
function drawStone(c,x,y,w,i,active){const p=art(c),r=14+w*1.3,col=palette[i%palette.length];p.shadow(x,y+r*.73,r*1.05,r*.45);if(active)p.ell(x,y,r+3,r*.85+4,'#f8d18b40','#ffe2ab',2);c.save();c.translate(x,y);c.rotate(-.13);p.poly([[-r*.95,-r*.2],[-r*.61,-r*.79],[r*.21,-r*.88],[r*.83,-r*.46],[r*.99,r*.24],[r*.50,r*.69],[-r*.43,r*.80],[-r*.93,r*.34]],p.grad(-r,-r,r,r,[[0,'#e8e7d5'],[.35,col],[1,'#435e68']]),'#385560',1.6);p.poly([[-r*.61,-r*.79],[r*.21,-r*.88],[r*.54,-r*.45],[-r*.19,-r*.20]],'#ffffff24');p.line([[-r*.64,r*.36],[-r*.23,r*.55],[r*.48,r*.42]],'#2b465542',1.5);p.text(''+w,0,0,15,'#263d45');c.restore()}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#90b9b3','#335b5d');p.ell(274,54,29,29,'#f5e2b4');p.hills(['#6f9f92','#507c71','#385b60'],[137,193,256]);for(let i=0;i<9;i++)p.pine(12+i*42,290+(i%3)*9,55+(i*13)%75,i%2?'#35675c':'#426f61');p.water(0,262,340,178,v.decor?v.t:0,'#22546a');
 p.poly([[0,327],[340,327],[340,440],[0,440]],'#43533b');p.bevel(16,323,304,96,7,'#b8c1a3','#626e62','#354840');p.badge('RIVER STONES · CHOOSE A WEIGHT',170,338,243);
 const n=torque(s);p.box(26,78,288,18,8,'#1e4255','#d7e6c7');p.box(169+clamp(n*3,-125,125)-7,75,14,24,5,n===0?'#c2efca':'#ffd18b','#fff1c0');p.line([[170,73],[170,100]],'#f1ffef',2);p.badge(n===0?'BALANCED':n<0?'LEFT HEAVY':'RIGHT HEAVY',170,116,131,n===0?'#d0f3c8':'#ffe0a1');
 p.shadow(170,310,47,14);p.poly([[170,239],[132,307],[203,307]],p.grad(132,238,205,308,[[0,'#a1b8ac'],[.52,'#768f88'],[1,'#425e60']]),'#29434a',2);p.poly([[170,239],[203,307],[214,300],[183,235]],'#547075','#426269');
 c.save();c.translate(center,beamY);c.rotate(s.angle);p.bevel(-145,-5,286,15,7,'#f0c38b','#ac7750','#754d38');for(let j=0;j<6;j++){const x=slots[j]*unit;p.ell(x,-4,15,10,'#3b5d62','#d9d8b5',1.6);if(s.selected>=0&&s.slotFocus===j)p.ell(x,-4,17,12,null,'#ffe2a4',2);p.text(''+slots[j],x,18,10,'#eff2d2')}c.restore();
 for(let i=0;i<s.positions.length;i++){if(s.drag?.i===i&&dist(s.drag.p.x,s.drag.p.y,s.drag.start.x,s.drag.start.y)>10)continue;const q=stonePos(s,i);drawStone(c,q.x,q.y,s.l.weights[i],i,s.selected===i||(s.selected<0&&s.focus===i))}
 if(s.drag&&s.drag.i>=0&&dist(s.drag.p.x,s.drag.p.y,s.drag.start.x,s.drag.start.y)>10){const q=s.drag.p;drawStone(c,q.x,q.y,s.l.weights[s.drag.i],s.drag.i,true)}
 p.box(70,151,200,8,4,'#173949','#d4e6c955');if(s.hold>0)p.box(70,151,200*Math.min(1,s.hold/1.1),8,4,'#b6e6bb');p.badge(s.positions.filter(n=>n>=0).length+'/'+s.positions.length+' STONES PLACED',170,174,170);
}
export default {id:'cairn-balance',levels,init,step,pointer,key,render,edge:'#243641',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' moves',hint:s=>s.selected>=0?'Choose a beam slot · arrows + Enter':'Drag a stone, or choose with arrows + Enter',result:s=>'Balanced in '+s.moves+' moves!'};
