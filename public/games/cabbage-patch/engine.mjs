export const crops=[{name:'Radish',emoji:'🌱',cost:2,days:2,value:5},{name:'Carrot',emoji:'🥕',cost:3,days:3,value:9},{name:'Cabbage',emoji:'🥬',cost:4,days:4,value:13},{name:'Pumpkin',emoji:'🎃',cost:6,days:5,value:21}];
export const rain=[false,false,true,false,true,false,false,true,false,true,false,false];export const initial=()=>({day:1,coins:12,water:2,beds:Array(6).fill(null),turn:1,end:false});
const copy=s=>JSON.parse(JSON.stringify(s));
export function plant(s,i,c){if(s.end||s.beds[i]||s.coins<crops[c].cost)return null;let n=copy(s);n.coins-=crops[c].cost;n.beds[i]={crop:c,age:0,wet:false};return n}
export function water(s,i){let b=s.beds[i];if(s.end||!b||b.wet||s.water<=0||b.age>=crops[b.crop].days||rain[s.day-1])return null;let n=copy(s);n.water--;n.beds[i].wet=true;return n}
export function harvest(s,i){let b=s.beds[i];if(s.end||!b||b.age<crops[b.crop].days)return null;let n=copy(s);n.coins+=crops[b.crop].value;n.beds[i]=null;return n}
export function nextDay(s){if(s.end)return null;let n=copy(s);if(n.day===12){n.end=true;return n}for(let b of n.beds)if(b){if(b.wet||rain[s.day-1])b.age=Math.min(crops[b.crop].days,b.age+1);b.wet=false}n.day++;n.water=2;return n}
