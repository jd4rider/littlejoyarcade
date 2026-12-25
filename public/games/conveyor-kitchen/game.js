import {clamp,circle,line,box,text,glow,background} from '../physics-100-kit/kit.js?fx=1';
export const levels=[{name:'Morning Bakery',orders:[0,1,0,1],gap:62,speed:64},{name:'Lunch Rush',orders:[1,0,1,1,0,0],gap:58,speed:72},{name:'Dinner Bell',orders:[0,1,1,0,1,0,0,1],gap:52,speed:81}];
export function init(i){return {i,l:levels[i],switch:0,parcels:levels[i].orders.map((kind,j)=>({kind,y:36-j*levels[i].gap,x:170,route:null,done:false})),started:false,delivered:0,won:false,miss:0,time:0,flips:0}}
export function flip(s){if(s.won)return false;s.switch=1-s.switch;s.started=true;s.flips++;return true}
export function step(s,dt){if(!s.started||s.won)return;
 if(s.miss>0){s.miss-=dt;if(s.miss<=0){let q=init(s.i);Object.assign(s,q)}return}
 s.time+=dt;
 for(let p of s.parcels){if(p.done)continue;p.y+=s.l.speed*dt;if(p.route===null&&p.y>=245)p.route=s.switch;if(p.route!==null)p.x+=(p.route===0?90-p.x:250-p.x)*Math.min(1,4*dt);
 if(p.y>=390){p.done=true;if(p.route!==p.kind){s.miss=1;return}s.delivered++}}
 if(s.delivered===s.parcels.length)s.won=true;
}
function pointer(s,t){if(t==='up')flip(s)}function key(s,k,d,r){if(d&&!r&&(k===' '||k==='Enter'||k==='ArrowLeft'||k==='ArrowRight'))flip(s)}
function render(c,s){background(c,'#987b79','#46363e');box(c,139,33,62,234,'#766f7a',8,'#d1b7a9');for(let y=45+s.time*s.l.speed%22;y<247;y+=22)line(c,145,y,195,y,'#d7b8ac77',2);line(c,170,245,90,374,'#574b5e',45);line(c,170,245,250,374,'#574b5e',45);line(c,170,245,90,374,'#a99d9d',36);line(c,170,245,250,374,'#a99d9d',36);
 line(c,170,245,s.switch===0?115:225,331,'#f0d09a',9);circle(c,170,245,13,'#af997e','#ffe5ad');text(c,s.switch===0?'↙':'↘',170,244,'#715956','bold 16px system-ui');
 const palette=['#e3b17c','#a7b88a'];for(let i=0;i<2;i++){let x=90+i*160;box(c,x-47,375,94,36,palette[i],8,'#ecddbc');text(c,i===0?'BREAD':'HERBS',x,394,'#4e473d','bold 11px system-ui')}
 for(let p of s.parcels){if(p.done||p.y<33)continue;box(c,p.x-18,p.y-15,36,30,palette[p.kind],5,'#f8e3b8');if(p.kind===0){circle(c,p.x,p.y,9,'#ba804b');line(c,p.x-5,p.y-4,p.x+4,p.y-1,'#f7d3a4',2)}else{circle(c,p.x-3,p.y,8,'#688c60');circle(c,p.x+5,p.y-4,6,'#789f69')}}
 text(c,s.miss>0?'WRONG CHUTE · RESTARTING':s.started?'TAP TO FLIP THE CHUTE':'TAP TO BEGIN',170,17,'#f8e8d0','bold 12px system-ui');text(c,s.delivered+'/'+s.parcels.length+' DELIVERED',170,426,'#f8e8d0','bold 11px system-ui')
}
export default {id:'conveyor-kitchen',levels,init,step,pointer,key,render,edge:'#46363e',lowerScore:false,score:s=>s.delivered,metric:s=>s.started?s.delivered+'/'+s.parcels.length+' live':'Ready',hint:s=>s.miss>0?'Wrong bin! Try the next shift.':'Tap or Space to flip the diverter',result:s=>s.delivered+' ingredients sorted!'};
