export const STEP=1/120
export const ROUTES=[
  {name:'Seedling',length:17,beat:.69,window:.19,required:.70},
  {name:'Evening',length:21,beat:.54,window:.17,required:.74},
  {name:'Cloudburst',length:23,beat:.44,window:.145,required:.78},
]
export function notes(stage){
  const r=ROUTES[stage],a=[]
  for(let i=0,t=1.6;t<r.length-.7;i++,t=1.6+i*r.beat){
    const lane=[0,1,2,1,0,2,0,1,2,2,1,0,2,1,1,0][(i+stage*3)%16]
    const hail=i>3&&(i+stage)%[9,7,6][stage]===0
    a.push({lane,t,hail,done:false})
  }
  return a
}
export function create(stage=0,practice=false){
  const chart=notes(stage)
  return {
    stage,practice,time:0,notes:chart,total:chart.filter(n=>!n.hail).length,
    score:0,combo:0,bestCombo:0,caught:0,missed:0,hail:0,mistaps:0,event:null,result:null,
  }
}
export function tap(m,lane){
  if(m.result||![0,1,2].includes(lane))return false
  const limit=m.practice?.25:ROUTES[m.stage].window
  const hit=m.notes.filter(n=>n.lane===lane&&!n.done&&Math.abs(n.t-m.time)<=limit).sort((a,b)=>Math.abs(a.t-m.time)-Math.abs(b.t-m.time))[0]
  if(!hit){m.combo=0;m.mistaps++;if(!m.practice)m.score=Math.max(0,m.score-2);m.event={kind:'early',lane};return false}
  hit.done=true
  if(hit.hail){m.hail++;m.combo=0;m.score=Math.max(0,m.score-15);m.event={kind:'hail',lane};return false}
  m.combo++;m.caught++;m.bestCombo=Math.max(m.bestCombo,m.combo)
  const crisp=Math.abs(hit.t-m.time)<.073
  m.score+=(crisp?15:10)+Math.max(0,Math.min(6,m.combo)-1)*2
  m.event={kind:crisp?'perfect':'good',lane}
  return true
}
export function tick(m){
  if(m.result)return
  m.time+=STEP
  for(const n of m.notes){
    if(!n.done&&m.time>n.t+(m.practice?.25:ROUTES[m.stage].window)){
      n.done=true
      if(!n.hail){m.combo=0;m.missed++;m.event={kind:'miss',lane:n.lane}}
    }
  }
  if(m.time>=ROUTES[m.stage].length){
    m.result=m.practice?'practice':m.caught-m.hail-Math.floor(m.mistaps/3)>=Math.ceil(m.total*ROUTES[m.stage].required)?'pass':'fail'
  }
}
