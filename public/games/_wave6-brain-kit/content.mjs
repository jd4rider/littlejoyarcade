const game=(id,name,icon,theme,kind,tagline,rules,rounds)=>({id,name,icon,theme,kind,tagline,rules,rounds})
const rot=(a,n)=>a.slice(n%a.length).concat(a.slice(0,n%a.length))
const parcels=['✉','🎁','📦','🧺','📚','🪴'], destinations=['Oak','Pine','Maple','Birch','Cedar','Willow'];
const memory=Array.from({length:6},(_,i)=>{let n=i<3?4:5;const icons=rot(parcels,i).slice(0,n),names=rot(destinations,i+1).slice(0,n);return {prompt:'Remember the parcel addresses, then deliver.',icons,names,answer:Array.from({length:n},(_,j)=>(j+i+1)%n)}});
const notes=['E4','F4','G4','A4','B4','C5','D5','E5','F5'];
const staff=[0,4,8,2,5,7,1,3,6].map((answer,i)=>({prompt:'Place the single note '+notes[answer]+' on the treble staff.',answer,start:(answer+3+i)%9===answer?(answer+1)%9:(answer+3+i)%9}));
const measures=[['3/4',6,[2,2,4,1,1,8]],['4/4',8,[1,2,3,4,6,8]],['2/4',4,[1,1,2,3,6,8]],['6/8',6,[1,1,2,2,3,4]],['5/4',10,[1,2,2,3,4,6]],['7/8',7,[1,2,2,3,4,6]]].map(([signature,units,cards])=>({signature,units,cards,prompt:'Fill this '+signature+' measure with exact durations.'}));
const adds=[[47,38],[56,67],[385,247],[698,304],[796,185],[585,786],[426,597],[95,47]].map(([a,b])=>({prompt:'Complete the sum and every carry box.',a,b}));
const factors=[36,42,84,90,150,231,198,245].map(n=>({prompt:'Break '+n+' into prime factors.',n}));
const trains=[[17,5],[29,6],[35,4],[42,7],[53,8],[61,9],[25,3],[47,7]].map(([total,capacity])=>({prompt:'Pack '+total+' parcels, '+capacity+' per full carriage.',total,capacity}));
const scales=[[2,3,15],[3,2,20],[4,1,17],[2,5,19],[5,3,28],[3,0,24],[4,4,12],[1,9,14]].map(([a,b,total])=>({prompt:'Find the weight of one mystery stone.',a,b,total}));
const coords=[[[-2,1],[2,-1]],[[0,2],[-1,-2],[2,0]],[[-3,0],[1,3],[0,-3]],[[-2,-3],[3,2],[-1,0]],[[3,3],[-3,-3],[0,0]],[[-1,2],[2,1],[-2,-1],[1,-2]]].map((points,i)=>({prompt:'Plot these ordered points from left to right.',points,size:i<2?5:7}));
const fs=[
{examples:[[1,5],[3,9],[4,11]],input:6,rules:['x + 4','2x + 3','3x + 2'],answer:[1,15],outputs:[12,15,21]},
{examples:[[2,6],[4,12],[5,15]],input:7,rules:['3x','x + 4','2x + 2'],answer:[0,21],outputs:[11,16,21]},
{examples:[[0,2],[2,10],[4,18]],input:5,rules:['x + 2','3x + 2','4x + 2'],answer:[2,22],outputs:[7,17,22]},
{examples:[[2,4],[3,9],[4,16]],input:5,rules:['2x','x²','x + 2'],answer:[1,25],outputs:[10,25,7]},
{examples:[[2,2],[4,6],[6,10]],input:8,rules:['x + 0','2x − 2','x − 2'],answer:[1,14],outputs:[8,14,6]},
{examples:[[1,10],[2,9],[5,6]],input:8,rules:['11 − x','x + 9','2x + 8'],answer:[0,3],outputs:[3,17,24]}
].map(r=>({...r,prompt:'Find the machine rule, then predict the missing output.'}));
const gates=[['A AND B','and'],['A OR B','or'],['A XOR B (exactly one)','xor'],['NOT (A AND B)','nand'],['NOT (A OR B)','nor'],['A AND NOT B','andnot'],['NOT A OR B','notor'],['A XNOR B (same)','xnor']].map(([label,op])=>({prompt:'Complete the output for '+label+'.',label,op}));
const hist=[
 [[1,6,2,4,8,5,3,9],[[0,2],[3,5],[6,8],[9,11]]],[[11,22,18,35,29,15,33,27],[[10,19],[20,29],[30,39]]],[[4,5,8,1,2,7,10,12],[[1,4],[5,8],[9,12]]],[[-3,1,4,-1,0,3,-2,2],[[-3,-1],[0,2],[3,5]]],[[16,20,11,39,28,32,24,15],[[10,19],[20,29],[30,39]]],[[2,12,25,16,21,7,9,18,30],[[0,9],[10,19],[20,29],[30,39]]]
].map(([values,bins])=>({values,bins,prompt:'Sort every recorded value into the correct histogram interval.'}));
const median=[[[2,4,6,8,10],1,5,[3,5,9]],[[3,7,4,10,9],2,6,[5,6,8]],[[4,4,7,9,11],4,6,[5,6,10]],[[10,3,8,4,5],0,7,[7,10,15]],[[12,5,1,9,3],2,6,[2,6,9]],[[1,8,3,7,4],1,5,[4,5,9]]].map(([vals,index,replacement,options])=>{const xs=vals.map((v,i)=>i===index?replacement:v);return {vals,index,replacement,options,prompt:'Replace the highlighted value to reach BOTH statistics.',mean:xs.reduce((a,b)=>a+b,0)/xs.length,median:xs.slice().sort((a,b)=>a-b)[2]}});
const tense=[
 ['Yesterday, I ___ a bird. Tomorrow, I ___ another.',[['see','saw','will see'],['see','saw','will see']],[1,2]],
 ['Every morning, she ___ tea. Yesterday, she ___ coffee.',[['drink','drinks','drank'],['drinks','drank','will drink']],[1,1]],
 ['Last week, they ___ a fort. Next week, they ___ a garden.',[['build','built','will build'],['built','will build','builds']],[1,1]],
 ['Right now, he ___ a book. Yesterday, he ___ a letter.',[['reads','is reading','will read'],['writes','wrote','will write']],[1,1]],
 ['We ___ the answer yesterday. Usually, we ___ carefully.',[['knew','know','will know'],['thought','think','will think']],[0,1]],
 ['Yesterday, the dog ___ home. Right now, it ___ by the door.',[['ran','runs','will run'],['sat','will sit','is sitting']],[0,2]],
 ['Next year, we ___ a trip. Last year, we ___ at home.',[['take','took','will take'],['stay','stayed','will stay']],[2,1]]
].map(([prompt,groups,answer])=>({prompt,groups,answer}));
const atoms=[['H₂O',3,{H:2,O:1}],['CO₂',4,{C:1,O:2}],['NH₃',2,{N:1,H:3}],['CH₄',3,{C:1,H:4}],['O₂',5,{O:2}],['N₂',4,{N:2}],['H₂O₂',2,{H:2,O:2}],['C₆H₁₂O₆',1,{C:6,H:12,O:6}]].map(([formula,count,atoms])=>({formula,count,atoms,prompt:'Count each kind of atom in the displayed formula.'}));
const planets=['Mercury','Venus','Earth','Mars','Jupiter','Saturn','Uranus','Neptune'];
const orbits=[[2,0,3,1],[5,4,7,6],[7,0,2,4],[3,1,5,2,0],[6,4,0,7,2,5],[4,6,1,7,0,5,2,3]].map(indices=>({prompt:'Order these planets from closest to farthest from the Sun.',options:indices.map(i=>planets[i]),answer:indices.map((x,i)=>i).sort((a,b)=>indices[a]-indices[b])}));
const profiles=[[[1,3,2,4],[1,2,3,4],[1,4,2,4]],[[2,5,3,6],[2,3,4,6],[2,6,2,6]],[[5,7,3,6],[5,6,4,6],[5,4,5,6]],[[0,1,3,2,4],[0,3,1,2,4],[0,4,2,4,4]],[[4,3,5,2,6],[4,5,4,6,6],[4,6,2,5,6]],[[2,3,0,4],[2,4,4,4],[2,5,3,4]]].map(routes=>({prompt:'Choose the route with the least total uphill climb.',routes}));
export const GAMES=[
 game('address-archive','Address Archive','🏷️',['#8d9e7c','#314a38'],'memory','Remember which parcel belongs at which address.','Study the parcel-to-address mapping. Hide the key, then assign each parcel an address from memory. Each address is used once. Peek again whenever you need.',memory),
 game('staff-steps','Staff Steps','♮',['#8297b5','#293653'],'staff','Place individual notes on a treble staff.','Silent notation practice: place the named pitch by moving the isolated notehead up or down. The five treble lines from bottom to top are E4, G4, B4, D5, F5. Spaces between them are F4, A4, C5, E5.',staff),
 game('measure-morsels','Measure Morsels','♩',['#9a83b5','#3f345d'],'measure','Fill a musical measure with duration tiles.','Silent rhythm arithmetic, no melody: choose duration tiles whose combined length fills the time signature. Count in eighth-note units: eighth = 1, quarter = 2, dotted quarter = 3, half = 4, dotted half = 6, whole = 8.',measures),
 game('carry-column','Carry Column','🧮',['#789ca3','#264750'],'carry','Build the sum one place at a time.','Select each empty sum or carry box, then tap a digit. Work from the ones column leftward, including zero where there is no carry. The first result box may be zero.',adds),
 game('factor-foundry','Factor Foundry','⚙️',['#b98c65','#56392b'],'factor','Dismantle a number into prime factors.','Choose a prime that divides the remaining number exactly. Continue until the remaining number is one. Undo the most recent division to revise your factorization.',factors),
 game('remainder-rail','Remainder Rail','🚃',['#87a2c0','#2c4562'],'divide','Pack full carriages and carry the leftover parcels.','Set the number of full carriages and loose parcels. Every carriage must be full, and the remainder must be smaller than its capacity. Match the original load exactly.',trains),
 game('scale-stories','Scale Stories','⚖️',['#9aa26d','#3f4933'],'scale','Find an unknown stone weight by balancing totals.','Every mystery stone has the same whole-number weight. Change the weight until the left and right sides are equal. The known weights never change.',scales),
 game('coordinate-cabin','Coordinate Cabin','📍',['#77a59c','#284843'],'coords','Plot ordered pairs on a real coordinate grid.','Tap the requested points in the displayed order. X changes left or right and Y changes up or down; the crossing of the axes is (0,0). Tap a selected point to remove it.',coords),
 game('function-fountain','Function Fountain','⛲',['#6d98bc','#304762'],'function','Discover how a number machine works.','Use the input-to-output examples to discover the one working expression. Choose that rule and predict the new input’s output before checking.',fs),
 game('truth-table-teapot','Truth Table Teapot','🫖',['#ba8b80','#563934'],'logic','Fill the four outputs of a logic gate.','Tap each output cell to cycle ?, 0 and 1. A and B are binary inputs. AND means both, OR means at least one, XOR means exactly one, NOT flips 0 and 1.',gates),
 game('histogram-harbor','Histogram Harbor','📊',['#7faaa8','#28514f'],'hist','Build a chart from raw measurements.','Select a measurement card, then tap the correct inclusive interval. Each assignment grows that histogram bar. Choose a card again to reassign it.',hist),
 game('median-meadow','Median Meadow','🌼',['#a1a771','#4a5030'],'median','Repair a data set to hit two statistical targets.','Replace only the highlighted value. The arithmetic mean is the sum divided by the number of values. The median is the middle value after sorting. Match both targets.',median),
 game('tense-trestle','Tense Trestle','🌉',['#b08ca9','#513853'],'tense','Choose verbs that fit each point in time.','Read the time clues and the subject. Fill both gaps with verb forms that match the sentence. Check the complete sentence.',tense),
 game('atom-abacus','Atom Abacus','⚛️',['#8398b9','#343e61'],'atoms','Read molecule formulas and count their atoms.','Count-only chemistry practice. A subscript shows how many atoms of that element occur in one molecule; no subscript means one. Multiply each by the number of molecules shown.',atoms),
 game('orbit-order','Orbit Order','🪐',['#8e86bc','#373153'],'orbits','Arrange planets in order from the Sun.','Tap the planet cards from closest to farthest from the Sun by their orbital order. All cards in the current puzzle must be used once. Tap a selected card to remove it.',orbits),
 game('contour-cartographer','Contour Cartographer','⛰️',['#91a87a','#394935'],'contour','Read elevation profiles and minimize uphill climbing.','Each route starts and ends at the same heights. Add only increases in elevation along the route; do not subtract downhill sections. Select the route with the least total uphill climb.',profiles),
];
