export const MOVES={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0],wait:[0,0]}
export function board(name,rows,sweeps=[]){
  const width=rows[0].length,height=rows.length, flat=rows.join('')
  return {name,width,height,start:flat.indexOf('S'),exit:flat.indexOf('E'),pizza:flat.indexOf('P'),cake:flat.indexOf('C'),sweeps,walls:new Set([...flat].flatMap((c,i)=>c==='#'?[i]:[]))}
}
export function lightCells(b,turn){
  const cells=new Set()
  for(const [axis,first,last,start,end,offset=0] of b.sweeps){
    const length=last-first, cycle=length*2
    const tick=cycle?((turn+offset)%cycle+cycle)%cycle:0
    const line=first+Math.min(tick,cycle-tick)
    for(let k=start;k<=end;k++){
      const p=axis==='col'?k*b.width+line:line*b.width+k
      if(!b.walls.has(p))cells.add(p)
    }
  }
  return cells
}
export const startState=b=>({at:b.start,turn:0,pizza:false,cake:false,status:'running'})
export function neighbor(b,at,move){
  if(!Object.hasOwn(MOVES,move))return null
  const [dx,dy]=MOVES[move], x=at%b.width+dx,y=Math.floor(at/b.width)+dy
  if(x<0||x>=b.width||y<0||y>=b.height||b.walls.has(y*b.width+x))return null
  return y*b.width+x
}
export function step(b,s,move){
  if(s.status!=='running')return s
  const at=neighbor(b,s.at,move)
  if(at===null)return s
  const turn=s.turn+1
  if(lightCells(b,turn).has(at))return {...s,at,turn,status:'caught'}
  const pizza=s.pizza||at===b.pizza,cake=s.cake||at===b.cake
  return {at,turn,pizza,cake,status:at===b.exit&&pizza?'won':'running'}
}
export function direction(b,from,to){
  return Object.keys(MOVES).find(m=>m!=='wait'&&neighbor(b,from,m)===to)??null
}
export function findRoute(b,needCake=false,max=36){
  function gcd(a,c){return c?gcd(c,a%c):a}
  const period=b.sweeps.reduce((p,[,first,last])=>{const t=(last-first)*2||1;return p*t/gcd(p,t)},1)
  const queue=[[startState(b),[]]], seen=new Set()
  for(let i=0;i<queue.length;i++){
    const [s,route]=queue[i]
    if(s.status==='won'){if(!needCake||s.cake)return route;continue}
    if(route.length>=max)continue
    for(const m of Object.keys(MOVES)){
      const result=step(b,s,m)
      if(result===s||result.status==='caught')continue
      const key=[result.at,result.turn%period,result.pizza,result.cake].join('|')
      if(!seen.has(key)){seen.add(key);queue.push([result,[...route,m]])}
    }
  }
  return null
}
const levels=[
 ['Pizza on the Patio',['S.....','..#...','...P..','.C#...','.....E'],[['col',1,4,1,2,0]]],
 ['Deck Check',['S..#..','...#C.','.P....','.#..#.','....#E'],[['row',1,3,2,3,2]]],
 ['The Side Gate',['S.....#','.#..#..','...P...','.#..#..','..C...E'],[['col',1,5,1,3,1],['row',1,3,4,6,0]]],
 ['Hedge Fund',['S....#C','.#.#...','...P.#.','.##....','......E'],[['row',0,3,2,5,2],['col',2,5,2,4,0]]],
 ['Midnight Munchies',['S..#...','.P...#.','.#..C..','...#.#.','.#....E'],[['col',1,5,0,3,4],['row',1,4,2,6,2]]],
 ['The Last Slice',['S......','.##.##.','....#.P','.#..#..','..C...E'],[['col',2,5,0,4,0],['row',1,4,3,6,2]]]
]
export const campaign=levels.map(args=>board(...args))
// Daily run picks one of the extra-sweep layouts and changes both light phases.
export function daily(date=new Date()){
 const day=Math.floor(date.getTime()/86400000), source=levels[2+((day%4)+4)%4]
 const [name,rows,sweeps]=source
 const phases=sweeps.map(([axis,first,last,start,end,offset],i)=>[axis,first,last,start,end,offset+Math.floor(day/(i+2))])
 const candidate=board('Daily Stakeout: '+name,rows,phases)
 return {...(findRoute(candidate,true)?candidate:board('Daily Stakeout: '+name,rows,sweeps)),key:date.toISOString().slice(0,10)}
}
