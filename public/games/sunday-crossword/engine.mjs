// Original mini crossword layouts and clues. Each crossing is independently checked.
const original=[
 [['HOME','RANK','HEAR','MOON'],['A place you live','Position in a list','Perceive a sound','Earth’s natural satellite']],
 [['BAKE','NEED','BEAN','KITE'],['Cook in the oven','Require something','A seed in a pod','A toy lifted by wind']],
 [['CORK','LADY','COAL','REED'],['Bottle stopper material','A woman, politely','Black fuel from the ground','Tall waterside grass']],
 [['FARM','MEET','FOAM','ROSE'],['Land where crops grow','Come together','Bubbles on a wave','A thorny flower']],
 [['LIME','EDDY','LAKE','MOOD'],['A green citrus fruit','A little swirling current','Large inland body of water','Emotional state']],
 [['BOAT','LEAF','BELL','AREA'],['A small watercraft','Green part of a plant','Ringing object','A region or space']]
];
export const puzzles=original.map(([words,clues])=>{let cells=[[0,1,2,3],[12,13,14,15],[0,4,8,12],[2,6,10,14]],answer=Array(16).fill('#');for(let k=0;k<4;k++)cells[k].forEach((i,j)=>{let l=words[k][j];if(answer[i]!=='#'&&answer[i]!==l)throw Error('Bad crossword crossing');answer[i]=l});return {answer,entries:cells.map((cells,i)=>({cells,clue:clues[i],number:[1,3,1,2][i],dir:i<2?'Across':'Down'}))}})
export function create(level=0){return {level,letters:puzzles[level].answer.map(x=>x==='#'?'#':'')}}
export function put(s,entry,i,letter){let p=puzzles[s.level],e=p.entries[entry];if(!e.cells.includes(i)||!/^([A-Z]|)$/.test(letter))return s;let letters=[...s.letters];letters[i]=letter;return {...s,letters}}
export function won(s){return s.letters.join('')===puzzles[s.level].answer.join('')}
