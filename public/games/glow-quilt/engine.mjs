export const colors=['Gold','Rose','Mint']
export const modes={
 mirror:{name:'Mirror left to right',hint:'Fold the quilt along the middle. Patches opposite each other match.'},
 fold:{name:'Mirror top to bottom',hint:'Fold the quilt across the middle. Patches above and below match.'},
 turn:{name:'Half-turn',hint:'Turn the quilt upside down. Opposite corners and their neighbors match.'},
 diagonal:{name:'Diagonal mirror',hint:'Fold from the upper-left to the lower-right. Swap row and column.'},
 pinwheel:{name:'Quarter-turn',hint:'Turn the quilt a quarter turn. Each group of four patches matches.'}
}
export function partners(n,mode,i){
 const r=Math.floor(i/n),c=i%n,j=(y,x)=>y*n+x,k=n-1
 const related={mirror:[j(r,k-c)],fold:[j(k-r,c)],turn:[j(k-r,k-c)],
 diagonal:[j(c,r)],pinwheel:[j(c,k-r),j(k-r,k-c),j(k-c,r)]}
 return [...new Set([i,...(related[mode]??[])])].sort((a,b)=>a-b)
}
export function counters(n,pieces){
 const counts=Array.from({length:n*2},()=>[0,0,0])
 pieces.forEach((v,i)=>{if(v>=0){counts[Math.floor(i/n)][v]++;counts[n+i%n][v]++}})
 return counts
}
export function solve(puzzle,input=puzzle.clues,limit=2){
 const {n,mode,counts}=puzzle, done=Array(n*n).fill(-1), left=counts.map(x=>x.slice()), result=[]
 const open=[]
 function assign(group,v,sign){
  for(const i of group){done[i]=sign===1?v:-1;left[Math.floor(i/n)][v]-=sign;left[n+i%n][v]-=sign}
 }
 function possible(g,v){
  const use=Array(n*2).fill(0)
  for(const i of g){use[Math.floor(i/n)]++;use[n+i%n]++}
  return use.every((count,i)=>count<=left[i][v])
 }
 for(let i=0;i<n*n;i++){
  const group=partners(n,mode,i)
  if(group[0]!==i)continue
  const assigned=new Set(group.flatMap(j=>input[j]>=0?[input[j]]:[]))
  if(assigned.size>1)return []
  if(assigned.size===1){const [v]=assigned;if(!possible(group,v))return [];assign(group,v,1)}
  else open.push(group)
 }
 function search(){
  if(result.length>=limit)return
  if(!open.length){if(left.every(line=>line.every(n=>n===0)))result.push(done.slice());return}
  let choices=null, best=0
  for(let i=0;i<open.length;i++){
   const c=colors.map((_,v)=>v).filter(v=>possible(open[i],v))
   if(!c.length)return
   if(!choices||c.length<choices.length){choices=c;best=i;if(c.length===1)break}
  }
  const [group]=open.splice(best,1)
  for(const v of choices){assign(group,v,1);search();assign(group,v,-1);if(result.length>=limit)break}
  open.splice(best,0,group)
 }
 search()
 return result
}
function make(name,mode,rows,seeds){
 const n=rows.length,goal=rows.join('').split('').map(Number)
 const counts=counters(n,goal),clues=goal.map((v,i)=>seeds.includes(i)?v:-1)
 const b={name,mode,n,goal,counts,clues}
 if(!goal.every((v,i)=>partners(n,mode,i).every(j=>v===goal[j])))throw Error('Invalid symmetry: '+name)
 while(solve(b).length!==1){
  const choices=solve(b,clues,2), i=clues.findIndex((v,j)=>v<0&&choices.some(solution=>solution[j]!==goal[j]))
  if(i<0)throw Error('Invalid clues: '+name)
  clues[i]=goal[i]
 }
 return b
}
export const campaign=[
 make('Windowlight','mirror',['0110','2002','1221','0110'],[0,1,4,8,9,12]),
 make('Rose on the Fold','fold',['0121','2012','2012','0121'],[0,2,4,5,7]),
 make('Field Notes','turn',['0102','2210','0122','2010'],[1,3,4,5]),
 make('River Stitch','diagonal',['0102','1020','0211','2012'],[1,3,5,6,10]),
 make('Evening Star','mirror',['02120','11211','20102','02220','21012'],[0,1,5,8,10,12,16,20]),
 make('Tea Leaves','fold',['10221','01020','22102','01020','10221'],[0,2,6,9,14]),
 make('Pinwheel Lantern','pinwheel',['0210','1002','2001','0120'],[0,1]),
 make('Moth Garden','turn',['021012','122001','201012','210102','100221','210120'],[0,2,6,8,11,13,16])
]
export function daily(date=new Date()){
 const day=Math.floor(date.getTime()/86400000),key=date.toISOString().slice(0,10), original=campaign[2+((day%6)+6)%6]
 const spin=((Math.floor(day/6)%3)+3)%3
 const turn=Math.floor(day/18)%2!==0
 const palette=a=>(turn?a.slice().reverse():a).map(i=>i<0?i:(i+spin)%3)
 const goal=palette(original.goal)
 return {...original,name:'Daily Quilt',goal,counts:counters(original.n,goal),clues:palette(original.clues),key}
}
export const complete=(puzzle,current)=>current.every((v,i)=>v===puzzle.goal[i])
