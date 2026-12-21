const clock=date=>date.toISOString().slice(0,10)
export function tune(seed,length=40){
 let v=Number(seed)>>>0
 return Array.from({length},()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)>>>29)%4)
}
export function dateSeed(date=new Date()){
 const key=clock(date)
 return {key,seed:Number(key.replaceAll('-',''))+319792}
}
export const roundLength=round=>round+2
export function answer(sequence,input,note){
 if(sequence[input.length]!==note)return {ok:false,complete:false,input}
 const out=[...input,note]
 return {ok:true,complete:out.length===sequence.length,input:out}
}
