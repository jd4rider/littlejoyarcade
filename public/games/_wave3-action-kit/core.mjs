export const W=360,H=400,TAU=Math.PI*2
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export const approach=(a,b,v)=>Math.abs(a-b)<=v?b:a+Math.sign(b-a)*v
export function rng(seed){let n=seed|0||1;return()=>{n^=n<<13;n^=n>>>17;n^=n<<5;return(n>>>0)/4294967296}}
export function circle(c,x,y,r,color,stroke){c.beginPath();c.arc(x,y,r,0,TAU);if(color){c.fillStyle=color;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
export function rect(c,x,y,w,h,col,r=8,stroke){c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),r);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
export function line(c,x,y,a,b,color='#fff',width=2){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineCap='round';c.strokeStyle=color;c.lineWidth=width;c.stroke()}
export function label(c,t,x,y,sz=15,color='#fff',align='center',weight=700){c.font=weight+' '+sz+'px system-ui,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)}
export function poly(c,p,color,stroke){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
export function ring(c,x,y,r,color,width=3){c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
export function meter(c,x,y,w,value,color,labelText){rect(c,x,y,w,12,'#102035aa',6);rect(c,x,y,w*clamp(value,0,1),12,color,6);if(labelText)label(c,labelText,x+w/2,y-11,11,'#eef8fd')}
export function star(c,x,y,r,col,phase=0){poly(c,Array.from({length:10},(_,i)=>[x+Math.cos(i*Math.PI/5+phase)*r*(i%2?.43:1),y+Math.sin(i*Math.PI/5+phase)*r*(i%2?.43:1)]),col)}
export function spirit(c,x,y,col,angle=0){c.save();c.translate(x,y);c.rotate(angle);poly(c,[[0,-17],[12,13],[0,7],[-12,13]],col,'#ffffff80');circle(c,0,-1,4,'#213848');c.restore()}
export function frame(c,s,config){const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,config.bg[0]);g.addColorStop(1,config.bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);for(let i=0;i<30;i++){let x=(i*91+23)%W,y=(i*57+17+s.t*(i%3+1)*2)%H;circle(c,x,y,i%3===0?1.5:.8,'#ffffff22')}}
export function hint(c,t){rect(c,10,364,340,26,'#0a1729aa',9);label(c,t,180,377,12,'#e3f7ff')}
export function createBase(config,seed=1){return{rng:rng(seed),fxRng:rng(seed^0x6a09e667),t:0,score:0,hits:0,lives:config.lives??3,goal:config.goal,limit:config.limit,fx:[],events:[],done:false,win:false,message:'',prefs:{particles:true},flash:0}}
export function burst(s,x,y,col='#f9e899',n=16){if(!s.prefs.particles)return;for(let i=0;i<n;i++){let a=s.fxRng()*TAU,v=30+s.fxRng()*130;s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:1+s.fxRng()*3,life:.25+s.fxRng()*.45,col})}if(s.fx.length>140)s.fx.splice(0,s.fx.length-140)}
export function cue(s,name,x,y,col){s.events.push(name);burst(s,x,y,col,name==='blocked'?8:16)}
export function award(s,points=1,x=180,y=200,col='#ffe691'){if(s.done)return;s.score+=points;s.hits++;cue(s,'match',x,y,col);if(s.hits>=s.goal)finish(s,true,'Challenge complete!')}
export function strike(s,x=180,y=210){if(s.done)return;s.lives--;s.flash=.2;cue(s,'blocked',x,y,'#ff8a91');if(s.lives<=0)finish(s,false,'You used all your chances.')}
export function finish(s,win,message){if(s.done)return;s.done=true;s.win=win;s.message=message;cue(s,win?'complete':'blocked',180,200,win?'#fff2a2':'#ff9a9a')}
export function tick(s,dt){s.t+=dt;s.flash=Math.max(0,s.flash-dt);for(let p of s.fx){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=40*dt;p.life-=dt}s.fx=s.fx.filter(p=>p.life>0);if(s.t>=s.limit&&!s.done)finish(s,false,'Time is up.')}
export function drawFx(c,s){for(let p of s.fx){c.globalAlpha=clamp(p.life*3,0,1);circle(c,p.x,p.y,p.r,p.col)}c.globalAlpha=1;if(s.flash){c.fillStyle='rgba(255,80,100,'+(s.flash*.9)+')';c.fillRect(0,0,W,H)}}
export function inputXY(s,i,dt,speed=240){if(i.pointer&&i.hold){s.x=approach(s.x,i.x,speed*dt);s.y=approach(s.y,i.y,speed*dt)}else{s.x=clamp(s.x+(Number(i.right)-Number(i.left))*speed*dt,12,W-12);s.y=clamp(s.y+(Number(i.down)-Number(i.up))*speed*dt,12,H-42)}}
export function dir(i){return Number(i.right)-Number(i.left)}
export function inputX(s,i,dt,speed=250,min=20,max=340){if(i.pointer&&i.hold)s.x=approach(s.x,clamp(i.x,min,max),speed*dt);else s.x=clamp(s.x+dir(i)*speed*dt,min,max)}
