import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[
{name:'Post Office',platforms:[[66,390,0,0],[155,316,22,0],[245,245,27,1],[173,174,20,2]]},
{name:'Clock Tower',platforms:[[80,393,0,0],[174,330,32,1],[258,256,24,.4],[165,184,28,2],[74,112,16,1]]},
{name:'Greenhouse',platforms:[[90,393,0,0],[192,321,32,.8],[264,248,24,1.1],[171,176,26,2],[88,105,20,.2]]}];
const R=9,G=580;
export function platform(s,i){let [x,y,a,p]=s.l.platforms[i];return {x:x+a*Math.sin(s.t*1.35+p),y}}
export function init(i){let l=levels[i];return {i,l,t:0,index:0,x:l.platforms[0][0],y:l.platforms[0][1]-R,vx:0,vy:0,rest:true,won:false,jumps:0,dir:1,miss:0}}
export function jump(s,dir=s.dir){if(!s.rest||s.won||s.miss>0)return false;s.vx=clamp(dir,-1,1)*145;s.vy=-340;s.rest=false;s.jumps++;return true}
export function step(s,dt){if(s.won)return;s.t+=dt;if(s.miss>0){s.miss-=dt;if(s.miss<=0)s.rest=true;return}
 if(s.rest){let p=platform(s,s.index);s.x=p.x;s.y=p.y-R;return}let oy=s.y;s.vy+=G*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
 if(s.x<10||s.x>330)s.vx*=-.7;s.x=clamp(s.x,10,330);
 if(s.vy>0){for(let j=s.index+1;j>=s.index;j--){if(j>=s.l.platforms.length)continue;let p=platform(s,j);if(oy+R<=p.y&&s.y+R>=p.y&&Math.abs(s.x-p.x)<30){s.index=j;s.rest=true;s.y=p.y-R;s.x=p.x;if(j===s.l.platforms.length-1)s.won=true;return}}}
 if(s.y>440){s.miss=.6;s.rest=false}
}
function pointer(s,t,p){if(t==='up'){let dir=clamp((p.x-s.x)/78,-1,1);jump(s,dir)}}
function key(s,k,d){if(!d)return;if(k==='ArrowLeft')s.dir=clamp(s.dir-.25,-1,1);if(k==='ArrowRight')s.dir=clamp(s.dir+.25,-1,1);if(k===' '||k==='Enter')jump(s)}
function render(c,s){background(c,'#6b769d','#303b56');for(let i=0;i<6;i++)line(c,40+i*52,35,40+i*52,432,'#c3cee222',2);
 for(let j=0;j<s.l.platforms.length;j++){let p=platform(s,j),[x,y,a]=s.l.platforms[j];line(c,x-a-30,y+3,x+a+30,y+3,'#d1cde366',3);box(c,p.x-30,p.y-2,60,9,j===s.index?'#e2c895':'#a8b6d2',4,'#ebdeca');if(j===s.index+1){glow(c,p.x,p.y-6,42,'#f9dfa44d');text(c,'NEXT',p.x,p.y+15,'#ffe6b5','bold 9px system-ui')}if(j===s.l.platforms.length-1){box(c,p.x-11,p.y-30,22,28,'#dcae7d',5);line(c,p.x-7,p.y-20,p.x+7,p.y-20,'#725d72',2)}}
 if(!s.rest&&s.miss>0){text(c,'BACK TO LAST LIFT',170,45,'#ffd9bd','bold 11px system-ui')}else {circle(c,s.x,s.y,9,'#efdfbd','#827987');box(c,s.x-7,s.y+3,14,8,'#d88f86',3);circle(c,s.x+3,s.y-2,1.5,'#4e4658')}
 if(s.rest){let v=s.dir*145;for(let i=1;i<=9;i++){let t=i*.085;circle(c,s.x+v*t,s.y-340*t+G*t*t/2,2.2,'#f7e9bcaa')}}text(c,'LIFT '+(s.index+1)+' / '+s.l.platforms.length,170,20,'#e5e8f5','bold 12px system-ui');
}
export default {id:'lift-link',levels,init,step,pointer,key,render,edge:'#303b56',lowerScore:true,score:s=>s.jumps,metric:s=>s.jumps+' jumps',hint:s=>s.rest?'Tap toward next lift · arrows + Space':'In the air…',result:s=>s.jumps+' jumps to the letter slot!'};
