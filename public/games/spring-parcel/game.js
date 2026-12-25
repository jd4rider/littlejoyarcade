import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Low Shelf',height:230},{name:'Middle Loft',height:168},{name:'High Window',height:90}];
const G=440,base=342,band=13;
export function init(i){return {i,l:levels[i],compression:35,y:base+35*.35,v:0,phase:'ready',attempts:0,won:false,miss:0,drag:false}}
export function compress(s,n){if(s.phase!=='ready')return;s.compression=clamp(n,8,94);s.y=base+s.compression*.35}
export function launch(s){if(s.phase!=='ready')return false;s.y=base;s.v=-s.compression*5.6;s.phase='flight';s.attempts++;return true}
export function step(s,dt){if(s.won)return;if(s.miss>0){s.miss-=dt;if(s.miss<=0){s.phase='ready';s.y=base+s.compression*.35}s.v=0;return}if(s.phase==='ready')return;
 let old=s.v;s.v+=G*dt;s.y+=s.v*dt;if(old<0&&s.v>=0){if(Math.abs(s.y-s.l.height)<band){s.won=true;s.phase='caught';s.v=0;return}}
 if(s.y>=394){s.y=394;s.miss=.8}
}
function pointer(s,t,p){if(s.phase!=='ready')return;if(t==='down')s.drag=true;if(s.drag&&(t==='down'||t==='move'))compress(s,clamp((p.y-270)*.68,8,94));if(t==='up'&&s.drag){s.drag=false;launch(s)}if(t==='cancel')s.drag=false}
function key(s,k,d){if(!d)return;if(k==='ArrowUp')compress(s,s.compression+4);if(k==='ArrowDown')compress(s,s.compression-4);if(k===' '||k==='Enter')launch(s)}
function render(c,s){background(c,'#806a81','#443a4b');box(c,28,44,284,363,'#b09fbc22',12,'#e2bcda66');line(c,150,48,150,394,'#d6c5d255',5);line(c,190,48,190,394,'#d6c5d255',5);
 for(let y=60;y<400;y+=20){line(c,240,y,249,y,'#f0d8d188',1);if(y%40===20)text(c,''+(400-y),267,y,'#e6dad6','10px system-ui')}
 let h=s.l.height;glow(c,170,h,52,'#ffe0a166');box(c,116,h-band,108,band*2,'#d4b17b33',5,'#f4d197');line(c,118,h,222,h,'#ffe5bf',2);text(c,'CATCH BAND',170,h-21,'#ffe1b2','bold 10px system-ui');
 let top=s.phase==='ready'?base+s.compression*.35:base;box(c,120,top,100,10,'#eed19b',3,'#70546b');for(let n=0;n<7;n++){let y=top+10+(400-top-10)*n/7;line(c,157,y,183,y+(400-top-10)/14,'#d6c3d5',3);line(c,183,y+(400-top-10)/14,157,y+(400-top-10)/7,'#d6c3d5',3)}
 box(c,116,402,108,17,'#706174',5);box(c,159,s.y-21,22,22,'#e6aa7d',4,'#ffe1ad');line(c,170,s.y-21,170,s.y,'#a57862',2);
 if(s.phase==='ready'){let apex=base-(s.compression*5.6)**2/(2*G);circle(c,170,clamp(apex,38,397),5,'#ffebaa','#5c4e55');text(c,'PREDICTED APEX',170,30,'#ffedba','bold 11px system-ui');text(c,'PULL DOWN AND RELEASE',170,426,'#f1d8e0','bold 10px system-ui')}else text(c,s.miss>0?'NEARLY · ADJUST SPRING':'WATCH THE FLIGHT',170,30,'#f5e3d9','bold 11px system-ui');
}
export default {id:'spring-parcel',levels,init,step,pointer,key,render,edge:'#443a4b',lowerScore:true,score:s=>s.attempts,metric:s=>s.attempts+' launches',hint:s=>s.phase==='ready'?'Drag down to compress · release or Space':'Watch the parcel apex',result:s=>s.attempts+' launches to the shelf!'};
