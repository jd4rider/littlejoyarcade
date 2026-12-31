import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?v=1.2.0&fx=1';
import {art} from '../physics-kit/dimension.js?v=1.2.0';
export const levels=[{name:'Orchard Road',length:325,scale:.46,waves:1},{name:'Mill Lane',length:360,scale:.55,waves:1.5},{name:'Hill Market',length:390,scale:.62,waves:2}];
export function init(i){return {i,l:levels[i],distance:0,load:0,target:0,angle:0,av:0,start:false,won:false,fail:0,danger:0,attempts:0,held:0}}
export function slope(s,x=s.distance){return s.l.scale*Math.sin(x/s.l.length*Math.PI*2*s.l.waves)}
export function begin(s){if(s.start||s.fail>0||s.won)return false;s.start=true;s.attempts++;return true}
export function shift(s,x){s.target=clamp(x,-1,1);begin(s)}
export function step(s,dt){if(s.won)return;if(s.fail>0){s.fail-=dt;if(s.fail<=0){s.distance=0;s.angle=s.av=s.danger=s.load=s.target=0;s.start=false}return}if(!s.start)return;
 s.distance+=32*dt;s.load+=(s.target-s.load)*Math.min(1,5*dt);
 const target=slope(s)*1.2+s.load*.58;s.av+=(target-s.angle)*12*dt-s.av*5*dt;s.angle+=s.av*dt;
 if(Math.abs(s.angle)>.37)s.danger+=dt;else s.danger=Math.max(0,s.danger-dt*2.5);
 if(s.danger>.72){s.fail=1;return}if(s.distance>=s.l.length){s.distance=s.l.length;s.won=true}
}
function pointer(s,t,p){if(t==='down'||t==='move')shift(s,(p.x-170)/105);if(t==='cancel')s.target=0}
function key(s,k,d){if(!d)return;if(k===' '||k==='Enter')begin(s);if(k==='ArrowLeft')shift(s,s.target-.2);if(k==='ArrowRight')shift(s,s.target+.2);if(k==='ArrowDown')shift(s,0)}
function trackY(s,offset){let w=s.l.length/(Math.PI*2*s.l.waves);return 285-s.l.scale*w*(Math.cos((s.distance+offset)/w)-Math.cos(s.distance/w))}
function render(c,s,v={decor:false,t:0}){const p=art(c);p.bg('#c4d8b9','#8b9d75');p.ell(286,47,29,29,'#ffe7a8');p.hills(['#afb99b','#87aa81','#5b886c'],[154,211,266],s.distance*.35);for(let i=0;i<7;i++){let x=((i*83-s.distance*.4)%420+420)%420-25;p.oak(x,283+(i%3)*8,82+(i%2)*20,true)}
 const terrain=Array.from({length:85},(_,i)=>{let x=i*340/84;return[x,trackY(s,x-170)]});p.poly([[0,H],...terrain,[340,H]],p.grad(0,266,0,440,[[0,'#b69565'],[.33,'#987148'],[1,'#604939']]),'#846549');p.line(terrain,'#594c3a',8);p.line(terrain,'#ead0a1',4);for(let x=-s.distance%27;x<W;x+=27){let y=trackY(s,x-170);p.line([[x,y+7],[x-9,y+18]],'#d7b68888',2)}
 p.shadow(170,290,67,12);c.save();c.translate(170,255);c.rotate(s.angle);p.bevel(-59,-8,115,21,5,'#eac07e','#a45e42','#714338','#563f31');p.line([[-57,1],[56,1]],'#f4d9a5',3);for(let xx of [-39,39])p.wheel(xx,21,13,s.distance*.09);const xx=s.load*43;p.crate(xx,-25,30,30,'#c9945e');p.text('LOAD',xx,-25,9,'#6b462d');c.restore();
 p.box(46,32,248,12,6,'#4c4038','#fff0b4a1');if(s.distance>0)p.box(46,32,248*s.distance/s.l.length,12,6,'#e9d0a0');p.badge('DELIVERY '+Math.floor(s.distance/s.l.length*100)+'%',170,17,168);p.box(65,67,210,14,5,'#4a443b','#eadca4');p.box(133,67,74,14,4,'#9caf85');let marker=170+clamp(s.angle/.55,-1,1)*99;p.sphere(marker,74,8,'#fff3dc',s.danger>.15?'#f4a181':'#e6d4a7','#8f7550');p.badge(s.fail>0?'TIPPED! TRY AGAIN':!s.start?'DRAG THE LOAD TO START':s.danger>.15?'COUNTER THE TILT!':'KEEP THE LOAD LEVEL',170,104,225,s.danger>.15?'#ffd0b8':'#fff2d2');p.bevel(34,374,266,38,5,'#c9a980','#6c4f3d','#483829');p.text('←  SHIFT LOAD  →',167,393,12,'#f7e2ba');
}
export default {id:'trolley-teeter',levels,init,step,pointer,key,render,edge:'#3d3732',lowerScore:true,score:s=>s.attempts,metric:s=>Math.floor(s.distance/s.l.length*100)+'%',hint:s=>s.fail>0?'Tipped! Drag to retry after reset':'Drag left/right to shift load · arrows / Space',result:s=>'Delivered in '+s.attempts+' attempts!'};
