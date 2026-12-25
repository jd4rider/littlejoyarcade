const game=(id,name,icon,theme,kind,tagline,rules,rounds)=>({id,name,icon,theme,kind,tagline,rules,rounds});
const rotation=[[0,1,4],[0,3,7],[2,4,5,8],[0,1,5,6],[1,3,4,8],[0,2,3,7],[1,2,4,6,8],[0,1,4,5,7]].map(pattern=>({prompt:'Memorize this pattern, then rebuild it after a clockwise quarter-turn.',pattern}));
const ruleCards=Array.from({length:8},(_,seed)=>({prompt:'Apply the rule printed on each changing card.',cards:Array.from({length:5},(_,i)=>{const a=(seed*3+i*2)%9+1,b=(a+1+(seed+i)%7-1)%9+1,x=(seed+i)%4+3,y=3+(x-3+1+(seed%3))%4;return {left:[a,x],right:[a===b?b%9+1:b,y===x?3+(y-2)%4:y],rule:['larger','fewer sides','smaller','more sides'][(seed+i)%4]}})}));
const claims=[
 ['The log shows four deliveries were made.',0,0],['I expect five deliveries tomorrow.',1,1],['I prefer the blue parcel.',2,2],['The register lists twelve books today.',0,0],['I think the garden is the prettiest place.',2,2],['We predict more visitors next week.',1,1],['The chart records two wet days last week.',0,0],['I would rather have the red notebook.',2,2],['The team expects the pond to fill tomorrow.',1,1]
].map(([statement,a,b],i)=>{let types=['Recorded claim','Forecast','Preference'],assess=['Check the record','Observe the future outcome','Ask the person’s preference'],x=(i+1)%3,y=(i+2)%3;return {prompt:'Classify the claim and choose an appropriate way to assess it.',statement,groups:[types.slice(x).concat(types.slice(0,x)),assess.slice(y).concat(assess.slice(0,y))],answer:[(a-x+3)%3,(b-y+3)%3]}});
const continuity=[
 [['Mia owns a blue kite.','Her kite has a long tail.'],['Mia packed her blue kite.','She checked its short tail.','She went to the park.'],1,['She checked its long tail.','She checked its short tail.','She checked its green wings.'],0],
 [['The boat is red.','It carries three passengers.'],['The red boat reached the dock.','Four passengers stepped out.','The dock was quiet.'],1,['Three passengers stepped out.','Two passengers stepped out.','Five passengers stepped out.'],0],
 [['Ari left at eight.','Ari carried a green bag.'],['Ari carried a green bag.','Ari walked to the station.','Ari left at nine.'],2,['Ari left at seven.','Ari left at eight.','Ari left at ten.'],1],
 [['The little library has seven shelves.','The top shelf is empty.'],['It has seven shelves.','The top shelf holds books.','The door is open.'],1,['The top shelf is empty.','The top shelf is full.','The top shelf holds maps.'],0],
 [['The garden gate is white.','Two benches sit inside.'],['The white gate opened.','There were two benches.','The gate was painted black all day.'],2,['The gate was painted white all day.','The gate was red all day.','The gate was blue all day.'],0],
 [['Nora baked six rolls.','She put them in a round basket.'],['The square basket held the rolls.','There were six rolls.','Nora carried them home.'],0,['The square basket held the rolls.','The round basket held the rolls.','The large box held the rolls.'],1],
 [['The parcel weighed five units.','Its label was yellow.'],['A yellow label was attached.','The parcel weighed six units.','The parcel was ready.'],1,['The parcel weighed four units.','The parcel weighed five units.','The parcel weighed seven units.'],1],
 [['A lamp stood beside a chair.','The lamp was switched off.'],['The lamp was on.','The chair stood beside the lamp.','A book lay on the table.'],0,['The lamp was bright.','The lamp was switched off.','The lamp was dimly lit.'],1],
].map(([facts,lines,bad,replacements,answer])=>({prompt:'Find the line that conflicts with the established story facts, then repair it.',facts,lines,bad,replacements,answer}));
const spanish=[
 [12,['arriba','derecha','derecha','abajo']], [6,['abajo','derecha','arriba','derecha','abajo']], [18,['izquierda','arriba','izquierda','abajo']], [12,['abajo','abajo','izquierda','arriba']], [7,['derecha','abajo','izquierda','izquierda','arriba']], [16,['arriba','arriba','derecha','abajo']], [12,['izquierda','izquierda','arriba','derecha','abajo']], [8,['abajo','izquierda','abajo','izquierda','arriba']]
].map(([start,commands])=>({prompt:'Follow the Spanish direction signs on the board.',start,commands}));
const haiku=[
 [['rain taps the roof','soft rain taps the roof','soft rain taps on the roof'],['birds rest in the green trees','small birds rest high in the green trees','small birds rest in the green trees'],['night drifts through the pines','night drifts through tall green pines','night drifts past pines']],
 [['the bright moon shines','the bright moon shines tonight','bright moon lights the sky'],['the pale mist drifts past the hill','pale mist drifts past the hill','the pale mist drifts past the high hill'],['stars gleam in the dark','bright stars gleam in the dark','stars gleam at night']],
 [['the warm wind hums','the warm wind hums at noon','warm wind hums through grass'],['green leaves dance in the warm wind','leaves dance in the warm wind','green leaves dance in the soft warm wind'],['the sun warms the field','the sun warms the green field','sun warms the field']],
 [['soft snow falls at dawn','snow falls at dawn','soft white snow falls at dawn'],['the white frost clings to the branch','white frost clings to the branch','the white frost clings to the bare branch'],['the pond lies quite still','the deep pond lies quite still','pond lies quite still']],
 [['the stream runs past rocks','stream runs past rocks','the cool stream runs past rocks'],['small fish glide through the clear stream','fish glide through the clear stream','small fish glide fast through the clear stream'],['green reeds bend at dusk','tall green reeds bend at dusk','reeds bend at dusk']],
 [['the blue sky grows dark','blue sky grows dark','the deep blue sky grows dark'],['the last light fades from the sky','last light fades from the sky','the last warm light fades from the sky'],['stars light up the night','bright stars light up the night','stars light the night']]
].map(groups=>({prompt:'Choose lines with five, seven and five syllables.',groups:groups.map(a=>a.map(text=>({text,count:text.split(' ').reduce((n,w)=>n+(w==='tonight'?2:1),0)})))}));
const rhymes=[
 [['The porch glows in light','The wind bends the tree','The stars shine at night','The gull flies to sea'],[0,1,0,1]],
 [['We climb the green hill','And pause to stand still','The clouds bring soft rain','It taps on the train'],[0,0,1,1]],
 [['We laugh through the day','We sit on a stone','The path feels alone','Then we run and play'],[0,1,1,0]],
 [['A bright small star','A sky so blue','The hills look far','The light feels true'],[0,1,0,1]],
 [['I row the small boat','And wear my warm coat','A bird in the sky','Flies far and high'],[0,0,1,1]],
 [['The rain wets the ground','A busy small bee','Flies back to its tree','And makes a soft sound'],[0,1,1,0]],
 [['The lamp shines bright','A fox slips away','The field fades to night','We wait for the day'],[0,1,0,1]],
 [['The rain falls on grass','A bird sings a tune','The light of the moon','Makes shadows pass'],[0,1,1,0]]
].map(([lines,answer])=>({prompt:'Label equal end rhymes with the same letter, starting with A.',lines,answer}));
const pie=[
 [24,[[1,2],[1,4],[1,4]]],[30,[[1,3],[1,3],[1,3]]],[40,[[1,2],[1,5],[3,10]]],[36,[[1,2],[1,3],[1,6]]],[48,[[1,4],[1,2],[1,4]]],[28,[[1,4],[1,4],[1,2]]],[60,[[1,5],[2,5],[2,5]]],[54,[[1,3],[1,6],[1,2]]]
].map(([total,parts])=>({prompt:'Convert the labeled pie-chart shares into exact category counts.',total,parts,answer:parts.map(([a,b])=>total*a/b)}));
const box=[
 [1,3,4,6,8,9,12],[2,2,5,7,9,11,15],[0,1,2,4,7,8,10],[3,6,7,9,12,12,17],[1,2,4,5,6,8,9,10,12,14,16],[4,4,6,8,10,11,15],[2,3,3,5,7,10,14],[0,2,3,4,6,7,8,9,11,12,18]
].map(values=>({prompt:'Build the minimum, lower quartile, median, upper quartile and maximum.',values}));
const operations=[
 ['×',['+',2,3],4],['+',7,['×',3,4]],['−',20,['+',4,5]],['+',['÷',12,3],['×',2,5]],['×',['−',9,4],['+',1,2]],['÷',['+',8,10],3],['−',['×',6,4],['÷',12,2]],['+',['×',['+',1,3],2],['−',9,4]]
].map(expr=>({prompt:'Tap an operation whose two operands are already numbers.',expr}));
const notation=[
 ['45000',[4.5,45,.45],4],['0.0032',[.32,3.2,32],-3],['7200000',[72,.72,7.2],6],['0.00058',[5.8,.58,58],-4],['910',[9.1,91,.91],2],['0.0064',[64,6.4,.64],-3],['120000',[1.2,12,.12],5],['0.0000075',[.75,75,7.5],-6]
].map(([text,coeffs,exp])=>({prompt:'Write this decimal in normalized scientific notation.',text,coeffs,exp,answer:coeffs.findIndex(c=>c>=1&&c<10)}));
const dimensions=[
 ['Length','Time',[1,0,0],[0,0,1],'÷'],['Speed','Time',[1,0,-1],[0,0,1],'×'],['Volume','Time',[3,0,0],[0,0,1],'÷'],['Mass','Volume',[0,1,0],[3,0,0],'÷'],['Area','Length',[2,0,0],[1,0,0],'×'],['Acceleration','Time',[1,0,-2],[0,0,1],'×'],['Mass','Acceleration',[0,1,0],[1,0,-2],'×'],['Length','Length',[1,0,0],[1,0,0],'÷']
].map(([a,b,u,v,op])=>({prompt:'Combine the physical dimension exponents.',a,b,u,v,op,answer:u.map((x,i)=>x+(op==='×'?v[i]:-v[i]))}));
const intervals=[
 [[2,4],[6,8],'+'],[[10,12],[3,5],'−'],[[0,3],[4,7],'+'],[[4,8],[2,6],'−'],[[5,9],[1,5],'+'],[[-2,2],[3,4],'+'],[[6,11],[4,9],'−'],[[-3,1],[2,5],'−']
].map(([a,b,op],i)=>{const answer=op==='+'?[a[0]+b[0],a[1]+b[1]]:[a[0]-b[1],a[1]-b[0]];return {prompt:'Find the smallest and largest possible result.',a,b,op,answer,groups:answer.map((v,j)=>{let x=[v,v-2,v+2],n=(i+j)%3;return x.slice(n).concat(x.slice(0,n))})}});
const windows=[
 [[[1,7]],[[3,9]],[[4,8]],2],[[[0,5],[8,13]],[[3,10]],[[4,12]],2],[[[2,10]],[[0,6],[9,14]],[[4,8]],2],[[[4,12]],[[6,15]],[[7,10]],3],[[[0,8]],[[2,9]],[[5,13]],3],[[[1,5],[9,15]],[[8,12]],[[10,16]],2],[[[0,7],[9,14]],[[5,11]],[[4,10]],2],[[[2,12]],[[3,10]],[[4,14]],4]
].map(([a,b,c,duration])=>({prompt:'Find a meeting start that fits every fictional free-time calendar.',cal:[a,b,c],duration}));
const stems=[
 [12,21,15,34,22,19,31,28],[35,12,17,22,23,31,25,19],[41,34,42,21,29,35,48,27],[11,12,12,25,29,31,33,19],[55,42,51,43,33,38,36,48],[18,27,36,15,29,31,24,19],[33,42,51,37,45,53,39,48],[60,51,62,53,49,47,55,43]
].map(values=>({prompt:'Place each value on its tens stem; keep its ones digit as a leaf.',values,stems:[...new Set(values.map(v=>Math.floor(v/10)))].sort((a,b)=>a-b)}));
const forms=[
 ['Ari requested 3 green folders on Monday. Pickup code H7.',['Ari','green folders','3','Monday','H7'],['Tuesday','blue folders']],
 ['Maya needs 2 notebooks on Thursday. Pickup code B4.',['Maya','notebooks','2','Thursday','B4'],['Friday','4']],
 ['Omar ordered 5 pencils for Tuesday. Pickup code J2.',['Omar','pencils','5','Tuesday','J2'],['Monday','pens']],
 ['Lena requested 4 rulers on Friday. Pickup code K8.',['Lena','rulers','4','Friday','K8'],['3','K9']],
 ['Sam needs 6 paper packs on Wednesday. Pickup code D3.',['Sam','paper packs','6','Wednesday','D3'],['8','Thursday']],
 ['Nora ordered 1 marker set for Monday. Pickup code A6.',['Nora','marker set','1','Monday','A6'],['2','B6']],
 ['Ivy needs 8 envelopes on Saturday. Pickup code P5.',['Ivy','envelopes','8','Saturday','P5'],['7','Sunday']],
 ['Leo requested 2 sketch pads on Tuesday. Pickup code M4.',['Leo','sketch pads','2','Tuesday','M4'],['Wednesday','M5']]
].map(([note,values,extras],i)=>{let cards=[...values,...extras],n=(i+2)%cards.length;cards=cards.slice(n).concat(cards.slice(0,n));return {prompt:'Read the fictional note and fill its five form fields.',note,fields:['Name','Item','Quantity','Day','Pickup code'],cards,answer:values.map(v=>cards.indexOf(v))}});
export const GAMES=[
 game('rotation-recall-tiles','Rotation Recall Tiles','🔄',['#89a8a0','#344f45'],'rotation','Remember a pattern and rotate it in your mind.','Study the highlighted 3×3 pattern. Hide it, then recreate the pattern after one clockwise quarter-turn (the top-left cell moves to the top-right). Peek resets your attempt. No timer.',rotation),
 game('rule-switchboard','Rule Switchboard','🔀',['#8a9ec0','#354464'],'rules','Switch between two kinds of comparisons.','For each card, follow the printed rule: compare the two numbers for larger/smaller, or compare the polygon side counts for more/fewer sides. Choose the correct side and move to the next card. No timer.',ruleCards),
 game('claim-compass','Claim Compass','🧭',['#a8a57b','#4d4934'],'claims','Distinguish recorded claims, forecasts and preferences.','Read each fictional statement. A recorded claim can be checked against a record; a forecast concerns an outcome not yet observed; a preference depends on a person’s taste. Choose the type and suitable assessment.',claims),
 game('continuity-cabin','Continuity Cabin','🏚️',['#b69b88','#543e31'],'continuity','Repair a story’s conflicting detail.','Read the two established fictional facts. Select the one later sentence that contradicts them, then select a replacement that restores consistency. Other story details may be new but must not conflict.',continuity),
 game('spanish-signpost-trail','Spanish Signpost Trail','🪧',['#a9b279','#465238'],'spanish','Navigate a board using written Spanish directions.','Follow the signposts in order. Arriba = up, abajo = down, izquierda = left, derecha = right. Tap the corresponding arrow or use the arrow keys to move one cell. Visual language practice, no spoken audio.',spanish),
 game('haiku-line-loom','Haiku Line Loom','🍃',['#8ea58a','#394e3d'],'haiku','Build an original English 5–7–5 verse.','Choose one original line in each group. The first and third lines need five syllables; the middle line needs seven. This is an English-language 5–7–5 counting exercise, not a complete guide to traditional Japanese haiku.',haiku),
 game('rhyme-scheme-studio','Rhyme Scheme Studio','🖋️',['#a693ba','#473954'],'rhyme','Mark the end-rhyme pattern in original little verses.','Read the last words of four original lines. Label the first rhyme A, the next different rhyme B, and repeat the same letter when the line ends in a matching rhyme. Read the original text verse; optional non-musical gameplay feedback only.',rhymes),
 game('pie-chart-pantry','Pie Chart Pantry','🥧',['#bba17c','#554632'],'pie','Read fractional pie-chart shares as exact counts.','The pie is a complete fictional survey. Each colored sector has a printed fraction of the total. Multiply the total by each fraction and enter the category count.',pie),
 game('box-plot-bench','Box Plot Bench','📦',['#83a9ba','#2e4e5a'],'box','Calculate a five-number summary from a data set.','The numbers are sorted. Enter minimum, lower quartile, median, upper quartile and maximum. For these odd-sized samples, exclude the overall median when taking the medians of the lower and upper halves.',box),
 game('order-operation-orchard','Order Operation Orchard','🍎',['#b59a77','#544132'],'operations','Reduce a parenthesized expression one legal operation at a time.','Tap an operation only when both of its operands are already numbers. Inner parentheses resolve before outer operations. Different independent subexpressions may be solved in either order. Continue until one number remains.',operations),
 game('scientific-notation-station','Scientific Notation Station','🔬',['#849ec1','#354764'],'notation','Normalize tiny and large decimals with powers of ten.','Choose a coefficient from 1 inclusive to 10 exclusive, and choose a power of ten. Their product must exactly represent the displayed decimal. Negative exponents move the decimal toward zero.',notation),
 game('dimensions-dock','Dimensions Dock','⚓',['#7ea5ab','#2d4f52'],'dimensions','Combine the powers of length, mass and time.','Each quantity is expressed as powers of length L, mass M and time T. For multiplication add the matching exponents; for division subtract the second exponents from the first. Enter the resulting three powers.',dimensions),
 game('interval-workshop','Interval Workshop','📏',['#a3a377','#464a31'],'interval','Find the bounds of a result when measurements vary.','Each input can lie anywhere in its closed interval. For addition, add the two lower bounds and the two upper bounds. For subtraction, subtract the largest second value from the smallest first, and the smallest second from the largest first.',intervals),
 game('common-window-calendar','Common Window Calendar','🗓️',['#8ea4bc','#35485d'],'window','Find a meeting that fits three fictional schedules.','Each timeline shows half-hour free slots from 9:00 to 17:00. Choose a start where all three schedules are free for the full meeting duration. These are fictional calendars, not real bookings.',windows),
 game('stem-leaf-studio','Stem Leaf Studio','🍂',['#b7a482','#514536'],'stem','Build a stem-and-leaf plot without losing any values.','Each two-digit number has a tens stem and an ones leaf. Tap a value card then its stem row. Leaves appear in sorted order and repeated values must all be assigned.',stems),
 game('form-field-foundry','Form Field Foundry','📝',['#8fa6ba','#354957'],'forms','Extract the right information into a fictional form.','Read the original fictional note. Select each labeled field and then the corresponding value card. Two extra cards are distractors. No actual personal records, forms or submissions are used.',forms),
];
