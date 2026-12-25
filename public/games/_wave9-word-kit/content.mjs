const game=(id,name,icon,theme,kind,tagline,rules,rounds)=>({id,name,icon,theme,kind,tagline,rules,rounds});
const evidence=[
 ['The garden was watered twice today.',['8 a.m.: watered the garden.','A blue bird sat nearby.','4 p.m.: watered the garden again.','The shed was locked.'],[0,2]],
 ['Both workshop doors were unlocked.',['The front window was closed.','The front door was unlocked.','The table held two tools.','The rear door was unlocked.'],[1,3]],
 ['The library opens on both weekend days.',['Saturday: open 10–4.','Monday: closed.','Sunday: open 12–4.','The shelves are green.'],[0,2]],
 ['The bicycle needs two repairs: tire and light.',['The seat was adjusted.','Its rear tire is flat.','The basket is clean.','Its front light is missing.'],[1,3]],
 ['Two different birds visited the feeder.',['A finch landed at noon.','The feeder held seed.','A robin landed at dusk.','The fence is tall.'],[0,2]],
 ['The shipment included a plate and a mug.',['The crate was small.','A mug was packed inside.','A plate was packed inside.','The address was correct.'],[1,2]],
 ['Both the north and south paths were blocked.',['The north path had a closed gate.','The east path was clear.','The south path had a closed gate.','The west path was shady.'],[0,2]],
 ['The class used two kinds of paint.',['The room was quiet.','Students used watercolor.','Students used acrylic paint.','The desks were wooden.'],[1,2]]
].map(([claim,lines,answer])=>({prompt:'Mark the two notes that directly support the claim.',claim,lines,answer}));
const context=[
 ['The niffle was fluffy and soft. Lina rested her head on it to sleep.',['pillow','stone','spoon'],['fluffy and soft','Lina rested her head','Lina'],[0,1]],
 ['The glinter was a shiny tool. Omar used it to scoop soup.',['hammer','spoon','glove'],['shiny tool','used it to scoop soup','Omar'],[1,1]],
 ['The zarnel was enormous. It could carry twelve boxes at once.',['tiny bead','large container','piece of paper'],['once','could carry twelve boxes','zarnel'],[1,1]],
 ['Please frindle the gate before leaving; make sure it is shut.',['paint','open','close'],['before leaving','make sure it is shut','gate'],[2,1]],
 ['The blimber was waterproof, keeping the papers dry in the storm.',['rainproof cover','paper fan','glass cup'],['papers dry in the storm','storm','the papers'],[0,0]],
 ['The drindle crumbled into little pieces when pressed.',['fragile object','strong rope','metal rod'],['when pressed','crumbled into little pieces','drindle'],[0,1]],
 ['The tepper gleamed in the dark and helped us see the path.',['basket','lamp','blanket'],['in the dark','helped us see the path','us'],[1,1]],
 ['The snavel was icy cold and melted into water under the sun.',['ice','wood','cloth'],['under the sun','melted into water','snavel'],[0,1]]
].map(([passage,a,b,answer])=>({prompt:'Infer the invented word’s meaning, then choose the strongest clue.',passage,groups:[a,b],answer}));
const idioms=[
 ['I can lend a hand with your heavy boxes.',['help','borrow a glove','wave'],['carry a box','buy a glove','hide a box'],[0,0]],
 ['Please keep an eye on the soup.',['watch it','draw an eye','turn off the stove now'],['check that soup','paint a face','leave the room'],[0,0]],
 ['We have worked enough; let’s call it a day.',['stop working today','rename a weekday','start tomorrow’s work'],['put tools away','start a new project','change a calendar'],[0,0]],
 ['Mira got the ball rolling on the garden project.',['started the project','played a game','lost the project'],['made the first plan','kicked a ball','forgot the plan'],[0,0]],
 ['Sam is on the fence about joining the club.',['undecided','standing on wood','already enrolled'],['consider both choices','climb a fence','submit a form now'],[0,0]],
 ['That little puzzle was a piece of cake.',['easy','sweet','expensive'],['solved it quickly','baked a cake','bought a ticket'],[0,0]],
 ['Don’t spill the beans about the surprise.',['reveal the secret','drop food','wash vegetables'],['tell someone early','cook dinner','clean a table'],[0,0]],
 ['After dinner, I need to hit the books.',['study','throw books','build a shelf'],['review notes','drop books','carry a shelf'],[0,0]]
].map(([passage,a,b,answer],i)=>{const x=i%3,y=(i+1)%3;return {prompt:'Interpret the idiom and choose a matching action.',passage,groups:[a.slice(x).concat(a.slice(0,x)),b.slice(y).concat(b.slice(0,y))],answer:[(3-x)%3,(3-y)%3]}});
const boundaries=['the cat naps','we found a shell','the moon shines','pack the blue bag','a bird built a nest','our dog likes walks','please close the gate','the little boat floats'].map(text=>{let last=0,answer=[];for(const w of text.split(' ').slice(0,-1)){last+=w.length;answer.push(last-1)}return {prompt:'Tap the letters after which a space belongs.',text:text.replaceAll(' ',''),answer,plain:text}});
const typing=['SEND THE MAP','OPEN THE GATE','FEED THE CAT','PACK TWO BAGS','FIND BLUE SHELL','HOLD THE ROPE','SAVE THE SEEDS','DRAW A STAR'].map(text=>({prompt:'Copy the short dispatch accurately, one letter at a time.',text}));
const transit=[
 {earliest:480,deadline:555,transfer:5,a:[[465,490],[485,515],[510,535]],b:[[500,530],[520,550],[545,575]]},
 {earliest:530,deadline:625,transfer:8,a:[[530,560],[550,590],[580,610]],b:[[550,600],[590,625],[620,655]]},
 {earliest:660,deadline:740,transfer:10,a:[[645,680],[670,700],[705,735]],b:[[695,720],[700,725],[712,738]]},
 {earliest:840,deadline:920,transfer:7,a:[[800,830],[820,850],[845,875]],b:[[850,880],[858,888],[890,920]]},
 {earliest:890,deadline:960,transfer:6,a:[[890,915],[905,940],[935,960]],b:[[930,955],[946,970],[970,1000]]},
 {earliest:460,deadline:525,transfer:8,a:[[410,440],[430,456],[465,490]],b:[[450,478],[499,525],[510,535]]}
].map(r=>({...r,prompt:'Select two connecting fictional buses before the deadline.'}));
const prices=[
 [[3,12],[4,12],[5,20]],[[6,18],[4,16],[3,12]],[[2,10],[5,20],[4,24]],[[8,24],[6,24],[5,25]],[[3,18],[5,20],[4,20]],[[4,12],[5,20],[6,24]],[[7,21],[3,12],[5,25]],[[2,12],[4,16],[6,30]]
].map(options=>({prompt:'Find the lowest fictional price per single item.',options}));
const audits=[
 [[2,4,8],[3,5,16],[4,3,12]],[[5,3,15],[2,6,12],[4,5,18]],[[3,7,20],[4,6,24],[5,2,10]],[[6,4,24],[3,8,24],[2,9,19]],[[4,7,28],[8,2,15],[3,5,15]],[[5,9,45],[6,3,20],[4,4,16]],[[7,3,21],[8,4,32],[6,5,31]],[[4,8,31],[2,7,14],[5,6,30]]
].map(rows=>({prompt:'Find the incorrect total and enter the corrected amount.',rows,answer:rows.findIndex(([q,v,t])=>q*v!==t)}));
const volumes=[35,60,25,75,45,90,55,85].map(amount=>({prompt:'Read the liquid level at the bottom of the curved meniscus.',amount,answer:amount}));
const experiments=[
 {factor:0,labels:['Water','Light','Soil'],trials:[['Low','Bright','A'],['High','Bright','A'],['High','Dim','B'],['Low','Dim','B']],answer:[0,1]},
 {factor:1,labels:['Water','Light','Soil'],trials:[['Low','Dim','A'],['High','Dim','A'],['High','Bright','B'],['Low','Bright','A']],answer:[0,3]},
 {factor:2,labels:['Water','Light','Soil'],trials:[['Low','Bright','A'],['High','Dim','A'],['Low','Bright','B'],['High','Bright','A']],answer:[0,2]},
 {factor:0,labels:['Heat','Stirring','Volume'],trials:[['Warm','Slow','Small'],['Cool','Fast','Large'],['Cool','Slow','Small'],['Warm','Fast','Large']],answer:[0,2]},
 {factor:1,labels:['Heat','Stirring','Volume'],trials:[['Cool','Slow','Small'],['Warm','Fast','Large'],['Cool','Fast','Small'],['Warm','Slow','Large']],answer:[0,2]},
 {factor:2,labels:['Heat','Stirring','Volume'],trials:[['Cool','Slow','Large'],['Warm','Fast','Large'],['Warm','Slow','Small'],['Cool','Slow','Small']],answer:[0,3]}
].map(r=>({...r,prompt:'Choose two fictional trials that differ ONLY in '+r.labels[r.factor]+'.'}));
const chains=[
 ['grass','grasshopper','frog','snake'],['algae','zooplankton','small fish','heron'],['oak leaves','caterpillar','small bird','hawk'],['grain','mouse','owl'],['pond plants','snail','fish','heron'],['seeds','mouse','snake','hawk'],['leaves','caterpillar','bird'],['grass','rabbit','fox']
].map((chain,i)=>{const n=(i+1)%chain.length,options=chain.slice(n).concat(chain.slice(0,n));return {prompt:'Build this simplified food-energy chain from producer to consumers.',options,answer:chain.map(x=>options.indexOf(x))}});
const rocks=[
 [['A','D','B','C'],2], [['D','C','A','B'],1], [['C','A','D','B'],3], [['B','D','C','A'],2], [['E','A','D','B','C'],3], [['C','E','B','A','D'],2]
].map(([layers,cross])=>({prompt:'Order the rock units from oldest to youngest.',layers,cross,answer:[...layers.slice(0,cross),'X',...layers.slice(cross)]}));
export const phases=['New moon','Waxing crescent','First quarter','Waxing gibbous','Full moon','Waning gibbous','Last quarter','Waning crescent'];
const moon=[0,4,2,6,1,5,3,7].map(answer=>({prompt:'Choose the Moon’s position for '+phases[answer]+'.',answer}));
const atoms=[
 ['Hydrogen',1,1],['Helium',2,4],['Carbon',6,12],['Nitrogen',7,14],['Oxygen',8,16],['Neon',10,20],['Sodium',11,23],['Magnesium',12,24]
].map(([name,z,a])=>({prompt:'Build the particle counts for this neutral atom.',name,z,a,answer:[z,a-z,z]}));
const errands=[
 {plans:[['🔔',0],['🍃',1],['⭐',2]],deck:['🍃','🌙','🔔','⭐','🌙','🔔']},
 {plans:[['🗝',2],['🌸',0],['☀️',1]],deck:['☀️','🌸','🍄','🗝','🌸','🍄']},
 {plans:[['🐚',1],['📮',2],['🪶',0]],deck:['📮','🌻','🐚','🪶','🌻','📮']},
 {plans:[['🎈',2],['🌲',1],['🍎',0]],deck:['🌲','🌷','🎈','🍎','🌷','🌲']},
 {plans:[['🚲',0],['🧺',2],['🌧️',1]],deck:['🧺','🌧️','🕯️','🚲','🕯️','🧺']},
 {plans:[['🧸',1],['🎁',0],['🌊',2]],deck:['🎁','🍂','🧸','🌊','🍂','🎁']}
].map(r=>({...r,prompt:'Remember the plans, then respond only when a cue appears.'}));
export const processes=['Melting','Freezing','Vaporization','Condensation','Sublimation','Deposition'];
const changes=[
 [['solid','liquid'],['liquid','gas']], [['gas','liquid'],['liquid','solid']], [['solid','gas'],['gas','solid']], [['liquid','gas'],['gas','solid']], [['liquid','solid'],['solid','gas']], [['gas','liquid'],['solid','liquid']], [['gas','solid'],['gas','liquid']], [['solid','liquid'],['liquid','solid']]
].map(pairs=>({prompt:'Name the physical state change on each arrow.',pairs}));
export const GAMES=[
 game('evidence-bookmark','Evidence Bookmark','🔖',['#99a58a','#3d4e37'],'evidence','Highlight evidence that actually supports a claim.','Read the claim and four original notes. Mark the two notes that directly support the claim. Relevant evidence matters more than nearby details.',evidence),
 game('context-clue-cottage','Context Clue Cottage','🏡',['#b19b78','#514431'],'context','Infer meanings of invented words from context.','Read the whole original passage, choose the closest meaning of the invented word, and select the strongest textual clue that supports your inference.',context),
 game('idiom-inventory','Idiom Inventory','🧳',['#b08ea9','#50394d'],'idiom','Understand common phrases in their everyday meaning.','Read the original sentence. Choose the figurative meaning of the idiom and the action that fits that meaning rather than its literal words.',idioms),
 game('word-boundary-workshop','Word Boundary Workshop','✂️',['#85aaa4','#2e4e48'],'boundary','Find the missing spaces in a run-together sentence.','Every letter stays in its original order. Tap the letter after which a space should appear. Tap a marked letter again to remove the space. Read the reconstructed sentence and check.',boundaries),
 game('keyboard-courier','Keyboard Courier','⌨️',['#879fc3','#344363'],'typing','Type short dispatches accurately without a timer.','Copy the displayed original dispatch with the touch keyboard or your physical keyboard, including spaces. Correct letters advance the cursor; a wrong key is blocked and counted. Clear to practice again.',typing),
 game('transit-transfer-board','Transit Transfer Board','🚌',['#7ca6b9','#314b59'],'transit','Read two timetables and catch a connecting bus.','These are fictional bus schedules. Choose one first-leg bus and one second-leg bus. Leave no earlier than the earliest departure, allow the stated transfer minutes, and arrive by the deadline.',transit),
 game('unit-price-pantry','Unit Price Pantry','🛍️',['#aba47a','#4c4a34'],'prices','Compare fictional packages by their unit price.','Divide each package’s pretend coin cost by its number of items. Choose the package with the lowest cost per single item and the matching unit price. No real purchases.',prices),
 game('audit-lantern','Audit Lantern','🧾',['#91a2c0','#39445c'],'audit','Find and repair a fictional ledger arithmetic error.','Each row lists a quantity, cost per item and recorded total. One total is incorrect. Select that row and enter its correct quantity times cost. These are fictional book-keeping exercises.',audits),
 game('liquid-read-lab','Liquid Read Lab','🧪',['#78a9b0','#2d4e55'],'liquid','Read a marked liquid cylinder accurately.','Read the fictional graduated cylinder at eye level. The water-like liquid has a concave meniscus; use its bottom point. Each minor tick is five mL and the major ticks are ten mL. Enter the volume.',volumes),
 game('control-plot-lab','Control Plot Lab','🌿',['#98a981','#415139'],'control','Choose a fair pair of fictional experiments.','To test one factor fairly, choose two trial cards with different values of that factor but identical values for the other two. More than one valid pair may exist; any valid fair comparison wins.',experiments),
 game('food-chain-ferns','Food Chain Ferns','🌱',['#85ad87','#345038'],'food','Follow energy from producers to consumers.','Build the simplified food chain from a plant or other producer through organisms that may feed on the preceding organism. The arrow points in the direction of energy transfer. Use each card once.',chains),
 game('rock-layer-reader','Rock Layer Reader','🪨',['#b09b83','#57453a'],'rocks','Use layering and cross-cutting to infer relative ages.','This is an undisturbed fictional cross-section. Lower sediment layers are older. The vertical intrusion X is younger than the layers it cuts, but older than the intact layers above it. Tap units from oldest to youngest.',rocks),
 game('moon-phase-mosaic','Moon Phase Mosaic','🌙',['#8a8ec0','#37395d'],'moon','Find the orbital position for each phase.','The simplified orbit is viewed from above Earth’s north pole. Sunlight comes from the right, and the Moon moves counterclockwise starting at new moon on the right. Choose the named moon phase position.',moon),
 game('atom-structure-atelier','Atom Structure Atelier','⚛️',['#829bbe','#324361'],'atom','Calculate the particles in a neutral atom.','The atomic number Z gives protons and, for a neutral atom, the same number of electrons. The mass number A equals protons plus neutrons. Enter all three counts for the named specified exercise isotope.',atoms),
 game('errand-echo','Errand Echo','🔔',['#b498a1','#51384a'],'errands','Remember cue-linked tasks through a parade of distractors.','Study the three cue-action plans, then hide them. When a cue appears in the deck, perform its remembered action. Skip any symbol with no planned action. There is no time limit; peek to restart the plan.',errands),
 game('phase-change-pavilion','Phase Change Pavilion','💧',['#80aebc','#2d4f5c'],'phase','Name the changes between solid, liquid and gas.','Choose the correct process for two state changes. Melting: solid to liquid; freezing: liquid to solid; vaporization: liquid to gas (including evaporation); condensation: gas to liquid; sublimation: solid to gas; deposition: gas to solid.',changes),
];
