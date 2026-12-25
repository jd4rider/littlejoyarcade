import {rng,shuffled} from '../_casual-100-kit/common.mjs?fx=1';
const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const circ=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const h=(...colors)=>colors.map((c,i)=>rect(0,100*i/colors.length,150,100/colors.length,c)).join('');
const v=(...colors)=>colors.map((c,i)=>rect(150*i/colors.length,0,150/colors.length,100,c)).join('');
const nord=(bg,outer,inner=null)=>rect(0,0,150,100,bg)+rect(45,0,16,100,outer)+rect(0,42,150,16,outer)+(inner?rect(49,0,8,100,inner)+rect(0,46,150,8,inner):'');
const star=(cx,cy,r,fill)=>'<polygon fill="'+fill+'" points="'+Array.from({length:10},(_,i)=>{let a=-Math.PI/2+i*Math.PI/5,z=i%2?r*.382:r;return (cx+Math.cos(a)*z)+','+(cy+Math.sin(a)*z)}).join(' ')+'"/>';
const raw=[
['Japan','An island nation east of the Korean peninsula.',rect(0,0,150,100,'#fff')+circ(75,50,30,'#bc002d'),'Tokyo is its capital.'],
['France','A western European country with Paris as its capital.',v('#0055a4','#fff','#ef4135'),'Paris stands on the Seine.'],
['Germany','Berlin is the capital of this central European country.',h('#171717','#dd0000','#ffce00'),'Berlin is in northeastern Germany.'],
['Italy','A Mediterranean peninsula shaped like a boot.',v('#009246','#fff','#ce2b37'),'Rome is its capital.'],
['Belgium','Brussels is the capital of this country.',v('#151515','#fedd00','#ef3340'),'Belgium borders France and the Netherlands.'],
['Netherlands','Amsterdam and many canals are here.',h('#ae1c28','#fff','#21468b'),'It borders the North Sea.'],
['Poland','Warsaw is the capital of this country.',h('#fff','#dc143c'),'Poland borders the Baltic Sea.'],
['Austria','A landlocked country that includes the eastern Alps.',h('#ed2939','#fff','#ed2939'),'Vienna is its capital.'],
['Switzerland','A landlocked country famous for the Alps.',rect(0,0,150,100,'#d52b1e')+rect(65,24,20,52,'#fff')+rect(49,40,52,20,'#fff'),'It neighbors France, Italy, Germany and Austria.'],
['Finland','Helsinki is its capital, beside the Baltic Sea.',nord('#fff','#003580'),'Finland also borders Sweden and Norway.'],
['Sweden','Stockholm spans islands in this Nordic country.',nord('#006aa7','#fecc02'),'Sweden is on the Scandinavian peninsula.'],
['Norway','Fjords line the west coast of this Nordic country.',nord('#ba0c2f','#fff','#00205b'),'Oslo is its capital.'],
['Denmark','Copenhagen is the capital of this Nordic country.',nord('#c60c30','#fff'),'Denmark includes the Jutland peninsula.'],
['Iceland','An island country in the North Atlantic.',nord('#02529c','#fff','#dc1e35'),'Reykjavík is its capital.'],
['Ireland','Dublin is the capital of this island country.',v('#169b62','#fff','#ff883e'),'The island is west of Great Britain.'],
['Ukraine','Kyiv is the capital of this European country.',h('#0057b7','#ffd700'),'Ukraine borders the Black Sea.'],
['Romania','Bucharest is the capital of this country.',v('#002b7f','#fcd116','#ce1126'),'Romania contains part of the Carpathian Mountains.'],
['Vietnam','Hanoi is the capital of this Southeast Asian country.',rect(0,0,150,100,'#da251d')+star(75,50,30,'#ff0'),'Vietnam lies on the eastern coast of the Indochinese peninsula.'],
['Bangladesh','Dhaka is the capital of this South Asian country.',rect(0,0,150,100,'#006a4e')+circ(66,50,30,'#f42a41'),'Many rivers flow through Bangladesh.'],
['Chile','A long, narrow country on South America’s Pacific coast.',rect(0,0,150,50,'#fff')+rect(0,50,150,50,'#d52b1e')+rect(0,0,50,50,'#0039a6')+star(25,25,15,'#fff'),'Santiago is its capital.'],
['Czechia','Prague is the capital of this landlocked country.',h('#fff','#d7141a')+'<polygon points="0,0 75,50 0,100" fill="#11457e"/>','Czechia is in central Europe.'],
['Estonia','Tallinn sits on the Baltic coast of this country.',h('#0072ce','#161616','#fff'),'Estonia is south of Finland across the Gulf of Finland.'],
['Latvia','Riga is the capital of this Baltic country.',rect(0,0,150,100,'#9e3039')+rect(0,40,150,20,'#fff'),'Latvia is between Estonia and Lithuania.'],
['Luxembourg','A small landlocked country between Belgium, France and Germany.',h('#ef3340','#fff','#00a3e0'),'Luxembourg City is its capital.']
];
export const levels=raw.map(([answer,clue,flag,fact],i)=>({answer,clue,flag,fact,options:shuffled([answer,...shuffled(raw.filter(x=>x[0]!==answer).map(x=>x[0]),rng(i*7+11)).slice(0,3)],rng(i+2))}));
export const create=(level=0,score=0)=>({level,score,picked:null});export function choose(s,v){return s.picked!==null||!levels[s.level].options.includes(v)?s:{...s,picked:v,score:s.score+(v===levels[s.level].answer?1:0)}}
