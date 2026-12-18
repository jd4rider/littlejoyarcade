const WIDTH=360, BASE=257, GRAVITY=730, LAUNCH_Y=300, LAUNCH_SPEED=-520, MAX_SHIFT=15;
const orders=[
  {name:"Buttermilk",need:5,berryEvery:0,amp:43,speed:1.28,wobble:.43},
  {name:"Blueberry special",need:7,berryEvery:2,amp:54,speed:1.62,wobble:.67},
  {name:"Short-order rush",need:9,berryEvery:2,amp:69,speed:1.85,wobble:.82},
  {name:"Tall stack rush",need:11,berryEvery:1,amp:73,speed:2.12,wobble:1.07},
];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function order(n){
  if(n<orders.length)return orders[n];
  return {...orders[3],name:"Midnight special",amp:Math.min(86,73+(n-3)*3),speed:Math.min(2.85,2.12+(n-3)*.13)};
}
function berry(n,layers){const every=order(n).berryEvery;return every>0&&(layers+1)%every===0;}
function cartX(t,n){const o=order(n);return 180+o.amp*Math.sin(t*o.speed)+Math.min(14,n*3)*Math.sin(t*o.speed*2.13+.8);}
function panX(t,n){return 180+110*Math.sin(1.38*t+1.07+n*.72);}
function panVelocity(t,n){return 151.8*Math.cos(1.38*t+1.07+n*.72);}
function deckY(layers){return BASE-layers*9-7;}
function impactTime(layers){return (-LAUNCH_SPEED+Math.sqrt(LAUNCH_SPEED**2-2*GRAVITY*(LAUNCH_Y-deckY(layers))))/GRAVITY;}
function lean(t,n,stack){
  const l=stack.length;
  if(!l)return 0;
  const sum=stack.reduce((a,v)=>a+v.shift,0);
  const sway=order(n).wobble*Math.sin(t*(2.6+n*.12)+l*.39)*Math.pow(l,1.12);
  return clamp(sum*.48+sway,-68,68);
}
function topX(t,n,stack){return cartX(t,n)+lean(t,n,stack);}
function prediction(t,n,stack){const dt=impactTime(stack.length),x=panX(t,n)+panVelocity(t,n)*.30*dt;
  const delta=x-topX(t+dt,n,stack);
  const radius=berry(n,stack.length)?22:30;
  return {dt,x,delta,radius,good:Math.abs(delta)<=radius,perfect:Math.abs(delta)<=8};
}
function place(t,n,stack,x){
  const d=x-topX(t,n,stack);
  const r=berry(n,stack.length)?22:30;
  if(Math.abs(d)>r)return {kind:"miss",delta:d,stack};
  const next=stack.concat({shift:clamp(d*.47,-MAX_SHIFT,MAX_SHIFT),berry:berry(n,stack.length)});
  const avg=next.reduce((s,v)=>s+v.shift,0)/next.length;
  const side=next.slice(-4).reduce((s,v)=>s+v.shift,0);
  if((next.length>=5&&Math.abs(avg)>8.8)||(next.length>=6&&Math.abs(side)>43))return {kind:"topple",delta:d,stack:next};
  return {kind:Math.abs(d)<=8?"perfect":"land",delta:d,stack:next};
}
export {WIDTH,BASE,GRAVITY,LAUNCH_Y,LAUNCH_SPEED,order,berry,cartX,panX,panVelocity,deckY,lean,topX,impactTime,prediction,place};
