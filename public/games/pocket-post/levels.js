import {makeBoard,transform,utcKey} from './engine.js'
const list=[
 ['First Pickup',['.....','.....','.A.a.','.....','.....'],1],
 ['Double Delivery',['.....','.A.a.','.....','.B.b.','.....'],1],
 ['Round the Shelf',['..a..','BA...','.#...','b....','...#.'],3],
 ['Overnight',['#B#..','b....','.....','..a..','.A..#'],5],
 ['Cross Town',['#.#b.','..#.A','..B..','a....','.....'],6],
 ['Loading Bay',['...B#','#a#..','..b..','...A#','.....'],6],
 ['Three Stamps',['#..#.','.....','...#.','...bc','a.CAB'],7],
 ['Letter Carrier',['....c','b.a..','.C#..','...#.','.BA##'],9],
 ['Sorting Annex',['....Bc','.....#','.....#','...b.#','......','.aA.#C'],9],
 ['Express Route',['....#.','.....c','...#bA','a#....','..#...','..BC#.'],10],
 ['Last Collection',['.#...b','...a#.','...#.A','.....C','B....c','#.#...'],11],
 ['The Stamp Vault',['..#.cB','......','.b.##.','..#CAa','.#....','.....#'],11],
 ['All Addresses',['A.#.Cb','..#...','....#.','#.#.c.','......','...B#a'],13],
 ['Postmaster',['..#.C.','#A#.a.','....c.','B.##b.','......','.##...'],14],
]
export const campaign=list.map(([name,rows,par])=>({...makeBoard(rows,name),par}))
export function dailyBoard(date){
 const day=Math.floor(date.getTime()/86400000)
 const index=((day%8)+8)%8, pattern=Math.floor(day/8)
 const [,rows,par]=list[index+6]
 return {...makeBoard(transform(rows,((pattern%4)+4)%4, Math.floor(pattern/4)%2!==0),'Daily Dispatch'),par,key:utcKey(date)}
}
