import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';
const raw=[
[['🍪','🍋','🍪','🍋','🍪'],'🍋',['🍎','🍪','🍐'],'Alternating cookies and lemons'],
[['●','▲','■','●','▲'],'■',['●','▲','◆'],'A repeating three-shape cycle'],
[['2','4','6','8','10'],'12',['11','13','14'],'Add two each time'],
[['1','3','6','10','15'],'21',['20','22','25'],'Add 2, 3, 4, 5, then 6'],
[['16','8','4','2'],'1',['0','3','4'],'Halve each time'],
[['1','2','4','8'],'16',['12','14','10'],'Double each time'],
[['A','B','B','A','B'],'B',['A','C','D'],'A-B-B repeats'],
[['🍎','🍏','🍎','🍏','🍎'],'🍏',['🍐','🍎','🍊'],'Alternate red and green'],
[['3','6','9','12'],'15',['14','16','18'],'Add three each time'],
[['10','9','7','4'],'0',['1','2','3'],'Subtract 1, 2, 3, then 4'],
[['1','1','2','3','5'],'8',['6','7','10'],'Add the two previous numbers'],
[['2','3','5','7','11'],'13',['12','14','15'],'Prime numbers in order'],
[['A','C','E','G'],'I',['H','J','K'],'Skip one letter each time'],
[['🌑','🌓','🌕','🌗','🌑'],'🌓',['🌕','🌗','☀️'],'Four lunar phase symbols repeat'],
[['9','7','5','3'],'1',['2','0','4'],'Subtract two each time'],
[['7','14','21','28'],'35',['32','34','36'],'Add seven each time'],
[['☀️','🌧️','🌧️','☀️','🌧️'],'🌧️',['☀️','❄️','🌈'],'Sun, rain, rain repeats'],
[['1','4','9','16'],'25',['20','24','30'],'Perfect squares in order'],
[['2','5','8','11'],'14',['12','13','15'],'Add three each time'],
[['100','90','80','70'],'60',['50','65','75'],'Subtract ten each time'],
[['3','6','12','24'],'48',['36','42','45'],'Double each time'],
[['Z','X','V','T'],'R',['Q','S','P'],'Go backward two letters'],
[['4','7','11','16'],'22',['20','21','23'],'Add 3, 4, 5, then 6'],
[['🎀','⭐','⭐','🎀','⭐'],'⭐',['🎀','💎','🌙'],'Ribbon, star, star repeats']
];export const levels=raw.map(([sequence,right,others,why],i)=>({sequence,right,options:shuffled([right,...others],rng(i+21)),why}));
export const create=(level=0,score=0)=>({level,score,picked:null});export function choose(s,v){return s.picked!==null||!levels[s.level].options.includes(v)?s:{...s,picked:v,score:s.score+(v===levels[s.level].right?1:0)}}
