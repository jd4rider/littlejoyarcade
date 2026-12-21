export const pits=player=>Array.from({length:6},(_,i)=>i+(player?7:0))
export const store=player=>player?13:6
export const fresh=()=>({board:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],turn:0,done:false,last:-1,captured:0})
export function move(state,pit){
 const {turn,done}=state
 if(done||!pits(turn).includes(pit)||!state.board[pit])return state
 const board=[...state.board], opp=store(1-turn), home=store(turn), seeds=board[pit]
 board[pit]=0
 let last=pit,captured=0
 for(let i=0;i<seeds;i++){
  do{last=(last+1)%14}while(last===opp)
  board[last]++
 }
 if(pits(turn).includes(last)&&board[last]===1&&board[12-last]>0){
  captured=board[12-last]+1;board[home]+=captured;board[last]=0;board[12-last]=0
 }
 const over=[0,1].some(side=>pits(side).every(i=>board[i]===0))
 if(over)for(const side of [0,1])for(const i of pits(side)){board[store(side)]+=board[i];board[i]=0}
 return {board,turn:last===home?turn:1-turn,done:over,last,captured}
}
function score(s,player){
 const b=s.board,other=1-player
 const diff=b[store(player)]-b[store(other)]
 const own=pits(player).reduce((a,i)=>a+b[i],0),opp=pits(other).reduce((a,i)=>a+b[i],0)
 return s.done?(Math.sign(diff)*1000+diff):7*diff+(own-opp)*.4
}
export function choose(state,depth=3){
 const player=state.turn
 function utility(s,n){
  if(n===0||s.done)return score(s,player)
  const a=pits(s.turn).filter(i=>s.board[i]).map(i=>utility(move(s,i),n-1))
  return s.turn===player?Math.max(...a):Math.min(...a)
 }
 return pits(player).filter(i=>state.board[i]).reduce((best,i)=>{
  const value=utility(move(state,i),Math.max(0,depth-1))
  return !best||best.value<value?{pit:i,value}:best
 },null)?.pit??null
}
