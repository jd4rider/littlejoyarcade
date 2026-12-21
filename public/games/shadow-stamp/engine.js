const P=[
  [[0,0],[0,1],[1,1],[2,1],[1,2]],
  [[0,1],[1,0],[1,1],[2,0],[2,2]],
  [[0,0],[1,0],[1,1],[1,2]],
]
const BASE=[[0,0],[2,2],[0,2]]
export const COUNT=12
export const ART=['Crane','Mask','Fern']
export function cellsFor(i,rot){
  return P[i].map(([x,y])=>{
    for(let t=0;t<rot;t++)[x,y]=[2-y,x]
    return [BASE[i][0]+x,BASE[i][1]+y]
  })
}
export function cast(turns){
  const out=Array(25).fill(0)
  turns.forEach((r,i)=>cellsFor(i,r).forEach(([x,y])=>out[y*5+x]|=1<<i))
  return out
}
export const mask=arr=>arr.map(n=>Number(Boolean(n))).join('')
export function exhibit(index){
  const n=index<4?2:3, candidates=new Map()
  for(let i=0;i<4**n;i++){
    const turns=Array.from({length:n},(_,j)=>Math.floor(i/4**j)%4)
    const key=mask(cast(turns))
    if(!candidates.has(key))candidates.set(key,turns)
    else candidates.set(key,null)
  }
  const valid=[...candidates].filter(([,v])=>v&&v.reduce((a,b)=>a+b,0)>=(index<2?2:index<4?3:4))
  const key=valid[index<4?(index*3)%valid.length:(index*7+5)%valid.length][0]
  return {target:[...key].map(Number),count:n}
}
export function make(index=0) {
  const e=exhibit(Math.max(0,Math.min(COUNT-1,index)))
  return {...e,index,turns:Array(e.count).fill(0),moves:0,history:[],solved:false}
}
export function stamp(m,artifact){
  if(m.solved||!Number.isInteger(artifact)||artifact<0||artifact>=m.count)return false
  m.history.push([...m.turns]);m.turns[artifact]=(m.turns[artifact]+1)%4;m.moves++
  return m.solved=mask(cast(m.turns))===mask(m.target)
}
export function undo(m){
  if(m.solved||!m.history.length)return false
  m.turns=m.history.pop();m.moves--;return true
}
export function hint(m){
  if(m.solved)return null
  let choice=null
  for(let i=0;i<4**m.count;i++){
    const turns=Array.from({length:m.count},(_,j)=>Math.floor(i/4**j)%4)
    if(mask(cast(turns))!==mask(m.target))continue
    const moves=turns.map((t,k)=>(t-m.turns[k]+4)%4), cost=moves.reduce((a,b)=>a+b,0)
    if(!choice||cost<choice.cost)choice={artifact:moves.findIndex(n=>n>0),moves,cost}
  }
  return choice
}
