const game=(id,name,icon,theme,kind,tagline,rules,rounds)=>({id,name,icon,theme,kind,tagline,rules,rounds});
const silent=[
 ['knee',[0]],['write',[0]],['gnome',[0]],['lamb',[3]],['thumb',[4]],['comb',[3]],['listen',[3]],['whistle',[4]],['honest',[0]],['island',[1]],['autumn',[5]],['knight',[0,3,4]]
].map(([word,answer])=>({word,answer,prompt:'Tap the marked consonants that are silent in this word.'}));
const degrees=[
 ['good',['better','gooder','more good'],['best','goodest','most good'],[0,0]],
 ['bad',['badder','worse','more bad'],['worst','baddest','most bad'],[1,0]],
 ['big',['biger','more big','bigger'],['biggest','bigest','most big'],[2,0]],
 ['happy',['happier','happyer','more happy'],['happiest','happyest','most happy'],[0,0]],
 ['slow',['slowest','slower','more slow'],['slowest','slower','most slow'],[1,0]],
 ['careful',['carefuler','more careful','most careful'],['more careful','carefulest','most careful'],[1,2]],
 ['many',['manyer','more','most'],['manyest','more','most'],[1,2]],
 ['easy',['more easy','easier','easyer'],['easiest','easyest','most easy'],[1,0]]
].map(([word,a,b,answer])=>({prompt:'Find the standard comparative and superlative forms.',word,groups:[a,b],answer}));
const suffix=[
 ['run','ing','double'],['make','ing','drop-e'],['play','ing','keep'],['stop','ing','double'],['hope','ing','drop-e'],['tie','ing','ie-y'],['carry','ed','y-i'],['enjoy','ed','keep'],['plan','ed','double'],['dance','ed','drop-e']
].map(([word,suffix,answer])=>({prompt:'Apply the spelling change, then attach the suffix.',word,suffix,answer}));
const passive=[
 ['Maya painted the fence.',['the fence','Maya','painted'],['was painted','were painted','was paint'],['Maya','the fence','paint'],[0,0,0]],
 ['The children built two forts.',['the children','two forts','built'],['was built','were built','were build'],['the children','two forts','the builder'],[1,1,0]],
 ['Omar washed the cups.',['the cups','Omar','washed'],['was washed','were wash','were washed'],['the cups','Omar','washing'],[0,2,1]],
 ['The baker made the bread.',['the bread','the baker','made'],['was made','were made','was make'],['made','the bread','the baker'],[0,0,2]],
 ['The carpenter repaired the chairs.',['the carpenter','the chairs','repaired'],['were repaired','was repaired','were repair'],['the chairs','repair','the carpenter'],[1,0,2]],
 ['The gardener planted a tree.',['a tree','the gardener','planted'],['was plant','were planted','was planted'],['the gardener','tree','planting'],[0,2,0]],
 ['Lena wrote the letters.',['Lena','the letters','wrote'],['were wrote','were written','was written'],['the letters','Lena','writing'],[1,1,1]]
].map(([active,a,b,c,answer])=>({prompt:'Transform the active sentence into the passive voice.',active,groups:[a,b,c],answer}));
const questions=[
 ['Maya likes tea.','Maya',['Do','Does','Did'],['likes tea','like tea','liked tea'],[1,1]],
 ['They build boats.','they',['Does','Did','Do'],['build boats','built boats','builds boats'],[2,0]],
 ['We saw birds.','we',['Did','Do','Does'],['saw birds','see birds','sees birds'],[0,1]],
 ['The dog ran home.','the dog',['Do','Did','Does'],['runs home','ran home','run home'],[1,2]],
 ['Sam visits the park.','Sam',['Did','Does','Do'],['visit the park','visited the park','visits the park'],[1,0]],
 ['You washed the dishes.','you',['Did','Does','Do'],['washed the dishes','washes the dishes','wash the dishes'],[0,2]],
 ['They will plant seeds.','they',['Do','Will','Did'],['plant seeds','planted seeds','plants seeds'],[1,0]],
 ['She can open the box.','she',['Can','Does','Did'],['opens the box','opened the box','open the box'],[0,2]]
].map(([active,subject,a,b,answer])=>({prompt:'Turn the statement into a yes-or-no question.',active,subject,groups:[a,b],answer}));
const capital=[
 ['maya visited paris on monday.',[0,2,4]],['the nile flows through egypt.',[0,1,4]],['oliver read a book in april.',[0,5]],['we met sara on friday.',[0,2,4]],['the train left london on sunday.',[0,3,5]],['in june we visited canada.',[0,1,4]],['mia and omar walked to the library.',[0,2]],['on tuesday, lily painted a picture.',[0,1,2]]
].map(([text,answer])=>({prompt:'Capitalize the start of the sentence and proper nouns.',tokens:text.split(' '),answer}));
const path=i=>[0,1,2,1][i%4],railCipher=text=>[0,1,2].map(k=>[...text].filter((_,i)=>path(i)===k).join('')).join('');
const rail=['FINDTHEMAP','WATERPLANTS','OPENOLDGATE','PACKTHEBAG','MEETATNOON','HIDEINTHEHUT','FEEDTHEBIRDS','CARRYTHELAMP'].map(text=>({prompt:'Split the transposed message into its three zigzag rails.',cipher:railCipher(text),plain:text,n:text.length,answer:[0,1,2].map(k=>[...text].filter((_,i)=>path(i)===k).length)}));
export const spanish=['cero','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez','once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte'];
const esp=[
 [['🍎','🥕'],[3,5]],[['🍐','🍇'],[2,7]],[['🥔','🍊'],[9,4]],[['🍋','🍅'],[10,6]],[['🍓','🥦'],[11,8]],[['🍒','🍌'],[12,14]],[['🥒','🫐'],[16,13]],[['🍏','🥝'],[18,20]]
].map(([items,answer])=>({prompt:'Read each Spanish number and fill the matching cart.',items,answer,words:answer.map(n=>spanish[n])}));
const graph=[
 [[0,0],[2,8],[4,12]],[[0,0],[1,5],[3,9]],[[0,2],[2,6],[5,15]],[[0,0],[3,9],[5,19]],[[0,4],[2,14],[4,14]],[[0,0],[2,6],[5,18]],[[0,0],[4,12],[6,20]],[[0,1],[1,7],[4,16]]
].map((points,i)=>({prompt:'Find the average speed over the highlighted interval.',points,interval:i%2?1:0,answer:(points[(i%2)+1][1]-points[i%2][1])/(points[(i%2)+1][0]-points[i%2][0])}));
const percent=[
 [40,25,'off'],[60,10,'off'],[80,15,'off'],[50,20,'up'],[120,25,'off'],[30,50,'up'],[200,12,'off'],[90,10,'up']
].map(([amount,pct,type])=>({prompt:'Find the new fictional ticket price after the percentage change.',amount,pct,type,answer:amount*(100+(type==='off'?-pct:pct))/100}));
const power=[
 [2,4,'exp'],[3,3,'base'],[5,2,'exp'],[4,3,'base'],[2,6,'exp'],[6,2,'base'],[3,4,'exp'],[5,3,'base']
].map(([base,exp,missing])=>({prompt:'Complete the power that equals the target.',base,exp,missing,target:base**exp,answer:missing==='base'?base:exp}));
const zone=[
 [8,0,120,-180],[22,30,-120,180],[1,0,180,-240],[12,15,0,330],[23,45,-300,60],[0,15,60,-210],[15,0,330,-240],[6,30,-480,540]
].map(([h,m,from,to])=>{const raw=h*60+m+to-from,day=Math.floor(raw/1440),minute=(raw%1440+1440)%1440;return {prompt:'Convert the same moment to the destination clock.',h,m,from,to,answer:[day,Math.floor(minute/60),minute%60]}});
const maps=[
 [1,5,3],[2,8,2],[0,7,4],[3,9,5],[1,6,6],[2,5,8],[0,4,7],[4,9,9]
].map(([start,end,scale])=>({prompt:'Read the ruler distance, then apply the fictional map scale.',start,end,scale,answer:(end-start)*scale}));
const mult=[
 [23,14],[34,21],[18,32],[42,16],[56,27],[67,19],[38,45],[79,24]
].map(([a,b])=>({prompt:'Enter the ones partial product, tens partial product and total.',a,b,answer:[a*(b%10),a*Math.floor(b/10)*10,a*b]}));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const fraction=[
 [1,2,1,3,'+'],[3,4,1,8,'−'],[2,3,1,6,'+'],[5,6,1,4,'−'],[1,5,2,3,'+'],[7,8,1,2,'−'],[2,5,1,10,'+'],[5,9,1,6,'−']
].map(([a,b,c,d,op])=>{const lcd=b*d/gcd(b,d),l=a*lcd/b,rr=c*lcd/d,n=l+(op==='+'?rr:-rr),g=gcd(n,lcd);return {prompt:'Convert to the least common denominator, then simplify the result.',a,b,c,d,op,answer:[lcd,l,rr,n/g,lcd/g]}});
const integers=[
 [1,[-3,5,-2]],[-4,[7,-3,2]],[6,[-9,2,4]],[-2,[-5,8,-1]],[0,[5,-8,6]],[-8,[4,6,-5]],[7,[-4,-6,2]],[-3,[8,-2,-4,5]]
].map(([start,steps])=>({prompt:'Follow each signed move along the number line.',start,steps}));
export const GAMES=[
 game('silent-letter-studio','Silent Letter Studio','🤫',['#8faaa7','#344e4c'],'silent','Spot the letters you do not pronounce.','Tap the silent consonants in the displayed word. Vowels are shown differently and are not selectable. Use common English pronunciation; consonants that make no separate sound in a silent digraph are marked together.',silent),
 game('comparative-camp','Comparative Camp','🏕️',['#93a87a','#3e4c35'],'degrees','Find the two degrees of comparison.','Choose the standard comparative (comparing two) and superlative (the highest degree). Some words add -er/-est; others use more/most or irregular forms.',degrees),
 game('suffix-stitch','Suffix Stitch','🧵',['#b68faa','#543850'],'suffix','Repair spelling before attaching a suffix.','Choose the spelling operation before adding -ing or -ed: keep the stem, double the final consonant, drop final e, change final ie to y, or change final y to i. Check the resulting word.',suffix),
 game('passive-voice-press','Passive Voice Press','📰',['#aa9c7c','#504331'],'passive','Rewrite a sentence with the object in the spotlight.','In the passive voice, the active object becomes the new subject. Pick a matching was/were + past participle and put the original subject after by. Preserve the sentence meaning.',passive),
 game('question-quay','Question Quay','❓',['#849fc1','#324764'],'question','Transform statements into yes-or-no questions.','Choose the correct question auxiliary and the remaining base verb phrase. Use do/does/did when appropriate, or move an existing modal such as will or can before the subject.',questions),
 game('capital-case-cabin','Capital Case Cabin','🔡',['#8ca394','#344b40'],'capital','Restore capitalization to sentence beginnings and names.','Tap words to capitalize their first letter. Start every sentence with a capital, and capitalize proper names of people, places, weekdays and months. Ordinary nouns stay lowercase.',capital),
 game('rail-fence-ribbon','Rail Fence Ribbon','🛤️',['#748db5','#293c5d'],'rail','Decode an original message using a three-rail zigzag.','The plaintext was written along rails 1, 2, 3, 2, repeating. Cipher text reads each rail in order. Set the first two rail lengths; the third uses the remainder. Read the decoded zigzag to check.',rail),
 game('spanish-counting-cart','Spanish Counting Cart','🛒',['#b89d70','#5a4630'],'spanish','Fill a cart from written Spanish number words.','Each food card shows a Spanish cardinal number from one to twenty. Set its quantity to the matching numeral. These are fictional baskets, not real purchases. Visual language practice without spoken audio.',esp),
 game('distance-graph-diner','Distance Graph Diner','📈',['#729fb3','#294c5c'],'graph','Read distance against time to find an average speed.','Study the highlighted segment on the graph. Average speed on that interval equals the change in distance in kilometers divided by elapsed time in hours. Enter the exact whole-number speed in km/h.',graph),
 game('percent-patch','Percent Patch','％',['#a9aa72','#4a4d30'],'percent','Apply a percentage increase or decrease.','Work out the new fictional ticket price. Off means subtract the given percentage of the original amount; up means add it. Enter the exact new number of pretend coins. No real purchases.',percent),
 game('exponent-elevator','Exponent Elevator','⬆️',['#a395c1','#453658'],'power','Complete a power using repeated multiplication.','Choose the missing base or exponent from 1–8. The base is multiplied by itself exponent times. Match the target value; repeated factors are shown as a visual check.',power),
 game('time-zone-terrace','Time Zone Terrace','🌐',['#899ecc','#354267'],'zone','Convert between fictional UTC-offset clocks.','Subtract the origin’s UTC offset, then add the destination’s offset. Select the destination hour, minute, and whether it is the previous, same or next local day. Use the fixed offsets supplied, not real-world zones.',zone),
 game('map-scale-market','Map Scale Market','🗺️',['#a1aa7a','#465039'],'map','Read a marked map ruler and turn it into real distance.','Find the difference between the two ruler markers in map units, then multiply by the printed scale. These maps are fictional. Enter the resulting kilometers.',maps),
 game('long-multiplication-mill','Long Multiplication Mill','🧮',['#81a6a8','#314e4e'],'mult','Build a two-digit product from its partial products.','Select each answer field. Multiply the upper number by the ones digit, then multiply by the tens digit’s full value. Add the two partial products to get the total.',mult),
 game('fraction-ferry','Fraction Ferry','⛴️',['#84a8c3','#304a62'],'fraction','Add or subtract unlike fractions and simplify.','Enter the least common denominator and both converted numerators. Then add or subtract the converted numerators and reduce the final fraction to lowest terms.',fraction),
 game('integer-icepath','Integer Icepath','❄️',['#83afc1','#2d4e60'],'integer','Follow signed arithmetic along a number line.','Start at the shown integer. For each signed move, add the positive or negative number and tap the exact new position. Complete every move in order. The line extends from −10 to 10.',integers),
];
