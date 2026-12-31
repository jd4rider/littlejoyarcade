// Dimensionally shaded local material illustrations. A higher merge tier is
// physically a larger stack/kit, never merely a different emoji.
const faces=(x,y,w,h,d,top,front,side)=>'<path d="M'+x+' '+y+'l'+d+' -'+d/2+' '+w+' 0 -'+d+' '+d/2+'Z" fill="'+top+'"/><path d="M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z" fill="'+front+'"/><path d="M'+(x+w)+' '+y+'l'+d+' -'+d/2+'v'+h+'l-'+d+' '+d/2+'Z" fill="'+side+'"/>';
const line=(d,c='#705746',w=2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
export function materialArt(type,tier){let s='<ellipse cx="41" cy="66" rx="32" ry="5" fill="#3b34284d"/>',n=Math.max(1,Math.min(5,Number(tier)||1));
 if(type==='brick'){for(let j=0;j<n;j++){let x=j%2?14:10,y=51-j*9;s+=faces(x,y,42,9,13,'#f0bb98','#c98468','#a45f50')+line('M'+(x+3)+' '+(y+2)+'h36','#f4c6a4',1.2)}}
 else if(type==='wood'){for(let j=0;j<n;j++){let y=52-j*9,x=13+j%2*3;s+=faces(x,y,44,8,13,'#dfbd82','#bf945b','#98754d')+'<ellipse cx="'+(x+44)+'" cy="'+(y+4)+'" rx="7" ry="4.8" fill="#debf8c"/><ellipse cx="'+(x+44)+'" cy="'+(y+4)+'" rx="3" ry="2" fill="none" stroke="#92704c"/>'+line('M'+(x+4)+' '+(y+2)+'h35','#edd2a3',1.3)}}
 else if(type==='fabric'){for(let j=0;j<n;j++){let x=12+j%2*4,y=50-j*8;s+=faces(x,y,45,9,13,['#f2cddd','#ecd4e6','#c8d8d5'][j%3],['#c091a9','#ae91b3','#8eaaa6'][j%3],['#a97994','#897699','#75918b'][j%3])+line('M'+(x+7)+' '+(y+2)+'h31','#fff0de',1.2)}}
 else {for(let j=0;j<n+1;j++){let x=10+j*6,y=53-j*6;s+=line('M'+x+' '+y+'l29 -19','#88634a',7)+line('M'+x+' '+(y-2)+'l29 -19','#be9463',3)}if(n>=3)s+='<path d="M27 45q-7-14 9-26 0-5 8-11 0 13 7 18 10 13-4 22Z" fill="#eb8e53"/><path d="M37 45q-2-10 7-21 9 16 1 21Z" fill="#f9d581"/>'}
 if(n>=4){s+=faces(9,49,49,14,14,'#e3b97955','#a47a5366','#735b4266')+line('M13 52h43m-39 0v10m34-10v10','#e3b981',2)}
 return '<svg class="material-object" viewBox="0 0 84 76" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>'
}
