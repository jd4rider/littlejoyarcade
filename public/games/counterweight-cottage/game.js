import {clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'Garden Door',weights:[1,2,3,5],goal:6},{name:'Workshop Lift',weights:[2,4,6,7,3],goal:11},{name:'Tower Hatch',weights:[3,5,7,9,6,2],goal:16}];
const base=285;
export function init(i){return {i,l:levels[i],selected:levels[i].weights.map(()=>false),height:base,vy:0,moves:0,focus:0,won:false,hold:0}}
export function mass(s){return s.selected.reduce((a,b,i)=>a+(b?s.l.weights[i]:0),0)}
export function toggle(s,i){if(i<0||i>=s.selected.length||s.won)return false;s.selected[i]=!s.selected[i];s.moves++;s.hold=0;return true}
export function step(s,dt){if(s.won)return;const load=mass(s),scale=130/s.l.goal,target=clamp(base-load*scale,40,base);s.vy+=(target-s.height)*9*dt-s.vy*4*dt;s.height+=s.vy*dt;s.height=clamp(s.height,37,base+6);if(load===s.l.goal&&Math.abs(s.height-(base-130))<3&&Math.abs(s.vy)<3){s.hold+=dt;if(s.hold>.85)s.won=true}else s.hold=0}
function stonePos(s,i){let n=s.selected.length;return {x:170+(i-(n-1)/2)*48,y:393}}
function pointer(s,t,p){if(t!=='up')return;for(let i=0;i<s.selected.length;i++){let a=stonePos(s,i);if(Math.abs(p.x-a.x)<24&&Math.abs(p.y-a.y)<34){toggle(s,i);s.focus=i;break}}}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')s.focus=(s.focus+s.selected.length-1)%s.selected.length;if(k==='ArrowRight')s.focus=(s.focus+1)%s.selected.length;if(k==='Enter'||k===' ')toggle(s,s.focus)}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#9a7f67','#503a38');for(let y=68;y<352;y+=24)for(let x=(Math.floor(y/24)%2)*-21;x<340;x+=43){p.box(x,y,40,21,3,y%48?'#a88365':'#c1a17d','#6b514b');p.line([[x+2,y+2],[x+38,y+2]],'#f0d0a042')}
 p.poly([[0,60],[170,3],[340,60]],'#684840','#d1a77b',2);p.line([[0,60],[170,4],[340,60]],'#d4a576',5);p.bevel(12,350,315,16,5,'#c6ab78','#8c664d','#5d493e');
 // Opening is revealed below the rising wooden gate panel (the actual
 // pulley displacement is unchanged; the picture now moves consistently).
 p.box(178,94,116,255,9,'#4b403b','#f0be7e',2);p.box(190,105,92,244,6,'#233e37','#82634f',2);c.save();c.beginPath();c.roundRect(191,106,90,242,5);c.clip();p.hills(['#77aa7a','#4a8b6e'],[248,296]);p.poly([[202,348],[270,348],[243,277],[230,277]],'#c6af85');p.ell(263,131,16,17,'#f9e5b5');const bottom=350-(base-s.height);p.box(193,Math.max(108,bottom-236),86,Math.max(1,bottom-108),4,p.grad(193,0,279,0,[[0,'#8b5c3d'],[.35,'#d2a773'],[1,'#9e6944']]),'#f8d3a1');for(let x=205;x<276;x+=15)p.line([[x,109],[x,bottom-1]],'#7c523b88',1.8);p.line([[193,bottom-3],[279,bottom-3]],'#f4c58f',3);c.restore();
 const targetBottom=350-130;p.line([[189,targetBottom],[286,targetBottom]],'#ffe8a2',2,[5,4]);p.badge('TARGET',236,targetBottom-16,73);
 const y=s.height,basketY=80+(base-y);p.rope(90,70,90,basketY);p.rope(90,70,232,70);p.rope(232,70,232,Math.max(107,bottom-12));p.wheel(90,70,17,y*.04);p.wheel(232,70,17,-y*.04);
 p.bevel(49,basketY,82,43,5,'#dcb184','#9c7358','#6d4b3d');for(let j=0;j<5;j++)p.line([[56+j*15,basketY+4],[56+j*15,basketY+38]],'#e0b78b',2);p.text(mass(s)+' kg',90,basketY+22,13,'#fff3cc');p.badge('GOAL '+s.l.goal+' kg',170,26,135);
 p.bevel(15,366,308,61,4,'#d4b38f','#694d41','#402e2e');s.l.weights.forEach((w,i)=>{let {x,y}=stonePos(s,i);p.bevel(x-18,y-19,35,36,5,s.selected[i]?'#c7e4a8':'#f7d7a1',s.selected[i]?'#7aa276':'#b18c65',s.selected[i]?'#496b51':'#75513e');if(s.focus===i)p.box(x-19,y-20,38,39,5,null,'#fff0b6',2);p.text(w+' kg',x,y,12,s.selected[i]?'#1b382e':'#412c22');if(s.selected[i])p.text('✓',x+10,y-12,11,'#fff5c1')});
 if(s.hold>0)p.badge('HOLDING STEADY',170,48,170,'#dcf5c8')
}
export default {id:'counterweight-cottage',levels,init,step,pointer,key,render,edge:'#413135',lowerScore:true,score:s=>s.moves,metric:s=>mass(s)+' kg',hint:s=>mass(s)===s.l.goal?'Hold while the door settles…':'Tap weights · arrows + Enter',result:s=>'Gate aligned in '+s.moves+' moves!'};
