import {W,H,TAU,clamp,basic,tick,burst,finish,gradient,dotField,circle,rect,line,text,meter,ship,dist} from '../_action-kit/helpers.mjs'
export const levels=[
 {start:[56,383],dock:[288,101],planets:[[130,185,25,44000]]},
 {start:[71,388],dock:[298,98],planets:[[218,268,29,48000]]},
 {start:[180,405],dock:[65,103],planets:[[200,255,30,58000],[280,155,25,40000]]},
 {start:[52,370],dock:[300,122],planets:[[89,248,22,40000],[266,226,25,52000]]},
 {start:[288,390],dock:[70,115],planets:[[292,235,25,45000],[65,185,27,53000]]},
 {start:[180,406],dock:[180,78],planets:[[106,262,28,55000],[252,180,30,49000],[115,120,18,30000]]}
]
function level(s){const l=levels[s.score];s.x=l.start[0];s.y=l.start[1];s.vx=0;s.vy=0;s.dock={x:l.dock[0],y:l.dock[1]};s.planets=l.planets.map(([x,y,r,m])=>({x,y,r,m}));s.flying=false;s.drag=false;s.aim=-Math.PI/2;s.power=0;s.flight=0}
export function create(seed){let s={...basic(seed),attempts:5,aim:-Math.PI/2,power:0,drag:false,flying:false};level(s);return s}
export function accel(s,x,y){let ax=0,ay=0;for(const o of s.planets){let dx=o.x-x,dy=o.y-y,d2=Math.max(o.r*o.r,(dx*dx+dy*dy)),d=Math.sqrt(d2);let a=o.m/d2;ax+=a*dx/d;ay+=a*dy/d}return [ax,ay]}
function fail(s){s.attempts--;burst(s,clamp(s.x,10,350),clamp(s.y,10,450),'#f7a2aa',17);if(s.attempts<=0)finish(s,false,'The thrusters are out of fuel');else level(s)}
export function step(s,i,dt){if(s.done)return;tick(s,dt)
 if(!s.flying){let dx=Number(i.right)-Number(i.left);s.aim+=dx*2.5*dt;s.power=clamp(s.power+(Number(i.up)-Number(i.down))*1.0*dt,0,1);if(i.pressed&&!i.action&&Math.hypot(s.x-i.x,s.y-i.y)<42)s.drag=true;
 if(s.drag&&(i.hold||i.released)){let dx=s.x-i.x,dy=s.y-i.y;s.aim=Math.atan2(dy,dx);s.power=clamp(Math.hypot(dx,dy)/54,0,1);if(i.released){s.drag=false;if(s.power>.1){s.flying=true;s.vx=Math.cos(s.aim)*s.power*270;s.vy=Math.sin(s.aim)*s.power*270}}}else if(s.drag&&!i.hold)s.drag=false;
 if(i.pressed&&i.action&&s.power>.1){s.flying=true;s.vx=Math.cos(s.aim)*s.power*270;s.vy=Math.sin(s.aim)*s.power*270}
 }else{let [ax,ay]=accel(s,s.x,s.y);s.vx+=ax*dt;s.vy+=ay*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.flight+=dt;
 if(dist(s,s.dock)<18){burst(s,s.x,s.y,'#ade9ff',23);s.score++;if(s.score===levels.length)finish(s,true,'Every station reached');else{ s.attempts=Math.min(5,s.attempts+1);level(s)}}else if(s.planets.some(o=>dist(s,o)<o.r+8)||s.x<-15||s.x>W+15||s.y<24||s.y>H+15||s.flight>9)fail(s)
 }
}
export function draw(c,s){gradient(c,'#36356c','#101d40');dotField(c,0,s.time,'#d3e8ff77');for(const [k,p] of s.planets.entries()){circle(c,p.x,p.y,p.r+26,null,'#bdd0ff27',1);circle(c,p.x,p.y,p.r+6,null,'#d3d3ff28',1);circle(c,p.x,p.y,p.r,k%2?'#b877a6':'#a16ab1','#ffe0f866',2);c.save();c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.clip();for(let j=0;j<5;j++)line(c,p.x-p.r,p.y-p.r+j*p.r*.52,p.x+p.r,p.y-p.r+j*p.r*.52+11,k%2?'#e5a8c044':'#c6abef66',5);c.restore()}
 const d=s.dock;circle(c,d.x,d.y,23,'#3d9ab53a','#73e0ef',2);circle(c,d.x,d.y,13,null,'#c5faff',2);for(let i=0;i<4;i++){let a=s.time+i*TAU/4;circle(c,d.x+Math.cos(a)*22,d.y+Math.sin(a)*22,3,'#e5ffff')}
 if(!s.flying&&s.power>.08){let x=s.x,y=s.y,vx=Math.cos(s.aim)*s.power*270,vy=Math.sin(s.aim)*s.power*270;for(let j=0;j<25;j++){let [ax,ay]=accel(s,x,y);vx+=ax*.05;vy+=ay*.05;x+=vx*.05;y+=vy*.05;if(s.planets.some(p=>Math.hypot(p.x-x,p.y-y)<p.r+8)||x<0||x>W||y<24||y>H)break;circle(c,x,y,2.5-j*.06,'#defaffb9')}line(c,s.x,s.y,s.x-Math.cos(s.aim)*s.power*54,s.y-Math.sin(s.aim)*s.power*54,'#f5dca7',2)}
 ship(c,s.x,s.y,'#c0e6ff',s.flying?Math.atan2(s.vy,s.vx)+Math.PI/2:s.aim+Math.PI/2);if(!s.flying)circle(c,s.x,s.y,22,null,'#a4e4f8a0',1.5)
 meter(c,'SYSTEMS DOCKED',s.score,levels.length,'#a6e9ff');text(c,'Fuel '+s.attempts,345,23,13,'#fde0a3','right');if(!s.flying)text(c,'Pull back and launch',180,444,12,'#cae8fa','center')
}
