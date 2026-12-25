import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
const G=340,coatings=[{name:'FELT',mu:.38,color:'#b9a6bd'},{name:'WOOD',mu:.20,color:'#bb9870'},{name:'SLICK',mu:.10,color:'#94c2c4'}];
export const levels=[{name:'Loading Bay',target:244,w:38},{name:'Market Ramp',target:286,w:36},{name:'Depot Floor',target:205,w:30}];
export function init(i){return {i,l:levels[i],coat:1,h:90,x:40,y:324-90,dist:0,v:0,phase:'ready',attempts:0,won:false,miss:0,drag:false}}
export function slope(s,h){if(s.phase==='ready'){s.h=clamp(h,40,150);s.y=324-s.h}}
export function launch(s){if(s.phase!=='ready')return false;s.dist=0;s.v=0;s.phase='slope';s.x=40;s.y=324-s.h;s.attempts++;return true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.phase='ready';s.x=40;s.y=324-s.h;s.v=0}return}if(s.phase==='ready')return;let mu=coatings[s.coat].mu,len=Math.hypot(130,s.h),sx=130/len,sy=s.h/len;
 if(s.phase==='slope'){s.v+=G*(sy-mu*sx)*dt;if(s.v<0){s.miss=.7;return}s.dist+=s.v*dt;s.x=40+sx*s.dist;s.y=324-s.h+sy*s.dist;if(s.dist>=len){s.phase='flat';s.x=170;s.y=324;s.v*=sx}}
 else if(s.phase==='flat'){s.v-=G*mu*dt;if(s.v<=0||s.x>326){s.v=0;s.won=Math.abs(s.x-s.l.target)<s.l.w/2;if(!s.won)s.miss=.85;return}s.x+=s.v*dt}
}
function pointer(s,t,p){if(s.phase!=='ready')return;if(t==='down'&&p.y<340)s.drag=true;if(s.drag&&(t==='down'||t==='move'))slope(s,324-p.y);if(t==='up'){if(!s.drag){if(p.y>400)launch(s);else if(p.y>350)s.coat=clamp(Math.floor((p.x-20)/100),0,2)}s.drag=false}if(t==='cancel')s.drag=false}
function key(s,k,d){if(!d||s.phase!=='ready')return;if(k==='ArrowLeft')s.coat=(s.coat+2)%3;if(k==='ArrowRight')s.coat=(s.coat+1)%3;if(k==='ArrowUp')slope(s,s.h+7);if(k==='ArrowDown')slope(s,s.h-7);if(k===' '||k==='Enter')launch(s)}
function render(c,s){background(c,'#a38e73','#45382f');let coat=coatings[s.coat];for(let y=65;y<360;y+=27)line(c,22,y,318,y,'#f0dcbd22',1);line(c,40,324-s.h,170,324,'#654d3d',14);line(c,40,324-s.h,170,324,coat.color,7);line(c,170,324,330,324,'#6a4d3d',14);line(c,170,324,330,324,coat.color,7);circle(c,40,324-s.h,13,'#e9d2a8','#9a7654');text(c,'↕',40,324-s.h,'#644d3b','bold 15px system-ui');
 box(c,s.x-12,s.y-22,24,22,'#d6ab76',4,'#ffdfab');line(c,s.x,s.y-22,s.x,s.y,'#a57652',2);box(c,s.l.target-s.l.w/2,329,s.l.w,12,'#decb87',4);text(c,'STOP ZONE',s.l.target,347,'#f3e0b8','bold 10px system-ui');
 for(let i=0;i<3;i++){let x=70+i*100;box(c,x-44,365,88,29,coatings[i].color,7,s.coat===i?'#fff2ba':'#725a49');text(c,coatings[i].name,x,380,'#44382c','bold 11px system-ui')}
 box(c,100,403,140,29,'#ead3a2',7);text(c,'RELEASE CRATE',170,418,'#574434','bold 12px system-ui');text(c,s.miss>0?'MISSED · CHANGE SLOPE OR COATING':'SURFACE μ = '+coat.mu,170,30,'#f3e5c8','bold 12px system-ui')
}
export default {id:'friction-freight',levels,init,step,pointer,key,render,edge:'#45382f',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' tests',hint:s=>s.phase==='ready'?'Drag ramp handle; choose coating; release':'Sliding with friction…',result:s=>s.attempts+' tests to the loading mark!'};
