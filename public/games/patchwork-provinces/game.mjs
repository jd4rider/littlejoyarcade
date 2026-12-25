import{numGrid,numsInit,numsApply,numsMoves,numsValid,groups,range}from'../logic-100-kit/math.mjs'
function fromRegions(name,n,regions,more=[]){let target=Array(n*n).fill(0),given=[];for(let g of regions){g.forEach(i=>target[i]=g.length);given.push(g[0])}given.push(...more);return{name,n,max:Math.max(...target),target,given}}
const levels=[
 fromRegions('Pocket map',3,[[0,1],[2],[3,4,6,7],[5,8]]),
 fromRegions('River map',4,[[0,1],[2,3,7],[4],[5,6,9,10],[8,12],[11],[13,14,15]]),
 fromRegions('Little republic',4,[[0,1,4],[2,3],[5],[6,7,10],[8,9,12,13],[11,15],[14]]),
 fromRegions('Province capital',4,[[0,1,2,6],[3,7,11],[4,5,9],[8,12,13,14],[10],[15]])
]
function done(s,l){if(s.v.some(v=>!v))return false;for(let value=1;value<=l.max;value++)if(groups(s.v,l.n,v=>v===value).some(g=>g.length!==value))return false;return true}
export const model={id:'patchwork-provinces',name:'Patchwork Provinces',tagline:'Fill each province to match its own area.',description:'Fillomino logic maps. Write a number in every square. Connected patches of equal numbers must have exactly that number of cells, including all prefilled clues.',theme:['#f5ca8d','#625248','#382d22'],emoji:'🗺️',rules:'Fill blank tiles with digits. Every side-connected group of the same number must contain exactly that many squares: a region of 3s has three squares, a 1 stands alone. The numbered clues cannot be changed. Separate equal-size regions must not touch by a side.',tip:'Every number describes the area of its province.',how:['Select a blank tile, choose a digit.','Join equal digits into the correct region size.','Do not let two equal-value regions touch.'],highlights:['Four Fillomino maps','Number keypad and region-size feedback'],levels,init:numsInit,valid:numsValid,apply:numsApply,isWin:done,solutionMoves:numsMoves,status:(s,l)=>s.v.filter(Boolean).length+' / '+s.v.length+' squares assigned',draw:(s,l)=>numGrid(s,l,{bad:i=>s.v[i]&&groups(s.v,l.n,v=>v===s.v[i]).some(g=>g.includes(i)&&g.length>s.v[i])})}
