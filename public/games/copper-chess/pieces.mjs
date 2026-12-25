// Original scalable vector pieces. Both teams have explicit high-contrast fill and outline,
// so the browser's emoji/font rendering cannot turn ivory pieces into identical black glyphs.
const NS='http://www.w3.org/2000/svg';
const shapes={
 1:'<circle cx="24" cy="13" r="6.5"/><path d="M19 19h10l2 9 5 6v4H12v-4l5-6z"/><path d="M11 38h26v4H11z"/>',
 2:'<path d="M13 33c3-9 11-10 15-19l-8 4-7-3 4-7 9 1 4-5 5 12c5 10 4 15-1 21H13z"/><circle cx="25" cy="13" r="1.4" fill="var(--detail)" stroke="none"/><path d="M12 38h26v4H12z"/>',
 3:'<path d="M23 5c-3 6-11 11-11 18 0 5 4 8 11 8s13-4 13-9c0-6-8-11-11-17z"/><path d="M28 11l-6 9" fill="none" stroke="var(--detail)" stroke-width="2.4"/><path d="M19 30h10l3 6h4v6H12v-6h4z"/>',
 4:'<path d="M10 7h7v7h4V7h6v7h4V7h7v14l-5 4v8l4 5v4H11v-4l4-5v-8l-5-4z"/><path d="M13 21h22M16 33h16M11 38h26" fill="none" stroke="var(--detail)"/>',
 5:'<path d="M10 14l9 10 5-16 5 16 9-10-5 19-3 3H18l-3-3z"/><circle cx="10" cy="12" r="3"/><circle cx="24" cy="7" r="3"/><circle cx="38" cy="12" r="3"/><path d="M13 36h22l3 5H10z"/>',
 6:'<path d="M24 3v13m-6-8h12" fill="none" stroke-width="3.2"/><path d="M24 16c-13-9-22 4-8 13l3 5h10l3-5c14-9 5-22-8-13z"/><path d="M18 29h12M13 36h22l3 5H10z"/>'
};
export function pieceSvg(kind,side){
 const svg=document.createElementNS(NS,'svg');
 svg.setAttribute('viewBox','0 0 48 48');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('class','piece '+side);
 svg.innerHTML=shapes[kind]||'';
 return svg;
}
