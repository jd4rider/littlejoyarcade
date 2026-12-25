import {LEVELS,createState,step,guardAt,movingAt,keyCount} from '../public/games/clockwork-keep/engine.mjs';
// Deterministic controller plans: these invoke the same public fixed-step
// controls as human play. No position mutations or test hooks.
export function route(level,{debug=false}={}){
 const l=LEVELS[level],s=createState(level),actions=[];let events=[];
 const tick=(i={})=>{if(s.status!=='playing')return;const input={left:!!i.left,right:!!i.right,up:!!i.up,down:!!i.down,jump:!!i.jump,hide:!!i.hide};const k=JSON.stringify(input);let prev=actions.at(-1);if(prev?.k===k)prev.n++;else actions.push({k,n:1,input});events.push(...step(s,input));};
 const wait=(n,i={})=>{for(let t=0;t<n&&s.status==='playing';t++)tick(i)};
 const until=(pred,max,i={})=>{for(let t=0;t<max&&s.status==='playing'&&!pred();t++)tick(i);if(!pred()&&s.status==='playing')throw Error('wait timed out '+JSON.stringify({level,x:s.x,y:s.y,tick:s.tick,on:s.on}))};
 const checkpoint=name=>{if(debug)console.log(name,JSON.stringify({x:Math.round(s.x),y:Math.round(s.y),tick:s.tick,alert:Math.round(s.alert),keys:keyCount(s),on:s.on,status:s.status}));if(s.status!=='playing'&&s.status!=='won')throw Error(name+' '+s.status)};
 const go=(x,stealth=false)=>{let cap=0;while(Math.abs(s.x-x)>1.2&&s.status==='playing'&&cap++<650){let right=s.x<x,near=stealth&&s.grounded&&!s.jumpHeld&&l.guards.some(g=>{let p=guardAt(g,s.tick);return Math.abs(s.y-p.y)<7&&Math.abs(s.x-p.x)<35});tick({right,left:!right,jump:near})}if(cap>=650)throw Error('go timeout '+x);};
 const settle=()=>until(()=>s.grounded,120);
 const climb=y=>{until(()=>Math.abs(s.y-y)<.1,100,{up:true});wait(1)};
 const cross=x=>{settle();tick({right:true,jump:true});go(x);settle()};
 if(level===0){go(159);climb(108);go(225);checkpoint('key1');go(298);settle();go(511,true);checkpoint('key2');go(724,true)}
 if(level===1){go(127);climb(108);go(190);checkpoint('key1');go(240);settle();cross(330);checkpoint('gap1');go(500,true);settle();cross(595);checkpoint('gap2');go(680);until(()=>s.on==='lift'&&s.y<77,500);checkpoint('lift top');go(788,true);settle();checkpoint('key2');go(907,true);settle();go(907)}
 if(level===2){go(125);climb(117);go(195);climb(60);go(280,true);settle();checkpoint('key1');go(350,true);settle();go(564,true);climb(112);go(666,true);settle();checkpoint('key2');go(751,true);settle();go(818,true);checkpoint('key3');go(886,true)}
 if(level===3){go(128);climb(105);go(190);checkpoint('key1');go(350,true);settle();until(()=>s.tick%318<3,350,{hide:true});tick({jump:true});settle();checkpoint('board bridge');until(()=>s.on==='bridge'&&s.x>=535,400);checkpoint('bridge landed');go(650,true);settle();climb(89);go(711,true);settle();checkpoint('key2');go(763,true);settle();go(968,true);checkpoint('key3');go(1047,true)}
 checkpoint('final');
 return {state:s,actions:actions.map(({n,input})=>({n,input})),events}
}
if(import.meta.url===new URL(process.argv[1],'file:').href){for(let i=0;i<LEVELS.length;i++){try{let r=route(i,{debug:true});console.log('RESULT',i,r.state.status,r.state.keys,r.actions.length)}catch(e){console.error('FAIL',i,e.message)}}}
