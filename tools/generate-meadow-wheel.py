"""Generate original, connected crossword puzzles using the existing local Nectar vocabulary."""
import re,json,itertools,random,collections,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
lex=(root/'public/games/nectar-hex/lexicon.mjs').read_text()
familiar=set(re.search(r'export const HINT_WORDS=`([^`]+)`',lex)[1].split())
bank=json.loads(re.search(r'export const RACKS=(\[.*?\]);',lex)[1])
by_key=collections.defaultdict(list)
for w in sorted(familiar): by_key[''.join(sorted(w))].append(w)
def candidates(rack):
    return sorted({w for n in range(3,len(rack)+1) for subset in itertools.combinations(rack,n) for w in by_key[''.join(subset)]})
def positions(w,x,y,d):
    return [(x+i*(d==0),y+i*(d==1),c) for i,c in enumerate(w)]
starter_pools={
'STAR':'STAR RATS ARTS RAT TAR ART SAT', 'PEAR':'PEAR REAP EAR ARE ERA RAP APE PAR',
'NOTE':'NOTE TONE TOE NOT TEN NET ONE', 'SAND':'SAND SAD AND ADS', 'ROSE':'ROSE SORE ORE ROE ROES ORES',
'LAKE':'LAKE KALE LEAK ELK ALE', 'MATE':'MATE TEAM MEAT TAME MAT ATE MET TEA EAT',
'EAST':'EAST SEAT EATS TEAS TEA EAT SEA SET SAT',
'TRAIL':'TRAIL TRIAL TAIL LIAR RAIL AIR ART RAT TAR LIT',
'STONE':'STONE TONES NOTES ONSET TONE NOTE SENT NEST TENS NETS SET TEN ONE NOT TOE',
'HEART':'HEART EARTH HATER HARE HEAR HEAT HATE RATE TEAR EAR ARE ART HAT EAT TEA',
'PLANT':'PLANT PLAN PANT PAL ANT TAP TAN PAT LAP NAP',
'WATER':'WATER WART WEAR TEAR RATE WET RAT TAR ART RAW WAR EAR EAT TEA',
'BREAD':'BREAD BEARD BARED BARE READ BARD BEAR DEAR DARE BAD BED RED BAR EAR ARE',
'CLOUD':'CLOUD COULD LOUD COLD COD OLD DOC DUO',
'SHORE':'SHORE HORSE HERO HOSE SHOE ROSE SORE ORE HER SHE',
'GARDEN':'GARDEN DANGER RANGED GRADE GRAND ANGER RANGE RAGED DRAG RAGE DEAR READ DARE GEAR NEAR EARN',
'FOREST':'FOREST FOSTER FORTS STORE FROST SORT SORE REST FORT ROSE TORE ROES ROSE SET FOR TOE',
'STREAM':'STREAM MASTER TAMERS SMART STEAM TEAMS TERMS MEATS RATES STARE TAMES MATES MAST TEAM MEAT TAME',
'FLOWER':'FLOWER FOWLER LOWER FLOW WOLF FLEW ROLE LORE ROW LOW FEW OWL ORE',
'PLANET':'PLANET PLANE PANEL PLATE PETAL LEAPT LEAN LANE LATE TALE PALE LEAP PLAN PANT PET PAT TAN',
'SPRING':'SPRING RINGS GRINS PINGS SING RING GRIN SPIN PINS SNIP PING PIN SIP SIN RIP',
'SILVER':'SILVER LIVERS LIVER SLIVER RIVELS LIVES EVILS VEILS VEIL VILE LIVE EVIL RISE SIRE LIES LIE SIR',
'BREEZE':'BREEZE BEER BEE REEF FREE BREE BEEZ ZEE'
}
def puzzle(rack, rng, target, preferred=None):
    pool=candidates(rack)
    if preferred in starter_pools:
        pool=[w for w in pool if w in starter_pools[preferred].split()]
    maxlen=max(map(len,pool),default=0)
    anchors=[w for w in pool if len(w)==maxlen and maxlen>=len(rack)-1]
    if not anchors:return None
    rng.shuffle(anchors)
    if preferred in anchors:anchors.remove(preferred);anchors.insert(0,preferred)
    for anchor in anchors[:3]:
        placed=[(anchor,0,0,0)]; board={(x,y):(c,{0}) for x,y,c in positions(anchor,0,0,0)}
        remaining=[w for w in pool if w!=anchor]; rng.shuffle(remaining)
        while len(placed)<target:
            choices=[]
            for w in remaining[:65]:
                for i,c in enumerate(w):
                    for (bx,by),(bc,dirs) in board.items():
                        if c!=bc or len(dirs)==2:continue
                        d=1-next(iter(dirs));x=bx-i*(d==0);y=by-i*(d==1);dx=d==0;dy=d==1
                        if (x-dx,y-dy) in board or (x+len(w)*dx,y+len(w)*dy) in board:continue
                        ps=positions(w,x,y,d);valid=True;cross=0
                        for px,py,ch in ps:
                            if (px,py) in board:
                                old,used=board[(px,py)]
                                if old!=ch or d in used:valid=False;break
                                cross+=1
                            elif (px-dy,py-dx) in board or (px+dy,py+dx) in board:valid=False;break
                        if not valid:continue
                        xs=[p[0] for p in ps]+[p[0] for p in board];ys=[p[1] for p in ps]+[p[1] for p in board]
                        width=max(xs)-min(xs)+1;height=max(ys)-min(ys)+1
                        if width>8 or height>8:continue
                        score=cross*3 + len(w)*.45 - (width*height)*.065 + rng.random()*1.7
                        choices.append((score,w,x,y,d,ps))
            if not choices:break
            _,w,x,y,d,ps=max(choices,key=lambda p:p[0]);placed.append((w,x,y,d));remaining.remove(w)
            for px,py,ch in ps:
                if (px,py) in board:board[(px,py)][1].add(d)
                else:board[(px,py)]=(ch,{d})
        if len(placed)>=target-1 and all(max(w.count(c) for w,*_ in placed)>=rack.count(c) for c in set(rack)):
            ox=min(x for x,y in board);oy=min(y for x,y in board)
            if max(y for x,y in board)-oy > max(x for x,y in board)-ox:
                return [rack,[[w,y-oy,x-ox,1-d] for w,x,y,d in placed]]
            return [rack,[[w,x-ox,y-oy,d] for w,x,y,d in placed]]
rng=random.Random(25029)
easy=['STAR','PEAR','NOTE','SAND','ROSE','LAKE','MATE','EAST','TRAIL','STONE','HEART','PLANT','WATER','BREAD','CLOUD','SHORE','GARDEN','FOREST','STREAM','FLOWER','PLANET','SPRING','SILVER','BREEZE']
seen=set();levels=[]
def add(word,rack,target):
    if rack in seen:return
    p=puzzle(rack,rng,target,word)
    if p:seen.add(rack);levels.append(p)
for w in easy:add(w,''.join(sorted(w)),max(4,min(7,len(w)+1)))
# Five- and six-letter racks create a comfortable difficulty ramp.
for n,quota in [(5,120),(6,220)]:
    keys=[k for k in by_key if len(k)==n];rng.shuffle(keys)
    goal=len(levels)+quota
    for k in keys:
        add(None,k,6 if n==5 else 7)
        if len(levels)>=goal:break
keys=[k for k,v in bank];rng.shuffle(keys)
for k in keys:
    add(None,k,7)
    if len(levels)==1024:break
assert len(levels)==1024,len(levels)
out=root/'public/games/meadow-wheel/bank.mjs'
out.write_text('// Original layouts, generated by tools/generate-meadow-wheel.py.\nexport const BANK='+json.dumps(levels,separators=(',',':'))+';\n')
print(len(levels),collections.Counter(len(p[0]) for p in levels),levels[:3],out.stat().st_size)
