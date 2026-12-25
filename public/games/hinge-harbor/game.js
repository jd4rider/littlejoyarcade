import {clamp,circle,line,box,text,glow,background,dist} from '../physics-100-kit/kit.js?fx=1';
const bx=170,by=291,L=[69,63,52];
export function joints(angles){let x=bx,y=by,a=-Math.PI/2,out=[[x,y]];for(let i=0;i<3;i++){a+=angles[i];x+=Math.cos(a)*L[i];y+=Math.sin(a)*L[i];out.push([x,y])}return out}
const target=a=>joints(a)[3];
export const levels=[{name:'Pier',target:target([.55,-.4,.75]),solution:[.55,-.4,.75]},{name:'Quay',target:target([-.85,.6,-.5]),solution:[-.85,.6,-.5]},{name:'Harbor',target:target([.28,1.15,-.65]),solution:[.28,1.15,-.65]}];
export function init(i){return {i,l:levels[i],angles:[-.1,.1,-.1],sel:0,moves:0,hold:0,won:false,drag:false}}
export function bend(s,i,a){if(s.won)return;s.angles[i]=clamp(a,-1.7,1.7);s.sel=i;s.moves++;s.hold=0}
export function step(s,dt){let p=joints(s.angles)[3];if(dist(...p,...s.l.target)<11){s.hold+=dt;if(s.hold>.7)s.won=true}else s.hold=0}
function dragJoint(s,p){let points=joints(s.angles),a=-Math.PI/2;for(let j=0;j<s.sel;j++)a+=s.angles[j];let base=points[s.sel];let n=Math.atan2(p.y-base[1],p.x-base[0])-a;n=Math.atan2(Math.sin(n),Math.cos(n));bend(s,s.sel,n)}
function pointer(s,t,p){if(t==='down'){let ps=joints(s.angles),i=-1,b=33;for(let j=1;j<4;j++){let d=dist(p.x,p.y,...ps[j]);if(d<b){i=j-1;b=d}}if(i>=0){s.sel=i;s.drag=true;dragJoint(s,p)}else if(p.y>358){s.sel=clamp(Math.floor((p.x-20)/100),0,2)}}if(t==='move'&&s.drag)dragJoint(s,p);if(t==='up'||t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')s.sel=(s.sel+2)%3;if(k==='ArrowRight')s.sel=(s.sel+1)%3;if(k==='ArrowUp')bend(s,s.sel,s.angles[s.sel]+.09);if(k==='ArrowDown')bend(s,s.sel,s.angles[s.sel]-.09)}
function render(c,s){background(c,'#72a3a8','#293e45');for(let i=0;i<12;i++)line(c,15+i*28,40,15+i*28,320,'#c5d7d522',1);box(c,102,291,136,36,'#996f5b',9,'#d4ba9c');box(c,113,294,114,13,'#b58d72',4);let [x,y]=s.l.target;glow(c,x,y,40,'#f6dead77');circle(c,x,y,13,'#f6dda933','#fff0c7');circle(c,x,y,4,'#ecd799');text(c,'TARGET',x,y-24,'#e6eddd','bold 10px system-ui');
 let j=joints(s.angles);for(let i=0;i<3;i++){line(c,...j[i],...j[i+1],'#496269',18);line(c,...j[i],...j[i+1],s.sel===i?'#e5c38e':'#c3d8c1',12);circle(c,...j[i],10,'#8b9d99','#d9e3c7');circle(c,...j[i+1],8,s.sel===i?'#f8dca3':'#c1d1c1','#486868')}circle(c,...j[3],8,'#e7d3a3','#405c65');
 for(let i=0;i<3;i++){let x=70+i*100;box(c,x-45,363,90,45,s.sel===i?'#e1c18d':'#779398',7,'#dee8c5');text(c,'JOINT '+(i+1),x,378,'#314951','bold 11px system-ui');text(c,Math.round(s.angles[i]*180/Math.PI)+'°',x,395,'#314951','bold 12px system-ui')}
 text(c,s.hold>0?'TARGET ALIGNED':'FOLD THE ARM',170,22,'#e7e9d1','bold 12px system-ui')
}
export default {id:'hinge-harbor',levels,init,step,pointer,key,render,edge:'#293e45',lowerScore:true,score:s=>s.moves,metric:s=>s.moves+' bends',hint:s=>'Drag a joint · arrows select/rotate',result:s=>s.moves+' bends to align the arm!'};
