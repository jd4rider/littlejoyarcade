export const CHALLENGE_SAVE='lja:petal-parade:challenges:v1';
export const readChallenges=storage=>{
 try{
  const s=JSON.parse(storage.getItem(CHALLENGE_SAVE)||'{}')
  const active=s.active&&typeof s.active==='object'&&!Array.isArray(s.active)?s.active:{},
        best=s.best&&typeof s.best==='object'&&!Array.isArray(s.best)?s.best:{}
  return {mode:s.mode==='challenge'?'challenge':'campaign',tier:Number.isInteger(s.tier)&&s.tier>=0&&s.tier<3?s.tier:0,id:Number.isInteger(s.id)&&s.id>=1&&s.id<=500?s.id:1,active,best}
 }catch{return {mode:'campaign',tier:0,id:1,active:{},best:{}}}
}
export function saveChallenges(storage,p){try{storage.setItem(CHALLENGE_SAVE,JSON.stringify(p))}catch{}}
export function validState(level,s){
 if(!s||!Array.isArray(s.board)||s.board.length!==level.board.length||!Array.isArray(s.collected)||!Number.isInteger(s.moves)||s.moves<0)return false
 const colors=new Set(level.board.flat()),cap=level.cap,c=new Set(s.collected)
 if(c.size!==s.collected.length||s.collected.some(x=>!colors.has(x)))return false
 if(s.board.some(a=>!Array.isArray(a)||a.length>cap||a.some(x=>!colors.has(x))||(a.length===cap&&a.every(x=>x===a[0]))))return false
 const totals=new Map;for(const x of s.board.flat())totals.set(x,(totals.get(x)||0)+1)
 return [...colors].every(x=>(totals.get(x)||0)===(c.has(x)?0:cap))
}
