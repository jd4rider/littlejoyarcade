export const SAVE='lja:jade-mahjong:v1'
const chars=['一','二','三','四','五','六','七','八','九']
export const faces=[
 ...['dots','bamboo','characters'].flatMap(suit=>Array.from({length:9},(_,i)=>({suit,n:i+1,glyph:chars[i],name:(i+1)+' '+suit}))),
 ...['East','South','West','North'].map((name,i)=>({suit:'wind',name:name+' wind',glyph:['東','南','西','北'][i],tag:name[0]})),
 ...['Red','Green','White'].map((name,i)=>({suit:'dragon',name:name+' dragon',glyph:['中','發','□'][i],tag:'D',tone:i})),
 ...['Plum','Orchid','Chrysanthemum','Bamboo blossom'].map((name,i)=>({suit:'flower',name:name+' flower',glyph:['❀','✿','❋','✾'][i],tag:String(i+1)})),
 ...['Spring','Summer','Autumn','Winter'].map((name,i)=>({suit:'season',name,glyph:['春','夏','秋','冬'][i],tag:String(i+1)})),
]
export const group=id=>id<34?id:id<38?34:38
function layout(kind){
 const p=[],row=(y,z,start,n)=>{for(let i=0;i<n;i++)p.push({x:start+i,y,z})},
 rect=(x,y,z,w,h)=>{for(let i=0;i<h;i++)row(y+i,z,x,w)}
 if(kind==='pocket'){rect(0,0,0,6,6);rect(1,1.5,1,4,3)}
 else{
  ;[12,8,10,12,12,10,8,12].forEach((n,i)=>row(i,0,(12-n)/2,n))
  row(3.5,0,-1,1);row(3.5,0,12,2)
  rect(3,1,1,6,6);rect(4,2,2,4,4);rect(5,3,3,2,2);row(3.5,4,5.5,1)
 }
 return p
}
export const layouts={classic:layout('classic'),pocket:layout('pocket')}
export function rules(points){
 return points.map(a=>{
  const above=[],left=[],right=[]
  points.forEach((b,i)=>{
   if(Math.abs(b.y-a.y)>=1)return
   if(b.z>a.z&&Math.abs(b.x-a.x)<1)above.push(i)
   if(b.z===a.z&&b.x===a.x-1)left.push(i)
   if(b.z===a.z&&b.x===a.x+1)right.push(i)
  })
  return {above,left,right}
 })
}
export const masks={classic:rules(layouts.classic),pocket:rules(layouts.pocket)}
export function isFree(mask,tiles,i){
 const r=mask[i]
 if(!r||tiles[i]<0)return false
 const occupied=j=>tiles[j]>=0
 return !r.above.some(occupied)&&(!r.left.some(occupied)||!r.right.some(occupied))
}
export function openings(mask,tiles){return tiles.flatMap((_,i)=>isFree(mask,tiles,i)?[i]:[])}
export function availablePairs(mask,tiles){
 const groups=new Map(),pairs=[]
 for(const i of openings(mask,tiles)){
  const g=group(tiles[i]),other=groups.get(g)
  if(other===undefined)groups.set(g,i)
  else{pairs.push([other,i]);groups.delete(g)}
 }
 return pairs
}
export function seeded(value){
 let s=Number(value)>>>0
 return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
}
const take=(a,r)=>a.splice(Math.floor(r()*a.length),1)[0]
export function deal(kind,seed,remaining){
 const mask=masks[kind],r=seeded(seed),start=remaining??mask.map(()=>0)
 const count=start.filter(v=>v>=0).length
 if(!count||count%2)return null
 const stock=new Map()
 if(remaining){for(const id of remaining)if(id>=0){const g=group(id);if(!stock.has(g))stock.set(g,[]);stock.get(g).push(id)}}
 else{
  const ids=mask.length===144?Array.from({length:42},(_,i)=>i):[0,1,2,3,4,9,10,11,18,19,27,31]
  for(const id of ids){const g=group(id);if(!stock.has(g))stock.set(g,[]);stock.get(g).push(...Array(id<34?4:1).fill(id))}
 }
 const pool=[]
 for(const a of stock.values()){
  if(a.length%2)return null
  while(a.length)pool.push([take(a,r),take(a,r)])
 }
 if(pool.length!==count/2)return null
 for(let retry=0;retry<80;retry++){
  const tiles=start.slice(),board=start.slice(),plan=[]
  while(plan.length<count/2){
   const free=openings(mask,board);if(free.length<2)break
   const pair=[take(free,r),take(free,r)]
   pair.forEach(i=>board[i]=-1);plan.push(pair)
  }
  if(plan.length!==count/2)continue
  for(const pair of plan){const ids=take(pool,r);pair.forEach((i,k)=>tiles[i]=ids[k])}
  return {tiles,plan}
 }
 return null
}
export function dailySeed(date=new Date()){
 return Number(date.toISOString().slice(0,10).replaceAll('-',''))
}
