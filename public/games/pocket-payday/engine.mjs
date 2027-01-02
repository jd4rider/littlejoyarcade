// Deterministic toy currency only. No commerce or random payouts.
export const SAVE_KEY='lja:pocket-payday:v1',MAX=1e15,STAGES=12;
const kinds=['button','efficiency','auto'],caps={button:11,efficiency:56,auto:59};
const rewards=[.75,4,20,110,850,4300,22000,145000,1400000,18000000,250000000,6300000000];
const costs=[2.44,18,95,750,5000,14100,75000,650000,8000000,100000000,1700000000];
// Retained only to migrate valid partially filled bars from version 1.1.
const legacyTargets=[50,52,54,56,58,59,59,59,59,59,59,59];
const finite=(n,min=0,max=MAX)=>Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n,min=0,max=MAX)=>Number.isInteger(n)&&finite(n,min,max);
const clamp=(n)=>Math.min(MAX,Math.max(0,Math.round(n)));
const cashRound=(n)=>n>=1e12?clamp(n):Math.min(MAX,Math.max(0,Math.round(n*100)/100));
export function fresh(){return {cash:0,earned:0,presses:0,totalPresses:0,bars:0,button:0,efficiency:1,auto:0,paused:false}}
export function stats(s){
 return {reward:rewards[s.button],target:Math.max(4,50-(s.efficiency-1)),rate:s.auto===0?0:Math.min(60,0.5+s.auto),stage:s.button+1};
}
function curve(level,start,mid,midValue,end,endValue){return level<=mid?start*Math.pow(midValue/start,level/mid):midValue*Math.pow(endValue/midValue,(level-mid)/(end-mid))}
export function price(s,k){if(!kinds.includes(k)||s[k]>=caps[k]||(k==='efficiency'&&stats(s).target===4))return Infinity;if(k==='button')return costs[s.button];return cashRound(k==='efficiency'?curve(s.efficiency-1,30,6,18300,24,266e9):curve(s.auto,50,6,12200,24,177e9))}
export function addPresses(s,count){
 if(!integer(count,1,100000))return {state:s,completed:0,gain:0};
 const a=stats(s),total=s.presses+count,completed=Math.floor(total/a.target),gain=cashRound(completed*a.reward);
 return {state:{...s,presses:total%a.target,totalPresses:clamp(s.totalPresses+count),bars:clamp(s.bars+completed),cash:cashRound(s.cash+gain),earned:cashRound(s.earned+gain)},completed,gain};
}
export function buy(s,k){
 const p=price(s,k);if(!Number.isFinite(p)||s.cash<p)return null;
 const n={...s,cash:cashRound(s.cash-p),[k]:s[k]+1};
 if(n.presses>=stats(n).target){const count=n.presses;n.presses=0;return {...addPresses(n,count).state,totalPresses:s.totalPresses}}
 return n;
}
export function restore(raw){
 if(!raw||typeof raw!=='object')return fresh();
 const f=fresh(),s={};for(const k of Object.keys(f)){if(k==='paused'){s[k]=raw[k]===true;continue}const min=k==='efficiency'?1:0,max=kinds.includes(k)?caps[k]:MAX;if(!(k==='cash'||k==='earned'?finite(raw[k],min,max)&&cashRound(raw[k])===raw[k]:integer(raw[k],min,max)))return f;s[k]=raw[k]}
 const target=stats(s).target,legacyTarget=Math.max(4,legacyTargets[s.button]-(s.efficiency-1));
 if(s.presses>=Math.max(target,legacyTarget)||s.cash>s.earned||s.presses>s.totalPresses)return f;
 // Already earned presses now meeting the shorter threshold pay out once.
 if(s.presses>=target)return {...addPresses({...s,presses:0},s.presses).state,totalPresses:s.totalPresses};
 return s;
}
export function money(n){if(!Number.isFinite(n))return 'MAX';const a=[['T',1e12],['B',1e9],['M',1e6],['K',1e3]];for(const [suffix,v] of a)if(n>=v){let q=n/v;return '$'+(q>=100?Math.round(q):Number(q.toFixed(1)))+suffix}return '$'+n.toFixed(2)}
// Fit the whole projected button, not just the frustum, in any aspect ratio.
export function buttonLayout(width,height){
 const scale=Math.min(width*.78/2.94,height*.84/2.55);
 return {scale,width:2.94*scale/width,height:2.55*scale/height};
}
export function treasureFor(stage){return stage>=12?['crown','diamond','gold','case','crown','gold','diamond','crown']:stage>=9?['gold','diamond','crown','case','diamond','gold']:stage>=7?['stack','100','case','gold','stack','20']:[1,5,20,100,'stack','stack']}
