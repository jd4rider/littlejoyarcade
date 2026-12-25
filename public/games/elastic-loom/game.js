import {clamp,circle,line,box,text,glow,background,dist} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Rose Thread',anchors:[90,175],target:[165,152]},{name:'Moon Thread',anchors:[210,75],target:[175,157]},{name:'Jade Thread',anchors:[215,224],target:[169,244]}];
const left=52,right=288;
export function init(i){return {i,l:levels[i],anchors:[150,150],x:170,y:218,vx:0,vy:0,moves:0,hold:0,sel:0,won:false,drag:false}}
export function setAnchor(s,i,y){let a=clamp(y,65,272);if(Math.abs(a-s.anchors[i])>.2){s.anchors[i]=a;s.sel=i;s.moves++;s.hold=0}}
export function step(s,dt){if(s.won)return;let ax=0,ay=52;for(let i=0;i<2;i++){let x=(i===0?left:right)-s.x,y=s.anchors[i]-s.y,d=Math.hypot(x,y)||1,force=(d-94)*4.7;ax+=x/d*force;ay+=y/d*force}
 s.vx+=(ax-s.vx*3.3)*dt;s.vy+=(ay-s.vy*3.3)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(dist(s.x,s.y,...s.l.target)<10&&Math.hypot(s.vx,s.vy)<4&&s.moves>0){s.hold+=dt;if(s.hold>.85)s.won=true}else s.hold=0
}
function pointer(s,t,p){if(t==='down'&&(p.x<110||p.x>230)){s.sel=p.x<170?0:1;s.drag=true;setAnchor(s,s.sel,p.y)}if(t==='move'&&s.drag)setAnchor(s,s.sel,p.y);if(t==='up'||t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft'||k==='ArrowRight')s.sel=1-s.sel;if(k==='ArrowUp')setAnchor(s,s.sel,s.anchors[s.sel]-7);if(k==='ArrowDown')setAnchor(s,s.sel,s.anchors[s.sel]+7)}
function render(c,s){background(c,'#967e9e','#473951');for(let y=52;y<420;y+=27)line(c,24,y,316,y,'#e8ccdf22',1);for(let x of [left,right]){line(c,x,60,x,290,'#cdb7c6',7);for(let y=67;y<276;y+=17)line(c,x-9,y,x+9,y,'#e0cbd18c',1)}
 let [tx,ty]=s.l.target;glow(c,tx,ty,39,'#f4dbaf66');circle(c,tx,ty,15,'#0000','#ffe7be');text(c,'TARGET',tx,ty+25,'#f6e4d4','bold 10px system-ui');
 for(let i=0;i<2;i++){let x=i===0?left:right,y=s.anchors[i];let dx=s.x-x,dy=s.y-y,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;let px=x,py=y;for(let j=1;j<=18;j++){let v=j/18,w=j===18?0:j%2===0?-4:4,qx=x+dx*v+nx*w,qy=y+dy*v+ny*w;line(c,px,py,qx,qy,'#ebcfbd',2);px=qx;py=qy}circle(c,x,y,12,s.sel===i?'#f6dba9':'#cab7c6','#f7ead4');text(c,'↕',x,y,'#685669','bold 13px system-ui')}
 circle(c,s.x,s.y,13,'#e5cfab','#a98994');circle(c,s.x-4,s.y-4,3,'#fce8c6');box(c,70,392,200,10,'#352e46',5);box(c,70,392,200*Math.min(1,s.hold/.85),10,'#f1d2ac',5);text(c,s.hold>0?'BEAD ALIGNED':'ADJUST BOTH ANCHORS',170,419,'#f2e2e8','bold 12px system-ui')
}
export default {id:'elastic-loom',levels,init,step,pointer,key,render,edge:'#473951',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' shifts',hint:s=>'Drag either rail anchor · arrows select/adjust',result:s=>s.moves+' adjustments to align the bead!'};
