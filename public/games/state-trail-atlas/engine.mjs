// Original route boards. All drawn connections are real shared state
// boundaries (including river boundaries; point-only and lake-only omitted).
// Schematic positions are illustrative, never cartographic state outlines.
export const states={
 WA:['Washington','Olympia'],OR:['Oregon','Salem'],CA:['California','Sacramento'],ID:['Idaho','Boise'],MT:['Montana','Helena'],WY:['Wyoming','Cheyenne'],NV:['Nevada','Carson City'],UT:['Utah','Salt Lake City'],CO:['Colorado','Denver'],AZ:['Arizona','Phoenix'],NM:['New Mexico','Santa Fe'],TX:['Texas','Austin'],OK:['Oklahoma','Oklahoma City'],
 ND:['North Dakota','Bismarck'],SD:['South Dakota','Pierre'],NE:['Nebraska','Lincoln'],KS:['Kansas','Topeka'],MN:['Minnesota','Saint Paul'],IA:['Iowa','Des Moines'],MO:['Missouri','Jefferson City'],WI:['Wisconsin','Madison'],IL:['Illinois','Springfield'],MI:['Michigan','Lansing'],IN:['Indiana','Indianapolis'],OH:['Ohio','Columbus'],PA:['Pennsylvania','Harrisburg'],
 KY:['Kentucky','Frankfort'],VA:['Virginia','Richmond'],TN:['Tennessee','Nashville'],NC:['North Carolina','Raleigh'],SC:['South Carolina','Columbia'],MS:['Mississippi','Jackson'],AL:['Alabama','Montgomery'],GA:['Georgia','Atlanta'],FL:['Florida','Tallahassee'],ME:['Maine','Augusta'],NH:['New Hampshire','Concord'],VT:['Vermont','Montpelier'],MA:['Massachusetts','Boston'],CT:['Connecticut','Hartford'],RI:['Rhode Island','Providence'],NY:['New York','Albany'],NJ:['New Jersey','Trenton'],MD:['Maryland','Annapolis'],WV:['West Virginia','Charleston'],AR:['Arkansas','Little Rock'],LA:['Louisiana','Baton Rouge']
};
function trip(name,sub,positions,edges,start,stops,finish,budget,region,color){return {name,sub,positions,edges:edges.split(' ').map(s=>s.split('-')),start,stops,finish,budget,region,color}}
export const trips=[
 trip('Pacific Crest','The northwest mountains',{WA:[18,17],OR:[18,46],CA:[13,83],ID:[48,40],MT:[78,20],WY:[78,69],NV:[42,82]},'WA-OR WA-ID OR-ID OR-NV OR-CA ID-MT ID-WY ID-NV MT-WY NV-CA','WA',['OR','ID','MT'],'WY',5,'Northwest','#6ed6b7'),
 trip('Desert Highways','Cross the Mountain West',{CA:[12,45],NV:[35,20],UT:[58,23],CO:[85,20],AZ:[36,66],NM:[61,70],OK:[86,52],TX:[87,86]},'CA-NV CA-AZ NV-UT NV-AZ UT-AZ UT-CO AZ-NM CO-NM CO-OK NM-OK NM-TX OK-TX','CA',['NV','UT','NM'],'TX',5,'Southwest','#f7c76a'),
 trip('Prairie Passage','Follow the Great Plains',{ND:[15,16],MN:[42,16],SD:[15,48],IA:[42,49],MO:[69,49],NE:[15,82],KS:[40,82],OK:[65,82],TX:[88,82]},'ND-SD ND-MN SD-MN SD-IA SD-NE NE-KS NE-IA NE-MO KS-MO KS-OK IA-MN IA-MO MO-OK OK-TX','MN',['ND','SD','KS'],'TX',6,'Great Plains','#ebc77e'),
 trip('Lake Country','Connect the upper Midwest',{MN:[13,15],WI:[38,15],MI:[68,15],IA:[13,50],IL:[38,52],IN:[61,52],OH:[85,51],MO:[17,83],PA:[85,85]},'MN-WI MN-IA WI-IA WI-IL WI-MI IA-IL IA-MO IL-MO IL-IN IN-MI IN-OH MI-OH OH-PA','IA',['WI','MI','OH'],'PA',5,'Great Lakes','#78c9f5'),
 trip('Sweet Southern Trail','Visit the southeastern capitals',{KY:[15,14],VA:[81,14],TN:[41,37],NC:[82,40],MS:[14,69],AL:[39,70],GA:[64,69],SC:[88,66],FL:[65,91]},'KY-VA KY-TN VA-NC VA-TN TN-NC TN-GA TN-AL TN-MS NC-GA NC-SC SC-GA GA-AL GA-FL AL-MS AL-FL','KY',['TN','SC','GA','FL'],'AL',6,'Southeast','#f3ae90'),
 trip('New England Loop','A northeastern road journal',{ME:[88,14],NH:[73,36],VT:[52,24],NY:[28,40],MA:[73,61],RI:[89,85],CT:[61,85],PA:[12,74],NJ:[35,88]},'ME-NH NH-VT NH-MA VT-MA VT-NY MA-NY MA-CT MA-RI CT-NY CT-RI NY-PA NY-NJ PA-NJ','ME',['VT','MA','CT'],'NJ',7,'Northeast','#c5adf7'),
 trip('Appalachian Ridge','From the Atlantic toward the hills',{NJ:[86,15],PA:[58,18],OH:[25,17],MD:[85,46],WV:[55,49],VA:[85,77],KY:[29,65],TN:[30,91]},'NJ-PA PA-OH PA-MD PA-WV OH-WV OH-KY MD-WV MD-VA WV-VA WV-KY KY-VA KY-TN VA-TN','NJ',['PA','MD','WV'],'TN',6,'Appalachia','#b2d89b'),
 trip('Mississippi Journey','The central river states',{MN:[13,14],WI:[38,14],IA:[13,42],IL:[38,42],KY:[65,42],MO:[13,69],TN:[65,67],AR:[33,89],LA:[58,89],MS:[87,89]},'MN-WI MN-IA WI-IA WI-IL IA-IL IA-MO IL-MO IL-KY MO-KY MO-TN MO-AR KY-TN TN-AR TN-MS AR-MS AR-LA LA-MS','MN',['IA','MO','AR','LA'],'TN',6,'Mississippi Valley','#8ddcce')
];
export const adjacent=(t,a,b)=>t.edges.some(([x,y])=>x===a&&y===b||x===b&&y===a)
export const progress=(t,route)=>{let i=0;for(const code of route){if(t.stops[i]===code)i++}return i}
export const remaining=(t,route)=>t.budget-route.length+1
export const complete=(t,route)=>route.at(-1)===t.finish&&progress(t,route)===t.stops.length
export const target=(t,route)=>t.stops[progress(t,route)]??t.finish
export function routeValid(t,route){
 if(!Array.isArray(route)||route[0]!==t.start||route.length>t.budget+1||new Set(route).size!==route.length||!route.every(x=>Object.hasOwn(t.positions,x)))return false
 return route.every((x,i)=>i===0||adjacent(t,route[i-1],x))
}
export function move(t,route,code){
 if(!routeValid(t,route)||complete(t,route))return {ok:false,reason:'already'}
 if(!remaining(t,route))return {ok:false,reason:'fuel'}
 if(route.includes(code))return {ok:false,reason:'visited'}
 if(!adjacent(t,route.at(-1),code))return {ok:false,reason:'border'}
 let path=[...route,code];return {ok:true,path,checkpoint:progress(t,path)>progress(t,route),won:complete(t,path)}
}
export function findRoute(t,route=[t.start]){
 if(!routeValid(t,route))return null
 const q=[route.slice()];for(let i=0;i<q.length;i++){let p=q[i];if(complete(t,p))return p;if(remaining(t,p)===0||p.at(-1)===t.finish)continue;for(const x of Object.keys(t.positions)){if(!p.includes(x)&&adjacent(t,p.at(-1),x))q.push([...p,x])}}
 return null
}
export function hint(t,path){let p=findRoute(t,path);return p&&p.length>path.length?{next:p[path.length],steps:p.length-path.length}:null}
