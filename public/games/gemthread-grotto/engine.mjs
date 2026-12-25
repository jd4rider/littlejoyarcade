// Gemthread Grotto — original odd-row hex chain puzzle.
// Each committed move is deterministic: chain, burst reaction, gravity,
// seeded refill, then moved-gem straight-line cascades.
export const COLS=5,ROWS=6,SIZE=COLS*ROWS,COLORS=['R','G','B','Y','P'],WILD='W',SAVE='lja:gemthread-grotto:v1';
export const colorNames={R:'Ruby',G:'Jade',B:'Sapphire',Y:'Amber',P:'Amethyst',W:'Opal'};
export const LEVELS=[
 {name:'First Spark',board:['RRRBG','RBGYP','GBYPR','BPYRG','YRGGB','PBRYP'],goal:{collect:{R:4}},moves:3,seed:11,tip:'Link at least three matching gems.'},
 {name:'Twin Colors',board:['RRGBP','RGBBP','YGBPR','PYRBG','BGYRP','PGRYB'],goal:{collect:{R:6,B:6}},moves:4,seed:17,tip:'Collect both named colors.'},
 {name:'Glacier Vein',board:['RRGBY','RRGBP','YGBPR','PGRBY','BRYPG','YGPBR'],ice:{0:1,1:1,5:1,6:1},goal:{collect:{R:6},clearIce:true},moves:4,seed:29,tip:'Clear gems on ice to crack it.'},
 {name:'Opal Bend',board:['RWBGP','BWRYP','GGRPB','GYBRP','RYGBP','PBRGY'],goal:{collect:{R:6,G:6}},moves:5,seed:31,tip:'White opals link with any one color.'},
 {name:'Starfire',board:['rRBGY','RBGYP','GBYPR','BPYRG','YRGGB','PBRYP'],ice:{1:1,5:1,6:1},goal:{collect:{R:6,B:4},clearIce:true,bursts:1},moves:4,seed:43,tip:'Star gems clear their six neighbors.'},
 {name:'Long Route',board:['RRRGP','RRRBY','BYGPR','GPRBY','YBRPG','PGYBR'],goal:{collect:{R:8,G:3},bursts:1},moves:5,seed:47,tip:'A chain of six or more bursts at its end.'},
 {name:'Layered Ice',board:['RRGBY','RRGBP','YGBPR','PGRBY','BRYPG','YGPBR'],ice:{0:2,1:1,5:1},goal:{clearIce:true,collect:{R:8,G:3}},moves:5,seed:59,feed:'RRRRGGBBYYPP',tip:'Double ice needs two separate clears.'},
 {name:'Amethyst Deep',board:['PPBGR','PPPYG','RYBGP','BGYRP','YRGBG','PBYRG'],goal:{collect:{P:5,G:3}},moves:4,seed:61,tip:'Choose the long violet branch carefully.'},
 {name:'Cascade Well',board:['RRRGP','GGBBY','BYGPR','GPRBY','YBRPG','PGYBR'],goal:{collect:{R:6,B:6},cascades:2},moves:5,seed:73,feed:'BBBYYRGPG',tip:'Falling gems may align into automatic cascades.'},
 {name:'Crossfire Stars',board:['rRBGY','RrBYP','GBYPR','BPYRG','YRGGB','PBRYP'],ice:{1:1,5:1,6:1,7:1},goal:{collect:{R:7,B:8},clearIce:true,bursts:2},moves:5,seed:89,tip:'One star burst can trigger another star.'},
 {name:'Opal Quarry',board:['RWWBG','RWBBP','GPBPR','YGRBP','BYPGR','PGRYB'],goal:{collect:{R:8,B:8}},moves:5,seed:97,tip:'Plan which color travels through opal junctions.'},
 {name:'Crown Vault',board:['rRRBG','RWBbP','GGBPR','PGYBY','BRYPG','YGPBR'],ice:{0:2,1:1,6:1},goal:{collect:{R:12,B:10,P:6},clearIce:true,bursts:1,cascades:1},moves:7,seed:113,feed:'RRRBBBYYGGPPRRGGBB',tip:'Combine color goals, ice, stars and cascades.'}
];
const clone=x=>JSON.parse(JSON.stringify(x));
const mod=(x,n)=>((x%n)+n)%n;
export function xy(i){return {r:Math.floor(i/COLS),c:i%COLS}}
export function axial(i){let {r,c}=xy(i);return {q:c-(r-(r&1))/2,r}}
function fromAxial(q,r){let c=q+(r-(r&1))/2;return r>=0&&r<ROWS&&c>=0&&c<COLS?r*COLS+c:-1}
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]];
export function neighbors(i){if(!Number.isInteger(i)||i<0||i>=SIZE)return [];let {q,r}=axial(i);return dirs.map(([a,b])=>fromAxial(q+a,r+b)).filter(j=>j>=0)}
export const adjacent=(a,b)=>neighbors(a).includes(b);
export function pathColor(board,path){let colors=new Set(path.map(i=>board[i]?.color).filter(c=>c&&c!==WILD));return colors.size===1?[...colors][0]:colors.size===0?WILD:null}
export function validPrefix(board,path){return Array.isArray(path)&&path.length>0&&new Set(path).size===path.length&&path.every((i,j)=>Number.isInteger(i)&&i>=0&&i<SIZE&&!!board[i]&&(!j||adjacent(path[j-1],i)))&&pathColor(board,path)!==null}
export function validPath(board,path){return path.length>=3&&validPrefix(board,path)&&pathColor(board,path)!==WILD}
export function appendPath(board,path,i){if(i<0||i>=SIZE||!board[i])return path;if(path.at(-1)===i)return path;if(path.length>1&&path.at(-2)===i)return path.slice(0,-1);const next=[...path,i];return validPrefix(board,next)?next:path}
function token(t,id){let color=t.toUpperCase();if(![...COLORS,WILD].includes(color))throw Error('invalid gem '+t);return {id,color,star:t!==color}}
function stateFromLevel(l,level=-1){if(!l||l.board.length!==ROWS||l.board.some(r=>r.length!==COLS))throw Error('bad level');let id=0,board=l.board.flatMap(r=>[...r].map(t=>token(t,id++)));let ice=Array(SIZE).fill(0);for(let [k,v]of Object.entries(l.ice||{}))ice[+k]=v;return {level,board,ice,seed:l.seed>>>0,feedAt:0,nextId:id,movesLeft:l.moves,counts:Object.fromEntries(COLORS.map(c=>[c,0])),bursts:0,cascades:0,status:'playing',movesUsed:0,...(level===-1?{spec:l,history:[]}:{})}}
export function createState(level=0){return stateFromLevel(LEVELS[level],level)}
export const stateLevel=s=>s.spec??LEVELS[s.level];
function nextGem(s){let l=stateLevel(s),t;if(l.feed&&s.feedAt<l.feed.length)t=l.feed[s.feedAt++];else{s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;t=COLORS[(s.seed>>>16)%COLORS.length]}return token(t,s.nextId++)}
export function achieved(s){const g=stateLevel(s).goal;return Object.entries(g.collect||{}).every(([k,v])=>s.counts[k]>=v)&&(!g.clearIce||s.ice.every(v=>v===0))&&s.bursts>=(g.bursts||0)&&s.cascades>=(g.cascades||0)}
export function goalRemaining(s){const g=stateLevel(s).goal;return Object.entries(g.collect||{}).reduce((a,[k,v])=>a+Math.max(0,v-s.counts[k]),0)+(g.clearIce?s.ice.reduce((a,b)=>a+b,0)*2:0)+Math.max(0,(g.bursts||0)-s.bursts)*3+Math.max(0,(g.cascades||0)-s.cascades)*3}
function removeWave(s,indices,forcedBurst=-1){const q=[...new Set(indices)],seen=new Set(q),bursted=new Set(),removed=[];for(let k=0;k<q.length;k++){let i=q[k],g=s.board[i];if(!g)continue;if((g.star||i===forcedBurst)&&!bursted.has(i)){bursted.add(i);s.bursts++;for(let j of neighbors(i))if(s.board[j]&&!seen.has(j)){seen.add(j);q.push(j)}}}
 for(let i of q){let g=s.board[i];if(!g)continue;removed.push({i,color:g.color,star:g.star});if(g.color!==WILD)s.counts[g.color]++;if(s.ice[i]>0)s.ice[i]--;s.board[i]=null}
 return {removed,bursts:[...bursted]}
}
// Gravity uses vertical columns in screen-space odd-row layout: each stone
// keeps its column, and a new deterministic stone enters empty cells.
function gravity(s){const old=s.board.map(g=>g?.id??-1);for(let c=0;c<COLS;c++){let gems=[];for(let r=ROWS-1;r>=0;r--){let g=s.board[r*COLS+c];if(g)gems.push(g)}for(let r=ROWS-1;r>=0;r--)s.board[r*COLS+c]=gems.shift()||nextGem(s)}return new Set(s.board.flatMap((g,i)=>g.id!==old[i]?[i]:[]))}
function lineMatches(board,changed){let found=new Set();for(let i=0;i<SIZE;i++){let color=board[i]?.color;if(!color||color===WILD)continue;let {q,r}=axial(i);for(let [dq,dr]of [[1,0],[0,1],[1,-1]]){let prev=fromAxial(q-dq,r-dr);if(prev>=0&&board[prev]?.color===color)continue;let run=[i];for(let k=1;;k++){let j=fromAxial(q+dq*k,r+dr*k);if(j<0||board[j]?.color!==color)break;run.push(j)}if(run.length>=3&&run.some(j=>changed.has(j)))run.forEach(j=>found.add(j))}}return [...found]}
export function hasChain(board){for(let i=0;i<SIZE;i++)for(let j of neighbors(i))for(let k of neighbors(j))if(k!==i&&validPath(board,[i,j,k]))return true;return false}
export function commitChain(state,path){if(state.status!=='playing'||!validPath(state.board,path))return {ok:false,state,events:[]};const s=clone(state),events=[],oldPositions=Object.fromEntries(s.board.map((g,i)=>[g.id,i]));
 s.movesLeft--;s.movesUsed++;if(s.history)s.history.push([...path]);let wave=removeWave(s,path,path.length>=6?path.at(-1):-1);events.push(wave);let changed=gravity(s);
 for(let combo=0;combo<7;combo++){let matches=lineMatches(s.board,changed);if(matches.length<3)break;s.cascades++;wave=removeWave(s,matches);events.push(wave);changed=gravity(s)}
 // A bounded cascade resolution is intentional: the player always regains
 // control, even in a particularly favorable stream of random refills.
 if(achieved(s))s.status='won';else if(s.movesLeft<=0||!hasChain(s.board))s.status='lost';
 const falls=s.board.map((g,i)=>({id:g.id,to:i,from:oldPositions[g.id]??-1}));return {ok:true,state:s,events,falls};
}
export function enumerateChains(board,maxLen=7,limit=3500){let results=[],sets=new Set();function dfs(path){if(results.length>=limit)return;if(validPath(board,path)){let key=[...path].sort((a,b)=>a-b).join(',')+(path.length>=6?':'+path.at(-1):'');if(!sets.has(key)){sets.add(key);results.push([...path])}}if(path.length>=maxLen)return;for(let i of neighbors(path.at(-1))){if(path.includes(i))continue;let next=[...path,i];if(validPrefix(board,next))dfs(next)}}for(let i=0;i<SIZE&&results.length<limit;i++)dfs([i]);return results}
export function bestHint(state){let witness=state.spec?.witness;if(witness&&state.history.every((p,i)=>p.length===witness[i]?.length&&p.every((x,j)=>x===witness[i][j]))&&witness[state.history.length])return [...witness[state.history.length]];let best=null,bestScore=-Infinity;for(let path of enumerateChains(state.board,7,1200)){let r=commitChain(state,path);if(!r.ok)continue;let score=(goalRemaining(state)-goalRemaining(r.state))*10+path.length*.1+(r.state.status==='won'?1000:0)-(r.state.status==='lost'?1000:0);if(score>bestScore){bestScore=score;best=path}}return best}
export function readSave(storage){try{let raw=JSON.parse(storage.getItem(SAVE)),unlocked=Math.min(LEVELS.length,Math.max(1,Math.trunc(Number(raw?.unlocked)||1))),last=Math.min(unlocked-1,Math.max(0,Math.trunc(Number(raw?.last)||0))),saved=raw?.state;if(saved&&saved.level===last&&saved.board?.length===SIZE&&saved.board.every(g=>g&&[...COLORS,WILD].includes(g.color)&&Number.isInteger(g.id))&&saved.ice?.length===SIZE&&Number.isInteger(saved.movesLeft)&&saved.movesLeft>=0&&['playing','won','lost'].includes(saved.status)&&saved.counts&&COLORS.every(c=>Number.isFinite(saved.counts[c]))&&Number.isInteger(saved.seed)&&Number.isInteger(saved.nextId)&&Number.isInteger(saved.feedAt)&&Number.isInteger(saved.bursts)&&Number.isInteger(saved.cascades)&&Number.isInteger(saved.movesUsed))return {unlocked,last,state:saved,best:raw.best||{}};return {unlocked,last,state:createState(last),best:raw?.best||{}}}catch{return {unlocked:1,last:0,state:createState(0),best:{}}}}
export function writeSave(storage,data){try{storage.setItem(SAVE,JSON.stringify(data))}catch{}}

// One million deterministic expedition chambers. Each candidate board is
// actually played with legal chains; all goals derive from that witness.
export const MAX_CHALLENGE=1000000,CHALLENGE_KEY='lja:gemthread-grotto:challenges:v1';
export function challengeNumber(n){return Math.max(1,Math.min(MAX_CHALLENGE,Math.trunc(Number(n)||1)))}
const mix=x=>{x=(x^(x>>>16))>>>0;x=Math.imul(x,0x7feb352d)>>>0;x=(x^(x>>>15))>>>0;x=Math.imul(x,0x846ca68b)>>>0;return (x^(x>>>16))>>>0};
const cache=new Map();
export function challengeLevel(number){
 number=challengeNumber(number);if(cache.has(number))return cache.get(number);
 const tier=(number-1)%3,turns=4+tier,variant=Math.floor((number-1)/3)%4;
 for(let attempt=0;attempt<100;attempt++){
  let rng=mix(number+Math.imul(attempt+1,0x9e3779b9)),rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296},pick=a=>a[Math.floor(rand()*a.length)];
  const board=Array.from({length:SIZE},()=>pick(COLORS));
  // Plant several differently oriented, connected paths without requiring
  // any exact starting layout. Random surrounding stones and refills vary.
  for(let chain=0;chain<4;chain++){
   let path=[Math.floor(rand()*SIZE)],color=pick(COLORS);
   for(let j=0;j<2+tier;j++){let options=neighbors(path.at(-1)).filter(i=>!path.includes(i));if(!options.length)break;path.push(pick(options))}
   for(let i of path)board[i]=color;
  }
  if(tier>0)for(let k=0;k<tier+1;k++){let i=Math.floor(rand()*SIZE);if(rand()<.45)board[i]='W';else board[i]=board[i].toLowerCase()}
  const spec={name:['Crystal Hollow','Opal Passage','Star Cavern'][tier],board:Array.from({length:ROWS},(_,r)=>board.slice(r*COLS,(r+1)*COLS).join('')),goal:{collect:{R:10000}},moves:turns+2,seed:mix(number+Math.imul(attempt+3,0x6a7c81)),tip:'Link matching gems to complete this seeded expedition.'};
  let trial=stateFromLevel(spec),witness=[],hits=Array(SIZE).fill(0);
  for(let i=0;i<turns&&trial.status==='playing';i++){
   let paths=enumerateChains(trial.board,7,350);if(!paths.length)break;
   paths.sort((a,b)=>b.length-a.length);let path=pick(paths.slice(0,Math.min(10,paths.length))),r=commitChain(trial,path);if(!r.ok)break;
   witness.push(path);for(let e of r.events)for(let removed of e.removed)hits[removed.i]++;
   trial=r.state;
  }
  if(witness.length<Math.min(turns,4))continue;
  const ranked=[...COLORS].sort((a,b)=>trial.counts[b]-trial.counts[a]).filter(c=>trial.counts[c]>=3);
  if(ranked.length<2)continue;
  let collect={[ranked[0]]:Math.max(3,Math.floor(trial.counts[ranked[0]]*.83))};
  if(variant!==1)collect[ranked[1]]=Math.max(3,Math.floor(trial.counts[ranked[1]]*.78));
  let goal={collect};let ice={};
  if(variant===1||variant===3){let targets=Array.from({length:SIZE},(_,i)=>i).filter(i=>hits[i]>0);for(let i=targets.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[targets[i],targets[j]]=[targets[j],targets[i]]}for(let i of targets.slice(0,4+tier*2))ice[i]=tier===2&&hits[i]>1&&rand()<.5?2:1;goal.clearIce=true}
  if(variant===2||variant===3){if(trial.bursts>0)goal.bursts=Math.max(1,Math.floor(trial.bursts*.65));if(trial.cascades>0)goal.cascades=Math.max(1,Math.floor(trial.cascades*.65))}
  const result={...spec,goal,ice,challenge:number,witness};
  cache.set(number,result);if(cache.size>32)cache.delete(cache.keys().next().value);return result;
 }
 throw Error('Unable to build a validated expedition');
}
export function createChallenge(number,history=[]){let s=stateFromLevel(challengeLevel(number));if(Array.isArray(history))for(let path of history.slice(0,stateLevel(s).moves)){if(!Array.isArray(path))break;let r=commitChain(s,path);if(!r.ok)break;s=r.state}return s}
export function readChallenge(raw){return{active:raw?.active===true,number:challengeNumber(raw?.number),history:Array.isArray(raw?.history)?raw.history:[],furthest:Math.max(0,Math.min(MAX_CHALLENGE,Math.trunc(Number(raw?.furthest)||0)))}}
