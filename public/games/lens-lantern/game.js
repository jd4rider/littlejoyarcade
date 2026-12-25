import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Reading Lamp',source:32,screen:287},{name:'Workshop Lamp',source:46,screen:310},{name:'Moon Projector',source:24,screen:260}];
export function init(i){return {i,l:levels[i],x:150,f:48,focus:0,moves:0,won:false,drag:false}}
export function image(s){let d=s.x-s.l.source;return d>s.f?s.x+s.f*d/(d-s.f):10000}
export function change(s,x,f=s.f){let nx=clamp(x,s.l.source+40,s.l.screen-35),nf=clamp(f,20,90);if(Math.abs(nx-s.x)>.1||nf!==s.f){s.x=nx;s.f=nf;s.focus=0;s.moves++}}
export function step(s,dt){if(Math.abs(image(s)-s.l.screen)<5){s.focus+=dt;if(s.focus>.8)s.won=true}else s.focus=0}
function pointer(s,t,p){if(t==='down'&&p.y<330){s.drag=true;change(s,p.x)}if(s.drag&&t==='move')change(s,p.x);if(t==='up'){if(!s.drag&&p.y>340)change(s,s.x,s.f+(p.x<170?-4:4));s.drag=false}if(t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')change(s,s.x-4);if(k==='ArrowRight')change(s,s.x+4);if(k==='ArrowUp')change(s,s.x,s.f+4);if(k==='ArrowDown')change(s,s.x,s.f-4)}
function render(c,s){background(c,'#786b91','#3c354c');box(c,14,75,312,245,'#4f4767',12,'#c3abcc');let y=198,source=s.l.source,screen=s.l.screen,img=image(s);line(c,source,y,screen,y,'#f3e1be55',1);glow(c,source,y,55,'#f8c97888');circle(c,source,y,9,'#fff0ab','#f0a963');box(c,screen-5,104,10,189,'#cfbece',3,'#f3e2dc');
 for(let k of [-48,-24,0,24,48]){let ly=y+k;line(c,source,y,s.x,ly,'#f7d583a0',2);let endY=ly+(y-ly)*(screen-s.x)/(img-s.x);line(c,s.x,ly,screen,clamp(endY,94,302),'#f7db95b0',2)}
 c.beginPath();c.ellipse(s.x,y,9,66,0,0,Math.PI*2);c.fillStyle='#accfe28f';c.fill();c.strokeStyle='#eaf7f6';c.lineWidth=2;c.stroke();let spread=clamp(Math.abs(img-screen)*.23,3,54);glow(c,screen-2,y,spread+14,'#ffdf9f66');circle(c,screen,y,spread,'#ffd87f66','#ffe7b4');text(c,'LENS',s.x,286,'#d8ebef','bold 11px system-ui');
 box(c,42,347,112,41,'#c1abd4',7);box(c,186,347,112,41,'#c1abd4',7);text(c,'− FOCUS',98,367,'#453a58','bold 13px system-ui');text(c,'+ FOCUS',242,367,'#453a58','bold 13px system-ui');text(c,'FOCAL LENGTH '+Math.round(s.f),170,419,'#efdfec','bold 11px system-ui');text(c,s.focus>0?'FOCUSED · HOLD':'ALIGN THE LIGHT',170,30,s.focus>0?'#fcf0b3':'#e9dfed','bold 12px system-ui')
}
export default {id:'lens-lantern',levels,init,step,pointer,key,render,edge:'#3c354c',lowerScore:true,score:s=>s.moves,metric:s=>Math.round(s.f)+' mm',hint:s=>'Drag lens · tap ± focus · arrow keys',result:s=>s.moves+' adjustments to focus!'};
