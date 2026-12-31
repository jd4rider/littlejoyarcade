// Software projection of a unit sphere. The front hemisphere's true 3D
// surface normal (nx, ny, nz) supplies diffuse light, material-dependent
// specular highlights, grazing light and spherical texture coordinates.
// The resulting sprite is cached. Matter still owns all 2D collision shapes.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mixes=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const palette=[[231,121,21],[64,160,62],[170,113,54],[230,190,34],[138,63,135],[215,42,40]];
const L=[-.49,-.57,.66],length=Math.hypot(...L);for(let i=0;i<3;i++)L[i]/=length;
const H=[L[0],L[1],L[2]+1],lh=Math.hypot(...H);for(let i=0;i<3;i++)H[i]/=lh;
const hash=(x,y,t)=>{let n=Math.imul(x+32768,0x45d9f3b)^Math.imul(y+32768,0x119de1f3)^Math.imul(t+1,0x27d4eb2d);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;}
export function sphericalMaterial(type,nx,ny,nz){
 const lon=Math.atan2(nx,nz),lat=Math.asin(clamp(ny,-1,1)),u=Math.round(lon*185),v=Math.round(lat*185);
 const grain=hash(u,v,type),broad=Math.sin(lon*9+Math.sin(lat*7)*.6)*Math.cos(lat*8-lon*2),pores=hash(Math.round(lon*128),Math.round(lat*128),type);
 let color=palette[type],rough=[23,39,10,17,48,62][type],spec=[.44,.64,.11,.28,.66,.74][type],texture=1;
 if(type===1){const zebra=Math.sin(lon*15.7+Math.sin(lat*5.3)*.28+Math.sin(lat*17)*.075),t=clamp((zebra+.15)*3.2,0,1);color=mixes([12,63,38],[101,183,57],t);texture=.95+.10*grain+.04*broad}
 else if(type===5){const blush=clamp(.22+Math.sin(lon*2.9+lat*2.3)*.20+broad*.08+Math.max(0,-ny-.15)*.22,0,.62);color=mixes([197,29,40],[244,165,63],blush);texture=.97+.065*grain+(pores>.964?.16:0)}
 else if(type===2){texture=.82+.28*grain+.10*broad;const hair=hash(Math.round(lon*190),Math.round(lat*180),type);if(hair>.965)texture*=.72}
 else if(type===4){const bloom=.13+.14*(.5+.5*broad);color=mixes(color,[177,165,205],bloom);texture=.97+.06*grain}
 else{texture=.94+.08*broad+.10*grain-(pores<.10?.12:0)}
 const diffuse=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]),shine=Math.pow(Math.max(0,nx*H[0]+ny*H[1]+nz*H[2]),rough)*spec;
 const broadShine=Math.pow(Math.max(0,nx*H[0]+ny*H[1]+nz*H[2]),7)*spec*.16;
 const rim=Math.pow(1-nz,2.5)*Math.max(0,nx*.6+ny*.12+.35)*.22,ambient=.34+diffuse*.83;
 return color.map((c,i)=>clamp(Math.round(c*ambient*texture+(shine+broadShine)*[255,242,215][i]+rim*[104,148,200][i]),0,255));
}
export function paintSphere(ctx,type,size=256,radius=122){
 const image=ctx.createImageData(size,size),data=image.data,mid=size/2;
 for(let py=0;py<size;py++)for(let px=0;px<size;px++){
  const nx=(px+.5-mid)/radius,ny=(py+.5-mid)/radius,d2=nx*nx+ny*ny;if(d2>1)continue;
  const nz=Math.sqrt(Math.max(0,1-d2)),rgb=sphericalMaterial(type,nx,ny,nz),i=(py*size+px)*4;
  data[i]=rgb[0];data[i+1]=rgb[1];data[i+2]=rgb[2];data[i+3]=Math.round(clamp((1-Math.sqrt(d2))*radius+.45,0,1)*255);
 }
 ctx.putImageData(image,0,0);
}
