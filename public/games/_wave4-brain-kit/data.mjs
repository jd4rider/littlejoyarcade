const palette={
 plum:['#765faa','#35294b','#f4dcff'], lagoon:['#297d89','#183943','#b7f9e6'],
 amber:['#a76d35','#523322','#ffe4b1'], leaf:['#44815f','#254335','#d2f6a4'],
 berry:['#ae577d','#532a49','#ffd4e6'], blue:['#537ab8','#263e65','#c8eaff']
};
// A deterministic reordering per round keeps answer positions from becoming a clue.
function reorder(options,answer,seed){
 const permutation=options.map((_,i)=>i);
 let x=0x9e3779b9^(seed*2654435761);
 for(let i=permutation.length-1;i>0;i--){x^=x<<13;x^=x>>>17;x^=x<<5;const j=(x>>>0)%(i+1);[permutation[i],permutation[j]]=[permutation[j],permutation[i]]}
 return {options:permutation.map(i=>options[i]),answer:permutation.indexOf(answer)}
}
const choice=(name,prompt,context,options,answer,explain,art=null)=>({name,kind:'choice',prompt,context,...reorder(options,answer,Number(name.match(/\d+$/)?.[0]||1)),explain,art});
const multi=(name,prompt,context,options,answer,explain)=>({name,kind:'multi',prompt,context,options,answer,explain});
const sequence=(name,prompt,context,options,answer,explain,kind='sequence')=>({name,kind,prompt,context,options,answer,explain});
const spec=(id,name,icon,theme,tagline,rules,levels,categories=['Brain Training','Casual'])=>({id,name,icon,theme:palette[theme],tagline,rules,levels,categories});
const games=[];
const rev=[[2,7,4],[8,3,5,1],[4,6,2,9],[3,8,1,5,2],[7,2,9,4,6],[1,8,5,3,7,2]];
games.push(spec('reverse-receipt','Reverse Receipt','🧾','amber','Remember a receipt backwards.','Study the numbers, then hide the receipt and enter them in reverse order using the number pad. Replay a receipt whenever you like.',rev.map((values,i)=>({...sequence('Receipt '+(i+1),'Read the receipt, then reverse it.','Say the digits silently from last to first.',Array.from({length:9},(_,i)=>''+(i+1)),[...values].reverse().map(n=>n-1),'The reverse receipt is '+[...values].reverse().join(' '),'reverse'),study:values.map(String)}))));
const galleries=[
 [['🏺','🌵','🕯️','🪁','🧺','🍋'],'Which object was in the top-right frame?',2],
 [['🎨','🐚','🍐','🍄','🪴','🧤'],'Which object was in the bottom-left frame?',3],
 [['🧸','🪭','🐟','🪙','📚','🌷'],'Which object was immediately right of the coin?',4],
 [['🫖','🍉','⚓','🎀','🛎️','🦋'],'Which object was directly above the butterfly?',2],
 [['🌙','🧭','🦔','🍇','💎','🪶'],'Which object was directly below the compass?',4],
 [['🧩','🎈','🍊','🧣','🌻','🔑'],'Which object occupied the middle of the bottom row?',4]
];
games.push(spec('gallery-recall','Gallery Recall','🖼️','plum','Remember the details of a tiny gallery.','Study six displayed curios in two rows. When ready, hide the gallery and answer the question from memory. No timer; replay each exhibit.',galleries.map(([icons,prompt,a],i)=>({...choice('Gallery '+(i+1),prompt,'Picture the two rows of three frames.',icons,a,'Look for the position described in the question.',null),kind:'gallery',study:icons,studyPrompt:'Remember these two rows.'}))));
const countRows=[
 ['Blue stars','blue','★',['b★','r★','b●','b★','g■','r●','b■','b★','g★','b●','r★','b★']],
 ['Green circles','green','●',['g●','b●','g■','r●','g●','g★','r■','b★','g●','g■','g●','r★','b●','g●','r●','g■']],
 ['Red diamonds','red','◆',['r◆','b◆','r●','g◆','r◆','r■','b★','r◆','g■','b◆','r◆','r◆','g◆','r●','r◆','b■']],
 ['Blue squares','blue','■',['b■','b◆','g■','b●','r■','b■','g★','r◆','b■','b★','g■','b■','r●','b◆','b■','b■','g●','r■','b■','g◆']],
 ['Green stars','green','★',['g★','b★','r★','g●','r●','g★','g■','g★','r◆','b■','g★','b●','g◆','g★','g★','r★','g●','g★','g■','b★']]
];
games.push(spec('constellation-census','Constellation Census','✨','blue','Count only the exact color-and-shape targets.','Scan the markers and count only those matching both the requested shape and color. The color names and shape symbols are written on each marker.',countRows.map(([label,col,shape,items],i)=>{let n=items.filter(x=>x===col[0]+shape).length;let options=[n+1,n-1,n+2,n].map(String);return choice('Census '+(i+1),'How many '+label.toLowerCase()+'?', 'Match both features: '+col.toUpperCase()+' '+shape,options,3,'There are '+n+' markers that match both.',{type:'markers',items})})));
const rhymes=[
 ['LIGHT',['night','lit','kite','height','late','right'],[0,2,3,5],'Light rhymes with night, kite, height and right.'],
 ['BLUE',['glue','blow','true','shoe','snow','two'],[0,2,3,5],'Blue, glue, true, shoe and two share the same ending sound.'],
 ['CAKE',['lake','back','wake','shake','cook','break'],[0,2,3,5],'Cake rhymes with lake, wake, shake and break.'],
 ['FLOOR',['door','flow','more','flower','shore','four'],[0,2,4,5],'Door, more, shore and four rhyme with floor.'],
 ['RAIN',['train','run','plain','grain','reign','ring'],[0,2,3,4],'Rain rhymes with train, plain, grain and reign.'],
 ['DAY',['dye','say','way','dry','weigh','play'],[1,2,4,5],'Day rhymes with say, way, weigh and play.']
];
games.push(spec('rhyme-roost','Rhyme Roost','🪶','leaf','Catch every word that rhymes with the call.','Select every word with the same ending sound as the call word, then check the group. Rhyming depends on pronunciation, not spelling.',rhymes.map(([word,opts,ans,ex],i)=>multi('Nest '+(i+1),'Which words rhyme with '+word+'?', 'Match the ending sound.',opts,ans,ex)),['Brain Training','Casual','Puzzle']));
const roots=[
 ['Make a word meaning “write again”.',['un','write','re','ful'],[2,1],'RE + WRITE = REWRITE.'],
 ['Make a word meaning “not fair”.',['fair','pre','un','ly'],[2,0],'UN + FAIR = UNFAIR.'],
 ['Make a word meaning “full of hope”.',['hope','less','re','ful'],[0,3],'HOPE + FUL = HOPEFUL.'],
 ['Make a word meaning “without care”.',['ful','care','less','re'],[1,2],'CARE + LESS = CARELESS.'],
 ['Make a word meaning “before reading”.',['read','ing','pre','un','less'],[2,0,1],'PRE + READ + ING = PREREADING.'],
 ['Make a word meaning “able to be washed”.',['able','wash','er','un','re'],[1,0],'WASH + ABLE = WASHABLE.']
];
games.push(spec('root-workshop','Root Workshop','🔧','amber','Attach meaningful prefixes and suffixes.','Tap word pieces in order to build the word that fits the definition. Each piece can be used once. Tap a selected piece to remove it, or clear the builder.',roots.map(([p,o,a,e],i)=>sequence('Workshop '+(i+1),p,'Build a word from the available roots and affixes.',o,a,e)),['Brain Training','Puzzle']));
const proofs=[
 [['The','little','rabitt','hopped','home.'],2,['rabit','rabbit','rabbitt'],1,'Rabbit has two b letters, one t.'],
 [['We','recieved','a','letter.'],1,['received','recived','receeved'],0,'Received is spelled with ei after c.'],
 [['The','mountian','was','snowy.'],1,['mountian','mounten','mountain'],2,'Mountain contains the ending -tain.'],
 [['Please','remeber','your','coat.'],1,['remember','rember','remeber'],0,'Remember has the middle letter m.'],
 [['We','made','a','beutiful','kite.'],3,['beautifull','beautiful','beutiful'],1,'Beautiful begins b-e-a-u and ends in a single l.'],
 [['Our','neigbor','grew','roses.'],1,['nieghbor','neibor','neighbor'],2,'Neighbor is the US spelling, with eigh.']
];
games.push(spec('proofreader-pocket','Proofreader Pocket','✍️','berry','Spot a typo and repair it.','Tap the misspelled word in each original sentence. Then choose the correct spelling. Both stages must be right before you can advance.',proofs.map(([words,typo,options,answer,explain],i)=>({name:'Proof '+(i+1),kind:'proof',prompt:'Find and repair the typo.',context:'One word in the sentence is spelled incorrectly.',words,typo,options,answer,explain})),['Brain Training','Casual']));
const opposites=[
 [['warm','early','empty','soft'],['late','hard','cold','full'],[2,0,3,1]],
 [['rough','near','heavy','wide'],['far','light','narrow','smooth'],[3,0,1,2]],
 [['open','brave','swift','bright'],['dim','slow','fearful','closed'],[3,2,1,0]],
 [['accept','begin','borrow','enter'],['lend','exit','finish','reject'],[3,2,0,1]],
 [['include','honest','above','increase'],['below','dishonest','decrease','exclude'],[3,1,0,2]]
];
games.push(spec('opposite-postcards','Opposite Postcards','↔️','lagoon','Pair words with their semantic opposites.','Tap a left-hand word, then its opposite on the right. Correct pairs are stamped and removed from the matching pool. Match every pair.',opposites.map(([left,right,answer],i)=>({name:'Postcards '+(i+1),kind:'pairs',prompt:'Match each word to its opposite.',context:'Choose a word on each side.',left,right,answer,explain:'Every word has been paired with an opposite.'}))));
const alphabets=[
 ['plum','apple','date','fig','berry'],['train','tram','trail','track','tray'],['flower','flute','flash','flame','flock'],['cab','cabin','cable','cactus','cake'],['stone','stow','stork','story','stove'],['planet','plain','plank','plane','plant']
];
games.push(spec('dictionary-drift','Dictionary Drift','📖','blue','Put words in dictionary order.','Arrange each group of words from A to Z. When words share letters, compare the next differing letter; shorter complete words come first.',alphabets.map((o,i)=>{let sorted=[...o].sort();return sequence('Dictionary '+(i+1),'Arrange these words A to Z.','Tap each word in order. Use every word once.',o,sorted.map(w=>o.indexOf(w)),'Dictionary order: '+sorted.join(' · '))})));
const sentences=[
 [['sang.','A','bird','little'],[1,3,2,0],'The bird is little, and it sang.'],
 [['under','The','slept','chair.','cat','the'],[1,4,2,0,5,3],'The cat did the sleeping; the chair was its shelter.'],
 [['carried','We','hill.','the','up','lantern','a'],[1,0,6,5,4,3,2],'We carried a lantern up the hill.'],
 [['blue','painted','door','the','Nora','today.'],[4,1,3,2,0,5],'Nora painted the door blue today.'],
 [['from','a','fell','leaf','tree.','the','Golden'],[6,3,2,0,5,4],'Golden leaf fell from the tree.'],
 [['on','A','rainy','walked','we','day.'],[1,2,5,4,3,0],'A rainy day, we walked on.']
];
// Replace two potentially ambiguous / awkward sentences with unambiguous grammar and matching shifts.
sentences[4]=[['from','fell','leaf','tree.','the','A','golden'],[5,6,2,1,0,4,3],'A golden leaf fell from the tree.'];
sentences[5]=[['rainy','wore','boots','We','on','days.'],[3,1,2,4,0,5],'We wore boots on rainy days.'];
games.push(spec('sentence-switch','Sentence Switch','📝','berry','Rebuild mixed-up sentences.','Use every word tile to build the natural sentence. The capitalized word starts it and punctuation marks its ending. Tap a selected token to remove it and try again.',sentences.map(([o,a,e],i)=>sequence('Sentence '+(i+1),'Build a complete sentence.','Use the capital and period as clues.',o,a,e)),['Brain Training','Casual']));
const changes=[
 [100,75,[25,10,5,25,1,10],1],
 [200,165,[25,10,5,10,1,25],2],
 [500,435,[25,25,10,5,10,1],4],
 [300,260,[25,10,10,5,1,25],3],
 [1000,930,[25,25,25,10,10,5,1],4],
 [200,156,[25,10,5,1,1,1,1,10],7]
];
// target should be reachable with exactly N coins.
games.push(spec('change-counter','Change Counter','🪙','amber','Make exact change with a small coin tray.','Find the change due, then choose exactly the requested number of coins. Each shown coin can be used once. Any correct selection with the exact count and total is accepted.',changes.map(([paid,cost,coins,count],i)=>({name:'Till '+(i+1),kind:'sum',prompt:'Make exact change.',context:'Paid $'+(paid/100).toFixed(2)+' · Cost $'+(cost/100).toFixed(2)+' · Use '+count+' coins.',options:coins.map(n=>n+'¢'),values:coins,target:paid-cost,count,explain:'Change due is '+(paid-cost)+'¢.'})),['Brain Training','Puzzle']));
export const isPrime=n=>Number.isInteger(n)&&n>=2&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(d=>n%d!==0);
const primeSets=[[1,2,3,4,5,9],[7,10,11,12,13,15],[17,18,19,21,23,25],[27,29,31,33,35,37],[39,41,43,45,47,49],[51,53,57,59,61,63]];
games.push(spec('prime-parade','Prime Parade','🔢','leaf','Spot every prime among composite numbers.','Select numbers with exactly two positive factors, one and themselves. The number 1 is not prime. Check your group and revise if needed.',primeSets.map((o,i)=>multi('Parade '+(i+1),'Which numbers are prime?','Prime = divisible only by 1 and itself.',o.map(String),o.flatMap((n,j)=>isPrime(n)?[j]:[]),'The primes are '+o.filter(isPrime).join(', ')+'.')),['Brain Training','Puzzle']));
export function roman(n){if(!Number.isInteger(n)||n<1||n>3999)return '';let s='';for(const [v,t] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){s+=t;n-=v}return s}
const romanOpts=['I','V','X','L','C','D','M'];
games.push(spec('roman-relay','Roman Relay','🏛️','plum','Build a canonical Roman numeral from symbols.','Tap symbols repeatedly to construct the standard Roman numeral. I, V, X, L, C, D, M represent 1, 5, 10, 50, 100, 500, 1000. Four uses IV, nine uses IX, and larger places follow the same rule.',[4,14,29,44,96,249,944].map((n,i)=>sequence('Tablet '+(i+1),'Write '+n+' as a Roman numeral.','I=1 V=5 X=10 L=50 C=100 D=500 M=1000.',romanOpts,[...roman(n)].map(c=>romanOpts.indexOf(c)),n+' = '+roman(n),'compose')),['Brain Training','Puzzle']));
const estimates=[
 ['48 + 73',[100,120,150,200],1,'48 + 73 = 121; 120 is nearest.'],
 ['97 × 6',[400,500,600,800],2,'97 × 6 = 582; 600 is nearest.'],
 ['203 − 79',[90,120,140,180],1,'203 − 79 = 124; 120 is nearest.'],
 ['498 ÷ 9',[30,50,70,90],1,'498 ÷ 9 ≈ 55.3; 50 is nearest.'],
 ['29 × 41',[800,1000,1200,1400],2,'29 × 41 = 1189; 1200 is nearest.'],
 ['819 + 197 + 53',[900,1000,1100,1300],2,'819 + 197 + 53 = 1069; 1100 is nearest.']
];
games.push(spec('estimation-station','Estimation Station','🎯','blue','Choose the nearest sensible estimate.','Round the numbers mentally and select the offered value closest to the exact calculation. There is no timer; accuracy beats speed.',estimates.map(([expr,o,a,e],i)=>choice('Station '+(i+1),'Which value is nearest?',expr,o.map(String),a,e)),['Brain Training','Puzzle']));
const units=[
 ['2.5 metres',['250 cm','25 cm','2500 cm','0.25 cm'],0,'1 metre = 100 centimetres.'],
 ['3 minutes 20 seconds',['180 s','200 s','220 s','300 s'],1,'3 × 60 + 20 = 200 seconds.'],
 ['1.2 litres',['12 mL','120 mL','1200 mL','12000 mL'],2,'1 litre = 1000 millilitres.'],
 ['750 grams',['7.5 kg','0.075 kg','75 kg','0.75 kg'],3,'1000 grams make a kilogram.'],
 ['2 hours 45 minutes',['145 min','165 min','175 min','245 min'],1,'2 × 60 + 45 = 165 minutes.'],
 ['3.4 kilometres',['340 m','3400 m','34 m','34000 m'],1,'1 kilometre = 1000 metres.']
];
games.push(spec('unit-harbor','Unit Harbor','📏','lagoon','Find the same measurement in another unit.','Match lengths, durations, volumes and masses to an exactly equivalent measurement in a different unit. Check the unit labels before answering.',units.map(([v,o,a,e],i)=>choice('Harbor '+(i+1),'Find the equivalent measurement.',v,o,a,e)),['Brain Training','Casual']));
const dieRules=[['Sum equals seven','sum',7],['Both dice show the same number','same',0],['Sum equals two','sum',2],['Both dice are even','even',0],['Sum exceeds nine','above',9],['At least one die shows six','either',6]];
export function qualifies(type,n,a,b){return type==='sum'?a+b===n:type==='same'?a===b:type==='even'?a%2===0&&b%2===0:type==='above'?a+b>n:a===n||b===n}
games.push(spec('dice-census','Dice Census','🎲','berry','Count the outcomes for a pair of dice.','Two fair six-sided dice have 36 equally likely ordered outcomes. Count outcomes meeting the stated condition in the dice chart and choose the correct number.',dieRules.map(([label,type,n],i)=>{let count=0;for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)if(qualifies(type,n,a,b))count++;let o=[count+2,count+1,count,Math.max(0,count-1)].map(String);return choice('Dice '+(i+1),label+' — how many outcomes?', 'Each chart cell is one ordered roll.',o,2,count+' of 36 ordered outcomes satisfy the rule.',{type:'dice',rule:type,n})}),['Brain Training','Puzzle']));
const inkSets=[
 ['RED','BLUE'],['GREEN','ORANGE'],['BLUE','RED'],['ORANGE','GREEN'],['PURPLE','BLUE'],['BLUE','PURPLE'],['GREEN','RED'],['RED','ORANGE']
];
const colors=['RED','BLUE','GREEN','ORANGE','PURPLE'];
games.push(spec('ink-interference','Ink Interference','🖍️','plum','Choose the ink color, not the printed word.','Ignore the meaning of the big printed color name. Choose the color of the ink used to draw the letters. There is no timer; keep your attention on the visible color.',inkSets.map(([word,ink],i)=>choice('Ink '+(i+1),'What color is the ink?', 'Ignore the word itself.',colors,colors.indexOf(ink),'The ink is '+ink.toLowerCase()+', not '+word.toLowerCase()+'.',{type:'ink',word,ink}))));
export {games};
export const byId=Object.fromEntries(games.map(g=>[g.id,g]));
