import {rng} from '../_casual-kit/common.mjs?fx=1';
export function add(s){let free=s.tiles.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!free.length)return s;let r=rng(s.seed),tiles=[...s.tiles];tiles[free[Math.floor(r()*free.length)]]=r()<.9?2:4;return {...s,seed:Math.floor(r()*4294967296),tiles}}
export function create(seed){return add(add({seed,tiles:Array(16).fill(0),score:0,best:0,moves:0}))}
export function merge(line){let a=line.filter(Boolean),out=[],points=0;for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]*2);points+=a[i]*2;i++}else out.push(a[i])}while(out.length<4)out.push(0);return {out,points}}
export function slide(s,d,spawn=true){let tiles=[...s.tiles],points=0;for(let a=0;a<4;a++){let ids=[];for(let b=0;b<4;b++){ids.push(d==='left'?a*4+b:d==='right'?a*4+3-b:d==='up'?b*4+a:(3-b)*4+a)}let m=merge(ids.map(i=>s.tiles[i]));points+=m.points;ids.forEach((i,k)=>tiles[i]=m.out[k])}if(tiles.every((v,i)=>v===s.tiles[i]))return s;let next={...s,tiles,score:s.score+points,best:Math.max(s.best,s.score+points),moves:s.moves+1};return spawn?add(next):next}
export function stuck(s){return ['up','down','left','right'].every(d=>slide(s,d,false)===s)}
