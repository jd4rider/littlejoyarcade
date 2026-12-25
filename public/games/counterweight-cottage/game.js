import {clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
export const levels=[{name:'Garden Door',weights:[1,2,3,5],goal:6},{name:'Workshop Lift',weights:[2,4,6,7,3],goal:11},{name:'Tower Hatch',weights:[3,5,7,9,6,2],goal:16}];
const base=285;
export function init(i){return {i,l:levels[i],selected:levels[i].weights.map(()=>false),height:base,vy:0,moves:0,focus:0,won:false,hold:0}}
export function mass(s){return s.selected.reduce((a,b,i)=>a+(b?s.l.weights[i]:0),0)}
export function toggle(s,i){if(i<0||i>=s.selected.length||s.won)return false;s.selected[i]=!s.selected[i];s.moves++;s.hold=0;return true}
export function step(s,dt){if(s.won)return;const load=mass(s),scale=130/s.l.goal,target=clamp(base-load*scale,40,base);s.vy+=(target-s.height)*9*dt-s.vy*4*dt;s.height+=s.vy*dt;s.height=clamp(s.height,37,base+6);if(load===s.l.goal&&Math.abs(s.height-(base-130))<3&&Math.abs(s.vy)<3){s.hold+=dt;if(s.hold>.85)s.won=true}else s.hold=0}
function stonePos(s,i){let n=s.selected.length;return {x:170+(i-(n-1)/2)*48,y:393}}
function pointer(s,t,p){if(t!=='up')return;for(let i=0;i<s.selected.length;i++){let a=stonePos(s,i);if(Math.abs(p.x-a.x)<24&&Math.abs(p.y-a.y)<34){toggle(s,i);s.focus=i;break}}}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')s.focus=(s.focus+s.selected.length-1)%s.selected.length;if(k==='ArrowRight')s.focus=(s.focus+1)%s.selected.length;if(k==='Enter'||k===' ')toggle(s,s.focus)}
function render(c,s){background(c,'#875e4a','#432f34');box(c,21,55,298,295,'#b98d6633',12,'#d4ab7777');for(let x=36;x<320;x+=32){line(c,x,60,x,349,'#e1c2a419',1)}
 box(c,180,95,112,254,'#3f3a3d',6,'#f0be7e');box(c,191,110,90,238,'#263b37',3);for(let i=0;i<5;i++){let y=112+i*48;line(c,198,y,275,y,'#88a9a228',1)}
 const y=s.height;box(c,193,y,86,350-y,'#c09769',4,'#f8d3a1');for(let x=205;x<275;x+=16)line(c,x,y+8,x,340,'#8e624b',2);line(c,190,base-130,285,base-130,'#f5e38b',2);text(c,'TARGET',235,base-145,'#fff2b5','bold 10px system-ui');
 const basketY=80+(base-y);line(c,90,70,90,basketY,'#f2deb2',3);line(c,90,70,232,70,'#f2deb2',3);line(c,232,70,232,y,'#f2deb2',3);circle(c,90,70,16,'#bc8f62','#ffd9a7');circle(c,232,70,16,'#bc8f62','#ffd9a7');circle(c,90,70,5,'#6d4c3e');circle(c,232,70,5,'#6d4c3e');
 box(c,48,basketY,84,43,'#896452',5,'#e9b982');for(let i=0;i<5;i++)line(c,55+i*16,basketY+5,55+i*16,basketY+36,'#b58c6d',2);text(c,''+mass(s)+' kg',90,basketY+22,'#ffe0ac','bold 13px system-ui');
 text(c,'GOAL '+s.l.goal+' kg',170,27,'#ffe0ac','bold 14px system-ui');box(c,17,365,306,62,'#28262b99',9,'#f5bd7544');
 s.l.weights.forEach((w,i)=>{let {x,y}=stonePos(s,i);box(c,x-19,y-19,38,38,s.selected[i]?'#809d72':'#c8a479',6,s.focus===i?'#fff0ac':'#9a724f');text(c,w+' kg',x,y,s.selected[i]?'#1e352d':'#453025','bold 12px system-ui');if(s.selected[i])text(c,'✓',x+12,y-13,'#fff2bd','bold 11px system-ui')});
 if(s.hold>0){glow(c,235,155,60,'#b9e8aa77');text(c,'HOLDING STEADY',170,48,'#cfe9c1','bold 10px system-ui')}
}
export default {id:'counterweight-cottage',levels,init,step,pointer,key,render,edge:'#413135',lowerScore:true,score:s=>s.moves,metric:s=>mass(s)+' kg',hint:s=>mass(s)===s.l.goal?'Hold while the door settles…':'Tap weights · arrows + Enter',result:s=>'Gate aligned in '+s.moves+' moves!'};
