// Rebuild the append-only Fern expansion with word-list@4.1.0's plain words.txt:
// node tools/generate-fern-extra.mjs /path/to/words.txt
// The original six boards and their save indexes are intentionally untouched.
import fs from 'node:fs';
const recipes = [
 // 20 smaller boards: six words apiece.
 ['Mountain Trail','TRAIL PEAK ROCK PINE BOOT PATH'],
 ['River Bend','RIVER CANOE OTTER BANK REED FISH'],
 ['Sunny Meadow','GRASS DAISY BEE CLOVER LARK WIND'],
 ['Farm Stand','CORN BEAN PEAS MELON PEAR PLUM'],
 ['Winter Cabin','SNOW MITTEN SCARF FIRE SLED FROST'],
 ['Rainy Day','RAIN CLOUD PUDDLE COAT BOOTS DRIP'],
 ['Picnic Basket','BREAD CHEESE FRUIT CUP PLATE RUG'],
 ['Library Nook','BOOK SHELF PAGE INK PEN TALE'],
 ['Art Studio','PAINT BRUSH CLAY CHALK PAPER EASEL'],
 ['Pet Pals','CAT DOG RABBIT HAMSTER BIRD MOUSE'],
 ['Baking Time','YEAST FLOUR DOUGH OVEN ROLL CAKE'],
 ['Flower Shop','ROSE TULIP IRIS LILY PETAL STEM'],
 ['Ocean Life','WHALE SHARK CORAL SEAL KELP RAY'],
 ['Fruit Bowl','APPLE PEACH GRAPE KIWI MANGO LIME'],
 ['Garden Tools','RAKE HOE SPADE GLOVE SEEDS POT'],
 ['Playground','SWING SLIDE SEESAW BALL KITE ROPE'],
 ['Woodworking','SAW DRILL NAIL WOOD GLUE SANDER'],
 ['Music Room','DRUM PIANO HARP FLUTE HORN TUBA'],
 ['Camping Trip','TENT LAMP MAP CAMP PACK TRAIL'],
 ['Breakfast Table','TOAST EGGS OATS JAM MILK WAFFLE'],
 // 20 medium boards: seven words apiece.
 ['Alpine Animals','GOAT IBEX MARMOT EAGLE PIKA CHAMOIS LYNX'],
 ['Deep Forest','SPRUCE CEDAR BIRCH MAPLE ASPEN OAK WILLOW'],
 ['Pond Life','FROG NEWT DUCK TURTLE HERON LILY REED'],
 ['Desert Dunes','CACTUS SAND DUNE CAMEL GECKO OASIS YUCCA'],
 ['Tropical Shore','PALM MANGO PAPAYA COCONUT BANANA GUAVA LYCHEE'],
 ['Cloud Watch','CIRRUS STRATUS CUMULUS MIST HAIL SLEET RAINBOW'],
 ['Stargazer','GALAXY ORION MARS VENUS JUPITER SATURN METEOR'],
 ['Seaside Market','ANCHOR BOAT PIER SAIL NET BUOY PORT'],
 ['Tea House','TEAPOT KETTLE MUG HONEY MINT GINGER LEMON'],
 ['Toy Chest','MARBLE PUZZLE BLOCK DOLL TRAIN YOYO WAGON'],
 ['City Walk','PLAZA TOWER BRIDGE PARK STREET MUSEUM FOUNTAIN'],
 ['School Desk','PENCIL ERASER RULER CRAYON MARKER FOLDER NOTEBOOK'],
 ['At the Zoo','ZEBRA GIRAFFE PANDA RHINO KOALA HIPPO TIGER'],
 ['Autumn Harvest','PUMPKIN SQUASH APPLE WALNUT PECAN ACORN HAZEL'],
 ['Color Palette','AMBER INDIGO VIOLET CORAL TEAL CYAN MAGENTA'],
 ['Gem Collection','RUBY TOPAZ OPAL JADE GARNET QUARTZ ONYX'],
 ['Sports Day','TENNIS SOCCER HOCKEY RUGBY GOLF SKATING DIVING'],
 ['Birdwatching','ROBIN FINCH RAVEN SPARROW FALCON OWL PELICAN'],
 ['Kitchen Garden','BASIL THYME PARSLEY SAGE DILL CHIVES OREGANO'],
 ['Handmade Gifts','RIBBON PAPER STRING BUTTON BEADS FABRIC THREAD'],
 // 20 challenge boards: eight words apiece.
 ['National Parks','GEYSER YOSEMITE GLACIER ZION ACADIA DENALI OLYMPIC REDWOOD'],
 ['Northern Sky','AURORA POLARIS COMET NEBULA ECLIPSE SOLSTICE ORBIT ASTEROID'],
 ['Ocean Explorer','DOLPHIN NARWHAL OCTOPUS JELLYFISH SEAHORSE MANATEE STINGRAY LOBSTER'],
 ['Forest Canopy','SYCAMORE SEQUOIA HEMLOCK ASPEN LARCH WALNUT DOGWOOD HICKORY'],
 ['Botanical Garden','HYDRANGEA MARIGOLD DAFFODIL LAVENDER CAMELLIA GARDENIA FOXGLOVE WISTERIA'],
 ['Kitchen Spices','CINNAMON NUTMEG PAPRIKA TURMERIC CUMIN CLOVES CARDAMOM SAFFRON'],
 ['Paper Crafts','ORIGAMI COLLAGE QUILLING STENCIL BOOKMARK ENVELOPE SCRAPBOOK POPUP'],
 ['Geology Lab','GRANITE BASALT OBSIDIAN PUMICE MARBLE LIMESTONE SANDSTONE SLATE'],
 ['Arctic Wildlife','CARIBOU WALRUS PUFFIN BELUGA NARWHAL PTARMIGAN MUSKOX ERMINE'],
 ['Insect Garden','BUTTERFLY DRAGONFLY LADYBUG CRICKET BEETLE MOTH FIREFLY MANTIS'],
 ['Weather Station','BAROMETER THUNDER LIGHTNING DRIZZLE DEWPOINT BLIZZARD HURRICANE TORNADO'],
 ['Bakers Pantry','VANILLA MOLASSES COCOA SHORTCAKE MUFFIN BROWNIE BISCUIT CUSTARD'],
 ['World Instruments','MANDOLIN XYLOPHONE MARIMBA OCARINA ACCORDION CLARINET TROMBONE BASSOON'],
 ['Around the World','ICELAND NORWAY CANADA JAPAN KENYA CHILE EGYPT NEPAL'],
 ['Mountain Ranges','ROCKIES ANDES ALPS HIMALAYA ATLAS CASCADES PYRENEES URALS'],
 ['Night Garden','VIOLET PRIMROSE MOTH CRESCENT CRICKET GLOWWORM JASMINE DEW'],
 ['Glittering Minerals','AMETHYST AQUAMARINE TOURMALINE PERIDOT MALACHITE FLUORITE AGATE ZIRCON'],
 ['Cozy Workshop','CARPENTRY EMBROIDERY POTTERY KNITTING WEAVING PAINTING SCULPTURE SEWING'],
 ['Fresh Market','ASPARAGUS BROCCOLI CABBAGE CUCUMBER EGGPLANT ARTICHOKE ZUCCHINI RADISH'],
 ['Island Adventure','LIGHTHOUSE WATERFALL TREASURE SANDBANK VOLCANO SEASHELL LAGOON HAMMOCK'],
];
// Keep every target printable, familiar, and small enough for mobile grids.
// Longer alternatives are shortened explicitly instead of silently truncating.
const dictionaryPath=process.argv[2];
if(!dictionaryPath)throw Error('Provide the unpacked MIT word-list 4.1.0 words.txt');
const words=new Set(fs.readFileSync(dictionaryPath,'utf8').toUpperCase().split(/\s+/).filter(w=>/^[A-Z]{3,10}$/.test(w)));
// Same family-friendly exclusion as the original bonus dictionary, plus
// common explicit/offensive word matches. These are never awarded as bonuses.
const blocked=new Set(['YID','WUS'].concat(['U0VY','RlVDSw==','U0hJVA==','QklUQ0g=','RElDSw==','Q1VOVA==','V0hPUkU=','U0xVVA==','TklHR0VS','RkFHR09U'].map(s=>Buffer.from(s,'base64').toString('ascii'))));
for(const w of blocked)words.delete(w);
const dirs=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]];
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function lines(n,cells){const out=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(const [dx,dy] of dirs){let a=[],str='';for(let u=x,v=y;u>=0&&u<n&&v>=0&&v<n;u+=dx,v+=dy){a.push(v*n+u);str+=cells[v*n+u];if(str.length>=3)out.push({word:str,path:a.slice()})}}return out}
function makeLevel(name,targetWords,n,seed){
 for(let attempt=0;attempt<1200;attempt++){
  const random=rng(seed+Math.imul(attempt+1,1664525)),cells=Array(n*n).fill(''),placements=new Map(),used=new Set();let fail=false;
  const placedOrder=[...targetWords].sort((a,b)=>b.length-a.length);
  for(const w of placedOrder){const candidates=[];
   for(let d=0;d<dirs.length;d++){const [dx,dy]=dirs[d];for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x+dx*(w.length-1),v=y+dy*(w.length-1);if(u<0||u>=n||v<0||v>=n)continue;
    const path=[...w].map((_,i)=>(y+dy*i)*n+x+dx*i);
    if(path.some((i,k)=>cells[i]&&cells[i]!==w[k]))continue;
    const overlap=path.filter(i=>cells[i]).length;
    if(overlap===w.length)continue;
    candidates.push({path,d,score:random()*10+overlap*.9+(used.has(d)?0:2.7)});
   }}
   candidates.sort((a,b)=>b.score-a.score);
   if(!candidates.length){fail=true;break}
   const pick=candidates[0];placements.set(w,pick.path);used.add(pick.d);pick.path.forEach((i,k)=>cells[i]=w[k]);
  }
  if(fail||used.size<4)continue;
  const alphabet='AAAAABCDEEEEEEFGHHIIIIIJKLMNNNNOOOOOPQRRRRSSSSTTTTUUUVWXYYZ';
  for(let i=0;i<cells.length;i++)if(!cells[i])cells[i]=alphabet[Math.floor(random()*alphabet.length)];
  const all=lines(n,cells);
  if(all.some(line=>blocked.has(line.word)))continue;
  if(targetWords.some(w=>all.filter(v=>v.word===w).length!==1||all.find(v=>v.word===w).path.join(',')!==placements.get(w).join(',')))continue;
  const targets=targetWords.map(w=>({word:w,path:placements.get(w),label:w})),targetSet=new Set(targetWords);
  const extra=[...new Set(all.filter(v=>words.has(v.word)&&!targetSet.has(v.word)&&!targetSet.has([...v.word].reverse().join(''))).map(v=>v.word))].sort();
  if(extra.length<20)continue;
  return [{name,w:n,h:n,cells,targets,difficulty:n===8?'Meadow':n===9?'Grove':'Woodland challenge'},extra];
 }
 throw Error('Failed to place '+name+' '+targetWords.join(' '));
}
let levels=[],bonus={};
for(let k=0;k<recipes.length;k++){
 const [name,raw]=recipes[k],n=k<20?8:k<40?9:10,targets=raw.split(' ');
 if(new Set(targets).size!==targets.length||targets.some(w=>!new RegExp('^[A-Z]{3,'+n+'}$').test(w)))throw Error('Invalid words '+name+' '+raw);
 const [level,extras]=makeLevel(name,targets,n,314159+Math.imul(k+7,2654435761));levels.push(level);bonus[name]=extras;
 console.log(k+7,name,n+'×'+n,targets.length+' targets',extras.length+' extras');
}
if(levels.length!==60)throw Error('Expected 60 new boards');
fs.writeFileSync('public/games/fern-word-hunt/levels-extra.mjs','// 60 append-only original Fern boards, generated by tools/generate-fern-extra.mjs.\nexport const FERN_EXTRA_LEVELS='+JSON.stringify(levels)+';\n');
fs.writeFileSync('public/games/fern-word-hunt/bonus-extra.mjs','// Board-specific 3+ letter dictionary intersections; see WORD-LIST-LICENSE.txt.\nexport const FERN_EXTRA_BONUS='+JSON.stringify(bonus)+';\n');
