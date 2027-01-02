// Deterministic toy currency only. No commerce or random payouts.
export const SAVE_KEY='lja:pocket-payday:v1';
export const MAX=1e15;
export const STAGES=12;
const kinds=['button','efficiency','auto'];
const finite=(n,min=0,max=MAX)=>Number.isFinite(n)&&n>=min&&n<=max;
const integer=(n,min=0,max=MAX)=>Number.isInteger(n)&&finite(n,min,max);
const clamp=(n)=>Math.min(MAX,Math.max(0,Math.round(n)));
export function fresh(){return {cash:0,earned:0,presses:0,totalPresses:0,bars:0,button:1,efficiency:1,auto:0,paused:false}}
export function stats(s){
 return {reward:clamp(100*Math.pow(2.55,s.button-1)),target:Math.max(4,18+6*(s.button-1)-3*(s.efficiency-1)),rate: s.auto===0?0:Math.min(60,0.5+s.auto),stage:Math.min(STAGES,1+Math.floor(Math.sqrt(s.bars/2))),stageGoal:2*Math.pow(Math.min(STAGES,1+Math.floor(Math.sqrt(s.bars/2))),2)};
}
export function price(s,k){if(!kinds.includes(k)||s[k]>=100)return Infinity;return clamp((k==='button'?100:k==='efficiency'?110:350)*Math.pow(k==='button'?2.75:k==='efficiency'?2.1:2.0,s[k]-(k==='auto'?0:1)))}
export function addPresses(s,count){
 if(!integer(count,1,100000))return {state:s,completed:0,gain:0};
 const a=stats(s),total=s.presses+count,completed=Math.floor(total/a.target),gain=clamp(completed*a.reward);
 return {state:{...s,presses:total%a.target,totalPresses:clamp(s.totalPresses+count),bars:clamp(s.bars+completed),cash:clamp(s.cash+gain),earned:clamp(s.earned+gain)},completed,gain};
}
export function buy(s,k){
 const p=price(s,k);if(!Number.isFinite(p)||s.cash<p)return null;
 const n={...s,cash:s.cash-p,[k]:s[k]+1};
 // Efficiency is never allowed to discard already-credited presses.
 if(n.presses>=stats(n).target){const count=n.presses;n.presses=0;return {...addPresses(n,count).state,totalPresses:s.totalPresses}}
 return n;
}
export function restore(raw){
 if(!raw||typeof raw!=='object')return fresh();
 const f=fresh(),s={};for(const k of Object.keys(f)){if(k==='paused'){s[k]=raw[k]===true;continue}const min=k==='button'||k==='efficiency'?1:0,max=kinds.includes(k)?100:MAX;if(!integer(raw[k],min,max))return f;s[k]=raw[k]}
 if(s.presses>=stats(s).target||s.cash>s.earned||s.presses>s.totalPresses)return f;return s;
}
export function money(n){if(!Number.isFinite(n))return 'MAX';const a=[['T',1e12],['B',1e9],['M',1e6],['K',1e3]];for(const [suffix,v] of a)if(n>=v){let q=n/v;return '$'+(q>=100?Math.round(q):Number(q.toFixed(1)))+suffix}return '$'+Math.round(n)}
