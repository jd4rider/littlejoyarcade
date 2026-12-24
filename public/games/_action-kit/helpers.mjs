export const W=360,H=460,TAU=Math.PI*2
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const lerp=(a,b,t)=>a+(b-a)*t
export const approach=(a,b,d)=>Math.abs(a-b)<d?b:a+Math.sign(b-a)*d
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function makeRandom(seed=123456789){let a=(seed|0)||1;return()=>{a^=a<<13;a^=a>>>17;a^=a<<5;return(a>>>0)/4294967296}}
export function rngRange(s,a,b){return lerp(a,b,s.rng())}
export function basic(seed){return{rng:makeRandom(seed),time:0,score:0,done:false,win:false,message:'',fx:[]}}
export function tick(s,dt){s.time+=dt;for(const p of s.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=50*dt;p.life-=dt} s.fx=s.fx.filter(p=>p.life>0)}
export function burst(s,x,y,c='#bdf9dd',n=12){for(let i=0;i<n;i++){let a=s.rng()*TAU,v=rngRange(s,25,90);s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rngRange(s,.24,.65),c,r:rngRange(s,1.5,3.5)})}if(s.fx.length>180)s.fx.splice(0,s.fx.length-180)}
export function finish(s,win,message){s.done=true;s.win=win;s.message=message}
export function circle(c,x,y,r,fill,stroke=null,line=1){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
export function rect(c,x,y,w,h,r,fill,stroke=null){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
export function line(c,x,y,x2,y2,color,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.stroke()}
export function text(c,str,x,y,size=13,color='#f3fbff',align='left',weight=700){c.font=weight+' '+size+'px system-ui,sans-serif';c.textBaseline='middle';c.textAlign=align;c.fillStyle=color;c.fillText(str,x,y)}
export function gradient(c,top,bottom){let g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H)}
export function star(c,x,y,r,color,rot=0){c.beginPath();for(let i=0;i<10;i++){let a=rot+i*Math.PI/5-Math.PI/2,v=i%2?r*.48:r;c[i?'lineTo':'moveTo'](x+Math.cos(a)*v,y+Math.sin(a)*v)}c.closePath();c.fillStyle=color;c.fill()}
export function fx(c,s){c.save();for(const p of s.fx){c.globalAlpha=Math.min(1,p.life*2.5);circle(c,p.x,p.y,p.r,p.c)}c.restore()}
export function meter(c,label,value,max,color,x=12,y=12){rect(c,x,y,116,35,8,'#091c2bbd','#ffffff30');text(c,label,x+8,y+9,10,'#dcf4ff');rect(c,x+8,y+19,100,7,3,'#ffffff24');rect(c,x+8,y+19,100*clamp(value/max,0,1),7,3,color)}
export function dotField(c,speed=12,time=0,tint='#ffffff22'){for(let i=0;i<30;i++){const x=(27+i*93)%W,y=((i*67+time*speed)%H+H)%H;circle(c,x,y,i%4===0?2:1,tint)}}
export function ship(c,x,y,color,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(0,-15);c.lineTo(12,12);c.lineTo(0,7);c.lineTo(-12,12);c.closePath();c.fillStyle=color;c.fill();c.strokeStyle='#ffffff90';c.lineWidth=1.4;c.stroke();circle(c,0,-2,4,'#143e61');c.restore()}
export function diamond(c,x,y,r,col){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.75,y);c.lineTo(x,y+r);c.lineTo(x-r*.75,y);c.closePath();c.fillStyle=col;c.fill();line(c,x,y-r,x,y+r,'#ffffff77',1)}
export function controlX(s,i,dt,min=18,max=342,speed=225){let target=i.hold?i.x:null;let dir=Number(i.right)-Number(i.left);if(dir)s.x=clamp(s.x+dir*speed*dt,min,max);else if(target!==null)s.x=approach(s.x,clamp(target,min,max),speed*dt)}
