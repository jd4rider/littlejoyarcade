const game=(id,name,icon,theme,kind,tagline,rules,rounds)=>({id,name,icon,theme,kind,tagline,rules,rounds});
export const shapeType=c=>'bdfhklt'.includes(c)?'tall':'gjpqy'.includes(c)?'drop':'short';
const shapes=[
 ['plant',['plant','cabin','spear','grape']],['bloom',['bloom','apple','chair','shelf']],['happy',['happy','berry','candy','lemon']],['quiet',['quiet','whale','bread','sugar']],['cloud',['cloud','close','flute','crane']],['garden',['garden','basket','bright','flower']],['river',['river','piano','stone','zebra']],['pillow',['pillow','ribbon','button','little']]
].map(([word,options],i)=>({prompt:'Match the word’s lowercase letter-height silhouette.',profile:[...word].map(shapeType),options:options.slice(i%4).concat(options.slice(0,i%4))}));
const pig=[
 ['plant',2,'ay'],['apple',0,'way'],['chair',2,'ay'],['string',3,'ay'],['globe',2,'ay'],['orange',0,'way'],['train',2,'ay'],['smile',2,'ay']
].map(([word,split,suffix])=>({prompt:'Turn this word into the Pig Latin code.',word,split,suffix}));
const stress=[
 ['RECORD','I keep a record of the books I read.',0,'Please record the next meeting.',1],
 ['PRESENT','The present was wrapped in yellow paper.',0,'Please present your poster to the class.',1],
 ['CONTEST','The contest begins at noon.',0,'The team will contest the decision.',1],
 ['PERMIT','You need a permit to enter.',0,'The rules permit bicycles.',1],
 ['OBJECT','A shiny object sat on the desk.',0,'I object to that rule.',1],
 ['CONDUCT','Her conduct impressed the coach.',0,'They will conduct an experiment.',1],
 ['PROJECT','Our project is almost complete.',0,'Please project the image onto the wall.',1],
 ['REBEL','The story describes a rebel.',0,'The characters rebel against the ruler.',1],
].map(([word,a,sa,b,sb],i)=>({prompt:'Choose which syllable has the main stress in each context.',word,parts:word==='RECORD'?['RE','CORD']:word==='PRESENT'?['PRE','SENT']:word==='CONTEST'?['CON','TEST']:word==='PERMIT'?['PER','MIT']:word==='OBJECT'?['OB','JECT']:word==='CONDUCT'?['CON','DUCT']:word==='PROJECT'?['PRO','JECT']:['RE','BEL'],lines:i%2?[b,a]:[a,b],answer:i%2?[sb,sa]:[sa,sb]}));
const syntax=[
 ['The fox carried a basket','fox','carried','basket'],['A bird built a nest','bird','built','nest'],['Maya folded the map','Maya','folded','map'],['The baker mixed flour','baker','mixed','flour'],['The little dog chased a ball','dog','chased','ball'],['A sailor painted the boat','sailor','painted','boat'],['Grandpa planted three trees','Grandpa','planted','trees'],['The blue robot opened a door','robot','opened','door']
].map(([sentence,...words])=>({prompt:'Mark the main subject, action verb and direct object.',tokens:sentence.split(' '),answer:words.map(w=>sentence.split(' ').indexOf(w))}));
const articles=[
 [['hour','unicorn','apple','book','honest person','European city'],[1,0,1,0,1,0]], [['one-way street','orange','umbrella','uniform','eagle','yellow boat'],[0,1,1,0,1,0]],
 [['heir','useful map','ice cube','house','uncle','unique idea'],[1,0,1,0,1,0]], [['eight-sided sign','once-a-week class','egg','university','ancient coin','robot'],[1,0,1,0,1,0]],
 [['honor','young child','owl','usual route','artist','wooden box'],[1,0,1,0,1,0]], [['elephant','one-eyed toy','island','European flag','empty jar','new pencil'],[1,0,1,0,1,0]]
].map(([options,answer])=>({prompt:'Sort each phrase by the article that sounds natural.',options,answer}));
const pronouns=[
 {prompt:'Lena fed the dog; afterward, she drove to work.',references:['she'],options:['Lena','dog'],answer:[0]},
 {prompt:'Sam packed two books and put them on the shelf. He smiled.',references:['them','He'],options:['Sam','books','shelf'],answer:[1,0]},
 {prompt:'Mira and Jo found a shell. They admired it.',references:['They','it'],options:['Mira and Jo','shell'],answer:[0,1]},
 {prompt:'A red kite flew above the children. It dipped while they cheered.',references:['It','they'],options:['kite','children'],answer:[0,1]},
 {prompt:'The teacher handed the students pencils. They wrote their names with them.',references:['They','them'],options:['teacher','students','pencils'],answer:[1,2]},
 {prompt:'Omar and Mei carried a suitcase. It was heavy, but they kept going.',references:['It','they'],options:['Omar and Mei','suitcase'],answer:[1,0]}
];
const figurative=[
 [['The lake was a mirror.','The clouds looked like cotton.','The wind whispered a secret.','The boat was blue.'],[1,0,2,3]],
 [['The bus was a snail in traffic.','My shoes are as bright as stars.','The sun smiled at us.','The bus arrived at nine.'],[1,0,2,3]],
 [['The road was a ribbon of silver.','Snow fell like feathers.','The clock scolded me with its ticking.','The soup was hot.'],[1,0,2,3]],
 [['The garden was an emerald sea.','The book was as heavy as a mountain.','The moon winked through clouds.','The garden had twelve roses.'],[1,0,2,3]],
 [['His ideas were stepping stones.','Her laugh rang like a bell.','The door groaned in complaint.','The bell had a crack.'],[1,0,2,3]],
 [['The classroom was a beehive.','The stone was as smooth as glass.','The leaves danced for joy.','The stone was gray.'],[1,0,2,3]]
].map(([options,answer],i)=>{const n=i%4;return {prompt:'Classify each sentence by its most specific type.',options:options.slice(n).concat(options.slice(0,n)),answer:answer.slice(n).concat(answer.slice(0,n))}});
export const braille={A:[1],B:[1,2],C:[1,4],D:[1,4,5],E:[1,5],F:[1,2,4],G:[1,2,4,5],H:[1,2,5],I:[2,4],J:[2,4,5],K:[1,3],L:[1,2,3],M:[1,3,4],N:[1,3,4,5],O:[1,3,5],P:[1,2,3,4],Q:[1,2,3,4,5],R:[1,2,3,5],S:[2,3,4],T:[2,3,4,5]};
const brailles=['CAT','BEE','DOG','HAT','LID','FAN','TOP','RED'].map(word=>({prompt:'Toggle the dots to represent these uncontracted letters.',word,answer:[...word].map(c=>braille[c])}));
const dates=[
 ['2028-02-27',3],['2027-12-29',5],['2026-06-15',12],['2029-01-04',-7],['2027-04-28',8],['2030-03-03',-6],['2028-02-28',2],['2027-11-11',-13]
].map(([start,offset])=>({prompt:'Find the target date on the calendar.',start,offset}));
const creatures=[
 {name:'Mosslet',wings:false,tail:true,spots:false,crest:false}, {name:'Dotfin',wings:false,tail:true,spots:true,crest:false}, {name:'Pebblin',wings:false,tail:false,spots:false,crest:false}, {name:'Crownkin',wings:false,tail:false,spots:false,crest:true},
 {name:'Skybud',wings:true,tail:false,spots:false,crest:false},{name:'Skydot',wings:true,tail:false,spots:true,crest:false},{name:'Wingtail',wings:true,tail:true,spots:false,crest:false},{name:'Cresttail',wings:true,tail:true,spots:false,crest:true}
];
const keyRoutes=[
 [0,1,0],[0,1,1],[0,0,0],[0,0,1],[1,0,0],[1,0,1],[1,1,0],[1,1,1]
];
const keys=creatures.map((creature,i)=>({prompt:'Follow the identification key using these fictional creature traits.',creature,answer:keyRoutes[i],options:creatures.slice(i%4).concat(creatures.slice(0,i%4)).map(x=>x.name)}));
const family=[
 {prompt:'Who is Ada to Ivy?',tree:['Ada + Ben','↓ children: Leo, Sara','Sara + Omar → Ivy'],options:['Parent','Grandparent','Parent’s sibling','Sibling'],answer:1},
 {prompt:'Who is Leo to Ivy?',tree:['Ada + Ben','↓ children: Leo, Sara','Sara + Omar → Ivy'],options:['Sibling','Parent','Parent’s sibling','Cousin'],answer:2},
 {prompt:'Who is Nina to Milo?',tree:['Ruth + Max','↓ children: Nora, Paul','Nora + Eli → Nina','Paul + June → Milo'],options:['Cousin','Sister','Mother','Aunt'],answer:0},
 {prompt:'Who is June to Nina?',tree:['Ruth + Max','↓ children: Nora, Paul','Nora + Eli → Nina','Paul + June → Milo'],options:['Grandparent','Cousin','Parent’s sibling’s spouse','Child'],answer:2},
 {prompt:'Who is Jo to Kai?',tree:['Mia + Jo → Sam','Sam + Bea → Kai'],options:['Uncle','Grandparent','Sibling','Parent'],answer:1},
 {prompt:'Who is Bea to Kai?',tree:['Mia + Jo → Sam','Sam + Bea → Kai'],options:['Parent','Grandparent','Cousin','Sibling'],answer:0}
];
const holes=[
 [[4,3,5],2],[[3,3,3,3],2],[[6,2,5],3],[[5,1,4,8],3],[[7,4,5],4],[[5,3,5,2],4],[[2,2,9,6],3],[[7,6,1],5]
].map(([counts,goal])=>({prompt:'How many draws guarantee the target number of one color?',counts,goal}));
const base=[
 [3,17,3],[4,42,3],[5,79,3],[8,95,3],[3,65,4],[6,123,3],[4,173,4],[5,246,4]
].map(([base,target,places])=>({prompt:'Represent the decimal target using the given place value base.',base,target,places}));
const checksum=[
 [[2,4,6],[1,3,1]],[[8,1,7],[3,1,3]],[[4,9,2,1],[1,3,1,3]],[[7,7,5],[1,3,1]],[[3,1,8,6],[3,1,3,1]],[[5,2,4,9],[1,3,1,3]],[[9,4,7,2,6],[3,1,3,1,3]],[[6,5,8,3],[1,3,1,3]]
].map(([digits,weights])=>({prompt:'Choose the check digit that makes the weighted total divisible by 10.',digits,weights}));
const tables=[
 [[2,4,3,1],0],[[5,3,2,4],1],[[1,3,4,2],2],[[4,2,6,3],3],[[6,2,1,5],0],[[3,5,4,4],1],[[0,4,3,5],2],[[2,5,6,1],3]
].map(([answer,fixed],i)=>({prompt:'Complete the two-way table so all row and column totals agree.',answer,fixed,rows:i%2?['Morning','Evening']:['Red','Blue'],cols:i%2?['Tea','Juice']:['Small','Large']}));
const statements=[
 [['all','A','B'],['no','B','C'],['no','A','C']],
 [['all','A','B'],['some','A','C'],['some','B','C']],
 [['all','A','B'],['all','B','C'],['some','A','C']],
 [['no','A','B'],['some','A','C'],['all','C','B']],
 [['some','A','B'],['all','B','C'],['no','A','C']],
 [['some','A','B'],['some','B','C'],['some','A','C']],
 [['all','A','B'],['no','A','C'],['no','B','C']],
 [['no','A','B'],['some','C','A'],['some','C','A']]
].map(([a,b,query])=>({prompt:'Decide what must follow from the two premises.',premises:[a,b],query}));
export const GAMES=[
 game('letter-loft-profiles','Letter Loft Profiles','🔠',['#8ca69d','#314c42'],'shapes','Read the heights of lowercase letters.','A tall letter rises above x-height, a dropped letter descends below the baseline, and a short letter stays between. Match the abstract silhouette to any valid word card.',shapes),
 game('pig-latin-porch','Pig Latin Porch','🐷',['#bc909e','#563a51'],'pig','Build a playful word code by moving its first sound cluster.','For this version of Pig Latin: move the starting printed consonant cluster to the end, then add AY. If the word begins with a vowel, leave it alone and add WAY. Select the split and ending.',pig),
 game('stress-switch-cafe','Stress Switch Café','☕',['#b99469','#533b31'],'stress','Choose the emphasized syllable for a word in context.','Visual language practice (no spoken audio). In each sentence, choose the syllable with the main stress in common English pronunciation. Noun forms and verb forms can stress different syllables.',stress),
 game('syntax-sleuth','Syntax Sleuth','🔍',['#829dbb','#2b405f'],'syntax','Find the subjects, actions and objects hiding in sentences.','Select a role (subject, verb or object), then the sentence word that fills it. Choose the main subject noun, the action verb and the direct object noun, not their articles or adjectives.',syntax),
 game('article-attic','Article Attic','📦',['#a7a16c','#45462f'],'articles','Sort phrases into A or AN by their starting sound.','Select each phrase, then A or AN. Use the sound, not the first written letter: an hour, but a unicorn. Correct every card before checking.',articles),
 game('pronoun-post','Pronoun Post','📮',['#8da2c1','#344363'],'pronouns','Connect each pronoun to the noun it refers to.','Read the original sentence. For each displayed pronoun, choose the noun or group that the pronoun refers to. Multiple pronouns can refer to the same group.',pronouns),
 game('metaphor-matchbox','Metaphor Matchbox','✨',['#c29a76','#583e35'],'figure','Classify a sentence’s figurative meaning.','Tap each sentence and assign the best type. A simile compares using like or as; a metaphor says one thing is another; personification gives nonhuman things human actions; literal is ordinary fact. Prefer personification if applicable.',figurative),
 game('braille-blueprint','Braille Blueprint','⠿',['#91a6c5','#334364'],'braille','Build raised-dot letter patterns visually.','Visual introductory practice with uncontracted English Braille letters: dot locations 1–3 descend the left column, 4–6 descend the right. Refer to the letter key and toggle the dots in each cell. This is visual notation practice, not tactile-reading training.',brailles),
 game('calendar-courtyard','Calendar Courtyard','📅',['#93a877','#394b31'],'date','Find a date after moving forward or backward by days.','Use the Gregorian calendar. Add or subtract the exact day offset from the starting date, including month and leap-year changes. Move between months, then select the target day.',dates),
 game('creature-keyhouse','Creature Keyhouse','🦋',['#a0ab7b','#41543a'],'keys','Identify invented creatures through a branching trait key.','Start at the root of the identification key. Read the visible creature traits and choose Yes or No for each question. After three correct branches, identify the creature name at the leaf.',keys),
 game('kinship-kiosk','Kinship Kiosk','🏡',['#b691a2','#54384b'],'family','Follow family-tree connections to find relationships.','Read each fictional family tree; arrows show children and plus signs show parent pairs. Choose the relationship from the first named person to the second. No real people or family records are used.',family),
 game('pigeonhole-pantry','Pigeonhole Pantry','🧺',['#b7a077','#554834'],'holes','Guarantee matching colors without guessing.','A tray has known counts of colored beads. Without replacement, what is the minimum number you must take to guarantee at least the requested number of one color? Consider the worst-case arrangement, not probability.',holes),
 game('base-beanstalk','Base Beanstalk','🌱',['#7eaa8b','#304e3a'],'base','Build a number using another place-value base.','Each place uses a digit from zero to base minus one. Tap a place and choose its digit. The weighted place values must sum to the decimal target.',base),
 game('check-digit-docks','Check Digit Docks','🔢',['#7d9eb9','#304861'],'checksum','Repair a number tag using a toy checksum rule.','Multiply each printed digit by its displayed weight, then sum the products. Choose a final digit (weight one) so the total is a multiple of ten. These are fictional puzzle tags, not real account or ID numbers.',checksum),
 game('two-way-tile-table','Two-Way Tile Table','🧮',['#83a69d','#2e4b45'],'table','Fill a frequency table from row and column totals.','One cell is fixed. Set the other three nonnegative counts to make both row totals and both column totals match. Choose a cell, then adjust its count using the buttons.',tables),
 game('syllogism-sundial','Syllogism Sundial','🌞',['#c0a16e','#58472b'],'syl','Decide what follows from two categorical premises.','Treat All and No statements as universal rules, and Some as at least one existing member. A claim is Must if every possible arrangement satisfies it, Cannot if none do, and Undetermined if both are possible. Empty groups are allowed unless Some says otherwise.',statements),
];
