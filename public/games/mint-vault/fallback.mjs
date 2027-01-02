import {NOTES,TRAYS,CAP,mergeable,runLength} from './engine.mjs';
export function makeFallback(canvas,overlay,themeIndex){
 const ctx=canvas.getContext('2d'),colors=['#e5edf2','#c6efe7','#f8d9e9','#d4e1fb','#ffe8c0','#e0e8e6','#e9defa','#bccff1'];
 let state=null,selected=-1,hint=null,w=1,h=1,scale=1,ox=0,oy=0;
 const rect=(x,y,a,b,r,color,stroke)=>{ctx.beginPath();ctx.roundRect(x,y,a,b,r);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.065;ctx.stroke()}};
 const pos=i=>[-2.92+(i%5)*1.57,-4.35+Math.floor(i/5)*2.9];
 function bill(c,x,z){const n=NOTES[c];rect(x-.65,z-.485,1.3,.97,.10,n.deep);rect(x-.60,z-.46,1.2,.89,.09,n.face);rect(x-.42,z-.30,.84,.56,.09,'#fff5df');ctx.beginPath();ctx.arc(x,z-.01,.29,0,Math.PI*2);ctx.fillStyle=n.edge;ctx.fill();ctx.font='900 .47px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=.055;ctx.strokeStyle=n.deep;ctx.strokeText(n.value,x,z);ctx.fillStyle='white';ctx.fillText(n.value,x,z)}
 function paint(){if(!state)return;ctx.setTransform(devicePixelRatio||1,0,0,devicePixelRatio||1,0,0);ctx.fillStyle=colors[themeIndex%colors.length];ctx.fillRect(0,0,w,h);ctx.translate(ox,oy);ctx.scale(scale,scale);
 rect(-5.67,-5.78,9.56,11.75,.4,'#93a2b4');rect(-5.67,-5.95,9.56,11.73,.4,'#f1f6fd');
 for(let i=0;i<TRAYS;i++){const [x,z]=pos(i),a=state.trays[i],active=i===selected,hilite=hint?.from===i||hint?.to===i;rect(x-.75,z-1.30,1.50,2.73,.20,'#a1adb9');rect(x-.75,z-1.35,1.50,2.73,.20,active?'#20c8ee':hilite?'#ffc24f':mergeable(a)?'#72dc92':'#fff');rect(x-.64,z-1.22,1.28,2.47,.16,'#ccd6e1');for(let j=0;j<11;j++)rect(x-.59,z-1.08+j*.21,1.18,.08,.04,'#e9f0f8');for(let j=0;j<a.length;j++)bill(a[j],x,z-.84+j*.415-(active&&j>=a.length-runLength(a)?.06:0))}
 rect(-5.52,-5.58,1.50,11.15,.18,'#f7fcff');rect(-5.41,-5.47,1.28,10.92,.14,'#bfcbd8');for(let j=0;j<51;j++)rect(-5.36,-5.33+j*.21,1.18,.08,.04,'#e9eff6');
 const flat=state.reserve.flat(),len=flat.length;for(let i=0;i<len;i++)bill(flat[len-i-1],-4.77,-5.12+i*Math.min(.67,8.8/Math.max(1,len-1)));
 rect(-5.41,4.48,1.28,.87,.14,'#b42f49');rect(-5.42,4.25,1.30,.49,.10,'#e84659');for(let x of [-5.13,-4.46])rect(x,4.28,.14,.9,.04,'#ffca39');rect(-4.92,4.67,.30,.28,.05,'#ffd76e');ctx.setTransform(1,0,0,1,0,0)
 }
 function size(){w=canvas.clientWidth;h=canvas.clientHeight;const dpr=devicePixelRatio||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);scale=Math.min(w/10.0,h/12.1);ox=w/2+.85*scale;oy=h/2;for(let i=0;i<TRAYS;i++){const [x,y]=pos(i);overlay(i,{x:ox+(x-.75)*scale,y:oy+(y-1.35)*scale,w:1.5*scale,h:2.7*scale,cx:ox+x*scale,cy:oy+y*scale})}overlay(-1,{x:ox-5.53*scale,y:oy-5.58*scale,w:1.52*scale,h:9.93*scale});paint()}
 const ro=new ResizeObserver(size);ro.observe(canvas);size();
 return {draw(s,sel=-1,hi=null){state=s;selected=sel;hint=hi;paint()},animate(_before,after){state=after;selected=-1;hint=null;paint();return Promise.resolve()},resize:size,dispose(){ro.disconnect()}}
}
