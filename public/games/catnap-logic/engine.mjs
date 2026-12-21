export const CAT=1, CROSS=2
export function analyze(board,marks){
 const {n,regions}=board
 const rows=Array.from({length:n},()=>[]), cols=rows.map(()=>[]), rooms=rows.map(()=>[]), conflicts=new Set()
 let count=0
 for(let i=0;i<n*n;i++)if(marks[i]===CAT){
  count++;const r=Math.floor(i/n),c=i%n
  rows[r].push(i);cols[c].push(i);rooms[regions[i]].push(i)
  if(r)for(let x=Math.max(0,c-1);x<=Math.min(n-1,c+1);x++)if(marks[(r-1)*n+x]===CAT){conflicts.add(i);conflicts.add((r-1)*n+x)}
 }
 for(const list of [...rows,...cols,...rooms])if(list.length>1)list.forEach(i=>conflicts.add(i))
 return {count,conflicts,won:count===n&&conflicts.size===0}
}
export function solve(board,limit=2){
 const {n,regions}=board,solutions=[],path=[]
 function next(r,previous,columns,zones){
  if(solutions.length>=limit)return
  if(r===n){solutions.push(path.slice());return}
  for(let c=0;c<n;c++){
   const z=regions[r*n+c],col=1<<c,zone=1<<z
   if(Math.abs(previous-c)<=1||(columns&col)||(zones&zone))continue
   path.push(r*n+c);next(r+1,c,columns|col,zones|zone);path.pop()
  }
 }
 next(0,-10,0,0)
 return solutions
}
export function contiguous(board){
 const {n,regions}=board
 if(regions.length!==n*n)return false
 for(let room=0;room<n;room++){
  const first=regions.indexOf(room), seen=new Set([first]),todo=[first]
  if(first<0)return false
  for(let j=0;j<todo.length;j++){
   const i=todo[j],r=Math.floor(i/n),c=i%n
   for(const k of [r>0?i-n:-1,r<n-1?i+n:-1,c>0?i-1:-1,c<n-1?i+1:-1]){
    if(regions[k]===room&&!seen.has(k)){seen.add(k);todo.push(k)}
   }
  }
  if(seen.size!==regions.filter(x=>x===room).length)return false
 }
 return true
}
export function reflect(board,turn,flip){
 const {n,regions}=board
 let out=regions.map((_,i)=>regions[flip?(Math.floor(i/n)*n+n-1-i%n):i])
 for(let j=0;j<turn;j++)out=out.map((_,i)=>out[(n-1-i%n)*n+Math.floor(i/n)])
 return {...board,regions:out}
}
