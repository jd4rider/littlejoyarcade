// Strands are ordered from hanging hook to the free end. Completed bouquets are
// collected automatically. All puzzle rules are independent of the rendering.
export const FLOWERS=[
 {name:'Peach',color:'#f4827a',light:'#ffd7c0',dark:'#be4b59',petals:5},
 {name:'Lemon',color:'#f4bd5d',light:'#fff1a9',dark:'#c78a2b',petals:8},
 {name:'Mint',color:'#78c3a1',light:'#c8f5d2',dark:'#439775',petals:4},
 {name:'Lilac',color:'#aa91de',light:'#e8ceff',dark:'#8064b6',petals:6},
 {name:'Ocean',color:'#6eb6dc',light:'#c7edfa',dark:'#4388b4',petals:7},
 {name:'Berry',color:'#c65f9f',light:'#fbc4e1',dark:'#933d79',petals:5},
 {name:'Cream',color:'#e1cf9b',light:'#fff6d6',dark:'#ae925f',petals:9},
 {name:'Coral',color:'#e79359',light:'#ffdbb4',dark:'#bb673c',petals:4},
 {name:'Periwinkle',color:'#858ce4',light:'#d3d7ff',dark:'#545cb6',petals:8},
 {name:'Sage',color:'#9cb962',light:'#e3f5b1',dark:'#6c8a3d',petals:6},
]
export const SAVE='lja:petal-parade:v1'
export const copy=b=>b.map(a=>a.slice())
export function last(a){return a[a.length-1]}
export function runLength(a){let n=0,v=last(a);for(let i=a.length-1;i>=0&&a[i]===v;i--)n++;return n}
export function full(a,cap){return a.length===cap&&a.every(x=>x===a[0])}
export function legal(board,i,j,cap,start){
 if(i===j||!board[i]?.length||!board[j]||board[j].length>=cap)return false
 const a=board[i],b=board[j];start??=a.length-runLength(a)
 return Number.isInteger(start)&&start>=0&&start<a.length&&(!b.length||a[start]===last(b))&&a.length-start<=cap-b.length
}
export function move(board,i,j,cap,start){
 if(!legal(board,i,j,cap,start))return null
 const out=copy(board);start??=out[i].length-runLength(out[i])
 const group=out[i].splice(start),n=group.length;out[j].push(...group)
 const collected=[];for(let k=0;k<out.length;k++)if(full(out[k],cap)){collected.push(out[k][0]);out[k]=[]}
 return {board:out,collected,count:n}
}
const key=b=>b.map(a=>a.join(',')).sort().join('|')
export function solve(initial,cap,maxNodes=85000){
 const seen=new Set(),path=[];let nodes=0
 function dfs(b){
  if(b.every(a=>!a.length))return true
  if(++nodes>maxNodes)return false
  const k=key(b);if(seen.has(k))return false;seen.add(k)
  const choices=[];const used=new Set()
  for(let i=0;i<b.length;i++){
   if(!b[i].length)continue
   const a=b[i],ak=a.join(',');if(used.has(ak))continue;used.add(ak)
   let empty=false
   for(let j=0;j<b.length;j++){
    if(!legal(b,i,j,cap))continue
    if(!b[j].length){if(empty||runLength(a)===a.length)continue;empty=true}
    const next=move(b,i,j,cap);const score=next.collected.length*100+(b[j].length?12:0)+(next.board[i].length===0?8:0)+next.count
    choices.push({i,j,next,score})
   }
  }
  choices.sort((a,b)=>b.score-a.score)
  for(const c of choices){path.push([c.i,c.j]);if(dfs(c.next.board))return true;path.pop()}
  return false
 }
 return dfs(copy(initial))?path.slice():null
}
export function readProgress(storage,total){
 try{const p=JSON.parse(storage.getItem(SAVE)||'{}');return {unlocked:Math.min(total,Math.max(1,Number.isInteger(p.unlocked)?p.unlocked:1)),selected:Math.min(total,Math.max(1,Number.isInteger(p.selected)?p.selected:1)),best:p.best&&typeof p.best==='object'?p.best:{}}}catch{return {unlocked:1,selected:1,best:{}}}
}
export function saveProgress(storage,p){try{storage.setItem(SAVE,JSON.stringify(p))}catch{/* play without storage */}}
