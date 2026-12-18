const vectors={left:[0,-1],right:[0,1],up:[-1,0],down:[1,0]}
export const directions=Object.keys(vectors)
const parcelCodes='ABC'
export function makeBoard(rows,name='Sorting tray') {
  const size=rows.length, walls=[], box=[], start=[]
  if(![5,6].includes(size)||rows.some(row=>row.length!==size||/[^.#ABCabc]/.test(row)))throw Error('Bad tray shape')
  rows.join('').split('').forEach((cell,i)=>{
    if(cell==='#')walls.push(i)
    if(parcelCodes.includes(cell))start[parcelCodes.indexOf(cell)]=i
    if('abc'.includes(cell))box['abc'.indexOf(cell)]=i
  })
  if(!start.length||start.length!==box.length||Array.from(start).some(x=>x===undefined)||Array.from(box).some(x=>x===undefined))throw Error('Each parcel needs a postbox')
  return {size,walls:new Set(walls),box,start,name}
}
export function tilt(board,state,direction) {
  const vector=vectors[direction]
  if(!vector)return {state,delivered:[]}
  const [dr,dc]=vector, {size,box,walls}=board
  const next=state.slice(), occupied=new Set(state.filter(p=>p>=0)), delivered=[]
  const projection=p=>Math.floor(p/size)*dr+(p%size)*dc
  const order=state.map((p,id)=>[p,id]).filter(([p])=>p>=0).sort((a,b)=>projection(b[0])-projection(a[0]))
  for (const [p,id] of order) {
    occupied.delete(p)
    let at=p
    while(at>=0) {
      const r=Math.floor(at/size)+dr,c=at%size+dc
      if(r<0||r>=size||c<0||c>=size)break
      const step=r*size+c
      if(walls.has(step)||occupied.has(step)||(box.includes(step)&&box[id]!==step))break
      if(box[id]===step){at=-1;delivered.push(id);break}
      at=step
    }
    next[id]=at
    if(at>=0)occupied.add(at)
  }
  return {state:next.every((v,i)=>v===state[i])?state:next,delivered}
}
export const solved=state=>state.every(p=>p<0)
export function solution(board,start=board.start) {
  const todo=[[start,[]]], seen=new Set([start.join(',')])
  for(let i=0;i<todo.length;i++){
    const [state,route]=todo[i]
    if(solved(state))return route
    for(const dir of directions){
      const result=tilt(board,state,dir).state,key=result.join(',')
      if(seen.has(key))continue
      seen.add(key);todo.push([result,[...route,dir]])
    }
  }
  return null
}
export function transform(rows,turns,flip){
  let out=rows.map(row=>row.split(''))
  if(flip)out=out.map(row=>row.reverse())
  for(let j=0;j<turns%4;j++)out=out.map((row,r)=>row.map((_,c)=>out[out.length-1-c][r]))
  return out.map(row=>row.join(''))
}
export const utcKey=date=>date.toISOString().slice(0,10)
