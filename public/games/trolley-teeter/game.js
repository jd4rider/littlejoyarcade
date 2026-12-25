import {W,H,clamp,circle,line,box,text,background,glow} from '../physics-kit/kit.js?fx=1';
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
function render(c,s){background(c,'#baa17f','#795c53');for(let i=0;i<8;i++){let x=(i*105-((s.distance*.35)%105)+340)%340;box(c,x,96+i%3*28,4,132,'#604e4533',2);circle(c,x,94+i%3*28,30,'#d9c39c44')}
 c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=3)c.lineTo(x,trackY(s,x-170));c.lineTo(W,H);c.closePath();c.fillStyle='#6c644f';c.fill();
 for(let x=0;x<W-3;x+=3)line(c,x,trackY(s,x-170),x+3,trackY(s,x+3-170),'#e3ca95',4);
 for(let x=-s.distance%27;x<W;x+=27){let y=trackY(s,x-170);line(c,x,y+7,x-9,y+21,'#c0a57a66',2)}
 c.save();c.translate(170,255);c.rotate(s.angle);box(c,-57,-7,114,19,'#9b5741',5,'#f5c79b');circle(c,-39,20,12,'#413c35','#d0ab7a');circle(c,39,20,12,'#413c35','#d0ab7a');line(c,-57,0,57,0,'#f8d3a8',3);let x=s.load*43;box(c,x-15,-36,30,29,'#f4cd91',5,'#875d40');line(c,x,-36,x,-8,'#b68655',3);text(c,'LOAD',x,-23,'#755233','bold 9px system-ui');c.restore();
 box(c,46,32,248,12,'#4c4038',6);box(c,46,32,248*s.distance/s.l.length,12,'#e9d0a0',6);text(c,'DELIVERY '+Math.floor(s.distance/s.l.length*100)+'%',170,18,'#fff0d8','bold 11px system-ui');
 box(c,65,67,210,14,'#4a443b',5);box(c,133,67,74,14,'#9caf85',4);let marker=170+clamp(s.angle/.55,-1,1)*99;circle(c,marker,74,8,s.danger>.15?'#f4a181':'#fff0d1','#6f5943');
 text(c,s.fail>0?'TIPPED! TRY AGAIN':!s.start?'DRAG THE LOAD TO START':s.danger>.15?'COUNTER THE TILT!':'KEEP THE LOAD LEVEL',170,104,s.danger>.15?'#ffd0b8':'#fff2d2','bold 12px system-ui');
 box(c,34,374,272,38,'#493e3677',8,'#e0c5a780');text(c,'←  SHIFT LOAD  →',170,393,'#f5dfb9','bold 11px system-ui');
}
export default {id:'trolley-teeter',levels,init,step,pointer,key,render,edge:'#3d3732',lowerScore:true,score:s=>s.attempts,metric:s=>Math.floor(s.distance/s.l.length*100)+'%',hint:s=>s.fail>0?'Tipped! Drag to retry after reset':'Drag left/right to shift load · arrows / Space',result:s=>'Delivered in '+s.attempts+' attempts!'};
