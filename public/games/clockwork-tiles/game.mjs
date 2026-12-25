import{btn,grid}from'../logic-kit/runner.mjs?fx=1'
const near=(a,b,n)=>Math.abs(Math.floor(a/n)-Math.floor(b/n))+Math.abs(a%n-b%n)===1;
const defs=[
 ['First gears',3,[7,4,3,6,7,8]],
 ['Copper pocket',3,[5,2,1,4,7,6,3,0,1,2]],
 ['Clock face',4,[14,10,9,5,4,8,12,13,14,15]],
 ['Grand clock',4,[14,13,9,5,6,7,11,15,14,10,6,2,1,5,9,8,12,13]]
]
function slide(s,i,n){let blank=s.indexOf(0);if(!Number.isInteger(i)||i<0||i>=s.length||!near(i,blank,n))return;[s[blank],s[i]]=[s[i],s[blank]];return s}
const levels=defs.map(([name,n,scramble])=>{let target=Array.from({length:n*n},(_,i)=>(i+1)%(n*n)),start=[...target],path=[];for(let i of scramble){let b=start.indexOf(0);if(slide(start,i,n))path.push(b)}return{name,n,target,start,path:path.reverse()}})
export const model={id:'clockwork-tiles',name:'Clockwork Tiles',tagline:'Slide numbered tiles to repair a tiny clock.',description:'Classic sliding 8- and 15-puzzles styled as brass clockwork. Scrambled from the original board via legal moves, every layout can be solved.',theme:['#f4be78','#493a32','#4c301f'],emoji:'⚙️',rules:'Tap a numbered tile next to the empty space to slide it into that gap. Arrange the tiles in reading order, smallest to biggest, with the gap at the lower right. Every scramble starts from a solved board and is reachable.',tip:'Slide neighboring tiles into the empty socket.',how:['Tap a tile next to the empty spot.','Slide pieces until numbers read in order.','Put the empty space in the lower-right corner.'],highlights:['Two classic 8-puzzles and two 15-puzzles','Guaranteed solvable legal scrambles'],levels,init:l=>[...l.start],valid:(s,l)=>Array.isArray(s)&&s.length===l.n*l.n,apply:(s,a,l)=>slide(s,a,l.n),isWin:(s,l)=>s.every((v,i)=>v===l.target[i]),solutionMoves:l=>l.path,status:(s,l)=>s.filter((v,i)=>v===l.target[i]).length+' / '+s.length+' pieces in position',draw:(s,l)=>grid(l.n,l.n,s.map((v,i)=>v?btn(i,v,'cell '+(v===l.target[i]?'filled':''),'Tile '+v):'<div class="wall" style="background:#1d1c1c;box-shadow:inset 0 2px 4px #0008" aria-label="Empty socket">·</div>').join(''))}
