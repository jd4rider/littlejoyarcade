export const clone=x=>JSON.parse(JSON.stringify(x)),opp=p=>3-p;
const D4=[[1,0],[-1,0],[0,1],[0,-1]],D8=[...D4,[1,1],[1,-1],[-1,1],[-1,-1]],HD=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
export const pos=(r,c)=>r+','+c,rc=k=>k.split(',').map(Number),add=(k,d,n=1)=>{const [r,c]=rc(k);return pos(r+d[0]*n,c+d[1]*n)};
const grid=(R,C)=>Object.fromEntries(Array.from({length:R*C},(_,i)=>[pos(Math.floor(i/C),i%C),0])),own=(s,p=s.turn)=>Object.keys(s.b).filter(k=>s.b[k]===p),vacant=s=>Object.keys(s.b).filter(k=>s.b[k]===0),empty=(s,k)=>s.b[k]===0,dirs=(k,point=true)=>point&&rc(k).reduce((a,b)=>a+b,0)%2?D4:D8;
const A=(kind,from,to,ex={})=>({kind,from,to,...ex,id:[kind,from??'',to??'',ex.variant??'',ex.i??''].join(':')}),btn=(kind,label,ex={})=>A(kind,null,null,{label,...ex});
const base=(mode,b,ex={})=>({mode,b,turn:1,winner:0,ply:0,...ex}),rows=(b,a)=>{for(let r=0;r<a.length;r++)for(let c=0;c<a[r].length;c++)b[pos(r,c)]=+a[r][c];return b};
export const boardModes=['seega','bagh','alquerque','pente','yavalath','ur','pyramid','floe','surakarta','fanorona'];
export function initBoard(mode,level=0,seed=8573){
 if(mode==='seega')return base(mode,grid(5,5),{placed:[0,0,0],quota:2,phase:'place',chain:null});
 if(mode==='bagh'){let b=grid(5,5);for(const k of ['0,0','0,4','4,0','4,4'])b[k]=2;return base(mode,b,{goats:0,caught:0})}
 if(mode==='alquerque')return base(mode,rows(grid(5,5),['22222','22222','22011','11111','11111']),{chain:null});
 if(mode==='pente')return base(mode,grid(9,9),{pairs:[0,0,0]});
 if(mode==='yavalath'){let b={};for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++)if(Math.abs(r+c)<=3)b[pos(r,c)]=0;return base(mode,b)}
 if(mode==='ur')return base(mode,{}, {pieces:[[],Array(7).fill(-1),Array(7).fill(-1)],seed:seed>>>0,roll:null,dice:[],phase:'roll'});
 if(mode==='pyramid'){let b={};for(let l=0;l<4;l++)for(let r=0;r<4-l;r++)for(let c=0;c<4-l;c++)b[l+','+r+','+c]=0;return base(mode,b,{reserve:[0,15,15],phase:'place',take:0})}
 if(mode==='floe'){let b={},fish={};for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)if(Math.abs(r+c)<=2){let k=pos(r,c);b[k]=0;fish[k]=1+(((r+2)*7+(c+2)*11+level*3+Math.abs(r+c))%3)}for(let k of ['-2,0','2,-2'])b[k]=1;for(let k of ['0,-2','0,2'])b[k]=2;return base(mode,b,{fish,score:[0,0,0],pass:0})}
 if(mode==='surakarta')return base(mode,rows(grid(6,6),['222222','222222','000000','000000','111111','111111']));
 if(mode==='fanorona')return base(mode,rows(grid(5,9),['222222222','222222222','212101212','111111111','111111111']),{chain:null,visited:[],lastDir:null});
 throw Error(mode)
}
function sandwich(b,k,p){const caps=[];for(const d of D4){let n=add(k,d);if(n!=='2,2'&&b[n]===opp(p)&&b[add(k,d,2)]===p)caps.push(n)}return caps}
function seega(s,cap=false,one=null){let a=[],p=s.turn;for(const k of one?[one]:own(s))for(const d of D4){let t=add(k,d);if(!empty(s,t))continue;let caps=sandwich({...s.b,[k]:0,[t]:p},t,p);if(!cap||caps.length)a.push(A('move',k,t,{caps}))}return a}
function jumps(s,one=null){let a=[],p=s.turn;for(const k of one?[one]:own(s))for(const d of dirs(k)){let n=add(k,d),t=add(k,d,2);if(s.b[n]===opp(p)&&empty(s,t))a.push(A('jump',k,t,{caps:[n]}))}return a}
function fan(s,one=null){let a=[],p=s.turn;for(const k of one?[one]:own(s))for(const d of dirs(k)){let t=add(k,d);if(!empty(s,t)||s.chain&&(s.visited.includes(t)||s.lastDir===d.join(',')))continue;let ap=[],wi=[],rev=d.map(v=>-v);for(let n=add(t,d);s.b[n]===opp(p);n=add(n,d))ap.push(n);for(let n=add(k,rev);s.b[n]===opp(p);n=add(n,rev))wi.push(n);if(ap.length)a.push(A('move',k,t,{variant:'approach',label:'Approach · '+ap.length+' capture',caps:ap,dir:d.join(',')}));if(wi.length)a.push(A('move',k,t,{variant:'withdraw',label:'Withdraw · '+wi.length+' capture',caps:wi,dir:d.join(',')}))}return a}
function point(s,point=true){return own(s).flatMap(k=>dirs(k,point).map(d=>add(k,d)).filter(t=>empty(s,t)).map(t=>A('move',k,t)))}
function count(s,k,p,ds){let max=1;for(const d of ds){let n=1;for(const sign of [-1,1])for(let i=1;s.b[add(k,d.map(v=>v*sign),i)]===p;i++)n++;max=Math.max(max,n)}return max}
export const urPathFor=p=>{let r=p===1?0:2;return [pos(r,3),pos(r,2),pos(r,1),pos(r,0),...Array.from({length:8},(_,i)=>pos(1,i)),pos(r,7),pos(r,6)]},rosettes=new Set([3,7,13]);
function ur(s){let d=s.roll,p=s.turn;if(!d)return [];let a=[],home=false;for(let i=0;i<7;i++){let n=s.pieces[p][i];if(n===14||n===-1&&home)continue;if(n===-1)home=true;let t=n+d;if(t>14||t<0||t!==14&&s.pieces[p].includes(t)||t===7&&s.pieces[opp(p)].includes(7))continue;a.push(A('race',n<0?'home'+p:urPathFor(p)[n],t===14?'finish'+p:urPathFor(p)[t],{i,rank:t}))}return a}
const pc=k=>k.split(',').map(Number),below=k=>{let[l,r,c]=pc(k);return l===0?[]:[[l-1,r,c],[l-1,r+1,c],[l-1,r,c+1],[l-1,r+1,c+1]].map(a=>a.join(','))};
const exposed=(s,k)=>Object.keys(s.b).filter(t=>below(t).includes(k)).every(t=>!s.b[t]),supported=(s,k)=>below(k).every(t=>s.b[t]>0);
function square(s,k,p){let[l,r,c]=pc(k);for(let y=r-1;y<=r;y++)for(let x=c-1;x<=c;x++)if([[l,y,x],[l,y+1,x],[l,y,x+1],[l,y+1,x+1]].every(v=>s.b[v.join(',')]===p))return true;return false}
function pyramid(s){let p=s.turn;if(s.phase==='take')return [...own(s).filter(k=>exposed(s,k)).map(k=>A('retrieve',k,null,{label:'Retrieve ball'})),btn('end','Done')];let a=[];for(const t of vacant(s).filter(k=>supported(s,k))){if(s.reserve[p]>0)a.push(A('place','reserve'+p,t));for(const k of own(s))if(exposed(s,k)&&pc(k)[0]<pc(t)[0]&&!below(t).includes(k))a.push(A('raise',k,t))}return a}
function floe(s,p=s.turn){let a=[];for(const k of own(s,p))for(const d of HD)for(let t=add(k,d);empty(s,t)&&s.fish[t]>0;t=add(t,d))a.push(A('sail',k,t));return a}
function suraStep(k,d){let[r,c]=rc(k),t=add(k,d),[rr,cc]=rc(t);if(rr>=0&&rr<6&&cc>=0&&cc<6)return{k:t,d,loop:false};if(d[0]&&c>=1&&c<=4){let off=c<=2?c:5-c,side=c<=2?0:5;return{k:pos(r===0?off:5-off,side),d:[0,side===0?1:-1],loop:true}}if(d[1]&&r>=1&&r<=4){let off=r<=2?r:5-r,side=r<=2?0:5;return{k:pos(side,c===0?off:5-off),d:[side===0?1:-1,0],loop:true}}return null}
function sura(s){let out=[],p=s.turn;for(const k of own(s))for(const d0 of D4){let t=k,d=d0,loop=false,seen=new Set;for(let i=0;i<100;i++){let a=suraStep(t,d);if(!a)break;t=a.k;d=a.d;loop||=a.loop;let mark=t+'|'+d+'|'+loop;if(seen.has(mark))break;seen.add(mark);if(t===k)continue;if(s.b[t]){if(loop&&s.b[t]===opp(p)&&!out.some(x=>x.from===k&&x.to===t))out.push(A('loop',k,t,{caps:[t]}));break}}}return out}
export function legalBoard(s){if(s.winner)return [];let p=s.turn,a;switch(s.mode){
 case 'seega':return s.phase==='place'?vacant(s).filter(k=>k!=='2,2').map(k=>A('place',null,k)):s.chain?[...seega(s,true,s.chain),btn('end','End capture turn')]:seega(s);
 case 'bagh':return p===1&&s.goats<20?vacant(s).map(k=>A('place',null,k)):p===1?point(s):[...point(s),...jumps(s)];
 case 'alquerque':a=jumps(s,s.chain);return a.length?a:s.chain?[]:point(s);
 case 'pente':case 'yavalath':return vacant(s).map(k=>A('place',null,k));
 case 'ur':if(s.phase==='roll')return[btn('roll','Roll dice')];a=ur(s);return a.length?a:[btn('pass','Pass turn')];
 case 'pyramid':return pyramid(s);
 case 'floe':a=floe(s);return a.length?a:[btn('pass','Pass turn')];
 case 'surakarta':return [...point(s,false),...sura(s)];
 case 'fanorona':a=fan(s,s.chain);return s.chain?[...a,btn('end','End capture turn')]:a.length?a:point(s);
 default:return[]}}
function end(s){s.turn=opp(s.turn);s.chain=null;if(s.mode==='fanorona'){s.visited=[];s.lastDir=null}}
function winAfter(s,p){let q=opp(p);if(['seega','alquerque','surakarta','fanorona'].includes(s.mode)&&s.phase!=='place'&&!own(s,q).length){s.winner=p;return}if(s.mode==='bagh'){if(s.caught>=5)s.winner=2;else if(s.turn===2&&!legalBoard(s).length)s.winner=1;else if(s.turn===1&&!legalBoard(s).length)s.winner=2;return}if(['alquerque','surakarta','fanorona','seega','pyramid'].includes(s.mode)&&s.turn!==p&&!legalBoard(s).length)s.winner=p}
export function stepBoard(old,a){let val=legalBoard(old).find(x=>x.id===a.id);if(!val)return null;a=val;let s=clone(old),p=s.turn,q=opp(p),b=s.b;s.ply++;
switch(s.mode){
case'seega':if(s.phase==='place'){b[a.to]=p;s.placed[p]++;s.quota--;if(s.placed[1]+s.placed[2]===24){s.phase='move';end(s);if(!legalBoard(s).length)s.winner=p}else if(!s.quota){s.quota=2;end(s)}return s}if(a.kind==='end'){end(s);break}b[a.from]=0;b[a.to]=p;for(const k of a.caps)b[k]=0;if(a.caps.length&&seega(s,true,a.to).length)s.chain=a.to;else end(s);break;
case'bagh':if(a.kind==='place'){b[a.to]=1;s.goats++}else{b[a.from]=0;b[a.to]=p;for(const k of a.caps||[]){b[k]=0;s.caught++}}end(s);break;
case'alquerque':b[a.from]=0;b[a.to]=p;for(const k of a.caps||[])b[k]=0;if(a.kind==='jump'&&jumps(s,a.to).length)s.chain=a.to;else end(s);break;
case'pente':b[a.to]=p;for(const d of D8){let n=add(a.to,d),n2=add(a.to,d,2),n3=add(a.to,d,3);if(b[n]===q&&b[n2]===q&&b[n3]===p){b[n]=0;b[n2]=0;s.pairs[p]++}}if(count(s,a.to,p,[[1,0],[0,1],[1,1],[1,-1]])>=5||s.pairs[p]>=5)s.winner=p;else if(!vacant(s).length)s.winner=3;else end(s);return s;
case'yavalath':b[a.to]=p;{let n=count(s,a.to,p,[[1,0],[0,1],[1,-1]]);if(n>=4)s.winner=p;else if(n===3)s.winner=q;else if(!vacant(s).length)s.winner=3;else end(s)}return s;
case'ur':if(a.kind==='roll'){s.dice=[];for(let i=0;i<4;i++){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;s.dice.push(s.seed>>>31)}s.roll=s.dice.reduce((x,y)=>x+y,0);s.phase='move';return s}if(a.kind==='pass'){s.phase='roll';s.roll=null;end(s);return s}{let t=a.rank;s.pieces[p][a.i]=t;if(t>=4&&t<=11&&t!==7){let i=s.pieces[q].indexOf(t);if(i!==-1)s.pieces[q][i]=-1}if(s.pieces[p].every(n=>n===14))s.winner=p;else if(!rosettes.has(t))end(s);s.phase='roll';s.roll=null;return s}
case'pyramid':if(a.kind==='end'){s.phase='place';s.take=0;end(s);break}if(a.kind==='retrieve'){b[a.from]=0;s.reserve[p]++;s.take--;if(!s.take){s.phase='place';end(s)}break}if(a.kind==='raise')b[a.from]=0;else s.reserve[p]--;b[a.to]=p;if(a.to==='3,0,0'){s.winner=p;return s}if(square(s,a.to,p)){s.phase='take';s.take=2}else end(s);break;
case'floe':if(a.kind==='pass'){s.pass++;if(s.pass>=2){for(const t of Object.keys(b))if(b[t]&&s.fish[t])s.score[b[t]]+=s.fish[t];s.winner=s.score[1]===s.score[2]?3:s.score[1]>s.score[2]?1:2}else end(s);return s}s.score[p]+=s.fish[a.from];s.fish[a.from]=0;b[a.from]=0;b[a.to]=p;s.pass=0;end(s);return s;
case'surakarta':b[a.from]=0;b[a.to]=p;end(s);break;
case'fanorona':if(a.kind==='end'){end(s);break}b[a.from]=0;b[a.to]=p;for(const k of a.caps||[])b[k]=0;if(a.caps?.length){s.chain=a.to;s.visited=[...s.visited,a.from];s.lastDir=a.dir;if(!fan(s,a.to).length)end(s)}else end(s);break;
}winAfter(s,p);return s}
export function boardScore(s,p){let q=opp(p);if(s.winner)return s.winner===p?1e6:s.winner===q?-1e6:0;switch(s.mode){case'pente':return(s.pairs[p]-s.pairs[q])*8+own(s,p).length-own(s,q).length;case'bagh':return p===2?s.caught*8:-s.caught*8+own(s,p).length;case'ur':return s.pieces[p].reduce((a,b)=>a+b,0)-s.pieces[q].reduce((a,b)=>a+b,0);case'pyramid':return s.reserve[p]-s.reserve[q];case'floe':return s.score[p]-s.score[q];default:return own(s,p).length-own(s,q).length}}
