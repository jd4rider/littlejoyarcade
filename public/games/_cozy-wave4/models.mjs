import {btn as b,row,grid,label,card,note,meter,clamp,range,clear,fail,block,cue} from './kit.mjs'
const games=[]
const add=(id,name,icon,a,bg,intro,rules,create,render,step,route)=>games.push({id,name,icon,a,b:bg,intro,rules,levels:3,create,render,step,route})
const seq=(a,n)=>Array(n).fill(a)
const same=(a,b)=>a.every((v,i)=>v===b[i])
// Wash program management: water hardness, delicate fabric risk, and stain removal interact.
add('dandelion-laundry','Dandelion Laundry','🫧','#9ed7df','#324d59','Restore both garments without shrinking them.',
 'Select one garment. Gentle wash removes one stain and never damages fabric. Warm removes two, but delicate fabrics cannot tolerate it. Soak removes three stains from cotton, but consumes two water units. You have enough water to restore both.',
 l=>({dirt:[3+l,4],water:6+l,sel:0,delicate:[true,false]}),
 s=>row(...s.dirt.map((d,i)=>card(i?'Cotton scarf':'Delicate blouse',d?'Stains '+d:'Clean ✓',b('pick:'+i,'Select',d===0,s.sel===i))))+
   meter('Water',s.water,8)+grid(3,b('gentle','Gentle · 1'),b('warm','Warm · 1'),b('soak','Soak · 2'))+note('Gentle −1 | Warm −2 | Soak −3 cotton only'),
 (s,a)=>{if(a.startsWith('pick:')){s.sel=+a.slice(5);return cue(s,'Garment selected.','select')} if(!s.dirt[s.sel])return block(s,'Already spotless. Pick the other garment.');let cost=a==='soak'?2:1;if(s.water<cost)return block(s,'Not enough water.');if(s.delicate[s.sel]&&a!=='gentle')return fail(s,'Too much heat or agitation shrank the blouse.');s.water-=cost;s.dirt[s.sel]=Math.max(0,s.dirt[s.sel]-(a==='soak'?3:a==='warm'?2:1));if(s.dirt.every(v=>!v))return clear(s,'Both garments are fresh!');if(!s.water)return fail(s,'Water finished before the washing.');return cue(s,'A fresh little step.')},
 l=>[...seq('gentle',3+l),'pick:1','warm','warm'])
// Analog photo printing: work lamp, exposure and developing independent; tests cost paper.
add('silverleaf-darkroom','Silverleaf Darkroom','📷','#c1dfb2','#423a4b','Make a balanced photo proof.',
 'The negative has a target exposure and contrast. Light adds one exposure, Double adds two. Developer raises contrast by one. You can test a print using one sheet; testing resets exposure and development if it misses. Aim at both targets. Three sheets are available.',
 l=>({e:0,d:0,target:[4+l,2+(l%2)],paper:3}),
 s=>row(label('Exposure goal',s.target[0]),label('Contrast goal',s.target[1]),label('Paper left',s.paper))+row(label('Exposure',s.e),label('Development',s.d))+grid(3,b('light','Light +1'),b('double','Light +2'),b('develop','Develop +1'))+row(b('proof','Print proof'),b('reset','Reset tray')),
 (s,a)=>{if(a==='proof'){s.paper--;if(s.e===s.target[0]&&s.d===s.target[1])return clear(s,'Beautiful silverleaf print!');s.e=s.d=0;return s.paper?block(s,'Unbalanced proof. Try another sheet.'):fail(s,'All three sheets used.')}if(a==='reset'){s.e=s.d=0;return cue(s,'Fresh tray.','select')}if(a==='develop')s.d++;else s.e+=a==='double'?2:1;return cue(s,'Proof adjusted.','select')},
 l=>[...seq('double',Math.floor((4+l)/2)),...seq('light',(4+l)%2),...seq('develop',2+l%2),'proof'])
// Honey harvest: frame availability, reserves, smoke uses; choices avoid disturbing brood.
const honey=[[4,3,2],[5,2,3],[4,5,2]]
add('amber-apiary','Amber Apiary','🍯','#f7c777','#564629','Harvest enough honey without disturbing the brood.',
 'Inspect three honey frames. A frame must contain at least two honey units after harvesting. Extract one unit at a time; calm the hive with a rest after every two extractions. Supply the requested honey and preserve all reserves.',
 l=>({frame:honey[l].slice(),goal:3+l,honey:0,heat:0}),
 s=>grid(3,...s.frame.map((v,i)=>label('Frame '+(i+1),'🍯 '+v)))+meter('Jar',s.honey,s.goal)+meter('Hive stress',s.heat,2)+grid(3,...s.frame.map((v,i)=>b('take:'+i,'Frame '+(i+1),v<=2)))+row(b('rest','Let hive rest')),
 (s,a)=>{if(a==='rest'){s.heat=0;return cue(s,'Hive calm.','select')}let i=+a.split(':')[1];if(s.frame[i]<=2)return block(s,'Keep two units for the bees.');if(s.heat>=2)return fail(s,'Too much disturbance.');s.frame[i]--;s.honey++;s.heat++;if(s.honey===s.goal)return clear(s,'Honey packed, colony protected.');return cue(s,'A little golden harvest.')},
 l=>{let f=honey[l].slice(),p=[];for(let i=0;i<3+l;i++){if(i&&i%2===0)p.push('rest');let j=f.findIndex(x=>x>2);f[j]--;p.push('take:'+j)}return p})
// Kiln thermal process, firing and cooling are separate states and heat history.
add('celadon-kiln','Celadon Kiln','🏺','#b4e2c5','#3b5363','Fire one glazed cup without cracking it.',
 'Bring the kiln to the marked temperature. Gentle heat raises 1, strong heat raises 2. Holding at the mark cures one layer; cure every layer before cooling. Open the door only at zero. A fast cooling step is safe below half the firing temperature.',
 l=>({t:0,target:5+l,cure:0,need:2+l%2}),
 s=>row(label('Kiln heat',s.t),label('Firing mark',s.target),label('Cure',s.cure+'/'+s.need))+meter('Kiln heat',s.t,s.target+1)+grid(2,b('heat1','Warm +1'),b('heat2','Strong +2'),b('hold','Hold'),b('cool1','Cool −1'),b('cool2','Cool −2'),b('open','Open kiln')),
 (s,a)=>{if(a==='open')return s.t===0&&s.cure===s.need?clear(s,'The glazed cup is perfect!'):fail(s,'Opening too early cracked the glaze.');if(a==='hold'){if(s.t!==s.target)return block(s,'Hold exactly at the firing mark.');s.cure=Math.min(s.need,s.cure+1);return cue(s,'Glaze curing.')}if(a==='cool2'&&s.t>Math.floor(s.target/2))return fail(s,'Rapid cooling cracked the glaze.');s.t=clamp(s.t+({heat1:1,heat2:2,cool1:-1,cool2:-2}[a]||0),0,20);if(s.t>s.target)return fail(s,'Too hot: glaze blistered.');return cue(s,'Kiln adjusted.','select')},
 l=>{let t=5+l;return [...seq('heat2',Math.floor(t/2)),...seq('heat1',t%2),...seq('hold',2+l%2),...seq('cool1',t),'open']})
// Herbarium drying simultaneous specimens, limited paper and time.
add('fernpress-studio','Fernpress Studio','🌿','#b9d593','#42584b','Preserve two leaves without bruising.',
 'Each press day removes one moisture from each leaf if its blotter is fresh. Blotters become saturated after two days. Replace them before pressing again. Heavy press dries twice as fast, but bruises the delicate fern. Four blotter sets are available.',
 l=>({wet:[4+l,3+l],paper:4,age:0,days:0}),
 s=>row(label('Fern moisture',s.wet[0]),label('Maple moisture',s.wet[1]))+row(label('Blotter age',s.age+'/2'),label('Spare sets',s.paper))+grid(2,b('press','Press a day'),b('renew','Fresh blotters'),b('heavy','Heavy press'),b('finish','Mount leaves'))+note('Dry both completely before mounting.'),
 (s,a)=>{if(a==='finish')return s.wet.every(v=>v===0)?clear(s,'Two beautiful pressed leaves.'):block(s,'Still damp.');if(a==='renew'){if(!s.paper)return block(s,'No blotters left.');s.paper--;s.age=0;return cue(s,'Fresh blotters.','select')}if(a==='heavy'&&s.wet[0]>0)return fail(s,'Delicate fern bruised.');if(s.age>=2)return block(s,'Replace the wet blotters first.');s.age++;s.days++;s.wet=s.wet.map(v=>Math.max(0,v-(a==='heavy'?2:1)));return cue(s,'Moisture lifted.')},
 l=>{let p=[];for(let i=0;i<4+l;i++){if(i&&i%2===0)p.push('renew');p.push('press')}return [...p,'finish']})
// Repair diagnosis with inspection, spare allocation and actual tests.
const jobs=[['Loose hinge','Dry wheel','Broken clip'],['Broken clip','Loose hinge','Dry wheel'],['Dry wheel','Broken clip','Loose hinge']]
const tool={'Loose hinge':'tighten','Dry wheel':'oil','Broken clip':'clip'}
add('willow-repair-shop','Willow Repair Shop','🛠️','#e8b98a','#4a4758','Diagnose and repair three woodland tools.',
 'Inspect the current item before choosing a repair. Tighten loose hinges, oil dry wheels, and replace broken clips. Test after repairing. You have one spare clip and two oil drops. A wrong repair costs the service; complete all three.',
 l=>({job:0,order:jobs[l],inspect:false,fixed:false,oil:2,clips:1}),
 s=>row(label('Queue',s.job+1+'/3'),label('Oil',s.oil),label('Clips',s.clips))+card('Repair ticket',s.fixed?'Ready to test':s.inspect?s.order[Math.min(s.job,2)]:'Not inspected')+
 grid(3,b('inspect','Inspect'),b('tighten','Tighten',!s.inspect||s.fixed),b('oil','Oil',!s.inspect||s.fixed),b('clip','Replace clip',!s.inspect||s.fixed),b('test','Test',!s.fixed)),
 (s,a)=>{if(a==='inspect'){s.inspect=true;return cue(s,'Issue identified.','select')}if(a==='test'){if(!s.fixed)return block(s,'Repair first.');if(++s.job===3)return clear(s,'All tools repaired!');s.inspect=s.fixed=false;return cue(s,'Next repair on the bench.')}if(!s.inspect)return block(s,'Inspect first.');if(tool[s.order[s.job]]!==a)return fail(s,'Wrong repair damaged the tool.');if(a==='oil'){if(!s.oil)return block(s,'No oil.');s.oil--}if(a==='clip'){if(!s.clips)return block(s,'No clips.');s.clips--}s.fixed=true;return cue(s,'Repair complete; test it.')},
 l=>jobs[l].flatMap(j=>['inspect',tool[j],'test']))
// Abstract dairy batch control, no real-world food instructions.
add('clover-creamery','Clover Creamery','🧀','#f7d79a','#695343','Prepare a virtual cheese wheel to order.',
 'This is a fictional factory simulation. Each batch starts warm and liquid. Stir to make the mix even, culture until the firmness mark, and strain until whey reaches the target. Culturing before stirring or straining before firm curds spoils the batch. Finish at both marks.',
 l=>({mix:0,firm:0,drain:0,target:[3+l,2+l%2],stage:0}),
 s=>grid(3,label('Even mix',s.mix+'/2'),label('Firmness',s.firm+'/'+s.target[0]),label('Strained',s.drain+'/'+s.target[1]))+grid(2,b('stir','Stir mix'),b('culture','Culture tick'),b('strain','Strain'),b('pack','Pack wheel'))+note('Mix → firm → strain → pack'),
 (s,a)=>{if(a==='stir'){if(s.stage)return block(s,'Mix phase passed.');s.mix=Math.min(2,s.mix+1);return cue(s,'Mix even.')}if(a==='culture'){if(s.mix!==2)return fail(s,'Uneven mix.');if(s.stage===2)return block(s,'Straining has started.');s.stage=1;if(++s.firm>s.target[0])return fail(s,'Curds became too firm.');return cue(s,'Curds forming.')}if(a==='strain'){if(s.firm!==s.target[0])return fail(s,'Curds were not ready.');s.stage=2;if(++s.drain>s.target[1])return fail(s,'Too much whey removed.');return cue(s,'Strained beautifully.')}return s.firm===s.target[0]&&s.drain===s.target[1]?clear(s,'A beautiful clover cheese wheel.'):block(s,'Not yet ready to pack.')},
 l=>['stir','stir',...seq('culture',3+l),...seq('strain',2+l%2),'pack'])
// Letterpress: signed register corrections, ink pressure and proof budget.
add('letterpress-lane','Letterpress Lane','💌','#eab8c2','#584555','Align the press and print a crisp greeting.',
 'Center the plate using horizontal and vertical adjustment. The crosshair must read 0,0. Add ink to the commission mark; wash resets ink only. Print when aligned and ink is right. Each bad proof uses a sheet; three are available.',
 l=>({x:[-2,1,2][l],y:[1,-2,2][l],ink:0,target:2+l,paper:3}),
 s=>row(label('Register X',s.x),label('Register Y',s.y),label('Ink goal',s.target))+row(label('Ink',s.ink),label('Sheets',s.paper))+grid(3,b('left','← Left'),b('up','↑ Up'),b('right','Right →'),b('ink','Ink +1'),b('down','↓ Down'),b('wash','Wash'))+row(b('print','Print card')),
 (s,a)=>{if(a==='print'){s.paper--;return s.x===0&&s.y===0&&s.ink===s.target?clear(s,'Perfectly registered card!'):s.paper?block(s,'Proof is off. Adjust the press.'):fail(s,'Paper exhausted.')}if(a==='ink')s.ink++;if(a==='wash')s.ink=0;if(a==='left')s.x--;if(a==='right')s.x++;if(a==='up')s.y--;if(a==='down')s.y++;return cue(s,'Press adjusted.','select')},
 l=>[...seq(l===0?'right':'left',Math.abs([-2,1,2][l])),...seq(l===1?'down':'up',Math.abs([1,-2,2][l])),...seq('ink',2+l),'print'])
// Noodle kitchen: heat decays while actions advance; two components synchronized at serving.
add('noodle-nook','Noodle Nook','🍜','#f0ba79','#5f4548','Make one warm bowl with perfectly tender noodles.',
 'The bowl needs the shown seasoning and doneness. Season adds one spice but cools broth by one. Heat adds two heat units. Cook adds one doneness and one heat. Serve while heat is 4–6. Never boil above six or overcook the noodles.',
 l=>({heat:2,spice:0,doneN:0,target:[2+l,2+l%2]}),
 s=>row(label('Spice',s.spice+'/'+s.target[0]),label('Tenderness',s.doneN+'/'+s.target[1]))+meter('Heat',s.heat,6)+grid(2,b('season','Season +1'),b('heat','Warm +2'),b('cook','Cook +1'),b('serve','Serve bowl'))+note('Serving heat: 4–6'),
 (s,a)=>{if(a==='serve'){if(s.spice===s.target[0]&&s.doneN===s.target[1]&&s.heat>=4&&s.heat<=6)return clear(s,'A warm delicious bowl!');return block(s,'Check flavor, texture and warmth.')}if(a==='season'){s.spice++;s.heat=Math.max(0,s.heat-1)}if(a==='heat')s.heat+=2;if(a==='cook'){s.doneN++;s.heat++}if(s.heat>6||s.spice>s.target[0]||s.doneN>s.target[1])return fail(s,'The bowl went beyond its recipe.');return cue(s,'The bowl is coming together.')},
 l=>{let p=[...seq('season',2+l),...seq('cook',2+l%2)],h=Math.max(0,2-(2+l))+2+l%2;while(h<4){p.push('heat');h+=2}return [...p,'serve']})
// Hat sizing and material planning, with irreversible allocation.
const hats=[{rim:4,height:3,fabric:9},{rim:5,height:2,fabric:9},{rim:3,height:5,fabric:10}]
add('velvet-millinery','Velvet Millinery','🎩','#c8b5ec','#534053','Make a made-to-measure hat.',
 'The commission has a brim width and crown height. Each brim strip or crown fold uses one fabric unit. A ribbon uses two. Fit the exact size and add a ribbon; once cut, fabric cannot be restored. Deliver within the fabric allowance.',
 l=>({brim:0,crown:0,ribbon:false,left:hats[l].fabric,target:hats[l]}),
 s=>grid(3,label('Brim',s.brim+'/'+s.target.rim),label('Crown',s.crown+'/'+s.target.height),label('Fabric',s.left))+card('Ribbon',s.ribbon?'Attached ✓':'Needed')+grid(2,b('brim','Cut brim +1'),b('crown','Fold crown +1'),b('ribbon','Attach ribbon',s.ribbon),b('deliver','Deliver hat')),
 (s,a)=>{if(a==='deliver')return s.brim===s.target.rim&&s.crown===s.target.height&&s.ribbon?clear(s,'Fits splendidly!'):block(s,'Check dimensions and ribbon.');if(a==='ribbon'&&s.ribbon)return block(s,'Already attached.');let cost=a==='ribbon'?2:1;if(s.left<cost)return fail(s,'Not enough fabric.');s.left-=cost;if(a==='brim')s.brim++;if(a==='crown')s.crown++;if(a==='ribbon')s.ribbon=true;if(s.brim>s.target.rim||s.crown>s.target.height)return fail(s,'Too large for the commission.');return cue(s,'Atelier work complete.')},
 l=>[...seq('brim',hats[l].rim),...seq('crown',hats[l].height),'ribbon','deliver'])
// Lodge heating: transfer thermal energy, insulation and per-turn heat loss.
add('snowmelt-lodge','Snowmelt Lodge','🏔️','#c2e4fb','#3c4d69','Keep both guest rooms cozy through the night.',
 'Each night step cools uninsulated rooms by two and insulated rooms by one. A fuel log warms both rooms by two before the next step. Install insulation separately. Reach night three with both rooms at least 3 and use at most the supplied logs.',
 l=>({rooms:[5,4+l],ins:[false,false],fuel:3+l,night:0}),
 s=>row(...s.rooms.map((v,i)=>card(i?'Loft':'Cabin',v+'°',b('ins:'+i,s.ins[i]?'Insulated ✓':'Insulate',s.ins[i]))))+row(label('Logs left',s.fuel),label('Night',s.night+'/3'))+grid(2,b('fire','Add log +2'),b('night','Advance night'))+note('Insulation reduces heat loss.'),
 (s,a)=>{if(a.startsWith('ins:')){s.ins[+a.slice(4)]=true;return cue(s,'Draft sealed.')}if(a==='fire'){if(!s.fuel)return block(s,'No fuel.');s.fuel--;s.rooms=s.rooms.map(v=>Math.min(8,v+2));return cue(s,'The hearth glows.')}s.rooms=s.rooms.map((v,i)=>v-(s.ins[i]?1:2));s.night++;if(s.rooms.some(v=>v<2))return fail(s,'Too chilly for the guests.');if(s.night===3)return s.rooms.every(v=>v>=3)?clear(s,'Everyone stayed warm!'):fail(s,'A room was too cold at dawn.');return cue(s,'A restful night step.')},
 l=>['ins:0','ins:1','fire','night','night','fire','night'])
// Stargazing: weather slots and telescope cooldown, exposure goal on visible objects.
const sky=[[[1,0],[1,1],[0,1],[1,1]],[[0,1],[1,1],[1,0],[1,1]],[[1,1],[0,1],[1,0],[1,1]]]
add('stargazer-observatory','Stargazer Observatory','🔭','#b2b6f2','#343b63','Collect two exposures of both celestial targets.',
 'A four-slot night has different cloud openings. In each slot choose one visible target to photograph; its exposure increases by one. Each target requires two exposures. Check all four forecast slots and choose carefully. A cloudy target wastes the slot.',
 l=>({slot:0,got:[0,0],slots:sky[l]}),
 s=>row(label('Moon shots',s.got[0]+'/2'),label('Nebula shots',s.got[1]+'/2'))+grid(4,...s.slots.map((p,i)=>label('Slot '+(i+1),(p[0]?'🌙':'·')+' '+(p[1]?'✨':'·')+(i===s.slot?' ←':''))))+row(b('snap:0','Capture moon',s.slot>=4),b('snap:1','Capture nebula',s.slot>=4))+note('Forecast icons mark clear targets.'),
 (s,a)=>{let i=+a.split(':')[1];if(s.slot>=4)return block(s,'The night is over.');if(s.slots[s.slot][i])s.got[i]++;s.slot++;if(s.got.every(v=>v>=2))return clear(s,'Four excellent observations!');if(s.slot===4)return fail(s,'The night ended before both targets were recorded.');return cue(s,'Next clear window.')},
 l=>[['snap:0','snap:0','snap:1','snap:1'],['snap:1','snap:0','snap:0','snap:1'],['snap:0','snap:1','snap:0','snap:1']][l])
// Spin wool: opposing operations affect tension and twist differently.
add('wool-and-whorl','Wool & Whorl','🧶','#edc3d1','#594050','Spin a consistent length of yarn.',
 'Drafting adds one length but lowers tension by one. Twist adds one twist and raises tension by one. Tighten or loosen adjust tension alone. Wind exactly the required length and twists with tension at two. Tension outside 0–4 snaps the thread.',
 l=>({length:0,twist:0,tension:2,target:[3+l,2+l]}),
 s=>row(label('Length',s.length+'/'+s.target[0]),label('Twists',s.twist+'/'+s.target[1]))+meter('Tension',s.tension,4)+grid(2,b('draft','Draft + length'),b('twist','Twist'),b('tight','Tighten'),b('loose','Loosen'))+row(b('wind','Wind yarn'))+note('Wind at tension 2.'),
 (s,a)=>{if(a==='wind')return s.length===s.target[0]&&s.twist===s.target[1]&&s.tension===2?clear(s,'Lovely even yarn!'):block(s,'Check length, twists and tension.');if(a==='draft'){s.length++;s.tension--}if(a==='twist'){s.twist++;s.tension++}if(a==='tight')s.tension++;if(a==='loose')s.tension--;if(s.length>s.target[0]||s.twist>s.target[1]||s.tension<0||s.tension>4)return fail(s,'Thread snapped or exceeded the order.');return cue(s,'Yarn winding smoothly.')},
 l=>[...range(2+l).flatMap(()=>['draft','twist']),'draft','tight','wind'])
// Tidepool stewardship: slots of low/high tide, moving litter without disturbing wildlife.
const tides=[[0,1,0,1,0],[1,0,0,1,0],[0,0,1,1,0]]
add('tidepool-steward','Tidepool Steward','🐚','#a8d9c7','#315865','Clean the shore and keep tidepool creatures safe.',
 'Over five tide slots, remove one floating litter at high tide or one sandy litter at low tide. Avoid entering pools when the tide is wrong (wastes a slot). Rest if no useful job is available. Clear three sandy and two floating pieces.',
 l=>({slot:0,sand:3,float:2,tide:tides[l]}),
 s=>row(label('Sand litter',s.sand),label('Floating litter',s.float))+grid(5,...s.tide.map((v,i)=>label(''+(i+1),(v?'🌊':'🏝️')+(i===s.slot?' ←':''))))+grid(3,b('sand','Pick sand'),b('float','Skim float'),b('wait','Rest'))+note('Sand only low tide · floating only high tide'),
 (s,a)=>{if(s.slot>=5)return block(s,'Day finished.');let t=s.tide[s.slot++];if(a==='sand'&&!t&&s.sand)s.sand--;if(a==='float'&&t&&s.float)s.float--;if(s.sand===0&&s.float===0)return clear(s,'A safe, sparkling shoreline!');if(s.slot===5)return fail(s,'Some litter remains.');return cue(s,'Tide changed.')},
 l=>tides[l].map(v=>v?'float':'sand'))
// Waterkeeper: salinity and oxygen respond separately to exchange or aeration.
add('coralarium-waterkeeper','Coralarium Waterkeeper','🐠','#8ee4df','#36646a','Balance the reef nursery water.',
 'Use fresh exchange to lower salinity by one and raise oxygen by one. Salt exchange raises salinity by one and lowers oxygen by one. Aerate increases oxygen by two. Rest lowers oxygen by one. Finish at exact target salinity and oxygen within the displayed range.',
 l=>({salt:[5,2,6][l],oxygen:[2,6,1][l],goal:4,lower:5,upper:6,budget:7}),
 s=>row(label('Salinity',s.salt+' / '+s.goal),label('Oxygen',s.oxygen+' / 5–6'),label('Actions left',s.budget))+grid(2,b('fresh','Fresh exchange'),b('salt','Salt exchange'),b('aerate','Aerate +2'),b('rest','Rest −1'))+row(b('finish','Check reef')),
 (s,a)=>{if(a==='finish')return s.salt===s.goal&&s.oxygen>=s.lower&&s.oxygen<=s.upper?clear(s,'The reef nursery is thriving!'):block(s,'Water balance is not ready.');if(!s.budget)return fail(s,'Care budget exhausted.');s.budget--;if(a==='fresh'){s.salt--;s.oxygen++}if(a==='salt'){s.salt++;s.oxygen--}if(a==='aerate')s.oxygen+=2;if(a==='rest')s.oxygen--;if(s.salt<1||s.salt>7||s.oxygen<0||s.oxygen>8)return fail(s,'Water drifted outside the safe simulation range.');return cue(s,'Water adjusted.')},
 l=>[['fresh','aerate','finish'],['salt','salt','aerate','finish'],['fresh','fresh','aerate','finish']][l])
// Jar preserve sealing with resource and batch sizes, separate from heat mechanics.
const orders=[[2,3,1],[1,3,2],[3,2,2]]
add('rosehip-pantry','Rosehip Pantry','🫙','#e7ad88','#674b51','Pack three jars without mixing labels.',
 'Choose a jar and fill scoops until it meets the marked capacity. Seal exactly full jars to complete the order. Unsealed jars can be emptied, but waste one scoop of fruit. You have the sum of capacities plus one spare scoop.',
 l=>({caps:orders[l],fill:[0,0,0],seal:[false,false,false],chosen:0,stock:orders[l].reduce((a,b)=>a+b,0)+1}),
 s=>grid(3,...s.caps.map((v,i)=>card('Jar '+(i+1),s.seal[i]?'Sealed ✓':s.fill[i]+'/'+v,b('pick:'+i,'Pick',s.seal[i],s.chosen===i))))+row(label('Fruit scoops',s.stock))+grid(3,b('fill','Add scoop'),b('empty','Empty jar'),b('seal','Seal')),
 (s,a)=>{if(a.startsWith('pick:')){s.chosen=+a.slice(5);return cue(s,'Jar selected.','select')}let i=s.chosen;if(s.seal[i])return block(s,'Select an unsealed jar.');if(a==='fill'){if(!s.stock)return block(s,'No fruit remaining.');if(s.fill[i]>=s.caps[i])return block(s,'Jar full. Seal it.');s.fill[i]++;s.stock--;return cue(s,'Fruit added.')}if(a==='empty'){if(!s.fill[i])return block(s,'Already empty.');s.stock+=s.fill[i]-1;s.fill[i]=0;if(s.stock+s.fill.reduce((a,b,i)=>a+(s.seal[i]?0:b),0)<s.caps.reduce((a,b,i)=>a+(s.seal[i]?0:b),0))return fail(s,'Too much fruit wasted.');return cue(s,'Reclaimed the fruit.','select')}if(s.fill[i]!==s.caps[i])return block(s,'Fill to the marked capacity.');s.seal[i]=true;if(s.seal.every(Boolean))return clear(s,'Lovely pantry jars sealed.');return cue(s,'Jar sealed successfully.')},
 l=>orders[l].flatMap((n,i)=>['pick:'+i,...seq('fill',n),'seal']))
export {games}
export const byId=Object.fromEntries(games.map(x=>[x.id,x]))
