// Deterministic toy currency only. No commerce or random payouts.
export const SAVE_KEY='lja:pocket-payday:v1',MAX=1e15,STAGES=12;
const kinds=['button','efficiency','auto'],caps={button:11,efficiency:56,auto:59};
const rewards=[100,255,650,1700,2700,4300,22000,145000,1400000,18000000,250000000,6300000000];
const costs=[100,275,750,2050,6000,14100,75000,650000,8000000,100000000,1700000000];
const targets=[18,24,33,42,51,59,59,59,59,59,59,59];
const finite=(n,min=0,max=MAX)=>Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n,min=0,max=MAX)=>Number.isInteger(n)&&finite(n,min,max);
const clamp=(n)=>Math.min(MAX,Math.max(0,Math.round(n)));
export function fresh(){return {cash:0,earned:0,presses:0,totalPresses:0,bars:0,button:0,efficiency:1,auto:0,paused:false}}
export function stats(s){
 return {reward:rewards[s.button],target:Math.max(4,targets[s.button]-(s.efficiency-1)),rate:s.auto===0?0:Math.min(60,0.5+s.auto),stage:s.button+1};
}
function curve(level,start,mid,midValue,end,endValue){return level<=mid?start*Math.pow(midValue/start,level/mid):midValue*Math.pow(endValue/midValue,(level-mid)/(end-mid))}
export function price(s,k){if(!kinds.includes(k)||s[k]>=caps[k])return Infinity;if(k==='button')return costs[s.button];return clamp(k==='efficiency'?curve(s.efficiency-1,110,6,18300,24,266e9):curve(s.auto,350,6,12200,24,177e9))}
export function addPresses(s,count){
 if(!integer(count,1,100000))return {state:s,completed:0,gain:0};
 const a=stats(s),total=s.presses+count,completed=Math.floor(total/a.target),gain=clamp(completed*a.reward);
 return {state:{...s,presses:total%a.target,totalPresses:clamp(s.totalPresses+count),bars:clamp(s.bars+completed),cash:clamp(s.cash+gain),earned:clamp(s.earned+gain)},completed,gain};
}
export function buy(s,k){
 const p=price(s,k);if(!Number.isFinite(p)||s.cash<p)return null;
 const n={...s,cash:s.cash-p,[k]:s[k]+1};
 if(n.presses>=stats(n).target){const count=n.presses;n.presses=0;return {...addPresses(n,count).state,totalPresses:s.totalPresses}}
 return n;
}
export function restore(raw){
 if(!raw||typeof raw!=='object')return fresh();
 const f=fresh(),s={};for(const k of Object.keys(f)){if(k==='paused'){s[k]=raw[k]===true;continue}const min=k==='efficiency'?1:0,max=kinds.includes(k)?caps[k]:MAX;if(!integer(raw[k],min,max))return f;s[k]=raw[k]}
 if(s.presses>=stats(s).target||s.cash>s.earned||s.presses>s.totalPresses)return f;return s;
}
export function money(n){if(!Number.isFinite(n))return 'MAX';const a=[['T',1e12],['B',1e9],['M',1e6],['K',1e3]];for(const [suffix,v] of a)if(n>=v){let q=n/v;return '$'+(q>=100?Math.round(q):Number(q.toFixed(1)))+suffix}return '$'+Math.round(n)}
export function treasureFor(stage){return stage>=12?['crown','diamond','gold','case','crown','gold','diamond','crown']:stage>=9?['gold','diamond','crown','case','diamond','gold']:stage>=7?['stack','100','case','gold','stack','20']:[1,5,20,100,'stack','stack']}
