import {extraClues} from './challenges.mjs?v=2';
// Original puzzle boards, clues and phrases for 17 different word games.
const clue={
 BALL:'Round toy',AREA:'Measured space',LEAD:'Guide someone',LADY:'Woman, politely',CARE:'Look after',REAR:'Back side',EARN:'Gain through work',CAT:'Purring pet',ARE:'Plural form of be',TEA:'Steeped drink',DOG:'Barking pet',ORE:'Metal-bearing rock',GET:'Receive',CAR:'Road vehicle',RED:'Rose color',CAN:'Metal container',NEW:'Recently made',BAT:'Night-flying mammal',TEN:'Two fives',BAR:'Long rigid strip',PAN:'Shallow cooking vessel',NET:'Mesh for catching',EYE:'Sight organ',TOP:'Highest point',PET:'Animal companion',EAR:'Hearing organ',ART:'Creative expression',RAT:'Long-tailed rodent',PIN:'Small fastener',ICE:'Frozen water',FAN:'Air-moving device',
 BASIC:'Simple or fundamental',PLANT:'Living greenery',FRESH:'Recently picked',SHADE:'Shelter from sun',TABLE:'Furniture with a flat surface',FROST:'Ice crystals on grass',LUMEN:'Unit of light output',BLOOM:'A flower opening',OCCUR:'Take place',SCALE:'Weighing instrument',CRANE:'Tall lifting machine',
 IN:'Inside',TO:'Toward',NO:'Negative reply',ON:'Not off',AS:'In the role of',AM:'I ___',ME:'Object form of I',SO:'Therefore',AT:'Located by',DO:'Perform',OR:'Alternative conjunction',INTO:'Toward the inside',NOON:'Midday',SOME:'An unspecified amount',IT:'Object pronoun',
 BEAR:'Large furry animal',SEAL:'Marine mammal',CATS:'Purring pets',MATE:'Companion',PIER:'Walkway over water',DIET:'Usual food intake',
 PINE:'Evergreen tree',BLUE:'Sky color',CLAY:'Pottery material',GREY:'Ash color',MOSS:'Soft green growth on rocks',LIME:'Green citrus',MINT:'Cool fragrant herb',SEED:'A new plant starts here',STEM:'Stalk of a plant',PEAR:'Bell-shaped fruit',DEER:'Forest animal with antlers',
 WAVE:'Ocean swell',JOY:'Delight',SUN:'Daytime star',MAP:'Drawing of a route',BEE:'Honey-making insect',BUS:'Public transit vehicle',CUP:'Small drinking vessel',BAG:'Flexible container',FOX:'Bushy-tailed animal',OWL:'Nocturnal bird',
};
const grid=(rows,extra={})=>({rows:rows.map(x=>Array.isArray(x)?x:[...x]),...extra});
const crosses=[
 grid(['BASIC','..H..','PLANT','..D..','FRESH']),
 grid(['TABLE','..L..','FROST','..O..','LUMEN']),
 grid(['OCCUR','..R..','SCALE','..N..','FRESH']),
];
const squares=[
 grid(['BALL','AREA','LEAD','LADY']),
 grid(['CARE','AREA','REAR','EARN']),
 grid(['TOP','ORE','PET']),
 grid(['CAT','ARE','TEA']),
 grid(['DOG','ORE','GET']),
 grid(['CAR','ARE','RED']),
 grid(['CAN','ARE','NEW']),
 grid(['BAT','ARE','TEN']),
 grid(['BAR','ARE','RED']),
 grid(['PAN','ARE','NET']),
 grid(['TEN','EYE','NET']),
 grid(['TEA','EAR','ART']),
 grid(['RAT','ARE','TEA']),
 grid(['PIN','ICE','NEW']),
 grid(['FAN','ARE','NET']),
];
const bars=[
 grid(['INTO','NOON','ASAM','SOME'],{barsH:['2,1'],barsV:['1,0','1,1','1,2','1,3']}),
 grid(['AMAT','METO','DOTO','ORON'],{barsH:['0,1','1,1','2,1','3,1'],barsV:['1,0','1,1','1,2','1,3']}),
 grid(['TOIN','ONNO','AMAS','MESO'],{barsH:['0,1','1,1','2,1','3,1'],barsV:['1,0','1,1','1,2','1,3']}),
];
const rebus=[
 grid([['.','S','.'],['B','EA','R'],['.','L','.']]),
 grid([['.','M','.'],['C','AT','S'],['.','E','.']]),
 grid([['.','D','.'],['P','IE','R'],['.','T','.']]),
];
const weave=[
 grid(['PINE','BLUE','CLAY','GREY'],{reveal:'PLAY',acrossOnly:true}),
 grid(['MOSS','LIME','PINE','MINT'],{reveal:'MINT',acrossOnly:true}),
 grid(['SEED','STEM','PEAR','DEER'],{reveal:'STAR',acrossOnly:true}),
];
const inventory=[
 grid(['CAT.DOG','ARE.ORE','TEA.GET']),
 grid(['CAN.PIN','ARE.ICE','NEW.NEW']),
 grid(['TOP.TEN','ORE.EYE','PET.NET']),
];
const drop=[
 grid(['SMALL','STEPS','MAKE.','WAVES'],{theme:'Small actions matter.'}),
 grid(['KIND.','WORDS','GROW.','JOY..'],{theme:'Gentleness.'}),
 grid(['QUIET','MORNS','BRING','PEACE'],{theme:'A peaceful morning.'}),
];
const seq=(pairs,extra={})=>({entries:pairs.map(p=>({clue:p[0],answer:p[1],extra:p[2]})),...extra});
const acrostic=[
 seq([['Soft green forest carpet','MOSS'],['Frozen water','ICE'],['Mesh for catching fish','NET'],['Steeped drink','TEA']],{reveal:'MINT',theme:'A fragrant herb'}),
 seq([['Road vehicle','CAR'],['Frozen water','ICE'],['Long-tailed rodent','RAT'],['Floating droplets in the sky','CLOUD'],['Green citrus fruit','LIME'],['Hearing organ','EAR']],{reveal:'CIRCLE',theme:'A round shape'}),
 seq([['The highest point','TOP'],['Frozen water','ICE'],['Place to borrow books','LIBRARY'],['Hearing organ','EAR']],{reveal:'TILE',theme:'A small square'}),
];
const cryptic=[
 seq([['Musical marks made from STONE, rearranged (5)','NOTES','Anagram'],['A pet hidden in education (3)','CAT','Hidden word'],['River fish hidden in street route (5)','TROUT','Hidden word']]),
 seq([['Without sound, LISTEN rearranged (6)','SILENT','Anagram'],['Shiny metal hidden in a golden chest (4)','GOLD','Hidden word'],['Sunflower part from ELAPT, mixed (5)','PETAL','Anagram']]),
 seq([['Ocean swell from W plus short avenue (4)','WAVE','Charade'],['A future plant hidden in these eddies (4)','SEED','Hidden word'],['A talent made of SKI plus two Ls (5)','SKILL','Charade']]),
];
const doubles=[
 seq([['Financial institution','BANK','A river edge'],['Tree covering','BARK','Sound a dog makes'],['Ocean swell','WAVE','A hand greeting']]),
 seq([['Marine mammal','SEAL','Close airtight'],['Calendar day','DATE','Palm fruit'],['Public green space','PARK','Leave a car stationary']]),
 seq([['Not heavy','LIGHT','Illumination'],['Flying mammal','BAT','Sports stick'],['Ribbon loop','BOW','Bend at the waist']]),
];
const spoon=[
 seq([['CAT MAP','MATCAP','A floor covering + headwear'],['PINK MAIL','MINKPAIL','A furry animal + bucket'],['TALL BELL','BALLTELL','A round toy + report']]),
 seq([['FAT PIN','PATFIN','A gentle tap + fish appendage'],['CAT PAN','PATCAN','Gentle tap + metal container'],['PET BUN','BETPUN','Make a prediction + word joke']]),
 seq([['BAT FUN','FATBUN','Not thin + small bread roll'],['BAKE CONE','CAKEBONE','Dessert + skeleton piece'],['MAN BAT','BANMAT','Forbid + floor covering']]),
];
const reverse=[
 seq([['A tray that slides out','DRAWER','A prize for good work'],['Under pressure','STRESSED','Sweet courses after dinner'],['A baby garment','DIAPER','Paid back a loan']]),
 seq([['A body of water','POOL','A circular path'],['A quick crack or break','SNAP','Cooking vessels'],['Send out light','EMIT','Clock measurement']]),
 seq([['Move like water','FLOW','Wild canine'],['Halt','STOP','Cooking containers'],['Make a picture with a pencil','DRAW','Hospital department']]),
];
const spec=(id,name,tagline,mode,description,instruction,boards,color,emoji)=>({id,name,tagline,mode,description,instruction,boards,color,emoji});
export const games=[
 spec('codeword-cabinet','Codeword Cabinet','Decipher numbered crossword cells.','code','Each number represents one letter; entering it fills every matching cell. Use a few starter letters to decode the intersecting words.','Choose a numbered cell and type its letter. Every matching number changes together.',crosses,'#8f714a','🔐'),
 spec('crossfill-cottage','Crossfill Cottage','Fit the word bank into crossing slots.','fill','Place a finite bank of words by length and intersections, without definition clues.','Choose an empty slot, then pick a bank word that fits. Crossings must agree.',crosses,'#477b68','🪵'),
 spec('barred-bistro','Barred Bistro','Follow the bars instead of dark squares.','bar','Read down or across until a thick bar, then begin a fresh word. Real overlapping clues share the same grid.','Thick borders end a word. Select cells and type answers using the clue list.',bars,'#a06850','🧱'),
 spec('missing-blocks','Missing Blocks','Find the hidden crossword skeleton.','diagram','A blank canvas hides both word letters and black blocks. Across and down clues are ordered without their locations.','Mark non-word cells with the block key. Fill the other cells from the clues.',crosses,'#676b9f','⬛'),
 spec('rebus-crossword-cafe','Rebus Crossword Café','Fit more than one letter in a square.','rebus','Some cells hold two-letter rebus tokens. Across and down entries share a multi-letter center.','Select a cell, then tap a letter or the special two-letter token.',rebus,'#996b92','🔡'),
 spec('crossing-vowels','Crossing Vowels','Only the vowels are missing.','vowels','The consonants are fixed on an intersecting crossword. Restore the missing vowels using both sets of clues.','Tap a blank and select A, E, I, O or U. Printed consonants cannot move.',crosses,'#659986','🍀'),
 spec('word-square-studio','Word Square Studio','Build word squares that read both ways.','square','Each row matches the corresponding column. Choose one cell and the mirrored position changes as well.','Fill the upper triangle with clue letters. The lower triangle mirrors your answer.',squares.slice(0,3),'#7980a1','🔲'),
 spec('acrostic-avenue','Acrostic Avenue','Solve clues to reveal a secret word.','acrostic','The first letter of every clue answer combines into one hidden word. Solve the clues to reveal the acrostic.','Type each clue answer. Its initial is stamped into the secret word strip.',acrostic,'#6a8853','📝'),
 spec('quote-columns','Quote Columns','Drop letters into a tiny saying.','drop','Each column has its own finite letter pool from the original message. Reassemble the original saying based on spacing and theme.','Tap a blank, then choose a letter from its column pool. Letters are used once within each column.',drop,'#b18b54','💬'),
 spec('cryptic-kettle','Cryptic Kettle','Untangle playful wordplay clues.','cryptic','Anagrams, hidden words and word-piece clues brew into a clear answer. Work through the original clues.','Find each word by following the clue’s wordplay. The small label tells you the clue type.',cryptic,'#936349','🫖'),
 spec('two-clue-cabinet','Two-Clue Cabinet','One word, two very different meanings.','double','Each card presents two definitions of one word. Find the shared spelling.','Type one word that matches both definitions.',doubles,'#917bad','🗃️'),
 spec('arrowword-alcove','Arrowword Alcove','Follow the directional crossword arrows.','arrow','Arrows mark each entry start, and pointing down or right identifies its clue. The clues are spatial rather than numbered in the usual way.','Tap an arrow in a cell to read its clue and direction, then fill that entry.',[squares[3],squares[4],squares[13]],'#5688a1','↪️'),
 spec('crossword-swap','Crossword Swap','Exchange letters until clues agree.','swap','All letters are already present, but scrambled among the crossword cells. Solve by swapping two letters, never adding a new one.','Select two cells to exchange their letters. Every letter is already in the grid.',[squares[5],squares[6],squares[7]],'#a9745c','🔁'),
 spec('diagonal-word-weave','Diagonal Word Weave','Four clues hide a diagonal word.','weave','Solve horizontal clue words and watch the highlighted diagonal spell a hidden bonus word.','Fill each across clue. The gold diagonal tiles reveal the secret word.',weave,'#668962','🪡'),
 spec('twin-crossword-tray','Twin Crossword Tray','Two grids share one letter tray.','inventory','Two independent crossing grids draw from one finite tray of letters. Deduce the clues and respect the shared inventory.','Choose a cell and a letter from the shared tray. Clearing a tile returns it to the tray.',inventory,'#9b6e7a','🧺'),
 spec('spoonerism-stew','Spoonerism Stew','Swap initials to cook up new phrases.','spooner','Exchange the first consonants of two source words to produce another pair of real words.','Swap the two starting letters, then type both new words without a space.',spoon,'#a47746','🥣'),
 spec('mirror-word-parlor','Mirror Word Parlor','Find words that become other words backward.','reverse','A forward definition and a backward definition lead to a reversible word. The second draft reads in reverse as you type.','Type the word for the first clue; its reverse must answer the second.',reverse,'#667e9c','🪞'),
];
export const byId=Object.fromEntries(games.map(g=>[g.id,g]));
export function slots(board){
 const rows=board.rows, out=[];if(!rows)return out;
 const h=new Set(board.barsH||[]),v=new Set(board.barsV||[]),valid=(r,c)=>rows[r]?.[c]&&rows[r][c]!=='.';
 for(const direction of board.acrossOnly?['across']:['across','down']){
 const dr=direction==='down'?1:0,dc=direction==='across'?1:0,bars=direction==='down'?v:h;
 for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++){
 if(!valid(r,c)||valid(r-dr,c-dc)&&!bars.has((r-dr)+','+(c-dc)))continue;
 let cells=[],rr=r,cc=c;
 while(valid(rr,cc)){cells.push(rr+','+cc);if(bars.has(rr+','+cc))break;rr+=dr;cc+=dc}
 if(cells.length>1){const word=cells.map(k=>{const [y,x]=k.split(',').map(Number);return rows[y][x]}).join('');out.push({id:direction[0]+r+'-'+c,direction,cells,word,clue:board.challenge ? (extraClues[word]||clue[word]||('Word of '+word.length+' letters')) : clue[word]||('Word of '+word.length+' letters')})}
 }
 }
 return out;
}
