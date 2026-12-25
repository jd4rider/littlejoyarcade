import { describe, test, expect } from 'vitest'
import {model as g0} from '../public/games/arrow-archive/game.mjs'
import {model as g1} from '../public/games/bamboo-bounds/game.mjs'
import {model as g2} from '../public/games/cage-calculus/game.mjs'
import {model as g3} from '../public/games/day-night-tiles/game.mjs'
import {model as g4} from '../public/games/glow-switches/game.mjs'
import {model as g5} from '../public/games/island-accord/game.mjs'
import {model as g6} from '../public/games/knights-voyage/game.mjs'
import {model as g7} from '../public/games/matchbox-maths/game.mjs'
import {model as g8} from '../public/games/number-path/game.mjs'
import {model as g9} from '../public/games/patchwork-provinces/game.mjs'
import {model as g10} from '../public/games/pearl-pond/game.mjs'
import {model as g11} from '../public/games/porcelain-pairs/game.mjs'
import {model as g12} from '../public/games/potion-pour/game.mjs'
import {model as g13} from '../public/games/quilt-pieces/game.mjs'
import {model as g14} from '../public/games/tea-garden-numbers/game.mjs'
import {model as g15} from '../public/games/threaded-hearts/game.mjs'
import {model as g16} from '../public/games/warehouse-wisp/game.mjs'
const models=[g0,g1,g2,g3,g4,g5,g6,g7,g8,g9,g10,g11,g12,g13,g14,g15,g16]
for(const model of models)describe(model.name,()=>{for(const l of model.levels)test('real solution: '+l.name,()=>{let s=model.init(l);expect(model.isWin(s,l)).toBe(false);const moves=model.solutionMoves(l);expect(moves?.length).toBeGreaterThan(0);for(const a of moves){const n=model.apply(JSON.parse(JSON.stringify(s)),a,l);if(n)s=n}expect(model.isWin(s,l)).toBe(true)})})
const game=id=>models.find(m=>m.id===id)
test('all catalog ids are distinct and each game has four levels',()=>{expect(new Set(models.map(m=>m.id)).size).toBe(17);expect(models.every(m=>m.levels.length===4)).toBe(true)})
test('Hashi forbids crossed links even when present together',()=>{const m=game('island-accord'),l=m.levels[2],s=m.init(l);const [a,b]=[l.edges.findIndex(e=>e.join()==='2,3'),l.edges.findIndex(e=>e.join()==='4,5')];s[a]=1;s[b]=1;expect(m.isWin(s,l)).toBe(false)})
test('Hitori rejects adjacent shaded cells',()=>{const m=game('tea-garden-numbers'),l=m.levels[0],s=m.init(l);s[0]=s[1]=1;expect(m.isWin(s,l)).toBe(false)})
test('Dominosa rejects diagonal pairing',()=>{const m=game('porcelain-pairs'),l=m.levels[0];let s=m.init(l);s=m.apply(s,0,l);s=m.apply(s,3,l);expect(s.pairs).toEqual([])})
test('Glow Switches toggles exactly a cross',()=>{const m=game('glow-switches'),l=m.levels[0],s=Array(l.n*l.n).fill(0);m.apply(s,4,l);expect(s).toEqual([0,1,0,1,1,1,0,1,0])})
test('Potion Pour conserves liquid and respects destination capacity',()=>{const m=game('potion-pour'),l=m.levels[0];let s=m.init(l);s=m.apply(s,0,l);s=m.apply(s,1,l);expect(s.v).toEqual([3,5,0]);expect(s.v.reduce((a,b)=>a+b,0)).toBe(8)})
test('Matchbox Maths allows exactly one relocation',()=>{const m=game('matchbox-maths'),l=m.levels[0];let s=m.init(l);for(const a of l.move)s=m.apply(s,a,l);expect(m.isWin(s,l)).toBe(true);expect(m.apply(s,l.move[0],l)).toBeUndefined()})
test('Knight cannot step to an adjacent square',()=>{const m=game('knights-voyage'),l=m.levels[0];expect(m.apply(m.init(l),1,l)).toBeUndefined()})
test('Warehouse Wisp cannot walk through a wall',()=>{const m=game('warehouse-wisp'),l=m.levels[0];expect(m.apply(m.init(l),l.walls[0],l)).toBeUndefined()})
test('Arrow Archive cannot enter locked doors or violate a forced exit',()=>{const m=game('arrow-archive'),l=m.levels[0];expect(m.apply({p:20,key:false},21,l)).toBeUndefined();expect(m.apply({p:8,key:true},7,l)).toBeUndefined()})
test('Quilt cannot place a piece outside its board',()=>{const m=game('quilt-pieces'),l=m.levels[0];let s=m.apply(m.init(l),['p',0],l);expect(m.apply(s,['c',l.w*l.h-1],l)).toBeUndefined()})
