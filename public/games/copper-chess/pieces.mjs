import {chessSprites} from './sprites-3d.mjs?v=1.2.0';
// Original turned, carved 3D piece meshes. Rendered offline, not live WebGL.
// Exactly the same model index, side and accessibility semantics as before.
const NS='http://www.w3.org/2000/svg';
const shadow=side=>side==='white'?'#54392440':'#1810197d';
export function pieceSvg(kind,side){
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','piece '+side);
 const url=chessSprites[(side==='white'?0:6)+kind-1];
 if(!url)return svg;
 svg.innerHTML='<ellipse cx="50" cy="87" rx="33" ry="7" fill="'+shadow(side)+'" stroke="none"/><image x="0" y="-2" width="100" height="100" preserveAspectRatio="xMidYMid meet" href="'+url+'"/>';
 return svg;
}
