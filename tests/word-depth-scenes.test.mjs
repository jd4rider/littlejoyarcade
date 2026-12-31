import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {gardenMarkup} from '../public/games/nectar-hex/garden.mjs'
const read=(game,file)=>readFileSync(new URL('../public/games/'+game+'/'+file,import.meta.url),'utf8')
describe('Word games visual depth',()=>{
 it('Nectar has an original inert layered garden with illuminated bees',()=>{
  const scene=gardenMarkup();expect(scene).toContain('aria-hidden="true"');expect(scene).toContain('focusable="false"')
  for(const c of ['garden-far','garden-middle','garden-near','garden-bee'])expect(scene).toContain('class="'+c+'"')
  expect(scene).not.toMatch(/<script|<foreignObject|<image|\bon\w+=|\bhref=/i)
  const css=read('nectar-hex','style.css');expect(css).toContain('.garden-scene{position:fixed;');expect(css).toContain('pointer-events:none');expect(css).toContain('.hex[aria-pressed=true]::after')
  expect(read('nectar-hex','index.html')).toContain('game.mjs?v=1.2.0')
 })
 it('Meadow has depth-separated landscape, a moving sailboat, engraved wheel and versioned assets',()=>{
  const html=read('meadow-wheel','index.html'),css=read('meadow-wheel','style.css')
  for(const c of ['depth-far','depth-middle','depth-water','depth-near','meadow-sail'])expect(html).toContain('class="'+c+'"')
  expect(html).toContain('game.mjs?v=1.1.0');expect(css).toContain('.letter.selected');expect(css).toContain('.meadow-still .meadow-word-flight')
 })
})
