import {warmth} from './engine.mjs';
import {camera,Stage,fitCanvas,vignette,smooth} from '../_cozy-depth/scene.mjs?v=1.0.0';
const W=400,H=440;
const CAM=camera({w:W,h:H,yaw:13,pitch:28,scale:35.3,cx:202,cy:282});
const PALETTES=[['#e7d2af','#c49f77','#9f7263','#b26455'],['#d8e4c7','#b8c4a3','#a17b5c','#779b82'],['#e5c8af','#c3a58b','#aa806b','#a9789f'],['#d3dce5','#a6b8c6','#8d867b','#6e95af'],['#edd3ac','#ccab7f','#a77953','#bf7754'],['#e0d6bb','#bfb298','#9a947f','#83a6a2'],['#e7c5ae','#c9a587','#a77a68','#cb8d75'],['#eadfc8','#c9c4aa','#9a917e','#8ba27a']];
function outside(s,x,y,w,h){const z=-4.43;s.plane([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],'#a3bdce');
 s.plane([[x,y,z+.007],[x+w,y,z+.007],[x+w,y+h*.44,z+.007],[x+w*.73,y+h*.81,z+.007],[x+w*.48,y+h*.36,z+.007],[x+w*.24,y+h*.7,z+.007],[x,y+h*.41,z+.007]],'#d1e4e9');
 for(let i=0;i<3;i++){let a=x+w*(.12+i*.38),b=y+h*.09,hh=.48+i%2*.17;s.plane([[a-.21,b,z+.012],[a,b+hh,z+.012],[a+.21,b,z+.012]],'#779b9f');s.plane([[a-.16,b+.22,z+.013],[a,b+hh+.16,z+.013],[a+.16,b+.22,z+.013]],'#97b7b3')}
}
function wall(s,done,pal,phase){let col=done?pal[0]:'#83949f',trim=done?pal[1]:'#596b74',x=-5.25,cut1=-3.91,cut2=-1.62;
 // Structural panels surround a genuine open section and window aperture.
 s.box(x,0,-4.23,cut1-x,4.8,.26,col);s.box(cut2,0,-4.23,1.04-cut2,4.8,.26,col);s.box(cut1,0,-4.23,cut2-cut1,2.04,.26,col);s.box(cut1,4.37,-4.23,cut2-cut1,.43,.26,col);
 outside(s,cut1,2.04,cut2-cut1,2.33);
 const density=done?phase:0;
 if(density>=.99){s.box(cut1,2.04,-4.22,cut2-cut1,2.33,.25,col);s.box(-3.63,3.51,-3.94,1.6,.075,.09,trim);s.box(-3.63,2.98,-3.94,1.6,.075,.09,trim);s.box(-3.63,3.05,-3.94,.075,.46,.09,trim);s.box(-2.1,3.05,-3.94,.075,.46,.09,trim);s.plane([[-3.54,3.07,-3.84],[-2.13,3.07,-3.84],[-2.13,3.48,-3.84],[-3.54,3.48,-3.84]],'#b3c2aa');s.plane([[-3.53,3.07,-3.83],[-2.14,3.07,-3.83],[-2.14,3.23,-3.83],[-2.51,3.39,-3.83],[-2.85,3.22,-3.83],[-3.15,3.45,-3.83],[-3.53,3.21,-3.83]],'#759b80')}
 else{
   for(let row=0;row<9;row++){for(let n=0;n<4;n++){let bx=cut1+n*.59+(row%2)*.16,bw=Math.min(.56,cut2-bx);if(bw<=0)continue;let edge=n===0||n===3||row===0||row===8,filled=(row*4+n)/36<density;if(edge||filled){let y=2.04+row*.255+(filled&&!edge?(1-density)*.15:0);s.box(bx,y,-4.12,bw,.23,.19,['#a6968d','#ab9180','#bfaa96'][(n+row)%3])}}}
 }
 // Frame the window recess; open left cutaway with panel seams.
 s.box(1.04,0,-4.23,3.23,2.08,.26,col);s.box(1.04,4.13,-4.23,3.23,.67,.26,col);s.box(4.27,0,-4.23,.99,4.8,.26,col);
 outside(s,1.05,2.08,3.22,2.05);
 s.box(-5.44,0,-4.03,.2,4.8,3.5,col);
 s.box(-5.25,.02,-3.95,10.51,.17,.10,trim);s.box(-5.25,4.66,-3.95,10.51,.15,.12,trim);
 s.box(-5.2,.02,-3.91,.12,.17,3.38,trim);
 if(!done){s.line([-.9,3.46,-3.94],[-.45,2.77,-3.94],'#536872',2.2);s.line([-.45,2.77,-3.94],[-.2,2.29,-3.94],'#536872',1.6)}
}
function windowFrame(s,done,p){const x=1.04,y=2.07,w=3.23,h=2.06,z=-3.86,wood=done?'#b68e64':'#8e837a';s.box(x-.1,y-.07,z,w+.2,.14,.32,wood);s.box(x-.1,y+h-.04,z,w+.2,.13,.21,wood);s.box(x-.08,y,z,.14,h,.18,wood);s.box(x+w-.02,y,z,.14,h,.18,wood);
 if(done){let dy=(1-p)*.68;for(let j=0;j<2;j++){let xx=x+j*w/2+.08;s.plane([[xx,y+.08+dy,z+.09],[xx+w/2-.12,y+.08+dy,z+.09],[xx+w/2-.12,y+h-.08+dy,z+.09],[xx,y+h-.08+dy,z+.09]],'#d7f1f24b');s.line([xx+.12,y+h-.16+dy,z+.11],[xx+.78,y+.52+dy,z+.11],'#fff8e880',1.3)}
   s.box(x+w/2-.06,y+dy,z+.05,.12,h,.16,wood);s.box(x,y+h*.51+dy,z+.05,w,.11,.16,wood);s.box(x-.19,y-.19,z+.06,w+.35,.13,.47,wood);
   for(let side of [x-.29,x+w-.07]){s.box(side,y+.18,z+.24,.38,h+.02,.11,'#ad786f');s.line([side+.12,y+.18,z+.36],[side+.12,y+h+.19,z+.36],'#c19288',1.2)}
 }else{let xx=x+.03;s.plane([[xx,y+h-.03,z+.11],[xx+.78,y+h-.03,z+.11],[xx+.34,y+h-.61,z+.11],[xx+.53,y+.86,z+.11],[xx,y+.63,z+.11]],'#c0d9e27d','#d5e8ea');s.plane([[x+w,y+.03,z+.11],[x+w-.89,y+.03,z+.11],[x+w-.40,y+.58,z+.11],[x+w-.77,y+.9,z+.11],[x+w,y+h*.57,z+.11]],'#c0d9e267','#d5e8ea');s.line([x+w*.47,y+h,z+.11],[x+w*.47,y+h*.53,z+.11],'#8e837a',4)}
}
function hearth(s,done,p,t){const x=-4.36,y=0,z=-.54,w=2.16,d=1.08;let col=done?'#c78e69':'#929da2',stone=done?'#957659':'#77898f';s.shadow(x+w*.5,z+d*.65,1.28,.88,.26);
 s.box(x-.13,0,z-.06,w+.26,.17,d+.27,stone);s.box(x+.1,.17,z+.10,w-.2,1.85,.23,done?'#583e36':'#40535a');
 const rows=8,ph=Math.max(.08,p);
 for(let i=0;i<rows;i++){let h=.25,by=.16+i*h;if(done&&p<.99)by-=.3*(1-ph)*(1-i/rows);if(done&&i/rows>ph+.12)continue;for(let j of [0,1])s.box(x+j*(w-.40),by,z+.12,.40,.23,d-.1,col);
  if(i>=5)s.box(x+.4,by,z+.12,w-.8,.23,d-.1,col)}
 s.box(x-.15,done?2.14-(1-ph)*.5:2.14,z-.09,w+.3,.17,d+.24,stone);
 s.box(x+.50,.21,z+.31,w-1.0,.10,.69,done?'#564638':'#aebfc5');
 if(done&&p>.55){const flameScale=Math.min(1,(p-.55)*3),zz=z+d+.035;for(let i=0;i<2;i++)s.box(x+.61,.25+i*.06,z+.35+i*.2,.95,.13,.18,'#79513b');let wave=Math.sin(t*.007)*.10;s.plane([[x+.54,.24,zz],[x+.63,.58,zz],[x+.91,.93*flameScale+.24,zz],[x+1.07+wave,1.31*flameScale+.24,zz],[x+1.27,.82*flameScale+.24,zz],[x+1.66,.24,zz]],'#e58a53');s.plane([[x+.76,.27,zz+.01],[x+.93,.53,zz+.01],[x+1.08-wave,.83*flameScale+.27,zz+.01],[x+1.34,.27,zz+.01 ]],'#ffdb82');s.plane([[x+.96,.28,zz+.022],[x+1.08,.56,zz+.022],[x+1.19,.28,zz+.022]],'#fff6b8')}
 if(!done){s.box(x+.48,.22,z+d+.02,.66,.13,.32,'#dce9ed');s.box(x-.14,1.23,z+d-.22,.28,.25,.27,'#5f747c')}
}
function bed(s,done,p,pal){const x=1.79,z=-.03,w=2.63,d=3.18,base=done?'#ac7d54':'#839398',mattress=done?'#fff1d7':'#adc0c7';s.shadow(x+w*.55,z+d*.55,1.54,1.73,.23);
 s.box(x,0,z,w,.43,d,base);for(let X of [x+.12,x+w-.28])for(let Z of [z+.13,z+d-.28])s.box(X,0,Z,.24,.68,.24,base);
 s.box(x,.40,z,w,.48,d,mattress);s.box(x-.05,.28,z-.05,w+.10,1.43,.21,base);s.box(x+.13,.77,z+.18,w-.26,.15,.70,done?'#f6dfb4':'#9fb3ba');
 for(let i=0;i<2;i++){let xx=x+.18+i*(w/2);s.box(xx,.88,z+.29,w/2-.29,.16,.63,done?'#fff0d4':'#c6d4d9');s.ball(xx+.24,.95,z+.44,.12,done?'#fff0d4':'#c0d1d5')}
 let blanketD=done?Math.max(.12,(d-1.10)*p):d-1.1;s.box(x+.03,.88,z+1.08,w-.06,.11,blanketD,done?pal[3]:'#a9b7ba');
 if(done){for(let i=0;i<3;i++){let zz=z+1.25+i*.59;if(zz<z+1.08+blanketD-.04)s.line([x+.11,.995,zz],[x+w-.11,.995,zz],'#f3d2bc80',1.5)}for(let j=0;j<3;j++)s.line([x+.45+j*.72,.994,z+1.15],[x+.45+j*.72,.994,z+1.04+blanketD],'#f6d2bd80',1.2);
  s.box(x+.03,.68,z+1.08+blanketD-.10,w-.06,.20,.11,pal[3]);}
 else{for(let i=0;i<3;i++)s.plane([[x+.25+i*.72,1.0,z+1.22],[x+.62+i*.72,1.0,z+1.39],[x+.44+i*.72,1.0,z+1.86]],'#d4e2e7')}
}
function guest(s,x,z,size,child,cozy,t){const u=size,drift=cozy?0:Math.sin(t/170+x)*.026;let XX=x+drift,color=child?'#b98f9d':'#b58d66',hat=child?'#8bac9f':'#a58876';s.shadow(x,z,.54*u,.42*u,.19);
 for(let side of [-1,1]){s.box(XX+side*.18*u-.1*u,.00,z-.12*u,.23*u,.15*u,.34*u,'#806d55');s.box(XX+side*.18*u-.08*u,.14*u,z-.08*u,.18*u,.4*u,.22*u,'#67838a')}
 s.cylinder(XX,.49*u,z,.41*u,.88*u,color);s.ball(XX,1.24*u,z,.37*u,color);s.ball(XX,1.70*u,z,.37*u,'#e7ba92',{eye:true});s.cylinder(XX,1.93*u,z,.36*u,.18*u,hat);s.cylinder(XX,1.88*u,z,.40*u,.07*u,hat);
 let l=s.p([XX-.37*u,1.19*u,z]),r=s.p([XX+.37*u,1.19*u,z]);for(let side of [-1,1]){let ex=cozy?XX+side*.48*u:XX+side*.13*u,ey=cozy?.64*u:.94*u,ez=cozy?z:z+.36*u;s.line([XX+side*.33*u,1.12*u,z],[ex,ey,ez],color,8*u);s.ball(ex,ey,ez,.105*u,'#ebc29e')}
 s.cylinder(XX,1.30*u,z,.34*u,.1*u,child?'#9f7d91':'#657a77');
}
export function drawDepth(ctx,cv,state,t,particles=true,animation=null){if(!fitCanvas(cv,ctx,W,H))return;let c=ctx,s=new Stage(c,CAM),pal=PALETTES[state.index%8],warm=warmth(state),cold=warm<60,done=state.done;
 const phase=k=>done[k]?animation?.key===k?smooth((t-animation.start)/850):1:0;
 let sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,cold?'#53798d':'#9fbbbb');sky.addColorStop(1,cold?'#8ca8b4':'#c8b99d');c.fillStyle=sky;c.fillRect(0,0,W,H);
 // Floor plane, separate board strips and beveled cutaway foundation.
 s.box(-5.36,-.23,-4.26,10.72,.21,9.17,cold?'#6c838e':'#9b7e63');s.flush();
 s.plane([[-5.25,0,-4.22],[5.25,0,-4.22],[5.25,0,4.8],[-5.25,0,4.8]],cold?'#a9b4b6':'#c4a47b');s.flush();
 for(let z=-4;z<4.8;z+=.53)s.line([-5.25,.005,z],[5.25,.005,z],cold?'#879aab':'#9f7756',.85);
 for(let z=-4;z<4.7;z+=.53)for(let x=-4.8+(Math.round((z+4)*2)%2)*.6;x<5;x+=2.1)s.line([x,.007,z],[x,.007,z+.53],cold?'#97a9b6':'#a68460',.7);
 s.flush();
 wall(s,done.wall,pal,phase('wall'));s.flush();windowFrame(s,done.window,phase('window'));
 // Furniture rests on the same real floor geometry.
 if(done.bed){s.plane([[-1.63,.012,1.92],[1.18,.012,1.92],[1.18,.012,4.04],[-1.63,.012,4.04]],pal[3]);for(let i=0;i<5;i++)s.line([-1.51,.018,2.03+i*.42],[1.06,.018,2.03+i*.42],'#f1d6aa90',1.6)}
 if(!done.wall||!done.window)for(let i=0;i<10;i++){let x=-4.9+(i*1.73)%9.6,z=1.0+(i*.87)%3.25;s.plane([[x,.011,z],[x+.35,.011,z-.09],[x+.49,.011,z+.13],[x+.17,.011,z+.25]],'#dbeaf1a9')}
 hearth(s,done.hearth,phase('hearth'),particles?t:0);
 if(done.hearth){s.box(-4.93,0,.96,.53,.26,.67,'#b78c5d');for(let i=0;i<3;i++)s.box(-4.87,.21+i*.095,1.01,.37,.085,.5,'#9b704c')}
 if(done.window){s.cylinder(4.6,0,-2.75,.32,.55,'#b98262');s.cylinder(4.6,.53,-2.75,.36,.10,'#d4a282');for(let i=0;i<5;i++)s.ball(4.6+Math.cos(i)*.16,.81+Math.sin(i*2)*.16,-2.75+Math.sin(i)*.18,.2,'#789f73')}
 bed(s,done.bed,phase('bed'),pal);
 guest(s,-.66,2.12,1.10,false,warm>=60,particles?t:0);guest(s,.61,2.75,.82,true,warm>=60,particles?t:0);s.flush();
 // Lighting is tied to the actual repaired fireplace and newly restored room.
 if(done.hearth){let at=s.p([-3.25,.71,.65]),g=c.createRadialGradient(at.x,at.y,3,at.x,at.y,218);g.addColorStop(0,'rgba(255,185,103,'+(.19*phase('hearth'))+')');g.addColorStop(1,'#ffce6600');c.fillStyle=g;c.fillRect(0,0,W,H)}
 if(cold&&particles){for(let i=0;i<28;i++){let x=(i*67+t*.023*(i%3+1))%W,y=(i*43+t*.042*(i%2+1))%H;c.beginPath();c.arc(x,y,i%4===0?1.8:1.1,0,7);c.fillStyle='#f4ffffba';c.fill()}}
 if(warm===100){let g=c.createRadialGradient(W*.43,H*.54,12,W*.45,H*.54,250);g.addColorStop(0,'#ffd69b15');g.addColorStop(1,'#ffc96b00');c.fillStyle=g;c.fillRect(0,0,W,H)}
 vignette(c,W,H,'#ffffff00',cold?'#25485c25':'#77553e1b');
}
